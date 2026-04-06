import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, LogIn, Sparkles, Menu, ShieldCheck, Wallet, History, HeartPulse } from "lucide-react";

/**
 * Full-Featured Desktop & Mobile Navbar - Mystic Purple Design
 */
const Navbar = () => {
    const navigate = useNavigate();
    const { user, setIsLoginModalOpen } = useAuth();

    const navLinks = [
        { label: "Home", path: "/" },
        { label: "Experts", path: "/experts" },
        { label: "Cosmic Future", path: "/stars-and-future" },
        { label: "Safe Talk", path: "/dil-ki-baat" },
        { label: "History", path: "/my-history", auth: true },
        { label: "Wallet", path: "/wallet", auth: true }
    ];

    return (
        <div className="fixed top-0 left-0 w-full z-[100] flex justify-center px-4 pt-6 pointer-events-none">
            <nav className="w-full max-w-7xl bg-black/60 backdrop-blur-2xl border border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-full px-8 py-4 flex justify-between items-center text-white pointer-events-auto relative overflow-hidden group">
                {/* Visual Glow */}
                <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent"></div>

                {/* Brand Identity */}
                <Link to="/" className="flex items-center gap-3 transition-transform hover:scale-105 active:scale-95 group/logo">
                    <div className="relative">
                        <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-[10px] opacity-0 group-hover/logo:opacity-100 transition-opacity"></div>
                        <img 
                            src="/logo.jpeg" 
                            alt="NovaSathi" 
                            className="w-10 h-10 rounded-full object-cover border border-white/10 shadow-2xl relative z-10" 
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-serif italic tracking-widest text-white group-hover/logo:text-purple-400 transition-colors leading-none uppercase">Nova <span className="font-bold not-italic">Sathi</span></span>
                        <span className="text-[8px] font-sans font-bold uppercase tracking-[0.3em] text-white/30 leading-none mt-1">Your Safe Space</span>
                    </div>
                </Link>

                {/* Desktop Menu - Humanized & Complete */}
                <ul className="hidden lg:flex items-center gap-8">
                    {navLinks.map((item) => {
                        // For authenticated-only links, only show if user is logged in
                        if (item.auth && !user) return null;
                        
                        return (
                            <li key={item.path}>
                                <Link 
                                    to={item.path} 
                                    className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-white/40 hover:text-purple-400 transition-all relative group/item"
                                >
                                    {item.label}
                                    <span className="absolute -bottom-1 left-0 w-0 h-px bg-purple-400 transition-all group-hover/item:w-full"></span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {/* Identity Actions */}
                <div className="flex items-center gap-4">
                    {/* Specialized Offer Hook - Visible if not logged in */}
                    {!user && (
                        <button className="hidden sm:flex px-5 py-2.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-sans font-bold uppercase tracking-widest hover:bg-purple-500 hover:text-white transition-all shadow-lg items-center gap-2 group/offer">
                            <Sparkles className="w-4 h-4 group-hover/offer:rotate-12 transition-transform" /> 
                            Gift for you
                        </button>
                    )}

                    {user ? (
                        <div className="flex items-center gap-3">
                            <Link 
                                to="/wallet" 
                                className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all"
                            >
                                <Wallet size={14} className="text-purple-400" />
                                <span className="text-[10px] font-sans font-bold text-white uppercase tracking-wider">₹{user.wallet?.balance?.toFixed(0) || 0}</span>
                            </Link>

                            {/* Admin Shortcut - Hidden Gate for Archangels */}
                            {user.role === 'ADMIN' && (
                                <Link 
                                    to="/admin" 
                                    className="hidden md:flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full hover:bg-purple-500 hover:text-white text-purple-400 transition-all shadow-lg"
                                    title="Pillar Control"
                                >
                                    <ShieldCheck size={14} />
                                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Control</span>
                                </Link>
                            )}

                            {/* Expert Shortcut - Hidden Gate for Soul Guides */}
                            {user.role === 'EXPERT' && (
                                <Link 
                                    to="/expert-panel" 
                                    className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full hover:bg-emerald-500 hover:text-white text-emerald-400 transition-all shadow-lg"
                                    title="Guide Portal"
                                >
                                    <Sparkles size={14} />
                                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Rituals</span>
                                </Link>
                            )}

                            {/* Counselor Shortcut - Hidden Gate for Sanctuary Menders */}
                            {user.role === 'COUNSELOR' && (
                                <Link 
                                    to="/counselor-panel" 
                                    className="hidden md:flex items-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-full hover:bg-rose-500 hover:text-white text-rose-400 transition-all shadow-lg"
                                    title="Sanctuary Portal"
                                >
                                    <HeartPulse size={14} />
                                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider">Sanctuary</span>
                                </Link>
                            )}

                            <Link 
                                to="/profile" 
                                className="flex items-center gap-3 bg-white/5 border border-white/5 pl-2 pr-5 py-1.5 rounded-full group/user hover:bg-white/10 transition-all active:scale-95"
                            >
                                <div className="w-8 h-8 rounded-full bg-purple-500 overflow-hidden border border-white/10 shadow-lg">
                                    <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.name}&background=6D28D9&color=FFFFFF`} className="w-full h-full object-cover" />
                                </div>
                                <div className="hidden sm:flex flex-col text-left">
                                    <span className="text-[10px] font-sans font-bold text-white/80 transition-colors group-hover/user:text-white uppercase tracking-wider">{user.name?.split(' ')[0] || "Seeker"}</span>
                                    <span className="text-[8px] font-sans font-bold text-emerald-400 uppercase tracking-widest">Online</span>
                                </div>
                            </Link>
                        </div>
                    ) : (
                        <button 
                            onClick={() => setIsLoginModalOpen(true)}
                            className="px-6 py-2.5 rounded-full bg-white text-black text-[10px] font-sans font-bold uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                            <LogIn className="w-4 h-4" /> Sign In
                        </button>
                    )}
                    
                    {/* Mobile Menu Trigger */}
                    <button className="lg:hidden w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 active:scale-90 transition">
                        <Menu className="w-5 h-5" />
                    </button>
                </div>
            </nav>
        </div>
    );
};

export default Navbar;
