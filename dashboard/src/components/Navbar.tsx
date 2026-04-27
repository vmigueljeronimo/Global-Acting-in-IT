import { useNavigate } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import humberLogo from "../assets/humber-logo.png";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Playfair+Display:wght@600&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        .nav-logo-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 5px 10px 5px 6px; border-radius: 10px;
          background: transparent; border: none; cursor: pointer;
          transition: background 0.15s;
        }
        .nav-logo-btn:hover { background: rgba(128,128,128,0.1); }
        .nav-logout-btn {
          display: flex; align-items: center; gap: 7px;
          padding: 7px 16px; border-radius: 8px;
          text-decoration: none; font-size: 14px; font-weight: 500;
          transition: all 0.15s; cursor: pointer;
        }
      `}</style>

      <nav style={{
        height: 60,
        background: dark ? "#1f2937" : "#ffffff",
        borderBottom: `1px solid ${dark ? "#374151" : "#eaecef"}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px", position: "sticky", top: 0, zIndex: 1000,
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      }}>

        <button className="nav-logo-btn" onClick={() => navigate("/")}>
          <div style={{
            display: "flex", alignItems: "center",
            transition: "all 0.15s",
          }}>
            <img
              src={humberLogo}
              alt="Humber Arboretum"
              style={{
                height: 40,
                filter: dark ? "invert(1) hue-rotate(180deg)" : "none",
                transition: "filter 0.15s",
              }}
            />
          </div>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 36, height: 36, borderRadius: 9, border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`,
              background: dark ? "#374151" : "#f9fafb", cursor: "pointer",
              color: dark ? "#f9fafb" : "#6b7280", transition: "all 0.15s",
            }}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Logout */}
          <button
            onClick={() => { localStorage.removeItem("user"); navigate("/login"); }}
            className="nav-logout-btn"
            style={{
              color: dark ? "#f9fafb" : "#555",
              border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`,
              background: dark ? "#374151" : "#fff",
            }}
          >
            <svg width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
