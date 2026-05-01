import { useEffect, useState, useRef } from "react";
import KPIcard from "../components/KPICard";
import ChartsRow from "./ChartsRow";
import TransactionsTable from "../components/TransactionsTable";
import Filters from "../components/Filters";

// Animated counter hook
function useCounter(target, duration = 1200) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    let start = 0;
    const step = (timestamp) => {
      if (!ref.current) ref.current = timestamp;
      const progress = Math.min((timestamp - ref.current) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    ref.current = null;
    requestAnimationFrame(step);
  }, [target, duration]);
  return count;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => res.json())
      .then((res) => { setData(res); setFiltered(res.transactions); })
      .catch(() => { setData({ transactions: [] }); setFiltered([]); });
  }, []);

  const handleFilter = ({ status, methods, dateType, startDate, endDate }) => {
    if (!data) return;
    let temp = data.transactions || [];
    if (status) temp = temp.filter((t) => t.status === status);
    if (methods?.length) temp = temp.filter((t) => methods.includes(t.method));
    if (dateType === "custom" && startDate && endDate) {
      temp = temp.filter((t) => new Date(t.date) >= new Date(startDate) && new Date(t.date) <= new Date(endDate));
    }
    setFiltered(temp);
  };

  const totalTransactions = filtered.length;
  const successCount = filtered.filter((t) => t.status === "Success").length;
  const failedCount = filtered.filter((t) => t.status === "Failed").length;
  const pendingCount = filtered.filter((t) => t.status === "Pending").length;
  const successRate = totalTransactions ? Math.round((successCount / totalTransactions) * 100) : 0;
  const totalAmount = filtered.reduce((sum, t) => sum + t.amount, 0);

  const animTx = useCounter(totalTransactions);
  const animRate = useCounter(successRate);
  const animRev = useCounter(totalAmount);

  if (!data) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px", animation: "float 2s ease-in-out infinite" }}>📊</div>
        <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>Loading dashboard data...</p>
        <div className="progress-bar" style={{ width: "200px", marginTop: "16px" }}>
          <div className="progress-fill" style={{ width: "60%", animation: "shimmer 2s infinite" }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      {/* Hero Banner */}
      <div className="hero-banner">
       <img src="/payout_banner.png" alt="Payouts" style={{ height: "180px" }} />
        <div className="overlay">
          <h2 style={{ fontSize: "26px", fontWeight: "800", color: "var(--text-white)", marginBottom: "6px" }}>
            Welcome to paPAYaa Dashboard
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
            
          </p>
        </div>
      </div>

      {/* KPI Cards with animated counters */}
      <div className="metrics-grid stagger">
        <KPIcard title="Total Transactions" value={animTx} icon="💳" color="var(--accent)" />
        <KPIcard title="Success Rate" value={`${animRate}%`} icon="✅" color="var(--success)" />
        <KPIcard title="Total Revenue" value={`₹${animRev.toLocaleString()}`} icon="💰" color="var(--info)" />
        <KPIcard title="Failed" value={failedCount} icon="⚠️" color="var(--danger)" />
      </div>

      {/* Quick Stats Bar */}
      <div className="card-flat" style={{ marginBottom: "24px", display: "flex", gap: "40px", padding: "20px 28px", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.8px", fontWeight: "600" }}>Success</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px" }}>
            <div className="progress-bar" style={{ width: "120px" }}>
              <div className="progress-fill" style={{ width: `${successRate}%` }} />
            </div>
            <span style={{ color: "var(--accent)", fontWeight: "700", fontSize: "14px" }}>{successRate}%</span>
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.8px", fontWeight: "600" }}>Pending</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px" }}>
            <div className="progress-bar" style={{ width: "120px" }}>
              <div className="progress-fill" style={{ width: `${totalTransactions ? (pendingCount/totalTransactions)*100 : 0}%`, background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" }} />
            </div>
            <span style={{ color: "var(--warning)", fontWeight: "700", fontSize: "14px" }}>{pendingCount}</span>
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.8px", fontWeight: "600" }}>Failed</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px" }}>
            <div className="progress-bar" style={{ width: "120px" }}>
              <div className="progress-fill" style={{ width: `${totalTransactions ? (failedCount/totalTransactions)*100 : 0}%`, background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)" }} />
            </div>
            <span style={{ color: "var(--danger)", fontWeight: "700", fontSize: "14px" }}>{failedCount}</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "6px" }}>
          <span className="live-dot" />
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Updated just now</span>
        </div>
      </div>

      {/* Filters */}
      <div className="card-flat" style={{ marginBottom: "24px" }}>
        <h4 style={{ marginBottom: "14px", fontWeight: "600", color: "var(--text-white)", fontSize: "15px" }}>🔎 Filters</h4>
        <Filters onFilter={handleFilter} />
      </div>

      {/* Charts */}
      <div style={{ marginBottom: "24px" }}>
        <ChartsRow data={filtered} />
      </div>

      {/* Transactions Table */}
      <div className="card-flat">
        <h4 style={{ marginBottom: "16px", fontWeight: "600", color: "var(--text-white)", fontSize: "15px" }}>📋 Recent Transactions</h4>
        <TransactionsTable transactions={filtered} />
      </div>
    </div>
  );
}