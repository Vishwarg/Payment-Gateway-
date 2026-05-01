import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const [pageKey, setPageKey] = useState(location.pathname);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  // Page transition
  useEffect(() => {
    setPageKey(location.pathname);
  }, [location.pathname]);

  const handleMouseMove = useCallback((e) => {
    if (dotRef.current) {
      dotRef.current.style.left = e.clientX - 4 + "px";
      dotRef.current.style.top = e.clientY - 4 + "px";
    }
    if (ringRef.current) {
      ringRef.current.style.left = e.clientX - 18 + "px";
      ringRef.current.style.top = e.clientY - 18 + "px";
    }
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  const sideW = collapsed ? "var(--sidebar-collapsed)" : "var(--sidebar-width)";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-body)" }}>
      {/* Custom Cursor */}
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />

      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      
      <div
        style={{
          marginLeft: sideW,
          width: `calc(100% - ${sideW})`,
          transition: "margin-left 0.4s cubic-bezier(0.4,0,0.2,1), width 0.4s cubic-bezier(0.4,0,0.2,1)",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <Header />
        
        <main key={pageKey} className="page-transition" style={{ padding: "32px", flex: 1 }}>
          {children}
        </main>

        <footer style={{ padding: "20px 32px", borderTop: "1px solid var(--border)", textAlign: "center" }}>
          <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>© 2026 paPAYaa Financial Services. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
