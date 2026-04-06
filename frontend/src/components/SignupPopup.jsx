import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, ShieldCheck, HeartPulse, Sparkles, Loader2, PartyPopper, ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

/**
 * Humanized Signup Popup - With Role-Based Redirection
 */
const SignupPopup = ({ isOpen, onClose }) => {
    const { login, verifyOtp } = useAuth();
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [role, setRole] = useState("USER"); // Tracks the authenticated user's role

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            await login(phone);
            setStep(2);
        } catch (err) {
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const data = await verifyOtp(phone, otp);
            const userRole = data.user.role;
            setRole(userRole);
            setStep(3);
            
            // Celebration & Role-Based Redirection Ritual
            setTimeout(() => {
                onClose();
                if (userRole === "ADMIN") {
                    navigate("/admin");
                } else if (userRole === "EXPERT" || userRole === "COUNSELOR") {
                    navigate("/expert-panel");
                } else {
                    // navigate("/profile"); // Keep them on home or send to rituals
                }
                
                // Reset for next time
                setTimeout(() => {
                    setStep(1);
                    setPhone("");
                    setOtp("");
                }, 500);
            }, 2000);
        } catch (err) {
            setError(err.message || "The code doesn't seem to match.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="w-full max-w-lg bg-[#0A0A0A] border border-white/10 rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,1)] relative"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
                        
                        {step !== 3 && (
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-all z-20"
                            >
                                <X size={20} />
                            </button>
                        )}

                        <div className="p-10 md:p-14 relative z-10 flex flex-col items-center text-center">
                            <motion.div 
                                key={step}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="w-20 h-20 rounded-3xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-8 shadow-2xl"
                            >
                                {loading ? (
                                    <Loader2 size={32} className="animate-spin" />
                                ) : (
                                    step === 1 ? <HeartPulse size={32} /> : 
                                    step === 2 ? <ShieldCheck size={32} /> : 
                                    <PartyPopper size={32} className="text-emerald-400" />
                                )}
                            </motion.div>

                            <div className="space-y-3 mb-10">
                                {step === 3 ? (
                                    <>
                                        <h2 className="text-3xl md:text-5xl font-serif italic text-white tracking-tight">
                                            Welcome <span className="not-italic font-bold text-emerald-400">{role === 'ADMIN' ? 'Archangel' : role === 'EXPERT' ? 'Soul Guide' : 'Home'}</span>
                                        </h2>
                                        <p className="text-sm font-sans font-light text-white/40 tracking-wide">
                                            {role === 'ADMIN' ? 'Entering the Control Pillar Sanctuary...' : role === 'EXPERT' ? 'Entering the Professional Realm...' : 'Your cosmic journey begins now.'}
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <h2 className="text-3xl md:text-5xl font-serif italic text-white tracking-tight">
                                            {step === 1 ? "Welcome " : "Verify your "}
                                            <span className="not-italic font-bold text-purple-400">{step === 1 ? "Back" : "Account"}</span>
                                        </h2>
                                        <p className="text-sm font-sans font-light text-white/40 tracking-wide">
                                            {step === 1 ? "We're here to help you find peace." : "We've sent a small code to your phone."}
                                        </p>
                                    </>
                                )}
                            </div>

                            {step !== 3 && (
                                <form onSubmit={step === 1 ? handleRequestOtp : handleVerifyOtp} className="w-full space-y-6">
                                    {step === 1 ? (
                                        <div className="space-y-6">
                                            <div className="flex bg-white/5 border border-white/10 p-5 rounded-2xl items-center gap-4 transition-all focus-within:border-purple-500/40 focus-within:bg-white/10">
                                                <span className="text-white/30 font-sans font-bold text-sm">+91</span>
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    className="flex-1 bg-transparent text-white font-sans font-bold outline-none placeholder:text-white/10 text-lg"
                                                    placeholder="Your Phone Number"
                                                    required
                                                    autoFocus
                                                />
                                            </div>
                                            {error && <p className="text-rose-500 text-[10px] font-medium py-2 uppercase tracking-widest">{error}</p>}
                                            <button
                                                type="submit"
                                                disabled={loading || phone.length < 10}
                                                className="w-full py-5 bg-purple-600 hover:bg-purple-500 rounded-2xl text-white font-sans font-bold text-sm shadow-[0_20px_40px_rgba(147,51,234,0.3)] hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                                            >
                                                {loading ? "Aligning Stars..." : "Continue Ritual"} <ChevronRight size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            <div className="flex bg-white/5 border border-white/10 p-5 rounded-2xl items-center justify-center transition-all focus-within:border-purple-500/40">
                                                <input
                                                    type="text"
                                                    maxLength={6}
                                                    value={otp}
                                                    onChange={(e) => setOtp(e.target.value)}
                                                    className="w-full bg-transparent text-white text-4xl font-sans font-bold outline-none tracking-[1rem] text-center placeholder:text-white/10"
                                                    placeholder="000000"
                                                    required
                                                    autoFocus
                                                />
                                            </div>
                                            {error && <p className="text-rose-500 text-[10px] font-medium py-2 uppercase tracking-widest">{error}</p>}
                                            <button
                                                type="submit"
                                                disabled={loading || otp.length < 6}
                                                className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 rounded-2xl text-white font-sans font-bold text-sm shadow-[0_20px_40px_rgba(5,150,105,0.3)] duration-300 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                                            >
                                                {loading ? "Checking Essence..." : "Verify & Enter Sanctuary"}
                                            </button>
                                            <button 
                                                onClick={() => setStep(1)} 
                                                type="button" 
                                                className="text-[9px] font-sans font-black text-white/20 hover:text-white uppercase tracking-widest transition-colors"
                                            >
                                                Didn't get the code? Restart Ritual
                                            </button>
                                        </div>
                                    )}
                                </form>
                            )}

                            {step === 3 ? (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="py-10"
                                >
                                    <p className="text-emerald-400 font-sans font-bold text-xs uppercase tracking-[0.2em] animate-pulse">
                                        Redirecting to your {role === 'ADMIN' ? 'Control Pillar' : role === 'EXPERT' ? 'Professional Realm' : 'Sanctuary'}...
                                    </p>
                                </motion.div>
                            ) : (
                                <p className="mt-12 text-[10px] font-sans font-light text-white/20 leading-relaxed uppercase tracking-[0.2em]">
                                    By continuing, you agree to our <br />
                                    <span className="underline decoration-purple-500/40 cursor-help">Sacred Terms & Privacy Sanctuary</span>
                                </p>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SignupPopup;
