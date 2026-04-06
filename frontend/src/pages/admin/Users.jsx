import React, { useState, useEffect } from "react";
import { Users as UsersIcon, Search, Filter, MoreVertical, MessageCircle, Wallet, Shield, Ban, CheckCircle } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";

/**
 * Premium Admin Soul Seeker Management - High-Fidelity User Directory
 */
const AdminUsers = () => {
    const { api } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const res = await api.get("/admin/users");
                setUsers(res.data.data);
            } catch (err) {
                console.error("🌌 [USER_DIRECTORY_ERROR]", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, [api]);

    return (
        <AdminLayout>
            <div className="space-y-6 text-left">
                
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 group text-left">
                    <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-colors text-left">
                        <UsersIcon size={20} className="text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.3)]" />
                        <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] uppercase">User Directory</h2>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="flex bg-white/5 border border-white/5 rounded-xl px-4 py-1.5 items-center gap-3 flex-1 md:w-72 group focus-within:border-blue-500/40">
                            <Search className="w-4 h-4 text-white/20 group-focus-within:text-blue-500" />
                            <input 
                                type="text" 
                                placeholder="Search by name or phone..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="bg-transparent border-none outline-none text-[9px] font-sans font-black uppercase tracking-widest w-full placeholder:text-white/10 italic" 
                            />
                        </div>
                    </div>
                </div>

                {/* Desktop Data Grid */}
                <div className="hidden md:block p-3 bg-white/2 border border-white/5 rounded-xl overflow-hidden shadow-2xl text-left">
                    <table className="w-full text-left border-separate border-spacing-y-2">
                        <thead>
                            <tr className="text-[8px] font-sans font-black uppercase tracking-[0.4em] text-white/20 uppercase">
                                <th className="px-4 pb-2">User Details</th>
                                <th className="px-4 pb-2">Role</th>
                                <th className="px-4 pb-2">Balance</th>
                                <th className="px-4 pb-2">Status</th>
                                <th className="px-4 pb-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="p-10 text-center opacity-20 italic text-[10px] uppercase font-sans tracking-widest">Scanning Souls Hub...</td>
                                </tr>
                            ) : users.map((u) => (
                                <tr key={u.id} className="group/row transition-all duration-500 text-left">
                                    <td className="px-3 py-2 bg-white/2 border border-white/5 border-r-0 rounded-l-lg group-hover/row:bg-white/5 group-hover/row:border-blue-500/20 transition-all text-left">
                                        <div className="flex items-center gap-4 text-left">
                                            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 overflow-hidden relative shrink-0">
                                                <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}&background=3B82F6&color=FFFFFF`} className="w-full h-full object-cover grayscale group-hover/row:grayscale-0 transition-grayscale duration-700 font-sans" />
                                            </div>
                                            <div className="flex flex-col text-left">
                                                <span className="text-xs font-light uppercase tracking-tight group-hover/row:text-white transition-colors">{u.name || "Anonymous User"}</span>
                                                <span className="text-[8px] font-sans font-bold text-white/20 uppercase tracking-widest group-hover/row:text-blue-400 transition-colors uppercase italic">{u.phone}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 group-hover/row:bg-white/5 group-hover/row:border-blue-500/20 transition-all text-left">
                                        <div className="flex items-center gap-2 text-left">
                                            <Shield size={10} className={u.role === 'ADMIN' ? 'text-purple-400' : 'text-blue-400'} />
                                            <span className="text-[9px] font-sans font-black uppercase tracking-widest uppercase">{u.role}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 group-hover/row:bg-white/5 group-hover/row:border-blue-500/20 transition-all text-left">
                                        <div className="flex items-center gap-2 text-left">
                                            <Wallet size={10} className="text-emerald-400" />
                                            <span className="text-[9px] font-sans font-bold text-white uppercase tracking-widest">₹{u.wallet?.balance || 0}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 group-hover/row:bg-white/5 group-hover/row:border-blue-500/20 transition-all text-left">
                                        <div className="flex items-center gap-2 text-left">
                                            <div className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                                            <span className="text-[8px] font-sans font-bold uppercase tracking-widest text-white/40 uppercase italic">{u.isActive ? "Online" : "Offline"}</span>
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border border-white/5 border-l-0 rounded-r-lg group-hover/row:bg-white/5 group-hover/row:border-blue-500/20 group-hover/row:text-white text-white/20 text-right transition-all">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-blue-600/10 hover:text-blue-400 transition-all"><MessageCircle size={14} /></button>
                                            <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-rose-600/10 hover:text-rose-500 transition-all"><Ban size={14} /></button>
                                            <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 hover:text-white transition-all"><MoreVertical size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Identity Stack */}
                <div className="md:hidden space-y-4 text-left">
                    {loading ? (
                         <div className="p-10 text-center opacity-20 italic font-light tracking-widest uppercase text-[10px]">Scanning Souls Hub...</div>
                    ) : users.map((u) => (
                        <div key={u.id} className="p-4 bg-white/2 border border-white/5 rounded-xl space-y-3 group active:scale-[0.98] transition-all text-left">
                            <div className="flex items-center justify-between text-left">
                                <div className="flex items-center gap-3 text-left">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 overflow-hidden shrink-0">
                                        <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}&background=3B82F6&color=FFFFFF`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all font-sans" />
                                    </div>
                                    <div className="flex flex-col text-left">
                                        <span className="text-sm font-medium text-white">{u.name || "Anonymous"}</span>
                                        <span className="text-[8px] font-sans font-bold text-white/20 uppercase tracking-widest uppercase italic">{u.phone}</span>
                                    </div>
                                </div>
                                <div className={`px-2 py-0.5 rounded-lg text-[8px] font-sans font-black uppercase tracking-widest border ${u.role === 'ADMIN' ? 'border-purple-500/20 text-purple-400' : 'border-blue-500/20 text-blue-400'} uppercase italic`}>
                                    {u.role}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/5">
                                <div className="flex flex-col gap-0.5 text-left">
                                    <span className="text-[7px] font-sans font-bold text-white/20 uppercase tracking-widest uppercase">Balance</span>
                                    <span className="text-xs font-bold text-emerald-400">₹{u.wallet?.balance || 0}</span>
                                </div>
                                <div className="flex flex-col gap-0.5 text-right">
                                    <span className="text-[7px] font-sans font-bold text-white/20 uppercase tracking-widest uppercase">Status</span>
                                    <div className="flex items-center justify-end gap-1.5">
                                        <div className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                                        <span className="text-[8px] font-sans font-black text-white/40 uppercase italic">{u.isActive ? "Online" : "Offline"}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/5">
                                <button className="flex-1 py-1.5 bg-white/5 border border-white/5 rounded-lg flex items-center justify-center text-white/20"><MessageCircle size={14} /></button>
                                <button className="flex-1 py-1.5 bg-white/5 border border-white/5 rounded-lg flex items-center justify-center text-rose-500/20"><Ban size={14} /></button>
                                <button className="flex-1 py-1.5 bg-white/10 border border-white/5 rounded-lg flex items-center justify-center text-white/40"><MoreVertical size={14} /></button>
                            </div>
                        </div>
                    ))}
                </div>

                <p className="text-center text-[10px] font-sans font-black uppercase tracking-[1em] text-white/5 italic uppercase">User Management Protocol Active • Section v2.4</p>
            </div>
        </AdminLayout>
    );
};

export default AdminUsers;
