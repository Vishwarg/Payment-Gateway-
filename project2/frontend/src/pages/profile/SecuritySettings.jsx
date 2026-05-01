import React, { useState, useEffect } from "react";

export default function SecuritySettings() {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", msg: "" });
  
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  // Fetch initial 2FA state from local user object
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) setTwoFactorEnabled(!!user.twoFactorEnabled);
  }, []);

  const handleToggle2FA = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/auth/toggle-2fa", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ enabled: !twoFactorEnabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setTwoFactorEnabled(data.twoFactorEnabled);
      // Update local storage user object
      const user = JSON.parse(localStorage.getItem("user"));
      user.twoFactorEnabled = data.twoFactorEnabled;
      localStorage.setItem("user", JSON.stringify(user));

      setFeedback({ type: "success", msg: data.message });
      setTimeout(() => setFeedback({ type: "", msg: "" }), 3000);
    } catch (err) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      setFeedback({ type: "error", msg: "Passwords do not match" });
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/auth/change-password", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ 
          oldPassword: passwords.oldPassword, 
          newPassword: passwords.newPassword 
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setFeedback({ type: "success", msg: "Password changed successfully!" });
      setShowPasswordModal(false);
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: "800px" }}>
      <div>
        <h2 style={{ fontSize: "24px", fontWeight: "800", color: "var(--text-white)", marginBottom: "4px" }}>
          Security
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "32px" }}>
          Manage your password and authentication settings.
        </p>
      </div>

      {feedback.msg && (
        <div style={{ 
          padding: "12px 20px", 
          borderRadius: "8px", 
          marginBottom: "20px",
          backgroundColor: feedback.type === "success" ? "var(--success-bg)" : "var(--danger-bg)",
          color: feedback.type === "success" ? "var(--success)" : "var(--danger)",
          border: `1px solid ${feedback.type === "success" ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
          fontSize: "13px",
          fontWeight: "600"
        }}>
          {feedback.type === "success" ? "✓" : "⚠️"} {feedback.msg}
        </div>
      )}

      <div className="card-flat" style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h4 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-white)", marginBottom: "6px" }}>Password</h4>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>Last changed recently.</p>
          </div>
          <button className="btn-primary" onClick={() => setShowPasswordModal(true)}>
            Change Password
          </button>
        </div>
      </div>

      <div className="card-flat">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h4 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-white)", marginBottom: "6px" }}>Two-Factor Authentication (2FA)</h4>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Requires an email verification code every time you log in.
            </p>
          </div>
          <label style={s.switch}>
            <input 
              type="checkbox" 
              checked={twoFactorEnabled} 
              onChange={handleToggle2FA} 
              disabled={loading}
              style={{ opacity: 0, width: 0, height: 0 }} 
            />
            <span style={{ 
              ...s.slider, 
              background: twoFactorEnabled ? "var(--accent)" : "var(--bg-surface)",
              opacity: loading ? 0.6 : 1
            }}>
              <span style={{ ...s.knob, transform: twoFactorEnabled ? "translateX(24px)" : "translateX(0)" }} />
            </span>
          </label>
        </div>
      </div>

      {showPasswordModal && (
        <div style={s.modalOverlay}>
          <div className="card-flat fade-in" style={s.modalContent}>
            <h3 style={{ fontSize: "18px", color: "var(--text-white)", marginBottom: "20px" }}>Change Password</h3>
            
            <div style={{ marginBottom: "16px" }}>
              <label style={s.label}>Old Password</label>
              <input 
                type="password" 
                placeholder="Enter old password" 
                style={s.input} 
                value={passwords.oldPassword}
                onChange={(e) => setPasswords({...passwords, oldPassword: e.target.value})}
              />
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label style={s.label}>New Password</label>
              <input 
                type="password" 
                placeholder="Enter new password" 
                style={s.input} 
                value={passwords.newPassword}
                onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
              />
            </div>
            <div style={{ marginBottom: "24px" }}>
              <label style={s.label}>Confirm New Password</label>
              <input 
                type="password" 
                placeholder="Confirm new password" 
                style={s.input} 
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
              />
            </div>
            
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button className="btn-secondary" onClick={() => setShowPasswordModal(false)} disabled={loading}>Cancel</button>
              <button className="btn-primary" onClick={handleSavePassword} disabled={loading}>
                {loading ? "Saving..." : "Save Password"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  switch: {
    position: "relative",
    display: "inline-block",
    width: "48px",
    height: "24px",
  },
  slider: {
    position: "absolute",
    cursor: "pointer",
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: "24px",
    transition: "0.4s",
    border: "1px solid var(--border)",
  },
  knob: {
    position: "absolute",
    content: '""',
    height: "16px",
    width: "16px",
    left: "4px",
    bottom: "3px",
    backgroundColor: "white",
    transition: "0.4s",
    borderRadius: "50%",
    boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
  },
  modalOverlay: {
    position: "fixed",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    backdropFilter: "blur(4px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContent: {
    width: "400px",
    padding: "32px",
    boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
  },
  label: {
    display: "block",
    fontSize: "12px",
    color: "var(--text-secondary)",
    marginBottom: "8px",
    fontWeight: "500",
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    background: "var(--bg-surface)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    color: "var(--text-white)",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  }
};
