import React from "react";
import { BookOpen, ShieldCheck, HeartPulse, Sparkles, MessageSquare, AlertTriangle, Shield, Zap } from "lucide-react";
import CounselorLayout from "../../components/CounselorLayout";

/**
 * Sanctuary Manual - Counselor Guidelines & Ethereal Principles
 */
const CounselorManual = () => {
    const guidelines = [
        {
            title: "The Art of Listening",
            icon: HeartPulse,
            color: "text-rose-400",
            description: "Approach every soul with unconditional positive regard. In the sanctuary, we do not judge; we only hold space for the heart's whispers."
        },
        {
            title: "Digital Anonymity",
            icon: Shield,
            color: "text-blue-400",
            description: "Your identity and the seeker's identity are sacred. Never ask for or share personal contact information, handles, or real-world locations."
        },
        {
            title: "Crisis Resilience",
            icon: AlertTriangle,
            color: "text-amber-400",
            description: "If a seeker expresses thoughts of self-harm, maintain calm. Provide the emergency 'Light Line' resources immediately and alert the Arch-Admins."
        },
        {
            title: "Ethereal Boundaries",
            icon: Sparkles,
            color: "text-purple-400",
            description: "While we mend, we do not attach. Ensure your own energy remains balanced. If a ritual becomes too heavy, take a 'Self-Care' pause."
        }
    ];

    return (
        <CounselorLayout>
            <div className="max-w-5xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row items-center gap-8 group">
                    <div className="w-16 h-16 rounded-3xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-2xl">
                         <BookOpen size={28} />
                    </div>
                    <div className="space-y-1 text-left">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">The Sacred Codex</h2>
                         <h1 className="text-3xl font-light uppercase tracking-tight italic">Sanctuary <span className="font-bold not-italic text-purple-400">Manual & Principles</span> ✨</h1>
                    </div>
                </div>

                {/* Principles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {guidelines.map((guide, idx) => (
                        <div key={idx} className="p-10 bg-white/2 border border-white/5 rounded-[3rem] space-y-6 group hover:bg-white/5 transition-all duration-700 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center ${guide.color} group-hover:scale-110 transition-transform shadow-xl`}>
                                 <guide.icon size={24} />
                            </div>
                            <h3 className="text-xl font-light uppercase tracking-widest">{guide.title}</h3>
                            <p className="text-[12px] font-sans font-bold text-white/30 leading-loose uppercase tracking-[0.2em]">{guide.description}</p>
                        </div>
                    ))}
                </div>

                {/* Protocol Section */}
                <div className="p-10 bg-rose-500/5 rounded-[3.5rem] border border-rose-500/10 space-y-10 text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 blur-[100px] pointer-events-none"></div>
                    
                    <div className="flex items-center gap-4 text-rose-400">
                         <Zap size={20} />
                         <span className="text-[11px] font-sans font-black uppercase tracking-[0.4em]">Emergency Protocol</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <div className="space-y-4">
                            <h4 className="text-lg font-light uppercase italic">The Red Ribbon Handshake</h4>
                            <p className="text-[11px] text-white/40 leading-relaxed font-sans uppercase tracking-widest">
                                In case of severe emotional distress where the seeker is at risk, follow the escalation matrix:
                                <br/><br/>
                                1. Remain present & non-confrontational
                                <br/>
                                2. Share the 'Safe Path' global helpline links
                                <br/>
                                3. Toggle the SOS-Alert flag in the chat portal
                            </p>
                        </div>
                        <div className="flex items-center justify-center">
                            <button className="px-10 py-5 bg-rose-600 shadow-2xl shadow-rose-600/20 text-white rounded-full font-sans font-bold text-[10px] uppercase tracking-widest hover:bg-rose-500 transition-all">
                                Download Protocol PDF
                            </button>
                        </div>
                    </div>
                </div>

                <p className="text-center text-[10px] font-sans font-black uppercase tracking-[1em] text-white/5">Version 1.2 • Divine Guidance Policy</p>
            </div>
        </CounselorLayout>
    );
};

export default CounselorManual;
