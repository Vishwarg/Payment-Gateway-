import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

export default function SetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/auth/set-password",
        { token, password }
      );
      alert("Password set successfully!");
      navigate("/login");
    } catch {
      alert("Invalid or expired link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div className="card scale-in" style={{ width: "100%", maxWidth: "420px", padding: "48px", textAlign: "center" }}>
        <div style={s.logoIcon}>P</div>
        <h2 style={{ fontSize: "32px", fontWeight: "800", color: "var(--text-white)", marginBottom: "12px", letterSpacing: "-1px" }}>Set Password</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "32px", fontSize: "14px" }}>Create a secure password for your paPAYaa account.</p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "28px", textAlign: "left" }}>
            <label style={s.label}>New Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: "100%", padding: "16px", fontSize: "16px" }} disabled={loading}>
            {loading ? "Saving..." : "Set Password →"}
          </button>
        </form>

        <div style={{ marginTop: "32px" }}>
          <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Need help? Contact <span style={{ color: "var(--accent)", fontWeight: "600" }}>support@papayaa.com</span>
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { 
    display: "flex", minHeight: "100vh", background: "var(--bg-body)",
    alignItems: "center", justifyContent: "center", padding: "20px"
  },
  logoIcon: {
    width: "64px", height: "64px", borderRadius: "18px",
    background: "var(--accent-gradient)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "white", fontWeight: "900", fontSize: "28px",
    margin: "0 auto 32px auto",
    boxShadow: "0 10px 40px rgba(255,107,74,0.3)",
  },
  label: {
    display: "block", fontSize: "11px", fontWeight: "700",
    color: "var(--text-muted)", marginBottom: "8px",
    textTransform: "uppercase", letterSpacing: "1px",
  },
};