import { Link, useNavigate } from "react-router-dom";

const ArboretumLogo = () => (
  <svg width={55} height={38} viewBox="0 0 150 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Circles */}
    {/* Left Teal Circle */}
    <circle cx="30" cy="46" r="26" fill="#5BBFB5" opacity="0.85"/>
    {/* Right Coral Circle */}
    <circle cx="100" cy="50" r="22" fill="#E07B6A" opacity="0.85"/>
    {/* Middle Green Circle */}
    <circle cx="65" cy="38" r="30" fill="#8FD9A8" opacity="0.90"/>

    {/* Left Tree */}
    <line x1="30" y1="72" x2="30" y2="34" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="30" y1="48" x2="20" y2="38" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="30" y1="48" x2="40" y2="38" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>

    {/* Middle Tree */}
    <line x1="65" y1="75" x2="65" y2="22" stroke="#1a1a1a" strokeWidth="2.4" strokeLinecap="round"/>
    <line x1="65" y1="42" x2="53" y2="28" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="65" y1="42" x2="77" y2="28" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>

    {/* Right Tree */}
    <line x1="100" y1="72" x2="100" y2="40" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="100" y1="56" x2="91" y2="46" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="100" y1="56" x2="109" y2="46" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
  </svg>
);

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
          <ArboretumLogo />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.15 }}>
            <span style={{
              fontWeight: 700, fontSize: 13,
              letterSpacing: "0.12em", color: "#1a1a1a",
              textTransform: "uppercase",
            }}>
              Humber
            </span>
            <span style={{
              fontWeight: 400, fontSize: 11,
              letterSpacing: "0.18em", color: "#4b5563",
              textTransform: "uppercase",
            }}>
              Arboretum
            </span>
          </div>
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