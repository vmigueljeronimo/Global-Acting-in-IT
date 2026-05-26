import React, { useState, useMemo, useEffect } from 'react';
import { Droplets, Activity, Thermometer, Eye, AlertTriangle, Waves, History, X, Zap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet.heat';
import { useWaterData } from '../hooks/useWaterData';

const waterIcon = L.divIcon({
  className: '',
  html: `<div style="width:32px;height:32px;background:#eff6ff;border-radius:50%;border:2px solid #2563eb;box-shadow:0 2px 8px rgba(37,99,235,0.3);display:flex;align-items:center;justify-content:center;font-size:16px;line-height:1"><span style="filter:brightness(0.7) saturate(2)">💧</span></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -22],
});

function phToIntensity(ph: number): number {
  const deviation = Math.abs(ph - 7.0);
  return Math.min(deviation / 2.5, 1);
}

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
  [43.7214500, -79.6075489],
  [43.7214500, -79.6034235],
  [43.7216412, -79.603523],
  [43.7218503, -79.6035367],
  [43.722038,  -79.603503],
  [43.7222186, -79.6034476],
  [43.7225459, -79.6031834],
  [43.7223368, -79.6040766],
  [43.7233631, -79.6040766],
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
  [43.7259904, -79.6004996],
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

function FitBoundsToMarkers({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  React.useEffect(() => {
    if (positions.length === 0) return;
    if (positions.length === 1) {
      map.setView(positions[0], 15);
    } else {
      map.fitBounds(L.latLngBounds(positions), { padding: [50, 50], maxZoom: 17 });
    }
  }, [map, positions.map(p => p.join(',')).join('|')]);
  return null;
}

function ResetViewButton({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  const handleReset = () => {
    if (positions.length === 0) { map.setView(mapCenter, 16); return; }
    if (positions.length === 1) { map.setView(positions[0], 15); return; }
    map.fitBounds(L.latLngBounds(positions), { padding: [50, 50], maxZoom: 17 });
  };
  return (
    <div style={{ position: "absolute", bottom: 20, right: 10, zIndex: 400 }}>
      <button
        onClick={handleReset}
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

const mapCenter: [number, number] = [43.7273, -79.6128];

function TrendChart({ dark }: { dark: boolean }) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = React.useState<"phValue" | "airQualityValue" | "waterTemperatureValue" | "humidityValue" | "turbidityValue" | "waterLevelValue">("phValue");
  
  useEffect(() => {
    setLoading(true);
    fetch('/api/monitoring/indicators?days=7')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        // For the "Live View" effect on main page, we'll just show the raw recent points mapped for Recharts
        const sorted = [...data].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        const mapped = sorted.map((d: any) => ({
          ...d,
          unixTime: new Date(d.timestamp).getTime()
        }));
        setHistory(mapped);
      })
      .finally(() => setLoading(false));
  }, []);

  const gridColor = dark ? "#374151" : "#f0f0f0";
  const axisColor = dark ? "#6b7280" : "#9ca3af";
  const cardBg    = dark ? "#1f2937" : "#fff";
  const textColor = dark ? "#f9fafb" : "#111";

  const metrics = [
    { key: "phValue",               label: "pH",            color: "#3b82f6", unit: "" },
    { key: "airQualityValue",       label: "Dissolved O₂",  color: "#22c55e", unit: " mg/L" },
    { key: "waterTemperatureValue", label: "Temperature",   color: "#f97316", unit: "°C" },
    { key: "humidityValue",         label: "Humidity",      color: "#ec4899", unit: "%" },
    { key: "turbidityValue",        label: "Turbidity",     color: "#a855f7", unit: " NTU" },
    { key: "waterLevelValue",       label: "Water Level",   color: "#0ea5e9", unit: " cm" },
  ] as const;

  const m = metrics.find(x => x.key === selected)!;
  const now = Date.now();
  const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {metrics.map(metric => (
          <button key={metric.key} onClick={() => setSelected(metric.key as any)} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
            borderRadius: 8,
            border: `1.5px solid ${selected === metric.key ? metric.color : (dark ? "#374151" : "#e5e7eb")}`,
            background: selected === metric.key ? metric.color + "18" : (dark ? "#374151" : "#f9fafb"),
            color: selected === metric.key ? metric.color : axisColor,
            fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.15s",
          }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: selected === metric.key ? metric.color : axisColor, display: "inline-block" }} />
            {metric.label}
          </button>
        ))}
      </div>
      <div style={{ height: 220, position: "relative" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: axisColor }}>Loading live trends...</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={m.color} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={m.color} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis 
                dataKey="unixTime" 
                type="number" 
                domain={[sevenDaysAgo, now]} 
                tick={{ fontSize: 11, fill: axisColor }} 
                tickFormatter={(t) => new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis tick={{ fontSize: 11, fill: axisColor }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: cardBg, border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`, borderRadius: 10, fontSize: 12 }}
                labelStyle={{ color: textColor, fontWeight: 600, marginBottom: 4 }}
                labelFormatter={(t) => new Date(t).toLocaleString()}
                formatter={(value: any) => [`${value.toFixed(2)}${m.unit}`, m.label]}
              />
              <Line 
                type="monotone" 
                dataKey={m.key} 
                stroke={m.color} 
                strokeWidth={1} 
                strokeDasharray="4 4" 
                dot={false} 
                connectNulls={true} 
              />
              <Area 
                type="monotone" 
                dataKey={m.key} 
                stroke={m.color} 
                strokeWidth={2.5}
                fill="url(#colorTrend)"
                connectNulls={false} 
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

// ── Location History Modal Component ──────────────────────────────────────────
function LocationHistoryModal({ locationID, locationName, onClose }: { locationID: number; locationName: string; onClose: () => void }) {
  const { dark } = useTheme();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<any>({ key: "phValue", label: "pH", color: "#3b82f6", unit: "" });
  const [timeframe, setTimeframe] = useState("0"); // "0" for Live Feed, or number of days
  const [inputDays, setInputDays] = useState("7");

  useEffect(() => {
    setLoading(true);
    const daysParam = timeframe === "0" ? "" : `?days=${timeframe}`;
    fetch(`/api/monitoring/indicators/element/${locationID}${daysParam}`)
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const sorted = [...data].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        
        // Inject null points to create intentional breaks in the Area chart where there are gaps > 1 hour
        const mapped: any[] = [];
        for (let i = 0; i < sorted.length; i++) {
          const currentUnix = new Date(sorted[i].timestamp).getTime();
          mapped.push({ ...sorted[i], unixTime: currentUnix });
          
          if (i < sorted.length - 1) {
             const nextUnix = new Date(sorted[i+1].timestamp).getTime();
             // Adjust gap threshold based on timeframe (1 min for Live, 1 hour for days)
             const gapThreshold = timeframe === "0" ? 60 * 1000 : 60 * 60 * 1000;
             
             if (nextUnix - currentUnix > gapThreshold) {
                mapped.push({ unixTime: currentUnix + 1000 }); 
             }
          }
        }
        setHistory(mapped);
      })
      .finally(() => setLoading(false));
  }, [locationID, timeframe]);

  const xDomain = useMemo(() => {
    const now = Date.now();
    if (timeframe === "0") return ['auto', 'auto'];
    const days = parseInt(timeframe);
    return [now - (days * 24 * 60 * 60 * 1000), now];
  }, [timeframe]);

  const metrics = [
    { key: "phValue",               label: "pH",            color: "#3b82f6", unit: "" },
    { key: "waterTemperatureValue", label: "Water Temp",   color: "#f97316", unit: "°C" },
    { key: "airTemperatureValue",   label: "Air Temp",     color: "#fbbf24", unit: "°C" },
    { key: "airQualityValue",       label: "Dissolved O₂",  color: "#22c55e", unit: " mg/L" },
    { key: "humidityValue",         label: "Humidity",      color: "#ec4899", unit: "%" },
    { key: "turbidityValue",        label: "Turbidity",     color: "#a855f7", unit: " NTU" },
    { key: "waterLevelValue",       label: "Water Level",   color: "#0ea5e9", unit: " cm" },
  ];

  const cardBg = dark ? "#1f2937" : "#fff";
  const border = dark ? "#374151" : "#e5e7eb";
  const text   = dark ? "#f9fafb" : "#111";

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: cardBg, borderRadius: 24, width: "100%", maxWidth: 850, padding: 32, border: `1px solid ${border}`, boxShadow: "0 25px 60px rgba(0,0,0,0.25)" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h2 style={{ margin: 0, color: text, fontSize: 22, fontWeight: 800 }}>{locationName} History</h2>
            <p style={{ margin: "6px 0 0", color: dark ? "#9ca3af" : "#6b7280", fontSize: 14 }}>Explore detailed environmental data logs.</p>
          </div>
          <button onClick={onClose} style={{ 
            background: dark ? "#374151" : "#f3f4f6", border: "none", borderRadius: "50%", 
            width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: dark ? "#9ca3af" : "#6b7280", transition: "all 0.2s"
          }}><X size={20} /></button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 20, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
          {/* Metric Selector */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {metrics.map(m => (
              <button key={m.key} onClick={() => setMetric(m)} style={{
                padding: "8px 16px", borderRadius: 12, border: `2px solid ${metric.key === m.key ? m.color : "transparent"}`,
                background: metric.key === m.key ? m.color + "15" : (dark ? "#374151" : "#f9fafb"),
                color: metric.key === m.key ? m.color : (dark ? "#9ca3af" : "#6b7280"),
                fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s"
              }}>
                {m.label}
              </button>
            ))}
          </div>

          {/* Custom Timeframe Selector */}
          <div style={{ 
            display: "inline-flex", background: dark ? "#111827" : "#f3f4f6", 
            padding: 4, borderRadius: 12, border: `1px solid ${border}`,
            alignItems: "center", gap: 4
          }}>
            <button 
              onClick={() => setTimeframe("0")} 
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "6px 14px", borderRadius: 9, border: "none",
                background: timeframe === "0" ? (dark ? "#374151" : "#fff") : "transparent",
                color: timeframe === "0" ? (dark ? "#fff" : "#111") : (dark ? "#9ca3af" : "#6b7280"),
                boxShadow: timeframe === "0" && !dark ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
                fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.15s"
              }}
            >
              <Zap size={12} />Live
            </button>
            
            <div style={{ height: 20, width: 1, background: border, margin: "0 4px" }} />
            
            <span style={{ fontSize: 12, color: dark ? "#9ca3af" : "#6b7280", marginLeft: 4 }}>Last</span>
            <input 
              type="number" 
              min="1" 
              max="365"
              value={inputDays}
              onChange={(e) => setInputDays(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setTimeframe(inputDays)}
              style={{
                width: 45, background: dark ? "#1f2937" : "#fff",
                border: `1px solid ${border}`, borderRadius: 6,
                padding: "4px 6px", fontSize: 12, color: text,
                textAlign: "center", outline: "none"
              }}
            />
            <span style={{ fontSize: 12, color: dark ? "#9ca3af" : "#6b7280" }}>Days</span>
            <button 
              onClick={() => setTimeframe(inputDays)}
              style={{
                padding: "5px 10px", borderRadius: 8, border: "none",
                background: timeframe !== "0" ? "#2563eb" : "transparent",
                color: timeframe !== "0" ? "#fff" : (dark ? "#9ca3af" : "#6b7280"),
                fontSize: 11, fontWeight: 700, cursor: "pointer"
              }}
            >
              Apply
            </button>
          </div>
        </div>

        <div style={{ height: 380, position: "relative", background: dark ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.02)", borderRadius: 16, padding: "20px 10px 10px" }}>
          {loading ? (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: dark ? "#9ca3af" : "#6b7280" }}>
               <div className="spinner" style={{ width: 30, height: 30, border: "3px solid #ccc", borderTopColor: metric.color, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
            </div>
          ) : history.length === 0 ? (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: dark ? "#9ca3af" : "#6b7280", flexDirection: "column", gap: 10 }}>
               <History size={32} opacity={0.3} />
               <span>No data found for this period.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metric.color} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={metric.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={dark ? "#374151" : "#e5e7eb"} vertical={false} strokeDasharray="3 3" />
                <XAxis 
                  dataKey="unixTime" 
                  type="number"
                  domain={xDomain as any}
                  tick={{ fontSize: 10, fill: dark ? "#9ca3af" : "#6b7280" }} 
                  tickFormatter={(t) => {
                    const d = new Date(t);
                    return timeframe === "0" ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
                  }}
                  minTickGap={40}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: dark ? "#9ca3af" : "#6b7280" }} 
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => val.toFixed(1)}
                />
                <Tooltip 
                  contentStyle={{ background: cardBg, border: `1px solid ${border}`, borderRadius: 12, boxShadow: "0 10px 25px rgba(0,0,0,0.15)", fontSize: 13 }}
                  labelFormatter={(t) => new Date(t).toLocaleString()}
                  formatter={(val: any) => [`${val.toFixed(2)}${metric.unit}`, metric.label]}
                />
                {/* Background dashed line to connect gaps */}
                <Line 
                  type="monotone" 
                  dataKey={metric.key} 
                  stroke={metric.color} 
                  strokeWidth={1} 
                  strokeDasharray="5 5" 
                  dot={false} 
                  connectNulls={true} 
                  activeDot={false}
                />
                {/* Main solid area for real data segments */}
                <Area 
                  type="monotone" 
                  dataKey={metric.key} 
                  stroke={metric.color} 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorMetric)" 
                  animationDuration={600} 
                  connectNulls={false} 
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub: string;
  warn?: boolean;
  dark?: boolean;
}
function MetricCard({ icon, label, value, sub, warn, dark }: MetricCardProps) {
  return (
    <div style={{
      background: dark ? "#1f2937" : "#fff",
      borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
      padding: "20px 24px", flex: "1 1 0", minWidth: 130,
      border: warn ? "1.5px solid #ef4444" : `1px solid ${dark ? "#374151" : "#f0f0f0"}`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{ fontSize: 13, color: dark ? "#9ca3af" : "#6b7280", fontWeight: 500 }}>{label}</span>
        {icon}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: dark ? "#f9fafb" : "#111", marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 13, color: warn ? "#f87171" : (dark ? "#9ca3af" : "#6b7280"), fontWeight: warn ? 600 : 400 }}>{sub}</div>
    </div>
  );
}

const gradientPresets = [
  {
    id: 'classic',
    label: 'Classic',
    gradient: { 0.0: "#16a34a", 0.5: "#fbbf24", 1.0: "#dc2626" },
    css: "linear-gradient(to right, #16a34a, #fbbf24, #dc2626)",
  },
  {
    id: 'colorblind',
    label: 'Colorblind',
    gradient: { 0.0: "#fde725", 0.5: "#31688e", 1.0: "#440154" },
    css: "linear-gradient(to right, #fde725, #31688e, #440154)",
  },
  {
    id: 'contrast',
    label: 'High Contrast',
    gradient: { 0.0: "#000000", 0.5: "#ff6600", 1.0: "#ffffff" },
    css: "linear-gradient(to right, #000000, #ff6600, #ffffff)",
  },
];

function HeatmapLayer({ gradient, dark, points }: {
  gradient: Record<number, string>;
  dark: boolean;
  points: [number, number, number][];
}) {
  const map = useMap();
  React.useEffect(() => {
    const heat = (L as any).heatLayer(points, {
      radius: 60,
      blur: 40,
      maxZoom: 18,
      minOpacity: dark ? 0.75 : 0.5,
      gradient,
    }).addTo(map);
    return () => { map.removeLayer(heat); };
  }, [map, gradient, dark, points]);
  return null;
}

const Water: React.FC = () => {
  const { dark } = useTheme();
  const { ponds, alerts, stats, loading } = useWaterData();

  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#f0f0f0";
  const pageBg = dark ? "#111827" : "#f5f6fa";
  const textPrimary = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";

  const [showHeatmap, setShowHeatmap] = useState(false);
  const [sortCol, setSortCol] = useState<'name' | 'ph' | 'oxygen' | 'temp' | 'humidity' | 'turbidity' | 'waterLevel' | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selectedPresetId, setSelectedPresetId] = useState('classic');
  const [historyTarget, setHistoryTarget] = useState<{ id: number; name: string } | null>(null);
  const [editableColors, setEditableColors] = useState<Record<string, { low: string; mid: string; high: string }>>({
    colorblind: { low: "#fde725", mid: "#31688e", high: "#440154" },
    contrast:   { low: "#000000", mid: "#ff6600", high: "#ffffff" },
  });

  const heatPoints = useMemo(() =>
    ponds
      .filter(p => p.ph !== null && p.pos !== null)
      .map(p => [p.pos![0], p.pos![1], phToIntensity(p.ph!)] as [number, number, number]),
    [ponds]
  );

  // Maps sensorType → which indicator field to read + display label + unit
  const SENSOR_MAP: Record<string, { getValue: (ind: any) => number; label: string; unit: string }> = {
    pH:               { getValue: ind => ind.phValue,               label: 'pH',           unit: '' },
    AirTemperature:   { getValue: ind => ind.airTemperatureValue,   label: 'Air Temp',     unit: '°C' },
    WaterTemperature: { getValue: ind => ind.waterTemperatureValue, label: 'Water Temp',   unit: '°C' },
    Humidity:         { getValue: ind => ind.humidityValue,         label: 'Humidity',     unit: '%' },
    DissolvedOxygen:  { getValue: ind => ind.airQualityValue,       label: 'Dissolved O₂', unit: ' mg/L' },
    Turbidity:        { getValue: ind => ind.turbidityValue,         label: 'Turbidity',    unit: ' NTU' },
  };

  const generatedAlerts = useMemo(() => {
    return alerts.flatMap((alert: any) => {
      const ind = alert.analyticsIndicator;
      if (!ind) return [];

      const sensor = SENSOR_MAP[alert.sensorType];
      if (!sensor) return [];

      const value = sensor.getValue(ind);
      if (value <= 0) return [];

      if (value < alert.minValue) {
        return [{
          message: `${ind.kpiCategory} — ${sensor.label} is too low (${value}${sensor.unit}, min: ${alert.minValue}${sensor.unit})`,
          colorCode: alert.colorCode || '#ef4444',
        }];
      }
      if (value > alert.maxValue) {
        return [{
          message: `${ind.kpiCategory} — ${sensor.label} is too elevated (${value}${sensor.unit}, max: ${alert.maxValue}${sensor.unit})`,
          colorCode: alert.colorCode || '#f97316',
        }];
      }
      return [];
    });
  }, [alerts]);

  const pondAlerts = useMemo(() => {
    return ponds.flatMap(p => {
      const out: { message: string; colorCode: string }[] = [];
      if (p.ph !== null && (p.ph < 6.5 || p.ph > 8.5))
        out.push({ message: `${p.name} — pH out of range (${p.ph}, normal: 6.5–8.5)`, colorCode: '#ef4444' });
      if (p.oxygen !== null && p.oxygen < 5)
        out.push({ message: `${p.name} — Dissolved O₂ too low (${p.oxygen} mg/L, min: 5 mg/L)`, colorCode: '#ef4444' });
      if (p.temp !== null && p.temp > 25)
        out.push({ message: `${p.name} — Water temperature too high (${p.temp}°C, max: 25°C)`, colorCode: '#f97316' });
      if (p.airTemp !== null && p.airTemp > 35)
        out.push({ message: `${p.name} — Air temperature too high (${p.airTemp}°C, max: 35°C)`, colorCode: '#f97316' });
      if (p.humidity !== null && (p.humidity < 30 || p.humidity > 80))
        out.push({ message: `${p.name} — Humidity out of range (${p.humidity}%, normal: 30–80%)`, colorCode: '#f97316' });
      if (p.turbidity !== null && p.turbidity > 25)
        out.push({ message: `${p.name} — Turbidity too high (${p.turbidity} NTU, max: 25 NTU)`, colorCode: '#f97316' });
      if (p.waterLevel !== null && p.waterLevel < 50)
        out.push({ message: `${p.name} — Water level critically low (${p.waterLevel} cm, min: 50 cm)`, colorCode: '#ef4444' });
      if (p.waterLevel !== null && p.waterLevel > 90)
        out.push({ message: `${p.name} — Water level too high (${p.waterLevel} cm, max: 90 cm)`, colorCode: '#f97316' });
      return out;
    });
  }, [ponds]);

  const allAlerts = useMemo(() => {
    if (generatedAlerts.length > 0) return generatedAlerts;
    return pondAlerts;
  }, [generatedAlerts, pondAlerts]);

  const currentPreset = gradientPresets.find(p => p.id === selectedPresetId)!;
  const isEditable = selectedPresetId !== 'classic';
  const colors = isEditable ? editableColors[selectedPresetId] : null;
  const activeGradient = isEditable && colors
    ? { 0.0: colors.low, 0.5: colors.mid, 1.0: colors.high }
    : currentPreset.gradient;
  const activeCss = isEditable && colors
    ? `linear-gradient(to right, ${colors.low}, ${colors.mid}, ${colors.high})`
    : currentPreset.css;

  const isModified = isEditable && colors && (
    colors.low !== currentPreset.gradient[0.0] ||
    colors.mid !== currentPreset.gradient[0.5] ||
    colors.high !== currentPreset.gradient[1.0]
  );

  const handlePresetClick = (preset: typeof gradientPresets[0]) => {
    setSelectedPresetId(preset.id);
  };

  const handleColorChange = (stop: 'low' | 'mid' | 'high', value: string) => {
    setEditableColors(prev => ({
      ...prev,
      [selectedPresetId]: { ...prev[selectedPresetId], [stop]: value },
    }));
  };

  const handleReset = () => {
    setEditableColors(prev => ({
      ...prev,
      [selectedPresetId]: {
        low:  currentPreset.gradient[0.0],
        mid:  currentPreset.gradient[0.5],
        high: currentPreset.gradient[1.0],
      },
    }));
  };

  const handleSort = (col: typeof sortCol) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  };

  const sortedPonds = [...ponds].sort((a, b) => {
    if (!sortCol) return 0;
    const av: any = (a as any)[sortCol] ?? '';
    const bv: any = (b as any)[sortCol] ?? '';
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div style={{ padding: "28px 28px 48px", background: pageBg, minHeight: "100vh" }}>

      {/* History Modal */}
      {historyTarget && (
        <LocationHistoryModal 
          locationID={historyTarget.id} 
          locationName={historyTarget.name} 
          onClose={() => setHistoryTarget(null)} 
        />
      )}

      {/* Map */}
      <div style={{
        background: card, borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 26,
        border: `1px solid ${cardBorder}`,
        isolation: "isolate",
      }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
          <button
            onClick={() => setShowHeatmap(h => !h)}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "8px 16px", borderRadius: 10, cursor: "pointer",
              border: `1.5px solid ${showHeatmap ? "#ef4444" : (dark ? "#4b5563" : "#e5e7eb")}`,
              background: showHeatmap ? "#b91c1c" : (dark ? "#374151" : "#fff"),
              color: showHeatmap ? "#fff" : (dark ? "#9ca3af" : "#6b7280"),
              fontSize: 13, fontWeight: 600, transition: "all 0.15s",
            }}
          >
            <Droplets size={15} />
            Heatmap
          </button>
        </div>
        <style>{`.leaflet-tile-pane { filter: brightness(1.1) saturate(0.85) contrast(0.88); }`}</style>
        <MapContainer center={mapCenter} zoom={15}
          style={{ width: "100%", height: "500px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {showHeatmap && <HeatmapLayer gradient={activeGradient} dark={dark} points={heatPoints} />}
          <FitBoundsToMarkers positions={ponds.filter(p => p.pos !== null).map(p => p.pos!)} />
          <ResetViewButton positions={ponds.filter(p => p.pos !== null).map(p => p.pos!)} />
          <Polygon
            positions={arboretumBoundary}
            pathOptions={{
              color: "#16a34a",
              weight: 1,
              dashArray: "6 4",
              fillColor: "#22c55e",
              fillOpacity: 0.15,
            }}
          />
          {ponds.filter(p => p.pos !== null).map((pond, idx) => (
            <Marker key={idx} position={pond.pos!} icon={waterIcon}>
              <Popup minWidth={180} maxWidth={220}>
                <div style={{ fontSize: 11, lineHeight: 1.5 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    {pond.name}
                  </div>
                  {[
                    { label: "pH",    value: pond.ph,         unit: "",     warn: pond.ph !== null && (pond.ph < 6.5 || pond.ph > 8.5) },
                    { label: "O₂",    value: pond.oxygen,     unit: " mg/L",warn: pond.oxygen !== null && pond.oxygen < 5 },
                    { label: "Temp",  value: pond.temp,       unit: "°C",   warn: pond.temp !== null && pond.temp > 25 },
                    { label: "Turb",  value: pond.turbidity,  unit: " NTU", warn: pond.turbidity !== null && pond.turbidity > 25 },
                    { label: "Level", value: pond.waterLevel, unit: " cm",  warn: pond.waterLevel !== null && (pond.waterLevel < 50 || pond.waterLevel > 90) },
                  ].map(({ label, value, unit, warn }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 2 }}>
                      <span style={{ color: "#6b7280" }}>{label}</span>
                      <span style={{ fontWeight: 600, color: warn ? "#ea580c" : "#111" }}>
                        {value !== null ? `${value}${unit}` : '—'}
                      </span>
                    </div>
                  ))}
                  
                  {/* View History Button in Map Popup */}
                  <button 
                    onClick={() => setHistoryTarget({ id: pond.id, name: pond.name })}
                    style={{
                      width: "100%", marginTop: 12, padding: "8px", borderRadius: 8,
                      border: "none", background: "#2563eb", color: "#fff",
                      fontSize: 11, fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 6
                    }}
                  >
                    <History size={13} /> View History
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {showHeatmap && <div style={{
          marginTop: 16, background: dark ? "#374151" : "#fff", borderRadius: 12,
          padding: "18px 22px", boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: `1px solid ${cardBorder}`,
        }}>
          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 5 }}>
              {gradientPresets.map(preset => (
                <button key={preset.id} onClick={() => handlePresetClick(preset)} title={preset.label} style={{
                  display: "flex", alignItems: "center",
                  padding: "6px 14px", borderRadius: 20, cursor: "pointer",
                  border: `1.5px solid ${selectedPresetId === preset.id ? "#2563eb" : "#e5e7eb"}`,
                  background: selectedPresetId === preset.id ? "#eff6ff" : "#fff",
                  boxShadow: selectedPresetId === preset.id ? "0 1px 4px rgba(37,99,235,0.12)" : "none",
                  transition: "all 0.15s",
                }}>
                  <div style={{ width: 32, height: 9, borderRadius: 4, background: preset.css }} />
                </button>
              ))}
            </div>
            {isModified && (
              <button onClick={handleReset} style={{
                padding: "4px 10px", borderRadius: 6, cursor: "pointer",
                border: "1px solid #e5e7eb", background: "#fff",
                color: "#9ca3af", fontSize: 11, fontWeight: 500,
              }}>
                Reset
              </button>
            )}
          </div>

          <div style={{ position: "relative", margin: "0 11px 10px" }}>
            <div style={{ height: 14, borderRadius: 7, background: activeCss, boxShadow: "0 1px 6px rgba(0,0,0,0.1)" }} />
            {isEditable && colors && ([
              { key: "low"  as const, pos: "0%",   offset: 0 },
              { key: "mid"  as const, pos: "50%",  offset: -11 },
              { key: "high" as const, pos: "100%", offset: -22 },
            ]).map(({ key, pos, offset }) => (
              <label key={key} title="Click to change color" style={{
                position: "absolute", top: "50%", left: pos,
                marginLeft: offset, transform: "translateY(-50%)",
                width: 22, height: 22, borderRadius: "50%",
                background: colors![key],
                border: "3px solid #fff",
                boxShadow: "0 0 0 1.5px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.15)",
                cursor: "pointer", overflow: "hidden", zIndex: 1,
              }}>
                <input type="color" value={colors![key]} onChange={e => handleColorChange(key, e.target.value)}
                  style={{ position: "absolute", top: -6, left: -6, width: "calc(100% + 12px)", height: "calc(100% + 12px)", opacity: 0, cursor: "pointer", border: "none", padding: 0 }} />
              </label>
            ))}
          </div>

          <div style={{ position: "relative", height: 34, margin: "8px 11px 0" }}>
            <div style={{ position: "absolute", left: "0%", transform: "translateX(0)", textAlign: "left" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Optimal</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>pH 6.5–8.5</div>
            </div>
            <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Moderate</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>Slight deviation</div>
            </div>
            <div style={{ position: "absolute", left: "100%", transform: "translateX(-100%)", textAlign: "right" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Critical</div>
              <div style={{ fontSize: 11, color: "#9ca3af" }}>pH &lt;5.5 or &gt;9.0</div>
            </div>
          </div>
        </div>}
      </div>

      {/* Alert Banners — one per triggered threshold */}
      {allAlerts.map((alert, i) => {
        const isRed = alert.colorCode === '#ef4444' || alert.colorCode === '#FF0000';
        const bg    = dark ? (isRed ? "#450a0a" : "#431407") : (isRed ? "#fef2f2" : "#fff7ed");
        const border= dark ? (isRed ? "#7f1d1d" : "#9a3412") : (isRed ? "#fecaca" : "#fed7aa");
        const color = dark ? (isRed ? "#f87171" : "#fb923c") : (isRed ? "#b91c1c" : "#c2410c");
        return (
          <div key={i} style={{
            background: bg, border: `1px solid ${border}`,
            borderRadius: 12, padding: "14px 18px", marginBottom: 10,
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <AlertTriangle size={18} color={color} style={{ flexShrink: 0 }} />
            <span style={{ color, fontSize: 14, fontWeight: 500 }}>{alert.message}</span>
          </div>
        );
      })}
      {allAlerts.length === 0 && ponds.length > 0 && (
        <div style={{
          background: dark ? "#052e16" : "#f0fdf4", border: `1px solid ${dark ? "#14532d" : "#86efac"}`,
          borderRadius: 12, padding: "14px 18px", marginBottom: 20,
          display: "flex", alignItems: "center", gap: 12,
        }}>
          <AlertTriangle size={18} color={dark ? "#4ade80" : "#15803d"} style={{ flexShrink: 0 }} />
          <span style={{ color: dark ? "#4ade80" : "#15803d", fontSize: 14, fontWeight: 500 }}>All sensors within normal range.</span>
        </div>
      )}

      {/* Summary Cards */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        <MetricCard
          dark={dark}
          label="Avg pH"
          value={stats?.avgPh != null ? stats.avgPh.toFixed(1) : '—'}
          sub={stats?.avgPh != null
            ? (stats.avgPh >= 6.5 && stats.avgPh <= 8.5 ? 'Normal (6.5 – 8.5)' : 'Out of normal range')
            : 'No data'}
          warn={stats?.avgPh != null && (stats.avgPh < 6.5 || stats.avgPh > 8.5)}
          icon={<Activity size={22} color="#3b82f6" />}
        />
        <MetricCard
          dark={dark}
          label="Avg Dissolved Oxygen"
          value={stats?.avgO2 != null ? `${stats.avgO2.toFixed(1)} mg/L` : '—'}
          sub={stats?.avgO2 != null
            ? (stats.avgO2 >= 5 ? 'Acceptable (≥ 5 mg/L)' : 'Too low — below 5 mg/L')
            : 'No data'}
          warn={stats?.avgO2 != null && stats.avgO2 < 5}
          icon={<Droplets size={22} color="#22c55e" />}
        />
        <MetricCard
          dark={dark}
          label="Avg Temperature"
          value={stats?.avgTemp != null ? `${stats.avgTemp.toFixed(1)}°C` : '—'}
          sub={stats?.avgTemp != null
            ? (stats.avgTemp <= 25 ? 'Optimal (≤ 25°C)' : 'Too warm — above 25°C')
            : 'No data'}
          warn={stats?.avgTemp != null && stats.avgTemp > 25}
          icon={<Thermometer size={22} color="#f97316" />}
        />
        <MetricCard
          dark={dark}
          label="Avg Humidity"
          value={stats?.avgHumidity != null ? `${stats.avgHumidity.toFixed(1)}%` : '—'}
          sub={stats?.avgHumidity != null
            ? (stats.avgHumidity >= 30 && stats.avgHumidity <= 80 ? 'Normal (30 – 80%)' : 'Out of normal range')
            : 'No data'}
          warn={stats?.avgHumidity != null && (stats.avgHumidity < 30 || stats.avgHumidity > 80)}
          icon={<Activity size={22} color="#ec4899" />}
        />
        <MetricCard
          dark={dark}
          label="Avg Turbidity"
          value={stats?.avgTurbidity != null ? `${stats.avgTurbidity.toFixed(1)} NTU` : '—'}
          sub={stats?.avgTurbidity != null
            ? (stats.avgTurbidity <= 25 ? 'Acceptable (≤ 25 NTU)' : 'Too high — above 25 NTU')
            : 'No data'}
          warn={stats?.avgTurbidity != null && stats.avgTurbidity > 25}
          icon={<Eye size={22} color="#a855f7" />}
        />
        <MetricCard
          dark={dark}
          label="Avg Water Level"
          value={stats?.avgWaterLevel != null ? `${stats.avgWaterLevel.toFixed(1)} cm` : '—'}
          sub={stats?.avgWaterLevel != null
            ? (stats.avgWaterLevel >= 50 && stats.avgWaterLevel <= 90 ? 'Normal (50 – 90 cm)' : stats.avgWaterLevel < 50 ? 'Too low — below 50 cm' : 'Too high — above 90 cm')
            : 'No data'}
          warn={stats?.avgWaterLevel != null && (stats.avgWaterLevel < 50 || stats.avgWaterLevel > 90)}
          icon={<Waves size={22} color="#0ea5e9" />}
        />
      </div>

      {/* 7-Day Trend Chart */}
      <div style={{
        background: card, borderRadius: 16,
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        padding: "20px 24px", marginBottom: 24, border: `1px solid ${cardBorder}`,
      }}>
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 16, color: textPrimary }}>
          Water Quality Trend — Last 7 Days (Averages)
        </div>
        <TrendChart dark={dark} />
      </div>

      {/* Pond List */}
      <div style={{ background: card, borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.04)", overflow: "hidden", marginTop: 24, border: `1px solid ${cardBorder}` }}>
        <div style={{ padding: "16px 22px", borderBottom: `1px solid ${cardBorder}`, fontWeight: 600, color: textPrimary, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>All Monitored Locations</span>
          <span style={{ fontSize: 12, color: textSecondary, fontWeight: 400 }}>Click location to see details</span>
        </div>
        {loading ? (
          <div style={{ padding: "24px", textAlign: "center", color: textSecondary, fontSize: 13 }}>
            Loading water quality data…
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: dark ? "#374151" : "#f9fafb" }}>
                {([["Location","name"],["pH","ph"],["Oxygen","oxygen"],["Temperature","temp"],["Humidity","humidity"],["Turbidity","turbidity"],["Water Level","waterLevel"]] as [string, typeof sortCol][]).map(([label, col]) => (
                  <th key={label} onClick={() => handleSort(col)} style={{
                    padding: "10px 16px", textAlign: "left", fontWeight: 600, fontSize: 12,
                    color: sortCol === col ? (dark ? "#f9fafb" : "#374151") : "#6b7280", cursor: "pointer", userSelect: "none", whiteSpace: "nowrap"
                  }}>
                    {label}
                    <span style={{ marginLeft: 4, opacity: sortCol === col ? 1 : 0.3 }}>
                      {sortCol === col ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedPonds.map((pond, i) => {
                const phOk = pond.ph !== null && pond.ph >= 6.5 && pond.ph <= 8.5;
                const o2Ok = pond.oxygen !== null && pond.oxygen >= 5;
                const overallOk = (pond.ph === null || phOk) && (pond.oxygen === null || o2Ok);
                const hasBothBad = !phOk && !o2Ok && pond.ph !== null && pond.oxygen !== null;
                const borderColor = overallOk ? "#22c55e" : hasBothBad ? "#ef4444" : "#f97316";
                const rowBg = i % 2 === 0 ? card : (dark ? "#253347" : "#fafafa");

                return (
                  <tr
                    key={`${pond.name}-${i}`}
                    style={{ background: rowBg, transition: "background 0.12s", cursor: "pointer" }}
                    onClick={() => setHistoryTarget({ id: pond.id, name: pond.name })}
                    onMouseEnter={e => (e.currentTarget.style.background = dark ? "#2d3f52" : "#f0f7ff")}
                    onMouseLeave={e => (e.currentTarget.style.background = rowBg)}
                  >
                    <td style={{ padding: 0 }}>
                      <div style={{ display: "flex", alignItems: "stretch" }}>
                        <div style={{ width: 4, background: borderColor, borderRadius: "2px 0 0 2px", flexShrink: 0 }} />
                        <div style={{ padding: "11px 16px" }}>
                          <div style={{ fontWeight: 600, color: textPrimary }}>{pond.name}</div>
                          {pond.section && (
                            <div style={{ fontSize: 12, color: textSecondary, marginTop: 2 }}>Section {pond.section}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "11px 16px" }}>
                      {pond.ph !== null ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: phOk ? "#f0fdf4" : "#fef2f2", color: phOk ? "#16a34a" : "#ef4444" }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: phOk ? "#22c55e" : "#ef4444", display: "inline-block" }} />
                          {pond.ph}
                        </span>
                      ) : <span style={{ color: textSecondary }}>—</span>}
                    </td>
                    <td style={{ padding: "11px 16px" }}>
                      {pond.oxygen !== null ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: o2Ok ? "#f0fdf4" : "#fef2f2", color: o2Ok ? "#16a34a" : "#ef4444" }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: o2Ok ? "#22c55e" : "#ef4444", display: "inline-block" }} />
                          {pond.oxygen} mg/L
                        </span>
                      ) : <span style={{ color: textSecondary }}>—</span>}
                    </td>
                    <td style={{ padding: "11px 16px", color: textSecondary }}>{pond.temp !== null ? `${pond.temp.toFixed(1)}°C` : '—'}</td>
                    <td style={{ padding: "11px 16px", color: textSecondary }}>{pond.humidity !== null ? `${pond.humidity.toFixed(1)}%` : '—'}</td>
                    <td style={{ padding: "11px 16px", color: textSecondary }}>{pond.turbidity !== null ? `${pond.turbidity.toFixed(1)} NTU` : '—'}</td>
                    <td style={{ padding: "11px 16px" }}>
                      {pond.waterLevel !== null ? (() => {
                        const wlOk = pond.waterLevel >= 50 && pond.waterLevel <= 90;
                        return (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                            background: wlOk ? "#f0f9ff" : "#fef2f2", color: wlOk ? "#0369a1" : "#ef4444" }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: wlOk ? "#0ea5e9" : "#ef4444", display: "inline-block" }} />
                            {pond.waterLevel.toFixed(1)} cm
                          </span>
                        );
                      })() : <span style={{ color: textSecondary }}>—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Water;
