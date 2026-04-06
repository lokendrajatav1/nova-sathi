import React, { useState, useEffect } from "react";
import { User as UserIcon, ShieldCheck, Mail, Phone, MapPin, Sparkles, Save, FileText, Upload, Plus } from "lucide-react";
import ExpertLayout from "../../components/ExpertLayout";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

/**
 * Expert Profile Management - Keep your professional details up to date.
 */
const ExpertProfile = () => {
    const { user, api } = useAuth();
    const { toast } = useToast();
    const [expertData, setExpertData] = useState({
        displayName: "",
        bio: "",
        shortBio: "",
        specializations: [],
        languages: ["English", "Hindi"],
        experience: 0,
        pricePerMinute: 10,
        education: "",
        location: "",
        profileImage: null
    });
    const [previewImage, setPreviewImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isInitialRegistration, setIsInitialRegistration] = useState(false);

    useEffect(() => {
        const fetchExpertData = async () => {
            try {
                const res = await api.get("/experts/dashboard/me");
                const data = res.data.data.expert;
                setExpertData({
                    displayName: data.displayName || user.name,
                    bio: data.bio || "",
                    shortBio: data.shortBio || "",
                    specializations: data.specializations || [],
                    languages: data.languages || ["English", "Hindi"],
                    experience: data.experience || 0,
                    pricePerMinute: data.pricePerMinute || 10,
                    education: data.education || "",
                    location: data.location || "",
                    profileImage: data.profileImage || null
                });
                if (data.profileImage) {
                    setPreviewImage(data.profileImage);
                }
            } catch (err) {
                if (err.response?.status === 404) {
                    setIsInitialRegistration(true);
                    setExpertData({
                        displayName: user?.name || "",
                        bio: "",
                        shortBio: "",
                        specializations: [],
                        languages: ["English", "Hindi"],
                        experience: 0,
                        pricePerMinute: 10,
                        education: "",
                        location: "",
                        profileImage: null
                    });
                }
                console.error("🌌 [PROFILE_ERROR] Sync failed:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchExpertData();
    }, [api, user]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setExpertData({ ...expertData, profileImage: file });
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            
            const formData = new FormData();
            Object.keys(expertData).forEach(key => {
                if (key === 'specializations' || key === 'languages') {
                    expertData[key].forEach(val => formData.append(key, val));
                } else if (key === 'profileImage' && expertData[key] instanceof File) {
                    formData.append('profileImage', expertData[key]);
                } else if (expertData[key] !== null && expertData[key] !== undefined) {
                    formData.append(key, expertData[key]);
                }
            });

            if (isInitialRegistration) {
                await api.post("/experts/register", formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setIsInitialRegistration(false);
                toast("Profile Registered! Welcome to the expert team.");
            } else {
                await api.patch("/experts/profile", formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast("Profile updated successfully.");
            }
        } catch (err) {
            toast("Update failed: " + (err.response?.data?.message || err.message), "error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <ExpertLayout>
             <div className="p-40 text-center opacity-20 italic font-light tracking-widest text-[10px] uppercase">Loading Profile Data...</div>
        </ExpertLayout>
    );

    return (
        <ExpertLayout>
            <div className="max-w-4xl mx-auto space-y-10">
                
                <div className="flex items-center gap-4 group">
                    <div className="relative">
                        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 overflow-hidden shadow-2xl">
                            {previewImage ? (
                                <img src={previewImage} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <UserIcon size={24} />
                            )}
                        </div>
                        <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white cursor-pointer hover:bg-blue-500 transition-all border-4 border-black">
                            <Upload size={14} />
                            <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                        </label>
                    </div>
                    <div className="space-y-1 text-left">
                         <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20">Profile Settings</h2>
                         <h1 className="text-3xl font-bold tracking-tight italic text-white">{expertData.displayName || "My"} <span className="text-blue-400">Profile</span> ✨</h1>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* Left Column - Basic Info */}
                    <div className="space-y-6 text-left">
                        <div className="p-6 bg-white/2 border border-white/5 rounded-2xl space-y-6 group hover:bg-white/5 transition-all text-left">
                             <div className="flex items-center gap-4 text-white/20">
                                  <ShieldCheck size={18} className="text-blue-400" />
                                  <span className="text-[10px] font-sans font-black uppercase tracking-widest">Professional Info</span>
                             </div>

                             <div className="space-y-6">
                                  <div className="space-y-2">
                                       <label className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest ml-1 text-left block">Display Name</label>
                                       <input 
                                            type="text"
                                            value={expertData.displayName}
                                            onChange={(e) => setExpertData({...expertData, displayName: e.target.value})}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-sans font-bold text-white text-[11px] focus:border-blue-500 outline-none transition-all placeholder:text-white/10"
                                            placeholder="John Doe"
                                       />
                                  </div>
                                  <div className="space-y-2">
                                       <label className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest ml-1 text-left block">Short Tagline (e.g. Vedic Astrologer & Life Coach)</label>
                                       <input 
                                            type="text"
                                            value={expertData.shortBio}
                                            onChange={(e) => setExpertData({...expertData, shortBio: e.target.value})}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-sans font-bold text-white text-[11px] focus:border-blue-500 outline-none transition-all placeholder:text-white/10"
                                            placeholder="Expert in Vedic rituals and emotional healing"
                                       />
                                  </div>
                                  <div className="flex gap-4">
                                       <div className="space-y-2 flex-1">
                                            <label className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest ml-1 text-left block">Exp (Years)</label>
                                            <input 
                                                type="number"
                                                value={expertData.experience}
                                                onChange={(e) => setExpertData({...expertData, experience: e.target.value})}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-sans font-bold text-white text-[11px] focus:border-blue-500 outline-none transition-all"
                                            />
                                       </div>
                                       <div className="space-y-2 flex-1">
                                            <label className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest ml-1 text-left block">Rate (₹/min)</label>
                                            <input 
                                                type="number"
                                                value={expertData.pricePerMinute}
                                                onChange={(e) => setExpertData({...expertData, pricePerMinute: e.target.value})}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-sans font-bold text-white text-[11px] focus:border-blue-500 outline-none transition-all"
                                            />
                                       </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                       <div className="space-y-2">
                                            <label className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest ml-1 text-left block">Education</label>
                                            <input 
                                                 type="text"
                                                 value={expertData.education}
                                                 onChange={(e) => setExpertData({...expertData, education: e.target.value})}
                                                 className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-sans font-bold text-white text-[11px] focus:border-blue-500 outline-none transition-all"
                                                 placeholder="PhD in Psychology"
                                            />
                                       </div>
                                       <div className="space-y-2">
                                            <label className="text-[9px] font-sans font-bold text-white/40 uppercase tracking-widest ml-1 text-left block">Location</label>
                                            <input 
                                                 type="text"
                                                 value={expertData.location}
                                                 onChange={(e) => setExpertData({...expertData, location: e.target.value})}
                                                 className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 font-sans font-bold text-white text-[11px] focus:border-blue-500 outline-none transition-all"
                                                 placeholder="Mumbai, India"
                                            />
                                       </div>
                                  </div>
                             </div>
                        </div>

                        <div className="p-6 bg-white/2 border border-white/5 rounded-2xl space-y-6 group hover:bg-white/5 transition-all text-left">
                             <div className="flex items-center gap-4 text-white/20">
                                  <Sparkles size={18} className="text-purple-400" />
                                  <span className="text-[10px] font-sans font-black uppercase tracking-widest">Specializations & Tags</span>
                             </div>
                             <div className="flex flex-wrap gap-3">
                                  {expertData.specializations.map((spec, i) => (
                                      <div key={i} className="px-5 py-2.5 bg-purple-600/10 border border-purple-500/20 rounded-full text-[10px] font-sans font-bold text-purple-400 uppercase tracking-widest">{spec}</div>
                                  ))}
                                  <button className="px-5 py-2.5 bg-white/5 rounded-full text-[10px] font-sans font-black uppercase tracking-widest text-white/20 hover:text-white transition-all flex items-center gap-2"><Plus size={12} /> Add New</button>
                             </div>
                        </div>
                    </div>

                    {/* Right Column - Bio & Docs */}
                    <div className="space-y-6 text-left">
                        <div className="p-6 bg-white/2 border border-white/5 rounded-2xl flex-1 flex flex-col space-y-4 group hover:bg-white/5 transition-all text-left">
                             <div className="flex items-center gap-4 text-white/20 text-left">
                                  <FileText size={18} className="text-amber-400" />
                                  <span className="text-[10px] font-sans font-black uppercase tracking-widest">Expert Biography</span>
                             </div>
                             <textarea 
                                  placeholder="Describe your professional background and how you help users..."
                                  value={expertData.bio}
                                  onChange={(e) => setExpertData({...expertData, bio: e.target.value})}
                                  className="w-full flex-1 bg-black/40 border border-white/10 rounded-xl p-4 font-sans font-bold text-white/60 text-[11px] leading-relaxed focus:text-white focus:border-amber-500 outline-none transition-all resize-none min-h-[220px]"
                             />
                        </div>

                        <div className="p-6 border border-dashed border-white/10 rounded-2xl group hover:border-blue-500/20 transition-all text-center space-y-4">
                             <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                                  <Upload size={20} className="text-white/20" />
                             </div>
                             <div className="space-y-2">
                                  <h4 className="text-[10px] font-sans font-black uppercase tracking-widest">Certification Center</h4>
                                  <p className="text-[10px] font-sans font-medium text-white/20 uppercase tracking-widest leading-relaxed italic">Upload your certificates to get the <br /> verified expert checkmark.</p>
                             </div>
                             <button className="px-10 py-4 bg-white/5 hover:bg-blue-600 text-white rounded-full font-sans font-bold text-[9px] uppercase tracking-widest transition-all">Upload Documents</button>
                        </div>
                    </div>
                </div>

                <div className="pt-6 flex border-t border-white/5 justify-end">
                    <button 
                        disabled={saving}
                        onClick={handleSave}
                        className="group flex items-center gap-4 px-10 py-4 bg-blue-600 shadow-2xl shadow-blue-600/30 text-white rounded-full font-sans font-bold text-[10px] uppercase tracking-[0.4em] hover:bg-blue-500 hover:scale-105 active:scale-95 transition-all"
                    >
                         {saving ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div> : <Save size={16} className="group-hover:rotate-12 transition-transform" />}
                         {isInitialRegistration ? "Register Profile" : "Save Changes"}
                    </button>
                </div>
            </div>
        </ExpertLayout>
    );
};

export default ExpertProfile;
