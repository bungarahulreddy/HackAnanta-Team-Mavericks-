import React from 'react';
import { User } from '../types';
import { Trophy, Gift, Award, Crown } from 'lucide-react';

interface LeaderboardProps {
    users: User[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ users }) => {
    // Filter for students and sort by points descending
    const topFounders = users
        .filter(u => u.points > 0) // Only show users with points
        .sort((a, b) => b.points - a.points)
        .slice(0, 10);

    return (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand to-brand-light"></div>

            <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                            <Trophy className="text-yellow-500" fill="currentColor" />
                            Hall of Fame
                        </h2>
                        <p className="text-slate-500 font-medium mt-1">Celebrating our campus heroes</p>
                    </div>
                    <div className="bg-brand/10 px-4 py-2 rounded-xl">
                        <span className="text-brand font-black text-sm uppercase tracking-widest">Top 10 Founders</span>
                    </div>
                </div>

                {topFounders.length > 0 ? (
                    <div className="space-y-4 mb-8">
                        {topFounders.map((user, index) => (
                            <div key={user.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${index === 0 ? 'bg-yellow-100 text-yellow-600' :
                                        index === 1 ? 'bg-slate-200 text-slate-600' :
                                            index === 2 ? 'bg-amber-100 text-amber-700' :
                                                'bg-white text-slate-400 border border-slate-200'
                                        }`}>
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-900">{user.name}</div>
                                        <div className="text-xs text-slate-500 font-semibold">{user.email}</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg border border-slate-200 shadow-sm">
                                    <Crown size={14} className="text-yellow-500" />
                                    <span className="font-black text-slate-800">{user.points} pts</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-slate-50 rounded-3xl mb-8 border border-dashed border-slate-200">
                        <Trophy className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                        <p className="text-slate-500 font-bold">No heroes yet. Be the first!</p>
                    </div>
                )}

                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="font-black text-lg mb-4 flex items-center gap-2">
                            <Gift size={20} className="text-yellow-400" />
                            Rewards & Recognition
                        </h3>
                        <div className="space-y-4 text-sm font-medium text-slate-300">
                            <div className="flex gap-3">
                                <div className="mt-1"><Award size={16} className="text-brand-light" /></div>
                                <p>Top founders receive exclusive goodies like <span className="text-white font-bold">Earbuds, Chargers & More</span> (from unclaimed inventory &gt; 6 months).</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="mt-1"><Crown size={16} className="text-yellow-400" /></div>
                                <p>Awarded the prestigious <span className="text-white font-bold">"Kind Hearted of KLH"</span> Certificate from university officials.</p>
                            </div>
                            <div className="flex gap-3">
                                <div className="mt-1"><Trophy size={16} className="text-orange-400" /></div>
                                <p>Featured in the <span className="text-white font-bold">University Magazine</span> and Campus Posters.</p>
                            </div>
                        </div>
                    </div>
                    {/* Decorative background elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-500 rounded-full blur-3xl opacity-10 translate-y-1/2 -translate-x-1/2"></div>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
