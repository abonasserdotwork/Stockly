import { Outlet } from "react-router-dom";
import LiveBackground from "../components/ui/LiveBackground";
import PublicNavbar from "./PublicNavbar";
import PublicFooter from "./PublicFooter";

export default function PublicLayout() {
  return (
    // `isolate` keeps the fixed background behind the page but above the Mist color
    <div className="relative isolate flex min-h-screen flex-col bg-page">
      <LiveBackground fixed />
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
