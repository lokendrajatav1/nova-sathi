import React, { useState, useEffect } from "react";
import { MessageCircle, Clock, ArrowRight, Sparkles, Star, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import ExpertLayout from "../../components/ExpertLayout";
import { useAuth } from "../../context/AuthContext";
import socket from "../../lib/socket";

/**
 * Expert Active Sessions - Real-time Ritual Queue
 */
const ExpertSessions = () => {
    const { api, token } = useAuth();
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchActiveSessions = async () => {
        try {
            const res = await api.get("/experts/dashboard/me");
            const allSessions = res.data.data.expert.chatSessions || [];
            setSessions(allSessions.filter(s => s.status === 'ACTIVE' || s.status === 'WAITING'));
        } catch (err) {
            console.error("🌌 [SESSION_ERROR] Queue sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) return;
        
        fetchActiveSessions();
        
        // Cosmic Socket Integration for Instant Ritual Alerts
        socket.auth = { token };
        socket.connect();
            
        socket.on("new_ritual_request", () => {
             console.log("🌌 [SOCKET] New ritual request received!");
             fetchActiveSessions();
        });

        const interval = setInterval(fetchActiveSessions, 30000); 
        return () => {
            socket.off("new_ritual_request");
            clearInterval(interval);
        };
    }, [api, token]);

    return (
        <ExpertLayout>
            <div className="space-y-8 text-left">
                <div className="flex items-center gap-4 group">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                         <MessageCircle size={24} />
                    </div>
                    <div className="space-y-1 text-left">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Ritual Queue</h2>
                         <h1 className="text-2xl font-light uppercase tracking-tight italic">Active <span className="font-bold not-italic text-emerald-400">Rituals</span> ✨</h1>
                    </div>
                </div>

                {loading && sessions.length === 0 ? (
                    <div className="p-20 text-center opacity-20 italic font-light tracking-widest text-[10px] uppercase">Scanning Resonance...</div>
                ) : sessions.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 text-left">
                        {sessions.map((session) => (
                            <div key={session.id} className="p-4 bg-white/2 border border-white/5 rounded-xl flex flex-col md:flex-row items-center justify-between group hover:bg-white/5 transition-all text-left">
                                <div className="flex items-center gap-6 mb-4 md:mb-0">
                                    <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 p-1 relative">
                                        <img src={session.user.avatar || `https://ui-avatars.com/api/?name=${session.user.name}&background=10B981&color=FFFFFF`} className="w-full h-full rounded-xl grayscale group-hover:grayscale-0 transition-all duration-700" />
                                        <div className="absolute -top-1 -right-1 px-2 py-0.5 bg-emerald-500 text-black text-[7px] font-black rounded-full uppercase tracking-tighter shadow-2xl">{session.status}</div>
                                    </div>
                                    <div className="text-left">
                                        <h3 className="text-lg font-light uppercase tracking-tight group-hover:text-white transition-colors">{session.user.name}</h3>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-widest italic flex items-center gap-2">
                                                <Star size={10} className="text-purple-400" /> Rated Seeker
                                            </span>
                                            <span className="text-white/10">•</span>
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-widest italic flex items-center gap-2">
                                                <Clock size={10} className="text-blue-400" /> {new Date(session.createdAt).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => navigate(`/chat/${session.id}`)}
                                    className="px-8 py-3 bg-emerald-600 shadow-2xl shadow-emerald-600/20 text-white rounded-full font-sans font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-emerald-500 hover:scale-105 active:scale-95 transition-all flex items-center gap-4"
                                >
                                    Enter Ritual <ArrowRight size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-20 text-center bg-white/2 border border-dashed border-white/5 rounded-2xl">
                         <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 opacity-20">
                              <Sparkles size={28} />
                         </div>
                         <h3 className="text-lg font-light uppercase tracking-widest text-white/20 italic">No souls currently seeking guidance.</h3>
                         <p className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-[0.4em] mt-4">The sanctuary is peaceful.</p>
                    </div>
                )}
            </div>
        </ExpertLayout>
    );
};

export default ExpertSessions;
