import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Home from "./components/Home";
import StarsAndFuture from "./pages/StarsAndFuture";
import DilKiBaat from "./pages/DilKiBaat";
import MyHistory from "./pages/MyHistory";
import ChatPanel from "./pages/ChatPanel";
import Experts from "./pages/Experts";
import Profile from "./pages/Profile";
import Wallet from "./pages/Wallet";
import WalletHistory from "./pages/WalletHistory";
import AdminOverview from "./pages/admin/Overview";
import AdminVerifications from "./pages/admin/Verifications";
import AdminSettings from "./pages/admin/Settings";
import AdminUsers from "./pages/admin/Users";
import AdminFinances from "./pages/admin/Finances";
import AdminContent from "./pages/admin/Content";
import ExpertOverview from "./pages/expert/Overview";
import ExpertProfile from "./pages/expert/Profile";
import ExpertSessions from "./pages/expert/Sessions";
import ExpertEarnings from "./pages/expert/Earnings";
import ExpertHistory from "./pages/expert/History";
import ExpertSettings from "./pages/expert/Settings";
import CounselorOverview from "./pages/counselor/Overview";
import CounselorSessions from "./pages/counselor/Sessions";
import CounselorHistory from "./pages/counselor/History";
import CounselorSettings from "./pages/counselor/Settings";
import CounselorManual from "./pages/counselor/Manual";
import BottomNav from "./components/BottomNav";
import WhatsAppButton from "./components/WhatsAppButton";
import LanguageSwitcher from "./components/LanguageSwitcher";
import SignupPopup from "./components/SignupPopup";
import ProfileUpdateModal from "./components/ProfileUpdateModal";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";

/**
 * Protected Route Sanctuary - Ensures roles match the cosmic portal
 */
const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    // Log the ritual progress for the high-level personnel
    console.log(`🌌 [AUTH_GATE] Path: ${location.pathname} | User: ${user?.phone} | Role: ${user?.role} | Required: ${role} | Loading: ${loading}`);

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center font-serif text-white">
            <div className="flex flex-col items-center gap-8">
                <div className="w-16 h-16 bg-purple-500/10 rounded-full animate-ping"></div>
                <p className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/20">Aligning Cosmic Access...</p>
            </div>
        </div>
    );

    if (!user) {
        console.warn("⚠️ [AUTH_GATE] No user found. Redirecting to home sanctuary.");
        return <Navigate to="/" state={{ from: location }} replace />;
    }
    
    // Check for role mismatch (Admins are archangels - they can enter any realm)
    if (role && user.role !== role && user.role !== 'ADMIN') {
        console.error(`❌ [AUTH_GATE] Access Denied. Required: ${role}, Found: ${user.role}`);
        return <Navigate to="/" replace />;
    }

    return children;
};

const ScrollToTop = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
};

const AppContent = () => {
    const { isLoginModalOpen, setIsLoginModalOpen } = useAuth();
    const location = useLocation();
    const isChatRoute = location.pathname.startsWith('/chat/');

    return (
        <div className={`font-sans antialiased text-white bg-black min-h-screen relative overflow-x-hidden selection:bg-purple-500 selection:text-white ${isChatRoute ? 'pb-0' : 'pb-20 md:pb-0'}`}>
            <Routes>
                {/* Public Sanctuary Pages */}
                <Route path="/" element={<Home />} />
                <Route path="/stars-and-future" element={<StarsAndFuture />} />
                <Route path="/experts" element={<Experts />} />
                <Route path="/dil-ki-baat" element={<DilKiBaat />} />
                         {/* User Protected Rituals */}
                <Route path="/my-history" element={<ProtectedRoute><MyHistory /></ProtectedRoute>} />
                <Route path="/chat" element={<ProtectedRoute><ChatPanel /></ProtectedRoute>} />
                <Route path="/chat/:sessionId" element={<ProtectedRoute><ChatPanel /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
                <Route path="/wallet-history" element={<ProtectedRoute><WalletHistory /></ProtectedRoute>} />
                
                {/* Admin Pillar Portals */}
                <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminOverview /></ProtectedRoute>} />
                <Route path="/admin/experts" element={<ProtectedRoute role="ADMIN"><AdminVerifications /></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute role="ADMIN"><AdminUsers /></ProtectedRoute>} />
                <Route path="/admin/chat" element={<ProtectedRoute role="ADMIN"><ChatPanel /></ProtectedRoute>} />
                <Route path="/admin/chat/:sessionId" element={<ProtectedRoute role="ADMIN"><ChatPanel /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute role="ADMIN"><AdminSettings /></ProtectedRoute>} />
                <Route path="/admin/finances" element={<ProtectedRoute role="ADMIN"><AdminFinances /></ProtectedRoute>} />
                <Route path="/admin/content" element={<ProtectedRoute role="ADMIN"><AdminContent /></ProtectedRoute>} />
                
                 {/* Expert Guidance Realm */}
                <Route path="/expert-panel" element={<ProtectedRoute role="EXPERT"><ExpertOverview /></ProtectedRoute>} />
                <Route path="/expert-panel/chat" element={<ProtectedRoute role="EXPERT"><ChatPanel /></ProtectedRoute>} />
                <Route path="/expert-panel/chat/:sessionId" element={<ProtectedRoute role="EXPERT"><ChatPanel /></ProtectedRoute>} />
                <Route path="/expert-panel/earnings" element={<ProtectedRoute role="EXPERT"><ExpertEarnings /></ProtectedRoute>} />
                <Route path="/expert-panel/profile" element={<ProtectedRoute role="EXPERT"><ExpertProfile /></ProtectedRoute>} />
                <Route path="/expert-panel/history" element={<ProtectedRoute role="EXPERT"><ExpertHistory /></ProtectedRoute>} />
                <Route path="/expert-panel/settings" element={<ProtectedRoute role="EXPERT"><ExpertSettings /></ProtectedRoute>} />
                
                 {/* Counselor Sanctuary Portal */}
                <Route path="/counselor-panel" element={<ProtectedRoute role="COUNSELOR"><CounselorOverview /></ProtectedRoute>} />
                <Route path="/counselor-panel/chat" element={<ProtectedRoute role="COUNSELOR"><ChatPanel /></ProtectedRoute>} />
                <Route path="/counselor-panel/chat/:sessionId" element={<ProtectedRoute role="COUNSELOR"><ChatPanel /></ProtectedRoute>} />
                <Route path="/counselor-panel/history" element={<ProtectedRoute role="COUNSELOR"><CounselorHistory /></ProtectedRoute>} />
                <Route path="/counselor-panel/settings" element={<ProtectedRoute role="COUNSELOR"><CounselorSettings /></ProtectedRoute>} />
                <Route path="/counselor-panel/manual" element={<ProtectedRoute role="COUNSELOR"><CounselorManual /></ProtectedRoute>} />

                {/* Redirect Fallbacks */}
                <Route path="/rituals" element={<Navigate to="/profile" />} />
                <Route path="/settings" element={<Navigate to="/profile" />} />
            </Routes>
            
            <SignupPopup isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
            <ProfileUpdateModal />
            <BottomNav />
            {/* <WhatsAppButton /> */}
            <LanguageSwitcher />
        </div>
    );
};

import { Provider } from 'react-redux';
import { store } from './store';

const App = () => {
    return (
        <Provider store={store}>
            <AuthProvider>
                <LanguageProvider>
                    <BrowserRouter>
                        <ToastProvider>
                            <ScrollToTop />
                            <AppContent />
                        </ToastProvider>
                    </BrowserRouter>
                </LanguageProvider>
            </AuthProvider>
        </Provider>
    );
};

export default App;
