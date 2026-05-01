import { useState } from "react";

export default function CustomCalendar({ onSelectDate }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const formatDate = (day) => {
    const m = String(month + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  };

  const today = new Date();
  const isToday = (day) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div style={s.cal}>
      <div style={s.header}>
        <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} style={s.navBtn}>◀</button>
        <h4 style={s.monthLabel}>
          {currentDate.toLocaleString("default", { month: "long" })} {year}
        </h4>
        <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} style={s.navBtn}>▶</button>
      </div>
      <div style={s.dayNames}>
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
          <div key={d} style={s.dayLabel}>{d}</div>
        ))}
      </div>
      <div style={s.grid}>
        {[...Array(firstDay)].map((_, i) => <div key={`e${i}`}></div>)}
        {[...Array(daysInMonth)].map((_, i) => {
          const day = i + 1;
          return (
            <div
              key={day}
              style={{
                ...s.day,
                background: isToday(day) ? "var(--accent)" : "transparent",
                color: isToday(day) ? "var(--bg-body)" : "var(--text-secondary)",
                fontWeight: isToday(day) ? "600" : "400",
              }}
              onClick={() => onSelectDate && onSelectDate(formatDate(day))}
              onMouseEnter={(e) => { if(!isToday(day)) e.currentTarget.style.background = "var(--accent-soft)"; }}
              onMouseLeave={(e) => { if(!isToday(day)) e.currentTarget.style.background = "transparent"; }}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const s = {
  cal: {
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    background: "var(--bg-surface)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  navBtn: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "6px",
    cursor: "pointer",
    padding: "4px 10px",
    color: "var(--text-secondary)",
    fontSize: "12px",
    width: "auto",
    fontFamily: "inherit",
  },
  monthLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "var(--text-white)",
  },
  dayNames: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "2px",
    marginBottom: "4px",
  },
  dayLabel: {
    textAlign: "center",
    fontSize: "10px",
    fontWeight: "600",
    color: "var(--text-muted)",
    padding: "4px",
    textTransform: "uppercase",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "2px",
  },
  day: {
    padding: "7px",
    textAlign: "center",
    cursor: "pointer",
    borderRadius: "6px",
    fontSize: "13px",
    transition: "all 0.15s ease",
  },
};