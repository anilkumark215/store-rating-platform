import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import StoresPage from "./pages/StoresPage";
import ProfilePage from "./pages/ProfilePage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminStoresPage from "./pages/AdminStoresPage";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';

function App() {
  const role = localStorage.getItem("role");

  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/stores" element={<AdminStoresPage />} />
          <Route path="/store-owner/dashboard" element={<StoreOwnerDashboard />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;