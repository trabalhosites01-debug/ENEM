
import React from 'react';
import { UserStats, User, Subject } from '../types';
import { Target, Trophy, Zap, History, Clock, CheckCircle2, Cpu, BarChart3, Star, Calendar, Rocket, ChevronRight } from 'lucide-react';

interface DashboardProps {
  user: User;
  stats: UserStats;
  currentSubject: Subject;
  onUpdateUser: (updates: Partial<User>) => void;
  onStartDaily: () => void;
  onStartSimulado: (subject?: any) => void;
  onGoToChat: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, stats, currentSubject, onStartDaily }) => {
  const totalCorrectPerc = stats.totalAnswered > 0 ? Math.round((stats.correctAnswers / stats.totalAnswered) * 100) : 0;
  const lastSimulados = [...stats.simuladoHistory].reverse().slice(0, 3);

  return (
    <div className="space-y-6 md:space-y-10 pb-16 animate-fadeIn">
      {/* Hero Section - Monitoramento de Performance */}
      <div className="relative group overflow-hidden bg-slate-950 rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-14 shadow-[0_20px_60px_rgba(79,70,229,0.3)] border border-white/10">
        <div className="absolute -top-24 -right-24 w-64 md:w-96 h-64 md:h-96 bg-indigo-600/30 rounded-full blur-[100px] md:blur-[120px] animate-pulse"></div>
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 md:gap-12">
          <div className="text-center lg:text-left space-y-4 md:space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50/10 border border-indigo-500/20 rounded-full backdrop-blur-md">
              <BarChart3 size={14} className="text-indigo-400" />
              <span className="text-[9px] md:text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Sincronização: Ativa</span>
            </div>
            <h1 className="text-3xl md:text-7xl font-black text-white tracking-tighter leading-none italic uppercase">
              Core: <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient-x">{totalCorrectPerc}%</span>
            </h1>
            <p className="text-slate-400 font-medium text-xs md:text-xl max-w-lg leading-relaxed mx-auto lg:mx-0">
              Iniciando protocolo de aprovação. Sua taxa de sucesso está em <span className="text-white font-bold">expansão constante</span>, {user.name.split(' ')[0]}.
            </p>
          </div>
          
          <div className="relative">
             <div className="absolute inset-0 bg-indigo-500/30 rounded-full blur-[60px] scale-110 animate-pulse"></div>
             <div className="w-40 h-40 md:w-64 md:h-64 rounded-full border-[10px] md:border-[14px] border-white/5 flex flex-col items-center justify-center relative bg-slate-900 shadow-3xl overflow-hidden backdrop-blur-2xl">
                <div className="absolute inset-0 bg-gradient-to-t from-indigo-600/30 to-transparent"></div>
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="50%" cy="50%" r="42%" className="stroke-white/5 fill-none" strokeWidth="14" />
                  <circle 
                    cx="50%" cy="50%" r="42%" 
                    className="stroke-indigo-500 fill-none drop-shadow-[0_0_15px_rgba(99,102,241,0.6)]" 
                    strokeWidth="14" 
                    strokeDasharray="100 100"
                    strokeDashoffset={100 - totalCorrectPerc}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.19, 1, 0.22, 1)' }}
                  />
                </svg>
                <span className="text-4xl md:text-6xl font-black text-white z-10">{totalCorrectPerc}%</span>
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 z-10">Sync Level</span>
             </div>
          </div>
        </div>
      </div>

      {/* Daily Subject Highlight */}
      <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-700"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Calendar className="text-indigo-600" size={24} />
              <h2 className="text-xl md:text-2xl font-black text-slate-900 uppercase italic">Foco do Dia</h2>
            </div>
            <div>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-1">Área de Atuação</p>
              <p className="text-2xl md:text-4xl font-black text-slate-900 italic uppercase">{currentSubject}</p>
            </div>
            <p className="text-slate-500 font-bold text-sm md:text-base max-w-md">
              Hoje o protocolo foca em <span className="text-indigo-600">45 questões</span> inéditas geradas por IA para esta área.
            </p>
          </div>
          <button 
            onClick={onStartDaily}
            className="px-12 py-6 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-700 hover:scale-105 transition-all flex items-center gap-4 group"
          >
            Iniciar Missão <Rocket size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Métricas Principais */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <FuturisticMetricCard icon={<Target size={20} className="text-indigo-400" />} label="Meta Diária" value={`${stats.dailyProgress}/${stats.dailyGoal}`} trend="+12%" />
        <FuturisticMetricCard icon={<Zap size={20} className="text-orange-400" />} label="Streak" value={`${stats.streak}d`} trend="Max" />
        <FuturisticMetricCard icon={<Zap size={20} className="text-cyan-400" />} label="Questões" value={stats.totalAnswered} trend="Total" />
        <FuturisticMetricCard icon={<Star size={20} className="text-yellow-400" />} label="Acertos" value={stats.correctAnswers} trend="Geral" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
          {/* Histórico Recente */}
          <div className="bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <BarChart3 size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase italic">Histórico</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Atividade Recente</p>
              </div>
            </div>

            <div className="space-y-4">
              {lastSimulados.length > 0 ? lastSimulados.map((sim, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-indigo-600 shadow-sm border border-slate-100">
                      {sim.percentage}%
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-700">{sim.date}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{sim.correct} de {sim.total} acertos</p>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${sim.percentage >= 70 ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                </div>
              )) : (
                <div className="text-center py-10">
                   <p className="text-xs font-black text-slate-300 uppercase tracking-widest">Nenhum simulado realizado ainda</p>
                </div>
              )}
            </div>
          </div>

          {/* Destaque por Área */}
          <div className="bg-slate-900 p-6 md:p-10 rounded-[2.5rem] text-white relative overflow-hidden shadow-2xl">
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-600/10 rounded-full blur-[60px]"></div>
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-white/10 text-white rounded-xl backdrop-blur-md">
                <Trophy size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase italic">Foco de Calibração</h3>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Matérias Críticas</p>
              </div>
            </div>

            <div className="space-y-6 relative z-10">
               {Object.entries(stats.performancePerSubject).length > 0 ? Object.entries(stats.performancePerSubject).slice(0, 3).map(([subj, data], i) => {
                 // Fix: Property 'correct' does not exist on type 'unknown'.
                 // Explicitly cast 'data' to ensure properties are accessible.
                 const d = data as { correct: number; total: number };
                 const perc = Math.round((d.correct / d.total) * 100);
                 return (
                   <div key={i} className="space-y-2">
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                       <span className="text-slate-400">{subj.split(',')[0]}</span>
                       <span className={perc >= 70 ? 'text-emerald-400' : 'text-orange-400'}>{perc}%</span>
                     </div>
                     <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                       <div className={`h-full ${perc >= 70 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]'}`} style={{ width: `${perc}%` }}></div>
                     </div>
                   </div>
                 );
               }) : (
                <p className="text-xs font-bold text-slate-500 italic">Complete simulados para visualizar sua proficiência por área.</p>
               )}
            </div>
          </div>
      </div>
    </div>
  );
};

const FuturisticMetricCard = ({ icon, label, value, trend }: any) => (
  <div className="bg-white p-5 md:p-7 rounded-[2rem] md:rounded-[2.8rem] shadow-lg shadow-slate-200/40 border border-slate-100 flex flex-col gap-3 md:gap-5 transition-all hover:translate-y-[-5px]">
    <div className="flex items-center justify-between">
      <div className="p-3 md:p-4 bg-slate-950 text-white rounded-xl md:rounded-2xl shadow-xl">{icon}</div>
      <span className="text-[8px] md:text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{trend}</span>
    </div>
    <div>
      <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</p>
      <h4 className="text-lg md:text-2xl font-black text-slate-900 leading-tight">{value}</h4>
    </div>
  </div>
);
