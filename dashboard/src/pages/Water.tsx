import React, { useState } from 'react';
import { Droplets, Activity, Thermometer, Eye, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Marker.prototype.options.icon = L.icon({ iconUrl, shadowUrl: iconShadowUrl });

// ---------- Pond Data ----------
const ponds = [
  { name: "Humber Pond", pos: [43.727833, -79.601847] as [number, number] },
  { name: "Pond A",      pos: [43.726051, -79.609129] as [number, number] },
  { name: "Pond B",      pos: [43.72588562, -79.608536] as [number, number] },
  { name: "Pond C",      pos: [43.7257383, -79.6080859] as [number, number] },
];

const mapCenter: [number, number] = [43.7305, -79.6052];

// ---------- Sensor Data (mock) ----------
const sensorData = {
  pond: "Central Pond",
  alert: "Low oxygen levels detected (3.2 mg/L). Immediate attention required.",
  ph: { value: 7.2, label: "Normal range", status: "ok" },
  do2: { value: "3.2 mg/L", label: "Below threshold", status: "warn" },
  temp: { value: "22°C", label: "Optimal", status: "ok" },
  turbidity: { value: "12 NTU", label: "Acceptable", status: "ok" },
};

// Trend chart data (last 24h, mock)
const trendData = [
  { time: "00:00", value: 85 },
  { time: "04:00", value: 82 },
  { time: "08:00", value: 79 },
  { time: "12:00", value: 65 },
  { time: "16:00", value: 58 },
  { time: "20:00", value: 62 },
];

// ---------- Inline sparkline SVG chart ----------
function TrendChart() {
  const W = 560, H = 160, padL = 36, padR = 16, padT = 12, padB = 28;
  const xs = trendData.map((_, i) => padL + i * ((W - padL - padR) / (trendData.length - 1)));
  const minV = 0, maxV = 100;
  const toY = (v: number) => padT + (1 - (v - minV) / (maxV - minV)) * (H - padT - padB);
  const points = trendData.map((d, i) => `${xs[i]},${toY(d.value)}`).join(" ");
  const areaPoints = `${xs[0]},${H - padB} ` + points + ` ${xs[xs.length-1]},${H - padB}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto" }}>
      {/* Grid lines */}
      {[0, 25, 50, 75, 100].map(v => (
        <g key={v}>
          <line x1={padL} x2={W - padR} y1={toY(v)} y2={toY(v)} stroke="#e8edf3" strokeDasharray="4 3" />
          <text x={padL - 6} y={toY(v) + 4} fontSize={10} fill="#aab" textAnchor="end">{v}</text>
        </g>
      ))}
      {/* Area fill */}
      <polygon points={areaPoints} fill="rgba(59,130,246,0.08)" />
      {/* Line */}
      <polyline points={points} fill="none" stroke="#3b82f6" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {/* Dots */}
      {trendData.map((d, i) => (
        <circle key={i} cx={xs[i]} cy={toY(d.value)} r={4.5} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      ))}
      {/* X axis labels */}
      {trendData.map((d, i) => (
        <text key={i} x={xs[i]} y={H - 6} fontSize={10} fill="#aab" textAnchor="middle">{d.time}</text>
      ))}
    </svg>
  );
}

// ---------- Metric Card ----------
interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub: string;
  warn?: boolean;
}
function MetricCard({ icon, label, value, sub, warn }: MetricCardProps) {
  return (
    <div style={{
      background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
      padding: "20px 24px", flex: "1 1 0", minWidth: 130,
      border: warn ? "1.5px solid #ef4444" : "1px solid #f0f0f0"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>{label}</span>
        {icon}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: "#111", marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 13, color: warn ? "#b91c1c" : "#6b7280", fontWeight: warn ? 600 : 400 }}>{sub}</div>
    </div>
  );
}

// ---------- Main Component ----------
const Water: React.FC = () => {
  const [selectedPond] = useState("Central Pond");

  return (
    <div style={{ padding: "28px 28px 48px", background: "#f5f6fa", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: 18, fontWeight: 700, fontSize: 22 }}>Water Monitoring System</h2>

      {/* Map */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 26,
      }}>
        <MapContainer center={mapCenter} zoom={16}
          style={{ width: "100%", height: "320px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {ponds.map((pond, idx) => (
            <Marker key={idx} position={pond.pos}>
              <Popup>{pond.name}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Alert Banner */}
      <div style={{
        background: "#fef2f2", border: "1px solid #fecaca",
        borderRadius: 12, padding: "14px 18px", marginBottom: 20,
        display: "flex", alignItems: "flex-start", gap: 12
      }}>
        <AlertTriangle size={18} color="#b91c1c" style={{ marginTop: 2, flexShrink: 0 }} />
        <div>
          <span style={{ fontWeight: 700, color: "#b91c1c" }}>{selectedPond}: </span>
          <span style={{ color: "#b91c1c", fontSize: 14 }}>{sensorData.alert}</span>
        </div>
      </div>

      {/* Metric Cards */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        <MetricCard
          label="pH Level"
          value={sensorData.ph.value}
          sub={sensorData.ph.label}
          icon={<Droplets size={22} color="#60a5fa" />}
        />
        <MetricCard
          label="Dissolved O₂"
          value={sensorData.do2.value}
          sub={sensorData.do2.label}
          warn
          icon={<Activity size={22} color="#f97316" />}
        />
        <MetricCard
          label="Temperature"
          value={sensorData.temp.value}
          sub={sensorData.temp.label}
          icon={<Thermometer size={22} color="#22c55e" />}
        />
        <MetricCard
          label="Turbidity"
          value={sensorData.turbidity.value}
          sub={sensorData.turbidity.label}
          icon={<Eye size={22} color="#a855f7" />}
        />
      </div>

      {/* Trend Chart */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        padding: "20px 24px"
      }}>
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 16, color: "#111" }}>
          Water Quality Trend (Last 24h)
        </div>
        <TrendChart />
      </div>

      {/* Pond List */}
      <div style={{
        background: "#fff", borderRadius: 10, padding: "14px 20px",
        fontWeight: 500, marginTop: 16, fontSize: 15,
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)", border: "1px solid #f0f0f0"
      }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Droplets size={16} color="#60a5fa" />
          Monitored Ponds: {ponds.map(p => p.name).join(", ")}
        </span>
      </div>
    </div>
  );
};

export default Water;