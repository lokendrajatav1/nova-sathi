import React, { useState, useEffect } from "react";
import { Settings, ShieldCheck, User, Save, Sparkles, HeartPulse, Globe, MessageSquare, Info, Upload } from "lucide-react";
import CounselorLayout from "../../components/CounselorLayout";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

/**
 * Counselor Settings - Self-Care & Identity Sanctuary
 */
const CounselorSettings = () => {
    const { user, api } = useAuth();
    const { toast } = useToast();
    const [counselorData, setCounselorData] = useState({
        displayName: "",
        bio: "",
        languages: ["English", "Hindi"],
        experience: 0,
        profileImage: null
    });
    const [previewImage, setPreviewImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchCounselorData = async () => {
            try {
                const res = await api.get("/sos/dashboard");
                const data = res.data.data;
                setCounselorData({
                    displayName: data.displayName || user.name,
                    bio: data.bio || "",
                    languages: data.languages || ["English", "Hindi"],
                    experience: data.experience || 0,
                    profileImage: data.profileImage || null
                });
                if (data.profileImage) setPreviewImage(data.profileImage);
            } catch (err) {
                console.error("🌌 [SETTINGS_ERROR] Identity sync failed:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCounselorData();
    }, [api, user]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCounselorData({ ...counselorData, profileImage: file });
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const formData = new FormData();
            Object.keys(counselorData).forEach(key => {
                if (key === 'languages') {
                    counselorData[key].forEach(val => formData.append(key, val));
                } else if (key === 'profileImage' && counselorData[key] instanceof File) {
                    formData.append('profileImage', counselorData[key]);
                } else if (counselorData[key] !== null && counselorData[key] !== undefined) {
                    formData.append(key, counselorData[key]);
                }
            });

            await api.patch("/sos/profile", formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast("Identity Resonance Aligned. Profile updated successfully.");
        } catch (err) {
            toast("Alignment failed: " + (err.response?.data?.message || err.message), "error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <CounselorLayout>
             <div className="p-40 text-center opacity-20 italic font-light tracking-widest text-[10px] uppercase text-rose-400">Scanning Emotional Identity...</div>
        </CounselorLayout>
    );

    return (
        <CounselorLayout>
            <div className="max-w-4xl mx-auto space-y-16 text-left">
                
                <div className="flex items-center gap-8 group">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 overflow-hidden shadow-2xl group-hover:border-rose-500/40 transition-all duration-700">
                            {previewImage ? (
                                <img src={previewImage} alt="Profile" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                            ) : (
                                <User size={40} />
                            )}
                        </div>
                        <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-rose-600 rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-rose-500 transition-all border-4 border-black shadow-2xl">
                            <Upload size={16} />
                            <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                        </label>
                    </div>
                    <div className="space-y-1">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Sanctuary Avatar & Identity</h2>
                         <h1 className="text-3xl font-light uppercase tracking-tight italic">Sanctuary <span className="font-bold not-italic text-rose-400">Profile</span> ✨</h1>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    
                    {/* Compassionate Identity */}
                    <div className="space-y-8">
                         <div className="p-8 bg-white/2 border border-white/5 rounded-[3rem] space-y-8 group hover:bg-white/5 transition-all">
                              <div className="flex items-center gap-4 text-white/20">
                                   <User size={18} className="text-rose-400" />
                                   <span className="text-[10px] font-sans font-black uppercase tracking-widest leading-none">Core Counselor Identity</span>
                              </div>

                              <div className="space-y-6">
                                   <div className="space-y-2">
                                        <label className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-widest ml-1">Sanctuary Display Name</label>
                                        <input 
                                             type="text"
                                             value={counselorData.displayName}
                                             onChange={(e) => setCounselorData({...counselorData, displayName: e.target.value})}
                                             className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 font-sans font-bold text-white text-[12px] uppercase tracking-wider focus:border-rose-500 outline-none transition-all"
                                             placeholder="Master Mender"
                                        />
                                   </div>
                                   <div className="space-y-2">
                                        <label className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-widest ml-1">Guidance Experience (Years)</label>
                                        <input 
                                             type="number"
                                             value={counselorData.experience}
                                             onChange={(e) => setCounselorData({...counselorData, experience: e.target.value})}
                                             className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 font-sans font-bold text-white text-[12px] uppercase tracking-wider focus:border-rose-500 outline-none transition-all"
                                        />
                                   </div>
                              </div>
                         </div>

                         <div className="p-8 bg-white/2 border border-white/5 rounded-[3rem] space-y-8 group hover:bg-white/5 transition-all">
                              <div className="flex items-center gap-4 text-white/20">
                                   <Globe size={18} className="text-blue-400" />
                                   <span className="text-[10px] font-sans font-black uppercase tracking-widest">Linguistic Resonance</span>
                              </div>
                              <div className="flex flex-wrap gap-3">
                                   {counselorData.languages.map((lang, i) => (
                                       <div key={i} className="px-5 py-2.5 bg-blue-600/10 border border-blue-500/20 rounded-full text-[10px] font-sans font-bold text-blue-400 uppercase tracking-widest shadow-xl">{lang}</div>
                                   ))}
                              </div>
                         </div>
                    </div>

                    {/* Mending Bio */}
                    <div className="space-y-8">
                         <div className="p-8 bg-black/60 border border-white/5 rounded-[4rem] flex flex-col space-y-6 group hover:bg-white/5 transition-all h-full relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                              <div className="flex items-center gap-4 text-white/20">
                                   <MessageSquare size={18} className="text-amber-400" />
                                   <span className="text-[10px] font-sans font-black uppercase tracking-widest">Counselor Bio Essence</span>
                              </div>
                              <textarea 
                                   placeholder="Share your compassionate journey..."
                                   value={counselorData.bio}
                                   onChange={(e) => setCounselorData({...counselorData, bio: e.target.value})}
                                   className="w-full flex-1 bg-black/40 border border-white/5 rounded-3xl p-8 font-sans font-bold text-white/50 text-[12px] uppercase leading-loose tracking-widest focus:text-white focus:border-rose-500 outline-none transition-all resize-none min-h-[300px]"
                              />
                         </div>
                    </div>
                </div>

                <div className="p-10 bg-rose-500/5 rounded-[3rem] border border-rose-500/10 flex items-center justify-between group">
                    <div className="flex items-center gap-6">
                         <div className="w-12 h-12 bg-rose-600/10 rounded-full flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform"><Info size={20} /></div>
                         <div className="text-left">
                              <h4 className="text-[10px] font-sans font-black uppercase tracking-[0.2em] text-white/60">Self-Care Ritual Reminder</h4>
                              <p className="text-[9px] font-sans font-black text-white/20 uppercase tracking-widest mt-1">Updates to your sanctuary identity are reflected within 5 minutes across the ecosystem.</p>
                         </div>
                    </div>
                    <button 
                        disabled={saving}
                        onClick={handleSave}
                        className="group flex items-center gap-6 px-16 py-6 bg-rose-600 shadow-2xl shadow-rose-600/30 text-white rounded-full font-sans font-bold text-[11px] uppercase tracking-[0.5em] hover:bg-rose-500 hover:scale-105 active:scale-95 transition-all"
                    >
                         {saving ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div> : <Save size={20} className="group-hover:rotate-12 transition-transform" />}
                         Align Sanctuary Essence
                    </button>
                </div>
            </div>
        </CounselorLayout>
    );
};

export default CounselorSettings;
