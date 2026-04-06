import React, { useState, useEffect } from "react";
import { ShieldCheck, ArrowLeft, Clock, FileText, CheckCircle, XCircle, Search, Filter, Mail, Phone, MapPin, Sparkles } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";

/**
 * Premium Admin Expert Verification Sanctuary - Dynamic Documentation Review Hub
 */
const ExpertVerifications = () => {
    const { api } = useAuth();
    const [pendingExperts, setPendingExperts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const fetchPendingRitual = async () => {
        try {
            setLoading(true);
            const res = await api.get("/admin/experts/pending");
            setPendingExperts(res.data.data);
        } catch (err) {
            console.error("🌌 [VERIFY_ERROR] Failed to fetch pending experts:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingRitual();
    }, [api]);

    const handleApproval = async (expertId) => {
        const commission = prompt("Enter Platform Commission % (default 30):", "30");
        if (commission === null) return;

        try {
            setProcessingId(expertId);
            await api.patch(`/admin/experts/${expertId}/approve`, {
                commissionPercent: parseFloat(commission)
            });
            alert("✨ Divine Status Granted. Expert has been notified.");
            fetchPendingRitual(); // Refresh the queue
        } catch (err) {
            alert("❌ Ritual failed: " + (err.response?.data?.message || err.message));
        } finally {
            setProcessingId(null);
        }
    };

    const filteredExperts = pendingExperts.filter(e => 
        e.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.user?.phone?.includes(searchTerm)
    );

    return (
        <AdminLayout>
            <div className="space-y-6 text-left">
                
                {/* Search & Filter Matrix */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 group text-left">
                    <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-colors text-left">
                        <ShieldCheck size={20} className="text-purple-400" />
                        <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] uppercase">Expert Verification Management</h2>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="flex bg-white/5 border border-white/5 rounded-xl px-4 py-1.5 items-center gap-3 flex-1 md:w-72 group focus-within:border-purple-500/40">
                            <Search className="w-4 h-4 text-white/20 group-focus-within:text-purple-500" />
                            <input 
                                type="text" 
                                placeholder="Search by name or phone..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none outline-none text-[9px] font-sans font-black uppercase tracking-widest w-full placeholder:text-white/10 italic" 
                            />
                        </div>
                        <button className="w-8 h-8 bg-white/5 border border-white/5 rounded-lg flex items-center justify-center text-white/20 hover:text-white transition-all"><Filter size={14} /></button>
                    </div>
                </div>

                {/* Queue Stack */}
                <div className="grid grid-cols-1 gap-4 text-left">
                    {loading ? (
                        <div className="p-20 text-center space-y-4">
                             <div className="w-12 h-12 bg-purple-500/10 rounded-full animate-ping mx-auto"></div>
                             <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/20 uppercase">Scanning Document Vaults...</p>
                        </div>
                    ) : filteredExperts.length > 0 ? filteredExperts.map((expert) => (
                        <div key={expert.id} className="p-4 bg-[#0A0A0A] border border-white/5 rounded-xl group hover:border-purple-500/20 hover:bg-white/5 transition-all duration-700 shadow-2xl relative overflow-hidden text-left">
                            <div className="absolute top-0 right-0 w-[40vw] h-[40vh] bg-purple-900/5 rounded-full blur-[120px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            
                            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 md:gap-8 relative z-10 text-left">
                                {/* Profile Sidebar */}
                                <div className="w-full lg:w-56 flex flex-col items-center lg:items-start space-y-4 border-b lg:border-b-0 lg:border-r border-white/5 pb-4 lg:pb-0 lg:pr-6 text-left">
                                     <div className="w-20 h-20 rounded-xl border border-white/10 overflow-hidden p-1 shadow-2xl relative">
                                          <img src={expert.user.avatar || `https://ui-avatars.com/api/?name=${expert.user.name}&background=6D28D9&color=FFFFFF`} className="w-full h-full rounded-xl grayscale group-hover:grayscale-0 transition-grayscale duration-1000 font-sans" />
                                          <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-[#0A0A0A] shadow-2xl ${expert.status === 'PENDING' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                                     </div>
                                     <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-0.5">
                                          <h3 className="text-lg font-light uppercase tracking-tight group-hover:text-white">{expert.user.name}</h3>
                                          <span className="text-[9px] font-sans font-black text-purple-400 uppercase tracking-widest italic">{expert.specialization || "Expert"} • {expert.experience || "Professional"}</span>
                                     </div>
                                     <div className="space-y-2 w-full text-left">
                                          <div className="flex items-center gap-3 text-[8px] font-sans font-bold text-white/20 uppercase tracking-[0.2em] break-all"><Mail size={10} className="text-purple-400 opacity-40 shrink-0" /> {expert.user.email || "No Email"}</div>
                                          <div className="flex items-center gap-3 text-[8px] font-sans font-bold text-white/20 uppercase tracking-[0.2em]"><Phone size={10} className="text-purple-400 opacity-40 shrink-0" /> {expert.user.phone}</div>
                                          <div className="flex items-center gap-3 text-[8px] font-sans font-bold text-white/20 uppercase tracking-[0.2em]"><MapPin size={10} className="text-purple-400 opacity-40 shrink-0" /> {expert.location || "Earth Sanctuary"}</div>
                                     </div>
                                </div>

                                {/* Doc Sanctuary Hub */}
                                <div className="flex-1 w-full space-y-4 md:space-y-6 text-left">
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                          <div className="space-y-3 text-left">
                                               <h4 className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-white/20 uppercase">Uploaded Documents</h4>
                                               <div className="space-y-2">
                                                    {expert.documents?.length > 0 ? expert.documents.map((doc) => (
                                                        <div key={doc.id} className="p-2 border border-white/5 rounded-lg flex items-center justify-between group/doc hover:bg-white/5 transition-all">
                                                             <div className="flex items-center gap-2 overflow-hidden">
                                                                  <FileText size={14} className="text-purple-400 opacity-40 group-hover/doc:opacity-100 transition-opacity shrink-0" />
                                                                  <span className="text-[10px] font-medium text-white/60 tracking-wide truncate">{doc.type || "Certificate"}</span>
                                                             </div>
                                                             <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="text-[8px] font-sans font-bold text-purple-400 hover:text-white uppercase tracking-widest transition-all shrink-0 uppercase">View</a>
                                                        </div>
                                                    )) : (
                                                        <div className="p-6 border border-dashed border-white/5 rounded-lg text-center opacity-20 text-[8px] font-sans font-black uppercase tracking-widest uppercase">No artifacts provided</div>
                                                    )}
                                               </div>
                                          </div>
                                          
                                          <div className="space-y-3 text-left">
                                               <h4 className="text-[9px] font-sans font-black uppercase tracking-[0.4em] text-white/20 uppercase">Verification Notes</h4>
                                               <div className="p-4 bg-white/2 border border-white/5 rounded-xl h-full min-h-[100px] flex items-center justify-center text-center">
                                                    <p className="text-[9px] font-sans font-bold text-white/10 uppercase tracking-[0.3em] leading-loose italic uppercase">Awaiting document inspection by administrative personnel. <br className="hidden md:block" /> Check for certificate authenticity.</p>
                                               </div>
                                          </div>
                                     </div>

                                     {/* Decision Sanctuary Actions */}
                                     <div className="pt-4 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                                          <div className="flex items-center gap-3 text-white/20">
                                               <Clock size={14} />
                                               <span className="text-[8px] font-sans font-bold uppercase tracking-[0.3em] uppercase">Applied: {new Date(expert.createdAt).toLocaleDateString()}</span>
                                          </div>
                                          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                                               <button className="w-full sm:w-auto px-6 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500 text-white rounded-xl font-sans font-bold text-[9px] uppercase tracking-widest transition-all shadow-2xl uppercase italic">Reject</button>
                                               <button 
                                                    disabled={processingId === expert.id}
                                                    onClick={() => handleApproval(expert.id)}
                                                    className="w-full sm:w-auto px-6 py-2 bg-emerald-600 shadow-2xl shadow-emerald-600/10 hover:bg-emerald-500 text-white rounded-xl font-sans font-bold text-[9px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 uppercase italic"
                                                >
                                                    {processingId === expert.id ? <div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin"></div> : <Sparkles size={14} />}
                                                    Grant Approval
                                               </button>
                                          </div>
                                     </div>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="p-40 text-center border border-dashed border-white/5 rounded-[4rem] group hover:border-purple-500/20 transition-all duration-700">
                             <h3 className="text-3xl font-light uppercase tracking-widest text-white/5 group-hover:text-purple-400 transition-colors">The Vault is Aligned</h3>
                             <p className="text-[10px] font-sans font-black uppercase tracking-[0.5em] text-white/5 mt-6 group-hover:text-white/20 transition-colors">All soul guides have been verified for this cosmic cycle.</p>
                        </div>
                    )}
                </div>

                <p className="text-center mt-10 text-[10px] font-sans font-black uppercase tracking-[1em] text-white/5 italic uppercase">Cosmic Expert Stewardship Protocol v9.2 • Integrity Section</p>
            </div>
        </AdminLayout>
    );
};

export default ExpertVerifications;
