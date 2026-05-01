import React, { useState, useEffect } from "react";

export default function DeveloperDashboard() {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/auth/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setClientId(data.clientId || "Not generated yet");
      setClientSecret(data.clientSecret || "Not generated yet");
    } catch (err) {
      console.error("Failed to fetch API keys", err);
    }
  };

  const generateNewKey = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/auth/regenerate-keys", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setClientId(data.clientId);
      setClientSecret(data.clientSecret);
    } catch (err) {
      console.error("Failed to regenerate keys", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, type) => {
    if (text === "Not generated yet") return;
    navigator.clipboard.writeText(text);
    if (type === 'id') {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } else {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: "800px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "32px" }}>
        <div>
          <h2 style={{ fontSize: "24px", fontWeight: "800", color: "var(--text-white)", marginBottom: "4px" }}>
            Developer Dashboard
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
            Manage your API keys for integration with paPAYaa services.
          </p>
        </div>
        <button className="btn-primary" onClick={generateNewKey} disabled={loading}>
          {loading ? "Generating..." : "Generate New Keys"}
        </button>
      </div>

      <div className="card-flat">
        <h4 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-white)", marginBottom: "20px", borderBottom: "1px solid var(--border)", paddingBottom: "12px" }}>API Credentials</h4>
        
        <div style={{ marginBottom: "24px" }}>
          <label style={s.label}>Client ID</label>
          <div style={s.inputWrapper}>
            <input type="text" readOnly value={clientId} style={s.input} />
            <button style={s.copyBtn} onClick={() => handleCopy(clientId, 'id')}>
              {copiedId ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        <div>
          <label style={s.label}>Client Secret</label>
          <div style={s.inputWrapper}>
            <input 
              type={showSecret ? "text" : "password"} 
              readOnly 
              value={clientSecret} 
              style={{...s.input, letterSpacing: showSecret ? "normal" : "2px"}} 
            />
            <div style={{ position: "absolute", right: "80px", cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setShowSecret(!showSecret)}>
              {showSecret ? "👁️" : "👁️‍🗨️"}
            </div>
            <button style={s.copyBtn} onClick={() => handleCopy(clientSecret, 'secret')}>
              {copiedSecret ? "Copied!" : "Copy"}
            </button>
          </div>
          <p style={{ fontSize: "12px", color: "var(--warning)", marginTop: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
            <span>⚠️</span> Keep your client secret confidential. Never share it publicly.
          </p>
        </div>
      </div>
    </div>
  );
}

const s = {
  label: {
    display: "block",
    fontSize: "12px",
    color: "var(--text-secondary)",
    marginBottom: "8px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  inputWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center"
  },
  input: {
    width: "100%",
    padding: "14px 100px 14px 16px",
    background: "var(--bg-surface)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    color: "var(--text-white)",
    fontSize: "15px",
    fontFamily: "monospace",
    outline: "none",
    boxSizing: "border-box",
  },
  copyBtn: {
    position: "absolute",
    right: "8px",
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    color: "var(--text-white)",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s"
  }
};
