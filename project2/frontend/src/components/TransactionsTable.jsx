import { useState } from "react";

export default function TransactionsTable({ transactions, data }) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Support both prop names
  const txns = transactions || data || [];

  if (!txns || txns.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
        <div style={{ fontSize: "48px", marginBottom: "16px", animation: "float 2s ease-in-out infinite" }}>📦</div>
        <p style={{ fontSize: "18px", fontWeight: "600", color: "var(--text-secondary)" }}>No transactions found</p>
        <p style={{ fontSize: "14px", color: "var(--text-muted)", marginTop: "4px" }}>Start processing payments to see data here.</p>
      </div>
    );
  }

  const filtered = txns.filter((txn) =>
    Object.values(txn).some((val) =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);

  const exportCSV = () => {
    if (currentItems.length === 0) return;
    const headers = Object.keys(currentItems[0]).join(",");
    const rows = currentItems.map((t) => Object.values(t).join(","));
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions_page_${currentPage}.csv`;
    a.click();
  };

  const getStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "success") return "badge badge-success";
    if (s === "failed") return "badge badge-danger";
    return "badge badge-warning";
  };

  return (
    <div className="fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "12px", flexWrap: "wrap" }}>
        <div style={{ position: "relative", width: "100%", maxWidth: "360px" }}>
          <input
            placeholder="Search by ID, Status, Merchant..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="input"
            style={{ paddingLeft: "40px" }}
          />
          <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>🔍</span>
        </div>
        <button onClick={exportCSV} className="btn-secondary" style={{ padding: "10px 20px", fontSize: "13px" }}>
          📥 Download CSV
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Merchant</th>
              <th>Method</th>
              <th>Amount</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Reference ID</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((txn, i) => (
              <tr key={txn.id || i}>
                <td style={{ color: "var(--text-secondary)", fontSize: "13px" }}>{txn.date}</td>
                <td style={{ fontWeight: "600", color: "var(--text-white)" }}>{txn.merchant}</td>
                <td><span className="badge badge-accent" style={{ fontSize: "10px" }}>{txn.method}</span></td>
                <td style={{ fontWeight: "700", color: "var(--accent)" }}>₹{Number(txn.amount).toLocaleString()}</td>
                <td>
                  <span className={getStatusBadge(txn.status)}>{txn.status}</span>
                  {(txn.status || "").toLowerCase() === "pending" && (
                    <button 
                      onClick={() => alert(`Refreshing status for ${txn.id || 'transaction'}...`)}
                      style={{ 
                        background: 'transparent', 
                        border: 'none', 
                        cursor: 'pointer', 
                        marginLeft: '4px',
                        fontSize: '12px',
                        color: 'var(--text-muted)'
                      }}
                      title="Refresh Status"
                    >
                      ↻
                    </button>
                  )}
                </td>
                <td style={{ textAlign: "right", fontFamily: "monospace", color: "var(--text-muted)", fontSize: "12px" }}>
                  {txn.id || `TXN_${Math.random().toString(36).substr(2, 9).toUpperCase()}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "24px" }}>
        <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
          Showing <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>{indexOfFirstItem + 1}</span> to <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>{Math.min(indexOfLastItem, filtered.length)}</span> of <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>{filtered.length}</span> results
        </div>
        
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="page-btn" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              ←
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button 
                key={i} 
                className={`page-btn ${currentPage === i + 1 ? "active" : ""}`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button 
              className="page-btn" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}