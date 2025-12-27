
import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { X, Mail, Shield, User as UserIcon, LogIn, Lock, AlertTriangle } from 'lucide-react';

interface LoginModalProps {
  onLogin: (user: any, password?: string) => boolean;
  onClose: () => void;
  isGuestAction?: boolean;
}

const LoginModal: React.FC<LoginModalProps> = ({ onLogin, onClose, isGuestAction = false }) => {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [role, setRole] = useState<UserRole>('Student');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.toLowerCase().trim();

    // Institutional Domain Validation
    if (!normalizedEmail.endsWith('@klh.edu.in')) {
      setError('Access restricted. Please use your official @klh.edu.in email.');
      return;
    }

    // Student ID check: Must start with numbers if role is Student
    if (!isAdminMode && role === 'Student') {
      const idPart = normalizedEmail.split('@')[0];
      if (!/^\d+$/.test(idPart)) {
        setError('Students must use their numeric ID (e.g., 232001@klh.edu.in).');
        return;
      }
    }

    if (!isGuestAction && !password) {
      setError('Please enter your password.');
      return;
    }

    if (!normalizedEmail || !name) {
      setError('Please fill in all required fields.');
      return;
    }

    const finalRole = isAdminMode ? 'Admin' : role;

    const success = onLogin({
      id: Math.random().toString(36).substr(2, 9),
      name,
      email: normalizedEmail,
      role: finalRole,
      password: isGuestAction ? undefined : password,
      points: 0
    }, isGuestAction ? undefined : password);

    if (!success) {
      setError(isAdminMode ? 'Invalid admin credentials.' : 'Invalid password. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white/20">
        <div className="p-6 border-b border-slate-50 flex justify-between items-start bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{isGuestAction ? 'Quick Report' : (isAdminMode ? 'Admin Portal' : 'Identity Access')}</h2>
            <p className="text-slate-500 font-medium italic text-sm">{isGuestAction ? 'Help us thank you for your honesty.' : 'Join the CampusTrace ecosystem.'}</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white rounded-full text-slate-400 transition shadow-sm">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2 animate-in slide-in-from-top-2">
              <AlertTriangle size={16} /> {error}
            </div>
          )}

          {!isGuestAction && (
            <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => { setIsAdminMode(false); setRole('Student'); setError(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-black transition-all ${!isAdminMode ? 'bg-white text-brand shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                USER LOGIN
              </button>
              <button
                type="button"
                onClick={() => { setIsAdminMode(true); setRole('Admin'); setError(null); }}
                className={`flex-1 py-2 rounded-lg text-xs font-black transition-all ${isAdminMode ? 'bg-white text-brand shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                ADMIN PORTAL
              </button>
            </div>
          )}

          {!isAdminMode && (
            <div className="space-y-4 animate-in slide-in-from-left-4 duration-300">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select Access Role</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Student', 'Faculty', 'Staff'] as UserRole[]).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-3 rounded-xl text-xs font-black border-2 transition-all flex items-center justify-center gap-2 ${role === r
                      ? 'border-brand bg-brand-ring text-brand shadow-xl shadow-brand-ring'
                      : 'border-slate-100 bg-white text-slate-400 hover:border-slate-200'
                      }`}
                  >
                    <UserIcon size={14} /> {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-bold text-slate-900"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{isAdminMode ? 'Admin Gmail' : 'Campus Email'}</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminMode ? "admin@klh.edu.in" : "yourRollno@klh.edu.in"}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-bold text-slate-900"
                />
              </div>
            </div>
            {!isGuestAction && (
              <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-bold text-slate-900"
                  />
                </div>
                {!isAdminMode && (
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400 font-bold tracking-wide">Default: klh@123</span>
                    <button type="button" onClick={() => alert("Please contact Campus IT support at it-support@klh.edu.in to reset your credentials.")} className="text-brand font-bold uppercase tracking-widest hover:underline">
                      Forgot Password?
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-2xl shadow-slate-200 hover:bg-slate-800 transition transform active:scale-[0.98] flex items-center justify-center gap-3"
          >
            <LogIn size={20} /> {isGuestAction ? 'Continue Report' : (isAdminMode ? 'Admin Access' : 'Grant Access')}
          </button>

          <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            {isAdminMode ? 'Secured Administrative Terminal' : 'Institutional verification required'}
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
