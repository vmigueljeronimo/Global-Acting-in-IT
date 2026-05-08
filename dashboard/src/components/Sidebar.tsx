import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Droplets, TreePine, PlusCircle, Shield, Database } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const Sidebar = () => {
  const location = useLocation();
  const { dark } = useTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [saved, setSaved] = useState(false);

  const user = (() => { try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; } })();

  const nav = [
    {
      name: "Water",
      to: "/water",
      color: "#2563eb", bg: "#eff6ff", border: "#dbeafe",
      darkColor: "#60a5fa", darkBg: "#1e3a5f", darkBorder: "#1e40af",
      icon: (active: boolean, dark: boolean) => <Droplets size={20} color={active ? (dark ? "#60a5fa" : "#2563eb") : (dark ? "#9ca3af" : "#6b7280")} />,
    },
    {
      name: "Trees",
      to: "/trees",
      color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0",
      darkColor: "#4ade80", darkBg: "#14532d", darkBorder: "#166534",
      icon: (active: boolean, dark: boolean) => <TreePine size={20} color={active ? (dark ? "#4ade80" : "#16a34a") : (dark ? "#9ca3af" : "#6b7280")} />,
    },
    {
      name: "Add Data",
      to: "/add-data",
      color: "#374151", bg: "#f3f4f6", border: "#e5e7eb",
      darkColor: "#d1d5db", darkBg: "#374151", darkBorder: "#4b5563",
      icon: (active: boolean, dark: boolean) => <PlusCircle size={20} color={active ? (dark ? "#d1d5db" : "#374151") : (dark ? "#9ca3af" : "#6b7280")} />,
    },
  ];

  const adminNav = user.role === "Admin" ? [
    {
      name: "Admin",
      to: "/admin",
      color: "#8b5cf6", bg: "#f5f3ff", border: "#ddd6fe",
      darkColor: "#a78bfa", darkBg: "#2e1065", darkBorder: "#4c1d95",
      icon: (active: boolean, dark: boolean) => <Shield size={20} color={active ? (dark ? "#a78bfa" : "#8b5cf6") : (dark ? "#9ca3af" : "#6b7280")} />,
    },
    {
      name: "Data",
      to: "/admin/data",
      color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc",
      darkColor: "#22d3ee", darkBg: "#164e63", darkBorder: "#0e7490",
      icon: (active: boolean, dark: boolean) => <Database size={20} color={active ? (dark ? "#22d3ee" : "#0891b2") : (dark ? "#9ca3af" : "#6b7280")} />,
    },
  ] : [];

  const openModal = () => {
    setEditName(user.name || "");
    setSaved(false);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!editName.trim()) return;
    const updated = { ...user, name: editName.trim() };
    localStorage.setItem("user", JSON.stringify(updated));
    setSaved(true);
    setTimeout(() => setModalOpen(false), 800);
    window.dispatchEvent(new Event("userUpdated"));
  };

  return (
    <>
      <aside style={{
        width: 220,
        flexShrink: 0,
        background: dark ? "#1f2937" : "#fff",
        borderRight: `1px solid ${dark ? "#374151" : "#eaecef"}`,
        padding: "24px 12px 12px",
        display: "flex", flexDirection: "column", gap: 4,
        position: "sticky", top: 58,
        height: "calc(100vh - 58px)",
        boxSizing: "border-box",
        overflow: "hidden",
      }}>
        <div style={{
          fontSize: 12, fontWeight: 600,
          color: dark ? "#6b7280" : "#9ca3af",
          letterSpacing: "0.08em", textTransform: "uppercase",
          padding: "0 12px", marginBottom: 8,
        }}>
          Navigation
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          <nav>
            {nav.map(item => <NavLink key={item.to} item={item} location={location} dark={dark} />)}
          </nav>

          {adminNav.length > 0 && (
            <>
              <div style={{
                fontSize: 12, fontWeight: 600,
                color: dark ? "#6b7280" : "#9ca3af",
                letterSpacing: "0.08em", textTransform: "uppercase",
                padding: "0 12px", margin: "16px 0 8px",
              }}>
                Settings
              </div>
              <nav>
                {adminNav.map(item => <NavLink key={item.to} item={item} location={location} dark={dark} />)}
              </nav>
            </>
          )}
        </div>

        {/* Logged in user — clickable */}
        {user.name && (
          <button
            onClick={openModal}
            style={{
              marginTop: 0, padding: "12px 14px", borderRadius: 10,
              background: dark ? "#111827" : "#f9fafb",
              border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`,
              cursor: "pointer", textAlign: "left", width: "100%",
              transition: "background 0.14s",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = dark ? "#1f2937" : "#f0fdf4")}
            onMouseLeave={e => (e.currentTarget.style.background = dark ? "#111827" : "#f9fafb")}
          >
            <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>Logged in as</div>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#22c55e", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: dark ? "#f9fafb" : "#111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
                <div style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</div>
              </div>
            </div>
          </button>
        )}
      </aside>

      {/* Edit name modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: dark ? "#1f2937" : "#fff", borderRadius: 16,
              padding: "28px 28px 24px", width: 340,
              boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
              border: `1px solid ${dark ? "#374151" : "#f0f0f0"}`,
            }}
          >
            <h3 style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 16, color: dark ? "#f9fafb" : "#111" }}>Edit Profile</h3>
            <p style={{ margin: "0 0 20px", fontSize: 13, color: "#9ca3af" }}>{user.email}</p>

            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: dark ? "#d1d5db" : "#374151", marginBottom: 6 }}>Display Name</label>
            <input
              autoFocus
              value={editName}
              onChange={e => { setEditName(e.target.value); setSaved(false); }}
              onKeyDown={e => e.key === "Enter" && handleSave()}
              style={{
                width: "100%", padding: "10px 14px", borderRadius: 9,
                border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`,
                background: dark ? "#111827" : "#f9fafb",
                color: dark ? "#f9fafb" : "#111", fontSize: 14,
                outline: "none", boxSizing: "border-box",
              }}
            />

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button
                onClick={() => setModalOpen(false)}
                style={{
                  flex: 1, padding: "10px", borderRadius: 9, border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`,
                  background: "transparent", color: dark ? "#9ca3af" : "#6b7280",
                  cursor: "pointer", fontSize: 14, fontWeight: 500,
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                style={{
                  flex: 1, padding: "10px", borderRadius: 9, border: "none",
                  background: saved ? "#22c55e" : "#111928", color: "#fff",
                  cursor: "pointer", fontSize: 14, fontWeight: 600,
                  transition: "background 0.2s",
                }}
              >
                {saved ? "Saved!" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const NavLink = ({ item, location, dark }: { item: any; location: any; dark: boolean }) => {
  const active = location.pathname === item.to;
  return (
    <Link
      to={item.to}
      style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "11px 16px", borderRadius: 9, marginBottom: 2,
        color: active ? (dark ? item.darkColor : item.color) : (dark ? "#d1d5db" : "#374151"),
        background: active ? (dark ? item.darkBg : item.bg) : "transparent",
        textDecoration: "none",
        fontWeight: active ? 600 : 500, fontSize: 15,
        transition: "all 0.14s",
        border: active ? `1px solid ${dark ? item.darkBorder : item.border}` : "1px solid transparent",
      }}
      onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = dark ? "#374151" : "#f9fafb"; }}
      onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
    >
      {item.icon(active, dark)}
      {item.name}
    </Link>
  );
};

export default Sidebar;
