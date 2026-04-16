import { Link, useLocation } from "react-router-dom";

const nav = [
  {
    name: "Water",
    to: "/water",
    icon: (active: boolean) => (
      <svg width={18} height={18} fill="none" stroke={active ? "#2563eb" : "#6b7280"} strokeWidth={1.8} viewBox="0 0 24 24">
        <path d="M12 2C8.5 7 5 10.5 5 14a7 7 0 0 0 14 0c0-3.5-3.5-7-7-12z"/>
      </svg>
    ),
  },
  {
    name: "Trees",
    to: "/trees",
    icon: (active: boolean) => (
      <svg width={18} height={18} fill="none" stroke={active ? "#2563eb" : "#6b7280"} strokeWidth={1.8} viewBox="0 0 24 24">
        <path d="M12 22v-7"/>
        <path d="M9 7 6 11h6l-3 4h6l-4 5"/>
        <path d="M15 7h-6l3-5 3 5z"/>
      </svg>
    ),
  },
  {
    name: "Add Data",
    to: "/add-data",
    icon: (active: boolean) => (
      <svg width={18} height={18} fill="none" stroke={active ? "#2563eb" : "#6b7280"} strokeWidth={1.8} viewBox="0 0 24 24">
        <circle cx={12} cy={12} r={9}/>
        <path d="M12 8v8M8 12h8"/>
      </svg>
    ),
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
      <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 12px", marginBottom: 8 }}>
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
                gap: 10,
                padding: "9px 14px",
                borderRadius: 9,
                marginBottom: 2,
                color: active ? "#2563eb" : "#374151",
                background: active ? "#eff6ff" : "transparent",
                textDecoration: "none",
                fontWeight: active ? 600 : 500,
                fontSize: 14,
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

      {/* Bottom version tag */}
      <div style={{ marginTop: "auto", padding: "0 12px" }}>
        <div style={{
          fontSize: 11, color: "#d1d5db", borderTop: "1px solid #f0f0f0",
          paddingTop: 14, display: "flex", alignItems: "center", gap: 6
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%", background: "#22c55e",
            boxShadow: "0 0 0 2px #dcfce7"
          }} />
          System online
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;