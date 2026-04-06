import React, { useState, useEffect } from "react";
import { Settings as SettingsIcon, Save, Sparkles, Clock, Percent, Shield, CreditCard, RefreshCw } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";

/**
 * Premium Admin Settings Sanctuary - The Global Platform Matrix
 */
const AdminSettings = () => {
    const { api } = useAuth();
    const [settings, setSettings] = useState({
        platformCommissionPercent: 30,
        freeMinutesSignup: 5,
        freeMinutesDailySOS: 15,
        minRechargeAmount: 50
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                // Fetch existing settings (this might return 404 if not set yet, which we handle)
                const res = await api.patch("/admin/settings", {}); 
                if (res.data.data) setSettings(res.data.data);
            } catch (err) {
                console.log("🌌 [SETTINGS] No existing matrix found. Using default alignment.");
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, [api]);

    const handleSave = async () => {
        try {
            setSaving(true);
            await api.patch("/admin/settings", settings);
            alert("✨ Sanctuary Matrix Aligned. Global settings updated.");
        } catch (err) {
            alert("❌ Alignment failed: " + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    const settingCards = [
        { 
            icon: Percent, 
            label: "Platform Commission", 
            key: "platformCommissionPercent", 
            suffix: "%", 
            desc: "The energy share taken from each expert ritual." 
        },
        { 
            icon: Clock, 
            label: "Signup Bonus Energy", 
            key: "freeMinutesSignup", 
            suffix: "Mins", 
            desc: "Sacred gift for newly born seekers." 
        },
        { 
            icon: Shield, 
            label: "Daily SOS Sanctuary", 
            key: "freeMinutesDailySOS", 
            suffix: "Mins", 
            desc: "Free time granted daily for SOS and Dil Ki Baat." 
        },
        { 
            icon: CreditCard, 
            label: "Min Recharge Ritual", 
            key: "minRechargeAmount", 
            suffix: "₹", 
            desc: "The smallest energy purchase allowed." 
        }
    ];

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto space-y-6 text-left">
                
                <div className="flex items-center gap-4 text-white/40 group text-left">
                    <SettingsIcon size={18} className="text-purple-400 group-hover:rotate-90 transition-transform duration-700" />
                    <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] uppercase">Global Platform Settings</h2>
                </div>

                {loading ? (
                    <div className="p-20 text-center space-y-4">
                         <div className="w-12 h-12 bg-purple-500/10 rounded-full animate-ping mx-auto"></div>
                         <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20 uppercase">Syncing settings...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                        {settingCards.map((card) => (
                            <div key={card.key} className="p-4 bg-white/2 border border-white/5 rounded-xl group hover:border-purple-500/20 hover:bg-white/5 transition-all duration-500 shadow-2xl relative overflow-hidden text-left">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="flex items-center justify-between mb-4 text-left">
                                    <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform duration-500 shadow-xl border border-white/5 shrink-0">
                                         <card.icon size={16} />
                                    </div>
                                    <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-lg px-3 py-1 shadow-inner focus-within:border-purple-500 transition-all font-sans">
                                        <input 
                                            type="number"
                                            value={settings[card.key]}
                                            onChange={(e) => setSettings({...settings, [card.key]: e.target.value})}
                                            className="bg-transparent border-none outline-none text-base font-bold text-white w-14 text-center font-sans tracking-tight"
                                        />
                                        <span className="text-[9px] font-sans font-black uppercase tracking-widest text-white/20 whitespace-nowrap uppercase italic">{card.suffix}</span>
                                    </div>
                                </div>
                                <div className="space-y-1 text-left">
                                    <span className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-white/40 group-hover:text-white transition-opacity uppercase">{card.label}</span>
                                    <p className="text-[8px] font-sans font-bold text-white/10 leading-loose uppercase tracking-[0.1em] uppercase italic">{card.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="pt-4 flex border-t border-white/5 justify-end">
                    <button 
                        disabled={saving}
                        onClick={handleSave}
                        className="group relative flex items-center gap-3 px-6 py-2.5 bg-purple-600 shadow-2xl shadow-purple-600/30 text-white rounded-xl font-sans font-bold text-[9px] uppercase tracking-[0.2em] hover:bg-purple-500 active:scale-95 transition-all uppercase italic"
                    >
                        {saving ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3 group-hover:translate-y-[-1px] transition-transform" /> }
                        Save Sanctuary Matrix
                    </button>
                </div>

                <p className="text-center text-[9px] font-sans font-black uppercase tracking-[0.8em] text-white/5 uppercase italic">Global Settings protocol active • Changes take effect immediately</p>
            </div>
        </AdminLayout>
    );
};

export default AdminSettings;
