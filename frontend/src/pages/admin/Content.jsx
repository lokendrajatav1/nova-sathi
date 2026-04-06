import { motion } from "framer-motion";
import { Sparkles, Plus, Image as ImageIcon, Video, FileText, Send, Trash2, Edit } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";
import React, { useState, useEffect } from "react";

/**
 * Premium Admin Content Management - Managing Daily Guidance & Mystic Media
 */
const AdminContent = () => {
    const { api } = useAuth();
    const [activeTab, setActiveTab] = useState("guidance");
    const [isAdding, setIsAdding] = useState(false);
    const [contentItems, setContentItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const categories = [
        { id: "guidance", label: "Daily Guidance", icon: Sparkles },
        { id: "media", label: "Media Library", icon: ImageIcon },
        { id: "blogs", label: "Knowledge Hub", icon: FileText }
    ];

    const fetchContent = async () => {
        try {
            setLoading(true);
            const typeMap = { guidance: 'MESSAGE', media: 'MEDIA', blogs: 'BLOG' };
            const res = await api.get(`/daily/content`, { params: { type: typeMap[activeTab] } });
            setContentItems(res.data.data);
        } catch (err) {
            console.error("🌌 [CONTENT_ERROR] Sync failed:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, [api, activeTab]);

    const handleDelete = async (id) => {
        if (!window.confirm("🌌 Confirm erasure of this cosmic message?")) return;
        try {
            await api.delete(`/daily/content/${id}`);
            fetchContent();
        } catch (err) {
            alert("❌ Erasure failed: " + (err.response?.data?.message || err.message));
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6 text-left">
                
                {/* Header Context */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 group text-left">
                    <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-colors text-left font-sans">
                        <Sparkles size={20} className="text-purple-400" />
                        <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] uppercase">Content Management</h2>
                    </div>
                    
                    <button 
                        onClick={() => setIsAdding(true)}
                        className="w-full md:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-sans font-bold text-[10px] uppercase tracking-widest transition-all transform active:scale-95 flex items-center justify-center gap-3 uppercase italic"
                    >
                        <Plus size={16} /> Add New Entry
                    </button>
                </div>

                {/* Navigation Tabs */}
                <div className="flex items-center gap-2 border-b border-white/5 pb-0.5 overflow-x-auto no-scrollbar text-left">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveTab(cat.id)}
                            className={`flex items-center gap-2.5 px-4 py-2 rounded-t-xl transition-all duration-500 border-b-2 font-sans font-bold text-[9px] uppercase tracking-widest uppercase italic ${activeTab === cat.id ? 'bg-purple-600/10 border-purple-500 text-purple-400 shadow-2xl' : 'bg-transparent border-transparent text-white/20 hover:text-white/40'}`}
                        >
                            <cat.icon size={12} />
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 gap-6">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-24 w-full bg-white/2 rounded-2xl animate-pulse"></div>
                        ))
                    ) : contentItems.length > 0 ? contentItems.map((item, idx) => (
                        <motion.div 
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-5 bg-white/2 border border-white/5 rounded-3xl group hover:bg-white/5 transition-all flex flex-col md:flex-row items-center justify-between gap-6"
                        >
                            <div className="flex items-center gap-6 flex-1">
                                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                                    <Sparkles size={20} />
                                </div>
                                <div className="space-y-1 text-left">
                                    <p className="text-lg font-light uppercase tracking-tight group-hover:text-white transition-colors italic">"{item.content}"</p>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[9px] font-sans font-black text-white/20 uppercase tracking-widest">Added by {item.author || "System"}</span>
                                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${item.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                            {item.isActive ? 'Published' : 'Draft'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 w-full md:w-auto text-left">
                                <button className="flex-1 md:flex-none p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all"><Edit size={14} className="text-white/40 group-hover:text-white mx-auto" /></button>
                                <button 
                                    onClick={() => handleDelete(item.id)}
                                    className="flex-1 md:flex-none p-2 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-all"
                                >
                                    <Trash2 size={14} className="text-rose-500/40 group-hover:text-rose-500 mx-auto" />
                                </button>
                            </div>
                        </motion.div>
                    )) : (
                        <div className="p-20 text-center border border-dashed border-white/10 rounded-[3rem] opacity-20 italic font-light tracking-[0.4em] uppercase">
                            No cosmic data found in this sector.
                        </div>
                    )}
                </div>

                {/* Protocol Info */}
                <p className="text-center mt-10 text-[9px] font-sans font-black uppercase tracking-[1em] text-white/5 italic uppercase">Content Distribution Protocol v3.0 • Synced Globally</p>
            </div>
        </AdminLayout>
    );
};

export default AdminContent;
