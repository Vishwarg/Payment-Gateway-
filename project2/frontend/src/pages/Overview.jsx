import { useEffect, useState } from "react";
import axios from "axios";
import KPICard from "../components/KPICard";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function Overview() {

  const [metrics, setMetrics] = useState({});
  const [analytics, setAnalytics] = useState({});

  useEffect(() => {
    axios.get("http://localhost:5000/metrics")
      .then(res => setMetrics(res.data));

    axios.get("http://localhost:5000/analytics")
      .then(res => setAnalytics(res.data));
  }, []);

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false
  };

  return (
    <>
      <h2 style={{ marginBottom: 20 }}>Overview</h2>

      {/* KPI CARDS */}
      <div style={{
        display: "flex",
        gap: 20,
        marginBottom: 30
      }}>
        <KPICard title="Total Transactions" value={metrics.totalTransactions} />
        <KPICard title="Success Rate (%)" value={metrics.successRate} />
        <KPICard title="Total Amount" value={metrics.totalAmount} />
      </div>

      {/* ALL PIE CHARTS IN SAME ROW */}
      <div style={{
        display: "flex",
        gap: 25,
        overflowX: "auto"
      }}>

        {/* Payment Methods */}
        <div style={{
          minWidth: 300,
          height: 300,
          background: "white",
          padding: 20,
          borderRadius: 10
        }}>
          <h3>Payment Methods</h3>
          <Pie
            options={pieOptions}
            data={{
              labels: Object.keys(analytics.methodStats || {}),
              datasets: [{
                data: Object.values(analytics.methodStats || {}),
                backgroundColor: ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444"]
              }]
            }}
          />
        </div>

        {/* Merchant Breakdown */}
        <div style={{
          minWidth: 300,
          height: 300,
          background: "white",
          padding: 20,
          borderRadius: 10
        }}>
          <h3>Merchant Breakdown</h3>
          <Pie
            options={pieOptions}
            data={{
              labels: Object.keys(analytics.merchantStats || {}),
              datasets: [{
                data: Object.values(analytics.merchantStats || {}),
                backgroundColor: ["#8b5cf6", "#06b6d4", "#f43f5e", "#10b981"]
              }]
            }}
          />
        </div>

      </div>
    </>
  );
}

export default Overview;