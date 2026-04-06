import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { LayoutDashboard, MessageCircle, Wallet, Star, Clock, Bell, Settings, Power, ShieldCheck, Users, TrendingUp, Radio } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ExpertLayout from "../../components/ExpertLayout";
import { useToast } from "../../context/ToastContext";
import { useNavigate } from "react-router-dom";
import socket from "../../lib/socket";

/**
 * Expert Dashboard - Professional workspace for managing sessions and earnings.
 */
const ExpertOverview = () => {
    const { api, token } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();
    const [isOnline, setIsOnline] = useState(false);
    const [stats, setStats] = useState([
        { label: "Today's Income", value: "₹0", sub: "Calculated", icon: Wallet, color: "text-emerald-400" },
        { label: "Active Minutes", value: "0", sub: "Today", icon: Clock, color: "text-blue-400" },
        { label: "Total Students", value: "0", sub: "Lifetime", icon: Users, color: "text-purple-400" },
        { label: "Expert Rating", value: "0.0", sub: "Avg Score", icon: Star, color: "text-amber-400" }
    ]);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [needsOnboarding, setNeedsOnboarding] = useState(false);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const res = await api.get("/experts/dashboard/me");
            const data = res.data.data;
            
            setStats([
                { label: "Today's Income", value: `₹${data.today.earnings.toFixed(0)}`, sub: "Calculated", icon: Wallet, color: "text-emerald-400" },
                { label: "Active Minutes", value: data.today.minutes.toString(), sub: "Today", icon: Clock, color: "text-blue-400" },
                { label: "Total Students", value: data.expert.totalSessions.toString(), sub: "Lifetime", icon: Users, color: "text-purple-400" },
                { label: "Expert Rating", value: data.expert.avgRating.toFixed(1), sub: "Avg Score", icon: Star, color: "text-amber-400" }
            ]);

            setIsOnline(data.expert.isOnline);
            setSessions(data.expert.chatSessions || []);
        } catch (err) {
            if (err.response?.status === 404) {
                setNeedsOnboarding(true);
            }
            console.error("🌌 [DASHBOARD_ERROR] Sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) return;
        
        fetchDashboardData();

        // High-Priority Socket Sync
        socket.auth = { token };
        socket.connect();
        
        const handleRefresh = () => {
             console.log("🌌 [SOCKET] Ritual data sync triggered...");
             fetchDashboardData();
        };

        socket.on("new_ritual_request", () => {
             handleRefresh();
             toast("✨ New Soul Seeking Guidance!", "success");
        });

        socket.on("session_waiting", (data) => {
             handleRefresh();
             toast(`🔮 ${data.user} is waiting in the sanctuary!`, "success");
        });

        socket.on("incoming_call", (data) => {
             handleRefresh();
             toast(`📞 Incoming ${data.type} call from ${data.callerName}! Open chat rituals immediately.`);
        });

        const interval = setInterval(fetchDashboardData, 10000); 
        return () => {
            socket.off("new_ritual_request");
            socket.off("session_waiting");
            socket.off("incoming_call");
            clearInterval(interval);
        };
    }, [api, token]);

    const [toggling, setToggling] = useState(false);
    const toggleOnlineStatus = async () => {
        try {
            setToggling(true);
            const res = await api.patch("/experts/toggle-online");
            setIsOnline(res.data.data.isOnline);
            fetchDashboardData(); 
            toast(`Status: You are now ${res.data.data.isOnline ? 'ONLINE' : 'OFFLINE'}`);
        } catch (err) {
            toast("Update failed: " + (err.response?.data?.message || err.message), "error");
        } finally {
            setToggling(false);
        }
    };

    if (needsOnboarding) return (
        <ExpertLayout>
            <div className="p-20 text-center border border-dashed border-emerald-500/20 rounded-[4rem] space-y-10 group">
                <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform shadow-2xl border border-emerald-500/20">
                     <ShieldCheck size={40} className="text-emerald-400" />
                </div>
                <div className="space-y-4">
                    <h2 className="text-3xl font-bold uppercase tracking-tight italic text-white">Complete Your <span className="text-emerald-400">Profile</span></h2>
                    <p className="text-[11px] font-sans font-medium text-white/40 uppercase tracking-[0.3em] max-w-lg mx-auto leading-relaxed italic">Welcome! Please fill out your profile details to start accepting sessions from users.</p>
                </div>
                <button 
                    onClick={() => window.location.href = "/expert-panel/profile"}
                    className="px-20 py-6 bg-emerald-600 shadow-2xl shadow-emerald-600/30 text-white rounded-full font-sans font-black text-[11px] uppercase tracking-[0.4em] hover:bg-emerald-500 hover:scale-110 active:scale-95 transition-all"
                >
                    Setup My Profile
                </button>
            </div>
        </ExpertLayout>
    );

    return (
        <ExpertLayout>
            <div className="space-y-10 text-left">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                         <div className="w-14 h-14 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                              <LayoutDashboard size={24} />
                         </div>
                         <div className="space-y-1 text-left">
                              <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Work Overview</h2>
                              <h1 className="text-2xl font-bold tracking-tight italic text-white">My <span className="text-emerald-400">Dashboard</span> ✨</h1>
                         </div>
                    </div>

                    <div className="p-4 bg-white/2 border border-white/5 rounded-2xl flex items-center gap-8">
                         <div className="flex flex-col text-left">
                              <span className="text-[8px] font-sans font-black uppercase tracking-widest text-white/20">Availability</span>
                              <span className={`text-xs font-bold uppercase tracking-widest ${isOnline ? 'text-emerald-400' : 'text-rose-500'}`}>{isOnline ? 'Online' : 'Offline'}</span>
                         </div>
                         <button 
                            onClick={toggleOnlineStatus}
                            disabled={toggling}
                            className={`w-14 h-7 rounded-full p-1 relative flex items-center transition-all ${isOnline ? 'bg-emerald-600' : 'bg-white/10'} ${toggling ? 'opacity-50 cursor-wait' : ''}`}
                         >
                            <div className={`w-5 h-5 bg-white rounded-full shadow-2xl transition-transform ${isOnline ? 'translate-x-7' : 'translate-x-0'}`}>
                                {toggling && <div className="w-full h-full rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>}
                            </div>
                         </button>
                    </div>
                </div>

                {/* Simplified Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="p-6 bg-white/2 border border-white/5 rounded-2xl group hover:bg-white/5 transition-all active:scale-95 relative overflow-hidden text-left">
                            <div className="space-y-4 relative z-10 text-left">
                                <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${stat.color} border border-white/5`}>
                                    <stat.icon size={18} />
                                </div>
                                <div className="space-y-1">
                                    <div className="text-xl font-black font-sans uppercase tracking-tighter text-white">
                                        {loading ? <div className="w-16 h-8 bg-white/5 animate-pulse rounded-lg"></div> : stat.value}
                                    </div>
                                    <span className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest block">{stat.label}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
                    
                    {/* Recent Applications/Sessions */}
                    <div className="lg:col-span-8 space-y-8">
                        <div className="flex items-center gap-4 text-white/40 mb-4 px-2">
                              <TrendingUp size={20} className="text-emerald-400" />
                              <h2 className="text-[11px] font-sans font-black uppercase tracking-[0.5em] text-left">Recent Students</h2>
                        </div>

                        <div className="space-y-4">
                            {sessions.length > 0 ? sessions.map((s) => (
                                <div key={s.id} className="p-4 bg-white/2 border border-white/5 rounded-xl flex items-center justify-between group hover:bg-white/5 transition-all">
                                    <div className="flex items-center gap-6">
                                         <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center">
                                              <img src={s.user.avatar || `https://ui-avatars.com/api/?name=${s.user.name}&background=10B981&color=FFFFFF`} className="w-full h-full rounded-xl grayscale group-hover:grayscale-0 transition-opacity" />
                                         </div>
                                         <div className="flex flex-col text-left">
                                              <span className="text-lg font-light tracking-tight group-hover:text-white transition-colors uppercase italic">{s.user.name}</span>
                                              <span className="text-[10px] font-sans font-bold text-white/10 uppercase tracking-widest mt-0.5 italic group-hover:text-emerald-400 transition-colors">{s.status} Session</span>
                                         </div>
                                    </div>
                                     <button 
                                        onClick={() => navigate(`/chat/${s.id}`)}
                                        className={`px-6 py-2.5 rounded-full text-[9px] font-sans font-black uppercase tracking-[0.3em] transition-all ${
                                            s.status === 'WAITING' || s.status === 'ACTIVE' 
                                            ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-[0_10px_30px_rgba(16,185,129,0.3)] animate-pulse' 
                                            : 'bg-white/5 border border-white/10 text-white/40 hover:bg-white hover:text-black'
                                        }`}
                                    >
                                        {s.status === 'WAITING' || s.status === 'ACTIVE' ? 'Enter Sanctuary' : 'Details'}
                                    </button>
                                </div>
                            )) : (
                                <div className="p-20 text-center border border-dashed border-emerald-500/10 rounded-[3rem] opacity-20 italic font-light tracking-widest bg-white/1">Waiting for students to join...</div>
                            )}
                        </div>
                    </div>

                    {/* Side Sidebar - Actions */}
                    <div className="lg:col-span-4 space-y-8">
                         <div className="flex items-center gap-4 text-white/40 mb-4 px-2">
                              <Settings size={20} className="text-amber-400" />
                              <h2 className="text-[11px] font-sans font-black uppercase tracking-[0.5em] text-left">Quick Actions</h2>
                         </div>

                         <div className="p-6 bg-black/60 border border-white/5 rounded-2xl space-y-4">
                            {[
                                { label: "View My Earnings", icon: Wallet, color: "text-emerald-400", path: "/expert-panel/earnings" },
                                { label: "Manage My Profile", icon: ShieldCheck, color: "text-blue-400", path: "/expert-panel/profile" },
                                { label: "Session History", icon: Clock, color: "text-purple-400", path: "/expert-panel/history" }
                            ].map((action, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => window.location.href = action.path}
                                    className="w-full flex items-center justify-between p-4 bg-white/2 border border-white/5 rounded-xl hover:bg-white/5 transition-all group"
                                >
                                    <div className="flex items-center gap-5">
                                        <action.icon size={18} className={`${action.color} opacity-40 group-hover:opacity-100 transition-opacity`} />
                                        <span className="text-[10px] font-sans font-black uppercase tracking-widest text-white/40 group-hover:text-white transition-colors">{action.label}</span>
                                    </div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-white transition-all"></div>
                                </button>
                            ))}
                         </div>
                    </div>
                </div>

                <p className="text-center mt-20 text-[10px] font-sans font-black uppercase tracking-[0.8em] text-white/5 uppercase italic">Secure Expert Workspace • NovaSathi</p>
            </div>
        </ExpertLayout>
    );
};

export default ExpertOverview;
