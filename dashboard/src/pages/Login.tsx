import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const ArboretumLogo = () => (
  <svg width={90} height={62} viewBox="0 0 150 90" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="46" r="26" fill="#5BBFB5" opacity="0.85"/>
    <circle cx="100" cy="50" r="22" fill="#E07B6A" opacity="0.85"/>
    <circle cx="65" cy="38" r="30" fill="#8FD9A8" opacity="0.90"/>
    <line x1="30" y1="72" x2="30" y2="34" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="30" y1="48" x2="20" y2="38" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="30" y1="48" x2="40" y2="38" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="65" y1="75" x2="65" y2="22" stroke="#1a1a1a" strokeWidth="2.4" strokeLinecap="round"/>
    <line x1="65" y1="42" x2="53" y2="28" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="65" y1="42" x2="77" y2="28" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="100" y1="72" x2="100" y2="40" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="100" y1="56" x2="91" y2="46" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
    <line x1="100" y1="56" x2="109" y2="46" stroke="#1a1a1a" strokeWidth="2.2" strokeLinecap="round"/>
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "admin123") {
      navigate("/");
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@600&display=swap');
        * { font-family: 'DM Sans', sans-serif; box-sizing: border-box; }

        .login-input {
          width: 100%; padding: 10px 14px 10px 40px;
          border: 1px solid #e5e7eb; border-radius: 9px;
          background: #f9fafb; font-size: 14px; color: #111;
          outline: none; transition: border 0.15s, box-shadow 0.15s;
          font-family: 'DM Sans', sans-serif;
        }
        .login-input:focus {
          border-color: #22c55e;
          box-shadow: 0 0 0 3px rgba(34,197,94,0.12);
          background: #fff;
        }
        .login-btn {
          width: 100%; padding: 12px;
          background: #111928; color: #fff;
          border: none; border-radius: 9px;
          font-size: 15px; font-weight: 600;
          cursor: pointer; margin-top: 6px;
          transition: background 0.15s, transform 0.1s;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.01em;
        }
        .login-btn:hover { background: #1f2937; }
        .login-btn:active { transform: scale(0.99); }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(155deg, #f0fdf4 0%, #fff 50%, #eff6ff 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
      }}>
        <div style={{ width: "100%", maxWidth: 400 }}>

          {/* Logo — same as Navbar */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 32 }}>
            <ArboretumLogo />
            {/* Typography matching Navbar exactly */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.15, marginTop: 4 }}>
              <span style={{
                fontWeight: 700,
                fontSize: 20,
                letterSpacing: "0.12em",
                color: "#1a1a1a",
                textTransform: "uppercase",
              }}>
                Humber
              </span>
              <span style={{
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: "0.18em",
                color: "#4b5563",
                textTransform: "uppercase",
              }}>
                Arboretum 
              </span>
            </div>
          </div>

          {/* Card */}
          <div style={{
            background: "#fff", borderRadius: 18,
            boxShadow: "0 8px 40px rgba(0,0,0,0.08)",
            padding: "32px 32px 28px",
            border: "1px solid #f0f0f0"
          }}>
            <h3 style={{ fontWeight: 700, fontSize: 18, color: "#111", margin: "0 0 4px" }}>Sign In</h3>
            <p style={{ color: "#9ca3af", fontSize: 13, margin: "0 0 24px" }}>
              Enter your credentials to access the dashboard
            </p>

            {error && (
              <div style={{
                background: "#fef2f2", border: "1px solid #fecaca",
                borderRadius: 8, padding: "10px 14px", marginBottom: 16,
                color: "#dc2626", fontSize: 13, fontWeight: 500
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                  Username
                </label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>
                    <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <circle cx={12} cy={8} r={4}/><path d="M4 20v-1a8 8 0 0 1 16 0v1"/>
                    </svg>
                  </span>
                  <input
                    className="login-input"
                    type="text" placeholder="Enter your username"
                    value={username} onChange={e => { setUsername(e.target.value); setError(""); }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>
                    <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <rect x={6} y={10} width={12} height={8} rx={2}/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>
                    </svg>
                  </span>
                  <input
                    className="login-input"
                    type="password" placeholder="Enter your password"
                    value={password} onChange={e => { setPassword(e.target.value); setError(""); }}
                  />
                </div>
              </div>

              <button className="login-btn" type="submit">Sign In</button>
            </form>

            {/* Demo credentials hint */}
            <div style={{
              marginTop: 20, padding: "10px 14px",
              background: "#f9fafb", borderRadius: 8,
              border: "1px solid #f0f0f0", fontSize: 12, color: "#6b7280"
            }}>
              <span style={{ fontWeight: 600 }}>Demo credentials: </span>
              admin / admin123
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;