import { useState, useRef, useEffect, useCallback } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../../layout/Header";
import ProfileSidebar from "./ProfileSidebar";

export default function ProfileLayout() {
  const location = useLocation();
  const [pageKey, setPageKey] = useState(location.pathname);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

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

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-body)", flexDirection: "column" }}>
      {/* Custom Cursor */}
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />

      {/* Top Header */}
      <Header />

      {/* Main Content Area with Sidebar and Right Content */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <ProfileSidebar />
        
        <main
          key={pageKey}
          className="page-transition"
          style={{ padding: "32px", flex: 1, overflowY: "auto" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
