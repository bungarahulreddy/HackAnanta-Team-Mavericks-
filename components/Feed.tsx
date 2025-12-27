import React, { useState, useMemo } from 'react';
import { FoundItem, LostItem, ItemCategory, User } from '../types';
import { Calendar, MapPin, Search, PackageOpen, HelpCircle, ArrowRight, Trash2 } from 'lucide-react';
import Leaderboard from './Leaderboard';

interface FeedProps {
  items: FoundItem[];
  lostItems: LostItem[];
  onClaim: (id: string, type: 'found' | 'lost') => void;
  onDelete: (id: string, type: 'found' | 'lost') => void;
  users: User[];
  user: User | null;
}

const Feed: React.FC<FeedProps> = ({ items, lostItems, onClaim, onDelete, users, user }) => {
  const [viewMode, setViewMode] = useState<'found' | 'lost'>('found');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'All'>('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');

  const filteredItems = useMemo(() => {
    const currentList = viewMode === 'found' ? items : lostItems;
    // @ts-ignore
    return currentList.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const isActive = item.status !== 'Returned';

      // Advanced Filters
      const matchesLocation = locationFilter === 'All' || item.location === locationFilter;

      let matchesDate = true;
      if (dateFilter !== 'All') {
        const itemDate = new Date((item as any).dateFound || (item as any).dateLost).getTime();
        const now = Date.now();
        if (dateFilter === 'Last 24 Hours') matchesDate = now - itemDate < 24 * 60 * 60 * 1000;
        else if (dateFilter === 'Last Week') matchesDate = now - itemDate < 7 * 24 * 60 * 60 * 1000;
        else if (dateFilter === 'Last Month') matchesDate = now - itemDate < 30 * 24 * 60 * 60 * 1000;
      }

      return matchesSearch && matchesCategory && isActive && matchesLocation && matchesDate;
    });
  }, [items, lostItems, viewMode, searchTerm, categoryFilter, locationFilter, dateFilter]);

  const categories: (ItemCategory | 'All')[] = ['All', 'ID Card', 'Electronics', 'Books', 'Wallet/Keys', 'Clothing', 'Other'];
  const locations = ['All', 'Library', 'Cafeteria', 'Sports Complex', 'Hostel', 'Main Block', 'Other'];
  const dateRanges = ['All', 'Last 24 Hours', 'Last Week', 'Last Month'];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pt-24 pb-20">
      {/* Hero Section - Only visible to guests */}
      {!user && (
        <section className="relative text-center max-w-4xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-brand-dark text-xs font-bold tracking-widest uppercase mb-6 shadow-sm border border-blue-100">
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse"></span>
            Campus Recovery System
          </div>
          <h1 className="text-6xl md:text-7xl font-black mb-8 tracking-tighter leading-[0.9] text-slate-900">
            Lost something? <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-light">We found it.</span>
          </h1>
          <p className="text-xl text-slate-500 font-medium leading-relaxed mb-10 max-w-2xl mx-auto">
            The intelligent hub for campus recovery. Connect with your lost belongings through CampusTrace's AI-powered assistance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => window.location.hash = 'report-lost'} className="bg-slate-900 text-white px-10 py-4 rounded-full font-bold shadow-2xl shadow-brand-dark/20 hover:shadow-brand-dark/30 hover:-translate-y-1 transition-all">
              Report a Lost Item
            </button>
            <button onClick={() => window.location.hash = 'report-found'} className="bg-white text-slate-900 border border-slate-200 px-10 py-4 rounded-full font-bold hover:bg-slate-50 shadow-lg shadow-slate-200/50 hover:-translate-y-1 transition-all">
              I Found Something
            </button>
          </div>
        </section>
      )}

      {/* Feed Content - Only visible to logged-in users */}
      {user && (
        <>
          {/* Control Bar */}
          <div className="sticky top-24 z-40 max-w-7xl mx-auto px-4">
            <div className="glass-panel p-2 rounded-3xl shadow-xl shadow-slate-200/50 flex flex-col lg:flex-row gap-4 items-center">

              {/* View Toggle */}
              <div className="flex bg-slate-100/80 p-1 rounded-2xl w-full lg:w-fit shrink-0">
                <button
                  onClick={() => setViewMode('found')}
                  className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-bold text-sm transition-all ${viewMode === 'found' ? 'bg-white shadow-md text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Found Items
                </button>
                <button
                  onClick={() => setViewMode('lost')}
                  className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-bold text-sm transition-all ${viewMode === 'lost' ? 'bg-white shadow-md text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Lost Reports
                </button>
              </div>

              <div className="h-8 w-px bg-slate-200 hidden lg:block"></div>

              {/* Search */}
              <div className="relative flex-grow w-full group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors" size={20} />
                <input
                  type="text"
                  placeholder={viewMode === 'found' ? "Search for what you lost..." : "Search lost reports..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/50 border border-transparent focus:bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/20 transition font-medium text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {/* Filters */}
              <div className="flex gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
                <div className="relative shrink-0">
                  <select
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="appearance-none bg-white/50 hover:bg-white border border-transparent px-4 py-3 pr-10 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer transition min-w-[140px]"
                  >
                    {locations.map(loc => <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>)}
                  </select>
                  <MapPin size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="relative shrink-0">
                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="appearance-none bg-white/50 hover:bg-white border border-transparent px-4 py-3 pr-10 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer transition min-w-[140px]"
                  >
                    {dateRanges.map(date => <option key={date} value={date}>{date === 'All' ? 'Any Date' : date}</option>)}
                  </select>
                  <Calendar size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Categories Pill */}
            <div className="mt-4 flex justify-center">
              <div className="glass-panel inline-flex p-1.5 rounded-2xl gap-1 overflow-x-auto max-w-full scrollbar-hide">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-4 py-2 rounded-xl whitespace-nowrap text-xs font-bold transition-all ${categoryFilter === cat
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-500 hover:bg-white/50 hover:text-slate-800'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.length > 0 ? (
                filteredItems.map(item => (
                  <div key={item.id} className="glass-card rounded-3xl overflow-hidden flex flex-col group h-full">
                    <div className="h-56 bg-gradient-to-br from-slate-50 to-slate-100 relative overflow-hidden p-6 group-hover:p-4 transition-all duration-500">
                      <div className="w-full h-full rounded-2xl overflow-hidden relative shadow-inner">
                        {(item as any).imageUrl ? (
                          <img src={(item as any).imageUrl} alt={item.name} className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                        ) : (
                          <div className={`w-full h-full flex items-center justify-center bg-white`}>
                            {viewMode === 'found' ? <PackageOpen size={48} className="text-brand-light/20" /> : <HelpCircle size={48} className="text-red-300/30" />}
                          </div>
                        )}
                      </div>
                      <div className={`absolute top-6 left-6 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${viewMode === 'found' ? 'bg-white/90 text-brand' : 'bg-red-500/90 text-white'}`}>
                        {item.category}
                      </div>
                    </div>

                    <div className="p-6 pt-2 flex-grow flex flex-col">
                      <h3 className="font-display font-bold text-lg text-slate-800 mb-2 leading-tight group-hover:text-brand transition-colors">{item.name}</h3>
                      <p className="text-slate-500 text-sm line-clamp-2 mb-6 leading-relaxed flex-grow">{item.description}</p>

                      <div className="grid grid-cols-2 gap-2 mb-6">
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                            <MapPin size={12} /> Location
                          </div>
                          <div className="text-xs font-bold text-slate-700 truncate">{item.location}</div>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                            <Calendar size={12} /> Date
                          </div>
                          <div className="text-xs font-bold text-slate-700 truncate">{new Date((item as any).dateFound || (item as any).dateLost).toLocaleDateString()}</div>
                        </div>
                      </div>

                      {user?.role === 'Admin' ? (
                        <button
                          onClick={() => onDelete(item.id, viewMode)}
                          className="w-full bg-red-500 text-white py-3.5 rounded-xl text-sm font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 active:scale-95 group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100 duration-300"
                        >
                          Delete Item
                        </button>
                      ) : (
                        viewMode === 'found' ? (
                          <button
                            onClick={() => onClaim(item.id, 'found')}
                            className="w-full bg-slate-900 text-white py-3.5 rounded-xl text-sm font-bold hover:bg-brand transition-all shadow-lg shadow-slate-900/10 active:scale-95 group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100 duration-300"
                          >
                            This is mine
                          </button>
                        ) : (
                          <button
                            onClick={() => onClaim(item.id, 'lost')}
                            className="w-full bg-white text-slate-900 border border-slate-200 py-3.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all active:scale-95 flex items-center justify-center gap-2 group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100 duration-300"
                          >
                            Found This? <ArrowRight size={16} />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-32 text-center">
                  <div className="w-24 h-24 rounded-full bg-white border border-dashed border-slate-300 flex items-center justify-center mx-auto mb-6">
                    <PackageOpen size={48} className="text-slate-300" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">The chest is empty</h3>
                  <p className="text-slate-500 font-medium">No items match your current search criteria.</p>
                </div>
              )}
            </div>
          </div>

          <div className="container mx-auto px-4 pt-12 border-t border-brand-dark/5">
            <Leaderboard users={users} />
          </div>
        </>
      )}
    </div>
  );
};

export default Feed;
