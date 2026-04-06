import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Search, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Footer from "../components/Footer";

/**
 * Humanized Future & Stars Hub - Mystic Purple Design
 */
const StarsAndFuture = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [activeFilter, setActiveFilter] = useState("All");

    const filters = ["All", "Career", "Exams", "Love", "Tarot"];

    const { api, user, setIsLoginModalOpen } = useAuth();
    const [experts, setExperts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExperts = async () => {
            try {
                setLoading(true);
                // Fetch experts, possibly filter by cosmic categories in the future
                const res = await api.get("/experts");
                setExperts(res.data.data.experts);
            } catch (err) {
                console.error("🌌 [COSMIC_ERROR] Alignment failed:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchExperts();
    }, [api]);

    const handleSeekAdvice = async (expertId) => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }

        try {
            toast("🌌 Consulting the celestial currents...");
            const res = await api.post("/chat/start", { expertId, type: 'CHAT' });
            const sessionId = res.data.data.session.id;
            navigate(`/chat/${sessionId}`);
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message || "Cosmic alignment failed";
            
            if (status === 402) {
                toast(message, "error");
                setTimeout(() => navigate("/wallet"), 2000);
            } else {
                toast(message, "error");
            }
        }
    };

    const filteredExperts = activeFilter === "All" 
        ? experts 
        : experts.filter((e) => e.specializations?.some(s => s.toLowerCase().includes(activeFilter.toLowerCase())));

    return (
        <div className="min-h-screen bg-black font-serif text-white overflow-x-hidden selection:bg-purple-500 selection:text-white">
            <Navbar />
            
            {/* Visual Aura */}
            <div className="absolute top-0 right-0 w-[80vw] h-[60vh] bg-gradient-to-br from-purple-900/15 to-transparent rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>

            <section className="pt-40 pb-20 px-6 max-w-7xl mx-auto relative z-10 text-center md:text-left">
                <div className="space-y-6 mb-20 max-w-4xl">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-sans font-bold uppercase tracking-[0.4em] text-purple-400">
                             <ShieldCheck className="w-3.5 h-3.5" /> Certified Cosmic Guides
                        </div>
                    <h1 className="text-5xl md:text-8xl font-extralight tracking-tight uppercase leading-tight">
                        Future & <span className="text-purple-400 italic font-medium">Stars</span>
                    </h1>
                    <p className="text-sm md:text-xl text-white/50 font-light font-serif italic max-w-2xl mx-auto md:mx-0">
                        Discover what is written in the celestial currents. Connect with certified experts for career, love, and life answers.
                    </p>
                </div>

                {/* Filter Matrix */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-20">
                    {filters.map((filter) => (
                        <button 
                            key={filter} 
                            onClick={() => setActiveFilter(filter)}
                            className={`px-8 py-4 rounded-full border font-sans font-bold text-[10px] uppercase tracking-widest transition-all duration-500 active:scale-95 ${activeFilter === filter ? 'bg-purple-600 border-purple-500 text-white shadow-[0_20px_40px_rgba(147,51,234,0.3)]' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                        >
                            {filter}
                        </button>
                    ))}
                    <div className="h-10 w-px bg-white/10 hidden md:block mx-4" />
                    <div className="flex bg-white/5 border border-white/5 rounded-full px-6 py-3 items-center gap-4 flex-1 max-w-sm group focus-within:border-purple-500/40">
                        <Search className="w-4 h-4 text-white/20 group-focus-within:text-purple-400" />
                        <input type="text" placeholder="Search specialized expertise..." className="bg-transparent border-none outline-none text-[10px] font-sans font-black uppercase tracking-widest w-full placeholder:text-white/10" />
                    </div>
                </div>

                {/* Expert Grid Hub */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    <AnimatePresence mode="popLayout">
                        {loading ? (
                            Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="h-[400px] w-full bg-white/2 rounded-[3rem] animate-pulse"></div>
                            ))
                        ) : filteredExperts.length > 0 ? filteredExperts.map((expert) => (
                            <motion.div
                                key={expert.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="group relative bg-[#0A0A0A] border border-white/5 rounded-[3rem] p-10 flex flex-col justify-between overflow-hidden hover:border-purple-500/20 shadow-2xl transition-all duration-700 active:scale-[0.98]"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="relative">
                                            <div className="w-20 h-20 rounded-full border border-white/10 overflow-hidden shadow-2xl p-1 group-hover:border-purple-500/50 transition-all duration-700">
                                                <img 
                                                    src={expert.profileImage || expert.user?.avatar || `https://ui-avatars.com/api/?name=${expert.displayName || expert.user?.name || 'Expert'}&background=6D28D9&color=FFFFFF`} 
                                                    className="w-full h-full object-cover rounded-full grayscale group-hover:grayscale-0 transition-all duration-700" 
                                                    alt={expert.displayName}
                                                />
                                            </div>
                                             {expert.isOnline && <div className="absolute top-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-4 border-[#0A0A0A] animate-pulse"></div>}
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/5 rounded-full text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest transition-colors group-hover:text-purple-400">
                                                <Star size={12} className="text-purple-400 fill-purple-400" /> {(expert.avgRating || 0).toFixed(1)}
                                            </div>
                                            <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-[0.2em]">{expert.reviews?.length || 0} In-Depth Reviews</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 mb-8 text-left">
                                        <h3 className="text-3xl font-extralight uppercase tracking-tight group-hover:text-white transition-colors">{expert.displayName || expert.user?.name || "Anonymous Guide"}</h3>
                                        <div className="flex flex-col gap-1">
                                             <p className="text-[10px] font-sans font-black uppercase tracking-[0.3em] text-purple-400 italic">
                                                {expert.specializations?.join(' • ') || "Vedic Guide"} • {expert.experience || 0} Yrs Exp
                                             </p>
                                             {expert.education && (
                                                  <p className="text-[9px] font-sans font-medium text-white/30 uppercase tracking-widest italic">{expert.education}</p>
                                             )}
                                        </div>
                                        {expert.shortBio && (
                                             <p className="text-[11px] font-serif text-white/40 italic line-clamp-2 mt-4 leading-relaxed font-light">{expert.shortBio}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="relative z-10 flex items-center justify-between mt-auto">
                                    <div className="flex flex-col text-left">
                                        <span className="text-[8px] font-sans font-bold text-white/20 uppercase tracking-[0.4em]">{expert.location || "Personal Ritual"}</span>
                                        <span className="text-xl font-sans font-bold text-white tracking-widest uppercase italic">₹{expert.pricePerMinute}/min</span>
                                    </div>
                                    <button 
                                        onClick={() => handleSeekAdvice(expert.id)}
                                        className="px-8 py-4 bg-white text-black rounded-full font-sans font-bold text-[10px] uppercase tracking-widest hover:bg-purple-500 hover:text-white transition-all shadow-xl active:scale-90"
                                    >
                                        Seek Advice
                                    </button>
                                </div>
                            </motion.div>
                        )) : (
                            <div className="col-span-full py-40 text-center italic opacity-20 tracking-widest uppercase">The stars are quiet. No guides found.</div>
                        )}
                    </AnimatePresence>
                </div>

                <p className="text-center mt-24 text-[10px] font-sans font-black uppercase tracking-[0.6em] text-white/10">All guides are vetted through our cosmic sanctuary protocol</p>
            </section>

            <Footer />
        </div>
    );
};

export default StarsAndFuture;
