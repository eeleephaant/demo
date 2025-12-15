import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import LoginPage from "./pages/LoginPage/LoginPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import DashboardPage from "./pages/DashboardPage/DashboardPage.tsx";
import CreateOrderPage from "./pages/CreateOrderPage/CreateOrderPage";
import AdminPanelPage from "./pages/AdminPanelPage/AdminPanelPage";
import "./App.css";

const App: React.FC = () => {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    };

    const handleUserLogin = (event: CustomEvent) => {
      setUser(event.detail);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userLogin", handleUserLogin as EventListener);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userLogin", handleUserLogin as EventListener);
    };
  }, []);

  return (
    <Router>
      <div className="app">
        <Header user={user} setUser={setUser} />
        <main className="main">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                user ? <DashboardPage /> : <Navigate to="/login" replace />
              }
            />
            <Route
              path="/create-order"
              element={
                user && user.role === "user" ? (
                  <CreateOrderPage />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/admin"
              element={
                user && user.role === "admin" ? (
                  <AdminPanelPage />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
