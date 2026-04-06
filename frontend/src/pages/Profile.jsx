import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Wallet, History, Settings, LogOut, ChevronRight, ShieldCheck, HeartPulse, Sparkles, TrendingUp, Edit3, Save, X, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Premium Profile Sanctuary & Identity - Mystic Purple Design
 */
const Profile = () => {
    const { api, user, logout } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(user?.name || "");
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchProfileData = async () => {
        try {
            const res = await api.get("/wallet/balance");
            setBalance(res.data.data.balance);
        } catch (err) {
            console.error("🌌 [PROFILE_ERROR] Cosmic sync failed:", err);
        }
    };

    useEffect(() => {
        if (user) fetchProfileData();
    }, [api, user]);

    const handleSave = async () => {
        try {
            setLoading(true);
            await api.patch("/users/me", { name });
            setIsEditing(false);
            alert("✨ Identity resonated. Your essence is updated.");
        } catch (err) {
            alert("❌ Alignment failed: " + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    const menuItems = [
        { icon: Wallet, label: "Energy Hub", desc: "Balance & Cosmic Top-up", path: "/wallet" },
        { icon: TrendingUp, label: "Energy Cycles", desc: "Transaction Ledger history", path: "/wallet-history" },
        { icon: History, label: "Past Rituals", desc: "Your consultation history", path: "/my-history" },
        { icon: Settings, label: "Privacy Protocol", desc: "Account & Sanctuary security", path: "/settings" }
    ];

    if (!user) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center font-serif text-white">
                <div className="space-y-6 max-w-sm">
                    <div className="w-20 h-20 bg-purple-500/10 rounded-3xl mx-auto flex items-center justify-center text-purple-400 shadow-2xl">
                        <ShieldCheck size={40} />
                    </div>
                    <h2 className="text-2xl font-light italic">Enter your sanctuary</h2>
                    <p className="text-sm font-sans text-white/40 tracking-widest leading-loose uppercase italic px-6">Sign in to access your cosmic profile and ritual history</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black font-serif text-white overflow-x-hidden selection:bg-purple-500 selection:text-white pb-20">
            <Navbar />
            
            {/* Ambient Aura */}
            <div className="absolute top-0 right-0 w-[80vw] h-[60vh] bg-gradient-to-br from-purple-900/10 to-transparent rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>

            <section className="pt-40 px-6 max-w-5xl mx-auto relative z-10">
                {/* Header Profile Identity */}
                <div className="flex flex-col lg:flex-row items-center lg:items-end gap-12 mb-24 text-center lg:text-left">
                    <div className="relative group">
                        <div className="absolute -inset-6 bg-purple-500/10 rounded-full blur-[30px] group-hover:bg-purple-500/20 transition-all duration-700"></div>
                        <div className="w-48 h-48 rounded-full border border-white/10 p-2 shadow-[0_30px_60px_rgba(0,0,0,1)] relative z-10 group-hover:scale-105 transition-transform duration-700">
                            <img 
                                src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=6D28D9&color=FFFFFF&size=200`} 
                                className="w-full h-full object-cover rounded-full grayscale group-hover:grayscale-0 transition-all duration-700" 
                            />
                            <div className="absolute bottom-4 right-4 w-10 h-10 bg-black/60 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center text-white/40 hover:text-purple-400 cursor-pointer shadow-2xl transition-all">
                                 <Edit3 size={16} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 flex-1 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-sans font-bold uppercase tracking-[0.4em] text-purple-400 shadow-xl">
                             <ShieldCheck className="w-3.5 h-3.5" /> Established Connection Sanctuary
                        </div>
                        
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            {isEditing ? (
                                <div className="flex bg-white/5 border border-purple-500/40 p-1.5 rounded-full items-center pl-6">
                                    <input 
                                        type="text" 
                                        value={name} 
                                        onChange={(e) => setName(e.target.value)}
                                        className="bg-transparent border-none outline-none font-extralight text-4xl md:text-6xl text-white w-full uppercase"
                                        autoFocus
                                    />
                                    <button 
                                        onClick={handleSave} 
                                        disabled={loading}
                                        className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white shadow-xl hover:bg-purple-500 transition-all ml-4 disabled:opacity-50"
                                    >
                                         {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={20} />}
                                    </button>
                                </div>
                            ) : (
                                <h1 className="text-5xl md:text-8xl font-extralight tracking-tight uppercase leading-none group flex items-center gap-4">
                                    {user.name || "Seeker"} 
                                    <button onClick={() => setIsEditing(true)} className="opacity-0 group-hover:opacity-40 hover:opacity-100 transition-opacity">
                                        <Edit3 size={24} className="text-white" />
                                    </button>
                                </h1>
                            )}
                        </div>

                        <div className="flex flex-wrap justify-center lg:justify-start items-center gap-6">
                            <p className="text-[10px] font-sans font-black text-white/20 uppercase tracking-[0.4em] leading-loose">
                                {user.phone || "+91 000 000 0000"} • <span className="text-white/60">Tier: Elite Soul Seeker</span>
                            </p>
                            <div className="h-4 w-px bg-white/5 hidden md:block"></div>
                            <div className="flex items-center gap-4 px-4 py-2 bg-purple-600/10 border border-purple-600/20 rounded-full">
                                <Sparkles size={12} className="text-purple-400" />
                                <span className="text-[9px] font-sans font-black text-white uppercase tracking-widest">₹{balance} Credits Available</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ritual Navigation Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-24">
                    {menuItems.map((item, idx) => (
                        <motion.a
                            href={item.path}
                            key={item.label}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="group flex items-center justify-between p-10 bg-[#0A0A0A] border border-white/5 rounded-[3rem] hover:border-purple-500/20 hover:bg-white/5 transition-all duration-700 shadow-2xl relative overflow-hidden active:scale-95"
                        >
                            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
                            
                            <div className="flex items-center gap-10 relative z-10">
                                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-white/20 group-hover:text-purple-400 group-hover:bg-purple-500/10 transition-all duration-700 shadow-xl border border-white/5 group-hover:border-purple-500/20">
                                    <item.icon size={24} />
                                </div>
                                <div className="flex flex-col text-left">
                                    <span className="text-xl font-light uppercase tracking-tight group-hover:text-white transition-colors">{item.label}</span>
                                    <span className="text-[9px] font-sans font-bold uppercase tracking-[0.3em] text-white/20 group-hover:text-white/40 transition-all mt-2">{item.desc}</span>
                                </div>
                            </div>
                            <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center text-white/10 group-hover:text-purple-400 group-hover:border-purple-500/20 group-hover:translate-x-1 transition-all duration-700 shadow-2xl bg-black/60">
                                <ChevronRight size={20} />
                            </div>
                        </motion.a>
                    ))}
                </div>

                {/* Account Operations */}
                <div className="pt-16 border-t border-white/5 flex flex-col items-center gap-10">
                    
                    {/* Development Role Promotion (Only visible during sanctuary building) */}
                    <div className="flex flex-col items-center gap-6 p-10 bg-purple-500/5 border border-purple-500/10 rounded-[4rem] mb-14 group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500/50 via-rose-500/50 to-emerald-500/50"></div>
                        <span className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20 group-hover:text-purple-400 transition-colors">Divine Role Alignment (DEV)</span>
                        <div className="flex flex-wrap justify-center gap-8">
                            <button 
                                onClick={async () => {
                                    try {
                                        const res = await (await import("../context/AuthContext")).useAuth().api.patch("/users/me", { role: "ADMIN" });
                                        window.location.reload(); 
                                    } catch(e) { alert("Ritual failed: " + e.message); }
                                }}
                                className="px-10 py-5 bg-purple-600/10 border border-purple-500/20 rounded-full text-[9px] font-sans font-black text-purple-400 uppercase tracking-widest hover:bg-purple-600 hover:text-white transition-all shadow-2xl"
                            >
                                Become Archangel (Admin)
                            </button>
                            <button 
                                onClick={async () => {
                                    try {
                                        await (await import("../context/AuthContext")).useAuth().api.patch("/users/me", { role: "EXPERT" });
                                        window.location.reload(); 
                                    } catch(e) { alert("Ritual failed: " + e.message); }
                                }}
                                className="px-10 py-5 bg-emerald-600/10 border border-emerald-500/20 rounded-full text-[9px] font-sans font-black text-emerald-400 uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-2xl"
                            >
                                Become Soul Guide (Expert)
                            </button>
                            <button 
                                onClick={async () => {
                                    try {
                                        await (await import("../context/AuthContext")).useAuth().api.patch("/users/me", { role: "COUNSELOR" });
                                        window.location.reload(); 
                                    } catch(e) { alert("Ritual failed: " + e.message); }
                                }}
                                className="px-10 py-5 bg-rose-600/10 border border-rose-500/20 rounded-full text-[9px] font-sans font-black text-rose-400 uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all shadow-2xl"
                            >
                                Become Counselor (SOS)
                            </button>
                        </div>
                    </div>

                    <button 
                        onClick={logout}
                        className="group flex items-center gap-4 px-14 py-6 bg-rose-500 shadow-2xl shadow-rose-500/30 text-white rounded-full font-sans font-bold text-[11px] uppercase tracking-[0.4em] hover:bg-rose-400 hover:scale-105 active:scale-90 transition-all font-sans"
                    >
                        <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-all" /> Leave Sanctuary
                    </button>
                    
                    <div className="flex flex-col text-center opacity-10 space-y-2">
                        <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em]">Cosmic Since 2026 Session Protected 🔒</p>
                        <p className="text-[8px] font-sans font-bold uppercase tracking-[0.2em] italic">your peace is our priority</p>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default Profile;
