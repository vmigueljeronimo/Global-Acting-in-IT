import React, { useState } from 'react';

// ---------- Tree Data ----------
interface Tree {
  id: number;
  name: string;
  species: string;
  status: 'healthy' | 'attention' | 'critical';
  x: number; // % position on map
  y: number;
  height: number;
  age: number;
  lastCheck: string;
}

const trees: Tree[] = [
  { id: 1, name: "Oak A",    species: "Quercus robur",    status: "healthy",   x: 30, y: 30, height: 18, age: 45, lastCheck: "2025-04-10" },
  { id: 2, name: "Maple B",  species: "Acer saccharum",   status: "attention", x: 55, y: 28, height: 14, age: 30, lastCheck: "2025-04-11" },
  { id: 3, name: "Birch C",  species: "Betula pendula",   status: "healthy",   x: 42, y: 52, height: 11, age: 20, lastCheck: "2025-04-12" },
  { id: 4, name: "Elm D",    species: "Ulmus minor",      status: "critical",  x: 65, y: 55, height: 16, age: 60, lastCheck: "2025-04-09" },
  { id: 5, name: "Pine E",   species: "Pinus sylvestris", status: "healthy",   x: 28, y: 68, height: 22, age: 55, lastCheck: "2025-04-13" },
  { id: 6, name: "Beech F",  species: "Fagus sylvatica",  status: "attention", x: 72, y: 72, height: 17, age: 38, lastCheck: "2025-04-10" },
];

const statusColor: Record<string, string> = {
  healthy: "#22c55e",
  attention: "#f97316",
  critical: "#ef4444",
};

const statusBg: Record<string, string> = {
  healthy: "#f0fdf4",
  attention: "#fff7ed",
  critical: "#fef2f2",
};

const statusText: Record<string, string> = {
  healthy: "#15803d",
  attention: "#c2410c",
  critical: "#b91c1c",
};

// ---------- Summary Counts ----------
function getSummary(trees: Tree[]) {
  return {
    total: trees.length,
    healthy: trees.filter(t => t.status === "healthy").length,
    attention: trees.filter(t => t.status === "attention").length,
    critical: trees.filter(t => t.status === "critical").length,
  };
}

// ---------- Component ----------
const Trees: React.FC = () => {
  const [selected, setSelected] = useState<Tree | null>(null);
  const summary = getSummary(trees);

  return (
    <div style={{ padding: "28px 28px 48px", background: "#f5f6fa", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: 18, fontWeight: 700, fontSize: 22 }}>Tree Monitoring System</h2>

      {/* Visual Map */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.05)",
        padding: 18, marginBottom: 24, position: "relative"
      }}>
        {/* Map background */}
        <div style={{
          position: "relative", width: "100%", paddingBottom: "52%",
          background: "linear-gradient(135deg, #d1fae5 0%, #bbf7d0 40%, #a7f3d0 100%)",
          borderRadius: 14, overflow: "hidden"
        }}>
          {/* Decorative path lines */}
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M10 60 Q30 40 60 50 Q80 55 90 45" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="0.5" strokeDasharray="2 2"/>
            <path d="M5 30 Q25 35 50 25 Q70 18 95 30" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.4" strokeDasharray="2 2"/>
            {/* Subtle tree canopy hints */}
            {[
              [15,45],[22,72],[38,18],[48,80],[58,38],[68,22],[75,60],[85,80],[10,85],[90,15]
            ].map(([cx,cy],i) => (
              <circle key={i} cx={cx} cy={cy} r={3 + Math.random()*2} fill="rgba(34,197,94,0.18)" />
            ))}
          </svg>

          {/* Tree Dots */}
          {trees.map(tree => (
            <button
              key={tree.id}
              onClick={() => setSelected(selected?.id === tree.id ? null : tree)}
              style={{
                position: "absolute",
                left: `${tree.x}%`, top: `${tree.y}%`,
                transform: "translate(-50%, -50%)",
                width: selected?.id === tree.id ? 30 : 24,
                height: selected?.id === tree.id ? 30 : 24,
                borderRadius: "50%",
                background: statusColor[tree.status],
                border: selected?.id === tree.id ? "3px solid #fff" : "2px solid rgba(255,255,255,0.8)",
                boxShadow: `0 2px 8px ${statusColor[tree.status]}88`,
                cursor: "pointer",
                transition: "all 0.18s",
                zIndex: selected?.id === tree.id ? 10 : 1,
                outline: "none",
              }}
              title={tree.name}
            />
          ))}

          {/* Tooltip/popup on selected */}
          {selected && (
            <div style={{
              position: "absolute",
              left: `${Math.min(selected.x + 4, 68)}%`,
              top: `${Math.max(selected.y - 28, 4)}%`,
              background: "#fff",
              borderRadius: 10,
              boxShadow: "0 4px 20px rgba(0,0,0,0.13)",
              padding: "12px 16px",
              minWidth: 170,
              zIndex: 20,
              fontSize: 13,
              border: `1.5px solid ${statusColor[selected.status]}44`
            }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{selected.name}</div>
              <div style={{ color: "#6b7280", marginBottom: 4 }}>{selected.species}</div>
              <div style={{
                display: "inline-block", padding: "2px 10px", borderRadius: 20,
                background: statusBg[selected.status], color: statusText[selected.status],
                fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: "capitalize"
              }}>{selected.status}</div>
              <div style={{ color: "#555", lineHeight: 1.7, fontSize: 12 }}>
                Height: {selected.height}m · Age: {selected.age}y<br/>
                Last check: {selected.lastCheck}
              </div>
            </div>
          )}
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 18, marginTop: 14, flexWrap: "wrap" }}>
          {(["healthy", "attention", "critical"] as const).map(s => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              <span style={{
                width: 12, height: 12, borderRadius: "50%",
                background: statusColor[s], display: "inline-block"
              }} />
              <span style={{ color: "#555", textTransform: "capitalize" }}>{s}</span>
            </div>
          ))}
          <span style={{ color: "#9ca3af", fontSize: 12, marginLeft: "auto" }}>Click a dot for details</span>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { label: "Total Trees",      value: summary.total,     color: "#3b82f6", bg: "#eff6ff", icon: "🌳" },
          { label: "Healthy",          value: summary.healthy,   color: "#22c55e", bg: "#f0fdf4", icon: "✅" },
          { label: "Needs Attention",  value: summary.attention, color: "#f97316", bg: "#fff7ed", icon: "⚠️" },
          { label: "Critical",         value: summary.critical,  color: "#ef4444", bg: "#fef2f2", icon: "🚨" },
        ].map(stat => (
          <div key={stat.label} style={{
            background: stat.bg, borderRadius: 14, flex: "1 1 0", minWidth: 120,
            padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
            border: `1.5px solid ${stat.color}22`
          }}>
            <span style={{ fontSize: 24 }}>{stat.icon}</span>
            <div>
              <div style={{ fontSize: 26, fontWeight: 700, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: 13, color: "#6b7280", marginTop: 3 }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tree List Table */}
      <div style={{
        background: "#fff", borderRadius: 14,
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)", overflow: "hidden"
      }}>
        <div style={{ padding: "16px 22px", borderBottom: "1px solid #f0f0f0", fontWeight: 600 }}>
          All Trees
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["Name", "Species", "Height", "Age", "Status", "Last Check"].map(h => (
                <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, color: "#6b7280", fontSize: 12 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trees.map((tree, i) => (
              <tr key={tree.id}
                style={{ background: i % 2 === 0 ? "#fff" : "#fafafa", cursor: "pointer" }}
                onClick={() => setSelected(selected?.id === tree.id ? null : tree)}>
                <td style={{ padding: "11px 16px", fontWeight: 600 }}>{tree.name}</td>
                <td style={{ padding: "11px 16px", color: "#6b7280", fontStyle: "italic" }}>{tree.species}</td>
                <td style={{ padding: "11px 16px" }}>{tree.height}m</td>
                <td style={{ padding: "11px 16px" }}>{tree.age}y</td>
                <td style={{ padding: "11px 16px" }}>
                  <span style={{
                    padding: "3px 12px", borderRadius: 20, fontSize: 12,
                    background: statusBg[tree.status], color: statusText[tree.status], fontWeight: 600,
                    textTransform: "capitalize"
                  }}>{tree.status}</span>
                </td>
                <td style={{ padding: "11px 16px", color: "#6b7280" }}>{tree.lastCheck}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Trees;