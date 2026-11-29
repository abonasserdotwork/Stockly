import Header from "../components/sections/dashboard/header.jsx"
import Sidebar from "../components/sections/dashboard/sidebar.jsx"
import { Outlet } from "react-router-dom"

function DashboardLayout() {
    return (
        <div className="grid h-dvh grid-cols-[64px_minmax(0,1fr)] grid-rows-[64px_minmax(0,1fr)] overflow-hidden md:grid-cols-[240px_minmax(0,1fr)]">
            <Sidebar />
            <Header />
            <main className="min-h-0 min-w-0 overflow-y-auto bg-page">
                <Outlet />
            </main>
        </div>
    )
}

export default DashboardLayout