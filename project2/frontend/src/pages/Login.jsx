import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const [showOTP, setShowOTP] = useState(false);
  const [otp, setOtp] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      
      if (!res.ok) { setError(data.message || "Login failed"); setLoading(false); return; }

      if (data.requires2FA) {
        setShowOTP(true);
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) { console.error(err); setError("Something went wrong."); setLoading(false); }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.email, otp }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Invalid OTP"); setLoading(false); return; }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) { console.error(err); setError("Verification failed."); setLoading(false); }
  };

  return (
    <div style={s.page}>
      {/* Left Panel */}
      <div style={s.left}>
        <div style={{ position: "absolute", inset: 0 }}>
          <img src="/login_visual_final_1775132936644.png" alt="Login Visual" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, rgba(8,8,8,0.9), transparent)" }} />
        </div>
        <div style={{ position: "relative", zIndex: 2, animation: "fadeIn 0.8s ease-out" }}>
          <div style={s.logoIcon}>P</div>
          <h1 style={s.brandTitle}>paPAYaa</h1>
          <p style={s.brandSub}>Financial Freedom.<br/>Simplified Payments.</p>

          <div style={{ marginTop: "40px" }}>
            {["Next-Gen Payouts", "Smart Wallet Management", "Advanced Analytics"].map((f, i) => (
              <div key={i} style={{ ...s.feature, animationDelay: `${0.2 + i * 0.1}s` }}>
                <div style={s.featureCheck}>✓</div>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.right}>
        <div className="card scale-in" style={{ width: "100%", maxWidth: "420px", padding: "48px" }}>
          {!showOTP ? (
            <>
              <h2 style={{ fontSize: "32px", fontWeight: "800", color: "var(--text-white)", marginBottom: "12px", letterSpacing: "-1px" }}>Secure Login</h2>
              <p style={{ color: "var(--text-secondary)", marginBottom: "32px", fontSize: "14px" }}>Enter your credentials to access paPAYaa.</p>

              {error && (
                <div style={s.errorBadge}>⚠️ {error}</div>
              )}

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: "20px" }}>
                  <label style={s.label}>Email ID</label>
                  <input type="email" name="email" placeholder="merchant@papayaa.com" value={form.email} onChange={handleChange} required className="input" />
                </div>
                <div style={{ marginBottom: "32px" }}>
                  <label style={s.label}>Secure Password</label>
                  <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required className="input" />
                </div>

                <button type="submit" className="btn-primary" style={{ width: "100%", padding: "16px", fontSize: "16px" }} disabled={loading}>
                  {loading ? "Authenticating..." : "Login Now →"}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: "32px", fontWeight: "800", color: "var(--text-white)", marginBottom: "12px", letterSpacing: "-1px" }}>Verify OTP</h2>
              <p style={{ color: "var(--text-secondary)", marginBottom: "32px", fontSize: "14px" }}>We've sent a 6-digit code to <b>{form.email}</b>.</p>

              {error && (
                <div style={s.errorBadge}>⚠️ {error}</div>
              )}

              <form onSubmit={handleVerifyOTP}>
                <div style={{ marginBottom: "32px" }}>
                  <label style={s.label}>Enter Code</label>
                  <input 
                    type="text" 
                    maxLength="6" 
                    placeholder="000000" 
                    value={otp} 
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} 
                    required 
                    className="input" 
                    style={{ textAlign: "center", fontSize: "24px", letterSpacing: "8px", fontWeight: "800" }} 
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ width: "100%", padding: "16px", fontSize: "16px" }} disabled={loading}>
                  {loading ? "Verifying..." : "Verify & Continue →"}
                </button>

                <div style={{ textAlign: "center", marginTop: "20px" }}>
                  <span 
                    style={{ color: "var(--text-muted)", fontSize: "13px", cursor: "pointer" }} 
                    onClick={() => { setShowOTP(false); setError(""); }}
                  >
                    ← Back to Login
                  </span>
                </div>
              </form>
            </>
          )}

          <div style={{ textAlign: "center", marginTop: "32px" }}>
            <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
              New to paPAYaa? <span style={{ color: "var(--accent)", cursor: "pointer", fontWeight: "700" }} onClick={() => navigate("/signup")}>Create Account</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  // ... other styles same as wrap but adding errorBadge
  errorBadge: { 
    padding: "14px", 
    background: "var(--danger-bg)", 
    color: "var(--danger)", 
    borderRadius: "12px", 
    marginBottom: "20px", 
    fontSize: "13px", 
    fontWeight: "600", 
    border: "1px solid rgba(239,68,68,0.1)" 
  },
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
