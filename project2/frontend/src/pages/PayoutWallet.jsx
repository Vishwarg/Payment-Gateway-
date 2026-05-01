import { useState } from "react";

export default function PayoutWallet() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const summary = { balance: "4,52,000.00", totalTopUps: "14,40,000.00", avgTopUp: "28,800.00", totalTxns: "50" };

  const mockTransactions = [
    { id: "TX_88129", collectionAmount: 50000, payinCharge: 250, amountAfter: 49750, payoutCharge: 100, topUpAmount: 49650, createdAt: "2024-03-27 10:15", topUpBy: "System_Auto" },
    { id: "TX_88130", collectionAmount: 125000, payinCharge: 625, amountAfter: 124375, payoutCharge: 150, topUpAmount: 100000, createdAt: "2024-03-26 14:20", topUpBy: "Admin_User" },
    { id: "TX_88131", collectionAmount: 75000, payinCharge: 375, amountAfter: 74625, payoutCharge: 120, topUpAmount: 74505, createdAt: "2024-03-25 09:30", topUpBy: "Auto_Settlement" },
    { id: "TX_88132", collectionAmount: 200000, payinCharge: 1000, amountAfter: 199000, payoutCharge: 200, topUpAmount: 198800, createdAt: "2024-03-24 16:45", topUpBy: "Admin_User" },
    { id: "TX_88133", collectionAmount: 35000, payinCharge: 175, amountAfter: 34825, payoutCharge: 80, topUpAmount: 34745, createdAt: "2024-03-23 11:10", topUpBy: "System_Auto" },
  ];

  const filtered = mockTransactions.filter((t) => t.id.toLowerCase().includes(search.toLowerCase()) || t.topUpBy.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="fade-in">
      <h2 className="page-title">💼 Payout Wallet</h2>

      {/* Hero */}
      <div className="hero-banner" style={{ marginBottom: "28px" }}>
        <img src="/payout_banner.png" alt="Payouts" style={{ height: "180px" }} />
        <div className="overlay">
          <p style={{ color: "var(--accent)", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>Payout Operations</p>
          <h3 style={{ color: "var(--text-white)", fontWeight: "700", fontSize: "20px" }}>Track & Manage Wallet Operations</h3>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="metrics-grid stagger" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {[
          { label: "Balance", value: `₹${summary.balance}`, color: "var(--info)", icon: "💰" },
          { label: "Total Top Ups", value: `₹${summary.totalTopUps}`, color: "var(--accent)", icon: "📈" },
          { label: "Avg Top Up", value: `₹${summary.avgTopUp}`, color: "var(--warning)", icon: "📊" },
          { label: "Total Transactions", value: summary.totalTxns, color: "#8b5cf6", icon: "🔢" },
        ].map((s, i) => (
          <div key={i} className="card" style={{ position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: "-15px", right: "-15px", width: "60px", height: "60px", borderRadius: "50%", background: s.color, opacity: 0.06, filter: "blur(12px)" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px" }}>{s.label}</p>
                <h2 style={{ fontSize: "24px", fontWeight: "800", color: s.color, marginTop: "8px" }}>{s.value}</h2>
              </div>
              <span style={{ fontSize: "24px" }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <input type="text" placeholder="🔍 Search by Transaction ID or User..." className="input" value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: 1, minWidth: "200px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input type="date" className="input" style={{ width: "160px" }} value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} />
          <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>to</span>
          <input type="date" className="input" style={{ width: "160px" }} value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} />
          <button className="btn-primary" style={{ padding: "10px 20px" }}>Filter</button>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Transaction ID</th><th>Collection Amt</th><th>Payin Charge</th><th>After Deduction</th><th>Payout Charge</th><th>Top Up Amt</th><th>Created At</th><th>Top Up By</th></tr>
          </thead>
          <tbody>
            {filtered.map((tx) => (
              <tr key={tx.id}>
                <td><span style={{ fontWeight: "600", color: "var(--accent)" }}>{tx.id}</span></td>
                <td style={{ fontWeight: "500", color: "var(--text-white)" }}>₹{tx.collectionAmount.toLocaleString()}</td>
                <td style={{ color: "var(--danger)", fontWeight: "500" }}>-₹{tx.payinCharge.toLocaleString()}</td>
                <td style={{ color: "var(--text-secondary)" }}>₹{tx.amountAfter.toLocaleString()}</td>
                <td style={{ color: "var(--warning)", fontWeight: "500" }}>-₹{tx.payoutCharge.toLocaleString()}</td>
                <td style={{ color: "var(--accent)", fontWeight: "600" }}>₹{tx.topUpAmount.toLocaleString()}</td>
                <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>{tx.createdAt}</td>
                <td><span className="badge badge-accent">{tx.topUpBy}</span></td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="8" style={{ textAlign: "center", padding: "48px", color: "var(--text-muted)" }}>📭 No transactions found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
