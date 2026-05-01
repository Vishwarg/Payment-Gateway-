export default function KPIcard({ title, value, icon, color }) {
  const accentColor = color || "var(--accent)";
  return (
    <div className="card" style={{ position: "relative", overflow: "hidden" }}>
      {/* Glow orb */}
      <div style={{
        position: "absolute", top: "-30px", right: "-30px",
        width: "100px", height: "100px", borderRadius: "50%",
        background: accentColor, opacity: 0.05, filter: "blur(20px)",
        transition: "opacity 0.3s",
      }} />
      {/* Bottom accent line */}
      <div style={{
        position: "absolute", bottom: 0, left: "20px", right: "20px",
        height: "2px", background: accentColor, opacity: 0.15,
        borderRadius: "2px",
      }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
        <div>
          <p style={{
            color: "var(--text-muted)", fontSize: "11px", fontWeight: "600",
            marginBottom: "10px", textTransform: "uppercase", letterSpacing: "1px",
          }}>
            {title}
          </p>
          <h2 style={{
            fontSize: "30px", fontWeight: "800", color: "var(--text-white)", margin: 0,
            letterSpacing: "-0.5px",
          }}>
            {value}
          </h2>
        </div>
        {icon && (
          <div style={{
            width: "50px", height: "50px", borderRadius: "14px",
            background: `${accentColor}12`, border: `1px solid ${accentColor}18`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "22px", transition: "all 0.3s ease",
          }}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}