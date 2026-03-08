
import React, { useState, useEffect } from 'react';
import { GraduationCap, ShieldCheck, Sparkles, Mail, User as UserIcon, ArrowRight, AlertCircle, X, UserCircle, Lock, Loader2 } from 'lucide-react';
import { User, RegisteredProfile } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const ADMIN_EMAIL = 'trabalhosites001@gmail.com';

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '' });

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const email = formData.email.toLowerCase().trim();
    const profiles: RegisteredProfile[] = JSON.parse(localStorage.getItem('voce_enem_user_profiles') || '[]');
    const registeredEmails: string[] = JSON.parse(localStorage.getItem('voce_enem_registered_emails') || '[]');

    if (isRegistering) {
      if (registeredEmails.includes(email) || email === ADMIN_EMAIL) {
        setError("Este e-mail já possui cadastro. Use o login.");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        const newUser: User = { name: formData.name, email: email, isBlocked: false };
        const newProfiles = [...profiles, { name: formData.name, email: email, isBlocked: false }];
        localStorage.setItem('voce_enem_user_profiles', JSON.stringify(newProfiles));
        localStorage.setItem('voce_enem_registered_emails', JSON.stringify([...registeredEmails, email]));
        localStorage.setItem('voce_enem_user', JSON.stringify(newUser));
        onLogin(newUser);
        setIsLoading(false);
      }, 800);
    } else {
      const profile = profiles.find(p => p.email === email);
      
      if (email !== ADMIN_EMAIL && (!profile || !registeredEmails.includes(email))) {
        setError("Conta não encontrada. Cadastre-se primeiro.");
        return;
      }

      if (email !== ADMIN_EMAIL && profile?.isBlocked) {
        setError("ACESSO BLOQUEADO: Sua conta foi suspensa por violação dos termos. Entre em contato com o suporte.");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        const userToLogin: User = { 
          name: email === ADMIN_EMAIL ? "Administrador Mestre" : (profile?.name || "Estudante"), 
          email: email 
        };
        localStorage.setItem('voce_enem_user', JSON.stringify(userToLogin));
        onLogin(userToLogin);
        setIsLoading(false);
      }, 800);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4 relative font-sans overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-100 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-50 rounded-full blur-[100px]"></div>

      <div className="max-w-md w-full relative z-10 animate-fadeIn">
        <div className="bg-white/80 backdrop-blur-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-white">
          <div className="p-8 md:p-12">
            <div className="flex justify-center mb-8">
              <div className="p-5 bg-indigo-600 text-white rounded-[2rem] shadow-2xl">
                <GraduationCap size={40} />
              </div>
            </div>
            
            <div className="text-center mb-8">
              <h1 className="text-3xl font-black text-slate-900 mb-2 italic uppercase">Enem, Foco 1000</h1>
              <p className="text-slate-500 font-medium">{isRegistering ? 'Crie sua conta mestre.' : 'Identifique-se para entrar.'}</p>
            </div>

            {error && (
              <div className={`mb-6 p-5 rounded-2xl flex items-start gap-3 animate-shake ${error.includes('BLOQUEADO') ? 'bg-red-500 text-white border-2 border-red-600' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                {error.includes('BLOQUEADO') ? <Lock size={24} className="shrink-0" /> : <AlertCircle size={20} className="shrink-0 mt-0.5" />}
                <p className="text-xs font-black leading-tight uppercase tracking-tight">{error}</p>
              </div>
            )}

            <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
              <button onClick={() => setIsRegistering(false)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${!isRegistering ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Login</button>
              <button onClick={() => setIsRegistering(true)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest ${isRegistering ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Registro</button>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              {isRegistering && (
                <input 
                  type="text" 
                  required 
                  placeholder="Nome Completo" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  className="w-full px-6 py-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-indigo-500 outline-none font-bold"
                />
              )}
              <input 
                type="email" 
                required 
                placeholder="Seu E-mail" 
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                className="w-full px-6 py-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-indigo-500 outline-none font-bold"
              />
              <button type="submit" disabled={isLoading} className="w-full py-5 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-3">
                {isLoading ? <Loader2 size={24} className="animate-spin" /> : <>{isRegistering ? 'Cadastrar' : 'Entrar Agora'} <ArrowRight size={20} /></>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
