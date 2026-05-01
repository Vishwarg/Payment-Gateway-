import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/signup",
        form
      );
      alert(res.data.message);
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {/* Left Panel */}
      <div style={s.left}>
        <div style={{ position: "absolute", inset: 0 }}>
          <img src="/login_visual_final_1775132936644.png" alt="Signup Visual" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, rgba(8,8,8,0.9), transparent)" }} />
        </div>
        <div style={{ position: "relative", zIndex: 2, animation: "fadeIn 0.8s ease-out" }}>
          <div style={s.logoIcon}>P</div>
          <h1 style={s.brandTitle}>paPAYaa</h1>
          <p style={s.brandSub}>Join the future of payments.<br/>Scale your business with ease.</p>

          <div style={{ marginTop: "40px" }}>
            {["Merchant Dashboard", "Instant Settlement", "Dedicated Support"].map((f, i) => (
              <div key={i} style={{ ...s.feature, animationDelay: `${0.2 + i * 0.1}s` }}>
                <div style={s.featureCheck}>✓</div>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative elements */}
        <div style={{ position: "absolute", top: "-10%", left: "-10%", width: "400px", height: "400px", borderRadius: "50%", background: "var(--accent)", opacity: 0.05, filter: "blur(100px)" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "10%", width: "300px", height: "300px", borderRadius: "50%", background: "#E55737", opacity: 0.04, filter: "blur(80px)" }} />
      </div>

      {/* Right Panel */}
      <div style={s.right}>
        <div className="card scale-in" style={{ width: "100%", maxWidth: "450px", padding: "40px" }}>
          <h2 style={{ fontSize: "32px", fontWeight: "800", color: "var(--text-white)", marginBottom: "8px", letterSpacing: "-1px" }}>Create Account</h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "32px", fontSize: "14px" }}>Start your journey with paPAYaa today.</p>

          <form onSubmit={handleSignup}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "20px" }}>
              <div>
                <label style={s.label}>First Name</label>
                <input
                  placeholder="John"
                  className="input"
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  required
                />
              </div>
              <div>
                <label style={s.label}>Last Name</label>
                <input
                  placeholder="Doe"
                  className="input"
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={s.label}>Email Address</label>
              <input
                type="email"
                placeholder="john@example.com"
                className="input"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div style={{ marginBottom: "32px" }}>
              <label style={s.label}>Phone Number</label>
              <input
                placeholder="+91 99999 99999"
                className="input"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: "100%", padding: "16px", fontSize: "16px" }} disabled={loading}>
              {loading ? "Registering..." : "Create Account →"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "32px" }}>
            <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              Already registered? <span style={{ color: "var(--accent)", cursor: "pointer", fontWeight: "700" }} onClick={() => navigate("/login")}>Log In</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display: "flex", minHeight: "100vh", background: "var(--bg-body)" },
  left: {
    flex: "1.2", background: "var(--bg-sidebar)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: "80px", color: "var(--text-primary)",
    position: "relative", overflow: "hidden",
    borderRight: "1px solid var(--border)",
  },
  logoIcon: {
    width: "64px", height: "64px", borderRadius: "18px",
    background: "var(--accent-gradient)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "white", fontWeight: "900", fontSize: "28px",
    marginBottom: "32px",
    boxShadow: "0 10px 40px rgba(255,107,74,0.3)",
  },
  brandTitle: { fontSize: "48px", fontWeight: "900", color: "var(--text-white)", marginBottom: "12px", letterSpacing: "-2px" },
  brandSub: { fontSize: "18px", color: "var(--text-secondary)", lineHeight: "1.5", fontWeight: "500" },
  feature: {
    display: "flex", alignItems: "center", gap: "16px",
    marginBottom: "20px", fontSize: "15px", color: "var(--text-secondary)",
    animation: "slideUp 0.6s ease-out both",
  },
  featureCheck: {
    width: "28px", height: "28px", borderRadius: "50%",
    background: "var(--accent-soft)", border: "1px solid rgba(255,107,74,0.2)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "12px", fontWeight: "900", color: "var(--accent)",
  },
  right: {
    flex: "1", display: "flex", alignItems: "center", justifyContent: "center",
    padding: "40px",
  },
  label: {
    display: "block", fontSize: "11px", fontWeight: "700",
    color: "var(--text-muted)", marginBottom: "8px",
    textTransform: "uppercase", letterSpacing: "1px",
  },
};