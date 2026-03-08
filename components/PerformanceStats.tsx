
import React from 'react';
import { UserStats } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Award, BookOpen, Target, ShieldCheck, Zap, Activity, Layers } from 'lucide-react';

interface PerformanceStatsProps {
  stats: UserStats;
}

export const PerformanceStats: React.FC<PerformanceStatsProps> = ({ stats }) => {
  const performanceData = Object.entries(stats.performancePerSubject || {}).map(([name, data]) => {
    const d = data as { correct: number; total: number };
    return {
      name: name.split(' ')[0],
      fullName: name,
      percentage: Math.round((d.correct / (d.total || 1)) * 100),
      raw: `${d.correct}/${d.total}`
    };
  });

  return (
    <div className="space-y-10 md:space-y-16 pb-16 animate-fadeIn">
      {/* Header Futurista Neon Restaurado */}
      <div className="bg-slate-950 p-12 md:p-20 rounded-[4.5rem] border border-white/10 shadow-[0_25px_60px_rgba(79,70,229,0.3)] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="space-y-6 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-4 text-indigo-400 mb-2">
              <Activity size={32} className="animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.5em]">Live Performance Scan Active</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter leading-none">
              Mapa <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Cognitivo</span>
            </h2>
            <p className="text-slate-400 font-medium max-w-2xl text-lg md:text-xl leading-relaxed">
              Sincronização neural completa. Analisando vetores de conhecimento em tempo real para otimizar sua rota rumo ao <span className="text-white font-bold">score máximo</span>.
            </p>
          </div>
          <div className="p-10 bg-white/5 backdrop-blur-3xl rounded-[3.5rem] border border-white/10 text-center min-w-[240px] shadow-3xl transform hover:scale-105 transition-transform duration-500">
             <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-3">Eficiência Total</p>
             <p className="text-7xl font-black text-white drop-shadow-[0_0_20px_rgba(99,102,241,0.5)]">{stats.totalAnswered > 0 ? Math.round((stats.correctAnswers / stats.totalAnswered) * 100) : 0}%</p>
             <div className="mt-6 flex items-center justify-center gap-3">
                <ShieldCheck size={20} className="text-emerald-500" />
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Verified Proficiency</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Gráfico Estilizado com Brilho Restaurado */}
        <div className="lg:col-span-2 bg-white p-10 md:p-14 rounded-[4rem] border border-slate-100 shadow-2xl relative overflow-hidden group">
          <div className="flex items-center justify-between mb-16">
            <div>
              <h3 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">Power Distribution</h3>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Domínio por Área de Conhecimento</p>
            </div>
            <div className="flex gap-3">
              <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse delay-150"></div>
            </div>
          </div>
          
          <div className="h-[450px] w-full">
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} layout="vertical" margin={{ left: -10, right: 30 }}>
                  <CartesianGrid strokeDasharray="4 4" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide domain={[0, 100]} />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontWeight: 900, fontSize: 13, textAnchor: 'start'}} 
                    width={90}
                  />
                  <Tooltip 
                    cursor={{fill: '#f8fafc', radius: 20}}
                    contentStyle={{ borderRadius: '32px', border: 'none', boxShadow: '0 30px 60px rgba(0,0,0,0.1)', fontSize: '15px', fontWeight: 'bold', padding: '24px' }}
                    itemStyle={{ color: '#4f46e5' }}
                  />
                  <Bar dataKey="percentage" radius={[0, 24, 24, 0]} barSize={40}>
                    {performanceData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.percentage >= 70 ? '#10b981' : entry.percentage >= 40 ? '#6366f1' : '#f43f5e'} 
                        className="filter drop-shadow-[0_0_10px_rgba(99,102,241,0.4)]"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-8 text-center">
                <div className="p-12 bg-slate-50 rounded-full border-4 border-dashed border-slate-200">
                    <Layers size={64} className="text-slate-200" />
                </div>
                <p className="font-black text-slate-400 uppercase tracking-[0.4em] text-sm">Aguardando Input de Dados...</p>
              </div>
            )}
          </div>
        </div>

        {/* Breakdown de Disciplinas - Cards de Poder Restaurados */}
        <div className="lg:col-span-1 space-y-5">
           {performanceData.length > 0 ? performanceData.map((area, idx) => (
              <div key={idx} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl transition-all hover:shadow-2xl hover:translate-x-3 group relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-indigo-50/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="flex items-center justify-between mb-5 relative z-10">
                     <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)] ${area.percentage >= 70 ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
                        <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest">{area.fullName.split(' ')[0]}</p>
                     </div>
                     <span className={`text-[11px] font-black px-3 py-1.5 rounded-xl ${area.percentage >= 70 ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                        {area.percentage}% LVL
                     </span>
                  </div>
                  <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden mb-5 relative">
                     <div className={`h-full transition-all duration-1000 relative z-10 ${area.percentage >= 70 ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)]'}`} style={{ width: `${area.percentage}%` }}></div>
                  </div>
                  <div className="flex justify-between items-center relative z-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status: {area.percentage >= 70 ? 'Sync Ok' : 'Em Calibração'}</p>
                    <p className="text-[11px] font-black text-slate-900">{area.raw} Questões</p>
                  </div>
              </div>
           )) : (
              <div className="h-full bg-slate-50/50 rounded-[4rem] border-4 border-dashed border-slate-200 flex items-center justify-center p-16 text-center">
                 <div>
                    <Zap size={48} className="mx-auto text-slate-200 mb-6" />
                    <p className="text-[11px] font-black text-slate-300 uppercase tracking-[0.3em]">Treine para carregar dados</p>
                 </div>
              </div>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-slate-950 p-12 md:p-16 rounded-[4.5rem] text-white border border-indigo-500/30 shadow-3xl flex items-center justify-between group overflow-hidden relative">
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-transparent"></div>
             <div className="relative z-10">
                <h4 className="text-[12px] font-black uppercase tracking-[0.5em] text-indigo-400 mb-4">Final Battle Score</h4>
                <p className="text-7xl font-black italic tracking-tighter drop-shadow-2xl">{stats.totalAnswered > 0 ? Math.round((stats.correctAnswers / stats.totalAnswered) * 100) : 0}%</p>
             </div>
             <div className="relative z-10 p-10 bg-indigo-500/10 rounded-[3rem] border border-indigo-500/20 shadow-[0_0_40px_rgba(79,70,229,0.2)] group-hover:scale-110 transition-transform duration-700">
                <Target size={56} className="text-indigo-400" />
             </div>
          </div>
          <div className="bg-white p-12 md:p-16 rounded-[4.5rem] border border-slate-100 shadow-2xl flex items-center justify-between group overflow-hidden relative transition-all hover:border-indigo-500/30">
             <div className="relative z-10">
                <h4 className="text-[12px] font-black uppercase tracking-[0.5em] text-slate-400 mb-4">Total Cognition Samples</h4>
                <p className="text-7xl font-black text-slate-900 italic tracking-tighter">{stats.totalAnswered}</p>
             </div>
             <div className="relative z-10 p-10 bg-slate-950 text-white rounded-[3rem] shadow-2xl transition-all group-hover:rotate-12 group-hover:bg-indigo-600">
                <BookOpen size={56} />
             </div>
          </div>
      </div>
    </div>
  );
};
