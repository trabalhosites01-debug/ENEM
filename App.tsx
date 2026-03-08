
import React, { useState, useEffect } from 'react';
import { UserStats, Question, QuizResult, QuizMode, Subject, User, SimuladoEntry, RegisteredProfile } from './types';
import { Dashboard } from './components/Dashboard';
import { PerformanceStats } from './components/PerformanceStats';
import { Quiz } from './components/Quiz';
import { Gabarito } from './components/Gabarito';
import { Login } from './components/Login';
import { ChatRoom } from './components/ChatRoom';
import { AdminPanel } from './components/AdminPanel';
import { MOCK_QUESTIONS } from './constants';
import { generateQuestionsForSubject } from './services/geminiService';
import { PandaLogo } from './components/PandaLogo';
import { 
  GraduationCap, 
  LayoutDashboard, 
  Menu, 
  LogOut, 
  MessageSquare, 
  ShieldCheck, 
  Loader2, 
  Rocket, 
  X, 
  Zap, 
  LayoutGrid, 
  ChevronRight, 
  ArrowRight 
} from 'lucide-react';

const ADMIN_EMAIL = 'trabalhosites001@gmail.com';

const getSubjectOfDay = (): Subject => {
  const day = new Date().getDay(); // 0 (Sun) to 6 (Sat)
  // 1: Seg, 2: Ter, 3: Qua, 4: Qui, 5: Sex, 6: Sab, 0: Dom
  const subjects = [
    Subject.Humanas,    // Dom
    Subject.Linguagens, // Seg
    Subject.Humanas,    // Ter
    Subject.Natureza,   // Qua
    Subject.Matematica, // Qui
    Subject.Linguagens, // Sex
    Subject.Natureza    // Sab
  ];
  return subjects[day];
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'performance' | 'quiz' | 'results' | 'chat' | 'admin' | 'simulados'>('dashboard');
  const [quizMode, setQuizMode] = useState<QuizMode>('daily');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  
  const [stats, setStats] = useState<UserStats>({
    totalAnswered: 0,
    correctAnswers: 0,
    streak: 0,
    dailyGoal: 15,
    dailyProgress: 0,
    simuladoHistory: [],
    performancePerSubject: {}
  });

  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [isPrefetching, setIsPrefetching] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('voce_enem_user');
    setUser(null);
    setView('dashboard');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    const checkAuth = () => {
      const savedUser = localStorage.getItem('voce_enem_user');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser) as User;
        const profiles: RegisteredProfile[] = JSON.parse(localStorage.getItem('voce_enem_user_profiles') || '[]');
        const currentProfile = profiles.find(p => p.email === parsedUser.email);
        
        if (parsedUser.email !== ADMIN_EMAIL && (!currentProfile || currentProfile.isBlocked)) {
          handleLogout();
          if (currentProfile?.isBlocked) alert("Sua conta foi bloqueada pelo administrador.");
          return;
        }

        setUser(parsedUser);
        const savedStats = localStorage.getItem(`stats_${parsedUser.email}`);
        if (savedStats) setStats(JSON.parse(savedStats));
      }
      setIsAuthChecking(false);
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (user && stats) localStorage.setItem(`stats_${user.email}`, JSON.stringify(stats));
  }, [stats, user]);

  // Pre-fetch questions for the day automatically
  useEffect(() => {
    if (user && activeQuestions.length === 0 && !isPrefetching) {
      const prefetch = async () => {
        setIsPrefetching(true);
        const subject = getSubjectOfDay();
        try {
          const generated = await generateQuestionsForSubject(subject, 45);
          if (generated && generated.length > 0) {
            setActiveQuestions(generated);
          } else {
            const filtered = MOCK_QUESTIONS.filter(q => q.subject === subject);
            setActiveQuestions(shuffleArray(filtered.length > 0 ? filtered : MOCK_QUESTIONS).slice(0, 45));
          }
        } catch (error) {
          console.error("Prefetch error:", error);
          setActiveQuestions(shuffleArray(MOCK_QUESTIONS).slice(0, 45));
        } finally {
          setIsPrefetching(false);
        }
      };
      prefetch();
    }
  }, [user, activeQuestions.length, isPrefetching]);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const onStartDaily = async () => {
    setQuizMode('daily');
    if (activeQuestions.length > 0) {
      setView('quiz');
      return;
    }
    
    setIsLoadingQuestions(true);
    const subject = getSubjectOfDay();
    
    try {
      const generated = await generateQuestionsForSubject(subject, 45);
      if (generated && generated.length > 0) {
        setActiveQuestions(generated);
        setView('quiz');
      } else {
        const filtered = MOCK_QUESTIONS.filter(q => q.subject === subject);
        setActiveQuestions(shuffleArray(filtered.length > 0 ? filtered : MOCK_QUESTIONS).slice(0, 45));
        setView('quiz');
      }
    } catch (error) {
      setActiveQuestions(shuffleArray(MOCK_QUESTIONS).slice(0, 45));
      setView('quiz');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const onStartSimulado = async (subject?: Subject) => {
    setQuizMode('simulado');
    setIsLoadingQuestions(true);
    
    let questions: Question[] = [];
    if (!subject) {
      questions = shuffleArray(MOCK_QUESTIONS).slice(0, 45);
    } else {
      questions = MOCK_QUESTIONS.filter(q => q.subject === subject);
    }
    
    setActiveQuestions(questions);
    setIsLoadingQuestions(false);
    setView('quiz');
  };

  const onCompleteQuiz = (result: QuizResult) => {
    setLastResult(result);
    const newStats = { ...stats };
    newStats.totalAnswered += result.questions.length;
    newStats.correctAnswers += result.correctCount;
    
    if (result.mode === 'daily') {
      newStats.dailyProgress = Math.min(newStats.dailyGoal, newStats.dailyProgress + result.questions.length);
      newStats.streak += 1;
    } else {
      newStats.lastSimuladoDate = new Date().toISOString();
      newStats.simuladoHistory.push({
        id: Date.now().toString(),
        date: new Date().toLocaleDateString(),
        correct: result.correctCount,
        total: result.questions.length,
        percentage: Math.round((result.correctCount / result.questions.length) * 100)
      });
    }

    result.questions.forEach((q, idx) => {
      const subject = q.subject;
      if (!newStats.performancePerSubject[subject]) {
        newStats.performancePerSubject[subject] = { total: 0, correct: 0 };
      }
      newStats.performancePerSubject[subject].total += 1;
      if (result.userAnswers[idx] === q.correctAnswer) {
        newStats.performancePerSubject[subject].correct += 1;
      }
    });

    setStats(newStats);
    setView('results');
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={(u) => setUser(u)} />;
  }

  const isAdmin = user.email === ADMIN_EMAIL;

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col relative overflow-hidden">
       {isLoadingQuestions && (
         <div className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-md flex flex-col items-center justify-center text-slate-900 p-6 text-center">
            <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
            <h2 className="text-xl font-black uppercase tracking-widest">Preparando Questões</h2>
            <p className="text-slate-500 text-xs font-bold mt-2">Sincronizando com a base de dados...</p>
         </div>
       )}

       <div className="flex flex-1 overflow-hidden">
         {isSidebarOpen && (
           <div 
             className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[55]"
             onClick={() => setIsSidebarOpen(false)}
           />
         )}

         <aside className={`fixed inset-y-0 left-0 z-[60] w-72 bg-white border-r border-slate-100 transform transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
            <div className="p-6 md:p-8 h-full flex flex-col">
              <div className="flex items-center justify-between mb-10 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-slate-950 text-white rounded-2xl">
                    <PandaLogo size={24} />
                  </div>
                  <h1 className="text-xl font-black italic uppercase text-slate-900 tracking-tighter">Bill</h1>
                </div>
                <button onClick={toggleSidebar} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <Menu size={24} />
                </button>
              </div>

              <nav className="flex-grow overflow-y-auto space-y-1 md:space-y-2 pr-2 custom-sidebar-nav">
                <NavItem active={view === 'dashboard'} onClick={() => { setView('dashboard'); setIsSidebarOpen(false); }} icon={<LayoutDashboard size={20} />} label="Painel" />
                <NavItem active={view === 'chat'} onClick={() => { setView('chat'); setIsSidebarOpen(false); }} icon={<MessageSquare size={20} />} label="Tutor Bill" />
                {isAdmin && <NavItem active={view === 'admin'} onClick={() => { setView('admin'); setIsSidebarOpen(false); }} icon={<ShieldCheck size={20} />} label="Admin" />}
                <div className="h-10" />
              </nav>

              <div className="mt-auto pt-6 border-t border-slate-100 space-y-4 shrink-0">
                 <button 
                   onClick={handleLogout}
                   className="w-full flex items-center gap-4 px-5 py-4 rounded-xl md:rounded-2xl font-black text-sm text-red-500 hover:bg-red-50 transition-all"
                 >
                   <LogOut size={20} /> Sair da Conta
                 </button>
                 <p className="text-[10px] font-black text-slate-300 uppercase text-center italic tracking-widest">Protocolo Seguro Ativo</p>
              </div>
            </div>
         </aside>

         <main className="flex-1 flex flex-col min-h-screen w-full transition-all duration-500 overflow-y-auto">
            <header className="h-16 md:h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 md:px-12 flex items-center justify-between sticky top-0 z-40 shrink-0">
               <button onClick={toggleSidebar} className="p-2 text-slate-500 hover:text-indigo-600 transition-colors">
                 <Menu size={24} />
               </button>
               <div className="flex items-center gap-3 md:gap-4 ml-auto">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-black text-indigo-600 shadow-sm">{user.name.charAt(0)}</div>
               </div>
            </header>

            <div className={`${view === 'chat' ? 'p-0 flex-grow flex flex-col overflow-hidden' : 'p-4 md:p-8 lg:p-12 max-w-7xl mx-auto w-full'}`}>
               {view === 'dashboard' && <Dashboard user={user} stats={stats} currentSubject={getSubjectOfDay()} onUpdateUser={(u) => setUser({...user, ...u})} onStartDaily={onStartDaily} onStartSimulado={onStartSimulado} onGoToChat={() => setView('chat')} />}
               {view === 'simulados' && <SimuladosSelection stats={stats} onStartSimulado={onStartSimulado} onStartDaily={onStartDaily} />}
               {view === 'performance' && <PerformanceStats stats={stats} />}
               {view === 'chat' && <ChatRoom user={user} />}
               {view === 'admin' && isAdmin && <AdminPanel onLogout={handleLogout} />}
               {view === 'quiz' && <Quiz questions={activeQuestions} mode={quizMode} onComplete={onCompleteQuiz} onExit={() => setView('dashboard')} />}
               {view === 'results' && lastResult && <Gabarito result={lastResult} onClose={() => setView('dashboard')} />}
            </div>
         </main>
       </div>
       
       <style dangerouslySetInnerHTML={{ __html: `
         .custom-sidebar-nav::-webkit-scrollbar { width: 4px; }
         .custom-sidebar-nav::-webkit-scrollbar-track { background: transparent; }
         .custom-sidebar-nav::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
       `}} />
    </div>
  );
};

const SimuladosSelection = ({ stats, onStartSimulado, onStartDaily }: any) => {
  const canStartSimulado = (): { allowed: boolean; remaining?: number } => {
    if (!stats.lastSimuladoDate) return { allowed: true };
    const last = new Date(stats.lastSimuladoDate);
    const diff = Date.now() - last.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    return { allowed: days >= 15, remaining: Math.ceil(15 - days) };
  };

  const simuladoStatus = canStartSimulado();

  return (
    <div className="animate-fadeIn space-y-6 md:space-y-10">
      <div className="bg-slate-950 p-6 md:p-14 rounded-[2rem] md:rounded-[3.5rem] text-white relative overflow-hidden shadow-2xl">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-600/20 rounded-full blur-[80px] md:blur-[100px] animate-pulse"></div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase mb-4 relative z-10">Central de <span className="text-indigo-400">Comando</span></h2>
        <p className="text-slate-400 font-medium text-xs md:text-lg max-w-xl relative z-10 leading-relaxed">
          Inicie protocolos de treino acelerado ou encare a Matrix completa de simulados. Sua jornada para o mil começa aqui.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
        <div className="bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-xl flex flex-col group hover:translate-y-[-5px] transition-all">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-orange-600 text-white rounded-2xl shadow-lg group-hover:rotate-12 transition-transform">
              <Zap size={28} fill="currentColor" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 uppercase italic">Burst Mode</h3>
              <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Treino Diário (45Q)</p>
            </div>
          </div>
          <p className="text-slate-500 font-bold mb-10 text-sm md:text-base">Protocolo de 45 questões da área do dia. Foco total na calibração neural.</p>
          <button 
            onClick={onStartDaily}
            className="w-full mt-auto py-5 md:py-6 bg-slate-950 text-white rounded-[1.8rem] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-orange-600 hover:scale-[1.03] transition-all flex items-center justify-center gap-3"
          >
            Ativar Ignição <Rocket size={20} />
          </button>
        </div>

        <div className="bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-xl flex flex-col group hover:translate-y-[-5px] transition-all">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-indigo-600 text-white rounded-2xl shadow-lg group-hover:rotate-12 transition-transform">
              <LayoutGrid size={28} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 uppercase italic">Full Matrix</h3>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Simulado Completo (180Q)</p>
            </div>
          </div>
          <p className="text-slate-500 font-bold mb-10 text-sm md:text-base">A experiência definitiva. 180 questões divididas em dois blocos de 90. Prepare-se para o dia real.</p>
          
          {simuladoStatus.allowed ? (
            <button 
              onClick={() => onStartSimulado('full')}
              className="w-full mt-auto py-5 md:py-6 bg-slate-950 text-white rounded-[1.8rem] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-600 hover:scale-[1.03] transition-all flex items-center justify-center gap-3"
            >
              Iniciar Protocolo <ArrowRight size={20} />
            </button>
          ) : (
            <div className="w-full mt-auto p-5 md:p-6 bg-slate-50 rounded-[1.8rem] border border-slate-100 flex items-center justify-center gap-3 text-slate-400 font-black text-[10px] uppercase tracking-widest">
              Bloqueado: {simuladoStatus.remaining} dias restantes
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


const NavItem = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl md:rounded-2xl font-black text-sm transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}>
    {icon} {label}
  </button>
);

export default App;
