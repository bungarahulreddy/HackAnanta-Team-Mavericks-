
import React, { useState } from 'react';
import { User, LostItem, FoundItem, Claim, MatchSuggestion } from '../types';
import { Package, Clock, Search, AlertCircle, CheckCircle2, HandHelping, Sparkles, ArrowRight } from 'lucide-react';
import { getAILostFoundMatches } from '../services/geminiService';
import Leaderboard from './Leaderboard';

interface DashboardProps {
  user: User;
  lostItems: LostItem[];
  foundItems: FoundItem[];
  claims: Claim[];
  onClaimFromMatch: (itemId: string) => void;
  users: User[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, lostItems, foundItems, claims, onClaimFromMatch, users }) => {
  const [matchingResults, setMatchingResults] = useState<Record<string, { matches: MatchSuggestion[], loading: boolean }>>({});

  const runAIMatch = async (lostItem: LostItem) => {
    setMatchingResults(prev => ({ ...prev, [lostItem.id]: { matches: [], loading: true } }));
    const matches = await getAILostFoundMatches(lostItem, foundItems);
    setMatchingResults(prev => ({ ...prev, [lostItem.id]: { matches, loading: false } }));
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-brand-ring text-brand-dark px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">My Account</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Welcome, {user.name}</h1>
          <p className="text-slate-500 font-medium italic">Track your reports and view intelligent matches.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-slate-50 px-6 py-4 rounded-3xl border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-white text-brand rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
              <Package size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Reports</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{lostItems.length}</p>
            </div>
          </div>
          <div className="bg-slate-50 px-6 py-4 rounded-3xl border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-white text-green-600 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Claims</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{claims.length}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <AlertCircle size={24} className="text-amber-500" />
              My Lost Reports
            </h2>
            <button onClick={() => window.location.hash = 'report-lost'} className="text-brand font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              Report New Loss <ArrowRight size={16} />
            </button>
          </div>

          {lostItems.length === 0 ? (
            <div className="bg-white p-20 text-center rounded-[3rem] border border-dashed border-slate-200">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search size={32} className="text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium mb-4 italic">No active lost reports.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {lostItems.map(item => (
                <div key={item.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-brand/10 transition"></div>

                  <div className="relative z-10 flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-black text-2xl text-slate-800 leading-tight group-hover:text-brand transition">{item.name}</h3>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mt-1">{item.category}</p>
                    </div>
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${item.status === 'Reported' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                      item.status === 'Matched' ? 'bg-brand-ring text-brand border-brand/10' :
                        item.status === 'Claimed' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                          'bg-green-50 text-green-600 border-green-100'
                      }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="relative z-10 grid grid-cols-2 gap-4 text-sm font-bold text-slate-500 mb-8">
                    <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl">
                      <Clock size={18} className="text-slate-300" />
                      {new Date(item.dateLost).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl">
                      <Search size={18} className="text-slate-300" />
                      {item.location}
                    </div>
                  </div>

                  <div className="relative z-10 pt-6 border-t border-slate-50 space-y-4">
                    <button
                      onClick={() => runAIMatch(item)}
                      disabled={matchingResults[item.id]?.loading}
                      className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition active:scale-[0.98] disabled:opacity-70"
                    >
                      {matchingResults[item.id]?.loading ? (
                        <>
                          <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                          AI Analysis In Progress...
                        </>
                      ) : (
                        <>
                          <Sparkles size={18} className="text-brand-light" />
                          Find AI Matches
                        </>
                      )}
                    </button>

                    {matchingResults[item.id] && !matchingResults[item.id].loading && (
                      <div className="space-y-4 animate-in slide-in-from-top-4 duration-500 pt-2">
                        <div className="flex items-center justify-between px-2">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Intelligent Matches Found</h4>
                          <span className="text-[9px] bg-brand-ring text-brand px-2 py-0.5 rounded font-black tracking-widest uppercase border border-brand/10">Experimental AI</span>
                        </div>
                        {matchingResults[item.id].matches.length > 0 ? (
                          matchingResults[item.id].matches.map(match => {
                            const foundItem = foundItems.find(fi => fi.id === match.foundItemId);
                            const alreadyClaimed = claims.some(c => c.itemId === match.foundItemId);

                            return (
                              <div key={match.foundItemId} className="p-6 bg-gradient-to-br from-brand/5 to-white rounded-[2rem] border border-brand/10 shadow-inner">
                                <div className="flex justify-between items-start mb-4">
                                  <div className="space-y-1">
                                    <p className="font-black text-lg text-brand-dark">{foundItem?.name || 'Unknown Item'}</p>
                                    <p className="text-xs text-brand/70 font-medium italic leading-relaxed">"{match.reason}"</p>
                                  </div>
                                  <div className="bg-brand text-white px-3 py-1.5 rounded-xl text-xs font-black shrink-0 shadow-lg shadow-brand-ring">
                                    {match.score}% Score
                                  </div>
                                </div>
                                <div className="flex justify-end pt-4 border-t border-brand/10">
                                  {alreadyClaimed ? (
                                    <span className="text-xs text-green-600 font-black flex items-center gap-2">
                                      <CheckCircle2 size={16} /> Verification Pending
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => onClaimFromMatch(match.foundItemId)}
                                      className="text-xs bg-brand text-white px-5 py-2.5 rounded-xl font-black hover:bg-brand-dark transition flex items-center gap-2 shadow-xl shadow-brand-ring"
                                    >
                                      <HandHelping size={16} /> This is mine
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="p-8 text-center bg-slate-50 rounded-[2rem] border border-slate-100">
                            <p className="text-xs text-slate-400 font-bold italic">No strong matches identified yet. Try updating your description features.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-8">
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
            <CheckCircle2 size={24} className="text-brand" />
            Verification Queue
          </h2>
          <div className="space-y-6">
            {claims.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-[2.5rem] border border-slate-100 shadow-sm border-dashed">
                <p className="text-slate-400 font-bold italic text-sm">No active claims.</p>
              </div>
            ) : (
              claims.map(claim => {
                const item = foundItems.find(fi => fi.id === claim.itemId);
                return (
                  <div key={claim.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition hover:shadow-xl hover:-translate-y-1">
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Request Ref: {claim.id.substr(0, 5)}</span>
                      <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest ${claim.status === 'Pending' ? 'bg-blue-50 text-blue-600' :
                        claim.status === 'Approved' ? 'bg-green-50 text-green-600' :
                          'bg-red-50 text-red-600'
                        }`}>
                        {claim.status}
                      </span>
                    </div>
                    <h4 className="font-black text-xl text-slate-800 mb-1 leading-tight">{item?.name || 'Unknown Item'}</h4>
                    <p className="text-[10px] text-slate-400 font-black mb-6 uppercase tracking-widest">{new Date(claim.createdAt).toLocaleDateString()}</p>

                    {claim.status === 'Approved' && (
                      <div className="bg-green-50 p-6 rounded-2xl text-xs text-green-700 font-bold leading-relaxed border border-green-100 flex flex-col gap-2">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                          <span>Official Approval Issued. Please collect your item.</span>
                        </div>
                        {(claim.pickupLocation || claim.pickupTime) && (
                          <div className="mt-2 text-[10px] uppercase font-black tracking-widest bg-white/50 p-3 rounded-lg border border-green-200/50">
                            PICKUP: {claim.pickupLocation || 'Security Desk'} @ {claim.pickupTime || '10:00 - 16:00'}
                          </div>
                        )}
                      </div>
                    )}
                    {claim.status === 'Pending' && (
                      <div className="bg-slate-50 p-6 rounded-2xl text-xs text-slate-500 font-bold leading-relaxed border border-slate-100 italic">
                        Our security officers are currently reviewing your ownership proof. Expect a response within 24-48 hours.
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100">
        <Leaderboard users={users} />
      </div>
    </div>
  );
};

export default Dashboard;
