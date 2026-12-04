import { useEffect, useState } from "react";
import Header from "../components/sections/dashboard/Header.jsx";
import Sidebar from "../components/sections/dashboard/Sidebar.jsx";
import LiveBackground from "../components/ui/LiveBackground";
import { Outlet } from "react-router-dom";

const KEY = "stockly-sidebar-collapsed";

function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    try { return window.localStorage.getItem(KEY) === "1"; } catch { return false; }
  });

  useEffect(() => {
    try { window.localStorage.setItem(KEY, collapsed ? "1" : "0"); } catch { /* ignore */ }
  }, [collapsed]);

  return (
    <div
      className={`grid h-dvh grid-cols-[64px_minmax(0,1fr)] grid-rows-[64px_minmax(0,1fr)] overflow-hidden transition-[grid-template-columns] duration-300 ease-out ${
        collapsed ? "md:grid-cols-[64px_minmax(0,1fr)]" : "md:grid-cols-[240px_minmax(0,1fr)]"
      }`}
    >
      <Sidebar collapsed={collapsed} />
      <Header sidebarCollapsed={collapsed} onToggleSidebar={() => setCollapsed((c) => !c)} />
      <div className="relative min-h-0 min-w-0 overflow-hidden bg-page">
        <LiveBackground subtle />
        <main className="absolute inset-0 z-10 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;