import { useState, useEffect, useRef, forwardRef } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/invoices";
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

// ─── Helpers ───
const calcSubtotal = (items) =>
  items.reduce((s, i) => s + (i.qty * i.rate - (i.discount || 0)), 0);
const calcTax = (items, rate) => Math.round(calcSubtotal(items) * rate / 100);
const calcTotal = (items, rate) => calcSubtotal(items) + calcTax(items, rate);

// ─── Status colours ───
const statusStyle = (s) => {
  const map = {
    Draft: { bg: "rgba(100,100,100,0.15)", color: "#888" },
    Sent: { bg: "rgba(59,130,246,0.12)", color: "#3b82f6" },
    Paid: { bg: "rgba(16,185,129,0.12)", color: "#10b981" },
    Overdue: { bg: "rgba(239,68,68,0.12)", color: "#ef4444" },
  };
  const m = map[s] || map.Draft;
  return {
    display: "inline-block", padding: "5px 14px", borderRadius: "20px",
    fontSize: "12px", fontWeight: "700", background: m.bg, color: m.color,
  };
};

// ═══════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════
export default function Invoices() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isMerchant = user.role === "merchant";

  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewing, setViewing] = useState(null);     // invoice object being viewed/edited
  const [editing, setEditing] = useState(false);     // is in edit mode
  const [creating, setCreating] = useState(false);   // new invoice flow
  const printRef = useRef();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = () => {
    axios.get(API, { headers: headers() })
      .then(r => setInvoices(r.data.invoices || []))
      .catch(() => setInvoices([]));
  };

  // ─── Filter ───
  const filtered = invoices.filter(inv => {
    const q = search.toLowerCase();
    const matchSearch =
      inv.id.toLowerCase().includes(q) ||
      (inv.customer?.name || "").toLowerCase().includes(q) ||
      (inv.merchantDetails?.name || "").toLowerCase().includes(q) ||
      String(calcTotal(inv.items, inv.taxRate)).includes(q);
    const matchStatus = statusFilter ? inv.status === statusFilter : true;
    return matchSearch && matchStatus;
  });

  // ─── Actions ───
  const handleDelete = (id) => {
    if (!window.confirm("Delete this invoice?")) return;
    axios.delete(`${API}/${id}`, { headers: headers() })
      .then(() => { fetchAll(); if (viewing?.id === id) setViewing(null); })
      .catch(e => alert("Delete failed"));
  };

  const handleSave = (inv, asStatus) => {
    const payload = { ...inv, status: asStatus || inv.status };
    const promise = creating
      ? axios.post(API, payload, { headers: headers() })
      : axios.put(`${API}/${inv.id}`, payload, { headers: headers() });

    promise.then(() => {
      fetchAll();
      setViewing(null);
      setEditing(false);
      setCreating(false);
    }).catch(e => alert("Save failed"));
  };

  const handleDownload = (inv) => {
    const win = window.open("", "_blank");
    win.document.write(generateInvoiceHTML(inv));
    win.document.close();
    setTimeout(() => { win.print(); }, 400);
  };

  const openNew = () => {
    setViewing({
      id: "NEW",
      merchant: user.name || "",
      status: "Draft",
      createdAt: new Date().toISOString().split("T")[0],
      dueDate: "",
      companyName: "paPAYaa",
      customer: { name: "", gstn: "", address: "" },
      merchantDetails: { name: user.name || "", gstn: "", address: "" },
      items: [{ description: "", qty: 1, rate: 0, discount: 0 }],
      taxRate: 18,
      notes: "",
    });
    setEditing(true);
    setCreating(true);
  };

  // ─── LIST VIEW ───
  if (!viewing) {
    return (
      <div className="fade-in">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <h2 className="page-title" style={{ marginBottom: 0 }}>🧾 Invoices</h2>
          {isMerchant && (
            <button className="btn-primary" onClick={openNew} style={{ gap: "6px" }}>
              + New Invoice
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="filter-bar" style={{ marginBottom: "20px" }}>
          <div style={{ position: "relative", width: "300px" }}>
            <input className="input" placeholder="Search by ID, customer, amount…"
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: "40px" }} />
            <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>🔍</span>
          </div>
          <select className="input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: "150px" }}>
            <option value="">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        {/* Quick stats */}
        <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }} className="stagger">
          {[
            { label: "Total", value: invoices.length, color: "var(--accent)" },
            { label: "Paid", value: invoices.filter(i => i.status === "Paid").length, color: "var(--success)" },
            { label: "Draft", value: invoices.filter(i => i.status === "Draft").length, color: "var(--text-muted)" },
            { label: "Overdue", value: invoices.filter(i => i.status === "Overdue").length, color: "var(--danger)" },
          ].map((s, i) => (
            <div key={i} style={{
              flex: 1, padding: "16px 20px", background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between",
              transition: "all 0.3s ease",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = s.color; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              <div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", fontWeight: "600" }}>{s.label}</div>
                <div style={{ fontSize: "22px", fontWeight: "700", color: s.color, marginTop: "4px" }}>{s.value}</div>
              </div>
              <div style={{ width: "4px", height: "32px", borderRadius: "2px", background: s.color, opacity: 0.5 }} />
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="card-flat table-wrap">
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🧾</div>
              <p style={{ color: "var(--text-muted)" }}>No invoices found.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Customer</th>
                  {!isMerchant && <th>Merchant</th>}
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Due Date</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(inv => (
                  <tr key={inv.id}>
                    <td style={{ fontFamily: "monospace", fontWeight: "600", color: "var(--text-white)" }}>{inv.id}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{inv.customer?.name || "—"}</td>
                    {!isMerchant && <td style={{ fontWeight: "600", color: "var(--text-white)" }}>{inv.merchant}</td>}
                    <td style={{ fontWeight: "700", color: "var(--accent)" }}>₹{calcTotal(inv.items, inv.taxRate).toLocaleString()}</td>
                    <td><span style={statusStyle(inv.status)}>{inv.status}</span></td>
                    <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>{inv.createdAt}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>{inv.dueDate || "—"}</td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                        <ActionBtn label="View" icon="👁" onClick={() => { setViewing(inv); setEditing(false); setCreating(false); }} />
                        <ActionBtn label="Download" icon="📥" onClick={() => handleDownload(inv)} />
                        {isMerchant && <ActionBtn label="Delete" icon="🗑" danger onClick={() => handleDelete(inv.id)} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  // ─── DETAIL / EDIT VIEW ───
  return (
    <InvoiceDetail
      invoice={viewing}
      editing={editing}
      creating={creating}
      isMerchant={isMerchant}
      onBack={() => { setViewing(null); setEditing(false); setCreating(false); }}
      onEdit={() => setEditing(true)}
      onSave={handleSave}
      onDownload={handleDownload}
      onDelete={handleDelete}
      ref={printRef}
    />
  );
}

// ═══════════════════════════════════════════════
// ACTION BUTTON
// ═══════════════════════════════════════════════
function ActionBtn({ label, icon, onClick, danger }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      title={label}
      style={{
        background: hovered
          ? (danger ? "var(--danger-bg)" : "var(--accent-soft)")
          : "rgba(255,255,255,0.04)",
        border: "1px solid",
        borderColor: hovered
          ? (danger ? "var(--danger)" : "var(--accent)")
          : "var(--border)",
        color: hovered
          ? (danger ? "var(--danger)" : "var(--accent)")
          : "var(--text-muted)",
        width: "34px", height: "34px", borderRadius: "8px",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", fontSize: "14px", transition: "all 0.2s",
      }}
    >
      {icon}
    </button>
  );
}

// ═══════════════════════════════════════════════
// INVOICE DETAIL / EDITOR
// ═══════════════════════════════════════════════
const InvoiceDetail = forwardRef(function InvoiceDetail(
  { invoice, editing, creating, isMerchant, onBack, onEdit, onSave, onDownload, onDelete },
  ref
) {
  const [form, setForm] = useState(JSON.parse(JSON.stringify(invoice)));

  const updateItem = (idx, field, value) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: field === "description" ? value : Number(value) || 0 };
    setForm({ ...form, items });
  };
  const addItem = () => setForm({ ...form, items: [...form.items, { description: "", qty: 1, rate: 0, discount: 0 }] });
  const removeItem = (idx) => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });

  const sub = calcSubtotal(form.items);
  const tax = calcTax(form.items, form.taxRate);
  const total = sub + tax;

  // READ-ONLY VIEW
  if (!editing) {
    return (
      <div className="fade-in">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <button className="btn-secondary" onClick={onBack} style={{ padding: "10px 20px", fontSize: "13px" }}>
            ← Back to Invoices
          </button>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="btn-secondary" onClick={() => onDownload(form)} style={{ padding: "10px 18px", fontSize: "13px" }}>📥 Download</button>
            {isMerchant && (
              <>
                <button className="btn-primary" onClick={onEdit} style={{ padding: "10px 18px", fontSize: "13px" }}>✏️ Edit</button>
                <button className="btn-secondary" onClick={() => onDelete(form.id)}
                  style={{ padding: "10px 18px", fontSize: "13px", borderColor: "var(--danger)", color: "var(--danger)" }}>
                  🗑 Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Invoice Preview Card */}
        <div className="card-flat" ref={ref} style={{ maxWidth: "900px", margin: "0 auto" }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px", paddingBottom: "24px", borderBottom: "1px solid var(--border)" }}>
            <div>
              <h2 style={{ fontSize: "28px", fontWeight: "800", color: "var(--accent)", marginBottom: "4px" }}>paPAYaa</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Payment Gateway Services</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <h3 style={{ fontSize: "22px", fontWeight: "700", color: "var(--text-white)", marginBottom: "6px" }}>INVOICE</h3>
              <p style={{ fontFamily: "monospace", color: "var(--text-secondary)", fontSize: "14px" }}>{form.id}</p>
              <div style={{ marginTop: "8px" }}><span style={statusStyle(form.status)}>{form.status}</span></div>
            </div>
          </div>

          {/* From / To */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px", marginBottom: "32px" }}>
            <div>
              <h4 style={sectionTitle}>From (Merchant)</h4>
              <p style={detailText}>{form.merchantDetails?.name || "—"}</p>
              <p style={mutedText}>GSTN: {form.merchantDetails?.gstn || "—"}</p>
              <p style={mutedText}>{form.merchantDetails?.address || "—"}</p>
            </div>
            <div>
              <h4 style={sectionTitle}>To (Customer)</h4>
              <p style={detailText}>{form.customer?.name || "—"}</p>
              <p style={mutedText}>GSTN: {form.customer?.gstn || "—"}</p>
              <p style={mutedText}>{form.customer?.address || "—"}</p>
            </div>
          </div>

          {/* Dates */}
          <div style={{ display: "flex", gap: "40px", marginBottom: "28px" }}>
            <div><span style={mutedText}>Date: </span><span style={detailText}>{form.createdAt}</span></div>
            <div><span style={mutedText}>Due: </span><span style={detailText}>{form.dueDate || "—"}</span></div>
          </div>

          {/* Items table */}
          <div className="table-wrap" style={{ marginBottom: "24px" }}>
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Description</th><th>Qty</th><th>Rate</th><th>Discount</th><th style={{ textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {form.items.map((item, i) => (
                  <tr key={i}>
                    <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                    <td style={{ color: "var(--text-white)", fontWeight: "500" }}>{item.description || "—"}</td>
                    <td>{item.qty}</td>
                    <td>₹{Number(item.rate).toLocaleString()}</td>
                    <td style={{ color: "var(--danger)" }}>{item.discount ? `−₹${Number(item.discount).toLocaleString()}` : "—"}</td>
                    <td style={{ textAlign: "right", fontWeight: "700", color: "var(--accent)" }}>
                      ₹{(item.qty * item.rate - (item.discount || 0)).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div style={{ width: "280px" }}>
              <div style={totalRow}><span>Subtotal</span><span>₹{sub.toLocaleString()}</span></div>
              <div style={totalRow}><span>GST ({form.taxRate}%)</span><span>₹{tax.toLocaleString()}</span></div>
              <div style={{ ...totalRow, borderTop: "2px solid var(--accent)", paddingTop: "12px", marginTop: "8px" }}>
                <span style={{ fontWeight: "700", color: "var(--text-white)", fontSize: "16px" }}>Total</span>
                <span style={{ fontWeight: "800", color: "var(--accent)", fontSize: "18px" }}>₹{total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {form.notes && (
            <div style={{ marginTop: "28px", padding: "16px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)" }}>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: "6px", fontWeight: "600" }}>Notes</p>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>{form.notes}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── EDIT / CREATE VIEW ───
  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <button className="btn-secondary" onClick={onBack} style={{ padding: "10px 20px", fontSize: "13px" }}>
          ← Cancel
        </button>
        <div style={{ display: "flex", gap: "10px" }}>
          <button className="btn-secondary" onClick={() => onSave(form, "Draft")} style={{ padding: "10px 18px", fontSize: "13px" }}>
            💾 Save as Draft
          </button>
          <button className="btn-primary" onClick={() => onSave(form, "Sent")} style={{ padding: "10px 18px", fontSize: "13px" }}>
            📤 Save & Send
          </button>
        </div>
      </div>

      <div className="card-flat" style={{ maxWidth: "900px", margin: "0 auto" }}>
        <h3 style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-white)", marginBottom: "24px" }}>
          {creating ? "Create New Invoice" : `Edit ${form.id}`}
        </h3>

        {/* Dates */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "28px" }}>
          <div>
            <label style={labelStyle}>Invoice Date</label>
            <input className="input" type="date" value={form.createdAt} onChange={e => setForm({ ...form, createdAt: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Due Date</label>
            <input className="input" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
          </div>
        </div>

        {/* Merchant / Customer */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "28px" }}>
          <div style={sectionCard}>
            <h4 style={sectionTitle}>Merchant Details</h4>
            <label style={labelStyle}>Name</label>
            <input className="input" value={form.merchantDetails.name} onChange={e => setForm({ ...form, merchantDetails: { ...form.merchantDetails, name: e.target.value } })} style={{ marginBottom: "10px" }} />
            <label style={labelStyle}>GSTN</label>
            <input className="input" value={form.merchantDetails.gstn} onChange={e => setForm({ ...form, merchantDetails: { ...form.merchantDetails, gstn: e.target.value } })} style={{ marginBottom: "10px" }} />
            <label style={labelStyle}>Address</label>
            <textarea className="input" value={form.merchantDetails.address} rows={2} onChange={e => setForm({ ...form, merchantDetails: { ...form.merchantDetails, address: e.target.value } })} />
          </div>
          <div style={sectionCard}>
            <h4 style={sectionTitle}>Customer Details</h4>
            <label style={labelStyle}>Name</label>
            <input className="input" value={form.customer.name} onChange={e => setForm({ ...form, customer: { ...form.customer, name: e.target.value } })} style={{ marginBottom: "10px" }} />
            <label style={labelStyle}>GSTN</label>
            <input className="input" value={form.customer.gstn} onChange={e => setForm({ ...form, customer: { ...form.customer, gstn: e.target.value } })} style={{ marginBottom: "10px" }} />
            <label style={labelStyle}>Address</label>
            <textarea className="input" value={form.customer.address} rows={2} onChange={e => setForm({ ...form, customer: { ...form.customer, address: e.target.value } })} />
          </div>
        </div>

        {/* Items */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h4 style={sectionTitle}>Line Items</h4>
            <button className="btn-secondary" onClick={addItem} style={{ padding: "6px 14px", fontSize: "12px" }}>+ Add Item</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Description</th><th style={{ width: "80px" }}>Qty</th><th style={{ width: "110px" }}>Rate (₹)</th><th style={{ width: "110px" }}>Discount (₹)</th><th style={{ width: "110px", textAlign: "right" }}>Amount</th><th style={{ width: "50px" }}></th></tr>
              </thead>
              <tbody>
                {form.items.map((item, i) => (
                  <tr key={i}>
                    <td><input className="input" value={item.description} onChange={e => updateItem(i, "description", e.target.value)} style={{ padding: "8px 10px", fontSize: "13px" }} /></td>
                    <td><input className="input" type="number" value={item.qty} onChange={e => updateItem(i, "qty", e.target.value)} style={{ padding: "8px 10px", fontSize: "13px" }} /></td>
                    <td><input className="input" type="number" value={item.rate} onChange={e => updateItem(i, "rate", e.target.value)} style={{ padding: "8px 10px", fontSize: "13px" }} /></td>
                    <td><input className="input" type="number" value={item.discount} onChange={e => updateItem(i, "discount", e.target.value)} style={{ padding: "8px 10px", fontSize: "13px" }} /></td>
                    <td style={{ textAlign: "right", fontWeight: "700", color: "var(--accent)", fontSize: "14px" }}>₹{(item.qty * item.rate - (item.discount || 0)).toLocaleString()}</td>
                    <td>
                      {form.items.length > 1 && (
                        <button onClick={() => removeItem(i)} style={{ background: "transparent", border: "none", color: "var(--danger)", cursor: "pointer", fontSize: "16px" }}>×</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tax + Totals */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div style={{ width: "200px" }}>
            <label style={labelStyle}>Tax Rate (%)</label>
            <input className="input" type="number" value={form.taxRate} onChange={e => setForm({ ...form, taxRate: Number(e.target.value) || 0 })} />
          </div>
          <div style={{ width: "280px" }}>
            <div style={totalRow}><span>Subtotal</span><span>₹{sub.toLocaleString()}</span></div>
            <div style={totalRow}><span>GST ({form.taxRate}%)</span><span>₹{tax.toLocaleString()}</span></div>
            <div style={{ ...totalRow, borderTop: "2px solid var(--accent)", paddingTop: "12px", marginTop: "8px" }}>
              <span style={{ fontWeight: "700", color: "var(--text-white)", fontSize: "16px" }}>Total</span>
              <span style={{ fontWeight: "800", color: "var(--accent)", fontSize: "18px" }}>₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label style={labelStyle}>Notes</label>
          <textarea className="input" rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes or terms…" />
        </div>
      </div>
    </div>
  );
});

// ═══════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════
const sectionTitle = {
  fontSize: "13px", fontWeight: "700", color: "var(--text-white)",
  textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "12px",
};
const detailText = { color: "var(--text-white)", fontSize: "15px", fontWeight: "500", marginBottom: "4px" };
const mutedText = { color: "var(--text-muted)", fontSize: "13px", marginBottom: "2px" };
const labelStyle = {
  display: "block", fontSize: "12px", fontWeight: "600",
  color: "var(--text-secondary)", marginBottom: "6px",
  textTransform: "uppercase", letterSpacing: "0.4px",
};
const sectionCard = {
  padding: "20px", borderRadius: "12px",
  background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)",
};
const totalRow = {
  display: "flex", justifyContent: "space-between", padding: "8px 0",
  fontSize: "14px", color: "var(--text-secondary)",
};

// ═══════════════════════════════════════════════
// PDF-READY HTML GENERATOR
// ═══════════════════════════════════════════════
function generateInvoiceHTML(inv) {
  const sub = calcSubtotal(inv.items);
  const tax = calcTax(inv.items, inv.taxRate);
  const total = sub + tax;

  const itemRows = inv.items.map((item, i) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#555;">${i + 1}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;font-weight:500;">${item.description || "—"}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;text-align:center;">${item.qty}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;text-align:right;">₹${Number(item.rate).toLocaleString()}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;text-align:right;color:#e74c3c;">${item.discount ? `−₹${Number(item.discount).toLocaleString()}` : "—"}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eee;text-align:right;font-weight:700;color:#FF6B4A;">₹${(item.qty * item.rate - (item.discount || 0)).toLocaleString()}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html>
<head>
  <title>Invoice ${inv.id}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:'Outfit',sans-serif; background:#f8f9fa; color:#333; padding:40px; }
    .invoice-box { max-width:800px; margin:auto; background:white; border-radius:16px; padding:48px; box-shadow:0 4px 24px rgba(0,0,0,0.08); }
    @media print {
      body { background:white; padding:0; }
      .invoice-box { box-shadow:none; border-radius:0; padding:20px; }
    }
  </style>
</head>
<body>
  <div class="invoice-box">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px;padding-bottom:24px;border-bottom:2px solid #FF6B4A;">
      <div>
        <h1 style="font-size:32px;font-weight:800;color:#FF6B4A;margin-bottom:4px;">paPAYaa</h1>
        <p style="color:#888;font-size:13px;">Payment Gateway Services</p>
      </div>
      <div style="text-align:right;">
        <h2 style="font-size:24px;font-weight:700;color:#333;margin-bottom:4px;">INVOICE</h2>
        <p style="font-family:monospace;color:#666;font-size:14px;">${inv.id}</p>
        <p style="margin-top:8px;display:inline-block;padding:4px 14px;border-radius:20px;font-size:12px;font-weight:700;background:${inv.status === "Paid" ? "#e8f8f0;color:#10b981" : inv.status === "Overdue" ? "#fde8e8;color:#ef4444" : "#f0f0f0;color:#666"};">${inv.status}</p>
      </div>
    </div>

    <div style="display:flex;gap:40px;margin-bottom:32px;">
      <div style="flex:1;">
        <h4 style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:10px;">From (Merchant)</h4>
        <p style="font-weight:600;font-size:15px;margin-bottom:4px;">${inv.merchantDetails?.name || "—"}</p>
        <p style="color:#888;font-size:13px;">GSTN: ${inv.merchantDetails?.gstn || "—"}</p>
        <p style="color:#888;font-size:13px;">${inv.merchantDetails?.address || "—"}</p>
      </div>
      <div style="flex:1;">
        <h4 style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#999;margin-bottom:10px;">To (Customer)</h4>
        <p style="font-weight:600;font-size:15px;margin-bottom:4px;">${inv.customer?.name || "—"}</p>
        <p style="color:#888;font-size:13px;">GSTN: ${inv.customer?.gstn || "—"}</p>
        <p style="color:#888;font-size:13px;">${inv.customer?.address || "—"}</p>
      </div>
    </div>

    <div style="display:flex;gap:40px;margin-bottom:28px;">
      <p style="color:#888;font-size:13px;">Date: <strong style="color:#333;">${inv.createdAt}</strong></p>
      <p style="color:#888;font-size:13px;">Due: <strong style="color:#333;">${inv.dueDate || "—"}</strong></p>
    </div>

    <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
      <thead>
        <tr style="background:#fafafa;">
          <th style="padding:12px 14px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;border-bottom:2px solid #eee;">#</th>
          <th style="padding:12px 14px;text-align:left;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;border-bottom:2px solid #eee;">Description</th>
          <th style="padding:12px 14px;text-align:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;border-bottom:2px solid #eee;">Qty</th>
          <th style="padding:12px 14px;text-align:right;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;border-bottom:2px solid #eee;">Rate</th>
          <th style="padding:12px 14px;text-align:right;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;border-bottom:2px solid #eee;">Discount</th>
          <th style="padding:12px 14px;text-align:right;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#999;border-bottom:2px solid #eee;">Amount</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <div style="display:flex;justify-content:flex-end;">
      <div style="width:260px;">
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:14px;color:#666;"><span>Subtotal</span><span>₹${sub.toLocaleString()}</span></div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:14px;color:#666;"><span>GST (${inv.taxRate}%)</span><span>₹${tax.toLocaleString()}</span></div>
        <div style="display:flex;justify-content:space-between;padding:12px 0 0;margin-top:8px;border-top:2px solid #FF6B4A;">
          <span style="font-weight:700;font-size:16px;color:#333;">Total</span>
          <span style="font-weight:800;font-size:18px;color:#FF6B4A;">₹${total.toLocaleString()}</span>
        </div>
      </div>
    </div>

    ${inv.notes ? `
    <div style="margin-top:32px;padding:16px;border-radius:8px;background:#fafafa;border:1px solid #eee;">
      <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.6px;color:#999;margin-bottom:6px;font-weight:600;">Notes</p>
      <p style="color:#666;font-size:14px;">${inv.notes}</p>
    </div>` : ""}

    <div style="margin-top:40px;padding-top:20px;border-top:1px solid #eee;text-align:center;">
      <p style="color:#bbb;font-size:12px;">Generated by paPAYaa Payment Gateway • Thank you for your business</p>
    </div>
  </div>
</body>
</html>`;
}
