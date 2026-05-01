import { NavLink } from "react-router-dom";

export default function ProfileSidebar() {
  const links = [
    { name: "Profile", path: "/profile/details", icon: "👤" },
    { name: "Security", path: "/profile/security", icon: "🔒" },
    { name: "Developer", path: "/profile/developer", icon: "⚙️" },
  ];

  return (
    <aside style={s.sidebar}>
      <div style={s.header}>
        <h2 style={s.title}>Settings</h2>
        <p style={s.subtitle}>Manage your account</p>
      </div>

      <nav style={s.nav}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            style={({ isActive }) => ({
              ...s.link,
              background: isActive ? "var(--bg-surface)" : "transparent",
              color: isActive ? "var(--text-white)" : "var(--text-secondary)",
              borderLeft: isActive ? "3px solid var(--accent)" : "3px solid transparent",
            })}
          >
            <span style={s.icon}>{link.icon}</span>
            <span style={s.text}>{link.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

const s = {
  sidebar: {
    width: "260px",
    background: "var(--bg-card)",
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    minHeight: "100vh",
  },
  header: {
    padding: "32px 24px 20px",
    borderBottom: "1px solid var(--border)",
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "var(--text-white)",
    margin: 0,
  },
  subtitle: {
    fontSize: "13px",
    color: "var(--text-muted)",
    marginTop: "4px",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    padding: "20px 0",
    gap: "4px",
  },
  link: {
    display: "flex",
    alignItems: "center",
    padding: "12px 24px",
    textDecoration: "none",
    gap: "12px",
    transition: "all 0.2s ease",
  },
  icon: {
    fontSize: "18px",
    opacity: 0.9,
  },
  text: {
    fontSize: "14px",
    fontWeight: "600",
  },
};
