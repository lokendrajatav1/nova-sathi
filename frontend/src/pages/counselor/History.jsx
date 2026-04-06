import React, { useState, useEffect } from "react";
import { History as HistoryIcon, MessageCircle, Clock, HeartPulse, Sparkles, User, BadgeCheck } from "lucide-react";
import CounselorLayout from "../../components/CounselorLayout";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

/**
 * Counselor Ritual History - Peace History Ledger
 */
const CounselorHistory = () => {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRitualHistory = async () => {
        try {
            setLoading(true);
            const res = await api.get("/sos/dashboard");
            const allSessions = res.data.data.chatSessions || [];
            // Assuming dashboard returns all, but normally it would be filtered for 'COMPLETED'
            setSessions(allSessions.filter(s => s.status === 'COMPLETED'));
        } catch (err) {
            console.error("🌌 [HISTORY_ERROR] Ledger sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRitualHistory();
    }, [api]);

    return (
        <CounselorLayout>
            <div className="space-y-12">
                <div className="flex items-center gap-6 group">
                    <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                         <HistoryIcon size={28} />
                    </div>
                    <div className="space-y-1 text-left">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Peace History Ledger</h2>
                         <h1 className="text-3xl font-light uppercase tracking-tight italic">Completed <span className="font-bold not-italic text-amber-400">Mending Rituals</span> ✨</h1>
                    </div>
                </div>

                {loading ? (
                    <div className="p-40 text-center opacity-20 italic font-light tracking-widest text-[10px] uppercase">Reading Cosmic Records...</div>
                ) : sessions.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        {sessions.map((session) => (
                            <div key={session.id} className="p-8 bg-white/2 border border-white/5 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between group hover:bg-white/5 transition-all">
                                <div className="flex items-center gap-8 mb-6 md:mb-0">
                                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 p-1 relative">
                                        <img src={session.user.avatar || `https://ui-avatars.com/api/?name=${session.user.name}&background=F59E0B&color=FFFFFF`} className="w-full h-full rounded-2xl grayscale group-hover:grayscale-0 transition-all duration-700" />
                                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-500 text-black flex items-center justify-center rounded-full shadow-2xl">
                                             <BadgeCheck size={14} />
                                        </div>
                                    </div>
                                    <div className="text-left">
                                        <h3 className="text-xl font-light uppercase tracking-tight group-hover:text-white transition-colors">{session.user.name}</h3>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-widest italic flex items-center gap-2">
                                                <HistoryIcon size={12} className="text-amber-500/40" /> {new Date(session.endedAt || session.updatedAt).toLocaleDateString()}
                                            </span>
                                            <span className="text-white/10">•</span>
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-widest italic flex items-center gap-2">
                                                <Clock size={12} className="text-blue-500/40" /> {session.totalMinutes} Mins Mended
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col text-right">
                                     <span className="text-[10px] font-sans font-black text-amber-400 uppercase tracking-widest flex items-center justify-end gap-3 leading-loose">
                                          <Sparkles size={12} /> Spiritual Payout: ₹0.0
                                     </span>
                                     <span className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-widest mt-1">Free SOS Ritual</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-32 text-center bg-white/2 border border-dashed border-white/5 rounded-[4rem]">
                         <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 opacity-20">
                              <HistoryIcon size={32} />
                         </div>
                         <h3 className="text-xl font-light uppercase tracking-widest text-white/20 italic">No historical records found.</h3>
                    </div>
                )}
            </div>
        </CounselorLayout>
    );
};

export default CounselorHistory;
