import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { TreePine, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';

// ---------- Tree Data ----------
interface Tree {
  id: number;
  name: string;
  species: string;
  status: 'healthy' | 'attention' | 'critical';
  pos: [number, number];
  height: number;
  age: number;
  lastCheck: string;
}

const trees: Tree[] = [
  { id: 1, name: "Oak A",    species: "Quercus robur",    status: "healthy",   pos: [43.7296, -79.6092], height: 18, age: 45, lastCheck: "2025-04-10" },
  { id: 2, name: "Maple B",  species: "Acer saccharum",   status: "attention", pos: [43.7298, -79.6052], height: 14, age: 30, lastCheck: "2025-04-11" },
  { id: 3, name: "Birch C",  species: "Betula pendula",   status: "healthy",   pos: [43.7278, -79.6073], height: 11, age: 20, lastCheck: "2025-04-12" },
  { id: 4, name: "Elm D",    species: "Ulmus minor",      status: "critical",  pos: [43.7276, -79.6036], height: 16, age: 60, lastCheck: "2025-04-09" },
  { id: 5, name: "Pine E",   species: "Pinus sylvestris", status: "healthy",   pos: [43.7266, -79.6095], height: 22, age: 55, lastCheck: "2025-04-13" },
  { id: 6, name: "Beech F",  species: "Fagus sylvatica",  status: "attention", pos: [43.7262, -79.6025], height: 17, age: 38, lastCheck: "2025-04-10" },
];

const mapCenter: [number, number] = [43.7280, -79.6060];

const shapeIcon: Record<string, string> = {
  healthy: (c: string) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="9" r="8" fill="${c}" stroke="#fff" stroke-width="1.5"/><polyline points="5,9 8,12 13,6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  attention: (c: string) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="9,1 17,17 1,17" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><line x1="9" y1="7" x2="9" y2="11" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="14" r="1" fill="#fff"/></svg>`,
  critical: (c: string) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="16" height="16" rx="3" fill="${c}" stroke="#fff" stroke-width="1.5"/><line x1="5.5" y1="5.5" x2="12.5" y2="12.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><line x1="12.5" y1="5.5" x2="5.5" y2="12.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
};

const makeIcon = (status: string, color: string) => L.divIcon({
  className: "",
  html: (shapeIcon[status] as unknown as (c: string) => string)(color),
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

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
  const summary = getSummary(trees);

  return (
    <div style={{ padding: "28px 28px 48px", background: "#f5f6fa", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: 18, fontWeight: 700, fontSize: 22 }}>Tree Monitoring System</h2>

      {/* Map */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 24,
      }}>
        <MapContainer center={mapCenter} zoom={16}
          style={{ width: "100%", height: "320px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {trees.map(tree => (
            <Marker key={tree.id} position={tree.pos} icon={makeIcon(tree.status, statusColor[tree.status])}>
              <Popup>
                <div style={{ fontSize: 13, minWidth: 140 }}>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{tree.name}</div>
                  <div style={{ color: "#6b7280", fontStyle: "italic", marginBottom: 4 }}>{tree.species}</div>
                  <div style={{
                    display: "inline-block", padding: "2px 8px", borderRadius: 20,
                    background: statusBg[tree.status], color: statusText[tree.status],
                    fontSize: 11, fontWeight: 600, textTransform: "capitalize", marginBottom: 4
                  }}>{tree.status}</div>
                  <div style={{ color: "#555", fontSize: 12 }}>
                    Height: {tree.height}m · Age: {tree.age}y<br/>
                    Last check: {tree.lastCheck}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div style={{ display: "flex", gap: 18, marginTop: 14, flexWrap: "wrap" }}>
          {(["healthy", "attention", "critical"] as const).map(s => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
              <span dangerouslySetInnerHTML={{ __html: (shapeIcon[s] as unknown as (c: string) => string)(statusColor[s]) }} />
              <span style={{ color: "#555", textTransform: "capitalize" }}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { label: "Total Trees",      value: summary.total,     color: "#3b82f6", bg: "#eff6ff", icon: <TreePine size={22} color="#3b82f6" /> },
          { label: "Healthy",          value: summary.healthy,   color: "#22c55e", bg: "#f0fdf4", icon: <CheckCircle size={22} color="#22c55e" /> },
          { label: "Needs Attention",  value: summary.attention, color: "#f97316", bg: "#fff7ed", icon: <AlertTriangle size={22} color="#f97316" /> },
          { label: "Critical",         value: summary.critical,  color: "#ef4444", bg: "#fef2f2", icon: <AlertCircle size={22} color="#ef4444" /> },
        ].map(stat => (
          <div key={stat.label} style={{
            background: stat.bg, borderRadius: 14, flex: "1 1 0", minWidth: 120,
            padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
            border: `1.5px solid ${stat.color}22`
          }}>
            {stat.icon}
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
                style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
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