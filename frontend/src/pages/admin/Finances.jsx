import React, { useState, useEffect } from "react";
import { CreditCard, TrendingUp, ArrowUpRight, ArrowDownLeft, Search, Filter, Download } from "lucide-react";
import AdminLayout from "../../components/AdminLayout";
import { useAuth } from "../../context/AuthContext";

/**
 * Premium Admin Financial Sanctuary - The Ledger of Cosmic Energy
 */
const AdminFinances = () => {
    const { api } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [financeStats, setFinanceStats] = useState([
        { label: "Total Recharged", value: "...", icon: ArrowUpRight, color: "text-emerald-400" },
        { label: "Total Usage", value: "...", icon: ArrowDownLeft, color: "text-rose-400" },
        { label: "Net Sanctuary Purity", value: "...", icon: TrendingUp, color: "text-purple-400" }
    ]);

    useEffect(() => {
        const fetchFinances = async () => {
            try {
                setLoading(true);
                const res = await api.get("/admin/transactions");
                const { transactions: txData, stats } = res.data.data;
                setTransactions(txData);
                setFinanceStats([
                    { label: "Total Transactions", value: stats._count.id.toString(), icon: ArrowUpRight, color: "text-emerald-400" },
                    { label: "Total Volume", value: `₹${stats._sum.amount || 0}`, icon: ArrowDownLeft, color: "text-rose-400" },
                    { label: "Net Movement", value: `₹${stats._sum.amount || 0}`, icon: TrendingUp, color: "text-purple-400" }
                ]);
            } catch (err) {
                console.error("🌌 [FINANCE_ERROR]", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFinances();
    }, [api]);

    return (
        <AdminLayout>
            <div className="space-y-6 text-left">
                
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 group text-left">
                    <div className="flex items-center gap-4 text-white/40 group-hover:text-white transition-colors text-left">
                        <CreditCard size={20} className="text-emerald-400" />
                        <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.4em] uppercase">Transaction History</h2>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button className="px-4 py-1.5 bg-white/5 border border-white/5 rounded-xl flex items-center gap-3 text-[9px] font-sans font-bold uppercase tracking-widest text-white/40 hover:bg-white/10 hover:text-white transition-all uppercase italic">
                            <Download size={14} /> Export Report
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    {financeStats.map((stat) => (
                        <div key={stat.label} className="p-4 bg-white/2 border border-white/5 rounded-xl flex flex-col gap-2 group hover:bg-white/5 transition-all text-left">
                            <div className="flex items-center justify-between text-white/20 group-hover:text-white transition-colors text-left">
                                <span className="text-[9px] font-sans font-black uppercase tracking-widest uppercase">{stat.label}</span>
                                <stat.icon size={14} className={stat.color} />
                            </div>
                            <div className="text-xl font-bold tracking-tight uppercase">{stat.value}</div>
                        </div>
                    ))}
                </div>

                {/* Desktop Data Grid */}
                <div className="hidden md:block p-3 bg-white/2 border border-white/5 rounded-xl overflow-hidden text-left">
                    <table className="w-full text-left border-separate border-spacing-y-2">
                        <thead>
                            <tr className="text-[8px] font-sans font-black uppercase tracking-[0.4em] text-white/20 uppercase">
                                <th className="px-4 pb-2">Transaction ID</th>
                                <th className="px-4 pb-2">User</th>
                                <th className="px-4 pb-2">Type</th>
                                <th className="px-4 pb-2">Amount</th>
                                <th className="px-4 pb-2 text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx) => (
                                <tr key={tx.id} className="group/row text-left">
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 border-l rounded-l-lg group-hover/row:bg-white/5 transition-all text-left">
                                        <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-white/40 uppercase italic">{tx.id}</span>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 group-hover/row:bg-white/5 transition-all text-xs font-light uppercase tracking-tight text-left">
                                        {tx.wallet?.user?.name || "Anonymous"}
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 group-hover/row:bg-white/5 transition-all text-left">
                                        <div className={`text-[9px] font-sans font-black uppercase tracking-widest ${tx.type === 'RECHARGE' ? 'text-emerald-400' : 'text-purple-400'} uppercase`}>
                                            {tx.type}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 group-hover/row:bg-white/5 transition-all text-left font-sans">
                                        <span className="font-bold text-sm">₹{tx.amount}</span>
                                    </td>
                                    <td className="px-3 py-2 bg-white/2 border-y border-white/5 border-r rounded-r-lg group-hover/row:bg-white/5 transition-all text-right text-[9px] font-sans font-bold uppercase tracking-widest text-white/20 uppercase italic">
                                        {tx.date}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Transaction Stack */}
                <div className="md:hidden space-y-4 text-left">
                    {transactions.map((tx) => (
                        <div key={tx.id} className="p-3 bg-white/2 border border-white/5 rounded-xl space-y-3 group active:scale-[0.98] transition-all text-left">
                            <div className="flex items-center justify-between text-left">
                                <span className="text-[7px] font-sans font-black text-white/20 uppercase tracking-widest uppercase italic">{tx.id}</span>
                                <span className="text-[7px] font-sans font-bold text-white/10 uppercase tracking-widest uppercase italic">{tx.date}</span>
                            </div>
                            <div className="flex items-center justify-between pt-1.5 text-left">
                                <span className="text-xs font-light text-white uppercase tracking-tight">{tx.wallet?.user?.name || "Anonymous"}</span>
                                <div className={`px-2 py-0.5 rounded-lg text-[8px] font-sans font-black uppercase tracking-widest border ${tx.type === 'RECHARGE' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5' : 'border-purple-500/20 text-purple-400 bg-purple-500/5'} uppercase italic`}>
                                    {tx.type}
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-1.5 border-t border-white/5 text-left">
                                <span className="text-[7px] font-sans font-bold text-white/20 uppercase tracking-widest uppercase">Amount</span>
                                <span className={`text-lg font-bold ${tx.type === 'RECHARGE' ? 'text-emerald-400' : 'text-white'} font-sans`}>₹{tx.amount}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminFinances;
