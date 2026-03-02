import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { 
  History, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  ChevronDown,
  ShoppingBag,
  User,
  Menu,
  Check,
  TrendingUp,
  TrendingDown,
  Wallet,
  AlertCircle
} from "lucide-react";
import Navbar from "../component/Navbar";
import Footer from "../component/Footer";



const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Stats calculation based solely on fetched data
  const totalInflow = transactions
    .filter(t => t.type === "credit")
    .reduce((acc, curr) => acc + curr.amount, 0);
    
  const totalOutflow = transactions
    .filter(t => t.type === "debit")
    .reduce((acc, curr) => acc + curr.amount, 0);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getApiUrl = () => {
    if (typeof window !== 'undefined' && window.process?.env?.VITE_API_URL) {
      return window.process.env.VITE_API_URL;
    }
    return "http://localhost:4001";
  };

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    const API = getApiUrl();
    const token = localStorage.getItem("userToken");

    try {
      if (!token) throw new Error("Unauthorized: No session token found.");

      const res = await axios.get(`${API}/api/wallet`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000 
      });

      // Expected structure: res.data.wallet.transactions
      const data = res.data?.wallet?.transactions || [];
      setTransactions(data);
    } catch (err) {
      console.error("Fetch Error:", err.message);
      setError(err.message === "timeout of 8000ms exceeded" 
        ? "Network Timeout: Server is taking too long to respond." 
        : err.message);
      setTransactions([]); // Ensure state is cleared on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  const filteredTransactions = sortedTransactions.filter((txn) => {
    if (filterType === "all") return true;
    return txn.type === filterType;
  });

  const filterOptions = [
    { id: "all", label: "All Activity" },
    { id: "credit", label: "Assets Inflow" },
    { id: "debit", label: "Assets Outflow" }
  ];

  if (loading) {
    return (
      <div className="h-screen bg-[#050505] flex flex-col items-center justify-center gap-4">
        <RefreshCw className="text-zinc-500 animate-spin" size={32} />
        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.4em]">Establishing Secure Connection...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col font-sans selection:bg-white selection:text-black">
      <Navbar />

      <main className="max-w-[1400px] w-full mx-auto px-6 pt-32 pb-20 grow">
        
        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400">
            <AlertCircle size={18} />
            <p className="text-[10px] font-bold uppercase tracking-widest">{error}</p>
            <button 
              onClick={fetchTransactions}
              className="ml-auto bg-red-500/20 hover:bg-red-500/30 px-4 py-1 rounded-full text-[9px] transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {/* SMART CARDS SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="relative group overflow-hidden bg-emerald-500/5 border border-emerald-500/10 rounded-4xl p-8 hover:bg-emerald-500/10 transition-all duration-500">
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity text-emerald-500">
              <TrendingUp size={120} />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-500/70 mb-4">Total Assets Inflow</p>
              <h2 className="text-3xl font-bold tracking-tighter text-emerald-500">
                ₹{totalInflow.toLocaleString("en-IN")}
              </h2>
              <div className="mt-6 flex items-center gap-2 text-emerald-500/50">
                <ArrowDownLeft size={12} />
                <span className="text-[9px] font-bold uppercase tracking-widest">Verified Inflow</span>
              </div>
            </div>
          </div>

          <div className="relative group overflow-hidden bg-red-500/5 border border-red-500/10 rounded-4xl p-8 hover:bg-red-500/10 transition-all duration-500">
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity text-red-500">
              <TrendingDown size={120} />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-500/70 mb-4">Total Assets Outflow</p>
              <h2 className="text-3xl font-bold tracking-tighter text-red-500">
                ₹{totalOutflow.toLocaleString("en-IN")}
              </h2>
              <div className="mt-6 flex items-center gap-2 text-red-500/50">
                <ArrowUpRight size={12} />
                <span className="text-[9px] font-bold uppercase tracking-widest">Verified Outflow</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="flex items-center gap-4">
            <div className="h-px w-12 bg-zinc-800" />
            <h1 className="text-xl md:text-2xl font-bold uppercase tracking-widest text-white">
              Transaction History
            </h1>
          </div>

          <div className="relative w-full md:w-64" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full flex items-center justify-between px-6 py-4 bg-zinc-900/50 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] text-white hover:border-white/30 transition-all"
            >
              <span>{filterOptions.find(opt => opt.id === filterType).label}</span>
              <ChevronDown size={14} className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-full bg-[#0d0d0d] border border-white/10 rounded-2xl shadow-2xl z-40 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                {filterOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => {
                      setFilterType(option.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-6 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                      filterType === option.id 
                      ? "text-white bg-white/5" 
                      : "text-zinc-500 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {option.label}
                    {filterType === option.id && <Check size={12} className="text-white" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-zinc-900/10 border border-white/5 rounded-[2.5rem] p-6 md:p-10 overflow-hidden shadow-2xl relative">
          <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <History size={18} className="text-zinc-500" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.4em] text-white">
                Detailed Records
              </h3>
            </div>
            <div className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
              {filteredTransactions.length} Cycles Logged
            </div>
          </div>

          <div className="max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredTransactions.length === 0 ? (
              <div className="py-32 text-center">
                <p className="text-zinc-700 uppercase text-[10px] tracking-widest font-bold mb-2">No recorded activity</p>
                <p className="text-zinc-800 text-[8px] uppercase tracking-tighter">Sync with ledger to refresh data</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 pb-8">
                {filteredTransactions.map((txn, index) => (
                  <div
                    key={index}
                    className="group flex justify-between items-center p-6 rounded-3xl bg-white/2 border border-transparent hover:border-white/5 hover:bg-white/4 transition-all"
                  >
                    <div className="flex items-center gap-5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                          txn.type === "credit"
                            ? "bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500/20"
                            : "bg-red-500/10 text-red-500 group-hover:bg-red-500/20"
                        }`}
                      >
                        {txn.type === "credit" ? (
                          <ArrowDownLeft size={20} />
                        ) : (
                          <ArrowUpRight size={20} />
                        )}
                      </div>
                      <div>
                        <p className="text-[11px] font-black text-white uppercase tracking-wider mb-1">
                          {txn.type === "credit" ? "Asset Inflow" : "Asset Outflow"}
                        </p>
                        <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-tighter">
                          {new Date(txn.date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-lg font-bold tracking-tight ${
                          txn.type === "credit" ? "text-emerald-500" : "text-white"
                        }`}
                      >
                        {txn.type === "credit" ? "+" : "-"} ₹
                        {(txn.amount || 0).toLocaleString("en-IN")}
                      </p>
                      <p className="text-[8px] text-zinc-600 uppercase tracking-widest font-bold mt-1">
                        Verified
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-[#050505]/40 to-transparent pointer-events-none rounded-b-[2.5rem]" />
        </div>
      </main>

      <Footer />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          margin-bottom: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-in-from-top-2 {
          from { transform: translateY(-0.5rem); }
          to { transform: translateY(0); }
        }
        .animate-in {
          animation: fade-in 0.2s ease-out, slide-in-from-top-2 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default TransactionHistory;