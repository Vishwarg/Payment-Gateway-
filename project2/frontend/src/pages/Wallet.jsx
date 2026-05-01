import { useState, useEffect } from "react";
import TransactionsTable from "../components/TransactionsTable";

export default function Wallet() {
  const [showTopUp, setShowTopUp] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState(null);
  const [amount, setAmount] = useState("");
  const [transactions, setTransactions] = useState([]);

  // Mock data for merchants
  const merchants = [
    { id: 1, name: "Flipkart", email: "flipkart@papayaa.com", phone: "+91 98765 43210", balance: 125000, maxTopUp: 500000 },
    { id: 2, name: "Myntra", email: "myntra@papayaa.com", phone: "+91 87654 32109", balance: 45000, maxTopUp: 200000 },
    { id: 3, name: "Zomato", email: "zomato@papayaa.com", phone: "+91 76543 21098", balance: 89000, maxTopUp: 300000 },
    { id: 4, name: "Amazon", email: "amazon@papayaa.com", phone: "+91 65432 10987", balance: 210000, maxTopUp: 1000000 },
  ];

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard")
      .then((res) => res.json())
      .then((res) => { setTransactions(res.transactions); })
      .catch(() => { setTransactions([]); });
  }, []);

  const handleTopUpClick = (merchant) => {
    setSelectedMerchant(merchant);
    setShowTopUp(true);
  };

  return (
    <div className="fade-in">
      <h2 className="page-title">💼 Wallet & Merchants</h2>

      <div className="hero-banner">
        <img src="/payout_banner.png" alt="Payouts" style={{ height: "180px" }} />
        <div className="overlay">
          <h3 style={{ color: "white", fontSize: "24px", fontWeight: "700" }}>Merchant Central</h3>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px" }}>Manage merchant balances and top up accounts instantly.</p>
        </div>
      </div>

      <div className="card-flat" style={{ marginBottom: "32px" }}>
        <h4 style={{ marginBottom: "20px", color: "var(--text-white)", fontSize: "18px" }}>Merchants List</h4>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Merchant Name</th>
                <th>Email Address</th>
                <th>Phone Number</th>
                <th>Current Balance</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {merchants.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: "600", color: "var(--text-white)" }}>{m.name}</td>
                  <td>{m.email}</td>
                  <td>{m.phone}</td>
                  <td style={{ color: "var(--accent)", fontWeight: "700" }}>₹{m.balance.toLocaleString()}</td>
                  <td style={{ textAlign: "right" }}>
                    <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "12px" }} onClick={() => handleTopUpClick(m)}>
                      ⚡ Top Up
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transactions Section - Common to all pages as per request */}
      <div className="card-flat">
        <h4 style={{ marginBottom: "20px", color: "var(--text-white)", fontSize: "18px" }}>📋 Recent Transactions</h4>
        <TransactionsTable transactions={transactions} />
      </div>

      {/* Top Up Modal */}
      {showTopUp && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
        }}>
          <div className="card scale-in" style={{ width: "400px", textAlign: "center" }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚡</div>
            <h3 style={{ color: "white", marginBottom: "12px" }}>Top Up for {selectedMerchant.name}</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "8px" }}>
              Available Top-up Limit: <span style={{ color: "var(--accent)", fontWeight: "700" }}>₹{selectedMerchant.maxTopUp.toLocaleString()}</span>
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "12px", marginBottom: "24px" }}>Enter the amount you wish to add to this merchant account.</p>

            <input
              type="number"
              placeholder="Enter Amount"
              className="input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ marginBottom: "20px", textAlign: "center", fontSize: "18px" }}
            />

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => { alert(`Success! ₹${amount} added to ${selectedMerchant.name}`); setShowTopUp(false); setAmount(""); }}
              >
                Confirm
              </button>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setShowTopUp(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
