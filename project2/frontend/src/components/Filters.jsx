import { useState } from "react";
import CustomCalendar from "./CustomCalendar";

export default function Filters({ onFilter }) {
  const [status, setStatus] = useState("");
  const [methods, setMethods] = useState([]);
  const [dateType, setDateType] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const allMethods = ["UPI", "Card", "Net Banking"];

  const toggleMethod = (method) => {
    if (methods.includes(method)) {
      setMethods(methods.filter((m) => m !== method));
    } else {
      setMethods([...methods, method]);
    }
  };

  const handleDateType = (value) => {
    setDateType(value);
    if (value === "custom") { setShowCalendar(true); }
    else { setShowCalendar(false); setStartDate(null); setEndDate(null); }
  };

  const handleDateSelect = (date) => {
    if (!startDate) setStartDate(date);
    else setEndDate(date);
  };

  const applyFilters = () => {
    onFilter({ status, methods, dateType, startDate, endDate });
    setShowCalendar(false);
  };

  const resetFilters = () => {
    setStatus(""); setMethods([]); setDateType("");
    setStartDate(null); setEndDate(null); setShowCalendar(false);
    onFilter({});
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "140px" }}>
          <option value="">All Status</option>
          <option value="Success">Success</option>
          <option value="Failed">Failed</option>
          <option value="Pending">Pending</option>
        </select>
        <select className="input" value={dateType} onChange={(e) => handleDateType(e.target.value)} style={{ width: "140px" }}>
          <option value="">Date Range</option>
          <option value="today">Today</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="custom">Custom</option>
        </select>
        <button onClick={applyFilters} className="btn-primary" style={{ padding: "10px 18px" }}>Apply</button>
        <button onClick={resetFilters} className="btn-ghost" style={{ padding: "10px 18px" }}>Reset</button>
      </div>

      <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
        {allMethods.map((m) => (
          <div
            key={m}
            onClick={() => toggleMethod(m)}
            style={{
              padding: "6px 16px",
              borderRadius: "20px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "500",
              border: "1px solid",
              borderColor: methods.includes(m) ? "var(--accent)" : "var(--border)",
              background: methods.includes(m) ? "var(--accent-soft)" : "var(--bg-input)",
              color: methods.includes(m) ? "var(--accent)" : "var(--text-secondary)",
              transition: "all 0.15s ease",
            }}
          >
            {m}
          </div>
        ))}
      </div>

      {showCalendar && (
        <div style={{ marginTop: "14px" }}>
          <CustomCalendar onSelectDate={handleDateSelect} />
          <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--text-secondary)" }}>
            📅 {startDate || "Start"} → {endDate || "End"}
          </p>
        </div>
      )}
    </div>
  );
}