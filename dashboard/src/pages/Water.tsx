import React, { useState, useEffect } from 'react';
import { Droplets, Activity, Thermometer, Eye, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Marker.prototype.options.icon = L.icon({ iconUrl, shadowUrl: iconShadowUrl });

// pH deviation from ideal (7.0) mapped to 0–1 intensity
function phToIntensity(ph: number): number {
  const deviation = Math.abs(ph - 7.0);
  return Math.min(deviation / 2.5, 1);
}

// [lat, lng, intensity]
const heatPoints: [number, number, number][] = [
  [43.727833, -79.601847, phToIntensity(7.2)],  // Humber Pond — normal
  [43.726051, -79.609129, phToIntensity(8.7)],  // Pond A — high pH
  [43.72588562, -79.608536, phToIntensity(6.1)], // Pond B — low pH
  [43.7257383, -79.6080859, phToIntensity(7.0)], // Pond C — perfect
];

// Humber Arboretum boundary — OSM way ID 32250420
const arboretumBoundary: [number, number][] = [
  [43.7325627, -79.625745],
  [43.7327671, -79.6250173],
  [43.7322828, -79.6249941],
  [43.7319683, -79.6248837],
  [43.7317455, -79.624812],
  [43.7314782, -79.6243011],
  [43.7312704, -79.6237994],
  [43.731191,  -79.6230156],
  [43.7312598, -79.6224442],
  [43.7313828, -79.6222376],
  [43.7312545, -79.6219022],
  [43.7306793, -79.6198453],
  [43.7305929, -79.6195362],
  [43.7304288, -79.619082],
  [43.7299471, -79.618247],
  [43.7297917, -79.6180279],
  [43.7293506, -79.6177611],
  [43.7286541, -79.618097],
  [43.7285541, -79.6181365],
  [43.728025,  -79.6188224],
  [43.7277647, -79.6195498],
  [43.7277187, -79.6198219],
  [43.7276869, -79.6206203],
  [43.7272105, -79.6212429],
  [43.7274487, -79.6215433],
  [43.7272105, -79.6217923],
  [43.7266547, -79.622034],
  [43.7262524, -79.6220121],
  [43.7257601, -79.6218216],
  [43.724636,  -79.6209335],
  [43.7248271, -79.6204839],
  [43.7248387, -79.6203018],
  [43.7247574, -79.6199106],
  [43.7243586, -79.6192913],
  [43.7243227, -79.6191492],
  [43.7244162, -79.6186171],
  [43.7244197, -79.6183774],
  [43.7246217, -79.6184422],
  [43.724737,  -79.6176956],
  [43.7248736, -79.6170076],
  [43.725018,  -79.616475],
  [43.725207,  -79.6161586],
  [43.7253855, -79.6159457],
  [43.7253598, -79.6154017],
  [43.7251643, -79.6153024],
  [43.7249662, -79.6151126],
  [43.7248046, -79.6151233],
  [43.7246735, -79.6149945],
  [43.7245545, -79.6149709],
  [43.7241562, -79.6148803],
  [43.7240334, -79.6147077],
  [43.7239312, -79.6148271],
  [43.7238395, -79.614635],
  [43.7232276, -79.6133725],
  [43.72287,   -79.6129663],
  [43.7225978, -79.6128756],
  [43.7225422, -79.6124],
  [43.7223573, -79.6120317],
  [43.7218941, -79.611621],
  [43.7216077, -79.6112932],
  [43.7215999, -79.6111535],
  [43.7216004, -79.6109216],
  [43.7218665, -79.6110017],
  [43.7215526, -79.6098575],
  [43.7214653, -79.6092938],
  [43.7213343, -79.6084485],
  [43.7213707, -79.6081402],
  [43.7213116, -79.6077817],
  [43.7211525, -79.6075489],
  [43.7201317, -79.6069754],
  [43.7198545, -79.6055234],
  [43.7205024, -79.6038173],
  [43.7207349, -79.6035293],
  [43.7211237, -79.6034235],
  [43.7216412, -79.603523],
  [43.7218503, -79.6035367],
  [43.722038,  -79.603503],
  [43.7222186, -79.6034476],
  [43.7225459, -79.6031834],
  [43.7223368, -79.6040766],
  [43.7233631, -79.6046966],
  [43.7242943, -79.6045313],
  [43.7245602, -79.6038484],
  [43.7246009, -79.6037519],
  [43.7246292, -79.6036294],
  [43.7246723, -79.60344],
  [43.7246886, -79.6032824],
  [43.7247248, -79.6033014],
  [43.7246992, -79.6034524],
  [43.7246939, -79.6034904],
  [43.7246568, -79.6038705],
  [43.7250012, -79.6039474],
  [43.7253034, -79.6034214],
  [43.7253817, -79.6032141],
  [43.7255646, -79.6026924],
  [43.7255273, -79.6024602],
  [43.7257179, -79.6023617],
  [43.725807,  -79.6018011],
  [43.726036,  -79.6012225],
  [43.7259349, -79.6005706],
  [43.7258904, -79.6004996],
  [43.7256125, -79.5999558],
  [43.7256294, -79.5997885],
  [43.7278356, -79.6005939],
  [43.7281111, -79.6008456],
  [43.7286211, -79.6010984],
  [43.7292356, -79.6014031],
  [43.7291937, -79.6016292],
  [43.7291518, -79.6018552],
  [43.7289653, -79.6021159],
  [43.7288084, -79.6023492],
  [43.728675,  -79.6027096],
  [43.7283674, -79.6028386],
  [43.7280352, -79.603144],
  [43.7278724, -79.6034609],
  [43.7267362, -79.6042653],
  [43.7261725, -79.6053135],
  [43.7257674, -79.6060326],
  [43.7252653, -79.6068858],
  [43.7252213, -79.6073977],
  [43.726021,  -79.6075682],
  [43.7264711, -79.6086668],
  [43.7265737, -79.6087461],
  [43.7266961, -79.6089782],
  [43.7276036, -79.6096533],
  [43.7287178, -79.6098797],
  [43.7298728, -79.6103689],
  [43.7301325, -79.6106961],
  [43.7304371, -79.6114804],
  [43.7304442, -79.6123824],
  [43.7306851, -79.612402],
  [43.7311385, -79.6139413],
  [43.7310747, -79.6147747],
  [43.7310322, -79.615067],
  [43.7308551, -79.6162845],
  [43.7312538, -79.61718],
  [43.7314329, -79.6175822],
  [43.7315292, -79.618],
  [43.7318954, -79.6185601],
  [43.7320624, -79.6190135],
  [43.7321909, -79.6201247],
  [43.7327112, -79.6200358],
  [43.7325313, -79.6206136],
  [43.7327819, -79.6215128],
  [43.7329006, -79.6218579],
  [43.733138,  -79.6221126],
  [43.7342778, -79.622433],
  [43.7349434, -79.6224791],
  [43.7349448, -79.6225145],
  [43.7349379, -79.6225614],
  [43.7348869, -79.6228273],
  [43.7347137, -79.623688],
  [43.7346591, -79.6240695],
  [43.7345976, -79.624485],
  [43.7345756, -79.624615],
  [43.7345531, -79.6247256],
  [43.7345028, -79.6249908],
  [43.7344709, -79.6251673],
  [43.7344416, -79.6252544],
  [43.7344082, -79.6253204],
  [43.7343093, -79.6253884],
  [43.7342316, -79.6253401],
  [43.7341462, -79.6253083],
  [43.7340701, -79.6252812],
  [43.7339759, -79.6252579],
  [43.7339103, -79.6252504],
  [43.7337995, -79.6252473],
  [43.7336708, -79.6252728],
  [43.7335675, -79.6250959],
  [43.7325627, -79.625745],
];

function ResetViewButton() {
  const map = useMap();
  return (
    <div style={{
      position: "absolute", bottom: 20, right: 10, zIndex: 1000,
    }}>
      <button
        onClick={() => map.setView(mapCenter, 16)}
        style={{
          background: "#fff", border: "1px solid #e5e7eb",
          borderRadius: 8, padding: "7px 12px",
          fontSize: 12, fontWeight: 600, color: "#374151",
          cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
          display: "flex", alignItems: "center", gap: 5,
        }}
      >
        ⌖ Reset View
      </button>
    </div>
  );
}

function HeatmapLayer() {
  const map = useMap();
  useEffect(() => {
    const heat = (L as any).heatLayer(heatPoints, {
      radius: 40,
      blur: 30,
      maxZoom: 18,
      gradient: { 0.0: "#1d4ed8", 0.5: "#fbbf24", 1.0: "#ea580c" },
    }).addTo(map);
    return () => { map.removeLayer(heat); };
  }, [map]);
  return null;
}

// ---------- Pond Data ----------
const ponds = [
  { name: "Humber Pond", pos: [43.727833,    -79.601847]  as [number, number], ph: 7.2, oxygen: 6.8, temp: 21, turbidity: 10 },
  { name: "Pond A",      pos: [43.726051,    -79.609129]  as [number, number], ph: 8.7, oxygen: 4.1, temp: 24, turbidity: 28 },
  { name: "Pond B",      pos: [43.72588562,  -79.608536]  as [number, number], ph: 6.1, oxygen: 3.2, temp: 23, turbidity: 35 },
  { name: "Pond C",      pos: [43.7257383,   -79.6080859] as [number, number], ph: 7.0, oxygen: 7.5, temp: 20, turbidity: 8  },
];

const mapCenter: [number, number] = [43.7273, -79.6128];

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

      {/* Map */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 26,
      }}>
        <MapContainer center={mapCenter} zoom={15}
          style={{ width: "100%", height: "500px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          <HeatmapLayer />
          <ResetViewButton />
          <Polygon
            positions={arboretumBoundary}
            pathOptions={{
              color: "#1d4ed8",
              weight: 2,
              dashArray: "6 4",
              fillColor: "#1d4ed8",
              fillOpacity: 0.04,
            }}
          />
          {ponds.map((pond, idx) => (
            <Marker key={idx} position={pond.pos}>
              <Popup minWidth={200}>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{pond.name}</div>
                  {[
                    { label: "pH Level",       value: pond.ph,        unit: "",      warn: pond.ph < 6.5 || pond.ph > 8.5 },
                    { label: "Dissolved O₂",   value: pond.oxygen,    unit: " mg/L", warn: pond.oxygen < 5 },
                    { label: "Temperature",    value: pond.temp,      unit: "°C",    warn: pond.temp > 25 },
                    { label: "Turbidity",      value: pond.turbidity, unit: " NTU",  warn: pond.turbidity > 25 },
                  ].map(({ label, value, unit, warn }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 4 }}>
                      <span style={{ color: "#6b7280" }}>{label}</span>
                      <span style={{ fontWeight: 600, color: warn ? "#ea580c" : "#111" }}>
                        {value}{unit}
                      </span>
                    </div>
                  ))}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Legend */}
        <div style={{ marginTop: 16, display: "inline-block" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            pH Level
          </div>
          <div style={{
            width: 240, height: 12, borderRadius: 6,
            background: "linear-gradient(to right, #1d4ed8, #fbbf24, #ea580c)",
            marginBottom: 6,
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)"
          }} />
          <div style={{ display: "flex", justifyContent: "space-between", width: 240, fontSize: 11, color: "#6b7280" }}>
            <span>Optimal</span>
            <span>Moderate</span>
            <span>Critical</span>
          </div>
        </div>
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