import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function PayoutTransactions() {
  const [search, setSearch] = useState("");
  const [activeMerchant, setActiveMerchant] = useState(null);

  const mockMerchants = [
    { id: "M001", name: "AA", initiatedTotal: 500000, successAmt: 450000, failedAmt: 10000, pendingAmt: 40000, initiatedCommission: 5000, initiatedGet: 495000, netPayable: 490000, totalPayoutsCount: 1250, pendingCount: 45, failureCount: 12 },
    { id: "M002", name: "BB", initiatedTotal: 300000, successAmt: 290000, failedAmt: 5000, pendingAmt: 5000, initiatedCommission: 3000, initiatedGet: 297000, netPayable: 295000, totalPayoutsCount: 880, pendingCount: 15, failureCount: 4 },
    { id: "M003", name: "CC", initiatedTotal: 150000, successAmt: 140000, failedAmt: 8000, pendingAmt: 2000, initiatedCommission: 1500, initiatedGet: 148500, netPayable: 145000, totalPayoutsCount: 320, pendingCount: 5, failureCount: 8 },
    { id: "M004", name: "DD", initiatedTotal: 720000, successAmt: 700000, failedAmt: 12000, pendingAmt: 8000, initiatedCommission: 7200, initiatedGet: 712800, netPayable: 705000, totalPayoutsCount: 2100, pendingCount: 22, failureCount: 6 },
  ];

  const filtered = mockMerchants.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  // Chart data for detail panel
  const chartData = activeMerchant ? [
    { name: "Success", value: activeMerchant.successAmt / 1000 },
    { name: "Failed", value: activeMerchant.failedAmt / 1000 },
    { name: "Pending", value: activeMerchant.pendingAmt / 1000 },
  ] : [];

  const tt = { backgroundColor: "#111127", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", color: "#e8e8ef" };

  return (
    <div className="fade-in">
      <h2 className="page-title">🔄 Payout Transactions</h2>

      {/* Hero Banner */}
      <div className="hero-banner" style={{ marginBottom: "28px" }}>
        <img src="/payout_banner.png" alt="Payouts" style={{ height: "160px" }} />
        <div className="overlay">
          <p style={{ color: "var(--accent)", fontWeight: "600", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>Macro Reports</p>
          <h3 style={{ color: "var(--text-white)", fontWeight: "700", fontSize: "20px" }}>Merchant-wise Payout Analysis</h3>
        </div>
      </div>

      <div className="filter-bar">
        <input type="text" placeholder="🔍 Search by Merchant Name..." className="input" value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: 1, minWidth: "200px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <input type="date" className="input" style={{ width: "160px" }} />
          <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>to</span>
          <input type="date" className="input" style={{ width: "160px" }} />
          <button className="btn-primary" style={{ padding: "10px 20px" }}>Filter</button>
        </div>
      </div>

      <div className="table-wrap" style={{ marginBottom: "24px" }}>
        <table>
          <thead>
            <tr><th>Full Name</th><th>Initiated Total</th><th>Success</th><th>Failed Amt</th><th>Pending Amt</th><th>Commission</th><th>Get Amt</th><th>Net Payable</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} style={{ background: activeMerchant?.id === m.id ? "var(--accent-soft)" : "transparent" }}>
                <td style={{ fontWeight: "600", color: "var(--text-white)" }}>{m.name}</td>
                <td style={{ fontWeight: "500" }}>₹{m.initiatedTotal.toLocaleString()}</td>
                <td><span className="badge badge-success">₹{m.successAmt.toLocaleString()}</span></td>
                <td><span className="badge badge-danger">₹{m.failedAmt.toLocaleString()}</span></td>
                <td><span className="badge badge-warning">₹{m.pendingAmt.toLocaleString()}</span></td>
                <td style={{ color: "var(--text-muted)" }}>₹{m.initiatedCommission.toLocaleString()}</td>
                <td style={{ color: "var(--text-secondary)" }}>₹{m.initiatedGet.toLocaleString()}</td>
                <td style={{ fontWeight: "700", color: "var(--accent)" }}>₹{m.netPayable.toLocaleString()}</td>
                <td>
                  <button className={activeMerchant?.id === m.id ? "btn-primary" : "btn-secondary"} style={{ padding: "6px 14px", fontSize: "11px", width: "auto" }}
                    onClick={() => setActiveMerchant(activeMerchant?.id === m.id ? null : m)}>
                    {activeMerchant?.id === m.id ? "Hide" : "View Details"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {activeMerchant && (
        <div className="detail-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h3 style={{ fontWeight: "700", color: "var(--text-white)" }}>
              Merchant Breakdown: <span style={{ color: "var(--accent)" }}>{activeMerchant.name}</span>
            </h3>
            <button className="btn-ghost" onClick={() => setActiveMerchant(null)}>✕ Close</button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr) 1.2fr", gap: "20px" }}>
            {[
              { label: "Total Payouts", value: activeMerchant.totalPayoutsCount, color: "var(--accent)" },
              { label: "Pending", value: activeMerchant.pendingCount, color: "var(--warning)" },
              { label: "Failures", value: activeMerchant.failureCount, color: "var(--danger)" },
            ].map((item, i) => (
              <div key={i} className="card" style={{ borderTop: `3px solid ${item.color}`, textAlign: "center" }}>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.8px" }}>{item.label}</p>
                <h2 style={{ fontSize: "38px", fontWeight: "800", color: item.color, marginTop: "8px" }}>{item.value.toLocaleString()}</h2>
                {/* Mini progress */}
                <div className="progress-bar" style={{ marginTop: "12px" }}>
                  <div className="progress-fill" style={{ width: `${Math.min((item.value / activeMerchant.totalPayoutsCount) * 100, 100)}%`, background: item.color === "var(--accent)" ? "var(--accent-gradient)" : `linear-gradient(135deg, ${item.color}, ${item.color})` }} />
                </div>
              </div>
            ))}

            {/* Mini bar chart */}
            <div className="card" style={{ padding: "16px" }}>
              <h4 style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-white)", marginBottom: "10px" }}>Amount Breakdown (K)</h4>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#5a5a72" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#5a5a72" }} />
                  <Tooltip contentStyle={tt} />
                  <Bar dataKey="value" radius={[4,4,0,0]}>
                    {chartData.map((e, i) => {
                      const colors = ["#10b981", "#ef4444", "#f59e0b"];
                      return <Bar key={i} dataKey="value" fill={colors[i]} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
