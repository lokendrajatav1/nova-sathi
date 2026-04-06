import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { LayoutDashboard, MessageCircle, HeartPulse, History, Settings, Power, Sparkles, TrendingUp, Users, ShieldCheck, Clock, Quote, Radio } from "lucide-react";
import CounselorLayout from "../../components/CounselorLayout";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

/**
 * Premium Counselor Dashboard - The SOS Sanctuary Command Center (Dynamic)
 */
const CounselorOverview = () => {
    const navigate = useNavigate();
    const { api } = useAuth();
    const { toast } = useToast();
    const [isOnline, setIsOnline] = useState(false);
    const [stats, setStats] = useState([
        { label: "Total Sessions", value: "0", sub: "Lifetime", icon: HeartPulse, color: "text-rose-400", key: "total_sessions" },
        { label: "Total Minutes", value: "0", sub: "Total Aura", icon: Clock, color: "text-blue-400", key: "total_minutes" },
        { label: "Queue Status", value: "Live", sub: "Waiting Queue", icon: Radio, color: "text-emerald-400", key: "queue" },
        { label: "Avg Rating", value: "5.0", sub: "Overall Score", icon: Sparkles, color: "text-amber-400", key: "rating" }
    ]);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCounselorStatus = async () => {
        try {
            setLoading(true);
            const res = await api.get("/sos/dashboard");
            const data = res.data.data;
            
            setStats([
                { label: "Total Sessions", value: data.totalSessions.toString(), sub: "Lifetime", icon: HeartPulse, color: "text-rose-400" },
                { label: "Total Minutes", value: data.totalMinutes.toString(), sub: "Total Aura", icon: Clock, color: "text-blue-400" },
                { label: "Queue Status", value: data.isOnline ? "Live" : "Standby", sub: "Waiting Queue", icon: Radio, color: "text-emerald-400" },
                { label: "Avg Rating", value: data.avgRating.toFixed(1), sub: "Overall Score", icon: Sparkles, color: "text-amber-400" }
            ]);

            setIsOnline(data.isOnline);
            setSessions(data.chatSessions || []);
        } catch (err) {
            console.error("🌌 [COUNSELOR_ERROR] Dashboard sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCounselorStatus();
    }, [api]);

    const togglePresence = async () => {
        try {
            const res = await api.patch("/sos/toggle-online");
            setIsOnline(res.data.data.isOnline);
            toast(`Status Updated: You are now ${res.data.data.isOnline ? 'ONLINE (Ready for SOS)' : 'OFFLINE (Rest Mode)'}`);
            fetchCounselorStatus(); // Refresh stats
        } catch (err) {
            toast("Alignment failed: " + (err.response?.data?.message || err.message), "error");
        }
    };

    return (
        <CounselorLayout>
            <div className="space-y-12">
                
                {/* Ritual Header Context */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 group">
                    <div className="flex items-center gap-6">
                         <div className="w-16 h-16 rounded-3xl bg-rose-600/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shadow-2xl relative overflow-hidden group-hover:scale-110 transition-transform duration-700">
                              <HeartPulse size={28} className="relative z-10" />
                              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/20 to-transparent animate-pulse"></div>
                         </div>
                         <div className="space-y-1 text-left">
                              <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">SOS Command Center</h2>
                              <h1 className="text-3xl font-light uppercase tracking-tight italic">Radiating <span className="font-bold not-italic text-rose-400">Compassion</span> ✨</h1>
                         </div>
                    </div>

                    <button 
                        onClick={togglePresence}
                        className={`group relative flex items-center gap-6 px-10 py-5 rounded-full border transition-all duration-700 overflow-hidden ${isOnline ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 ring-4 ring-emerald-500/5' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}
                    >
                        <div className={`w-3 h-3 rounded-full shadow-2xl ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                        <span className="text-[11px] font-sans font-black uppercase tracking-[0.3em]">{isOnline ? 'Ready for SOS' : 'Self-Care Mode'}</span>
                        <Power size={18} className="group-hover:rotate-12 transition-transform" />
                    </button>
                </div>

                {/* Telemetry Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {stats.map((stat, idx) => (
                        <motion.div 
                            key={stat.label}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-8 bg-white/2 border border-white/5 rounded-[2.5rem] flex flex-col justify-between group hover:border-rose-500/20 hover:bg-white/5 transition-all duration-500 relative overflow-hidden active:scale-95"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="flex items-center justify-between mb-8">
                                <div className={`w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-all duration-700 shadow-xl`}>
                                     <stat.icon size={20} />
                                </div>
                                <div className="text-[9px] font-sans font-bold uppercase tracking-widest text-white/20 group-hover:text-rose-400 transition-colors uppercase">{stat.sub}</div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/30 group-hover:text-white transition-opacity">{stat.label}</span>
                                <div className="text-4xl font-sans font-bold tracking-tight uppercase group-hover:text-rose-400 transition-colors">
                                    {loading ? <div className="w-16 h-8 bg-white/5 animate-pulse rounded-lg"></div> : stat.value}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Main Operations Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* Recent SOS Journeys */}
                    <div className="lg:col-span-8 space-y-8">
                         <div className="flex items-center gap-4 text-white/40 group">
                              <MessageCircle size={20} className="text-rose-400" />
                              <h2 className="text-[11px] font-sans font-black uppercase tracking-[0.5em]">Recent Soul Mending Journeys</h2>
                         </div>

                         <div className="space-y-4">
                            {sessions.length > 0 ? sessions.map((session) => (
                                <div key={session.id} className="p-8 bg-white/2 border border-white/5 rounded-[2.5rem] flex items-center justify-between group/session hover:bg-white/5 transition-all cursor-pointer">
                                    <div className="flex items-center gap-8 text-left">
                                        <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 overflow-hidden p-1 shadow-2xl relative">
                                             <img src={session.user.avatar || `https://ui-avatars.com/api/?name=${session.user.name}&background=F43F5E&color=FFFFFF`} className="w-full h-full rounded-2xl grayscale group-hover/session:grayscale-0 transition-grayscale duration-700" />
                                             <div className="absolute top-1 right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-black"></div>
                                        </div>
                                        <div className="flex flex-col">
                                             <span className="text-xl font-light uppercase tracking-tight group-hover/session:text-white transition-colors">{session.user.name}</span>
                                             <span className="text-[10px] font-sans font-bold text-white/10 group-hover/session:text-rose-400 transition-colors uppercase tracking-[0.2em] mt-2 italic">Session • {session.totalMinutes} Minutes</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="flex flex-col text-right">
                                             <span className="text-xl font-bold italic tracking-tighter text-white/30">Free Ritual</span>
                                             <span className="text-[9px] font-sans font-black text-white/10 uppercase tracking-widest mt-1">Compassion Act</span>
                                        </div>
                                        <button className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-2xl flex items-center justify-center transition-all group/btn"><TrendingUp size={18} className="text-white/20 group-hover/btn:text-rose-400" /></button>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-20 text-center border border-dashed border-white/5 rounded-[3rem] opacity-20 italic font-light tracking-widest">
                                     The sanctuary is peaceful. No recent journeys found.
                                </div>
                            )}
                         </div>
                    </div>

                    {/* Counselor Guidance Notes */}
                    <div className="lg:col-span-4 space-y-8">
                         <div className="p-10 bg-white/2 border border-white/5 rounded-[3rem] space-y-8 group hover:bg-white/5 transition-all relative overflow-hidden">
                              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-rose-500/10 rounded-full blur-[80px]"></div>
                              <Quote className="text-rose-500/20 group-hover:scale-125 transition-transform" size={40} />
                              <p className="text-[12px] font-sans font-bold text-white/40 leading-loose uppercase tracking-widest italic text-left">"To listen is to heal. To hear is to mend. Our mission is to provide an anchor in the storm of the soul."</p>
                              <div className="pt-8 border-t border-white/5 flex flex-col gap-4">
                                    <button 
                                        onClick={() => navigate("/counselor-panel/manual")}
                                        className="w-full p-6 bg-white/5 hover:bg-rose-600/10 hover:text-rose-400 rounded-2xl font-sans font-bold text-[10px] uppercase tracking-widest text-left flex items-center justify-between group/link"
                                    >
                                        View Sacred Manual
                                        <ShieldCheck size={16} />
                                    </button>
                                   <button className="w-full p-6 bg-white/5 hover:bg-blue-600/10 hover:text-blue-400 rounded-2xl font-sans font-bold text-[10px] uppercase tracking-widest text-left flex items-center justify-between group/link">
                                        Counselor Hub
                                        <TrendingUp size={16} />
                                   </button>
                              </div>
                         </div>
                    </div>
                </div>

                <p className="text-center mt-20 text-[10px] font-sans font-black uppercase tracking-[1em] text-white/5 uppercase">Counselor Management Protocol v1.9 • Support Section</p>
            </div>
        </CounselorLayout>
    );
};

export default CounselorOverview;
