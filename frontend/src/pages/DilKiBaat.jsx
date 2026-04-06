import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Headphones, ShieldCheck, Heart, Clock, Sparkles, HeartPulse, UserX, Briefcase, Users, HelpCircle, Ghost } from "lucide-react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Footer from "../components/Footer";

/**
 * Enhanced Safe Talk (Dil Ki Baat) - Selective Emotional Support
 */
const DilKiBaat = () => {
    const navigate = useNavigate();
    const { api, user, setIsLoginModalOpen } = useAuth();
    const { toast } = useToast();
    const [connecting, setConnecting] = useState(false);
    const [selectedTopic, setSelectedTopic] = useState("");
    const [sosStatus, setSosStatus] = useState({ remaining: 10, total: 10 });

    const topics = [
        { id: "Breakup", name: "Breakup", icon: HeartPulse, color: "text-rose-400" },
        { id: "Depression", name: "Depression", icon: Ghost, color: "text-indigo-400" },
        { id: "Work Stress", name: "Work Stress", icon: Briefcase, color: "text-blue-400" },
        { id: "Family", name: "Family", icon: Users, color: "text-emerald-400" },
        { id: "Anxiety", name: "Anxiety", icon: Sparkles, color: "text-purple-400" },
        { id: "Loneliness", name: "Loneliness", icon: UserX, color: "text-amber-400" }
    ];

    useEffect(() => {
        if (!user) return;
        const fetchStatus = async () => {
            try {
                const res = await api.get("/sos/status");
                setSosStatus({
                    remaining: res.data.data.remaining,
                    total: res.data.data.dailyLimit
                });
            } catch (err) {
                console.error("🌌 [SOS_STATUS_ERROR]", err);
            }
        };
        fetchStatus();
    }, [user, api]);

    const handleConnect = async () => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        if (!selectedTopic) {
            toast("Select a topic to align your energy.", "error");
            return;
        }
        
        try {
            setConnecting(true);
            toast("🌌 Searching for a compassionate listener...");
            const res = await api.post("/sos/connect", { 
                intakeData: `Topic: ${selectedTopic}` 
            });
            const session = res.data.data.session;
            
            navigate(`/chat/${session.id}`);
        } catch (err) {
            console.error("🌌 [SOS_ERROR]", err);
            toast(err.response?.data?.message || "All listeners are busy. Please try again soon.", "error");
        } finally {
            setConnecting(false);
        }
    };

    return (
        <div className="min-h-screen bg-black flex flex-col relative overflow-hidden font-serif text-white">
            <Navbar />
            
            {/* Visual Aura */}
            <div className="absolute top-0 right-0 w-[80vw] h-[60vh] bg-gradient-to-br from-purple-900/10 to-transparent rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[60vw] h-[60vh] bg-gradient-to-tr from-indigo-900/10 to-transparent rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

            <main className="flex-1 flex flex-col items-center px-6 pt-40 pb-20 relative z-10 text-center">
                <div className="w-20 h-20 bg-purple-500/10 rounded-[2rem] flex items-center justify-center mb-10 border border-purple-500/20 shadow-2xl relative group">
                    <div className="absolute inset-0 rounded-[2rem] border border-purple-500/30 animate-pulse opacity-20"></div>
                    <Headphones className="w-8 h-8 text-purple-400 group-hover:scale-110 transition-transform" />
                </div>

                <div className="space-y-6 mb-12">
                    <h1 className="text-5xl md:text-8xl font-extralight tracking-tight uppercase leading-tight">
                        Safe <span className="text-purple-400 italic font-medium">Talk</span>
                    </h1>
                    <p className="text-sm md:text-xl text-white/50 font-light font-serif max-w-lg mx-auto italic">
                        The world is heavy. Let us carry it with you for a while.
                    </p>
                </div>

                {/* Topic Selection Matrix */}
                <div className="w-full max-w-3xl space-y-8 mb-16">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/30">Select a resonance</h2>
                        <span className="text-[10px] font-sans font-black uppercase tracking-[0.2em] text-purple-400">
                             {sosStatus.remaining} Mins Free Daily
                        </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {topics.map((topic) => (
                            <button 
                                key={topic.id}
                                onClick={() => setSelectedTopic(topic.id)}
                                className={`p-6 rounded-[2.5rem] border transition-all duration-300 flex flex-col items-center gap-4 ${selectedTopic === topic.id ? 'bg-purple-600/20 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.1)]' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                            >
                                <topic.icon size={28} className={`${selectedTopic === topic.id ? 'text-white' : topic.color}`} />
                                <span className={`text-[10px] font-sans font-black uppercase tracking-widest ${selectedTopic === topic.id ? 'text-white' : 'text-white/40'}`}>
                                    {topic.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Connection Portal */}
                <button 
                    onClick={handleConnect}
                    disabled={connecting || sosStatus.remaining <= 0}
                    className="w-full max-w-sm group relative"
                >
                    <div className="absolute -inset-1 bg-purple-500 rounded-full blur-[20px] opacity-20 group-hover:opacity-40 transition-all duration-700"></div>
                    <div className={`relative w-full py-6 rounded-full text-white font-sans font-bold text-[10px] uppercase tracking-[0.4em] shadow-2xl transition-all hover:scale-[1.05] active:scale-95 flex items-center justify-center gap-3 ${sosStatus.remaining <= 0 ? 'bg-white/10 text-white/20' : 'bg-purple-600 hover:bg-purple-500'}`}>
                        {connecting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                Seeking Listener...
                            </>
                        ) : sosStatus.remaining <= 0 ? (
                            <>Daily Free Limit Reached</>
                        ) : (
                            <>Initiate Safe Talk</>
                        )}
                    </div>
                </button>

                {/* Privacy & Trust */}
                <div className="mt-20 flex flex-wrap items-center justify-center gap-8 opacity-40">
                    <div className="flex items-center gap-2 text-[9px] font-sans font-bold uppercase tracking-[0.3em]">
                        <ShieldCheck size={14} /> 100% Secure
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-sans font-bold uppercase tracking-[0.3em]">
                        <UserX size={14} /> NO DATA SHARED
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-sans font-bold uppercase tracking-[0.3em]">
                        <Heart size={14} /> COMPASSIONATE EARS
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default DilKiBaat;
