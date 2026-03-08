
import React, { useState, useRef, useEffect } from 'react';
import { PandaLogo } from './PandaLogo';
import { Send, Bot, User as UserIcon, Loader2, PenTool, Zap, History, Calculator, BookCheck, Sparkles, Mic, Square, ExternalLink, AlertCircle, Clock, ChevronRight, Target, Cpu, Globe, Brain, Calendar, BookOpen } from 'lucide-react';
import { Message, User } from '../types';
import { chatWithTutor, GeminiResponse, GeminiTopic } from '../services/geminiService';

interface ChatRoomProps {
  user: User;
}

interface MessageWithData extends Message {
  summary?: string;
  topics?: GeminiTopic[];
  sources?: { uri: string; title: string }[];
  isError?: boolean;
  label?: string; 
  isAudio?: boolean;
}

const QUICK_PROMPTS = [
  { area: 'Redação 2026', text: 'Quais os temas mais prováveis para o ENEM 2026?', icon: <PenTool size={16} />, color: 'bg-rose-50 text-rose-600 border-rose-100' },
  { area: 'Tecnologia', text: 'Como a IA será cobrada nas provas de 2026?', icon: <Cpu size={16} />, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  { area: 'Atualidades', text: 'Principais eventos de 2025 para o ENEM 2026.', icon: <History size={16} />, color: 'bg-amber-50 text-amber-600 border-amber-100' },
  { area: 'Saúde Mental', text: 'Impacto das redes sociais na saúde mental: Tema 2026?', icon: <Brain size={16} />, color: 'bg-pink-50 text-pink-600 border-pink-100' },
  { area: 'Energia', text: 'Transição energética e o papel do Brasil em 2026.', icon: <Zap size={16} />, color: 'bg-yellow-50 text-yellow-600 border-yellow-100' },
  { area: 'Educação', text: 'Reforma do Ensino Médio: O que muda para o ENEM 2026?', icon: <BookOpen size={16} />, color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { area: 'Redação', text: 'Dicas de redação nota 1000 para o novo modelo 2026.', icon: <PenTool size={16} />, color: 'bg-orange-50 text-orange-600 border-orange-100' },
  { area: 'Matemática', text: 'Novas tendências de lógica e dados para 2026.', icon: <Calculator size={16} />, color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { area: 'Natureza', text: 'Sustentabilidade e Crise Climática: Foco 2026.', icon: <Zap size={16} />, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { area: 'Estratégia', text: 'Cronograma de estudos otimizado para 2026.', icon: <BookCheck size={16} />, color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
];

export const ChatRoom: React.FC<ChatRoomProps> = ({ user }) => {
  const [messages, setMessages] = useState<MessageWithData[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Olá, ${user.name.split(' ')[0]}. Sou o Bill, seu tutor para o ENEM 2026. Como posso acelerar sua aprovação hoje?`,
      timestamp: new Date(),
      topics: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  
  // Audio state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const startRecording = async () => {
    if (cooldown > 0) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = (reader.result as string).split(',')[1];
          handleSend("Dúvida por Voz", "Áudio Processado", base64Audio);
        };
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Acesso ao microfone negado.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleSend = async (textToSend: string, label?: string, audioData?: string) => {
    const finalInput = textToSend.trim();
    if ((!finalInput && !audioData) || isLoading || cooldown > 0) return;
    
    if (!audioData) setInput('');
    
    const userMessage: MessageWithData = {
      id: Date.now().toString(),
      role: 'user',
      text: audioData ? "🎙️ Analisando mensagem de voz..." : finalInput,
      timestamp: new Date(),
      isAudio: !!audioData
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const result: GeminiResponse = await chatWithTutor(messages, finalInput, audioData);
      
      const aiMessage: MessageWithData = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: result.summary,
        summary: result.summary,
        topics: result.topics,
        sources: result.sources,
        timestamp: new Date(),
        isError: result.isQuotaError,
        label: label || (result.isQuotaError ? "LIMITE DE SISTEMA" : "SABEDORIA DO MESTRE")
      };

      if (result.isQuotaError) {
        setCooldown(45); // Aumentado para 45s para dar tempo ao backoff
      }

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      const isQuota = JSON.stringify(err).includes('429');
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: isQuota 
          ? "O Mestre está um pouco sobrecarregado agora. Por favor, aguarde o cronômetro para continuarmos." 
          : "Houve um erro no processamento. Tente novamente.",
        timestamp: new Date(),
        isError: true,
        label: "ERRO DE SISTEMA"
      }]);
      if (isQuota) setCooldown(45);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full animate-fadeIn bg-white overflow-hidden relative">
      {/* Área de Mensagens - Legibilidade Máxima */}
      <div className="flex-grow overflow-y-auto px-4 md:px-24 py-8 md:py-16 space-y-12 custom-scrollbar scroll-smooth">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[100%] md:max-w-[85%] flex gap-6 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center border shadow-md ${
                msg.role === 'user' ? 'bg-white text-indigo-600 border-slate-200' : 'bg-indigo-600 text-white border-indigo-500'
              }`}>
                {msg.role === 'user' ? <UserIcon size={20} /> : <PandaLogo size={26} />}
              </div>
              
              <div className="space-y-3 w-full min-w-0">
                <div className={`p-8 md:p-14 rounded-[3.5rem] border transition-all duration-500 ${
                  msg.role === 'user' ? 'bg-slate-50 border-slate-100 text-slate-800' : 
                  (msg.isError ? 'bg-red-50 border-red-200' : 'bg-white border-indigo-50 text-slate-900 shadow-2xl shadow-indigo-100/20')
                }`}>
                  {msg.label && msg.role === 'model' && (
                    <div className="flex items-center gap-2 mb-6">
                      {msg.isError ? <AlertCircle size={16} className="text-red-500" /> : <Sparkles size={16} className="text-indigo-500" />}
                      <p className={`text-[11px] font-black uppercase tracking-[0.25em] ${msg.isError ? 'text-red-500' : 'text-indigo-500'}`}>{msg.label}</p>
                    </div>
                  )}
                  
                  <p className={`font-bold leading-relaxed tracking-tight ${msg.role === 'model' ? 'text-2xl md:text-3xl text-slate-800 italic' : 'text-lg text-slate-600'}`}>
                    {msg.text}
                  </p>
                  
                  {msg.topics && msg.topics.length > 0 && (
                    <div className="mt-10 space-y-4">
                      {msg.topics.map((topic, i) => (
                        <div key={i} className="flex gap-5 items-start p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                          <div className={`mt-3 shrink-0 w-3 h-3 rounded-full ${topic.type === 'red' ? 'bg-red-500' : 'bg-indigo-500'}`} />
                          <p className="text-base md:text-xl font-bold text-slate-700">{topic.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-10 pt-10 border-t border-slate-100">
                       <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-5">Dados Oficiais (Google Search):</p>
                       <div className="flex flex-wrap gap-3">
                          {msg.sources.map((src, i) => (
                            <a key={i} href={src.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-6 py-3 bg-indigo-50 rounded-2xl text-indigo-600 text-[10px] font-black hover:bg-indigo-100 transition-all border border-indigo-100 shadow-sm">
                               <ExternalLink size={14} /> {src.title || "Consultar"}
                            </a>
                          ))}
                       </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white px-10 py-7 rounded-full border border-slate-100 shadow-2xl flex items-center gap-5">
               <Loader2 size={32} className="animate-spin text-indigo-500" />
               <span className="text-sm font-black text-indigo-600 uppercase tracking-[0.3em] animate-pulse">Consultando Google e Analisando...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-10" />
      </div>

      {/* Rodapé: Mensagens Separadas e Campo de Envio */}
      <div className="bg-white border-t border-slate-100 p-4 md:p-10 shrink-0 relative z-30 shadow-3xl">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Sugestões: Carrossel Animado */}
          <div className="relative overflow-hidden py-4">
            <div className="flex gap-6 animate-marquee hover:pause-marquee">
              {[...QUICK_PROMPTS, ...QUICK_PROMPTS].map((prompt, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSend(prompt.text, `Tema: ${prompt.area}`)}
                  disabled={isLoading || cooldown > 0}
                  className={`shrink-0 w-64 md:w-80 p-6 rounded-[2.5rem] border-2 border-transparent hover:border-indigo-200 transition-all text-left shadow-lg hover:shadow-indigo-100/50 bg-white group disabled:opacity-30`}
                >
                  <div className={`inline-flex items-center justify-center p-3 rounded-2xl mb-4 ${prompt.color}`}>
                    {prompt.icon}
                  </div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{prompt.area}</p>
                  <p className="text-sm md:text-base font-bold text-slate-800 leading-snug group-hover:text-indigo-600 transition-colors">
                    {prompt.text}
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-indigo-500 uppercase">
                    <span>Perguntar agora</span>
                    <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onPointerDown={startRecording}
              onPointerUp={stopRecording}
              disabled={cooldown > 0}
              className={`p-7 rounded-[2.2rem] transition-all shadow-xl active:scale-90 ${
                isRecording ? 'bg-red-600 text-white animate-pulse' : 
                cooldown > 0 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {isRecording ? <Square size={32} /> : <Mic size={32} />}
            </button>

            <div className="relative flex-grow">
              <input 
                type="text" 
                value={input} 
                onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
                onChange={(e) => setInput(e.target.value)} 
                disabled={cooldown > 0}
                placeholder={cooldown > 0 ? `Sistema em repouso (${cooldown}s)...` : "Digite sua dúvida para o Mestre..."} 
                className={`w-full px-10 py-7 rounded-[2.5rem] border-2 border-transparent outline-none font-bold text-xl transition-all shadow-inner ${
                  cooldown > 0 ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'bg-slate-50 focus:bg-white focus:border-indigo-500 text-slate-900'
                }`}
              />
              {cooldown > 0 && (
                <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2 text-red-500 font-black text-xs uppercase">
                  <Clock size={16} /> {cooldown}s
                </div>
              )}
            </div>
            
            <button 
              onClick={() => handleSend(input)}
              disabled={(!input.trim() && !isRecording) || isLoading || cooldown > 0}
              className="p-7 bg-indigo-600 text-white rounded-[2.5rem] hover:bg-indigo-700 disabled:bg-slate-200 transition-all shadow-2xl active:scale-95 flex items-center justify-center"
            >
              <Send size={32} />
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 20px; }
        * { -webkit-tap-highlight-color: transparent; outline: none; }
        
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(-50% - 12px)); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
          width: max-content;
        }
        .pause-marquee:hover {
          animation-play-state: paused;
        }
      `}} />
    </div>
  );
};
