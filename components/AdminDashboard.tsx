
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { LostItem, FoundItem, Claim, User } from '../types';
import { Shield, Check, X, BarChart3, Users, Clock, ArrowUpRight, Activity, Trash2, Package, Search, Camera, UserCheck, History, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { generateRecoveryReport } from '../services/geminiService';
import { updateClaimStatusInStore, deleteFoundItemInStore, deleteLostItemInStore, getStoredData, completeHandoverInStore } from '../store';

interface AdminDashboardProps {
  lostItems: LostItem[];
  foundItems: FoundItem[];
  claims: Claim[];
  refreshData: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ lostItems, foundItems, claims, refreshData }) => {
  const [aiReport, setAiReport] = useState<string>('Crunching real-time campus data...');
  const [tab, setTab] = useState<'claims' | 'database' | 'history' | 'reopened'>('claims');
  const [dbSubTab, setDbSubTab] = useState<'found' | 'lost'>('found');
  const [capturingClaimId, setCapturingClaimId] = useState<string | null>(null);
  const [approvingClaimId, setApprovingClaimId] = useState<string | null>(null);
  const [reopeningClaimId, setReopeningClaimId] = useState<string | null>(null);
  /* 
    Changed default location to empty string as per request.
    Time defaults to 10:00 (10 AM).
  */
  const [pickupDetails, setPickupDetails] = useState({ location: '', time: '10:00' });
  const [cctvRequest, setCctvRequest] = useState({ date: '', timeRange: '', place: '' });
  const videoRef = useRef<HTMLVideoElement>(null);

  const allUsers = useMemo(() => getStoredData().users, []);

  const stats = useMemo(() => {
    const totalFound = foundItems.length;
    const returned = foundItems.filter(i => i.status === 'Returned').length;
    const recoveryRate = totalFound > 0 ? Math.round((returned / totalFound) * 100) : 0;
    const pendingClaims = claims.filter(c => c.status === 'Pending').length;

    return { totalFound, returned, recoveryRate, pendingClaims };
  }, [foundItems, claims]);

  const sortedFoundItems = useMemo(() => {
    return [...foundItems].sort((a, b) => {
      // Prioritize Electronics (Devices)
      if (a.category === 'Electronics' && b.category !== 'Electronics') return -1;
      if (a.category !== 'Electronics' && b.category === 'Electronics') return 1;
      return b.createdAt - a.createdAt;
    });
  }, [foundItems]);

  useEffect(() => {
    generateRecoveryReport(stats).then(setAiReport);
  }, [stats]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (capturingClaimId && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(s => {
          stream = s;
          if (videoRef.current) videoRef.current.srcObject = s;
        })
        .catch(err => console.error("Camera error:", err));
    }
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [capturingClaimId]);

  const handleClaimAction = (claimId: string, status: 'Pending' | 'Approved' | 'Rejected') => {
    if (status === 'Approved') {
      setApprovingClaimId(claimId);
    } else {
      updateClaimStatusInStore(claimId, status);
      refreshData();
    }
  };

  const confirmApproval = () => {
    if (!approvingClaimId) return;

    // Validate Location
    if (!pickupDetails.location.trim()) {
      alert('Please enter a pickup location.');
      return;
    }

    // Validate Time (08:00 to 18:00) logic is constrained by UI, but keeping check
    const [hours] = pickupDetails.time.split(':').map(Number);
    // Allowing up to 17:00 (5 PM) as start time
    if (hours < 8 || hours > 17) {
      alert('Pickup time must be between 08:00 AM and 05:00 PM');
      return;
    }

    updateClaimStatusInStore(approvingClaimId, 'Approved', pickupDetails.location, pickupDetails.time);
    setApprovingClaimId(null);
    refreshData();
  };

  const handleCapturePhoto = () => {
    if (videoRef.current && capturingClaimId) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const photo = canvas.toDataURL('image/jpeg');
        completeHandoverInStore(capturingClaimId, photo);
        setCapturingClaimId(null);
        refreshData();
      }
    }
  };

  const handleDeleteItem = (itemId: string, type: 'found' | 'lost') => {
    if (confirm(`Are you sure you want to delete this ${type} item report? This cannot be undone.`)) {
      if (type === 'found') deleteFoundItemInStore(itemId);
      else deleteLostItemInStore(itemId);
      refreshData();
    }
  };

  const handleReopenCase = () => {
    if (!reopeningClaimId) return;

    // Simulate sending CCTV request
    alert(`CCTV Request Submitted to Security:\n\nDate: ${cctvRequest.date}\nTime: ${cctvRequest.timeRange}\nLocation: ${cctvRequest.place}\n\nCase Reopened.`);

    // Revert status to Pending
    updateClaimStatusInStore(reopeningClaimId, 'Reopened');
    setReopeningClaimId(null);
    setCctvRequest({ date: '', timeRange: '', place: '' });
    refreshData();
  };

  const chartData = [
    { name: 'Mon', items: 4 },
    { name: 'Tue', items: 7 },
    { name: 'Wed', items: 5 },
    { name: 'Thu', items: 12 },
    { name: 'Fri', items: 8 },
    { name: 'Sat', items: 2 },
    { name: 'Sun', items: 3 },
  ];

  const getClaimer = (userId: string) => allUsers.find(u => u.id === userId);

  // Helper to update time components
  const updateTimePart = (type: 'hour' | 'minute', val: number) => {
    let [h, m] = pickupDetails.time.split(':').map(Number);
    if (type === 'hour') h = val;
    if (type === 'minute') m = val;
    setPickupDetails(prev => ({ ...prev, time: `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}` }));
  };

  const currentHour = parseInt(pickupDetails.time.split(':')[0]);
  const currentMinute = parseInt(pickupDetails.time.split(':')[1]);

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      {/* Camera Modal */}
      {capturingClaimId && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl border border-white/20">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Handover Proof</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Capture ID Card / Receipt</p>
              </div>
              <button onClick={() => setCapturingClaimId(null)} className="p-3 hover:bg-slate-100 rounded-full text-slate-400 transition"><X size={24} /></button>
            </div>
            <div className="relative aspect-video bg-slate-100">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none flex items-center justify-center">
                <div className="w-3/4 h-3/4 border-2 border-dashed border-white/80 rounded-2xl"></div>
              </div>
            </div>
            <div className="p-10 flex gap-4">
              <button onClick={() => setCapturingClaimId(null)} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition">Cancel</button>
              <button onClick={handleCapturePhoto} className="flex-[2] py-4 bg-brand text-white font-bold rounded-2xl shadow-xl hover:bg-brand-dark transition flex items-center justify-center gap-3">
                <Camera size={20} /> Capture & Release
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {approvingClaimId && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl border border-white/20 p-8 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Approve Handover</h3>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Set Pickup Instructions</p>
              </div>
              <button onClick={() => setApprovingClaimId(null)} className="p-3 hover:bg-slate-100 rounded-full text-slate-400 transition"><X size={24} /></button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Pickup Location</label>
                <input
                  type="text"
                  value={pickupDetails.location}
                  onChange={(e) => setPickupDetails({ ...pickupDetails, location: e.target.value })}
                  placeholder="Enter location (e.g. Security Block A)"
                  className="w-full bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-ring placeholder:text-slate-300"
                />
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Pickup Time (08:00 AM - 05:00 PM)</label>

                {/* Minutes Input */}
                <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl w-fit mb-4">
                  <span className="text-xs font-bold text-slate-400 uppercase ml-2">Minutes:</span>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={currentMinute}
                    onChange={(e) => {
                      let val = parseInt(e.target.value) || 0;
                      if (val < 0) val = 0;
                      if (val > 59) val = 59;
                      updateTimePart('minute', val);
                    }}
                    className="w-16 bg-white px-2 py-1 rounded-lg border border-slate-200 font-black text-center focus:outline-none focus:ring-2 focus:ring-brand-ring"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Select Hour</label>
                  <div className="grid grid-cols-5 gap-2">
                    {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(h => {
                      const displayHour = h > 12 ? h - 12 : h;
                      const ampm = h >= 12 ? 'PM' : 'AM';
                      return (
                        <button
                          key={h}
                          onClick={() => updateTimePart('hour', h)}
                          className={`py-2 rounded-xl font-black text-xs transition-all flex flex-col items-center justify-center gap-0.5 ${currentHour === h ? 'bg-brand text-white shadow-lg ring-2 ring-brand-ring ring-offset-1' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                        >
                          <span className="text-sm">{displayHour}</span>
                          <span className={`text-[8px] uppercase tracking-wider ${currentHour === h ? 'text-brand-light' : 'text-slate-400'}`}>{ampm}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 p-4 bg-slate-50 rounded-2xl flex items-center justify-between border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Formatted Time</span>
                  <span className="text-lg font-black text-slate-800">
                    {currentHour > 12 ? currentHour - 12 : (currentHour === 0 ? 12 : currentHour)}:{currentMinute.toString().padStart(2, '0')} {currentHour >= 12 ? 'PM' : 'AM'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={() => setApprovingClaimId(null)} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition">Cancel</button>
              <button onClick={confirmApproval} className="flex-[2] py-4 bg-brand text-white font-bold rounded-2xl shadow-xl hover:bg-brand-dark transition flex items-center justify-center gap-3">
                <Check size={20} /> Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reopen Case / CCTV Modal */}
      {reopeningClaimId && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl border border-white/20 p-8 space-y-6">
            <div className="flex justify-between items-center bg-red-50 p-4 rounded-3xl border border-red-100">
              <div>
                <h3 className="text-xl font-black text-red-600 tracking-tight flex items-center gap-2"><ShieldAlert size={20} /> Reopen Investigation</h3>
                <p className="text-red-400 text-[10px] font-bold uppercase tracking-widest">Protocol Override</p>
              </div>
              <button onClick={() => setReopeningClaimId(null)} className="p-2 hover:bg-white rounded-full text-red-300 transition"><X size={20} /></button>
            </div>

            <p className="text-sm font-medium text-slate-600 leading-relaxed italic border-l-4 border-slate-200 pl-4">
              "Initiating this protocol will revert the item status pending security review. CCTV footage request is mandatory."
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Target Date</label>
                <input
                  type="date"
                  value={cctvRequest.date}
                  onChange={(e) => setCctvRequest({ ...cctvRequest, date: e.target.value })}
                  className="w-full bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Time Range</label>
                  <input
                    type="text"
                    placeholder="e.g. 14:00 - 15:00"
                    value={cctvRequest.timeRange}
                    onChange={(e) => setCctvRequest({ ...cctvRequest, timeRange: e.target.value })}
                    className="w-full bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-ring"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Library"
                    value={cctvRequest.place}
                    onChange={(e) => setCctvRequest({ ...cctvRequest, place: e.target.value })}
                    className="w-full bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-ring"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button onClick={() => setReopeningClaimId(null)} className="flex-1 py-4 font-bold text-slate-500 hover:bg-slate-50 rounded-2xl transition">Cancel</button>
              <button
                onClick={handleReopenCase}
                disabled={!cctvRequest.date || !cctvRequest.timeRange || !cctvRequest.place}
                className="flex-[2] py-4 bg-red-600 text-white font-bold rounded-2xl shadow-xl hover:bg-red-700 transition flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Camera size={20} /> Request CCTV & Reopen
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-900 p-10 rounded-[3rem] text-white">
        <div>
          <h1 className="text-4xl font-black mb-2 tracking-tight">Campus Operations</h1>
          <p className="text-slate-400 font-medium italic">Security control panel for property recovery management.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-brand p-4 rounded-2xl shadow-xl shadow-brand-ring">
            <Shield size={32} />
          </div>
          <div className="bg-white/10 backdrop-blur p-4 rounded-2xl border border-white/10">
            <Activity size={32} className="text-blue-400" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Discoveries', value: stats.totalFound, icon: ArrowUpRight, color: 'text-brand', bg: 'bg-brand/10' },
          { label: 'Successful Returns', value: stats.returned, icon: Check, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Recovery Score', value: `${stats.recoveryRate}%`, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Requests', value: stats.pendingClaims, icon: Users, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((s, idx) => (
          <div
            key={idx}
            onClick={() => s.label === 'Active Requests' ? setTab('claims') : null}
            className={`bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition hover:shadow-xl hover:-translate-y-1 ${s.label === 'Active Requests' ? 'cursor-pointer hover:ring-2 ring-brand-ring' : ''}`}
          >
            <div className={`w-14 h-14 ${s.bg} ${s.color} rounded-2xl flex items-center justify-center mb-6 shadow-inner`}>
              <s.icon size={28} />
            </div>
            <p className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">{s.label}</p>
            <p className="text-4xl font-black text-slate-900 leading-tight tracking-tight">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex bg-white p-2 rounded-2xl border border-slate-100 w-fit">
            <button
              onClick={() => setTab('claims')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'claims' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Active Requests
            </button>
            <button
              onClick={() => setTab('database')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'database' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Global Database
            </button>
            <button
              onClick={() => setTab('history')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'history' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Release History
            </button>
            <button
              onClick={() => setTab('reopened')}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'reopened' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Reopened Cases
            </button>
          </div>

          {tab === 'claims' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Action Required</h2>
                <span className="text-[10px] bg-brand text-white px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em]">Verification Desk</span>
              </div>
              <div className="divide-y divide-slate-100">
                {claims.filter(c => c.status === 'Pending' || c.status === 'Approved').length === 0 ? (
                  <div className="p-20 text-center text-slate-400 font-bold italic">Queue cleared. Operational efficiency at 100%.</div>
                ) : (
                  claims.filter(c => c.status === 'Pending' || c.status === 'Approved').map(claim => {
                    const item = foundItems.find(f => f.id === claim.itemId);
                    const claimer = getClaimer(claim.userId);
                    return (
                      <div key={claim.id} className="p-8 hover:bg-slate-50/80 transition-all flex flex-col gap-6">
                        <div className="flex flex-col md:flex-row gap-8 justify-between items-start">
                          <div className="space-y-4 flex-grow">
                            <div className="flex flex-wrap items-center gap-4">
                              <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest border ${claim.status === 'Approved' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-brand-ring text-brand border-brand/10'}`}>
                                {claim.status === 'Approved' ? 'Ready for Handover' : `Request ID: ${claim.id.substr(0, 6)}`}
                              </span>
                              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{new Date(claim.createdAt).toLocaleString()}</span>
                            </div>
                            <h4 className="font-black text-2xl text-slate-800 leading-tight">{item?.name || 'Unknown Item'}</h4>
                            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 shadow-inner">
                              <p className="text-[9px] text-slate-400 uppercase font-black mb-2 tracking-widest">Claimant Details:</p>
                              <div className="flex items-center gap-4 mb-4">
                                <div className="w-10 h-10 bg-brand-ring text-brand rounded-full flex items-center justify-center"><Users size={18} /></div>
                                <div>
                                  <p className="text-sm font-black text-slate-800">{claimer?.name || 'Unknown'}</p>
                                  <p className="text-xs font-bold text-slate-400">{claimer?.email || claim.userId}</p>
                                </div>
                              </div>
                              <p className="text-[9px] text-slate-400 uppercase font-black mb-2 tracking-widest">Ownership Evidence:</p>
                              <p className="text-sm text-slate-700 font-medium italic leading-relaxed">"{claim.verificationDetails}"</p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 w-full md:w-64 shrink-0">
                            {claim.status === 'Pending' ? (
                              <>
                                <button
                                  onClick={() => handleClaimAction(claim.id, 'Approved')}
                                  className="w-full bg-brand text-white px-6 py-4 rounded-2xl font-black hover:bg-brand-dark transition shadow-lg shadow-brand-ring flex items-center justify-center gap-3"
                                >
                                  <Check size={18} /> Approve Proof
                                </button>
                                <button
                                  onClick={() => handleClaimAction(claim.id, 'Rejected')}
                                  className="w-full bg-white text-red-500 border border-red-100 px-6 py-4 rounded-2xl font-black hover:bg-red-50 transition flex items-center justify-center gap-3"
                                >
                                  <X size={18} /> Reject Claim
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setCapturingClaimId(claim.id)}
                                className="w-full bg-slate-900 text-white px-6 py-5 rounded-2xl font-black hover:bg-slate-800 transition shadow-xl flex items-center justify-center gap-3 animate-pulse"
                              >
                                <Camera size={20} /> Record Handover
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {tab === 'database' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center bg-slate-50/50 gap-4">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Inventory Management</h2>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setDbSubTab('found')}
                    className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${dbSubTab === 'found' ? 'bg-white text-brand shadow-sm' : 'text-slate-400'}`}
                  >
                    Found Items
                  </button>
                  <button
                    onClick={() => setDbSubTab('lost')}
                    className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${dbSubTab === 'lost' ? 'bg-white text-brand shadow-sm' : 'text-slate-400'}`}
                  >
                    Lost Reports
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {dbSubTab === 'found' ? (
                  foundItems.length === 0 ? (
                    <div className="p-20 text-center text-slate-400 font-bold italic">No found items in database.</div>
                  ) : (
                    sortedFoundItems.map(item => (
                      <div key={item.id} className={`p-6 hover:bg-slate-50/80 transition-all flex items-center justify-between ${item.category === 'Electronics' ? 'bg-blue-50/30' : ''}`}>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                            {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-400 uppercase font-black">{item.category}</div>}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">{item.name}</h4>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{item.status} • {item.location}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteItem(item.id, 'found')}
                          className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))
                  )
                ) : (
                  lostItems.length === 0 ? (
                    <div className="p-20 text-center text-slate-400 font-bold italic">No lost reports in database.</div>
                  ) : (
                    lostItems.map(item => (
                      <div key={item.id} className="p-6 hover:bg-slate-50/80 transition-all flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center flex-shrink-0 text-brand/30">
                            <Search size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800">{item.name}</h4>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{item.status} • {item.location}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteItem(item.id, 'lost')}
                          className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))
                  )
                )}
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Handover Ledger</h2>
                <span className="text-[10px] bg-green-600 text-white px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em]">Verified History</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {claims.filter(c => c.status === 'HandedOver').length === 0 ? (
                  <div className="p-20 text-center text-slate-400 font-bold italic">No recorded handovers yet.</div>
                ) : (
                  claims.filter(c => c.status === 'HandedOver').map(claim => {
                    const item = foundItems.find(f => f.id === claim.itemId);
                    const claimer = getClaimer(claim.userId);
                    return (
                      <div key={claim.id} className="p-8 hover:bg-slate-50/5 transition-all flex flex-col md:flex-row gap-8 items-center">
                        <div className="w-40 h-40 bg-slate-100 rounded-2xl overflow-hidden shrink-0 shadow-lg border-2 border-white ring-1 ring-slate-100">
                          {claim.handoverPhoto ? <img src={claim.handoverPhoto} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] font-black uppercase text-slate-300">No Photo</div>}
                        </div>
                        <div className="flex-grow space-y-4">
                          <div className="flex items-center gap-3">
                            <History size={16} className="text-brand-light" />
                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{new Date(claim.handoverTimestamp || 0).toLocaleString()}</span>
                          </div>
                          <h4 className="text-xl font-black text-slate-800">{item?.name || 'Retired Item'}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-50 p-4 rounded-xl">
                              <p className="text-[8px] text-slate-400 uppercase font-black mb-1">Claimant</p>
                              <p className="text-xs font-black text-slate-700">{claimer?.name || 'Unknown'}</p>
                              <p className="text-[10px] font-bold text-slate-500">{claimer?.email || claim.userId}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl">
                              <p className="text-[8px] text-slate-400 uppercase font-black mb-1">Item Ref</p>
                              <p className="text-xs font-black text-slate-700">{claim.itemId}</p>
                              <p className="text-[10px] font-bold text-slate-500">{item?.category}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <div className="bg-green-50 text-green-600 p-4 rounded-full mx-auto">
                            <UserCheck size={28} />
                          </div>
                          <button
                            onClick={() => {
                              setReopeningClaimId(claim.id);
                              // Pre-fill location if possible, or reset
                              setCctvRequest({ date: '', timeRange: '', place: item?.location || '' });
                            }}
                            className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:bg-red-50 px-3 py-2 rounded-xl transition flex items-center gap-1 border border-transparent hover:border-red-100"
                          >
                            <ShieldAlert size={12} /> Reopen Case
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}

          {tab === 'reopened' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Reopened Cases</h2>
                <span className="text-[10px] bg-red-100 text-red-600 px-4 py-1.5 rounded-full font-black uppercase tracking-[0.2em]">Investigation Mode</span>
              </div>
              <div className="divide-y divide-slate-100">
                {claims.filter(c => c.status === 'Reopened').length === 0 ? (
                  <div className="p-20 text-center text-slate-400 font-bold italic">No active investigations.</div>
                ) : (
                  claims.filter(c => c.status === 'Reopened').map(claim => {
                    const item = foundItems.find(f => f.id === claim.itemId);
                    const claimer = getClaimer(claim.userId);
                    return (
                      <div key={claim.id} className="p-8 hover:bg-slate-50/80 transition-all flex flex-col gap-6">
                        <div className="flex flex-col md:flex-row gap-8 justify-between items-start">
                          <div className="space-y-4 flex-grow">
                            <div className="flex flex-wrap items-center gap-4">
                              <span className="text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest border bg-red-50 text-red-600 border-red-100">
                                Case ID: {claim.id.substr(0, 6)}
                              </span>
                              <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{new Date(claim.createdAt).toLocaleString()}</span>
                            </div>
                            <h4 className="font-black text-2xl text-slate-800 leading-tight">{item?.name || 'Unknown Item'}</h4>
                            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 shadow-inner">
                              <p className="text-[9px] text-slate-400 uppercase font-black mb-2 tracking-widest">Claimant Details:</p>
                              <div className="flex items-center gap-4 mb-4">
                                <div className="w-10 h-10 bg-brand-ring text-brand rounded-full flex items-center justify-center"><Users size={18} /></div>
                                <div>
                                  <p className="text-sm font-black text-slate-800">{claimer?.name || 'Unknown'}</p>
                                  <p className="text-xs font-bold text-slate-400">{claimer?.email || claim.userId}</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 w-full md:w-64 shrink-0">
                            <button
                              onClick={() => setCapturingClaimId(claim.id)}
                              className="w-full bg-slate-900 text-white px-6 py-5 rounded-2xl font-black hover:bg-slate-800 transition shadow-xl flex items-center justify-center gap-3 animate-pulse"
                            >
                              <Camera size={20} /> Resolve & Handover
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Discovery Metrics</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 800 }} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 800 }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', fontWeight: 'bold' }} />
                  <Bar dataKey="items" radius={[10, 10, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'var(--brand-primary)' : 'var(--brand-light)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 opacity-10 group-hover:scale-110 transition duration-700">
              <Shield size={250} />
            </div>
            <h3 className="text-xl font-black flex items-center gap-3 mb-6 relative z-10 uppercase tracking-widest">
              <Shield size={22} className="text-brand" />
              Strategic Insight
            </h3>
            <div className="relative z-10">
              <p className="text-brand-light text-sm leading-relaxed mb-10 font-bold italic opacity-80">
                "{aiReport}"
              </p>
            </div>
            <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10 text-[10px] text-brand-light flex items-center gap-3 relative z-10 font-black uppercase tracking-[0.2em]">
              <Clock size={16} />
              <span>Real-time Sync Active</span>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
            <h3 className="font-black text-slate-900 flex items-center gap-3 text-lg uppercase tracking-widest">
              <BarChart3 size={20} className="text-brand" />
              Operational KPIs
            </h3>
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-black uppercase tracking-widest">Reports Open</span>
                <span className="font-black text-slate-800 text-2xl">{lostItems.filter(i => i.status === 'Reported').length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400 font-black uppercase tracking-widest">Awaiting Proof</span>
                <span className="font-black text-slate-800 text-2xl">{foundItems.filter(i => i.status === 'Matched').length}</span>
              </div>
              <div className="pt-6 border-t border-slate-50">
                <div className="flex justify-between items-end mb-4">
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em]">Success Rate</p>
                  <p className="text-2xl font-black text-brand tracking-tighter">{stats.recoveryRate}%</p>
                </div>
                <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden shadow-inner">
                  <div
                    className="bg-brand h-full transition-all duration-1500 ease-out shadow-[0_0_15px_var(--brand-ring)]"
                    style={{ width: `${stats.recoveryRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
