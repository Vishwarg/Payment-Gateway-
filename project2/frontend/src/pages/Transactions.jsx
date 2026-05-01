import { useEffect, useState } from "react";
import axios from "axios";
import TransactionsTable from "../components/TransactionsTable";

export default function Transactions() {
  const [data, setData] = useState([]);
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [merchant, setMerchant] = useState("");
  const [range, setRange] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isMerchant = user.role === "merchant";

  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => { fetchData(); /* eslint-disable-next-line */ }, [status, method, merchant, range, startDate, endDate]);

  const fetchData = () => {
    let url = "http://localhost:5000/api/dashboard?";
    if (status) url += `status=${status}&`;
    if (method) url += `method=${method}&`;
    if (merchant) url += `merchant=${merchant}&`;
    const today = new Date();
    if (range === "today") { const d = formatLocalDate(today); url += `startDate=${d}&endDate=${d}&`; }
    if (range === "7d") { const past = new Date(); past.setDate(today.getDate() - 7); url += `startDate=${formatLocalDate(past)}&endDate=${formatLocalDate(today)}&`; }
    if (range === "30d") { const past = new Date(); past.setDate(today.getDate() - 30); url += `startDate=${formatLocalDate(past)}&endDate=${formatLocalDate(today)}&`; }
    if (range === "custom") { if (startDate) url += `startDate=${startDate}&`; if (endDate) url += `endDate=${endDate}&`; }
    axios.get(url, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((res) => setData(res.data?.transactions || res.data || []))
      .catch(() => setData([]));
  };

  const rangeOptions = [
    { label: "All", value: "all" }, { label: "Today", value: "today" },
    { label: "7 Days", value: "7d" }, { label: "30 Days", value: "30d" },
    { label: "Custom", value: "custom" },
  ];

  // Quick stats
  const total = data.length;
  const success = data.filter(t => t.status === "Success").length;
  const failed = data.filter(t => t.status === "Failed").length;
  const totalAmt = data.reduce((s, t) => s + (t.amount || 0), 0);

  return (
    <div className="fade-in">
      <h2 className="page-title">💳 Transactions</h2>

      {/* Quick Stats Strip */}
      <div style={{ display: "flex", gap: "16px", marginBottom: "20px" }} className="stagger">
        {[
          { label: "Total", value: total, color: "var(--accent)" },
          { label: "Success", value: success, color: "var(--success)" },
          { label: "Failed", value: failed, color: "var(--danger)" },
          { label: "Volume", value: `₹${totalAmt.toLocaleString()}`, color: "var(--info)" },
        ].map((s, i) => (
          <div key={i} style={{
            flex: 1, padding: "16px 20px",
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)", display: "flex", alignItems: "center",
            justifyContent: "space-between",
            transition: "all 0.3s ease",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = s.color; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}>
            <div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", fontWeight: "600" }}>{s.label}</div>
              <div style={{ fontSize: "22px", fontWeight: "700", color: s.color, marginTop: "4px" }}>{s.value}</div>
            </div>
            <div style={{ width: "4px", height: "32px", borderRadius: "2px", background: s.color, opacity: 0.5 }} />
          </div>
        ))}
      </div>

      <div className="filter-bar">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "150px" }}>
          <option value="">All Status</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILED">Failed</option>
          <option value="UNSETTLED">Unsettled</option>
        </select>
        <select className="input" value={method} onChange={(e) => setMethod(e.target.value)} style={{ width: "150px" }}>
          <option value="">All Methods</option>
          <option>UPI</option><option>CARD</option><option>WALLET</option>
        </select>
        {!isMerchant && (
          <select className="input" value={merchant} onChange={(e) => setMerchant(e.target.value)} style={{ width: "160px" }}>
            <option value="">All Merchants</option>
            <option>Amazon</option><option>Flipkart</option><option>Myntra</option><option>Zomato</option>
          </select>
        )}
        <div style={{ display: "flex", gap: "6px", marginLeft: "auto" }}>
          {rangeOptions.map((r) => (
            <button key={r.value} onClick={() => setRange(r.value)}
              className={range === r.value ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 14px", fontSize: "12px" }}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {range === "custom" && (
        <div className="filter-bar" style={{ marginTop: "-8px" }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: "500" }}>Date Range:</span>
          <input type="date" className="input" style={{ width: "160px" }} onChange={(e) => setStartDate(e.target.value)} />
          <span style={{ color: "var(--text-muted)" }}>→</span>
          <input type="date" className="input" style={{ width: "160px" }} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      )}

      <div className="card-flat">
        <TransactionsTable transactions={data} />
      </div>
    </div>
  );
}