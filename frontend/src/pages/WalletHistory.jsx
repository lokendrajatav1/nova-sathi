import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Wallet, TrendingUp, TrendingDown, Clock, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Premium Wallet Transaction History - Mystic Purple Design
 */
const WalletHistory = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    // Mock Energy Transaction Data
    const transactions = [
        {
            id: "tx_001",
            type: "recharge",
            label: "Radiant Aura Top-up",
            amount: "+ ₹500",
            date: "Today, 11:20 AM",
            paymentMethod: "Razorpay • UPI",
            status: "Success",
            isCredit: true
        },
        {
            id: "tx_002",
            type: "ritual",
            label: "Session with Dr. Astral Maya",
            amount: "- ₹350",
            date: "Yesterday, 4:45 PM",
            paymentMethod: "Wallet Deduction",
            status: "Completed",
            isCredit: false
        },
        {
            id: "tx_003",
            type: "bonus",
            label: "Sanctuary Gift (Signup Bonus)",
            amount: "+ ₹50",
            date: "24 Mar, 09:00 AM",
            paymentMethod: "System Credit",
            status: "Applied",
            isCredit: true
        },
        {
            id: "tx_004",
            type: "ritual",
            label: "Safe Talk Premium Unlock",
            amount: "- ₹49",
            date: "23 Mar, 08:30 PM",
            paymentMethod: "Wallet Deduction",
            status: "Completed",
            isCredit: false
        }
    ];

    if (!user) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center font-serif text-white">
                <div className="space-y-6 max-w-sm">
                    <div className="w-20 h-20 bg-purple-500/10 rounded-3xl mx-auto flex items-center justify-center text-purple-400">
                        <Clock size={40} />
                    </div>
                    <h2 className="text-2xl font-light italic">Energy Cycles</h2>
                    <p className="text-sm font-sans text-white/40 tracking-widest leading-loose uppercase">Sign in to view your history of cosmic exchanges</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black font-serif text-white overflow-x-hidden selection:bg-purple-500 selection:text-white pb-20">
            <Navbar />
            
            {/* Ambient Aura */}
            <div className="absolute top-0 left-0 w-[50vw] h-[40vh] bg-purple-900/15 rounded-full blur-[120px] -translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

            <section className="pt-40 max-w-4xl mx-auto px-6 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-20 text-center md:text-left">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-sans font-bold uppercase tracking-[0.4em] text-purple-400">
                             <ShieldCheck className="w-3.5 h-3.5" /> Secure Transaction Ledger
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extralight tracking-tight uppercase leading-none">
                            Energy <span className="text-purple-400 italic">Cycles</span>
                        </h1>
                    </div>
                    <div className="flex flex-col items-center md:items-end gap-3">
                         <span className="text-[10px] font-sans font-bold text-white/20 uppercase tracking-[0.4em]">Current Cosmic Balance</span>
                         <span className="text-4xl font-sans font-bold text-white tracking-widest">₹540</span>
                         <Link to="/wallet" className="text-[9px] font-sans font-bold text-purple-400 uppercase tracking-widest underline decoration-purple-500/40 hover:text-white transition-colors">Add more energy</Link>
                    </div>
                </div>

                <div className="space-y-6">
                    {transactions.map((tx) => (
                        <div key={tx.id} className="group overflow-hidden bg-[#0A0A0A] border border-white/5 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-8 transition-all duration-700 hover:border-purple-500/20 hover:bg-white/5 shadow-2xl">
                            <div className="flex items-center gap-8 w-full md:w-auto">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl transition-all duration-700 ${tx.isCredit ? 'bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white shadow-[0_0_30px_rgba(16,185,129,0.1)]' : 'bg-white/5 text-white/20 group-hover:bg-purple-600/20 group-hover:text-purple-400'}`}>
                                    {tx.isCredit ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-xl font-light uppercase tracking-tight group-hover:text-white transition-colors">{tx.label}</h3>
                                    <div className="flex items-center gap-3 text-[9px] font-sans font-black text-white/30 uppercase tracking-[0.2em]">
                                        <span>{tx.date}</span>
                                        <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                                        <span className="text-purple-400 italic font-medium">{tx.paymentMethod}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between md:justify-end gap-10 w-full md:w-auto pt-6 md:pt-0 border-t md:border-t-0 border-white/5">
                                <div className="flex flex-col text-left md:text-right">
                                     <span className={`text-2xl font-sans font-bold tracking-widest ${tx.isCredit ? 'text-emerald-400' : 'text-white'}`}>
                                         {tx.amount}
                                     </span>
                                     <span className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-[0.3em]">{tx.status}</span>
                                </div>
                                <div className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center text-white/10 group-hover:border-purple-500/20 group-hover:text-purple-400 transition-all duration-700">
                                     <Sparkles size={16} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Grounding Message */}
                <div className="mt-24 p-12 bg-white/2 border border-white/5 rounded-[3rem] text-center space-y-6 relative group overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500/20 to-transparent"></div>
                    <AlertCircle className="w-8 h-8 text-white/20 mx-auto group-hover:text-purple-400 transition-colors duration-700" />
                    <p className="text-sm font-sans font-light text-white/40 leading-relaxed uppercase tracking-[0.2em] max-w-lg mx-auto italic">
                        All energy cycles are logged for your clarity. For any help regarding Cosmic Credits, contact our <span className="text-white underline decoration-purple-500/40 cursor-pointer">Support Sanctuary</span>.
                    </p>
                </div>
                
                <p className="text-center mt-20 text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/5">Secured with Sanctuary encryption protocol</p>
            </section>

            <Footer />
        </div>
    );
};

export default WalletHistory;
