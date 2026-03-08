import React, { useState, useRef } from 'react';
import { evaluateRedacaoPhoto } from '../services/geminiService';
import { Loader2, Camera, Upload, CheckCircle2, AlertCircle, Sparkles, Trophy, ShieldAlert, Info, PenTool } from 'lucide-react';

export const RedacaoSection: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<{
    score: number;
    errors: string[];
    improvements: string[];
    inspectorTips: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setEvaluation(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEvaluate = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const base64 = image.split(',')[1];
      const result = await evaluateRedacaoPhoto(base64);
      setEvaluation(result);
    } catch (err: any) {
      const isQuota = JSON.stringify(err).includes('429');
      setError(isQuota 
        ? "O Mestre está corrigindo muitas redações agora! Aguarde um minuto para processarmos a sua." 
        : "Erro ao avaliar a foto. Certifique-se de que o texto está legível e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fadeIn space-y-8 pb-20">
      <div className="bg-slate-950 p-8 md:p-14 rounded-[2.5rem] md:rounded-[3.5rem] text-white relative overflow-hidden shadow-2xl">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-600/20 rounded-full blur-[80px] md:blur-[100px]"></div>
        <div className="flex items-center gap-4 mb-6 relative z-10">
          <div className="p-3 bg-indigo-600 rounded-2xl">
            <Camera size={24} />
          </div>
          <h2 className="text-2xl md:text-4xl font-black italic uppercase">Scanner de <span className="text-indigo-400">Redação</span></h2>
        </div>
        <p className="text-slate-400 font-medium text-sm md:text-lg max-w-2xl relative z-10 leading-relaxed">
          Tire uma foto da sua redação escrita no caderno. O Bill irá analisar seu texto, dar uma nota e dicas valiosas de um inspetor do ENEM.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl">
            <h3 className="text-xl font-black text-slate-900 uppercase italic mb-6">Capturar Redação</h3>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`aspect-[3/4] rounded-[2rem] border-4 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden relative ${image ? 'border-indigo-600' : 'border-slate-100 hover:border-indigo-300 bg-slate-50'}`}
            >
              {image ? (
                <img src={image} alt="Redação" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="p-6 bg-indigo-50 text-indigo-600 rounded-full mb-4">
                    <Upload size={32} />
                  </div>
                  <p className="text-slate-500 font-black text-xs uppercase tracking-widest">Clique para Tirar Foto ou Upload</p>
                </>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                capture="environment"
                className="hidden" 
              />
            </div>

            <button 
              onClick={handleEvaluate}
              disabled={!image || loading}
              className="w-full mt-8 py-6 bg-indigo-600 text-white rounded-[1.8rem] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : <Sparkles size={24} />}
              {loading ? 'Analisando Matrix...' : 'Avaliar Redação'}
            </button>
            
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-xs font-bold">
                <ShieldAlert size={16} /> {error}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {evaluation ? (
            <div className="animate-fadeIn space-y-6">
              <div className="bg-slate-950 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Trophy size={80} />
                </div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-2">Nota Estimada</p>
                <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white mb-6">
                  {evaluation.score}
                </h3>
                <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${evaluation.score / 10}%` }}></div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
                <h4 className="text-slate-900 font-black uppercase italic mb-6 flex items-center gap-2">
                  <AlertCircle className="text-red-500" size={20} /> Onde você errou
                </h4>
                <ul className="space-y-3">
                  {evaluation.errors.map((err, i) => (
                    <li key={i} className="flex items-start gap-3 p-4 bg-red-50 rounded-2xl text-red-800 text-sm font-bold border border-red-100 italic">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 shrink-0"></div>
                      {err}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
                <h4 className="text-slate-900 font-black uppercase italic mb-6 flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-500" size={20} /> O que melhorar
                </h4>
                <ul className="space-y-3">
                  {evaluation.improvements.map((imp, i) => (
                    <li key={i} className="flex items-start gap-3 p-4 bg-emerald-50 rounded-2xl text-emerald-800 text-sm font-bold border border-emerald-100 italic">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 shrink-0"></div>
                      {imp}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-indigo-600 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-[60px]"></div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-white/20 rounded-2xl">
                    <Info size={24} />
                  </div>
                  <h4 className="text-xl font-black uppercase italic">Dica do Inspetor</h4>
                </div>
                <p className="text-lg font-bold leading-relaxed italic text-indigo-50 relative z-10">
                  "{evaluation.inspectorTips}"
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3rem] p-12 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
              <div className="p-6 bg-white rounded-full shadow-sm mb-6">
                <PenTool size={48} className="text-slate-300" />
              </div>
              <h4 className="text-slate-400 font-black uppercase italic mb-2">Aguardando Matrix</h4>
              <p className="text-slate-400 text-xs font-bold max-w-xs">Envie a foto da sua redação para receber a análise completa do Bill.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
