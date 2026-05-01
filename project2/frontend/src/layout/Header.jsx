import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <header style={s.header}>
      <div onClick={() => navigate("/dashboard")} style={{ cursor: "pointer" }}>
        <h1 style={s.title}>paPAYaa Dashboard</h1>
        <p style={s.subtitle}>Elevating your financial management with premium insights</p>
      </div>

      <div style={s.right}>
        <div 
          style={{ ...s.userPill, cursor: "pointer" }} 
          onClick={() => navigate("/profile")}
        >
          <div style={s.avatar}>{(user?.name || "U").charAt(0).toUpperCase()}</div>
          <div style={s.userInfo}>
            <span style={s.userName}>{user?.name || "User"}</span>
            <span style={s.userRole}>{user?.role === "admin" ? "Admin Account" : "Merchant Account"}</span>
          </div>
        </div>
        <button
          onClick={() => { localStorage.clear(); navigate("/login"); }}
          className="btn-secondary"
          style={{ padding: "8px 18px", fontSize: "13px", height: "40px" }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

const s = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 32px",
    background: "var(--bg-surface)",
    borderBottom: "1px solid var(--border)",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    color: "var(--text-white)",
    margin: 0,
    letterSpacing: "-0.5px",
  },
  subtitle: {
    fontSize: "12px",
    color: "var(--text-muted)",
    marginTop: "2px",
    fontWeight: "500",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  userPill: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "6px 20px 6px 6px",
    background: "var(--bg-card)",
    borderRadius: "14px",
    border: "1px solid var(--border)",
  },
  avatar: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "var(--accent-gradient)",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: "800",
  },
  userInfo: {
    display: "flex",
    flexDirection: "column",
  },
  userName: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--text-white)",
  },
  userRole: {
    fontSize: "10px",
    color: "var(--accent)",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
};
