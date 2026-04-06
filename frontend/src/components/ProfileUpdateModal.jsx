import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, User, Calendar, MapPin, Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const ProfileUpdateModal = () => {
    const { user, api, setAuthUser } = useAuth();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        name: "",
        dateOfBirth: "",
        address: ""
    });

    useEffect(() => {
        if (user && user.role === 'USER') {
            const isMissingFields = !user.name || !user.dateOfBirth || !user.address;
            // Only show if missing fields AND not already dismissed this session
            const isDismissed = sessionStorage.getItem("profile_update_dismissed");
            if (isMissingFields && !isDismissed) {
                setFormData({
                    name: user.name || "",
                    dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toISOString().split('T')[0] : "",
                    address: user.address || ""
                });
                setIsOpen(true);
            }
        }
    }, [user]);

    const handleClose = () => {
        setIsOpen(false);
        sessionStorage.setItem("profile_update_dismissed", "true");
    };

    const handleNext = () => {
        if (step < 3) setStep(step + 1);
        else handleSubmit();
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const response = await api.patch("/users/me", formData);
            setAuthUser(response.data.data);
            toast("Profile sanctuary updated successfully ✨", "success");
            setStep(4); // Success step
            setTimeout(() => {
                setIsOpen(false);
            }, 2000);
        } catch (error) {
            toast(error.response?.data?.message || "Cosmic alignment failed. Try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        {
            title: "What shall we call you?",
            subtitle: "Your name helps our experts connect with your energy.",
            icon: <User className="w-6 h-6" />,
            field: "name",
            placeholder: "Enter your full name",
            type: "text"
        },
        {
            title: "When were you born?",
            subtitle: "Vital for accurate astrological alignments.",
            icon: <Calendar className="w-6 h-6" />,
            field: "dateOfBirth",
            type: "date"
        },
        {
            title: "Where are you located?",
            subtitle: "Helps us understand your earthly coordinates.",
            icon: <MapPin className="w-6 h-6" />,
            field: "address",
            placeholder: "City, Country or Full Address",
            type: "text"
        }
    ];

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-300 flex items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleClose}
                    className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="w-full max-w-md bg-[#0D0D0D] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative"
                >
                    {/* Progress Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                        <motion.div 
                            className="h-full bg-linear-to-r from-purple-600 to-indigo-600"
                            animate={{ width: `${(step / 3) * 100}%` }}
                        />
                    </div>

                    <div className="p-8 md:p-10">
                        {step < 4 ? (
                            <>
                                <div className="flex justify-between items-start mb-8">
                                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                                        {steps[step - 1].icon}
                                    </div>
                                    <button 
                                        onClick={handleClose}
                                        className="p-2 text-white/20 hover:text-white transition-colors"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="space-y-2 mb-8 text-center pt-2">
                                    <h2 className="text-2xl font-serif italic text-white leading-tight">
                                        {steps[step - 1].title}
                                    </h2>
                                    <p className="text-sm font-sans font-light text-white/40">
                                        {steps[step - 1].subtitle}
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    <div className="relative group">
                                        <input
                                            type={steps[step - 1].type}
                                            value={formData[steps[step - 1].field]}
                                            onChange={(e) => setFormData({...formData, [steps[step - 1].field]: e.target.value})}
                                            placeholder={steps[step - 1].placeholder}
                                            className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white outline-none transition-all group-focus-within:border-purple-500/40 group-focus-within:bg-white/10"
                                            autoFocus
                                        />
                                    </div>

                                    <button
                                        onClick={handleNext}
                                        disabled={!formData[steps[step - 1].field] || loading}
                                        className="w-full py-5 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-2xl text-white font-bold text-sm shadow-xl hover:shadow-purple-500/20 transition-all disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-3"
                                    >
                                        {loading ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : (
                                            <>
                                                {step === 3 ? "Complete Profile" : "Next Step"}
                                                <ChevronRight size={18} />
                                            </>
                                        )}
                                    </button>

                                    <div className="flex justify-center gap-1">
                                        {[1, 2, 3].map((i) => (
                                            <div 
                                                key={i}
                                                className={`h-1 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-purple-500' : 'w-2 bg-white/10'}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center text-center py-6 space-y-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2"
                                >
                                    <CheckCircle2 size={40} />
                                </motion.div>
                                <div className="space-y-2">
                                    <h2 className="text-3xl font-serif italic text-white">All Set!</h2>
                                    <p className="text-sm font-light text-white/40">Your profile is now aligned with the cosmos.</p>
                                </div>
                                <p className="text-[10px] uppercase font-black tracking-[0.2em] text-emerald-400 animate-pulse">Syncing Rituals...</p>
                            </div>
                        )}

                        <p className="mt-8 text-[9px] text-center font-sans font-medium text-white/10 uppercase tracking-[0.3em]">
                            NovaSathi Identity Sanctuary
                        </p>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ProfileUpdateModal;
