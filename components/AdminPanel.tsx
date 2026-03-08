
import React, { useState, useEffect } from 'react';
import { Users, Search, ShieldAlert, Mail, Lock, Unlock, ShieldCheck, LogOut } from 'lucide-react';
import { RegisteredProfile } from '../types';

interface AdminPanelProps {
  onLogout: () => void;
}

const ADMIN_EMAIL = 'trabalhosites001@gmail.com';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onLogout }) => {
  const [profiles, setProfiles] = useState<RegisteredProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = () => {
    const profilesData = localStorage.getItem('voce_enem_user_profiles');
    if (profilesData) {
      setProfiles(JSON.parse(profilesData));
    }
  };

  const toggleBlockStatus = (email: string) => {
    if (email === ADMIN_EMAIL) return;

    const currentProfiles: RegisteredProfile[] = JSON.parse(localStorage.getItem('voce_enem_user_profiles') || '[]');
    const profileIndex = currentProfiles.findIndex(p => p.email === email);
    
    if (profileIndex !== -1) {
      currentProfiles[profileIndex].isBlocked = !currentProfiles[profileIndex].isBlocked;
      localStorage.setItem('voce_enem_user_profiles', JSON.stringify(currentProfiles));
      setProfiles(currentProfiles);
      
      alert(currentProfiles[profileIndex].isBlocked ? `ACESSO BLOQUEADO para ${email}` : `ACESSO RESTAURADO para ${email}`);
    }
  };

  const filteredProfiles = profiles.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fadeIn pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-950 p-8 md:p-12 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px]"></div>
        <div className="relative z-10 flex items-center gap-6">
          <div className="p-5 bg-indigo-600 rounded-[2rem] shadow-xl">
            <ShieldAlert size={36} />
          </div>
          <div>
            <h1 className="text-3xl font-black italic uppercase tracking-tight">Gestão de Acesso</h1>
            <p className="text-indigo-400 font-bold text-sm uppercase tracking-widest mt-1">Painel Administrativo Mestre</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 z-10">
          <div className="bg-white/5 px-8 py-5 rounded-[2rem] border border-white/10 backdrop-blur-md">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Total de Alunos</p>
              <p className="text-4xl font-black">{profiles.length}</p>
          </div>
          
          <button 
            onClick={onLogout}
            className="flex flex-col items-center justify-center p-5 bg-red-600/20 hover:bg-red-600 border border-red-500/30 rounded-[2rem] transition-all group shadow-lg"
          >
            <LogOut size={24} className="text-red-500 group-hover:text-white transition-colors mb-1" />
            <span className="text-[9px] font-black uppercase tracking-tighter text-red-500 group-hover:text-white">Encerrar Sessão</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-8 md:p-10 rounded-[3rem] shadow-sm border border-slate-100">
        <div className="mb-10 relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
          <input 
            type="text" 
            placeholder="Pesquisar por nome ou e-mail..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-16 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] focus:border-indigo-500 outline-none transition-all font-bold text-slate-700"
          />
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-100">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Estudante</th>
                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">E-mail</th>
                <th className="py-6 px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status de Acesso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProfiles.map((p) => (
                <tr key={p.email} className={`group hover:bg-slate-50/50 transition-colors ${p.isBlocked ? 'bg-red-50/20' : ''}`}>
                  <td className="py-6 px-8">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm border-2 ${
                        p.email === ADMIN_EMAIL ? 'bg-indigo-600 border-indigo-600 text-white' : (p.isBlocked ? 'bg-red-50 border-red-100 text-red-400' : 'bg-white border-slate-100 text-slate-600')
                      }`}>
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className={`font-black ${p.isBlocked ? 'text-red-400 line-through' : 'text-slate-800'}`}>{p.name}</p>
                        {p.email === ADMIN_EMAIL && <span className="text-[9px] font-black text-indigo-500 uppercase">Master Admin</span>}
                      </div>
                    </div>
                  </td>
                  <td className="py-6 px-8 font-bold text-slate-500 text-sm">
                    {p.email}
                  </td>
                  <td className="py-6 px-8 text-center">
                    {p.email !== ADMIN_EMAIL ? (
                      <button 
                        onClick={() => toggleBlockStatus(p.email)}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all mx-auto ${
                          p.isBlocked ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-100'
                        }`}
                      >
                        {p.isBlocked ? <><Lock size={14} /> Bloqueado</> : <><ShieldCheck size={14} /> Ativo</>}
                      </button>
                    ) : (
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Protegido</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
