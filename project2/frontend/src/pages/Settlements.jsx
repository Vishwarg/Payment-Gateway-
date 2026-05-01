import { useState, useEffect, useRef } from "react";

/* ─── Tiny Custom Calendar ─── */
function CustomCalendar({ value, onChange, onClose }) {
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  const today = new Date();
  const [viewYear, setViewYear] = useState(value ? value.getFullYear() : today.getFullYear());
  const [viewMonth, setViewMonth] = useState(value ? value.getMonth() : today.getMonth());

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const isSameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const isToday = (d) => isSameDay(new Date(viewYear, viewMonth, d), today);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  const selectDay = (d) => {
    onChange(new Date(viewYear, viewMonth, d));
    onClose();
  };

  return (
    <div style={calStyles.wrap}>
      {/* Header */}
      <div style={calStyles.header}>
        <button type="button" onClick={prevMonth} style={calStyles.navBtn}>‹</button>
        <span style={calStyles.monthLabel}>{MONTHS[viewMonth]} {viewYear}</span>
        <button type="button" onClick={nextMonth} style={calStyles.navBtn}>›</button>
      </div>
      {/* Day names */}
      <div style={calStyles.grid}>
        {DAYS.map(d => <div key={d} style={calStyles.dayName}>{d}</div>)}
        {/* Blank cells before first day */}
        {Array.from({ length: firstDay }).map((_, i) => <div key={`b${i}`} />)}
        {/* Days */}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
          const sel = isSameDay(value, new Date(viewYear, viewMonth, d));
          const todayMark = isToday(d);
          return (
            <button
              key={d}
              type="button"
              onClick={() => selectDay(d)}
              style={{
                ...calStyles.dayBtn,
                background: sel ? "var(--accent-gradient)" : todayMark ? "rgba(255,107,74,0.1)" : "transparent",
                color: sel ? "#fff" : todayMark ? "var(--accent)" : "var(--text-primary)",
                border: todayMark && !sel ? "1px solid rgba(255,107,74,0.3)" : "1px solid transparent",
                fontWeight: sel || todayMark ? "700" : "400",
              }}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const calStyles = {
  wrap: {
    position: "absolute", top: "calc(100% + 8px)", left: 0, zIndex: 9999,
    background: "var(--bg-card)", border: "1px solid var(--border)",
    borderRadius: "14px", padding: "16px", width: "300px",
    boxShadow: "0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)",
    animation: "fadeIn 0.2s ease-out",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px",
  },
  monthLabel: { fontSize: "14px", fontWeight: "700", color: "var(--text-white)", letterSpacing: "-0.3px" },
  navBtn: {
    width: "30px", height: "30px", borderRadius: "8px",
    background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)",
    color: "var(--text-secondary)", fontSize: "16px", cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.2s",
    fontFamily: "inherit",
  },
  grid: {
    display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px",
  },
  dayName: {
    textAlign: "center", fontSize: "10px", fontWeight: "700", color: "var(--text-muted)",
    textTransform: "uppercase", letterSpacing: "0.5px", padding: "6px 0",
  },
  dayBtn: {
    width: "100%", aspectRatio: "1", borderRadius: "8px",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "13px", cursor: "pointer", transition: "all 0.15s",
    fontFamily: "inherit",
  },
};


/* ─── Date Picker Input ─── */
function DatePickerInput({ label, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const formatted = value ? `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,"0")}-${String(value.getDate()).padStart(2,"0")}` : "";

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <div
        className="input"
        onClick={() => setOpen(!open)}
        style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", width: "175px", padding: "10px 14px", userSelect: "none" }}
      >
        <span style={{ fontSize: "14px" }}>📅</span>
        <span style={{ fontSize: "13px", color: value ? "var(--text-primary)" : "var(--text-muted)", flex: 1 }}>
          {value ? formatted : label}
        </span>
        <span style={{ fontSize: "9px", color: "var(--text-muted)", transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "rotate(0)" }}>▼</span>
      </div>
      {open && <CustomCalendar value={value} onChange={(d) => { onChange(d); setOpen(false); }} onClose={() => setOpen(false)} />}
    </div>
  );
}


/* ─── Settlements Page ─── */
export default function Settlements() {
  const [data, setData] = useState([]);
  const [status, setStatus] = useState("");
  const [merchantFilter, setMerchantFilter] = useState("");
  const [range, setRange] = useState("all");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [selectedMerchant, setSelectedMerchant] = useState("");
  const [settleAmount, setSettleAmount] = useState("");
  const [strNumber, setStrNumber] = useState("");
  const [settleStatus, setSettleStatus] = useState("Success");
  const [transferMode, setTransferMode] = useState("IMPS");

  const merchants = ["Amazon", "Flipkart", "Myntra", "Zomato"];
  const merchantBanks = {
    Amazon: "HDFC Bank (**** 1234)",
    Flipkart: "SBI Bank (**** 5678)",
    Myntra: "Kotak Bank (**** 7890)",
    Zomato: "Axis Bank (**** 3456)",
  };

  useEffect(() => {
    const mockData = Array.from({ length: 45 }, (_, i) => {
      const collAmt = Math.floor(Math.random() * 100000) + 1000;
      const svcCharge = 0;
      const amount = collAmt - svcCharge;
      const statuses = ["Success", "Pending", "Failed"];
      const randStatus = statuses[Math.floor(Math.random() * statuses.length)];
      return {
        id: `SETL${i + 1001}`,
        fullName: merchants[Math.floor(Math.random() * merchants.length)],
        collectionAmount: collAmt,
        serviceCharge: svcCharge,
        amount,
        transferAmount: randStatus === "Success" ? amount : 0,
        transferId: randStatus === "Success" ? `TXN_${Math.random().toString(36).substr(2, 8).toUpperCase()}` : "-",
        str: `STR${Math.floor(Math.random() * 900000) + 100000}`,
        status: randStatus,
        date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString().split("T")[0],
        mode: ["IMPS", "NEFT", "RTGS", "UPI"][Math.floor(Math.random() * 4)]
      };
    });
    setData(mockData);
    // eslint-disable-next-line
  }, []);

  const getStatusBadge = (s) => {
    const sl = (s || "").toLowerCase();
    if (sl === "success") return "badge badge-success";
    if (sl === "failed") return "badge badge-danger";
    return "badge badge-warning";
  };

  const handleManualSettle = (e) => {
    e.preventDefault();
    if (!selectedMerchant || !settleAmount || !strNumber) return;
    const newSettlement = {
      id: `SETL${Math.floor(Math.random() * 9000) + 1000}`,
      fullName: selectedMerchant,
      collectionAmount: Number(settleAmount),
      serviceCharge: 0,
      amount: Number(settleAmount),
      transferAmount: Number(settleAmount),
      transferId: `MANUAL_${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      str: strNumber,
      status: settleStatus,
      date: new Date().toISOString().split("T")[0],
      mode: transferMode
    };
    setData([newSettlement, ...data]);
    setShowModal(false);
    setSelectedMerchant(""); setSettleAmount(""); setStrNumber("");
    setSettleStatus("Success"); setTransferMode("IMPS");
  };

  const downloadReceipt = () => {
    if (!selectedReceipt) return;
    const receiptContent = `
=================================
       SETTLEMENT RECEIPT
=================================
Date: ${selectedReceipt.date}
Receipt ID: ${selectedReceipt.id}
---------------------------------
Merchant: ${selectedReceipt.fullName}
Transfer ID: ${selectedReceipt.transferId}
STR/Ref No: ${selectedReceipt.str}
Status: ${selectedReceipt.status}
---------------------------------
Collection Amount: INR ${selectedReceipt.collectionAmount}
Service Charge: INR ${selectedReceipt.serviceCharge}
Net Settled Amount: INR ${selectedReceipt.amount}
=================================`;
    const blob = new Blob([receiptContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `Receipt_${selectedReceipt.id}.txt`; a.click();
  };

  /* ─── Date helpers ─── */
  const formatLocalDate = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

  const getDateRange = () => {
    const today = new Date();
    if (range === "today") { const d = formatLocalDate(today); return { start: d, end: d }; }
    if (range === "7d") { const p = new Date(); p.setDate(today.getDate()-7); return { start: formatLocalDate(p), end: formatLocalDate(today) }; }
    if (range === "30d") { const p = new Date(); p.setDate(today.getDate()-30); return { start: formatLocalDate(p), end: formatLocalDate(today) }; }
    if (range === "custom") return { start: startDate ? formatLocalDate(startDate) : null, end: endDate ? formatLocalDate(endDate) : null };
    return null;
  };

  // Filtering
  const filteredData = data.filter(item => {
    if (status && item.status.toLowerCase() !== status.toLowerCase()) return false;
    if (merchantFilter && item.fullName.toLowerCase() !== merchantFilter.toLowerCase()) return false;
    const dr = getDateRange();
    if (dr) {
      if (dr.start && item.date < dr.start) return false;
      if (dr.end   && item.date > dr.end)   return false;
    }
    return true;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  const rangeOptions = [
    { label: "All", value: "all" },
    { label: "Today", value: "today" },
    { label: "7 Days", value: "7d" },
    { label: "30 Days", value: "30d" },
    { label: "Custom", value: "custom" },
  ];

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 className="page-title">🏦 Settlements</h2>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: "10px 20px", display: "flex", alignItems: "center", gap: "8px" }}
        >
          <span>⚡</span> Manual Settlement
        </button>
      </div>

      {/* ─── Filter Bar ─── */}
      <div className="filter-bar">
        <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setCurrentPage(1); }} style={{ width: "150px" }}>
          <option value="">All Status</option>
          <option value="Success">Success</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>
        <select className="input" value={merchantFilter} onChange={(e) => { setMerchantFilter(e.target.value); setCurrentPage(1); }} style={{ width: "160px" }}>
          <option value="">All Merchants</option>
          {merchants.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <div style={{ display: "flex", gap: "6px", marginLeft: "auto" }}>
          {rangeOptions.map((r) => (
            <button key={r.value} onClick={() => { setRange(r.value); setCurrentPage(1); if (r.value !== "custom") { setStartDate(null); setEndDate(null); } }}
              className={range === r.value ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 14px", fontSize: "12px" }}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Custom Calendar Row ─── */}
      {range === "custom" && (
        <div className="filter-bar" style={{ marginTop: "-8px" }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: "500" }}>From:</span>
          <DatePickerInput label="Start date" value={startDate} onChange={(d) => { setStartDate(d); setCurrentPage(1); }} />
          <span style={{ color: "var(--text-muted)", fontSize: "16px" }}>→</span>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: "500" }}>To:</span>
          <DatePickerInput label="End date" value={endDate} onChange={(d) => { setEndDate(d); setCurrentPage(1); }} />
          {(startDate || endDate) && (
            <button className="btn-secondary" onClick={() => { setStartDate(null); setEndDate(null); setCurrentPage(1); }} style={{ padding: "8px 12px", fontSize: "12px" }}>
              ✕ Clear
            </button>
          )}
        </div>
      )}

      {/* ─── Table ─── */}
      <div className="card-flat table-wrap">
        <table>
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Col. Amt</th>
              <th>Fee</th>
              <th>Amount</th>
              <th>Trf. Amt</th>
              <th>Trf. ID</th>
              <th>STR</th>
              <th>Status</th>
              <th style={{ textAlign: "center" }}>Receipt</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((row, i) => (
              <tr key={row.id || i}>
                <td style={{ fontWeight: "600", color: "var(--text-white)" }}>{row.fullName}</td>
                <td style={{ color: "var(--text-secondary)" }}>₹{row.collectionAmount.toLocaleString()}</td>
                <td style={{ color: "var(--danger)" }}>-₹{row.serviceCharge.toLocaleString()}</td>
                <td style={{ fontWeight: "700", color: "var(--accent)" }}>₹{row.amount.toLocaleString()}</td>
                <td style={{ color: "var(--text-secondary)" }}>₹{row.transferAmount.toLocaleString()}</td>
                <td style={{ fontFamily: "monospace", fontSize: "12px", color: "var(--text-muted)" }}>{row.transferId}</td>
                <td style={{ fontFamily: "monospace", fontSize: "12px", color: "var(--info)" }}>{row.str}</td>
                <td><span className={getStatusBadge(row.status)}>{row.status}</span></td>
                <td style={{ textAlign: "center" }}>
                  <button
                    className="btn-secondary"
                    title="View Receipt"
                    onClick={() => setSelectedReceipt(row)}
                    style={{ padding: "6px", width: "32px", height: "32px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                  >
                    🧾
                  </button>
                </td>
              </tr>
            ))}
            {currentItems.length === 0 && (
              <tr>
                <td colSpan="9" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                  No settlements found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ─── Pagination ─── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px" }}>
        <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
          Showing <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>{filteredData.length > 0 ? indexOfFirstItem + 1 : 0}</span> to{" "}
          <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>{Math.min(indexOfLastItem, filteredData.length)}</span> of{" "}
          <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>{filteredData.length}</span> results
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>←</button>
            {[...Array(totalPages)].map((_, i) => (
              <button key={i} className={`page-btn ${currentPage === i + 1 ? "active" : ""}`} onClick={() => setCurrentPage(i + 1)}>
                {i + 1}
              </button>
            ))}
            <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>→</button>
          </div>
        )}
      </div>

      {/* ─── Receipt Modal ─── */}
      {selectedReceipt && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10000
        }}>
          <div className="card-flat fade-in" style={{ width: "100%", maxWidth: "400px", padding: "0", position: "relative", overflow: "hidden" }}>
            <div style={{ background: "var(--bg-elevated)", padding: "24px", borderBottom: "1px dashed var(--border)", textAlign: "center", position: "relative" }}>
              <button onClick={() => setSelectedReceipt(null)}
                style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", border: "none", color: "var(--text-muted)", fontSize: "18px", cursor: "pointer" }}>✕</button>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>🧾</div>
              <h3 style={{ margin: 0, color: "var(--text-white)" }}>Settlement Bill</h3>
              <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "var(--text-muted)", fontFamily: "monospace" }}>{selectedReceipt.date} • {selectedReceipt.id}</p>
            </div>

            <div style={{ padding: "24px" }}>
              {[
                { label: "Merchant", val: selectedReceipt.fullName, bold: true },
                { label: "Transfer ID", val: selectedReceipt.transferId, mono: true },
                { label: "STR / Ref", val: selectedReceipt.str, mono: true },
              ].map((r, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "14px" }}>
                  <span style={{ color: "var(--text-secondary)" }}>{r.label}</span>
                  <span style={{ fontWeight: r.bold ? "600" : "400", fontFamily: r.mono ? "monospace" : "inherit", color: "var(--text-white)" }}>{r.val}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Status</span>
                <span className={getStatusBadge(selectedReceipt.status)} style={{ padding: "4px 8px" }}>{selectedReceipt.status}</span>
              </div>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "16px", marginBottom: "12px", display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Collection Amount</span>
                <span style={{ color: "var(--text-white)" }}>₹{selectedReceipt.collectionAmount.toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Service Charge</span>
                <span style={{ color: "var(--text-white)" }}>-₹{selectedReceipt.serviceCharge.toLocaleString()}</span>
              </div>

              <div style={{ background: "rgba(16,185,129,0.1)", borderRadius: "8px", padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "var(--accent)", fontWeight: "600" }}>Total Settled</span>
                <span style={{ fontSize: "20px", fontWeight: "700", color: "var(--accent)" }}>₹{selectedReceipt.amount.toLocaleString()}</span>
              </div>
            </div>

            <div style={{ padding: "20px", background: "var(--bg-elevated)", borderTop: "1px solid var(--border)", display: "flex", gap: "12px" }}>
              <button className="btn-secondary" onClick={() => setSelectedReceipt(null)} style={{ flex: 1 }}>Close</button>
              <button className="btn-primary" onClick={downloadReceipt} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                <span>📥</span> Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Manual Settlement Modal ─── */}
      {showModal && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10000
        }}>
          <div className="card-flat" style={{ width: "100%", maxWidth: "480px", padding: "32px", position: "relative" }}>
            <button onClick={() => setShowModal(false)}
              style={{ position: "absolute", top: "20px", right: "20px", background: "transparent", border: "none", color: "var(--text-muted)", fontSize: "20px", cursor: "pointer" }}>✕</button>
            <h3 style={{ marginBottom: "24px", color: "var(--text-white)", display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "24px" }}>⚡</span> Manual Settlement
            </h3>

            <form onSubmit={handleManualSettle} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={labelStyle}>Select Merchant</label>
                <select className="input" value={selectedMerchant} onChange={(e) => setSelectedMerchant(e.target.value)} required style={{ width: "100%" }}>
                  <option value="" disabled>Choose a merchant...</option>
                  {merchants.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              {selectedMerchant && (
                <div style={{ padding: "12px 16px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "8px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "20px" }}>🏦</span>
                  <div>
                    <div style={{ fontSize: "11px", color: "var(--accent)", fontWeight: "600", textTransform: "uppercase" }}>Registered Bank</div>
                    <div style={{ fontSize: "14px", color: "var(--text-white)", marginTop: "2px" }}>{merchantBanks[selectedMerchant]}</div>
                  </div>
                </div>
              )}

              <div>
                <label style={labelStyle}>Amount (₹)</label>
                <input type="number" className="input" value={settleAmount} onChange={(e) => setSettleAmount(e.target.value)} required placeholder="Enter amount" min="1" style={{ width: "100%" }} />
              </div>
              <div>
                <label style={labelStyle}>STR/UTR Number</label>
                <input type="text" className="input" value={strNumber} onChange={(e) => setStrNumber(e.target.value)} required placeholder="Enter bank reference number" style={{ width: "100%" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={labelStyle}>Status</label>
                  <select className="input" value={settleStatus} onChange={(e) => setSettleStatus(e.target.value)} required style={{ width: "100%" }}>
                    <option value="Success">Success</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Transfer Mode</label>
                  <select className="input" value={transferMode} onChange={(e) => setTransferMode(e.target.value)} required style={{ width: "100%" }}>
                    <option value="IMPS">IMPS</option>
                    <option value="NEFT">NEFT</option>
                    <option value="RTGS">RTGS</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "16px", padding: "14px", fontSize: "15px", fontWeight: "600" }}>
                Process Settlement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = { display: "block", marginBottom: "8px", fontSize: "13px", color: "var(--text-secondary)", fontWeight: "500" };
