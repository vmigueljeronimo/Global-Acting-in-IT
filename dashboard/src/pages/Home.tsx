import { useNavigate } from "react-router-dom";
import { Droplets, TreePine, PlusCircle } from "lucide-react";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning!";
  if (hour < 18) return "Good afternoon!";
  return "Good evening!";
};

const Home = () => {
  const navigate = useNavigate();

  const cards = [
    {
      label: "Water Quality",
      desc: "Monitor pond sensors and water parameters",
      to: "/water",
      icon: <Droplets size={22} color="#2563eb" />,
      bg: "#eff6ff", border: "#dbeafe",
    },
    {
      label: "Tree Health",
      desc: "View tree status and health indicators",
      to: "/trees",
      icon: <TreePine size={22} color="#16a34a" />,
      bg: "#f0fdf4", border: "#bbf7d0",
    },
    {
      label: "Log Data",
      desc: "Submit new field measurements",
      to: "/add-data",
      icon: <PlusCircle size={22} color="#7c3aed" />,
      bg: "#faf5ff", border: "#e9d5ff",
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
        <div style={{ marginBottom: 12 }}>
          <h1 style={{
            margin: "0 0 6px",
            fontWeight: 700,
            fontSize: 24,
            color: "#1a1a1a",
          }}>
            {getGreeting()}
          </h1>
        </div>

        <p style={{ color: "#166534", fontSize: 15, margin: 0, maxWidth: 460, lineHeight: 1.6 }}>
          Welcome to the Arboretum Monitoring Dashboard.
        </p>
      </div>

      {/* Quick Access Cards */}
      <div>
        <div style={{
          fontSize: 11, fontWeight: 600, color: "#9ca3af",
          letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14
        }}>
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
                padding: "20px",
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