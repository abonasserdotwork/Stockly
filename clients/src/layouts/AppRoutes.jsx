import { Routes, Route, Navigate } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import Home from "../pages/home/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import NotFound from "../pages/not-found/NotFound";
import DashboardLayout from "./DashboardLayout";
import Inventory from "../pages/dashboard/Inventory";
import Overview from "../pages/dashboard/Overview";
import Categories from "../pages/dashboard/Categories";
import ProtectedRoute from "../routes/ProtectedRoute";
import Products from "../pages/dashboard/Products";
import Reports from "../pages/dashboard/Reports";
import Suppliers from "../pages/dashboard/Suppliers";
import SalesOrders from "../pages/dashboard/SalesOrders";
import SettingsLayout from "../components/sections/settings/SettingsLayout";
import MyProfile from "../components/sections/settings/MyProfile";
import EmailVerification from "../components/sections/settings/EmailVerification";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="categories" element={<Categories />} />
          <Route path="products" element={<Products />} />
          <Route path="reports" element={<Reports />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="sales" element={<SalesOrders />} />
          <Route path="settings" element={<SettingsLayout />}>
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<MyProfile />} />
            <Route path="profile/email" element={<EmailVerification />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
