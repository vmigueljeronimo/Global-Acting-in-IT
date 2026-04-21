import { Link, useLocation } from "react-router-dom";
import { Droplets, TreePine, PlusCircle } from "lucide-react";

const nav = [
  {
    name: "Water",
    to: "/water",
    icon: (active: boolean) => <Droplets size={20} color={active ? "#2563eb" : "#6b7280"} />,
  },
  {
    name: "Trees",
    to: "/trees",
    icon: (active: boolean) => <TreePine size={20} color={active ? "#2563eb" : "#6b7280"} />,
  },
  {
    name: "Add Data",
    to: "/add-data",
    icon: (active: boolean) => <PlusCircle size={20} color={active ? "#2563eb" : "#6b7280"} />,
  },
];

const Sidebar = () => {
  const location = useLocation();

  return (
    <aside style={{
      width: 220,
      background: "#fff",
      borderRight: "1px solid #eaecef",
      padding: "24px 12px",
      minHeight: "calc(100vh - 58px)",
      display: "flex",
      flexDirection: "column",
      gap: 4,
      position: "sticky",
      top: 58,
      alignSelf: "flex-start",
      height: "calc(100vh - 58px)",
    }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 12px", marginBottom: 8 }}>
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
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 16px",
                borderRadius: 9,
                marginBottom: 2,
                color: active ? "#2563eb" : "#374151",
                background: active ? "#eff6ff" : "transparent",
                textDecoration: "none",
                fontWeight: active ? 600 : 500,
                fontSize: 15,
                transition: "all 0.14s",
                border: active ? "1px solid #dbeafe" : "1px solid transparent",
              }}
              onMouseEnter={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = "#f9fafb";
              }}
              onMouseLeave={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
            >
              {item.icon(active)}
              {item.name}
            </Link>
          );
        })}
      </nav>

    </aside>
  );
};

export default Sidebar;