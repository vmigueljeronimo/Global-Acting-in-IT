import { Link, useLocation } from "react-router-dom";

const nav = [
  { name: "Water", to: "/water", icon: <WaterIcon /> },
  { name: "Trees", to: "/trees", icon: <TreesIcon /> },
  { name: "Add Data", to: "/add-data", icon: <AddIcon /> },
];

const Sidebar = () => {
  const location = useLocation();
  return (
    <aside style={{
      width: 210, background: "#f8fafc", borderRight: "1px solid #eee",
      padding: "36px 0 0 0", minHeight: "100vh"
    }}>
      <nav>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {nav.map(item => (
            <li key={item.to}>
              <Link
                to={item.to}
                style={{
                  display: "flex", alignItems: "center", padding: "9px 26px",
                  margin: "7px 0",
                  borderRadius: 8,
                  color: location.pathname === item.to ? "#2653ef" : "#333",
                  background: location.pathname === item.to ? "#e9f0fe" : "transparent",
                  textDecoration: "none", fontWeight: 500, gap: 12
                }}
              >
                {item.icon}
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

// Dummy SVGs, du kannst eigene ersetzen!
function WaterIcon() { return <svg width={20} height={20} fill="none" stroke="#2653ef" strokeWidth={2}><path d="M4 12s2 4 6 4 6-4 6-4-2-6-6-6-6 6-6 6z"/></svg>; }
function TreesIcon() { return <svg width={20} height={20} fill="none" stroke="#333" strokeWidth={2}><circle cx={10} cy={7} r={3.5}/><path d="M10 10.5v6"/></svg>; }
function AddIcon() { return <svg width={20} height={20} fill="none" stroke="#333" strokeWidth={2}><path d="M10 5v10"/><path d="M5 10h10"/></svg>; }

export default Sidebar;