import Header from "../components/sections/dashboard/header.jsx";
import Sidebar from "../components/sections/dashboard/sidebar.jsx";
import LiveBackground from "../components/ui/LiveBackground";
import { Outlet } from "react-router-dom";

function DashboardLayout() {
    return (
        <div className="grid h-dvh grid-cols-[64px_minmax(0,1fr)] grid-rows-[64px_minmax(0,1fr)] overflow-hidden md:grid-cols-[240px_minmax(0,1fr)]">
            <Sidebar />
            <Header />
            {/* The background stays put; only <main> scrolls on top of it */}
            <div className="relative min-h-0 min-w-0 overflow-hidden bg-page">
                <LiveBackground subtle />
                <main className="absolute inset-0 z-10 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default DashboardLayout
