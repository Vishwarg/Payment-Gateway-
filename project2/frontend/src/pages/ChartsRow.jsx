import {
  AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  ResponsiveContainer, CartesianGrid, Legend, BarChart, Bar, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

export default function ChartsRow({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No chart data available</div>;
  }

  const grouped = {};
  data.forEach((txn) => {
    if (!grouped[txn.date]) grouped[txn.date] = { date: txn.date, success: 0, failed: 0, pending: 0 };
    if (txn.status === "Success") grouped[txn.date].success++;
    else if (txn.status === "Failed") grouped[txn.date].failed++;
    else grouped[txn.date].pending++;
  });
  const lineData = Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));

  const methodMap = {};
  data.forEach((txn) => { methodMap[txn.method] = (methodMap[txn.method] || 0) + 1; });
  const pieData = Object.keys(methodMap).map((key) => ({ name: key, value: methodMap[key] }));

  // Gateway breakdown for bar chart
  const gwMap = {};
  data.forEach((txn) => {
    if (!gwMap[txn.gateway]) gwMap[txn.gateway] = { gateway: txn.gateway, success: 0, failed: 0 };
    if (txn.status === "Success") gwMap[txn.gateway].success++;
    else if (txn.status === "Failed") gwMap[txn.gateway].failed++;
  });
  const barData = Object.values(gwMap);

  // Radar data for merchant distribution
  const merchantMap = {};
  data.forEach((txn) => { merchantMap[txn.merchant] = (merchantMap[txn.merchant] || 0) + txn.amount; });
  const radarData = Object.keys(merchantMap).map((k) => ({ merchant: k, amount: Math.round(merchantMap[k] / 1000) }));

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6"];
  const tt = { backgroundColor: "#111127", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", color: "#e8e8ef" };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
      {/* Area Chart */}
      <div className="card-flat" style={{ animation: "slideUp 0.5s ease-out" }}>
        <h4 style={{ marginBottom: "16px", fontWeight: "600", color: "var(--text-white)", fontSize: "15px" }}>📈 Transaction Trends</h4>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={lineData}>
            <defs>
              <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="100%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ef4444" stopOpacity={0.2}/><stop offset="100%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#5a5a72" }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} />
            <YAxis tick={{ fontSize: 10, fill: "#5a5a72" }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} />
            <Tooltip contentStyle={tt} />
            <Legend wrapperStyle={{ fontSize: "12px" }}/>
            <Area type="monotone" dataKey="success" stroke="#10b981" strokeWidth={2} fill="url(#sg)" />
            <Area type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={2} fill="url(#fg)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Donut Chart */}
      <div className="card-flat" style={{ animation: "slideUp 0.6s ease-out" }}>
        <h4 style={{ marginBottom: "16px", fontWeight: "600", color: "var(--text-white)", fontSize: "15px" }}>🥧 Payment Methods</h4>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={pieData} dataKey="value" outerRadius={85} innerRadius={50} stroke="none"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={tt} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart - Gateway performance */}
      <div className="card-flat" style={{ animation: "slideUp 0.7s ease-out" }}>
        <h4 style={{ marginBottom: "16px", fontWeight: "600", color: "var(--text-white)", fontSize: "15px" }}>📊 Gateway Performance</h4>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={barData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="gateway" tick={{ fontSize: 11, fill: "#5a5a72" }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} />
            <YAxis tick={{ fontSize: 10, fill: "#5a5a72" }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} />
            <Tooltip contentStyle={tt} />
            <Legend wrapperStyle={{ fontSize: "12px" }}/>
            <Bar dataKey="success" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="failed" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radar Chart - Merchant Revenue */}
      <div className="card-flat" style={{ animation: "slideUp 0.8s ease-out" }}>
        <h4 style={{ marginBottom: "16px", fontWeight: "600", color: "var(--text-white)", fontSize: "15px" }}>🎯 Merchant Revenue (K)</h4>
        <ResponsiveContainer width="100%" height={240}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(255,255,255,0.06)" />
            <PolarAngleAxis dataKey="merchant" tick={{ fontSize: 11, fill: "#8b8ba3" }} />
            <PolarRadiusAxis tick={{ fontSize: 9, fill: "#5a5a72" }} />
            <Tooltip contentStyle={tt} />
            <Radar name="Revenue" dataKey="amount" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}