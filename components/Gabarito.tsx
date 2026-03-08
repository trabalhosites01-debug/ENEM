
import React, { useState, useEffect } from 'react';
import { QuizResult, Subject } from '../types';
import { CheckCircle, XCircle, ChevronDown, ChevronUp, ArrowLeft, BrainCircuit, Sparkles, TrendingUp, ExternalLink } from 'lucide-react';
import { Button } from './Button';
import { generateStudyImprovementPlan, GeminiResponse } from '../services/geminiService';

interface GabaritoProps {
  result: QuizResult;
  onClose: () => void;
}

export const Gabarito: React.FC<GabaritoProps> = ({ result, onClose }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [improvementPlan, setImprovementPlan] = useState<GeminiResponse | null>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState(true);

  const subjects = Object.values(Subject);
  const alphabet = ['A', 'B', 'C', 'D', 'E'];
  const scorePercentage = Math.round((result.correctCount / result.questions.length) * 100);

  useEffect(() => {
    async function loadPlan() {
      const plan = await generateStudyImprovementPlan(result);
      setImprovementPlan(plan);
      setIsLoadingPlan(false);
    }
    loadPlan();
  }, [result]);

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 animate-fadeIn space-y-8">
      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
        <div className="bg-slate-950 p-10 md:p-14 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-[100px]"></div>
          
          <div className="relative z-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="text-4xl font-black mb-3 italic tracking-tight">Resultado Final 🎯</h2>
              <p className="text-slate-400 font-medium text-lg">Seu desempenho no {result.mode === 'simulado' ? 'Simulado Semanal de 180Q' : 'Treino Diário'}.</p>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-white/10 p-6 rounded-[2rem] backdrop-blur-md border border-white/5 text-center min-w-[120px]">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Acertos</p>
                <p className="text-4xl font-black text-indigo-400">{result.correctCount}</p>
                <p className="text-xs font-bold text-slate-500 mt-1">de {result.questions.length}</p>
              </div>
              <div className="bg-indigo-600 p-6 rounded-[2rem] shadow-xl shadow-indigo-500/20 text-center min-w-[120px]">
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1">Precisão</p>
                <p className="text-4xl font-black">{scorePercentage}%</p>
                <p className="text-xs font-bold text-indigo-300 mt-1">{scorePercentage >= 70 ? 'Excelente' : 'Em Evolução'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-12 bg-indigo-50/50 border-b border-indigo-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
              <BrainCircuit size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">Plano de Melhoria IA (Google Search)</h3>
              <p className="text-sm font-medium text-slate-500">Baseado no seu desempenho e tendências atuais do ENEM</p>
            </div>
          </div>
          
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-indigo-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles size={40} className="text-indigo-600" />
            </div>
            {isLoadingPlan ? (
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-indigo-600"></div>
                <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">A IA está pesquisando tendências reais para você...</p>
              </div>
            ) : (
              <div className="prose prose-slate max-w-none text-slate-700 font-medium">
                <div className="whitespace-pre-wrap mb-6">{improvementPlan?.text}</div>
                
                {improvementPlan?.sources && improvementPlan.sources.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Fontes da Análise:</p>
                    <div className="flex flex-wrap gap-2">
                      {improvementPlan.sources.map((src, i) => (
                        <a 
                          key={i} 
                          href={src.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-lg text-indigo-600 text-xs font-bold hover:bg-indigo-100 transition-all"
                        >
                          <ExternalLink size={12} />
                          {src.title || "Ver fonte"}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-8 md:p-12 space-y-12">
          {subjects.map(subject => {
            const subjectQuestions = result.questions.filter(q => q.subject === subject);
            if (subjectQuestions.length === 0) return null;

            const subjectCorrect = subjectQuestions.filter(q => {
              const qIdx = result.questions.findIndex(quest => quest.id === q.id);
              return result.userAnswers[qIdx] === q.correctAnswer;
            }).length;

            const subjectPerc = Math.round((subjectCorrect / subjectQuestions.length) * 100);

            return (
              <div key={subject} className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h3 className="text-xl font-black flex items-center gap-3 text-slate-900">
                    <div className="w-1.5 h-8 bg-indigo-600 rounded-full"></div>
                    {subject}
                  </h3>
                  <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                    <TrendingUp size={16} className={subjectPerc >= 60 ? "text-green-500" : "text-orange-500"} />
                    <span className="text-sm font-black text-slate-600">{subjectCorrect} / {subjectQuestions.length}</span>
                    <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                       <div className={`h-full ${subjectPerc >= 60 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${subjectPerc}%` }}></div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  {subjectQuestions.map((q, idx) => {
                    const questionIdx = result.questions.findIndex(quest => quest.id === q.id);
                    const userAnswer = result.userAnswers[questionIdx];
                    const isCorrect = userAnswer === q.correctAnswer;
                    const isExpanded = expandedId === q.id;

                    return (
                      <div 
                        key={q.id} 
                        className={`group border-2 rounded-3xl transition-all duration-300 ${isCorrect ? 'bg-white border-green-50 hover:border-green-100' : 'bg-white border-red-50 hover:border-red-100'}`}
                      >
                        <button 
                          onClick={() => setExpandedId(isExpanded ? null : q.id)}
                          className="w-full flex items-center justify-between p-5 text-left"
                        >
                          <div className="flex items-center gap-5">
                            <span className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border-2 ${isCorrect ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                              {questionIdx + 1}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">{q.statement}</p>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{q.topic}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {isExpanded ? <ChevronUp size={20} className="text-slate-300" /> : <ChevronDown size={20} className="text-slate-300" />}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-10 md:px-20 pb-8 pt-2 animate-fadeIn border-t border-slate-50">
                            <p className="text-slate-700 font-medium mb-6 leading-relaxed">{q.statement}</p>
                            <div className="space-y-3 mb-8">
                              {q.options.map((opt, oIdx) => (
                                <div 
                                  key={oIdx}
                                  className={`p-4 rounded-2xl text-sm border-2 font-bold flex gap-4 items-center ${
                                    oIdx === q.correctAnswer 
                                      ? 'bg-green-50 border-green-500 text-green-800 shadow-sm shadow-green-100' 
                                      : (oIdx === userAnswer ? 'bg-red-50 border-red-500 text-red-800' : 'bg-white border-slate-100 text-slate-400')
                                  }`}
                                >
                                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] ${oIdx === q.correctAnswer ? 'bg-green-600 text-white' : oIdx === userAnswer ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                     {alphabet[oIdx]}
                                  </div>
                                  {opt}
                                  {oIdx === q.correctAnswer && <CheckCircle size={18} className="ml-auto" />}
                                  {oIdx === userAnswer && oIdx !== q.correctAnswer && <XCircle size={18} className="ml-auto" />}
                                </div>
                              ))}
                            </div>
                            <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-200 text-white relative overflow-hidden">
                              <Sparkles className="absolute -top-4 -right-4 text-white opacity-10" size={100} />
                              <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-indigo-200">Insight Acadêmico</p>
                              <p className="text-sm md:text-base font-bold leading-relaxed italic">
                                {q.explanation || `"${q.options[q.correctAnswer]}" é a resposta correta pois o ENEM prioriza a compreensão de ${q.topic} dentro da competência de ${q.subject.split(',')[0]}. Revise este ponto para garantir domínio total.`}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-12 border-t border-slate-100 bg-slate-50 flex justify-center">
          <Button onClick={onClose} size="lg" className="px-16 py-6 rounded-[2rem] shadow-2xl shadow-indigo-200 font-black text-xl hover:scale-105 transition-transform">
            Voltar para o Painel
          </Button>
        </div>
      </div>
    </div>
  );
};
