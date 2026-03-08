
import React, { useState, useEffect } from 'react';
import { Question, QuizMode, QuizResult } from '../types';
import { Button } from './Button';
import { getQuestionExplanation, generateImageForTopic } from '../services/geminiService';
import { ArrowLeft, ArrowRight, HelpCircle, CheckCircle, XCircle, Zap, AlertTriangle, Trophy, ExternalLink, Sparkles as SparklesIcon, Layers, ImageIcon, Loader2, Settings2, ShieldAlert, Wand2, Lightbulb } from 'lucide-react';

interface QuizProps {
  questions: Question[];
  mode: QuizMode;
  onComplete: (result: QuizResult) => void;
  onExit: () => void;
}

export const Quiz: React.FC<QuizProps> = ({ questions, mode, onComplete, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));
  const [isAnswered, setIsAnswered] = useState(false);
  const [explanation, setExplanation] = useState<{ concept: string, logic: string } | null>(null);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showExitWarning, setShowExitWarning] = useState(false);
  
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];
  const isDeferredFeedback = mode === 'simulado' || mode === 'daily';

  const handleSelect = (idx: number) => {
    if (isAnswered && !isDeferredFeedback) return;
    setSelectedOption(idx);
    
    if (isDeferredFeedback) {
      const newAnswers = [...userAnswers];
      newAnswers[currentIndex] = idx;
      setUserAnswers(newAnswers);
    }
  };

  const handleConfirm = async () => {
    if (selectedOption === null) return;
    
    if (isDeferredFeedback) {
      handleNext();
    } else {
      setIsAnswered(true);
      const isCorrect = selectedOption === currentQuestion.correctAnswer;
      if (isCorrect) {
        setCorrectCount(prev => prev + 1);
      }

      setIsLoadingExplanation(true);
      const res = await getQuestionExplanation(currentQuestion, selectedOption);
      setExplanation(res);
      setIsLoadingExplanation(false);

      const newAnswers = [...userAnswers];
      newAnswers[currentIndex] = selectedOption;
      setUserAnswers(newAnswers);
    }
  };

  const triggerImageGeneration = async () => {
    if (isImageLoading) return;
    
    setIsImageLoading(true);
    setImageError(null);
    
    const imageResult = await generateImageForTopic(`Tema: ${currentQuestion.topic}`);

    if (imageResult.data) {
      setGeneratedImageUrl(imageResult.data);
    } else {
      setImageError(imageResult.error || "Erro de renderização.");
    }
    setIsImageLoading(false);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setExplanation(null);
      setGeneratedImageUrl(null);
      setImageError(null);
      setIsImageLoading(false);
    } else {
      let finalCorrect = correctCount;
      if (isDeferredFeedback) {
        finalCorrect = userAnswers.reduce((acc, ans, idx) => {
          return acc + (ans === questions[idx].correctAnswer ? 1 : 0);
        }, 0);
      }

      onComplete({
        questions,
        userAnswers,
        correctCount: finalCorrect,
        mode
      });
    }
  };

  const alphabet = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="max-w-4xl mx-auto py-6 md:py-10 px-4 animate-fadeIn">
      {showExitWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-slate-100">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
               <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2 text-center uppercase italic">Abortar Missão?</h3>
            <p className="text-slate-500 text-xs text-center mb-8 font-bold leading-relaxed">Seu progresso atual nesta missão será perdido.</p>
            <div className="flex flex-col gap-3">
              <button onClick={() => setShowExitWarning(false)} className="w-full py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl shadow-lg hover:bg-indigo-700 transition-all">Manter Foco</button>
              <button onClick={onExit} className="w-full py-3 text-red-500 font-black uppercase tracking-widest text-[10px] hover:bg-red-50 rounded-xl transition-all">Sair Agora</button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <button onClick={() => isDeferredFeedback ? setShowExitWarning(true) : onExit()} className="text-slate-400 flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all hover:text-indigo-600 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Dashboard
          </button>
          
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center gap-3">
               <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse shadow-[0_0_8px_rgba(79,70,229,0.5)]"></div>
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scan Ativo:</span>
               <span className="text-[10px] font-bold text-slate-700">{mode === 'simulado' ? 'Simulado Estruturado' : 'Turbo Training'}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">{currentIndex + 1} / {questions.length}</span>
          <div className="w-full md:w-64 bg-slate-200 h-2.5 rounded-full overflow-hidden shadow-inner">
            <div className="bg-indigo-600 h-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(79,70,229,0.5)]" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden relative">
        <div className="p-8 md:p-16">
          <div className="flex flex-wrap items-center gap-3 mb-10">
            <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-xl uppercase border border-indigo-100 tracking-widest">{currentQuestion.subject.split(',')[0]}</span>
            <span className="px-4 py-1.5 bg-slate-100 text-slate-500 text-[10px] font-black rounded-xl uppercase tracking-widest">ENEM {currentQuestion.year}</span>
            
            <button 
              onClick={triggerImageGeneration}
              disabled={isImageLoading || generatedImageUrl !== null}
              className={`ml-auto flex items-center gap-2 px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                isImageLoading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 
                generatedImageUrl ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 
                'bg-indigo-600 text-white shadow-lg hover:scale-105 active:scale-95'
              }`}
            >
              {isImageLoading ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
              {generatedImageUrl ? 'Scan Concluído' : 'Scan Visual'}
            </button>
          </div>

          <h2 className="text-xl md:text-3xl font-black leading-snug text-slate-900 mb-12 italic tracking-tight">
            {currentQuestion.statement}
          </h2>

          <div className="grid gap-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              let borderClass = 'border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200';
              if (isSelected) borderClass = 'border-indigo-600 bg-indigo-50/50 shadow-xl ring-4 ring-indigo-500/5 translate-x-2';
              if (!isDeferredFeedback && isAnswered) {
                if (idx === currentQuestion.correctAnswer) borderClass = 'border-emerald-500 bg-emerald-50/50 shadow-emerald-100';
                else if (isSelected) borderClass = 'border-red-500 bg-red-50/50';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={`group w-full flex items-start gap-5 p-5 md:p-7 rounded-[2rem] border-2 text-left transition-all duration-300 ${borderClass}`}
                >
                  <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center font-black text-sm flex-shrink-0 transition-colors ${isSelected ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-300 group-hover:text-indigo-400 group-hover:border-indigo-400'}`}>
                    {alphabet[idx]}
                  </div>
                  <span className={`flex-grow text-sm md:text-xl font-bold leading-relaxed ${isSelected ? 'text-indigo-950' : 'text-slate-600'}`}>{option}</span>
                </button>
              );
            })}
          </div>

          {(generatedImageUrl || isImageLoading || (isAnswered && !isDeferredFeedback)) && (
            <div className="mt-16 space-y-10 animate-fadeIn">
              
              {(generatedImageUrl || isImageLoading || imageError) && (
                <div className="relative rounded-[3rem] overflow-hidden border-8 border-slate-50 shadow-2xl bg-slate-950 aspect-[16/9] max-w-full mx-auto group">
                  {isImageLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-6 bg-slate-950">
                      <Loader2 className="animate-spin text-indigo-500" size={64} />
                      <p className="text-[12px] font-black uppercase tracking-[0.4em] animate-pulse">Renderizando Scan Visual...</p>
                    </div>
                  ) : imageError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-10 text-center gap-6 bg-slate-950">
                      <ShieldAlert size={64} />
                      <p className="text-sm font-black uppercase tracking-widest italic">Recurso indisponível no momento</p>
                    </div>
                  ) : (
                    <img src={generatedImageUrl!} alt="Análise Visual" className="w-full h-full object-cover animate-fadeIn" />
                  )}
                </div>
              )}

              {!isDeferredFeedback && isAnswered && (
                <div className="bg-slate-950 p-10 md:p-16 rounded-[3rem] md:rounded-[4rem] shadow-3xl text-white relative overflow-hidden group">
                  <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-[60px] group-hover:scale-110 transition-transform duration-1000"></div>
                  
                  <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl">
                      <Zap size={28} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black uppercase italic tracking-tight">Análise do Mestre</h3>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">IA Educacional</p>
                    </div>
                  </div>

                  {isLoadingExplanation ? (
                    <div className="flex items-center gap-4 animate-pulse">
                      <Loader2 size={24} className="animate-spin text-indigo-500" />
                      <p className="text-lg font-black text-slate-400 uppercase italic tracking-widest">Sincronizando dados...</p>
                    </div>
                  ) : (
                    <div className="space-y-8 relative z-10">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-indigo-400">
                          <Lightbulb size={18} />
                          <p className="text-[10px] font-black uppercase tracking-widest">Conceito Chave</p>
                        </div>
                        <p className="text-lg md:text-2xl font-black italic text-white leading-tight">
                          {explanation?.concept}
                        </p>
                      </div>
                      
                      <div className="space-y-2 pt-6 border-t border-white/5">
                        <div className="flex items-center gap-2 text-slate-400">
                          <CheckCircle size={18} />
                          <p className="text-[10px] font-black uppercase tracking-widest">Lógica de Resolução</p>
                        </div>
                        <p className="text-base md:text-xl font-bold leading-relaxed text-slate-300">
                          {explanation?.logic}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-slate-50/80 backdrop-blur-md px-8 py-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
          {!isDeferredFeedback && isAnswered ? (
            <button 
              onClick={handleNext} 
              className="w-full md:w-auto px-16 py-6 bg-slate-950 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-600 hover:scale-[1.03] transition-all flex items-center justify-center gap-3 group"
            >
              {currentIndex < questions.length - 1 ? 'Próxima Questão' : 'Finalizar Treino'} 
              <ArrowRight className="group-hover:translate-x-2 transition-transform" size={20} />
            </button>
          ) : (
            <div className="w-full flex justify-end">
               <button 
                onClick={handleConfirm} 
                disabled={selectedOption === null} 
                className="w-full md:w-auto px-16 py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-700 hover:scale-[1.03] disabled:bg-slate-200 disabled:shadow-none transition-all active:scale-95 flex items-center justify-center"
              >
                {currentIndex < questions.length - 1 ? 'Salvar e Próxima' : 'Finalizar Missão'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
