import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { Languages, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Humanized Language Switcher - Mystic Purple Design
 */
const LanguageSwitcher = () => {
    const { language, toggleLanguage } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const languages = [
        { code: "en", name: "English", label: "ENG" },
        { code: "hi", name: "हिंदी", label: "हिन्दी" }
    ];

    const currentLang = languages.find(l => l.code === language) || languages[0];

    return (
        <div 
            ref={containerRef}
            className="fixed top-28 right-6 z-[150] pointer-events-auto group"
        >
            <div className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`flex items-center gap-3 px-5 py-2.5 rounded-full backdrop-blur-3xl border transition-all duration-500 shadow-2xl active:scale-95 ${isOpen ? 'bg-purple-600 border-purple-500 text-white' : 'bg-black/40 border-white/10 text-white/60 hover:border-purple-500/40 hover:text-white'}`}
                >
                    <Languages size={14} className={`${isOpen ? 'text-white' : 'text-purple-400'}`} />
                    <span className="text-[10px] font-sans font-black uppercase tracking-[0.2em]">
                        {currentLang.label}
                    </span>
                    <ChevronDown 
                        size={14} 
                        className={`transition-transform duration-500 opacity-40 ${isOpen ? 'rotate-180 opacity-100' : ''}`} 
                    />
                    
                    {/* Perspective Aura */}
                    <div className="absolute inset-0 rounded-full bg-purple-500/10 blur-[15px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-10" />
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 10, x: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 10, x: 10 }}
                            className="absolute top-full mt-4 right-0 w-48 bg-black/60 backdrop-blur-3xl border border-white/5 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-10"
                        >
                            <div className="p-3 space-y-2">
                                {languages.map((lang) => (
                                    <button
                                        key={lang.code}
                                        onClick={() => {
                                            toggleLanguage(lang.code);
                                            setIsOpen(false);
                                        }}
                                        className={`w-full px-5 py-4 text-left rounded-2xl transition-all duration-300 flex items-center justify-between group/item ${
                                            language === lang.code 
                                                ? 'bg-purple-600/10 text-purple-400' 
                                                : 'text-white/30 hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-sans font-black uppercase tracking-widest">{lang.name}</span>
                                            <span className="text-[8px] font-sans font-bold uppercase tracking-[0.3em] opacity-40 mt-1">{lang.label}</span>
                                        </div>
                                        {language === lang.code && (
                                            <Check size={14} className="text-purple-400" />
                                        )}
                                    </button>
                                ))}
                            </div>
                            
                            {/* Visual Glow Base */}
                            <div className="h-1 w-full bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default LanguageSwitcher;
