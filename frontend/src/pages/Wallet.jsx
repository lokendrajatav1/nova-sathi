import { Wallet as WalletIcon, ArrowUpRight, History, CreditCard, ShieldCheck, HeartPulse, Sparkles, ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * Premium Wallet & Energy Hub - Mystic Design
 */
const Wallet = () => {
    const { api, user, updateWalletBalance } = useAuth();
    const [amount, setAmount] = useState("");
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    const balance = user?.wallet?.balance || 0;

    const topUpOptions = [
        { label: "Small Spark", price: 250, icon: Sparkles, bonus: "5% Bonus Energy" },
        { label: "Radiant Aura", price: 500, icon: HeartPulse, bonus: "10% Bonus Energy", popular: true },
        { label: "Cosmic Source", price: 1000, icon: WalletIcon, bonus: "20% Bonus Energy" }
    ];

    const fetchWallet = async () => {
        try {
            setLoading(true);
            const res = await api.get("/wallet");
            // No need to setBalance locally, it's in the user object
            setTransactions(res.data.data.transactions || []);
            if (res.data.data.balance !== undefined) {
                updateWalletBalance(res.data.data.balance);
            }
        } catch (err) {
            console.error("🌌 [WALLET_ERROR] Pulse sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    useEffect(() => {
        if (!user) return;
        fetchWallet();

        // Listen for live energy pulses (Balance Updates)
        import("../lib/socket").then(({ default: socket }) => {
            socket.on("balance_update", (data) => {
                if (data.newBalance !== undefined) {
                    updateWalletBalance(data.newBalance);
                }
            });
        });

    }, [api, user]);

    const handleRecharge = async (amt) => {
        try {
            const res = await api.post("/wallet/recharge", { amount: amt });
            const { orderId, amount, currency, key } = res.data.data;

            const isLoaded = await loadRazorpay();
            if (!isLoaded) {
                alert("❌ Razorpay SDK failed to load. Are you connected to the cosmic net?");
                return;
            }

            const options = {
                key,
                amount,
                currency,
                name: "NovaSathi",
                description: "Cosmic Energy Recharge",
                order_id: orderId,
                handler: async (response) => {
                    try {
                        await api.post("/wallet/verify-payment", {
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                        });
                        alert("✨ Energy Resonated! Your balance has been updated.");
                        fetchWallet();
                    } catch (err) {
                        alert("❌ Verification failed: " + (err.response?.data?.message || err.message));
                    }
                },
                prefill: {
                    name: user.name,
                    contact: user.phone,
                },
                theme: {
                    color: "#9333ea",
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            alert("❌ Recharge failed: " + (err.response?.data?.message || err.message));
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-6 text-center font-serif">
                <div className="space-y-6 max-w-sm">
                    <div className="w-20 h-20 bg-purple-500/10 rounded-3xl mx-auto flex items-center justify-center text-purple-400">
                        <WalletIcon size={40} />
                    </div>
                    <h2 className="text-2xl italic text-white">Unlock your energy</h2>
                    <p className="text-sm font-sans text-white/40 leading-relaxed uppercase tracking-widest px-4">Sign in to check your ritual credits and cosmic balance</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black font-serif text-white overflow-x-hidden selection:bg-purple-500 selection:text-white">
            <Navbar />
            
            {/* Visual Ambiance */}
            <div className="absolute top-0 right-1/4 w-[60vw] h-[60vh] bg-gradient-to-br from-purple-900/10 to-transparent rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 pointer-events-none"></div>

            <section className="pt-40 pb-20 px-6 max-w-5xl mx-auto relative z-10">
                <div className="text-center md:text-left mb-20 space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-sans font-bold uppercase tracking-[0.4em] text-purple-400">
                             <ShieldCheck className="w-3.5 h-3.5" /> SECURE ENERGY HUB
                        </div>
                    <h1 className="text-5xl md:text-8xl font-extralight tracking-tight uppercase">
                        Cosmic <span className="text-purple-400 italic font-medium">Balance</span>
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Balance Card */}
                    <div className="lg:col-span-4 group relative overflow-hidden bg-purple-600 rounded-[3rem] p-10 flex flex-col justify-between h-[500px] shadow-[0_40px_100px_rgba(147,51,234,0.3)] hover:scale-[1.02] transition-transform duration-700 active:scale-95">
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-[60px]"></div>
                        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-black/20 rounded-full blur-[80px]"></div>

                        <div className="space-y-2 relative z-10">
                            <span className="text-[10px] font-sans font-bold uppercase tracking-[0.4em] text-white/60">Available Energy</span>
                            <div className="text-7xl font-sans font-bold text-white tracking-tighter">
                                {loading ? <div className="w-40 h-16 bg-white/20 animate-pulse rounded-2xl"></div> : `₹${balance}`}
                            </div>
                        </div>

                        <div className="space-y-6 relative z-10">
                            <div className="p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex items-center justify-between group-hover:bg-white/20 transition-all">
                                <span className="text-xs font-sans font-bold uppercase tracking-widest text-white/80">Active Sathi Bonus</span>
                                <span className="text-xs font-sans font-bold text-white">+ ₹50</span>
                            </div>
                            <button className="w-full py-5 bg-white text-black rounded-2xl font-sans font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all shadow-2xl active:scale-90 flex items-center justify-center gap-3">
                                <ArrowUpRight className="w-4 h-4" /> Top up Energy
                            </button>
                        </div>
                    </div>

                    {/* Top up Matrix */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {topUpOptions.map((opt) => (
                                <button 
                                    key={opt.price} 
                                    onClick={() => handleRecharge(opt.price)}
                                    className={`group relative p-8 bg-[#0A0A0A] border ${opt.popular ? 'border-purple-500/40' : 'border-white/5'} rounded-[2.5rem] hover:border-purple-500/20 transition-all duration-500 text-left overflow-hidden active:scale-95`}
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-white/5 mb-8 flex items-center justify-center text-white/20 group-hover:text-purple-400 group-hover:bg-purple-500/10 transition-all duration-500">
                                        <opt.icon size={20} />
                                    </div>
                                    <div className="space-y-1 mb-10">
                                        <h3 className="text-white/40 text-[10px] uppercase tracking-widest font-sans font-bold group-hover:text-white transition-colors">{opt.label}</h3>
                                        <div className="text-2xl font-sans font-bold text-white tracking-widest">₹{opt.price}</div>
                                    </div>
                                    <span className="text-[9px] font-sans font-bold text-emerald-400 uppercase tracking-widest italic">{opt.bonus}</span>
                                    {opt.popular && <div className="absolute top-4 right-4 text-[8px] font-sans font-bold text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full uppercase tracking-widest border border-purple-500/20 ">Best Value</div>}
                                </button>
                            ))}
                            
                            {/* Divine Test Infusion (Fake Money) */}
                            <button 
                                onClick={async () => {
                                    try {
                                        await api.post("/wallet/recharge-test");
                                        alert("✨ Divine Energy Infused! ₹500 added for testing.");
                                        fetchWallet();
                                    } catch (err) {
                                        alert("❌ Check connection: " + err.message);
                                    }
                                }}
                                className="group relative p-8 bg-purple-900/10 border border-dashed border-purple-500/30 rounded-[2.5rem] hover:bg-purple-500/10 transition-all duration-500 text-left overflow-hidden active:scale-95 shadow-2xl shadow-purple-500/10"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-purple-500/20 mb-8 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-all">
                                    <Sparkles size={20} />
                                </div>
                                <div className="space-y-1 mb-10">
                                    <h3 className="text-purple-400/60 text-[10px] uppercase tracking-[0.3em] font-sans font-black group-hover:text-purple-400">Divine Injection</h3>
                                    <div className="text-2xl font-sans font-bold text-white tracking-widest">₹500 <span className="text-[10px] opacity-30 italic">(Fake)</span></div>
                                </div>
                                <span className="text-[9px] font-sans font-bold text-purple-400 uppercase tracking-widest italic animate-pulse">Test Resonance Only</span>
                            </button>
                        </div>

                        {/* Recent Aura (Transactions) */}
                        <div className="flex-1 bg-[#0A0A0A] border border-white/5 rounded-[3rem] p-10 flex flex-col group">
                            <div className="flex items-center justify-between mb-10">
                                <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-all">
                                    <History size={20} className="text-purple-400" />
                                    <span className="text-[10px] font-sans font-bold uppercase tracking-widest">Recent Energy Cycles</span>
                                </div>
                                <button className="text-[9px] font-sans font-bold text-purple-400 hover:text-white uppercase tracking-widest underline decoration-purple-500/40 transition-all">View All Cycles</button>
                            </div>

                            <div className="space-y-6">
                                {loading ? (
                                    Array.from({ length: 2 }).map((_, i) => (
                                        <div key={i} className="h-16 w-full bg-white/5 rounded-2xl animate-pulse"></div>
                                    ))
                                ) : transactions.length > 0 ? transactions.map((cycle) => (
                                    <div key={cycle.id} className="flex items-center justify-between group/item py-2">
                                        <div className="flex items-center gap-6">
                                            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-xl grayscale group-hover/item:grayscale-0 transition-grayscale group-hover/item:scale-110 transition-transform">
                                                {cycle.type === 'RECHARGE' ? "✨" : "🧘"}
                                            </div>
                                            <div className="flex flex-col text-left">
                                                <span className="text-sm font-medium text-white/80 group-hover/item:text-white">{cycle.description}</span>
                                                <span className="text-[9px] font-sans text-white/20 uppercase tracking-[0.2em] mt-1">{new Date(cycle.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className={`text-sm font-sans font-bold ${cycle.type === 'RECHARGE' ? 'text-emerald-400' : 'text-white'}`}>
                                                {cycle.type === 'RECHARGE' ? '+' : '-'} ₹{cycle.amount}
                                            </span>
                                            <span className="text-[8px] font-sans font-bold text-white/10 uppercase tracking-widest">{cycle.status}</span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-10 text-center opacity-20 italic">No energy cycles recorded yet.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                
                <p className="text-center mt-20 text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/10">All transactions secured with cosmic-grade encryption</p>
            </section>

            <Footer />
        </div>
    );
};

export default Wallet;
