import { Link, useLocation } from "react-router-dom";
import { Droplets, TreePine, PlusCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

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

const Sidebar = () => {
  const location = useLocation();
  const { dark } = useTheme();

  return (
    <aside style={{
      width: 220,
      background: dark ? "#1f2937" : "#fff",
      borderRight: `1px solid ${dark ? "#374151" : "#eaecef"}`,
      padding: "24px 12px",
      minHeight: "calc(100vh - 58px)",
      display: "flex", flexDirection: "column", gap: 4,
      position: "sticky", top: 58, alignSelf: "flex-start",
      height: "calc(100vh - 58px)",
    }}>
      <div style={{
        fontSize: 12, fontWeight: 600,
        color: dark ? "#6b7280" : "#9ca3af",
        letterSpacing: "0.08em", textTransform: "uppercase",
        padding: "0 12px", marginBottom: 8,
      }}>
        Navigation
      </div>

      <nav>
        {nav.map(item => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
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
              onMouseEnter={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = dark ? "#374151" : "#f9fafb";
              }}
              onMouseLeave={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              {item.icon(active, dark)}
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
