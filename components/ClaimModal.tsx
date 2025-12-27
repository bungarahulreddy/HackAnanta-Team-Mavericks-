
import React, { useState } from 'react';
import { FoundItem } from '../types';
import { X, ShieldAlert, CheckCircle, PackageSearch } from 'lucide-react';

interface ClaimModalProps {
  item: FoundItem | null;
  onClose: () => void;
  onConfirm: (details: string) => void;
}

const ClaimModal: React.FC<ClaimModalProps> = ({ item, onClose, onConfirm }) => {
  const [details, setDetails] = useState('');

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white/20">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <PackageSearch className="text-brand" /> Ownership Protocol
          </h2>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-full text-slate-400 transition">
            <X size={22} />
          </button>
        </div>

        <div className="p-10 space-y-8">
          <div className="flex gap-6 p-6 bg-brand/5 rounded-[2rem] border border-brand/10 shadow-inner">
            <div className="w-24 h-24 bg-white rounded-2xl overflow-hidden flex-shrink-0 shadow-xl border border-white relative group">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-300 uppercase font-black text-center p-2 leading-tight">
                  {item.category}
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center">
              <h3 className="font-black text-xl text-brand-dark leading-tight mb-1">{item.name}</h3>
              <p className="text-xs text-brand/60 font-bold uppercase tracking-widest">Discovered @ {item.location}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-amber-50 border border-amber-200 p-6 rounded-[2rem] flex gap-4 text-amber-800 text-sm font-medium leading-relaxed italic shadow-sm">
              <ShieldAlert className="flex-shrink-0 text-amber-600" size={24} />
              <p>Security protocol: Verification is required. Describe identifiers (unique stickers, wallpaper, contents, or damage) known only to the legitimate owner.</p>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Proof of Possession</label>
              <textarea
                required
                rows={5}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Examples: 'Wallpaper is a photo of my dog', 'Has a small scratch near the charging port', 'Contains a blue pen inside'."
                className="w-full px-6 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none font-bold text-slate-900 resize-none shadow-inner"
              />
            </div>
          </div>
        </div>

        <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-5 text-slate-500 font-black hover:bg-slate-100 rounded-[2rem] transition uppercase tracking-widest text-xs"
          >
            Abort
          </button>
          <button
            disabled={!details.trim()}
            onClick={() => onConfirm(details)}
            className="flex-[2] py-5 bg-brand text-white font-black rounded-[2rem] shadow-2xl shadow-brand-ring hover:bg-brand-dark transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            <CheckCircle size={22} /> Authenticate & Claim
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClaimModal;
