import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import humberLogo from "../assets/humber-logo.png";

const Login = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const clearForm = () => { setName(""); setEmail(""); setPassword(""); setPhone(""); setError(""); setEmailError(""); setPasswordError(""); };

  const validateEmail = (val: string) => {
    if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) setEmailError("Please enter a valid email address.");
    else setEmailError("");
  };

  const validatePassword = (val: string) => {
    if (!val) { setPasswordError(""); return; }
    if (val.length < 6) setPasswordError("At least 6 characters required.");
    else if (!/[0-9]/.test(val)) setPasswordError("Must contain at least one number.");
    else setPasswordError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "register") {
      if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
      if (!/[0-9]/.test(password)) { setError("Password must contain at least one number."); return; }
    }
    setLoading(true);
    try {
      if (mode === "login") {
        const res = await fetch("/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ Email: email, Password: password }),
        });
        if (!res.ok) { setError("Invalid email or password."); return; }
        const user = await res.json();
        localStorage.setItem("user", JSON.stringify(user));
        navigate("/");
      } else {
        const res = await fetch("/api/users/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ Name: name, Email: email, Password: password, Phone: phone || undefined }),
        });
        if (!res.ok) { setError("Registration failed. Email may already be in use."); return; }
        // Auto-login after register
        const loginRes = await fetch("/api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ Email: email, Password: password }),
        });
        if (!loginRes.ok) { setError("Registered! Please sign in."); setMode("login"); return; }
        const user = await loginRes.json();
        localStorage.setItem("user", JSON.stringify(user));
        navigate("/");
      }
    } catch {
      setError("Could not reach the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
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
        .login-btn:hover:not(:disabled) { background: #1f2937; }
        .login-btn:active:not(:disabled) { transform: scale(0.99); }
        .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        input::-ms-reveal, input::-ms-clear { display: none; }
        input::-webkit-credentials-auto-fill-button { display: none; }
        .mode-link { background: none; border: none; color: #22c55e; font-weight: 600;
          cursor: pointer; font-size: 13px; padding: 0; text-decoration: underline; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(155deg, #f0fdf4 0%, #fff 50%, #eff6ff 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
      }}>
        <div style={{ width: "100%", maxWidth: 400 }}>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 32 }}>
            <img src={humberLogo} alt="Humber Arboretum" style={{ height: 80 }} />
          </div>

          <div style={{
            background: "#fff", borderRadius: 18,
            boxShadow: "0 8px 40px rgba(0,0,0,0.08)",
            padding: "32px 32px 28px",
            border: "1px solid #f0f0f0"
          }}>
            <h3 style={{ fontWeight: 700, fontSize: 18, color: "#111", margin: "0 0 4px", textAlign: "center" }}>
              {mode === "login" ? "Sign In" : "Create Account"}
            </h3>
            <p style={{ color: "#9ca3af", fontSize: 13, margin: "0 0 24px", textAlign: "center" }}>
              {mode === "login"
                ? "Enter your credentials to access the dashboard"
                : "Register to access the dashboard"}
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
              {mode === "register" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                      Name
                    </label>
                    <div style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>
                        <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                          <circle cx={12} cy={8} r={4}/><path d="M4 20v-1a8 8 0 0 1 16 0v1"/>
                        </svg>
                      </span>
                      <input
                        className="login-input"
                        type="text" placeholder="Your full name"
                        value={name} onChange={e => { setName(e.target.value); setError(""); }}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                      Phone <span style={{ fontWeight: 400, color: "#9ca3af" }}>(optional)</span>
                    </label>
                    <div style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>
                        <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.63 3.37 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.37a16 16 0 0 0 5.72 5.72l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                        </svg>
                      </span>
                      <input
                        className="login-input"
                        type="tel" placeholder="Your phone number"
                        value={phone} onChange={e => { setPhone(e.target.value); setError(""); }}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
                  Email
                </label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}>
                    <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                      <rect x={2} y={4} width={20} height={16} rx={2}/>
                      <path d="m2 7 10 7 10-7"/>
                    </svg>
                  </span>
                  <input
                    className="login-input"
                    type="email" placeholder="Enter your email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(""); validateEmail(e.target.value); }}
                    style={{ borderColor: emailError ? "#ef4444" : undefined }}
                    required
                  />
                </div>
                {emailError && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#ef4444" }}>{emailError}</p>}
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
                    type={showPassword ? "text" : "password"} placeholder="Enter your password"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(""); if (mode === "register") validatePassword(e.target.value); }}
                    required
                    style={{ paddingRight: 40, borderColor: passwordError ? "#ef4444" : undefined }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    style={{
                      position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                      background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0,
                      display: "flex", alignItems: "center",
                    }}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx={12} cy={12} r={3}/>
                      </svg>
                    )}
                  </button>
                </div>
                {passwordError && mode === "register" && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#ef4444" }}>{passwordError}</p>}
              </div>

              <button className="login-btn" type="submit" disabled={loading}>
                {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Register"}
              </button>
            </form>

            <div style={{ marginTop: 20, textAlign: "center", fontSize: 13, color: "#6b7280" }}>
              {mode === "login" ? (
                <>Don't have an account?{" "}
                  <button className="mode-link" onClick={() => { setMode("register"); clearForm(); }}>Register</button>
                </>
              ) : (
                <>Already have an account?{" "}
                  <button className="mode-link" onClick={() => { setMode("login"); clearForm(); }}>Sign In</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
