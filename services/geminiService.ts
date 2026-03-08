
import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuizResult, Message, Subject } from "../types";

export interface GeminiTopic {
  content: string;
  type: 'blue' | 'red';
}

export interface GeminiResponse {
  summary: string;
  topics: GeminiTopic[];
  sources?: { uri: string; title: string }[];
  isQuotaError?: boolean;
}

const responseCache = new Map<string, GeminiResponse>();

// Singleton AI instance using the correct environment variable
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const cleanText = (text: string): string => {
  return text.replace(/[*#\-_]/g, '').trim();
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Robust retry logic with exponential backoff for handling 429 (Quota Exceeded) errors.
 */
async function callGeminiWithRetry(fn: () => Promise<any>, retries = 6): Promise<any> {
  let attempt = 0;
  while (attempt < retries) {
    try {
      return await fn();
    } catch (error: any) {
      const errorString = JSON.stringify(error).toUpperCase();
      const isQuotaError = 
        error?.message?.includes('429') || 
        error?.status === 429 || 
        errorString.includes('QUOTA') ||
        errorString.includes('RESOURCE_EXHAUSTED') ||
        errorString.includes('LIMIT_EXCEEDED');

      if (isQuotaError && attempt < retries - 1) {
        // Exponential backoff: 3s, 6s, 12s, 24s... plus jitter
        const delay = Math.pow(2, attempt) * 3000 + Math.random() * 1500;
        console.warn(`[AI QUOTA] Limite atingido (429). Tentativa ${attempt + 1}/${retries}. Retentando em ${Math.round(delay/1000)}s...`);
        await wait(delay);
        attempt++;
        continue;
      }
      
      console.error("[AI ERROR]", error);
      throw error;
    }
  }
}

export async function chatWithTutor(history: Message[], userInput: string, audioData?: string): Promise<GeminiResponse> {
  const cacheKey = `${userInput.toLowerCase().trim()}_${audioData ? 'audio' : 'text'}`;
  if (responseCache.has(cacheKey)) {
    return responseCache.get(cacheKey)!;
  }

  const contextHistory = history.slice(-5).map(m => `${m.role === 'user' ? 'Aluno' : 'Mestre'}: ${m.text}`).join('\n');

  try {
    const systemInstruction = `Você é o Professor Mestre do ENEM. 
    Responda sempre em JSON. Use a ferramenta googleSearch para dados reais do ENEM 2024/2025. 
    Campo 'summary' deve ser didático e sem markdown. 
    'blue' para dicas, 'red' para alertas.`;

    const parts: any[] = [{ text: `Histórico:\n${contextHistory}\n\nPergunta: ${userInput}` }];
    
    if (audioData) {
      parts.push({
        inlineData: {
          mimeType: "audio/webm",
          data: audioData
        }
      });
    }

    const response = await callGeminiWithRetry(() => ai.models.generateContent({ 
      model: 'gemini-3-flash-preview', 
      contents: { parts },
      config: { 
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            topics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  content: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["blue", "red"] }
                },
                required: ["content", "type"]
              }
            }
          },
          required: ["summary", "topics"]
        }
      }
    }));

    const searchSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      uri: chunk.web?.uri,
      title: chunk.web?.title
    })).filter((s: any) => s.uri) || [];

    let data;
    try {
      data = JSON.parse(response.text || "{}");
    } catch (e) {
      return {
        summary: cleanText(response.text || "Processando análise baseada no Google Search..."),
        topics: [{ content: "Veja as fontes para detalhes.", type: "blue" }],
        sources: searchSources
      };
    }
    
    const result: GeminiResponse = { 
      summary: data.summary || "Aqui está a análise para o seu estudo.",
      topics: (data.topics || []).map((t: any) => ({
        content: cleanText(t.content),
        type: t.type
      })),
      sources: searchSources
    };

    responseCache.set(cacheKey, result);
    return result;
  } catch (error: any) {
    const isQuota = JSON.stringify(error).includes('429');
    return { 
      summary: isQuota 
        ? "O Mestre está um pouco sobrecarregado com tantos alunos! Por favor, aguarde alguns instantes para continuarmos nossa jornada." 
        : "Houve uma instabilidade na conexão com o Mestre. Tente novamente em alguns segundos.",
      topics: [],
      isQuotaError: isQuota
    };
  }
}

export async function getQuestionExplanation(question: Question, userSelected: number): Promise<{ logic: string, concept: string }> {
  const prompt = `Explique a questão ENEM ${question.year} sobre ${question.topic}. Enunciado: ${question.statement}`;

  try {
    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Retorne JSON: {concept: string, logic: string}.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concept: { type: Type.STRING },
            logic: { type: Type.STRING }
          },
          required: ["concept", "logic"]
        }
      }
    }));
    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    const isQuota = JSON.stringify(error).includes('429');
    return { 
      concept: isQuota ? "Sistema em Alta Demanda" : "Análise Indisponível", 
      logic: isQuota 
        ? "Muitos alunos estão consultando o Mestre agora. Aguarde um momento para uma explicação detalhada." 
        : "A alternativa correta segue o gabarito oficial. Tente consultar o Tutor Bill para mais detalhes." 
    };
  }
}

export async function generateQuestionsForSubject(subject: Subject, count: number = 45): Promise<Question[]> {
  const batchSize = 15;
  const numBatches = Math.ceil(count / batchSize);
  let allQuestions: Question[] = [];

  for (let i = 0; i < numBatches; i++) {
    const currentBatchCount = Math.min(batchSize, count - allQuestions.length);
    const prompt = `Gere ${currentBatchCount} questões inéditas (Lote ${i+1}) no estilo ENEM para a área: ${subject}. 
    As questões devem ser desafiadoras, com 5 alternativas cada. 
    Inclua uma explicação detalhada para a resposta correta.
    Ano de referência: 2025.`;

    try {
      const response = await callGeminiWithRetry(() => ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: "Você é um especialista em criar questões para o ENEM. Retorne um array de objetos JSON seguindo a interface Question. Não repita questões de lotes anteriores.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                year: { type: Type.NUMBER },
                subject: { type: Type.STRING },
                topic: { type: Type.STRING },
                statement: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                correctAnswer: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["id", "year", "subject", "topic", "statement", "options", "correctAnswer", "explanation"]
            }
          }
        }
      }));

      const questions = JSON.parse(response.text || "[]");
      allQuestions = [...allQuestions, ...questions.map((q: any) => ({
        ...q,
        subject: subject
      }))];
    } catch (error) {
      console.error(`Error generating batch ${i+1}:`, error);
    }
  }

  return allQuestions;
}

export async function evaluateRedacaoPhoto(base64Image: string): Promise<{
  score: number;
  errors: string[];
  improvements: string[];
  inspectorTips: string;
}> {
  const prompt = {
    parts: [
      { text: "Você é um corretor oficial do ENEM. Analise esta foto de uma redação manuscrita. Identifique o tema, avalie as 5 competências, dê uma nota total de 0 a 1000, aponte erros específicos, sugira melhorias e dê dicas de um 'Inspetor da Redação do ENEM'. Retorne em JSON." },
      { inlineData: { mimeType: "image/jpeg", data: base64Image } }
    ]
  };

  try {
    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            errors: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            inspectorTips: { type: Type.STRING }
          },
          required: ["score", "errors", "improvements", "inspectorTips"]
        }
      }
    }));
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error evaluating redacao:", error);
    throw error;
  }
}

export async function generateRedacaoPrompt(): Promise<{ theme: string, context: string, instructions: string }> {
  const prompt = "Gere um tema de redação inédito para o ENEM 2025, incluindo textos motivadores e instruções de comando.";

  try {
    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "Retorne JSON: {theme: string, context: string, instructions: string}.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            theme: { type: Type.STRING },
            context: { type: Type.STRING },
            instructions: { type: Type.STRING }
          },
          required: ["theme", "context", "instructions"]
        }
      }
    }));
    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    const isQuota = JSON.stringify(error).includes('429');
    if (isQuota) {
       return { 
        theme: "O Mestre está descansando um pouco.", 
        context: "Aguarde um momento para gerarmos um novo tema inédito para você.", 
        instructions: "Tente novamente em breve." 
      };
    }
    return { 
      theme: "O impacto da Inteligência Artificial na educação brasileira", 
      context: "Textos motivadores sobre tecnologia e ensino...", 
      instructions: "Escreva um texto dissertativo-argumentativo..." 
    };
  }
}

export async function generateStudyImprovementPlan(result: QuizResult): Promise<GeminiResponse> {
  const prompt = `Plano de estudos para ${result.correctCount}/${result.questions.length} acertos no ENEM.`;
  try {
    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] }
    }));
    return { summary: response.text, topics: [] };
  } catch (error: any) {
    const isQuota = JSON.stringify(error).includes('429');
    return { 
      summary: isQuota 
        ? "O Mestre está processando muitos planos agora! Aguarde um pouco para receber seu roteiro personalizado." 
        : "Foque na revisão dos tópicos onde teve mais dificuldade.", 
      topics: [] 
    };
  }
}

export async function generateImageForTopic(prompt: string): Promise<{data?: string, error?: string}> {
  try {
    const response = await callGeminiWithRetry(() => ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: `Infográfico: ${prompt}` }] }
    }));
    const part = response.candidates[0].content.parts.find(p => p.inlineData);
    return part ? { data: `data:image/png;base64,${part.inlineData.data}` } : { error: "Erro" };
  } catch (error: any) {
    const isQuota = JSON.stringify(error).includes('429');
    return { error: isQuota ? "Mestre ocupado" : "Indisponível" };
  }
}
