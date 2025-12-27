
import React, { useState } from 'react';
import { ItemCategory, FoundItem } from '../types';
import { Camera, X, Check, MapPin, Calendar, Type, Sparkles, Loader2, Search, ArrowRight } from 'lucide-react';
import { analyzeImage } from '../services/geminiService';
import { useToast } from './Toast';

interface ReportFormProps {
  type: 'lost' | 'found';
  foundItems?: FoundItem[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const ReportForm: React.FC<ReportFormProps> = ({ type, foundItems = [], onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Other' as ItemCategory,
    description: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    features: '',
    handoverInstructions: '',
    image: null as string | null
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const { addToast } = useToast();

  // Smart Matching Logic
  const potentialMatches = React.useMemo(() => {
    if (type !== 'lost' || !formData.name || formData.name.length < 3) return [];

    return foundItems.filter(item => {
      const nameMatch = item.name.toLowerCase().includes(formData.name.toLowerCase()) ||
        formData.name.toLowerCase().includes(item.name.toLowerCase());
      const categoryMatch = item.category === formData.category;
      return nameMatch && categoryMatch && item.status !== 'Returned';
    }).slice(0, 3);
  }, [type, formData.name, formData.category, foundItems]);

  const categories: ItemCategory[] = ['ID Card', 'Electronics', 'Books', 'Wallet/Keys', 'Clothing', 'Other'];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
        setAnalysisError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIAutofill = async () => {
    if (!formData.image) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const analysis = await analyzeImage(formData.image);
      setFormData(prev => ({
        ...prev,
        name: analysis.name || prev.name,
        category: analysis.category || prev.category,
        description: analysis.description || prev.description,
        features: analysis.features || prev.features
      }));
    } catch (err) {
      console.error(err);
      setAnalysisError("AI analysis failed. Please try again or fill manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      name: formData.name,
      category: formData.category,
      description: formData.description,
      location: formData.location,
      date: formData.date
    };

    if (type === 'lost') {
      data.dateLost = formData.date;
      data.features = formData.features;
      data.imageUrl = formData.image;
    } else {
      data.dateFound = formData.date;
      data.handoverInstructions = formData.handoverInstructions;
      data.imageUrl = formData.image;
    }

    onSubmit(data);
  };

  return (
    <div className="max-w-3xl mx-auto animate-in zoom-in-95 duration-500">
      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col md:flex-row">

        <div className="md:w-1/3 bg-slate-900 p-10 text-white flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center font-black text-2xl mb-8">U</div>
            <h2 className="text-3xl font-black mb-4 tracking-tight">Report {type === 'lost' ? 'Loss' : 'Discovery'}</h2>
            <p className="text-slate-400 font-medium leading-relaxed">
              Provide as many details as possible. Accurate reports lead to 80% higher recovery rates.
            </p>
          </div>
          <div className="mt-12 space-y-4">
            <div className="flex items-center gap-3 text-slate-400 text-sm">
              <Check size={16} className="text-brand" />
              <span>AI Matching Ready</span>
            </div>
            <div className="flex items-center gap-3 text-slate-400 text-sm">
              <Check size={16} className="text-brand" />
              <span>Admin Review Applied</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:w-2/3 p-10 space-y-8 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                <Type size={14} /> Item Name
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Silver AirPods Pro"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-medium text-slate-900"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                Category
              </label>
              <select
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-medium appearance-none text-slate-900"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ItemCategory })}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
              Detailed Description
            </label>
            <textarea
              required
              rows={4}
              placeholder="What makes this item unique?"
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-medium resize-none text-slate-900"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                <MapPin size={14} /> Location
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Room 402, Main Library"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-medium text-slate-900"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                <Calendar size={14} /> Date
              </label>
              <input
                required
                type="date"
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-medium text-slate-900"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
          </div>

          {type === 'lost' ? (
            <>
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                  Identifying Markers
                </label>
                <input
                  type="text"
                  placeholder="e.g. Red case, scratched logo, owner's initials"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition font-medium text-slate-900"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                />
              </div>

              {/* Image Upload for Lost Items */}
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                  Reference Photo (Optional)
                </label>
                <div
                  className={`relative w-full border-2 border-dashed rounded-3xl transition-all duration-300 p-8 flex flex-col items-center justify-center gap-4 group ${formData.image
                      ? 'border-brand bg-brand/5'
                      : 'border-slate-200 hover:border-brand hover:bg-slate-50'
                    }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith('image/')) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setFormData(prev => ({ ...prev, image: reader.result as string }));
                        setAnalysisError(null);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                >
                  <input
                    type="file"
                    id="lost-image-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  {formData.image ? (
                    <div className="relative w-full aspect-video max-w-sm rounded-2xl overflow-hidden shadow-2xl ring-4 ring-white">
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFormData({ ...formData, image: null });
                        }}
                        className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur text-red-500 rounded-full hover:bg-white transition shadow-lg"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <label htmlFor="lost-image-upload" className="flex flex-col items-center gap-4 cursor-pointer w-full h-full">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform text-brand">
                        <Camera size={28} />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="font-bold text-slate-700">Click to upload reference photo</p>
                        <p className="text-xs text-slate-400 font-medium">Helps identify matches</p>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              {/* Smart Matching Section */}
              {potentialMatches.length > 0 && (
                <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-2 text-brand font-black uppercase tracking-widest text-xs">
                    <Sparkles size={14} /> Potential Matches Found
                  </div>
                  <div className="bg-brand-ring/30 p-4 rounded-3xl border border-brand-ring space-y-3">
                    <p className="text-sm font-bold text-slate-600 mb-2">We found items that match your description:</p>
                    <div className="grid gap-3">
                      {potentialMatches.map(match => (
                        <div key={match.id} className="bg-white p-4 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md transition">
                          <div className="flex items-center gap-4">
                            {match.imageUrl ? (
                              <img src={match.imageUrl} alt={match.name} className="w-12 h-12 rounded-xl object-cover" />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                                <MapPin size={20} className="text-slate-400" />
                              </div>
                            )}
                            <div>
                              <h4 className="font-bold text-slate-900 text-sm">{match.name}</h4>
                              <p className="text-xs text-slate-500 font-medium">{match.location} • {new Date(match.dateFound).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              window.location.hash = '';
                              setTimeout(() => {
                                alert(`Check listing #${match.id} in the Found Feed!`);
                              }, 100);
                            }}
                            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
                          >
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="text-center pt-2">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Not yours? Continue submitting below.</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-8">
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                  Where is it now?
                </label>
                <input
                  type="text"
                  placeholder="e.g. Left at Security Gate 1"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-brand-ring focus:border-brand outline-none transition font-medium text-slate-900"
                  value={formData.handoverInstructions}
                  onChange={(e) => setFormData({ ...formData, handoverInstructions: e.target.value })}
                />
              </div>
              <div className="space-y-4">
                <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                  Visual Proof & AI Autofill
                </label>
                <div
                  className={`relative w-full border-2 border-dashed rounded-3xl transition-all duration-300 p-8 flex flex-col items-center justify-center gap-4 group ${formData.image
                    ? 'border-brand bg-brand/5'
                    : 'border-slate-200 hover:border-brand hover:bg-slate-50'
                    }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith('image/')) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setFormData(prev => ({ ...prev, image: reader.result as string }));
                        setAnalysisError(null);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                >
                  <input
                    type="file"
                    id="image-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  {formData.image ? (
                    <div className="relative w-full aspect-video max-w-sm rounded-2xl overflow-hidden shadow-2xl ring-4 ring-white">
                      <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFormData({ ...formData, image: null });
                        }}
                        className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur text-red-500 rounded-full hover:bg-white transition shadow-lg"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <label htmlFor="image-upload" className="flex flex-col items-center gap-4 cursor-pointer w-full h-full">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform text-brand">
                        <Camera size={28} />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="font-bold text-slate-700">Click or Drag photo here</p>
                        <p className="text-xs text-slate-400 font-medium">Supports JPG, PNG, WEBP</p>
                      </div>
                    </label>
                  )}

                  {formData.image && (
                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={handleAIAutofill}
                      className="absolute bottom-4 right-4 px-6 py-2 flex items-center gap-2 bg-white text-brand rounded-xl font-bold text-xs shadow-lg hover:bg-brand hover:text-white transition disabled:opacity-50 border border-brand/10"
                    >
                      {isAnalyzing ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        <Sparkles size={16} />
                      )}
                      {isAnalyzing ? 'Analyzing...' : 'Auto-Fill Details'}
                    </button>
                  )}
                </div>
                {analysisError && (
                  <p className="text-red-500 text-xs font-bold animate-in slide-in-from-top-1">{analysisError}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={onCancel}
              className="px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-grow py-4 bg-brand text-white rounded-2xl font-bold shadow-2xl shadow-brand-ring hover:bg-brand-dark transition active:scale-[0.98]"
            >
              Submit Official Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportForm;
