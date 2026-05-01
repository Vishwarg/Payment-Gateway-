import { useEffect, useState } from "react";
import Sidebar from "../layout/Sidebar";
import Header from "../layout/Header";

export default function FailureAnalysis({ collapsed, setCollapsed }) {
  const sidebarWidth = collapsed ? 60 : 200;
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard")
      .then((res) => res.json())
      .then((res) => {
        const failures = res.transactions.filter(
          (t) => t.status === "Failed"
        );

        const reasons = [
          "Insufficient Balance",
          "Card Declined",
          "Bank Timeout",
          "Network Error",
        ];

        const map = {};

        failures.forEach(() => {
          const reason =
            reasons[Math.floor(Math.random() * reasons.length)];
          map[reason] = (map[reason] || 0) + 1;
        });

        setData(
          Object.keys(map).map((key) => ({
            reason: key,
            count: map[key],
          }))
        );
      });
  }, []);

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
          <h2>Failure Analysis</h2>

          {/* CARD */}
          <div style={styles.card}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Failure Reason</th>
                  <th>Count</th>
                </tr>
              </thead>

              <tbody>
                {data.map((f, i) => (
                  <tr key={i}>
                    <td>{f.reason}</td>
                    <td>
                      <span style={styles.badge}>{f.count}</span>
                    </td>
                  </tr>
                ))}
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
    background: "#ffe5e5",
    color: "red",
    padding: "4px 10px",
    borderRadius: "20px",
    fontWeight: "bold",
  },
};