import React from "react";

const Login = () => (
  <div style={{
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f7fafc 0%, #e5f7eb 100%)"
  }}>
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      marginBottom: 28
    }}>
      {/* Green Star Logo */}
      <div style={{
        background: "#19c36a",
        borderRadius: "50%",
        width: 68,
        height: 68,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 18
      }}>
        <svg width={40} height={40} fill="#fff" viewBox="0 0 24 24"><path d="m12 3 2.89 6.26L22 10.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 15.14l-5-4.87 7.11-1.01z"/></svg>
      </div>
      <h1 style={{ fontWeight: 700, color: "#222", margin: "0 0 10px", textAlign: "center" }}>Arboretum Monitor</h1>
      <div style={{ color: "#667", marginBottom: 7, fontSize: 17, textAlign: "center" }}>
        Environmental monitoring dashboard
      </div>
    </div>
    <div style={{
      background: "#fff",
      borderRadius: 18,
      boxShadow: "0 8px 32px rgba(60,72,92,0.08)",
      padding: "36px 38px 32px 38px",
      margin: "0 auto",
      maxWidth: 420,
      width: "100%",
      boxSizing: "border-box"
    }}>
      <h3 style={{ margin: "0 0 7px", fontWeight: 600 }}>Sign In</h3>
      <div style={{ color: "#888", fontSize: "1.02em", marginBottom: 22 }}>
        Enter your credentials to access the dashboard
      </div>
      <form style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <label style={{ fontWeight: 500, marginBottom: 2 }}>Username</label>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 13, top: 12, color: "#bbb" }}>
            <UserIcon />
          </span>
          <input
            type="text"
            placeholder="Enter your username"
            style={{
              padding: "10px 12px 10px 39px", border: "1px solid #e5eaf0", borderRadius: 8,
              background: "#f5f7fa", fontSize: 16, outline: "none", width: "100%",
              boxSizing: "border-box"
            }}
          />
        </div>
        <label style={{ fontWeight: 500, marginBottom: 2 }}>Password</label>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 13, top: 12, color: "#bbb" }}>
            <LockIcon />
          </span>
          <input
            type="password"
            placeholder="Enter your password"
            style={{
              padding: "10px 12px 10px 39px", border: "1px solid #e5eaf0", borderRadius: 8,
              background: "#f5f7fa", fontSize: 16, outline: "none", width: "100%",
              boxSizing: "border-box"
            }}
          />
        </div>

        <button
          type="submit"
          style={{
            background: "#111928", color: "white",
            fontWeight: 700, border: "none", borderRadius: 8, marginTop: 14,
            padding: "12px", fontSize: 18, cursor: "pointer"
          }}>
          Sign In
        </button>
      </form>
    </div>
  </div>
);

// ---- SVG ICONS ---
function UserIcon() {
  return (
    <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24">
      <circle cx={10} cy={8} r={4} />
      <path d="M4 20v-1a6 6 0 0 1 12 0v1"/>
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.6} viewBox="0 0 24 24">
      <rect x={6} y={10} width={12} height={8} rx={2}/>
      <path d="M8 10V7a4 4 0 0 1 8 0v3"/>
   </svg>
  );
}

export default Login;