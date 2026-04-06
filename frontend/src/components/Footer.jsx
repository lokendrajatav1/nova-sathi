import React from "react";
import { Sparkles, Instagram, Twitter, Facebook, Mail, ShieldCheck, HeartPulse, Wallet, History, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Premium Sanctuary Footer - High Fidelity Mystic Design
 */
const Footer = () => {
    const currentYear = new Date().getFullYear();

    const sections = [
        {
            title: "Sanctuary Hub",
            links: [
                { name: "Meet Our Guides", href: "/experts" },
                { name: "Cosmic Future", href: "/stars-and-future" },
                { name: "Safe Talk Space", href: "/dil-ki-baat" },
                { name: "My Rituals", href: "/profile" }
            ]
        },
        {
            title: "The Collective",
            links: [
                { name: "Spiritual FAQ", href: "/faq" },
                { name: "Our Sacred Promise", href: "/promise" },
                { name: "Contact Haven", href: "/contact" },
                { name: "Career with Us", href: "/careers" }
            ]
        },
        {
            title: "Legal Sanctuary",
            links: [
                { name: "Privacy Protocol", href: "/privacy" },
                { name: "Terms of Ritual", href: "/terms" },
                { name: "Security Seal", href: "/security" }
            ]
        }
    ];

    const socials = [
        { icon: Instagram, href: "#" },
        { icon: Twitter, href: "#" },
        { icon: Facebook, href: "#" }
    ];

    return (
        <footer className="relative bg-[#050505] text-white overflow-hidden selection:bg-purple-500/50 pt-20 pb-10 border-t border-white/5 font-serif">
            {/* Ambient Lighting */}
            <div className="absolute top-0 left-1/4 w-[60vw] h-[60vh] bg-purple-900/10 rounded-full blur-[140px] pointer-events-none -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-1/4 w-[40vw] h-[40vh] bg-blue-900/10 rounded-full blur-[140px] pointer-events-none translate-y-1/2"></div>

            <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 mb-24">
                    
                    {/* Brand Sanctuary */}
                    <div className="lg:col-span-4 space-y-10">
                        <div className="space-y-4 group">
                            <Link to="/" className="flex items-center gap-4">
                                <div className="p-3 bg-purple-500/10 rounded-3xl border border-purple-500/20 group-hover:bg-purple-500/20 transition-all duration-700 shadow-2xl">
                                    <Sparkles size={32} className="text-purple-400" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-3xl tracking-widest uppercase italic font-light">Nova <span className="font-bold not-italic text-purple-400">Sathi</span></span>
                                    <span className="text-[10px] font-sans font-black uppercase tracking-[0.4em] text-white/20 group-hover:text-white transition-colors duration-700">Your Cosmic Safe Space</span>
                                </div>
                            </Link>
                            <p className="text-sm font-sans font-light text-white/40 leading-relaxed max-w-sm italic">
                                "In the dance of stars, find your rhythm. NovaSathi is more than a platform; it's a sanctuary for souls seeking guidance, peace, and clarity."
                            </p>
                        </div>

                        <div className="flex gap-4">
                            {socials.map((social, idx) => (
                                <a 
                                    key={idx} 
                                    href={social.href} 
                                    className="w-12 h-12 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/20 hover:bg-purple-500 hover:text-white hover:scale-110 active:scale-95 transition-all shadow-xl"
                                >
                                    <social.icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Matrices */}
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-12">
                        {sections.map((section) => (
                            <div key={section.title} className="space-y-8">
                                <h4 className="text-[11px] font-sans font-black uppercase tracking-[0.4em] text-white/20">{section.title}</h4>
                                <ul className="space-y-4">
                                    {section.links.map((link) => (
                                        <li key={link.name}>
                                            <Link 
                                                to={link.href} 
                                                className="text-sm font-sans font-bold text-white/40 hover:text-purple-400 transition-colors duration-300 flex items-center gap-3 group"
                                            >
                                                <div className="w-1 h-1 bg-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                {link.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Trust Seal Banner */}
                <div className="mb-20 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { icon: ShieldCheck, title: "100% Secure", desc: "Private sessions" },
                        { icon: HeartPulse, title: "Verified Soul Guides", desc: "Human-vetted" },
                        { icon: MapPin, title: "Global Haven", desc: "Worldwide Support" }
                    ].map((item, idx) => (
                        <div key={idx} className="p-8 bg-white/2 border border-white/5 rounded-[2.5rem] flex items-center gap-6 group hover:bg-white/5 hover:scale-[1.02] transition-all cursor-default shadow-lg">
                            <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400 shadow-xl border border-purple-500/20 group-hover:animate-bounce transition-all">
                                 <item.icon size={24} />
                            </div>
                            <div className="flex flex-col">
                                 <span className="text-[10px] font-sans font-black uppercase tracking-widest text-white/80">{item.title}</span>
                                 <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-white/20">{item.desc}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Ultimate Grounding */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-12"></div>
                
                <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                    <div className="flex flex-col text-center md:text-left gap-2">
                         <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/10 italic">NovaSathi Protocol © {currentYear} Sanctuary All Rights Reserved</p>
                         <p className="text-[8px] font-sans font-bold uppercase tracking-[0.2em] text-white/5 italic">Designed with love for wandering souls</p>
                    </div>

                    <div className="flex items-center gap-10">
                         <div className="flex flex-col text-right">
                             <span className="text-[8px] font-sans font-bold text-white/10 uppercase tracking-widest">Global Outreach</span>
                             <span className="text-[10px] font-sans font-black text-white/30 uppercase tracking-[0.3em]">India • USA • UK</span>
                         </div>
                         <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center">
                             <Sparkles className="text-white/10" size={20} />
                         </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
