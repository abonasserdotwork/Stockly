import { Routes, Route } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import Home from "../pages/home/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VerifyEmail from "../pages/auth/VerifyEmail";
import ForgotPassword from "../pages/auth/ForgotPassword";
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
import Settings from "../pages/dashboard/Settings";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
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
          <Route path="settings" element={<Settings />} />
          <Route path="settings/profile/email" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
