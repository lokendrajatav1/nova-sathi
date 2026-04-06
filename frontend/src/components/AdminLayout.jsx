import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, ShieldCheck, CreditCard, Sparkles, Settings, LogOut, HeartPulse, MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * Premium Admin Sanctuary Layout - Sidebar & Mystic Header
 */
const AdminLayout = ({ children }) => {
    const location = useLocation();
    const { user, logout } = useAuth();

    const menuItems = [
        { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
        { label: "Expert Approval", icon: ShieldCheck, path: "/admin/experts" },
        { label: "Users", icon: Users, path: "/admin/users" },
        { label: "Sessions", icon: MessageCircle, path: "/admin/chat" },
        { icon: CreditCard, label: "Finances", path: "/admin/finances" },
        { icon: Sparkles, label: "Content", path: "/admin/content" },
        { icon: Settings, label: "Settings", path: "/admin/settings" }
    ];

    return (
        <div className="flex h-screen bg-black font-serif text-white selection:bg-purple-500/30">
            {/* Sidebar Sanctuary (Hidden on Mobile, handled by BottomNav) */}
            <aside className="hidden lg:flex w-60 border-r border-white/5 bg-[#050505] flex-col p-3 transition-all duration-700 relative z-20 overflow-y-auto text-left">
                <div className="absolute top-0 left-0 w-full h-[30vh] bg-purple-900/5 blur-[100px] pointer-events-none"></div>

                <div className="mb-4 px-1 text-left">
                    <Link to="/admin" className="flex items-center gap-3 group text-left">
                        <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20 group-hover:bg-purple-500/20 transition-all duration-700 shrink-0 text-left">
                             <ShieldCheck className="text-purple-400" size={20} />
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-lg tracking-widest uppercase italic font-light uppercase">Nova <span className="font-bold not-italic text-purple-400">Admin</span></span>
                            <span className="text-[7px] font-sans font-black uppercase tracking-[0.4em] text-white/20 uppercase">Control Center</span>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 space-y-1">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link 
                                key={item.path} 
                                to={item.path} 
                                className={`flex items-center justify-between p-2 rounded-xl transition-all duration-500 group text-left ${isActive ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/10' : 'text-white/30 hover:bg-white/5 hover:text-white'}`}
                            >
                                <div className="flex items-center gap-2.5 text-left">
                                    <item.icon size={16} className={isActive ? 'text-white' : 'text-purple-400 opacity-40 group-hover:opacity-100'} />
                                    <span className="text-[9px] font-sans font-black uppercase tracking-[0.2em] uppercase">{item.label}</span>
                                </div>
                                {isActive && (
                                    <div className="w-1 h-1 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]"></div>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-4 border-t border-white/5 text-left">
                    <button 
                        onClick={logout}
                        className="w-full flex items-center gap-3 p-2 text-rose-500/50 hover:text-rose-500 hover:bg-rose-500/5 rounded-xl transition-all duration-500 font-sans font-bold text-[9px] uppercase tracking-widest group uppercase italic"
                    >
                        <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" /> Sign Out
                    </button>
                    <div className="mt-3 px-2 flex items-center justify-between opacity-10 text-left">
                         <span className="text-[7px] font-sans font-bold uppercase tracking-widest uppercase">v2.0.4 Sanctuary</span>
                         <Sparkles size={10} />
                    </div>
                </div>
            </aside>

            {/* Content Portal */}
            <main className="flex-1 h-screen overflow-y-auto relative bg-[#0A0A0A] selection:bg-purple-950">
                <div className="absolute top-0 right-0 w-[60vw] h-[40vh] bg-purple-900/5 rounded-full blur-[140px] pointer-events-none -translate-y-1/2"></div>
                
                {/* Header Context */}
                <header className="px-4 md:px-6 py-2.5 border-b border-white/5 sticky top-0 bg-[#0A0E17]/80 backdrop-blur-3xl z-40 flex items-center justify-between text-left">
                    <div className="space-y-0.5 text-left">
                        <h2 className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-white/30 uppercase">System Status</h2>
                        <h1 className="text-lg font-light uppercase tracking-tight italic uppercase">Welcome, <span className="font-bold not-italic text-purple-400">Admin</span> ✨</h1>
                    </div>
                    <div className="flex items-center gap-3 text-left">
                        <div className="flex flex-col text-right">
                             <span className="text-[7px] font-sans font-bold text-emerald-400 uppercase tracking-widest animate-pulse uppercase">System Active</span>
                             <span className="text-[9px] font-sans font-black text-white/30 uppercase tracking-[0.2em] mt-0.5 uppercase">24 Active Sessions</span>
                        </div>
                        <div className="w-8 h-8 rounded-full border border-white/10 p-0.5 flex items-center justify-center bg-white/5 group relative cursor-help shrink-0">
                             <img src={`https://ui-avatars.com/api/?name=Admin&background=6D28D9&color=FFFFFF`} className="w-full h-full rounded-full grayscale group-hover:grayscale-0 transition-all duration-700 font-sans" />
                             <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0A0E17]"></div>
                        </div>
                    </div>
                </header>

                <div className="p-3 md:p-4 max-w-7xl mx-auto pb-10 text-left">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
