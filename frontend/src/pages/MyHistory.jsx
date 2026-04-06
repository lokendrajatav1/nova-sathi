import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Calendar, MessageCircle, Phone, User, ShieldCheck, Sparkles, HeartPulse, Loader2, History } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Humanized Consultation History - Mystic Purple Design
 */
const MyHistory = () => {
    const navigate = useNavigate();
    const { api, user, updateWalletBalance } = useAuth();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [unlocking, setUnlocking] = useState(null);

    const balance = user?.wallet?.balance || 0;

    const fetchJourney = async () => {
        try {
            setLoading(true);
            const [historyRes, balanceRes] = await Promise.all([
                api.get("/chat/my-sessions"),
                api.get("/wallet/balance")
            ]);
            setHistory(historyRes.data.data);
            if (balanceRes.data.data.balance !== undefined) {
                updateWalletBalance(balanceRes.data.data.balance);
            }
        } catch (err) {
            console.error("🌌 [JOURNEY_ERROR] Failed to fetch your history:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!user) return;
        fetchJourney();

        // Listen for live timeline shifts
        import("../lib/socket").then(({ default: socket }) => {
            socket.on("session_terminated", fetchJourney);
            socket.on("balance_update", (data) => {
                if (data.newBalance !== undefined) {
                    updateWalletBalance(data.newBalance);
                }
            });
        });

    }, [api, user]);

    const handleUnlock = async (sessionId) => {
        try {
            setUnlocking(sessionId);
            await api.post(`/sos/unlock/${sessionId}`);
            alert("✨ History unlocked. You can now revisit this session.");
            fetchJourney(); // Refresh
        } catch (err) {
            alert("❌ Alignment failed: " + (err.response?.data?.message || err.message));
        } finally {
            setUnlocking(sessionId);
            setUnlocking(null);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center font-serif">
                <div className="space-y-6 max-w-sm">
                    <div className="w-20 h-20 bg-purple-500/10 rounded-3xl mx-auto flex items-center justify-center text-purple-400">
                        <History size={40} />
                    </div>
                    <h2 className="text-2xl italic text-white tracking-tight">Your history is a sanctuary</h2>
                    <p className="text-sm font-sans text-white/40 leading-relaxed uppercase tracking-widest px-4">Sign in to revisit your past sessions and guidance</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black font-serif text-white overflow-x-hidden selection:bg-purple-500 selection:text-white">
            <Navbar />
            
            {/* Visual Aura */}
            <div className="absolute top-0 left-0 w-[60vw] h-[50vh] bg-gradient-to-br from-purple-900/15 to-transparent rounded-full blur-[120px] -translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

            <section className="pt-40 pb-20 px-6 max-w-4xl mx-auto relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-20 text-center md:text-left">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-sans font-bold uppercase tracking-[0.4em] text-purple-400">
                             <ShieldCheck className="w-3.5 h-3.5" /> Private Session History
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extralight tracking-tight uppercase">
                            Your <span className="text-purple-400 italic font-medium">Journey</span>
                        </h1>
                    </div>
                    <Link to="/wallet" className="px-6 py-3 bg-white/5 border border-white/10 rounded-full flex items-center gap-4 group hover:bg-white/10 transition-all">
                        <div className="flex flex-col text-right">
                             <span className="text-[8px] font-sans font-bold text-white/30 uppercase tracking-widest">Energy Balance</span>
                             <span className="text-sm font-sans font-bold text-white">₹{balance}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                             <Sparkles size={16} />
                        </div>
                    </Link>
                </div>

                <div className="space-y-10">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-48 w-full bg-white/2 rounded-[3rem] animate-pulse"></div>
                        ))
                    ) : history.length > 0 ? history.map((session) => (
                        <div key={session.id} className="group bg-[#0A0A0A] border border-white/5 rounded-[3rem] overflow-hidden transition-all duration-700 hover:border-purple-500/20 shadow-2xl">
                            
                            {/* Session Header */}
                            <div className="p-10 pb-6 border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-white/20 group-hover:bg-purple-500/10 group-hover:text-purple-400 transition-all duration-700">
                                        <HeartPulse size={24} />
                                    </div>
                                    <div className="space-y-1 text-left">
                                        <h3 className="text-2xl font-light uppercase tracking-tight group-hover:text-white transition-colors">{session.expert?.user?.name || session.counselor?.user?.name || "Divine Guide"}</h3>
                                        <div className="flex items-center gap-3 text-[10px] font-sans font-black text-white/30 uppercase tracking-[0.2em]">
                                            <span className="text-purple-400 italic">{session.expert ? "Expert" : "Counselor"}</span>
                                            <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                                            <span>{session.totalMinutes} Mins</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right flex flex-col gap-2">
                                    <span className="text-[10px] font-sans font-bold text-white/20 uppercase tracking-[0.3em]">{new Date(session.createdAt).toLocaleString()}</span>
                                    {session.isFreeSession && (
                                        <span className="inline-block px-3 py-1 bg-rose-500/10 text-rose-400 text-[8px] font-sans font-bold uppercase tracking-widest rounded-full border border-rose-500/20">Free Insight</span>
                                    )}
                                </div>
                            </div>

                            {/* Session Body */}
                            <div className="p-10 relative">
                                {!session.isLocked ? (
                                    <div className="space-y-6">
                                        {session.messages?.map((msg, i) => (
                                            <div key={i} className={`flex ${msg.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`px-6 py-4 rounded-3xl max-w-[85%] text-left text-sm font-medium leading-relaxed font-sans ${msg.role === 'USER' ? 'bg-purple-600 text-white rounded-tr-sm shadow-xl' : 'bg-white/5 text-white/80 border border-white/5 rounded-tl-sm'}`}>
                                                    {msg.content}
                                                </div>
                                            </div>
                                        ))}
                                        <div className="pt-10 flex gap-4">
                                            <button 
                                                onClick={() => navigate(`/chat/${session.id}`)}
                                                className="flex-1 py-5 bg-white text-black hover:bg-purple-500 hover:text-white rounded-2xl font-sans font-bold text-[10px] uppercase tracking-[0.3em] transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
                                            >
                                                {session.status === 'ACTIVE' || session.status === 'WAITING' ? <Sparkles size={16} className="animate-pulse" /> : <MessageCircle size={16} />}
                                                {session.status === 'ACTIVE' ? 'Re-enter Active Sanctuary' : session.status === 'WAITING' ? 'Check Connection Status' : 'Revisit this Connection'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-10">
                                        {/* Blurred Placeholder */}
                                        <div className="absolute inset-x-10 top-10 bottom-10 opacity-10 blur-xl pointer-events-none select-none">
                                            <div className="w-full h-10 bg-white/20 rounded-full mb-4"></div>
                                            <div className="w-3/4 h-10 bg-purple-500/20 rounded-full self-end ml-auto"></div>
                                        </div>

                                        <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-sm">
                                            <div className="w-14 h-14 bg-black/60 backdrop-blur-md rounded-full border border-white/10 shadow-2xl flex items-center justify-center text-purple-400">
                                                <Lock size={20} />
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-xl font-medium tracking-tight">Wisdom is Encrypted</p>
                                                <p className="text-[10px] font-sans font-bold text-white/30 uppercase tracking-widest leading-loose">
                                                    Your free gift session has ended. Unlock this journey to keep the wisdom shared.
                                                </p>
                                            </div>
                                            
                                            <button 
                                                onClick={() => handleUnlock(session.id)}
                                                className="w-full py-5 bg-purple-600 hover:bg-purple-500 rounded-2xl text-white font-sans font-bold text-[10px] uppercase tracking-[0.3em] shadow-[0_20px_40px_rgba(147,51,234,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3"
                                            >
                                                {unlocking === session.id ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
                                                {unlocking === session.id ? 'Loading...' : 'Unlock History'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )) : (
                        <div className="p-40 text-center border border-dashed border-white/5 rounded-[4rem] group hover:border-purple-500/20 transition-all duration-700">
                             <h3 className="text-3xl font-light uppercase tracking-widest text-white/5 group-hover:text-purple-400 transition-colors">The Path is New</h3>
                             <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/5 mt-6 group-hover:text-white/20 transition-colors">You haven't embarked on any spiritual journeys yet.</p>
                        </div>
                    )}
                </div>
                
                <p className="text-center mt-24 text-[10px] font-sans font-black uppercase tracking-[0.6em] text-white/10">All conversations are deleted from servers after 30 days for your privacy</p>
            </section>

            <Footer />
        </div>
    );
};

export default MyHistory;
