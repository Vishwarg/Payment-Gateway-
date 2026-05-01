import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Sidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [payoutOpen, setPayoutOpen] = useState(location.pathname.startsWith("/payouts"));
  const [hoveredItem, setHoveredItem] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isMerchant = user.role === "merchant";

  const menu = [
    { name: "Dashboard", path: "/dashboard", icon: "📊" },
    { name: "Transactions", path: "/transactions", icon: "💳" },
    { name: "Payment Links", path: "/payment-links", icon: "🔗" },
    { name: "Invoices", path: "/invoices", icon: "🧾" },
    (!isMerchant && { name: "Settlements", path: "/settlements", icon: "🏦" }),
    (!isMerchant && { name: "Wallet", path: "/wallet", icon: "💼" }),
  ].filter(Boolean);
  const payoutSubmenu = [
    { name: "Payout Wallet", path: "/payouts/wallet", icon: "💼" },
    { name: "Payout Transactions", path: "/payouts/transactions", icon: "🔄" },
  ];

  const sideW = collapsed ? "var(--sidebar-collapsed)" : "var(--sidebar-width)";

  return (
    <div style={{ ...st.sidebar, width: sideW }}>
      <div>
        {/* Brand */}
        <div style={st.brand(collapsed)}>
          {!collapsed ? (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={st.logoIcon}>P</div>
              <span style={st.logoText}>paPAYaa</span>
            </div>
          ) : <div style={st.logoIcon}>P</div>}
          <button style={st.toggle} onClick={() => setCollapsed(!collapsed)}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--accent-soft)"; e.currentTarget.style.color = "var(--accent)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "var(--text-muted)"; }}>
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {!collapsed && <div style={st.navLabel}>MAIN MENU</div>}

        <nav style={{ marginTop: "4px" }}>
          {menu.map((item) => {
            const active = location.pathname === item.path;
            const hovered = hoveredItem === item.path;
            return (
              <div key={item.path} onClick={() => navigate(item.path)}
                onMouseEnter={() => setHoveredItem(item.path)}
                onMouseLeave={() => setHoveredItem(null)}
                style={{
                  ...st.navItem,
                  background: active ? "var(--accent-soft)" : hovered ? "rgba(255,255,255,0.03)" : "transparent",
                  justifyContent: collapsed ? "center" : "flex-start",
                  transform: hovered && !active ? "translateX(4px)" : "translateX(0)",
                }}>
                <span style={{ fontSize: "17px", opacity: active ? 1 : 0.6, transition: "all 0.2s" }}>{item.icon}</span>
                {!collapsed && (
                  <span style={{ fontSize: "14px", fontWeight: active ? "600" : "400", color: active ? "var(--accent)" : "var(--text-secondary)", marginLeft: "12px", transition: "color 0.2s" }}>
                    {item.name}
                  </span>
                )}
                {!collapsed && active && (
                  <div style={{ position: "absolute", right: 0, top: "50%", transform: "translateY(-50%)", width: "3px", height: "20px", borderRadius: "3px 0 0 3px", background: "var(--accent)", boxShadow: "0 0 10px var(--accent)" }} />
                )}
                {/* Collapsed tooltip */}
                {collapsed && hovered && (
                  <div style={st.tooltip}>{item.name}</div>
                )}
              </div>
            );
          })}

          {!collapsed && <div style={st.navLabel}>PAYOUTS</div>}
          <div onClick={() => { if (collapsed) setCollapsed(false); setPayoutOpen(!payoutOpen); }}
            onMouseEnter={() => setHoveredItem("payouts")}
            onMouseLeave={() => setHoveredItem(null)}
            style={{
              ...st.navItem,
              justifyContent: collapsed ? "center" : "space-between",
              background: hoveredItem === "payouts" ? "rgba(255,255,255,0.03)" : "transparent",
            }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <span style={{ fontSize: "17px", opacity: 0.6 }}>💰</span>
              {!collapsed && <span style={{ fontSize: "14px", color: "var(--text-secondary)", marginLeft: "12px" }}>Payouts</span>}
            </div>
            {!collapsed && (
              <span style={{ color: "var(--text-muted)", fontSize: "9px", transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)", transform: payoutOpen ? "rotate(180deg)" : "rotate(0)" }}>▼</span>
            )}
          </div>

          {/* Dropdown with smooth max-height animation */}
          <div style={{
            maxHeight: (!collapsed && payoutOpen) ? "200px" : "0",
            overflow: "hidden",
            transition: "max-height 0.4s cubic-bezier(0.4,0,0.2,1)",
          }}>
            {payoutSubmenu.map((item) => {
              const active = location.pathname === item.path;
              const hovered = hoveredItem === item.path;
              return (
                <div key={item.path} onClick={() => navigate(item.path)}
                  onMouseEnter={() => setHoveredItem(item.path)}
                  onMouseLeave={() => setHoveredItem(null)}
                  style={{
                    ...st.subItem,
                    color: active ? "var(--accent)" : hovered ? "var(--text-secondary)" : "var(--text-muted)",
                    background: active ? "var(--accent-soft)" : hovered ? "rgba(255,255,255,0.02)" : "transparent",
                    transform: hovered ? "translateX(4px)" : "translateX(0)",
                  }}>
                  <span style={{ fontSize: "13px" }}>{item.icon}</span>
                  <span style={{ fontSize: "13px" }}>{item.name}</span>
                </div>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Logout */}
      <div style={{ ...st.navItem, justifyContent: collapsed ? "center" : "flex-start" }}
        onClick={() => { localStorage.clear(); navigate("/login"); }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--danger-bg)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
        <span style={{ fontSize: "17px", opacity: 0.6 }}>🚪</span>
        {!collapsed && <span style={{ fontSize: "14px", color: "var(--danger)", marginLeft: "12px" }}>Logout</span>}
      </div>
    </div>
  );
}

const st = {
  sidebar: {
    height: "100vh", background: "var(--bg-sidebar)",
    borderRight: "1px solid var(--border)",
    position: "fixed", top: 0, left: 0, zIndex: 1000,
    display: "flex", flexDirection: "column", justifyContent: "space-between",
    transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)",
    overflowX: "hidden", overflowY: "auto",
    padding: "0 0 16px 0",
  },
  brand: (c) => ({
    display: "flex", justifyContent: c ? "center" : "space-between", alignItems: "center",
    padding: c ? "20px 10px" : "20px 18px",
    borderBottom: "1px solid var(--border)", marginBottom: "8px",
  }),
  logoIcon: {
    width: "36px", height: "36px", borderRadius: "10px",
    background: "var(--accent-gradient)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "var(--bg-body)", fontWeight: "800", fontSize: "13px", flexShrink: 0,
    boxShadow: "0 0 20px rgba(16,185,129,0.2)",
    transition: "box-shadow 0.3s",
  },
  logoText: { color: "var(--text-white)", fontSize: "17px", fontWeight: "700", letterSpacing: "-0.3px" },
  toggle: {
    background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)",
    color: "var(--text-muted)", fontSize: "13px", cursor: "pointer",
    borderRadius: "6px", width: "28px", height: "28px",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.25s ease",
  },
  navLabel: {
    fontSize: "10px", fontWeight: "700", color: "var(--text-muted)",
    letterSpacing: "1.5px", padding: "20px 20px 8px 20px",
  },
  navItem: {
    padding: "11px 20px", display: "flex", alignItems: "center",
    cursor: "pointer", transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
    position: "relative",
  },
  subItem: {
    padding: "9px 20px 9px 52px", display: "flex", alignItems: "center",
    gap: "10px", cursor: "pointer",
    transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
  },
  tooltip: {
    position: "absolute", left: "calc(100% + 10px)", top: "50%",
    transform: "translateY(-50%)",
    background: "var(--bg-elevated)", color: "var(--text-primary)",
    padding: "6px 12px", borderRadius: "6px",
    fontSize: "12px", whiteSpace: "nowrap",
    border: "1px solid var(--border)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    animation: "fadeIn 0.15s ease-out",
    zIndex: 1001,
  },
};