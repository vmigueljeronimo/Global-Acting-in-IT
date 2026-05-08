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
    <div style={{ padding: "40px 36px", maxWidth: 1000, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: textPrimary, marginBottom: 8 }}>User Management</h1>
        <p style={{ color: textSecondary, fontSize: 15 }}>Approve new users, manage roles, and maintain the community.</p>
      </div>

      <div style={{ 
        background: cardBg, 
        borderRadius: 16, 
        border: `1px solid ${borderColor}`,
        overflow: "hidden",
        boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 2px 12px rgba(0,0,0,0.04)"
      }}>
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${borderColor}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ position: "relative", width: 300 }}>
            <Search size={18} color={textSecondary} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input 
              type="text" 
              placeholder="Search users..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%", padding: "10px 14px 10px 40px", borderRadius: 10,
                border: `1px solid ${borderColor}`, background: dark ? "#111827" : "#f9fafb",
                color: textPrimary, fontSize: 14, outline: "none"
              }}
            />
          </div>
          <div style={{ fontSize: 13, color: textSecondary, fontWeight: 500 }}>
            {filteredUsers.length} total users
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: "center", color: textSecondary }}>Loading users...</div>
        ) : error ? (
          <div style={{ padding: 40, textAlign: "center", color: "#ef4444" }}>
            <AlertCircle style={{ marginBottom: 8 }} />
            <div>{error}</div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${borderColor}`, background: dark ? "#1a222f" : "#f9fafb" }}>
                  <th style={{ padding: "14px 24px", fontSize: 12, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>User</th>
                  <th style={{ padding: "14px 24px", fontSize: 12, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>Role</th>
                  <th style={{ padding: "14px 24px", fontSize: 12, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</th>
                  <th style={{ padding: "14px 24px", fontSize: 12, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} style={{ borderBottom: `1px solid ${borderColor}`, transition: "background 0.15s" }}>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ 
                          width: 36, height: 36, borderRadius: "50%", 
                          background: user.role === "Admin" ? "#8b5cf6" : "#22c55e",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "#fff", fontWeight: 700, fontSize: 14
                        }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: textPrimary, fontSize: 14 }}>{user.name}</div>
                          <div style={{ fontSize: 12, color: textSecondary }}>{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ 
                        display: "inline-flex", alignItems: "center", gap: 6,
                        padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: user.role === "Admin" ? (dark ? "#2e1065" : "#f5f3ff") : (dark ? "#14532d" : "#f0fdf4"),
                        color: user.role === "Admin" ? "#8b5cf6" : "#22c55e",
                        border: `1px solid ${user.role === "Admin" ? (dark ? "#4c1d95" : "#ddd6fe") : (dark ? "#166534" : "#bbf7d0")}`
                      }}>
                        {user.role === "Admin" ? <Shield size={14} /> : <Users size={14} />}
                        {user.role}
                      </div>
                    </td>
                    <td style={{ padding: "16px 24px" }}>
                      <div style={{ 
                        display: "inline-flex", alignItems: "center", gap: 6,
                        padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: user.isActivated ? (dark ? "#064e3b" : "#ecfdf5") : (dark ? "#450a0a" : "#fef2f2"),
                        color: user.isActivated ? "#10b981" : "#ef4444",
                        border: `1px solid ${user.isActivated ? (dark ? "#065f46" : "#a7f3d0") : (dark ? "#7f1d1d" : "#fecaca")}`
                      }}>
                        {user.isActivated ? "Activated" : "Pending"}
                      </div>
                    </td>
                    <td style={{ padding: "16px 24px", textAlign: "right" }}>
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        {!user.isActivated && (
                          <button 
                            onClick={() => handleUpdateUser(user.id, undefined, true)}
                            title="Approve User"
                            style={{ 
                              padding: 8, borderRadius: 8, border: "none", cursor: "pointer",
                              background: dark ? "#064e3b" : "#ecfdf5", color: "#10b981"
                            }}
                          >
                            <UserCheck size={18} />
                          </button>
                        )}
                        {user.role !== "Admin" ? (
                          <button 
                            onClick={() => handleUpdateUser(user.id, "Admin", undefined)}
                            title="Make Admin"
                            style={{ 
                              padding: 8, borderRadius: 8, border: "none", cursor: "pointer",
                              background: dark ? "#1e1b4b" : "#eef2ff", color: "#4f46e5"
                            }}
                          >
                            <ShieldCheck size={18} />
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleUpdateUser(user.id, "User", undefined)}
                            title="Remove Admin"
                            style={{ 
                              padding: 8, borderRadius: 8, border: "none", cursor: "pointer",
                              background: dark ? "#450a0a" : "#fff1f1", color: "#ef4444"
                            }}
                          >
                            <Shield size={18} />
                          </button>
                        )}
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          title="Delete User"
                          style={{ 
                            padding: 8, borderRadius: 8, border: "none", cursor: "pointer",
                            background: dark ? "#450a0a" : "#fef2f2", color: "#ef4444"
                          }}
                        >
                          <UserMinus size={18} />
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
