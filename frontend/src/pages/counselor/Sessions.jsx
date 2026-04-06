import React, { useState, useEffect } from "react";
import { MessageCircle, Clock, ArrowRight, Sparkles, HeartPulse, User } from "lucide-react";
import CounselorLayout from "../../components/CounselorLayout";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

/**
 * Counselor Active Sessions - Soul Mending Queue
 */
const CounselorSessions = () => {
    const { api, token } = useAuth();
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchActiveSessions = async () => {
        try {
            const res = await api.get("/sos/dashboard");
            const allSessions = res.data.data.chatSessions || [];
            setSessions(allSessions.filter(s => s.status !== 'COMPLETED'));
        } catch (err) {
            console.error("🌌 [SESSION_ERROR] Queue sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActiveSessions();
        
        const socket = import("../../lib/socket").then(mod => mod.default);
        socket.then(s => {
            s.auth = { token };
            s.connect();
            s.on("new_ritual_request", () => fetchActiveSessions());
            return () => s.disconnect();
        });

        const interval = setInterval(fetchActiveSessions, 20000); 
        return () => clearInterval(interval);
    }, [api, token]);

    return (
        <CounselorLayout>
            <div className="space-y-12">
                <div className="flex items-center gap-6 group">
                    <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                         <MessageCircle size={28} />
                    </div>
                    <div className="space-y-1 text-left">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Ritual Queue</h2>
                         <h1 className="text-3xl font-light uppercase tracking-tight italic">Active <span className="font-bold not-italic text-emerald-400">Mending Sessions</span> ✨</h1>
                    </div>
                </div>

                {loading && sessions.length === 0 ? (
                    <div className="p-40 text-center opacity-20 italic font-light tracking-widest text-[10px] uppercase">Scanning Emotional Resonance...</div>
                ) : sessions.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        {sessions.map((session) => (
                            <div key={session.id} className="p-10 bg-white/2 border border-white/5 rounded-[3rem] flex flex-col md:flex-row items-center justify-between group hover:bg-white/5 transition-all">
                                <div className="flex items-center gap-8 mb-6 md:mb-0">
                                    <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 p-1 relative">
                                        <img src={session.user.avatar || `https://ui-avatars.com/api/?name=${session.user.name}&background=10B981&color=FFFFFF`} className="w-full h-full rounded-2xl grayscale group-hover:grayscale-0 transition-all duration-700" />
                                        <div className="absolute -top-2 -right-2 px-3 py-1 bg-emerald-500 text-black text-[8px] font-black rounded-full uppercase tracking-tighter shadow-2xl">Active</div>
                                    </div>
                                    <div className="text-left">
                                        <h3 className="text-2xl font-light uppercase tracking-tight group-hover:text-white transition-colors">{session.user.name}</h3>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-widest italic flex items-center gap-2">
                                                <HeartPulse size={12} className="text-rose-400" /> SOS Sanctuary Seekers
                                            </span>
                                            <span className="text-white/10">•</span>
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-widest italic flex items-center gap-2">
                                                <Clock size={12} className="text-blue-400" /> {new Date(session.startedAt || session.createdAt).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                <button 
                                    onClick={() => navigate(`/chat/${session.id}`)}
                                    className="px-12 py-5 bg-emerald-600 shadow-2xl shadow-emerald-600/20 text-white rounded-full font-sans font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-emerald-500 hover:scale-105 active:scale-95 transition-all flex items-center gap-6"
                                >
                                    Enter Sanctuary <ArrowRight size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-32 text-center bg-white/2 border border-dashed border-white/5 rounded-[4rem]">
                         <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 opacity-20">
                              <Sparkles size={32} />
                         </div>
                         <h3 className="text-xl font-light uppercase tracking-widest text-white/20 italic">No souls waiting for guidance.</h3>
                         <p className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-[0.4em] mt-4">The sanctuary is currently peaceful.</p>
                    </div>
                )}
            </div>
        </CounselorLayout>
    );
};

export default CounselorSessions;
