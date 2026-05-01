import React, { useState, useEffect } from "react";

export default function ProfileDetails() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
      setUser(data);
    } catch (err) {
      console.error("Failed to fetch profile", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ color: "var(--text-muted)", padding: "40px", textAlign: "center" }}>Loading profile...</div>;
  if (!user) return <div style={{ color: "var(--danger)", padding: "40px", textAlign: "center" }}>Failed to load profile details.</div>;

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div>
        <h2 style={{ fontSize: "24px", fontWeight: "800", color: "var(--text-white)", marginBottom: "4px" }}>
          Profile Elements
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
          View all your personal and business information.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        
        {/* Personal Details */}
        <div className="card-flat">
          <h4 style={s.cardTitle}>Personal Details</h4>
          <div style={s.grid}>
            <InfoItem label="Full Name" value={`${user.firstName} ${user.lastName}`} />
            <InfoItem label="Phone Number" value={user.phone} />
            <InfoItem label="Email" value={user.email} />
            <InfoItem label="Role" value="Admin" />
            <InfoItem label="Account Status" value={user.isVerified ? "Active" : "Pending"} status={user.isVerified ? "success" : "warning"} />
            <InfoItem label="Onboarding Status" value={user.password ? "Completed" : "In Progress"} status={user.password ? "success" : "warning"} />
          </div>
        </div>

        {/* Business Details */}
        <div className="card-flat">
          <h4 style={s.cardTitle}>Business Details</h4>
          <div style={s.grid}>
            <InfoItem label="Entity Type" value={user.businessEntityType} />
            <InfoItem label="Industry" value={user.businessIndustry} />
            <InfoItem label="Business PAN" value={user.businessPAN} />
            <InfoItem label="Designation" value={user.designation} />
            <InfoItem label="Business ID" value={user.businessID} />
            <InfoItem label="Register No." value={user.registeredNumber} />
            <InfoItem label="Turnover" value={user.turnover} />
            <InfoItem label="Updated At" value={new Date(user.updatedAt).toLocaleDateString()} />
          </div>
        </div>

        {/* Account Details */}
        <div className="card-flat" style={{ gridColumn: "1 / -1" }}>
          <h4 style={s.cardTitle}>Account Details</h4>
          <div style={s.grid4}>
            <InfoItem label="Created At" value={new Date(user.createdAt).toLocaleDateString()} />
            <InfoItem label="Updated At" value={new Date(user.updatedAt).toLocaleDateString()} />
            <InfoItem label="Last Login" value={new Date().toLocaleDateString() + " (Recent)"} />
            <InfoItem label="2FA Enabled" value={user.twoFactorEnabled ? "Yes" : "No"} />
            <InfoItem label="Commission % Payin" value="1.5%" />
            <InfoItem label="Commission % Payout" value="0.5%" />
            <InfoItem label="GST % Payin" value="18%" />
            <InfoItem label="GST % Payout" value="18%" />
          </div>
        </div>

        {/* Security Summary & Channel Partner */}
        <div className="card-flat">
          <h4 style={s.cardTitle}>Security Setting Overview</h4>
          <div style={s.grid}>
            <InfoItem label="2 Factor Authentication" value={user.twoFactorEnabled ? "Enabled" : "Disabled"} status={user.twoFactorEnabled ? "success" : "warning"} />
            <InfoItem label="Last Login IP" value="192.168.1.45" />
          </div>
        </div>

        <div className="card-flat">
          <h4 style={s.cardTitle}>Channel Partner</h4>
          <div style={s.grid}>
            <InfoItem label="Partner Name" value="FinServe Global Solutions" />
            <InfoItem label="Partner Level" value="Tier 1" />
          </div>
        </div>

      </div>
    </div>
  );
}

function InfoItem({ label, value, status }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <span style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--text-muted)", fontWeight: "600" }}>
        {label}
      </span>
      <span style={{ 
        fontSize: "14px", 
        color: status === "success" ? "var(--success)" : "var(--text-white)", 
        fontWeight: "500" 
      }}>
        {value}
      </span>
    </div>
  );
}

const s = {
  cardTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "var(--text-white)",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "1px solid var(--border)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },
  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
  }
};
