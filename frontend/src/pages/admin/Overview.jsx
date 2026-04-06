import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, ShieldCheck, HeartPulse, CreditCard, TrendingUp, Sparkles, MessageCircle, MoreVertical, Search, Filter, Clock } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";

/**
 * Premium Admin Overview Dashboard - Dynamic Platform Control Pillar
 */
const AdminOverview = () => {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState([
        { label: "Active Users", value: "...", target: "Platform Users", icon: Users, color: "text-blue-400", key: "totalUsers" },
        { label: "Active Experts", value: "...", target: "Service Providers", icon: ShieldCheck, color: "text-purple-400", key: "activeExperts" },
        { label: "Total Revenue", value: "...", target: "Financials", icon: CreditCard, color: "text-emerald-400", key: "revenue" },
        { label: "Live Sessions", value: "...", target: "On-Call", icon: HeartPulse, color: "text-rose-400", key: "liveChats" }
    ]);
    const [pendingExperts, setPendingExperts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            const [overviewRes, pendingRes] = await Promise.all([
                api.get("/admin/overview"),
                api.get("/admin/experts/pending")
            ]);

            const data = overviewRes.data.data;
            const pending = pendingRes.data.data;

            setStats(prev => prev.map(s => ({
                ...s,
                value: s.key === 'revenue' ? `₹${data[s.key] || 0}` : (data[s.key] || 0).toString()
            })));

            setPendingExperts(pending.slice(0, 3)); 
        } catch (err) {
            console.error("🌌 [ADMIN_ERROR] Sync failure:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();

        // 10s Heartbeat for live vitals
        const interval = setInterval(fetchDashboardData, 10000);
        
        // Listen for immediate events that require a state refresh
        import("../../lib/socket").then(({ default: socket }) => {
            socket.on("session_started", fetchDashboardData);
            socket.on("new_ritual_request", fetchDashboardData);
        });

        return () => {
            clearInterval(interval);
        };
    }, [api]);

    return (
        <AdminLayout>
            <div className="space-y-6 text-left">
                
                {/* Dashboard Stats Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
                    {stats.map((stat, idx) => (
                        <motion.div 
                            key={stat.label}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-4 bg-white/2 border border-white/5 rounded-xl flex flex-col justify-between group hover:border-purple-500/20 hover:bg-white/5 transition-all duration-700 shadow-2xl relative overflow-hidden active:scale-95 text-left"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="flex items-center justify-between mb-2">
                                <div className={`w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform duration-700`}>
                                     <stat.icon size={16} />
                                </div>
                                <div className="p-1 px-2 rounded-lg bg-white/5 text-[8px] font-sans font-bold uppercase tracking-widest text-white/20 group-hover:text-purple-400 transition-colors">{stat.target}</div>
                            </div>
                            <div className="space-y-1 text-left">
                                <span className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/20 group-hover:text-white transition-opacity">{stat.label}</span>
                                <div className="text-xl font-sans font-bold tracking-tight uppercase group-hover:text-purple-400 transition-colors">
                                    {loading ? <div className="w-16 h-6 bg-white/5 animate-pulse rounded-lg"></div> : stat.value}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Main Operations Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Expert Verification Hub */}
                    <div className="lg:col-span-8 space-y-6 group">
                        <div className="flex items-center justify-between group-hover:translate-x-1 transition-transform">
                            <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-colors duration-500">
                                 <ShieldCheck size={20} className="text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.4)]" />
                                 <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em]">Pending Verifications (Expert Queue)</h2>
                            </div>
                            <a href="/admin/experts" className="text-[9px] font-sans font-bold text-purple-400 hover:text-white uppercase tracking-widest underline decoration-purple-500/40">View Full Queue</a>
                        </div>

                        <div className="space-y-3">
                            {pendingExperts.length > 0 ? pendingExperts.map((expert) => (
                                <div key={expert.id} className="p-4 bg-white/2 border border-white/5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 group/item hover:bg-white/5 hover:border-purple-500/10 transition-all duration-500 text-left">
                                    <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto text-left">
                                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 overflow-hidden p-1 shadow-2xl relative shrink-0">
                                             <img src={expert.avatar || `https://ui-avatars.com/api/?name=${expert.user.name}&background=6D28D9&color=FFFFFF`} className="w-full h-full rounded-xl grayscale group-hover/item:grayscale-0 transition-grayscale duration-700 font-sans" />
                                             <div className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full border border-black animate-pulse"></div>
                                        </div>
                                        <div className="flex flex-col space-y-0.5 text-left">
                                             <span className="text-lg font-light uppercase tracking-tight group-hover/item:text-white">{expert.user.name}</span>
                                             <span className="text-[9px] font-sans font-black text-white/20 uppercase tracking-[0.2em] group-hover/item:text-purple-400 transition-colors italic">{expert.specialization || "Expert"} • {expert.documents?.length || 0} Documents</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                                        <span className="text-[8px] font-sans font-bold text-white/10 uppercase tracking-widest hidden md:block">Awaiting Verification</span>
                                        <a href="/admin/experts" className="w-full md:w-auto px-4 py-2 bg-purple-600 shadow-xl shadow-purple-600/10 hover:bg-purple-500 text-white rounded-xl font-sans font-bold text-[9px] uppercase tracking-widest transition-all active:scale-90 text-center">Verify Expert</a>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-10 text-center bg-white/2 border border-white/5 rounded-2xl opacity-20 italic font-light tracking-widest uppercase text-[10px]">
                                    No pending experts found. The queue is empty.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Live Sessions Snapshot */}
                    <div className="lg:col-span-4 space-y-6 group text-left">
                        <div className="flex items-center justify-between group-hover:translate-x-[-4px] transition-transform">
                            <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-all duration-500">
                                 <HeartPulse size={20} className="text-emerald-400" />
                                 <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em]">Live Sessions</h2>
                            </div>
                            <div className="w-8 h-8 rounded-full border border-white/5 flex items-center justify-center opacity-40 animate-spin-slow"><Sparkles size={14} /></div>
                        </div>
 
                        <div className="p-4 bg-black/60 border border-white/5 rounded-xl overflow-hidden shadow-2xl space-y-6 relative text-left">
                            <div className="absolute bottom-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-[60px]"></div>
                            
                            {pendingExperts.length === 0 && Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="flex items-center justify-between group/live opacity-20 grayscale">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2.5 h-2.5 bg-emerald-500/20 rounded-full"></div>
                                        <div className="flex flex-col text-left">
                                             <span className="text-sm font-medium text-white/40 uppercase">No Active Sessions</span>
                                             <span className="text-[8px] font-sans font-bold text-white/10 uppercase tracking-[0.3em] mt-0.5">Platform Quiet</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
 
                            <div className="pt-4 border-t border-white/5 flex flex-col items-center gap-4">
                                 <p className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-[0.4em] leading-loose text-center italic">Platform sessions are end-to-end encrypted for user privacy. Privacy protocols are active.</p>
                                 <button 
                                    onClick={() => navigate('/admin/chat')}
                                    className="w-full py-2.5 bg-purple-600/20 border border-purple-500/30 rounded-xl font-sans font-bold text-[10px] uppercase tracking-widest text-purple-400 hover:bg-purple-600 hover:text-white transition-all shadow-[0_0_20px_rgba(168,85,247,0.1)] active:scale-95"
                                 >
                                    Chat Support Console
                                 </button>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-center mt-10 text-[10px] font-sans font-black uppercase tracking-[0.8em] text-white/5 uppercase italic">Secured Platform Management Pillar v9.2</p>
            </div>
        </AdminLayout>
    );
};

export default AdminOverview;
