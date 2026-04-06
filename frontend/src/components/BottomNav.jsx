import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
    Home, MessageCircle, Wallet, User, Sparkles, HeartPulse, 
    History, Settings, ShieldCheck, TrendingUp, LayoutDashboard, 
    MoreHorizontal, X, CreditCard, Bell, Package, BookOpen, Users, LogOut
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * High-Fidelity Role-Based Bottom Navigation with 'Sacred Drawer'
 */
const BottomNav = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    // Auto-withdraw navigation during active chat rituals
    if (location.pathname.startsWith('/chat/')) return null;

    // Primary 4 items + "More" item
    let primaryItems = [];
    let secondaryItems = [];

    if (user?.role === 'ADMIN') {
        primaryItems = [
            { label: "Admin", icon: ShieldCheck, path: "/admin" },
            { label: "Approvals", icon: Sparkles, path: "/admin/experts" },
            { label: "Users", icon: User, path: "/admin/users" },
            { label: "Finances", icon: TrendingUp, path: "/admin/finances" },
        ];
        secondaryItems = [
            { label: "History", icon: MessageCircle, path: "/admin/sessions" },
            { label: "Settings", icon: Settings, path: "/admin/settings" },
            { label: "Content", icon: BookOpen, path: "/admin/content" },
            { label: "Packages", icon: Package, path: "/admin/packages" },
            { label: "Announcements", icon: Bell, path: "/admin/notifications" },
        ];
    } else if (user?.role === 'EXPERT') {
        primaryItems = [
            { label: "Overview", icon: LayoutDashboard, path: "/expert-panel" },
            { label: "Sessions", icon: MessageCircle, path: "/expert-panel/rituals" },
            { label: "Earnings", icon: Wallet, path: "/expert-panel/earnings" },
            { label: "History", icon: History, path: "/expert-panel/history" },
        ];
        secondaryItems = [
            { label: "Profile", icon: User, path: "/expert-panel/profile" },
            { label: "Settings", icon: Settings, path: "/expert-panel/settings" },
        ];
    } else if (user?.role === 'COUNSELOR') {
        primaryItems = [
            { label: "Panel", icon: HeartPulse, path: "/counselor-panel" },
            { label: "Sessions", icon: MessageCircle, path: "/counselor-panel/sessions" },
            { label: "History", icon: History, path: "/counselor-panel/history" },
            { label: "Settings", icon: Settings, path: "/counselor-panel/settings" },
        ];
        secondaryItems = [
            { label: "Manual", icon: BookOpen, path: "/counselor-panel/manual" },
            { label: "Profile", icon: User, path: "/profile" },
        ];
    } else {
        // SEEKER
        primaryItems = [
            { label: "Home", icon: Home, path: "/" },
            { label: "History", icon: MessageCircle, path: "/my-history" },
            { label: "Wallet", icon: Wallet, path: "/wallet" },
            { label: "Profile", icon: User, path: "/profile" },
        ];
        secondaryItems = [
            { label: "Experts", icon: Sparkles, path: "/experts" },
            { label: "Safe Talk", icon: HeartPulse, path: "/dil-ki-baat" },
            { label: "Discovery", icon: BookOpen, path: "/blogs" },
        ];
    }

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    const handleNavigate = (path) => {
        navigate(path);
        setIsMenuOpen(false);
    };

    // Color Signature
    const activeColor = user?.role === 'EXPERT' ? 'text-emerald-400' : 
                      user?.role === 'COUNSELOR' ? 'text-rose-400' :
                      user?.role === 'ADMIN' ? 'text-purple-400' : 'text-purple-400';

    const glowColor = user?.role === 'EXPERT' ? 'rgba(16,185,129,0.8)' : 
                     user?.role === 'COUNSELOR' ? 'rgba(244,63,94,0.8)' :
                     'rgba(168,85,247,0.8)';

    return (
        <>
            {/* Sacred More Drawer */}
            {isMenuOpen && (
                <div className="md:hidden fixed inset-0 z-[60] bg-black/80 backdrop-blur-2xl transition-all duration-700 p-8 flex flex-col justify-end">
                    <button 
                        onClick={toggleMenu}
                        className="absolute top-10 right-10 p-4 bg-white/5 border border-white/10 rounded-full text-white/40 hover:text-white"
                    >
                        <X size={24} />
                    </button>
                    
                    <div className="space-y-6 pb-20 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-2 gap-4">
                            {[...primaryItems, ...secondaryItems].map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <button 
                                        key={item.path}
                                        onClick={() => handleNavigate(item.path)}
                                        className={`flex items-center gap-6 p-6 rounded-[2rem] border transition-all duration-500 ${isActive ? 'bg-white/10 border-white/20 text-white' : 'bg-white/5 border-white/5 text-white/30'}`}
                                    >
                                        <item.icon size={20} className={isActive ? activeColor : ''} />
                                        <span className="text-[10px] font-sans font-black uppercase tracking-widest">{item.label}</span>
                                    </button>
                                );
                            })}
                            <button 
                                onClick={() => { logout(); setIsMenuOpen(false); }}
                                className="col-span-2 flex items-center justify-center gap-6 p-6 rounded-[2rem] border border-rose-500/10 bg-rose-500/5 text-rose-500/50"
                            >
                                <LogOut size={20} />
                                <span className="text-[10px] font-sans font-black uppercase tracking-widest">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Bottom Ritual Nav */}
            <div className="md:hidden fixed bottom-6 left-4 right-4 z-50 flex justify-between items-center bg-black/40 backdrop-blur-3xl border border-white/5 shadow-[0_40px_80px_rgba(0,0,0,0.8)] rounded-full px-6 py-5">
                {primaryItems.map((item) => {
                    const isActive = location.pathname === item.path && !isMenuOpen;
                    return (
                        <button 
                            key={item.path}
                            onClick={() => handleNavigate(item.path)}
                            className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-700 active:scale-75 ${isActive ? activeColor : 'text-white/20 hover:text-white/40'} flex-1`}
                        >
                            <item.icon 
                                size={20} 
                                className={`${isActive ? `drop-shadow-[0_0_12px_${glowColor}] scale-110` : ''} transition-all duration-500`}
                            />
                            <span className={`text-[7px] font-sans font-black uppercase tracking-[0.1em] transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-30'}`}>
                                    {item.label}
                            </span>
                        </button>
                    );
                })}
                
                {/* Global "More" Ritual */}
                <button 
                    onClick={toggleMenu}
                    className={`flex flex-col items-center justify-center gap-1.5 transition-all duration-700 active:scale-75 ${isMenuOpen ? activeColor : 'text-white/20 hover:text-white/40'} flex-1`}
                >
                    <MoreHorizontal 
                        size={20} 
                        className={`${isMenuOpen ? `drop-shadow-[0_0_12px_${glowColor}] scale-110` : ''} transition-all duration-500`}
                    />
                    <span className={`text-[7px] font-sans font-black uppercase tracking-[0.1em] transition-all duration-500 ${isMenuOpen ? 'opacity-100' : 'opacity-30'}`}>
                            More
                    </span>
                </button>
            </div>
        </>
    );
};

export default BottomNav;
