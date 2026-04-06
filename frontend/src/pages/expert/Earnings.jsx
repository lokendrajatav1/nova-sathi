import React, { useState, useEffect } from "react";
import { Wallet, TrendingUp, Sparkles, AlertCircle, ArrowUpRight, Clock } from "lucide-react";
import ExpertLayout from "../../components/ExpertLayout";
import { useAuth } from "../../context/AuthContext";

/**
 * Expert Earnings - Session income and transaction history.
 */
const ExpertEarnings = () => {
    const { api } = useAuth();
    const [earningsData, setEarningsData] = useState({ today: 0, lifetime: 0, transactions: [] });
    const [loading, setLoading] = useState(true);

    const fetchEarnings = async () => {
        try {
            setLoading(true);
            const res = await api.get("/experts/dashboard/me");
            const data = res.data.data;
            setEarningsData({
                today: data.today.earnings,
                lifetime: data.expert.totalEarnings || 0,
                transactions: data.expert.chatSessions || []
            });
        } catch (err) {
            console.error("🌌 [EARNINGS_ERROR] Ritual finance sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEarnings();
    }, [api]);

    return (
        <ExpertLayout>
            <div className="space-y-8 text-left">
                <div className="flex items-center gap-4 group">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                         <Wallet size={24} />
                    </div>
                    <div className="space-y-1 text-left">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Financial Summary</h2>
                         <h1 className="text-2xl font-bold tracking-tight italic text-white text-left">My <span className="text-emerald-400">Earnings</span> ✨</h1>
                    </div>
                </div>

                {/* Telemetry Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-6 bg-white/2 border border-white/5 rounded-2xl flex flex-col justify-between group hover:border-emerald-500/20 hover:bg-white/5 transition-all duration-700 relative overflow-hidden active:scale-95 h-[180px]">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                         <div className="space-y-2 relative z-10 text-left">
                                <span className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/30">Total Today</span>
                                <div className="text-4xl font-sans font-bold tracking-tighter text-white">₹{earningsData.today}</div>
                         </div>
                         <div className="flex items-center justify-between relative z-10">
                                <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-emerald-400 opacity-60">Verified Income</span>
                                <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-400 font-sans font-black text-[9px] uppercase tracking-widest">+12% growth</div>
                         </div>
                    </div>

                    <div className="p-6 bg-purple-600 rounded-2xl flex flex-col justify-between group hover:shadow-[0_40px_100px_rgba(147,51,234,0.3)] transition-all duration-700 relative overflow-hidden active:scale-95 h-[180px]">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-[60px]"></div>
                        <div className="space-y-2 relative z-10 text-left">
                                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.4em] text-white/60">Lifetime Earnings</span>
                                <div className="text-4xl font-sans font-bold tracking-tighter text-white">₹{earningsData.lifetime}</div>
                         </div>
                         <div className="relative z-10">
                            <button className="w-full py-2.5 bg-white text-black rounded-xl font-sans font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all shadow-2xl active:scale-90 flex items-center justify-center gap-3">
                                <ArrowUpRight className="w-4 h-4" /> Payout
                            </button>
                         </div>
                    </div>
                </div>

                {/* Earnings List */}
                <div className="space-y-6 text-left">
                     <div className="flex items-center gap-4 text-white/40 group">
                          <TrendingUp size={20} className="text-emerald-400" />
                          <h2 className="text-[11px] font-sans font-black uppercase tracking-[0.5em] text-left">Recent Transactions</h2>
                     </div>

                     <div className="space-y-4">
                        {loading ? (
                            Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="h-16 w-full bg-white/2 rounded-xl animate-pulse"></div>
                            ))
                        ) : earningsData.transactions.length > 0 ? earningsData.transactions.map((tx) => (
                            <div key={tx.id} className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-center justify-between group/tx hover:bg-white/5 transition-all">
                                <div className="flex items-center gap-4 text-left">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20 group-hover/tx:text-emerald-400 transition-all duration-700">
                                         <Clock size={16} />
                                    </div>
                                    <div className="flex flex-col">
                                         <span className="text-lg font-light uppercase tracking-tight group-hover/tx:text-white transition-colors">Session with {tx.user.name}</span>
                                         <span className="text-[10px] font-sans font-bold text-white/10 group-hover/tx:text-emerald-400 transition-colors uppercase tracking-[0.2em] mt-0.5 italic">{new Date(tx.createdAt).toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex flex-col text-right">
                                         <span className="text-lg font-bold italic tracking-tighter text-white/60 group-hover/tx:text-emerald-400 transition-colors">₹{tx.totalAmount}</span>
                                         <span className="text-[9px] font-sans font-black text-white/5 uppercase tracking-widest mt-0.5">Processed</span>
                                    </div>
                                    <div className="w-1 h-1 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]"></div>
                                </div>
                            </div>
                        )) : (
                            <div className="p-20 text-center border border-dashed border-white/5 rounded-[3rem] opacity-20 italic font-light tracking-widest">No transactions found in this era.</div>
                        )}
                     </div>
                </div>

                <div className="p-6 bg-white/2 border border-white/5 rounded-2xl text-center space-y-4 relative group overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-emerald-500/20 to-transparent"></div>
                    <AlertCircle className="w-6 h-6 text-white/20 mx-auto group-hover:text-emerald-400 transition-colors duration-700" />
                    <p className="text-[10px] font-sans font-medium text-white/40 leading-relaxed uppercase tracking-[0.2em] max-w-lg mx-auto italic">
                        Payouts take 24-48 working hours to reflect in your bank account. Contact support for any payment related issues.
                    </p>
                </div>
            </div>
        </ExpertLayout>
    );
};

export default ExpertEarnings;
