import { useState, useEffect } from "react";
import { Users, Shield, ShieldCheck, UserMinus, UserCheck, AlertCircle, Search } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActivated: boolean;
  phone?: string;
}

const Admin = () => {
  const { dark } = useTheme();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateUser = async (id: number, role?: string, isActivated?: boolean) => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Role: role, IsActivated: isActivated }),
      });
      if (!res.ok) throw new Error("Update failed");
      fetchUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchUsers();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const cardBg = dark ? "#1f2937" : "#fff";
  const borderColor = dark ? "#374151" : "#e5e7eb";
  const textPrimary = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";

  return (
    <div style={{ padding: "28px 28px 48px", background: dark ? "#111827" : "#f7f8fa", minHeight: "100vh" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: textPrimary, marginBottom: 8 }}>User Management</h1>
        <p style={{ color: textSecondary, fontSize: 15 }}>Approve new users, manage roles, and maintain the community.</p>
      </div>

      <div style={{
        background: cardBg, borderRadius: 16, border: `1px solid ${borderColor}`,
        overflow: "hidden", boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 2px 12px rgba(0,0,0,0.04)"
      }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${borderColor}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 180 }}>
            <Search size={15} color={textSecondary} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              placeholder="Search users…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%", padding: "9px 14px 9px 36px", borderRadius: 9,
                border: `1px solid ${borderColor}`, background: dark ? "#111827" : "#f9fafb",
                color: textPrimary, fontSize: 14, outline: "none", boxSizing: "border-box"
              }}
            />
          </div>
          <span style={{ fontSize: 13, color: textSecondary, fontWeight: 500 }}>
            {filteredUsers.length} users
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: "center", color: textSecondary }}>Loading users…</div>
        ) : error ? (
          <div style={{ padding: 48, textAlign: "center", color: "#ef4444" }}>
            <AlertCircle style={{ marginBottom: 8 }} />
            <div>{error}</div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${borderColor}`, background: dark ? "#1a222f" : "#f9fafb" }}>
                  <th style={{ padding: "13px 20px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>User</th>
                  <th style={{ padding: "13px 8px 13px 20px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>Role</th>
                  <th style={{ padding: "13px 8px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>Status</th>
                  <th style={{ padding: "13px 20px 13px 8px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} style={{ borderBottom: `1px solid ${borderColor}`, transition: "background 0.1s" }}
                    onMouseEnter={e => (e.currentTarget.style.background = dark ? "#263044" : "#f9fafb")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                    <td style={{ padding: "13px 20px", verticalAlign: "middle" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: "50%",
                          background: user.role === "Admin" ? "#8b5cf6" : "#22c55e",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0,
                        }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: textPrimary, fontSize: 14 }}>{user.name}</div>
                          <div style={{ fontSize: 12, color: textSecondary }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "13px 8px 13px 20px", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 9px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: user.role === "Admin" ? (dark ? "#2e1065" : "#f5f3ff") : (dark ? "#14532d" : "#f0fdf4"),
                        color: user.role === "Admin" ? "#8b5cf6" : "#22c55e",
                        border: `1px solid ${user.role === "Admin" ? (dark ? "#4c1d95" : "#ddd6fe") : (dark ? "#166534" : "#bbf7d0")}`
                      }}>
                        {user.role === "Admin" ? <Shield size={13} /> : <Users size={13} />}
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: "13px 8px", verticalAlign: "middle", whiteSpace: "nowrap" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 9px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: user.isActivated ? (dark ? "#064e3b" : "#ecfdf5") : (dark ? "#450a0a" : "#fef2f2"),
                        color: user.isActivated ? "#10b981" : "#ef4444",
                        border: `1px solid ${user.isActivated ? (dark ? "#065f46" : "#a7f3d0") : (dark ? "#7f1d1d" : "#fecaca")}`
                      }}>
                        {user.isActivated ? "Activated" : "Pending"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 20px 13px 8px", verticalAlign: "middle", textAlign: "right", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                        {!user.isActivated && (
                          <button onClick={() => handleUpdateUser(user.id, undefined, true)} title="Approve User"
                            style={{ padding: 7, borderRadius: 7, border: "none", cursor: "pointer", background: dark ? "#064e3b" : "#ecfdf5", color: "#10b981", display: "flex", alignItems: "center" }}>
                            <UserCheck size={15} />
                          </button>
                        )}
                        {user.role !== "Admin" ? (
                          <button onClick={() => handleUpdateUser(user.id, "Admin", undefined)} title="Make Admin"
                            style={{ padding: 7, borderRadius: 7, border: "none", cursor: "pointer", background: dark ? "#1e1b4b" : "#eef2ff", color: "#4f46e5", display: "flex", alignItems: "center" }}>
                            <ShieldCheck size={15} />
                          </button>
                        ) : (
                          <button onClick={() => handleUpdateUser(user.id, "User", undefined)} title="Remove Admin"
                            style={{ padding: 7, borderRadius: 7, border: "none", cursor: "pointer", background: dark ? "#450a0a" : "#fff1f1", color: "#ef4444", display: "flex", alignItems: "center" }}>
                            <Shield size={15} />
                          </button>
                        )}
                        <button onClick={() => handleDeleteUser(user.id)} title="Delete User"
                          style={{ padding: 7, borderRadius: 7, border: "none", cursor: "pointer", background: dark ? "#450a0a" : "#fef2f2", color: "#ef4444", display: "flex", alignItems: "center" }}>
                          <UserMinus size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
