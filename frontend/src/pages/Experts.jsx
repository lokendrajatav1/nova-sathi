import React, { useState, useEffect } from "react";
import { Search, MessageCircle, Star, ShieldCheck, HeartPulse, Sparkles, User, ArrowRight, Filter, Globe, IndianRupee, SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Enhanced Expert Hub - Professional Filtering & Discovery
 */
const Experts = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { api, user, setIsLoginModalOpen } = useAuth();
    
    const [expertsData, setExpertsData] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filters State
    const [searchQuery, setSearchQuery] = useState("");
    const [category, setCategory] = useState("");
    const [language, setLanguage] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [minRating, setMinRating] = useState("");
    const [sortBy, setSortBy] = useState("rating_desc");

    const fetchExperts = async () => {
        try {
            setLoading(true);
            const params = {
                category: category || undefined,
                language: language || undefined,
                maxPrice: maxPrice || undefined,
                minRating: minRating || undefined,
                sort: sortBy.split('_')[0],
                order: sortBy.split('_')[1] || 'desc'
            };
            
            const res = await api.get("/experts", { params });
            // Client side search for name as backend search might be limited
            let data = res.data.data.experts;
            if (searchQuery) {
                data = data.filter(e => 
                    (e.displayName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (e.user?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (e.specializations || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
                );
            }
            setExpertsData(data);
        } catch (err) {
            console.error("🌌 [EXPERTS_ERROR] Failed to fetch guides:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(fetchExperts, 300); // Debounce
        return () => clearTimeout(timer);
    }, [category, language, maxPrice, minRating, sortBy, searchQuery]);

    const handleTalkNow = async (expertId) => {
        if (!user) {
            setIsLoginModalOpen(true);
            return;
        }
        
        try {
            toast("🌌 Aligning cosmic connection...");
            const res = await api.post("/chat/start", { expertId, type: 'CHAT' });
            const sessionId = res.data.data.session.id;
            navigate(`/chat/${sessionId}`);
        } catch (err) {
            const status = err.response?.status;
            const message = err.response?.data?.message || "Connection failed";
            
            if (status === 402) {
                toast(message, "error");
                setTimeout(() => navigate("/wallet"), 2000);
            } else {
                toast(message, "error");
            }
        }
    };

    return (
        <div className="min-h-screen bg-black font-serif text-white overflow-x-hidden">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-40 pb-10 px-6 flex flex-col items-center">
                <div className="absolute inset-x-0 top-0 h-[60vh] bg-gradient-to-b from-purple-900/10 via-transparent to-transparent pointer-events-none"></div>
                
                <div className="text-center space-y-6 relative z-10 max-w-4xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-full text-[10px] font-sans font-bold uppercase tracking-[0.4em] text-purple-400">
                        <ShieldCheck className="w-4 h-4" /> Trusted & Verified Guides
                    </div>
                    <h1 className="text-5xl md:text-8xl font-extralight tracking-tight uppercase">
                        Nova <span className="text-purple-400 italic font-medium">Sathi</span> Experts
                    </h1>
                </div>
            </section>

            {/* Global Search Bar */}
            <section className="px-6 mb-8 relative z-20">
                <div className="max-w-4xl mx-auto">
                    <div className="flex bg-[#0D0D0D] border border-white/5 rounded-[2.5rem] p-2 items-center gap-4 group focus-within:border-purple-500/40 shadow-2xl">
                        <div className="flex-1 flex items-center gap-4 px-6 py-2">
                             <Search className="w-5 h-5 text-white/20 group-focus-within:text-purple-500 transition-colors" />
                             <input 
                                type="text" 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by name, specialty, or topic..." 
                                className="bg-transparent border-none outline-none text-xs font-sans font-medium uppercase tracking-widest w-full placeholder:text-white/10" 
                             />
                        </div>
                        <button className="hidden md:flex items-center gap-2 px-8 py-3 bg-purple-600 rounded-full text-[10px] font-sans font-black uppercase tracking-widest hover:bg-purple-500 transition-all">
                            Search Universe
                        </button>
                    </div>
                </div>
            </section>

            {/* Primary Filter Row */}
            <section className="px-6 py-4 relative z-20 border-b border-white/5">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6">
                    {/* Category Tabs */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                        {[
                            { id: "", name: "All Guides", icon: SlidersHorizontal },
                            { id: "Vedic Astrology", name: "Astro", icon: Sparkles },
                            { id: "Psychology", name: "Mind", icon: HeartPulse },
                            { id: "Numerology", name: "Numbers", icon: IndianRupee },
                            { id: "Vastu", name: "Vastu", icon: ShieldCheck }
                        ].map((cat) => (
                            <button 
                                key={cat.id} 
                                onClick={() => setCategory(cat.id)}
                                className={`whitespace-nowrap px-6 py-3 rounded-full border flex items-center gap-2 font-sans font-bold text-[9px] uppercase tracking-widest transition-all ${category === cat.id ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                            >
                                <cat.icon size={12} /> {cat.name}
                            </button>
                        ))}
                    </div>

                    {/* Quick Selects */}
                    <div className="flex items-center gap-4">
                        <div className="hidden lg:flex items-center gap-3">
                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-xl">
                                <Globe size={14} className="text-white/20" />
                                <select 
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                    className="bg-transparent border-none outline-none text-[9px] font-sans font-black uppercase tracking-widest text-white/60 cursor-pointer"
                                >
                                    <option value="" className="bg-[#0A0A0A]">Language</option>
                                    <option value="Hindi" className="bg-[#0A0A0A]">Hindi</option>
                                    <option value="English" className="bg-[#0A0A0A]">English</option>
                                    <option value="Marathi" className="bg-[#0A0A0A]">Marathi</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-xl">
                                <IndianRupee size={14} className="text-white/20" />
                                <select 
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(e.target.value)}
                                    className="bg-transparent border-none outline-none text-[9px] font-sans font-black uppercase tracking-widest text-white/60 cursor-pointer"
                                >
                                    <option value="" className="bg-[#0A0A0A]">Max Price</option>
                                    <option value="15" className="bg-[#0A0A0A]">Under ₹15</option>
                                    <option value="30" className="bg-[#0A0A0A]">Under ₹30</option>
                                    <option value="50" className="bg-[#0A0A0A]">Under ₹50</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/5 rounded-xl">
                                <Star size={14} className="text-white/20" />
                                <select 
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="bg-transparent border-none outline-none text-[9px] font-sans font-black uppercase tracking-widest text-white/60 cursor-pointer"
                                >
                                    <option value="rating_desc" className="bg-[#0A0A0A]">Top Rated</option>
                                    <option value="price_asc" className="bg-[#0A0A0A]">Price: Low to High</option>
                                    <option value="experience_desc" className="bg-[#0A0A0A]">Most Experienced</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Expert Grid */}
            <section className="px-6 py-20 max-w-7xl mx-auto min-h-[40vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {loading ? (
                        Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-[400px] w-full bg-white/2 rounded-[3rem] animate-pulse"></div>
                        ))
                    ) : expertsData.length > 0 ? expertsData.map((expert) => (
                        <div key={expert.id} className="group relative bg-[#0A0A0A] border border-white/5 rounded-[3.5rem] p-8 flex flex-col justify-between overflow-hidden hover:border-purple-500/20 shadow-2xl transition-all duration-700 active:scale-[0.98]">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            
                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-10">
                                    <div className="relative">
                                        <div className="w-24 h-24 rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl p-1 group-hover:border-purple-500/50 transition-all duration-700">
                                            <img 
                                                src={expert.profileImage || expert.user?.avatar || `https://ui-avatars.com/api/?name=${expert.displayName || expert.user?.name || 'Expert'}&background=6D28D9&color=FFFFFF`} 
                                                className="w-full h-full object-cover rounded-[1.8rem] grayscale group-hover:grayscale-0 transition-all duration-1000" 
                                                alt={expert.displayName}
                                            />
                                        </div>
                                        {expert.isOnline && <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-lg border-4 border-[#0A0A0A] animate-pulse flex items-center justify-center">
                                            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                        </div>}
                                    </div>
                                    <div className="flex flex-col items-end gap-1.5">
                                        <div className="flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/5 rounded-full text-[10px] font-sans font-black text-white/60 uppercase tracking-widest">
                                            <Star className="w-3.5 h-3.5 text-purple-400 fill-purple-400" /> {(expert.avgRating || 0).toFixed(1)}
                                        </div>
                                        <span className="text-[9px] font-sans font-bold text-white/20 uppercase tracking-[0.3em]">{expert.totalSessions || 0} Sessions</span>
                                        <div className="flex items-center gap-1 mt-2">
                                            {(expert.languages || ['Hindi']).slice(0, 2).map(lang => (
                                                <span key={lang} className="text-[8px] px-2 py-0.5 bg-white/5 rounded text-white/30 uppercase font-bold">{lang}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 mb-10">
                                    <h3 className="text-3xl font-extralight uppercase leading-tight tracking-tight">{expert.displayName || expert.user?.name || "Anonymous Guide"}</h3>
                                    <div className="flex flex-col gap-1.5">
                                         <p className="text-[10px] font-sans font-black uppercase tracking-[0.3em] text-purple-400 italic">
                                            {expert.specializations?.join(' • ') || "Expert Guide"}
                                         </p>
                                         <p className="text-[9px] font-sans font-medium text-white/30 uppercase tracking-[0.2em] italic">{expert.experience || 0} Years Universal Experience</p>
                                    </div>
                                    {expert.shortBio && (
                                         <p className="text-[12px] font-serif text-white/40 italic line-clamp-2 mt-4 leading-relaxed font-light">{expert.shortBio}</p>
                                    )}
                                </div>
                            </div>

                            <div className="relative z-10 flex items-center justify-between mt-auto pt-6 border-t border-white/5">
                                <div className="flex flex-col text-left">
                                    <span className="text-[8px] font-sans font-bold text-white/20 uppercase tracking-[0.4em]">Exchange Energy</span>
                                    <span className="text-2xl font-sans font-bold text-white uppercase italic tracking-tighter">₹{expert.pricePerMinute || 0}<span className="text-[10px] ml-1 font-light text-white/40 uppercase tracking-widest">/min</span></span>
                                </div>
                                <button 
                                    onClick={() => handleTalkNow(expert.id)}
                                    className="px-10 py-5 bg-white text-black rounded-[2rem] font-sans font-black text-[10px] uppercase tracking-[0.2em] hover:bg-purple-600 hover:text-white transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)] active:scale-90 flex items-center gap-3 group"
                                >
                                    Initiate Chat <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-40 text-center italic opacity-20 tracking-[1em] uppercase text-sm">The sanctuary is currently quiet. No guides found.</div>
                    )}
                </div>
                
                <p className="text-center mt-32 text-[10px] font-sans font-black uppercase tracking-[0.6em] text-white/10">Private and secure support available 24/7 across the digital cosmos</p>
            </section>

            <Footer />
        </div>
    );
};

export default Experts;
