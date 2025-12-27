
import React from 'react';
import { User } from '../types';
import { Search, PlusCircle, LayoutDashboard, ShieldCheck, LogOut, Menu } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  onLoginClick: () => void;
  onLogout: () => void;
  setView: (view: string) => void;
  pendingClaimsCount?: number;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLoginClick, onLogout, setView, pendingClaimsCount = 0 }) => {
  const navigate = (v: string) => {
    setView(v);
    window.location.hash = v === 'home' ? '' : v;
  };

  return (
    <nav className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
      <div className="glass-panel rounded-full px-2 py-2 flex items-center shadow-2xl shadow-brand-dark/10 max-w-5xl w-full justify-between border-opacity-40">

        {/* Logo Section */}
        <div
          className="flex items-center gap-3 cursor-pointer group pl-2"
          onClick={() => navigate('home')}
        >
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:shadow-brand/25 transition-all duration-300">
            <img src="/klh_logo.png" alt="CampusTrace" className="w-8 h-8 object-contain" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-slate-800 hidden sm:block group-hover:text-brand transition-colors">
            CampusTrace
          </span>
        </div>

        {/* Desktop Nav Items */}
        <div className="hidden md:flex items-center bg-slate-100/50 rounded-full px-1 p-1 gap-1">
          {(!user || user.role !== 'Admin') && (
            <>
              <button onClick={() => navigate('home')} className="px-5 py-2 rounded-full text-sm font-medium text-slate-600 hover:bg-white hover:shadow-sm hover:text-brand transition-all">
                Discovery
              </button>
              <button onClick={() => navigate('report-found')} className="px-5 py-2 rounded-full text-sm font-medium text-slate-600 hover:bg-white hover:shadow-sm hover:text-brand transition-all flex items-center gap-2">
                <PlusCircle size={16} /> Found Item
              </button>
              <button onClick={() => navigate('report-lost')} className="px-5 py-2 rounded-full text-sm font-medium text-slate-500 hover:text-slate-700 transition-all">
                Report Lost
              </button>
            </>
          )}
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-2 pr-1">
          {user ? (
            <div className="flex items-center gap-3">
              {user.role !== 'Admin' && (
                <button onClick={() => navigate('dashboard')} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-600 transition-colors" title="Dashboard">
                  <LayoutDashboard size={18} />
                </button>
              )}
              {user.role === 'Admin' && (
                <button onClick={() => navigate('admin')} className="relative flex items-center gap-2 px-4 py-2 bg-slate-900 text-amber-400 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition shadow-lg">
                  <ShieldCheck size={14} /> Admin
                  {pendingClaimsCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] text-white ring-2 ring-white">
                      {pendingClaimsCount}
                    </span>
                  )}
                </button>
              )}

              <div className="hidden sm:flex flex-col items-end mr-2">
                <span className="text-slate-800 text-xs font-bold leading-tight">{user.name}</span>
                <span className="text-brand text-[10px] font-bold uppercase tracking-widest leading-tight">{user.role}</span>
              </div>

              <button onClick={onLogout} className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-500 transition-all" title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="bg-slate-900 hover:bg-brand text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all shadow-xl shadow-brand-dark/10 hover:shadow-brand/20 active:scale-95 flex items-center gap-2"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button className="md:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-600 transition-colors">
            <Menu size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
