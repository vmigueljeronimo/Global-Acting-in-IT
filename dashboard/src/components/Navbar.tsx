import { Link, useNavigate } from "react-router-dom";
import humberLogo from "../assets/humber-logo.png";

const Navbar = () => {
  const navigate = useNavigate();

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
        .nav-logo-btn:hover { background: #f3f4f6; }

        .nav-logout-btn {
          display: flex; align-items: center; gap: 7px;
          padding: 7px 16px; border-radius: 8px;
          color: #555; text-decoration: none;
          font-size: 14px; font-weight: 500;
          border: 1px solid #e5e7eb; background: #fff;
          transition: all 0.15s; cursor: pointer;
        }
        .nav-logout-btn:hover { background: #f9fafb; border-color: #d1d5db; color: #111; }
      `}</style>

      <nav style={{
        height: 60,
        background: "#ffffff",
        borderBottom: "1px solid #eaecef",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
      }}>

        {/* Logo as Home Button */}
        <button className="nav-logo-btn" onClick={() => navigate("/")}>
          <img src={humberLogo} alt="Humber Arboretum" style={{ height: 40 }} />
        </button>

        {/* Logout */}
        <Link to="/login" className="nav-logout-btn">
          <svg width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </Link>
      </nav>
    </>
  );
};

export default Navbar;