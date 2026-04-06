import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, MessageCircle, HeartPulse, History, Settings, LogOut, Radio, Sparkles, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * Premium Counselor Sanctuary Layout - Compassionate SOS & Dil Ki Baat Portal
 */
const CounselorLayout = ({ children, noPadding = false }) => {
    const location = useLocation();
    const { user, logout } = useAuth();

    const menuItems = [
        { label: "Dashboard", icon: HeartPulse, path: "/counselor-panel" },
        { label: "Active Chats", icon: MessageCircle, path: "/counselor-panel/chat" },
        { label: "History", icon: History, path: "/counselor-panel/history" },
        { label: "Sanctuary Manual", icon: ShieldCheck, path: "/counselor-panel/manual" },
        { label: "Settings", icon: Settings, path: "/counselor-panel/settings" }
    ];

    return (
        <div className="flex h-screen bg-black font-serif text-white selection:bg-rose-500/20">
            {/* Counselor Workspace Sidebar (Hidden on Mobile, handled by BottomNav) */}
            <aside className="hidden lg:flex w-80 border-r border-white/5 bg-[#050505] flex-col p-8 relative z-20 overflow-y-auto">
                <div className="absolute top-0 left-0 w-full h-[30vh] bg-rose-900/5 blur-[100px] pointer-events-none opacity-50"></div>

                <div className="mb-14 px-4">
                    <Link to="/counselor-panel" className="flex items-center gap-4 group">
                        <div className="p-2.5 bg-rose-500/10 rounded-2xl border border-rose-500/20 group-hover:bg-rose-500/20 transition-all duration-700">
                             <HeartPulse className="text-rose-400" size={28} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl tracking-widest uppercase italic font-light">Nova <span className="font-bold not-italic text-rose-400">Counsel</span></span>
                            <span className="text-[8px] font-sans font-black uppercase tracking-[0.4em] text-white/20">Counselor Management</span>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link 
                                key={item.path} 
                                to={item.path} 
                                className={`flex items-center justify-between p-5 rounded-[2rem] transition-all duration-500 group ${isActive ? 'bg-rose-600 text-white shadow-xl shadow-rose-600/10' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
                            >
                                <div className="flex items-center gap-6">
                                    <item.icon size={20} className={isActive ? 'text-white' : 'text-rose-400 opacity-40 group-hover:opacity-100'} />
                                    <span className="text-[10px] font-sans font-black uppercase tracking-[0.2em]">{item.label}</span>
                                </div>
                                {isActive && (
                                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-10 border-t border-white/5">
                    <button 
                        onClick={logout}
                        className="w-full flex items-center gap-6 p-5 text-rose-500/50 hover:text-rose-500 hover:bg-rose-500/5 rounded-[2rem] transition-all duration-500 font-sans font-bold text-[10px] uppercase tracking-widest group"
                    >
                        <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" /> Logout
                    </button>
                </div>
            </aside>

            {/* Content Realm */}
            <main className="flex-1 h-screen overflow-y-auto relative bg-[#0A0A0A] selection:bg-rose-950">
                <div className="absolute top-0 right-0 w-[60vw] h-[40vh] bg-rose-900/5 rounded-full blur-[140px] pointer-events-none -translate-y-1/2"></div>
                
                {/* Header Context */}
                <header className="px-6 md:px-12 py-6 md:py-8 border-b border-white/5 sticky top-0 bg-[#0A0E17]/80 backdrop-blur-3xl z-40 flex items-center justify-between">
                    <div className="space-y-1">
                        <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/30">Counselor Management</h2>
                        <h1 className="text-2xl font-light uppercase tracking-tight italic">Welcome, <span className="font-bold not-italic text-rose-400">{user?.name}</span> 🙏</h1>
                    </div>
                    <div className="flex items-center gap-10">
                        <div className="w-12 h-12 rounded-full border border-white/10 p-1 flex items-center justify-center bg-white/5 group relative cursor-help">
                             <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=F43F5E&color=FFFFFF`} className="w-full h-full rounded-full grayscale group-hover:grayscale-0 transition-all duration-700" />
                             <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#0A0E17]"></div>
                        </div>
                    </div>
                </header>

                <div className="p-6 md:p-12 max-w-7xl mx-auto pb-40 text-left">
                    {children}
                </div>
                
                <p className="text-center mt-20 text-[10px] font-sans font-black uppercase tracking-[0.8em] text-white/5 pb-20 italic">Mending hearts with empathy and care • NovaSathi Sanctuary Counselor Realm</p>
            </main>
        </div>
    );
};

export default CounselorLayout;
