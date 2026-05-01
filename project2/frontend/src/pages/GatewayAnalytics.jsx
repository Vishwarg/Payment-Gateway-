import { useEffect, useState } from "react";
import Sidebar from "../layout/Sidebar";
import Header from "../layout/Header";

export default function GatewayAnalytics({ collapsed, setCollapsed }) {
  const sidebarWidth = collapsed ? 60 : 200;
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard")
      .then((res) => res.json())
      .then((res) => {
        const map = {};

        res.transactions.forEach((t) => {
          if (!map[t.gateway]) {
            map[t.gateway] = {
              gateway: t.gateway,
              total: 0,
              success: 0,
              failed: 0,
            };
          }

          map[t.gateway].total++;
          if (t.status === "Success") map[t.gateway].success++;
          if (t.status === "Failed") map[t.gateway].failed++;
        });

        setData(Object.values(map));
      });
  }, []);

  const totalTx = data.reduce((sum, g) => sum + g.total, 0);

  return (
    <div style={{ display: "flex" }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div
        style={{
          marginLeft: sidebarWidth,
          width: `calc(100% - ${sidebarWidth}px)`,
        }}
      >
        <Header />

        <div style={styles.container}>
          <h2>Gateway Analytics</h2>

          {/* KPI */}
          <div style={styles.kpiRow}>
            <div style={styles.kpiCard}>
              <p>Total Transactions</p>
              <h2>{totalTx}</h2>
            </div>

            <div style={styles.kpiCard}>
              <p>Total Gateways</p>
              <h2>{data.length}</h2>
            </div>
          </div>

          {/* TABLE CARD */}
          <div style={styles.card}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Gateway</th>
                  <th>Total</th>
                  <th>Success</th>
                  <th>Failed</th>
                  <th>Success Rate</th>
                </tr>
              </thead>

              <tbody>
                {data.map((g) => {
                  const rate = Math.round((g.success / g.total) * 100);

                  return (
                    <tr key={g.gateway}>
                      <td>{g.gateway}</td>
                      <td>{g.total}</td>
                      <td style={{ color: "green" }}>{g.success}</td>
                      <td style={{ color: "red" }}>{g.failed}</td>
                      <td>
                        <span
                          style={{
                            ...styles.badge,
                            background: rate > 80 ? "#d4edda" : "#ffe5e5",
                            color: rate > 80 ? "green" : "red",
                          }}
                        >
                          {rate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "20px",
    background: "#f5f6fa",
    minHeight: "100vh",
  },
  kpiRow: {
    display: "flex",
    gap: "20px",
    marginBottom: "20px",
  },
  kpiCard: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    flex: 1,
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  },
  card: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  badge: {
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },
};