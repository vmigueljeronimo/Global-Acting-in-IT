import { Link } from "react-router-dom";

const Navbar = () => (
  <nav style={{
    height: 56, background: "#fff", borderBottom: "1px solid #eee",
    display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 36px"
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <HomeIcon />
      <span style={{ fontWeight: 600, fontSize: 18 }}>Home</span>
    </div>
    <Link to="/login" style={{ color: "#666", textDecoration: "none", fontSize: 16 }}>
      ↩ Logout
    </Link>
  </nav>
);

function HomeIcon() {
  return (
    <svg height={28} width={28} fill="none" stroke="#222" strokeWidth={1.5} viewBox="0 0 24 24">
      <path d="M3 10.5L12 5l9 5.5" />
      <path d="M4.5 10.5V18a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-7.5"/>
    </svg>
  );
}

export default Navbar;