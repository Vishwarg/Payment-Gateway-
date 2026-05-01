import { useState, useEffect } from "react";
import axios from "axios";

export default function PaymentLinks() {
  const [links, setLinks] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    clientId: "",
    clientSecret: "",
    orderId: "",
    amount: "",
    name: "",
    email: "",
    mobile: "",
    vpa: ""
  });
  
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isMerchant = user.role === "merchant";

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = () => {
    axios.get("http://localhost:5000/api/payment-links", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then((res) => {
        setLinks(res.data.paymentLinks);
      })
      .catch((err) => console.error("Error fetching payment links:", err));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    axios.post("http://localhost:5000/api/payment-links", form, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then((res) => {
        setLinks([res.data.paymentLink, ...links]);
        setIsModalOpen(false);
        setForm({ clientId: "", clientSecret: "", orderId: "", amount: "", name: "", email: "", mobile: "", vpa: "" });
      })
      .catch((err) => console.error("Error creating payment link:", err));
  };

  const filteredLinks = links.filter((link) => {
    const matchSearch = String(link.customerName || link.fullName).toLowerCase().includes(search.toLowerCase()) ||
                        String(link.amount).includes(search) || 
                        String(link.orderId).toLowerCase().includes(search.toLowerCase());
    const matchStatus = status ? link.status === status : true;
    return matchSearch && matchStatus;
  });

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 className="page-title">🔗 Payment Links</h2>
        {isMerchant && (
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            + Create Payment Link
          </button>
        )}
      </div>

      <div className="filter-bar">
        <input 
          className="input" 
          placeholder="Search by Name, Amount, Order ID..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          style={{ width: "300px" }}
        />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "150px" }}>
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Paid">Paid</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      <div className="card-flat table-wrap">
        {filteredLinks.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p style={{ color: "var(--text-muted)" }}>No payment links found.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Link ID</th>
                <th>Full Name</th>
                <th>Amount</th>
                <th>Order ID</th>
                <th>Txn Ref ID</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {filteredLinks.map((link) => (
                <tr key={link.id}>
                  <td style={{ fontFamily: "monospace", color: "var(--text-secondary)" }}>{link.id}</td>
                  <td style={{ fontWeight: "600", color: "var(--text-white)" }}>{link.customerName || link.fullName}</td>
                  <td style={{ fontWeight: "700", color: "var(--accent)" }}>₹{Number(link.amount).toLocaleString()}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "12px", color: "var(--text-muted)" }}>{link.orderId}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "12px", color: "var(--text-muted)" }}>{link.txnRefId}</td>
                  <td>
                    <span className={`badge ${link.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      {link.status}
                    </span>
                  </td>
                  <td style={{ fontSize: "13px", color: "var(--text-muted)" }}>{link.createdAt}</td>
                  <td>
                    <a href={link.link} target="_blank" rel="noreferrer" style={{ color: "var(--info)", textDecoration: "none" }}>
                      Open Link ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0,0,0,0.6)", zIndex: 1000,
          display: "flex", justifyContent: "center", alignItems: "center"
        }}>
          <div className="card" style={{ width: "100%", maxWidth: "500px", background: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, color: "var(--text-white)", fontSize: "18px" }}>Create Payment Link</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "20px" }}
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <input required className="input" placeholder="Client ID" value={form.clientId} onChange={e => setForm({...form, clientId: e.target.value})} />
                <input required type="password" className="input" placeholder="Client Secret" value={form.clientSecret} onChange={e => setForm({...form, clientSecret: e.target.value})} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <input required className="input" placeholder="Order ID" value={form.orderId} onChange={e => setForm({...form, orderId: e.target.value})} />
                <input required type="number" className="input" placeholder="Amount (INR)" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
              </div>
              <input required className="input" placeholder="Customer Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <input type="email" className="input" placeholder="Email (Optional)" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                <input type="tel" className="input" placeholder="Mobile (Optional)" value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} />
              </div>
              <input className="input" placeholder="VPA (Optional)" value={form.vpa} onChange={e => setForm({...form, vpa: e.target.value})} />

              <button type="submit" className="btn-primary" style={{ marginTop: "10px", width: "100%", padding: "12px" }}>
                Generate Link
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
