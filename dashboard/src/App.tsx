import React, { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Water from "./pages/Water";
import Trees from "./pages/Trees";
import AddData from "./pages/AddData";
import Admin from "./pages/Admin";
import DataManagement from "./pages/DataManagement";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = localStorage.getItem("user");
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const userStr = localStorage.getItem("user");
  if (!userStr) return <Navigate to="/login" replace />;
  try {
    const user = JSON.parse(userStr);
    if (user.role !== "Admin") return <Navigate to="/" replace />;
  } catch {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function Layout() {
  const { dark } = useTheme();

  useEffect(() => {
    document.body.style.background = dark ? "#111827" : "#f7f8fa";
    document.body.style.margin = "0";
  }, [dark]);
  const location = useLocation();
  const isLogin = location.pathname === "/login";

  if (isLogin) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: dark ? "#111827" : "#f7f8fa" }}>
      <Navbar />
      <div style={{ display: "flex" }}>
        <Sidebar />
        <main style={{ flex: 1, minHeight: "calc(100vh - 58px)", background: dark ? "#111827" : "#f7f8fa" }}>
          <Routes>
            <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
            <Route path="/water" element={<RequireAuth><Water /></RequireAuth>} />
            <Route path="/trees" element={<RequireAuth><Trees /></RequireAuth>} />
            <Route path="/add-data" element={<RequireAuth><AddData /></RequireAuth>} />
            <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
            <Route path="/admin/data" element={<RequireAdmin><DataManagement /></RequireAdmin>} />
            <Route path="*" element={<RequireAuth><Home /></RequireAuth>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Layout />
    </ThemeProvider>
  );
}

export default App;
