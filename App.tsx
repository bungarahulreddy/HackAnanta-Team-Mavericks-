import React, { useState, useEffect } from 'react';
import { User, LostItem, FoundItem, Claim, UserRole } from './types';
import {
  getStoredData, addLostItemToStore, addFoundItemToStore, addClaimToStore,
  deleteFoundItemInStore,
  deleteLostItemInStore, findOrCreateUser
} from './store';
import Navbar from './components/Navbar';
import Feed from './components/Feed';
import ReportForm from './components/ReportForm';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import LoginModal from './components/LoginModal';
import ClaimModal from './components/ClaimModal';

import { ToastProvider, useToast } from './components/Toast';

const AppContent: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'report-lost' | 'report-found' | 'dashboard' | 'admin'>('home');
  const [showLogin, setShowLogin] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [pendingReport, setPendingReport] = useState<{ type: 'lost' | 'found', data: any } | null>(null);
  const [claimingItemId, setClaimingItemId] = useState<string | null>(null);
  const [data, setData] = useState(getStoredData());
  const { addToast } = useToast();

  // Theme logic removed to enforce Neo-Glass Executive consistency
  // The theme is now handled globally in index.html via CSS variables


  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'admin' && currentUser?.role === 'Admin') setView('admin');
      else if (hash === 'dashboard') setView('dashboard');
      else if (hash === 'report-lost') setView('report-lost');
      else if (hash === 'report-found') setView('report-found');
      else setView('home');
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [currentUser]);

  const handleLogin = (loginData: { email: string, name: string, role: UserRole }, password?: string) => {
    const user = findOrCreateUser(loginData.email, loginData.name, loginData.role, password);

    if (!user) {
      // Toast is optional here since we have inline error now, but keeping it doesn't hurt
      return false;
    }

    // If guest mode, we don't persist the session, but we allow the report to proceed with this user's ID
    if (isGuestMode) {
      addToast(`Thank you, ${user.name}.Reporting as guest...`, 'info');
    } else {
      setCurrentUser(user);
      addToast(`Welcome back, ${user.name} `, 'success');
    }

    setShowLogin(false);
    refreshData();

    if (pendingReport) {
      if (pendingReport.type === 'lost') {
        const newItem: LostItem = {
          ...pendingReport.data,
          id: 'L-' + Math.random().toString(36).substr(2, 6),
          reporterId: user.id,
          status: 'Reported',
          createdAt: Date.now()
        };
        setData(addLostItemToStore(newItem));
        window.location.hash = 'dashboard';
        addToast("Lost item reported successfully.", 'success');
      } else {
        const newItem: FoundItem = {
          ...pendingReport.data,
          id: 'F-' + Math.random().toString(36).substr(2, 6),
          finderId: user.id,
          status: 'Reported',
          createdAt: Date.now()
        };
        setData(addFoundItemToStore(newItem));
        window.location.hash = '';
        addToast("Thank you! Found item reported.", 'success');
      }
      setPendingReport(null);
    }
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    window.location.hash = '';
    addToast("Logged out successfully.", 'info');
  };

  const refreshData = () => setData(getStoredData());

  const addLostItem = (item: any) => {
    if (!currentUser) {
      setPendingReport({ type: 'lost', data: item });
      setIsGuestMode(false);
      setShowLogin(true);
      return;
    }
    const newItem: LostItem = {
      ...item,
      id: 'L-' + Math.random().toString(36).substr(2, 6),
      reporterId: currentUser.id,
      status: 'Reported',
      createdAt: Date.now()
    };
    setData(addLostItemToStore(newItem));
    window.location.hash = 'dashboard';
    addToast("Lost item reported successfully.", 'success');
  };

  const addFoundItem = (item: any) => {
    if (!currentUser) {
      setPendingReport({ type: 'found', data: item });
      setIsGuestMode(true);
      setShowLogin(true);
      return;
    }
    const newItem: FoundItem = {
      ...item,
      id: 'F-' + Math.random().toString(36).substr(2, 6),
      finderId: currentUser.id,
      status: 'Reported',
      createdAt: Date.now()
    };
    setData(addFoundItemToStore(newItem));
    window.location.hash = '';
    addToast("Thank you! Found item reported.", 'success');
  };

  const handleInitiateClaim = (itemId: string) => {
    if (!currentUser) {
      setIsGuestMode(false);
      setShowLogin(true);
    } else {
      setClaimingItemId(itemId);
    }
  };

  const handleConfirmClaim = (details: string) => {
    if (!currentUser || !claimingItemId) return;
    const newClaim: Claim = {
      id: 'C-' + Math.random().toString(36).substr(2, 6),
      itemId: claimingItemId,
      userId: currentUser.id,
      verificationDetails: details,
      status: 'Pending',
      createdAt: Date.now()
    };
    setData(addClaimToStore(newClaim));
    setClaimingItemId(null);
    window.location.hash = 'dashboard';
    addToast("Claim submitted for verification.", 'success');
  };

  const handleDelete = (id: string, type: 'found' | 'lost') => {
    if (type === 'found') {
      setData(deleteFoundItemInStore(id));
      addToast("Item deleted successfully.", 'success');
    } else {
      setData(deleteLostItemInStore(id));
      addToast("Report deleted successfully.", 'success');
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900 font-sans">
      <Navbar
        user={currentUser}
        onLoginClick={() => {
          setIsGuestMode(false);
          setShowLogin(true);
        }}
        onLogout={handleLogout}
        setView={setView}
        pendingClaimsCount={data.claims.filter(c => c.status === 'Pending').length}
      />

      <main className="flex-grow container mx-auto px-4 py-12">
        {view === 'home' && (
          <Feed
            items={data.foundItems}
            lostItems={data.lostItems}
            onClaim={handleInitiateClaim}
            onDelete={handleDelete}
            users={data.users}
            user={currentUser}
          />
        )}

        {view === 'report-lost' && (
          <ReportForm
            type="lost"
            foundItems={data.foundItems}
            onSubmit={addLostItem}
            onCancel={() => window.location.hash = ''}
          />
        )}

        {view === 'report-found' && (
          <ReportForm
            type="found"
            onSubmit={addFoundItem}
            onCancel={() => window.location.hash = ''}
          />
        )}

        {view === 'dashboard' && currentUser && (
          <Dashboard
            user={currentUser}
            lostItems={data.lostItems.filter(i => i.reporterId === currentUser.id)}
            foundItems={data.foundItems}
            claims={data.claims.filter(c => c.userId === currentUser.id)}
            onClaimFromMatch={handleInitiateClaim}
            users={data.users}
          />
        )}

        {view === 'admin' && currentUser?.role === 'Admin' && (
          <AdminDashboard
            lostItems={data.lostItems}
            foundItems={data.foundItems}
            claims={data.claims}
            refreshData={refreshData}
          />
        )}
      </main>

      <footer className="bg-slate-900 text-white py-20 mt-20">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-xl overflow-hidden flex items-center justify-center p-1 border border-slate-700">
                <img src="/klh_logo.png" alt="KLH Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-black text-2xl tracking-tighter">CampusTrace</span>
            </div>
            <p className="text-slate-500 font-bold text-sm max-w-xs leading-relaxed italic">
              Empowering the university community to recover what matters. Smart, secure, and reliable.
            </p>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-[10px] text-brand mb-6">Service Hub</h4>
            <ul className="space-y-4 text-slate-400 font-bold text-sm">
              <li><button onClick={() => setView('home')} className="hover:text-brand transition">Hack Ananta</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-[10px] text-brand mb-6">Safety HQ</h4>
            <p className="text-slate-400 font-bold text-sm leading-relaxed">
              Campus Security Headquarters<br />
              KLH Bachupally
            </p>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-20 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              &copy; {new Date().getFullYear()} CampusTrace Operations. All rights reserved.
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest text-brand">
              Project is built by Team Mavericks
            </p>
          </div>
          <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-600">
            <span className="hover:text-brand cursor-pointer transition">Privacy Protocol</span>
            <span className="hover:text-brand cursor-pointer transition">Security Standards</span>
          </div>
        </div>
      </footer>

      {showLogin && <LoginModal onLogin={handleLogin} onClose={() => setShowLogin(false)} isGuestAction={isGuestMode} />}

      {
        claimingItemId && (
          <ClaimModal
            item={data.foundItems.find(i => i.id === claimingItemId) || null}
            onClose={() => setClaimingItemId(null)}
            onConfirm={handleConfirmClaim}
          />
        )
      }
    </div >
  );
};


const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
};

export default App;
