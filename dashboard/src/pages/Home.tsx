import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  const cards = [
    {
      label: "Water Quality",
      desc: "Monitor pond sensors and water parameters",
      to: "/water",
      icon: (
        <svg width={22} height={22} fill="none" stroke="#2563eb" strokeWidth={1.8} viewBox="0 0 24 24">
          <path d="M12 2C8.5 7 5 10.5 5 14a7 7 0 0 0 14 0c0-3.5-3.5-7-7-12z"/>
        </svg>
      ),
      bg: "#eff6ff",
      border: "#dbeafe",
      accent: "#2563eb",
    },
    {
      label: "Tree Health",
      desc: "View tree status and health indicators",
      to: "/trees",
      icon: (
        <svg width={22} height={22} fill="none" stroke="#16a34a" strokeWidth={1.8} viewBox="0 0 24 24">
          <path d="M12 22v-7"/><path d="M9 7 6 11h6l-3 4h6l-4 5"/>
          <path d="M15 7h-6l3-5 3 5z"/>
        </svg>
      ),
      bg: "#f0fdf4",
      border: "#bbf7d0",
      accent: "#16a34a",
    },
    {
      label: "Log Data",
      desc: "Submit new field measurements",
      to: "/add-data",
      icon: (
        <svg width={22} height={22} fill="none" stroke="#7c3aed" strokeWidth={1.8} viewBox="0 0 24 24">
          <circle cx={12} cy={12} r={9}/><path d="M12 8v8M8 12h8"/>
        </svg>
      ),
      bg: "#faf5ff",
      border: "#e9d5ff",
      accent: "#7c3aed",
    },
  ];

  return (
    <div style={{ padding: "48px 40px", maxWidth: 780 }}>

      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 60%, #d1fae5 100%)",
        borderRadius: 18,
        padding: "40px 44px",
        marginBottom: 36,
        border: "1px solid #bbf7d0",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Decorative blob */}
        <div style={{
          position: "absolute", right: -30, top: -30,
          width: 180, height: 180, borderRadius: "50%",
          background: "rgba(34,197,94,0.10)", pointerEvents: "none"
        }} />
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 13,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(34,197,94,0.35)"
          }}>
            <svg width={26} height={26} fill="#fff" viewBox="0 0 24 24">
              <path d="m12 3 2.89 6.26L22 10.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 15.14l-5-4.87 7.11-1.01z"/>
            </svg>
          </div>
          <div>
            <h1 style={{
              margin: 0, fontFamily: "'Playfair Display', serif",
              fontWeight: 600, fontSize: 26, color: "#14532d", lineHeight: 1.2
            }}>
              Arboretum Monitor
            </h1>
            <p style={{ margin: 0, color: "#4ade80", fontSize: 13, fontWeight: 500, marginTop: 2 }}>
              Environmental monitoring dashboard
            </p>
          </div>
        </div>
        <p style={{ color: "#166534", fontSize: 15, margin: 0, maxWidth: 460, lineHeight: 1.6 }}>
          Real-time insights for water quality, tree health, and environmental data across the arboretum grounds.
        </p>
      </div>

      {/* Quick Access Cards */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
          Quick Access
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {cards.map(card => (
            <button
              key={card.to}
              onClick={() => navigate(card.to)}
              style={{
                background: card.bg,
                border: `1px solid ${card.border}`,
                borderRadius: 13,
                padding: "20px 20px",
                textAlign: "left",
                cursor: "pointer",
                transition: "all 0.16s",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 20px rgba(0,0,0,0.08)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)";
              }}
            >
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: `1px solid ${card.border}`
              }}>
                {card.icon}
              </div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "#1a1a1a", marginBottom: 4 }}>{card.label}</div>
              <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>{card.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;