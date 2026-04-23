import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import { useTheme } from '../context/ThemeContext';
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
  { id: 1,  name: "Oak A",      species: "Quercus robur",       status: "healthy",   pos: [43.7318, -79.6210], height: 18, age: 45, lastCheck: "2025-04-10" },
  { id: 2,  name: "Maple B",    species: "Acer saccharum",      status: "attention", pos: [43.7315, -79.6185], height: 14, age: 30, lastCheck: "2025-04-11" },
  { id: 3,  name: "Birch C",    species: "Betula pendula",      status: "healthy",   pos: [43.7305, -79.6165], height: 11, age: 20, lastCheck: "2025-04-12" },
  { id: 4,  name: "Elm D",      species: "Ulmus minor",         status: "critical",  pos: [43.7290, -79.6145], height: 16, age: 60, lastCheck: "2025-04-09" },
  { id: 5,  name: "Pine E",     species: "Pinus sylvestris",    status: "healthy",   pos: [43.7278, -79.6175], height: 22, age: 55, lastCheck: "2025-04-13" },
  { id: 6,  name: "Beech F",    species: "Fagus sylvatica",     status: "attention", pos: [43.7265, -79.6155], height: 17, age: 38, lastCheck: "2025-04-10" },
  { id: 7,  name: "Willow G",   species: "Salix babylonica",    status: "healthy",   pos: [43.7255, -79.6125], height: 12, age: 25, lastCheck: "2025-04-12" },
  { id: 8,  name: "Cedar H",    species: "Thuja occidentalis",  status: "healthy",   pos: [43.7270, -79.6110], height: 9,  age: 18, lastCheck: "2025-04-11" },
  { id: 9,  name: "Spruce I",   species: "Picea abies",         status: "attention", pos: [43.7285, -79.6105], height: 20, age: 42, lastCheck: "2025-04-10" },
  { id: 10, name: "Linden J",   species: "Tilia cordata",       status: "healthy",   pos: [43.7300, -79.6120], height: 15, age: 33, lastCheck: "2025-04-13" },
  { id: 11, name: "Ash K",      species: "Fraxinus excelsior",  status: "critical",  pos: [43.7308, -79.6195], height: 19, age: 50, lastCheck: "2025-04-09" },
  { id: 12, name: "Hornbeam L", species: "Carpinus betulus",    status: "healthy",   pos: [43.7245, -79.6140], height: 10, age: 22, lastCheck: "2025-04-13" },
];

const mapCenter: [number, number] = [43.7273, -79.6128];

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

const shapeIcon: Record<string, (c: string) => string> = {
  healthy:   (c) => `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="13" cy="13" r="12" fill="${c}" stroke="#fff" stroke-width="1.5"/><polyline points="7,13 11,17 19,9" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  attention: (c) => `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="13,1 24,7 24,19 13,25 2,19 2,7" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><line x1="13" y1="9" x2="13" y2="15" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="13" cy="18" r="1.5" fill="#fff"/></svg>`,
  critical:  (c) => `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="13,2 25,24 1,24" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><line x1="10" y1="14" x2="16" y2="21" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><line x1="16" y1="14" x2="10" y2="21" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`,
};

const makeIcon = (status: string, color: string) => L.divIcon({
  className: "",
  html: `<div style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35))">${shapeIcon[status](color)}</div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -15],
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

function ResetViewButton() {
  const map = useMap();
  return (
    <div style={{ position: "absolute", bottom: 20, right: 10, zIndex: 400 }}>
      <button
        onClick={() => map.setView(mapCenter, 15)}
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
  const { dark } = useTheme();
  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#f0f0f0";
  const pageBg = dark ? "#111827" : "#f5f6fa";
  const textPrimary = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'healthy' | 'attention' | 'critical'>('all');
  const [statusOpen, setStatusOpen] = useState(false);
  const [sortCol, setSortCol] = useState<keyof Tree | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const statusOrder = { healthy: 0, attention: 1, critical: 2 };

  const handleSort = (col: keyof Tree) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  };

  const filteredTrees = trees
    .filter(tree => {
      const matchesStatus = statusFilter === 'all' || tree.status === statusFilter;
      const q = search.toLowerCase();
      const matchesSearch = !q ||
        tree.name.toLowerCase().includes(q) ||
        tree.species.toLowerCase().includes(q) ||
        tree.status.toLowerCase().includes(q) ||
        tree.lastCheck.includes(q) ||
        String(tree.height).includes(q) ||
        String(tree.age).includes(q);
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      if (!sortCol) return 0;
      let av: string | number = sortCol === 'status' ? statusOrder[a.status] : a[sortCol] as string | number;
      let bv: string | number = sortCol === 'status' ? statusOrder[b.status] : b[sortCol] as string | number;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const [visibleStatuses, setVisibleStatuses] = useState<Set<string>>(new Set(['healthy', 'attention', 'critical']));

  const toggleStatus = (s: string) => {
    setVisibleStatuses(prev => {
      const next = new Set(prev);
      next.has(s) ? next.delete(s) : next.add(s);
      return next;
    });
  };

  const summary = getSummary(trees);

  return (
    <div style={{ padding: "28px 28px 48px", background: pageBg, minHeight: "100vh" }}>

      {/* Map */}
      <div style={{
        background: card, borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 24,
        border: `1px solid ${cardBorder}`,
      }}>
        {/* Map header with toggles */}
        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
          {(["healthy", "attention", "critical"] as const).map(s => (
            <button key={s} onClick={() => toggleStatus(s)} style={{
              display: "flex", alignItems: "center", gap: 7, fontSize: 13,
              padding: "6px 13px", borderRadius: 10, cursor: "pointer",
              border: `1px solid ${visibleStatuses.has(s) ? statusColor[s] + "55" : (dark ? "#374151" : "#e5e7eb")}`,
              background: visibleStatuses.has(s)
                ? (dark ? ({ healthy: "#0a1f12", attention: "#1c0f04", critical: "#180404" }[s]) : statusBg[s])
                : (dark ? "#1f2937" : "#fff"),
              color: visibleStatuses.has(s) ? (dark ? ({ healthy: "#4ade80", attention: "#fb923c", critical: "#f87171" }[s]) : statusText[s]) : (dark ? "#6b7280" : "#6b7280"),
              fontWeight: 600, transition: "all 0.15s",
            }}>
              <span style={{ transform: "scale(0.82)", transformOrigin: "center", display: "inline-flex", opacity: visibleStatuses.has(s) ? 1 : 0.4 }} dangerouslySetInnerHTML={{ __html: `<div style="filter:drop-shadow(0 1px 2px rgba(0,0,0,0.25))">${shapeIcon[s](statusColor[s])}</div>` }} />
              <span style={{ textTransform: "capitalize" }}>{s}</span>
              <span style={{ fontSize: 11, opacity: 0.6 }}>({summary[s as keyof typeof summary]})</span>
            </button>
          ))}
        </div>
        <style>{`.leaflet-tile-pane { filter: brightness(1.1) saturate(0.85) contrast(0.88); }`}</style>
        <MapContainer center={mapCenter} zoom={15}
          style={{ width: "100%", height: "500px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Wikimedia'
            url="https://maps.wikimedia.org/osm-intl/{z}/{x}/{y}{r}.png"
          />
          <ResetViewButton />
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
          {trees.filter(t => visibleStatuses.has(t.status)).map(tree => (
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

      </div>

      {/* Summary Stats */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { label: "Total Trees",      value: summary.total,     color: "#3b82f6", bg: "#eff6ff", darkBg: "#1e3a5f", icon: <TreePine size={22} color="#3b82f6" /> },
          { label: "Healthy",          value: summary.healthy,   color: "#22c55e", bg: "#f0fdf4", darkBg: "#14532d", icon: <CheckCircle size={22} color="#22c55e" /> },
          { label: "Needs Attention",  value: summary.attention, color: "#f97316", bg: "#fff7ed", darkBg: "#431407", icon: <AlertTriangle size={22} color="#f97316" /> },
          { label: "Critical",         value: summary.critical,  color: "#ef4444", bg: "#fef2f2", darkBg: "#450a0a", icon: <AlertCircle size={22} color="#ef4444" /> },
        ].map(stat => (
          <div key={stat.label} style={{
            background: dark ? stat.darkBg : stat.bg, borderRadius: 14, flex: "1 1 0", minWidth: 120,
            padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
            border: `1.5px solid ${stat.color}${dark ? "99" : "55"}`
          }}>
            {stat.icon}
            <div>
              <div style={{ fontSize: 26, fontWeight: 700, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: 13, color: textSecondary, marginTop: 3 }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tree List Table */}
      <div style={{
        background: card, borderRadius: 14,
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)", overflow: "hidden",
        border: `1px solid ${cardBorder}`,
      }}>
        <div style={{ padding: "16px 22px", borderBottom: `1px solid ${cardBorder}`, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 600, color: textPrimary, marginRight: "auto" }}>All Trees</span>
          <input
            type="text"
            placeholder="Search…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              border: `1px solid ${dark ? "#4b5563" : "#e5e7eb"}`, borderRadius: 8, padding: "5px 11px",
              fontSize: 13, outline: "none", width: 200, color: textPrimary,
              background: dark ? "#374151" : "#f9fafb"
            }}
          />
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setStatusOpen(o => !o)}
              style={{
                border: `1px solid ${dark ? "#4b5563" : "#e5e7eb"}`, borderRadius: 8, padding: "5px 11px",
                fontSize: 13, background: dark ? "#374151" : "#f9fafb", cursor: "pointer", display: "flex",
                alignItems: "center", gap: 6, color: textPrimary, outline: "none"
              }}
            >
              {statusFilter !== 'all' && (
                <span style={{
                  width: 8, height: 8, borderRadius: "50%", display: "inline-block",
                  background: statusColor[statusFilter]
                }} />
              )}
              {statusFilter === 'all' ? 'Status' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
              <span style={{ fontSize: 10, opacity: 0.5 }}>▼</span>
            </button>
            {statusOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 4px)", right: 0, zIndex: 100,
                background: dark ? "#1f2937" : "#fff", border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`, borderRadius: 10,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)", overflow: "hidden", minWidth: 140
              }}>
                {([['all', 'All', ''], ['healthy', 'Healthy', statusColor.healthy], ['attention', 'Attention', statusColor.attention], ['critical', 'Critical', statusColor.critical]] as [typeof statusFilter, string, string][]).map(([val, label, color]) => (
                  <div
                    key={val}
                    onClick={() => { setStatusFilter(val); setStatusOpen(false); }}
                    style={{
                      padding: "9px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                      fontSize: 13, background: statusFilter === val ? (dark ? "#374151" : "#f9fafb") : (dark ? "#1f2937" : "#fff"),
                      fontWeight: statusFilter === val ? 600 : 400, color: textPrimary
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = dark ? "#374151" : "#f3f4f6")}
                    onMouseLeave={e => (e.currentTarget.style.background = statusFilter === val ? (dark ? "#374151" : "#f9fafb") : (dark ? "#1f2937" : "#fff"))}
                  >
                    {color && <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />}
                    {label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: dark ? "#374151" : "#f9fafb" }}>
              {([["Tree","name"],["Height","height"],["Age","age"],["Status","status"],["Last Check","lastCheck"]] as [string, keyof Tree][]).map(([label, col]) => (
                <th key={col} onClick={() => handleSort(col)} style={{
                  padding: "10px 16px", textAlign: "left", fontWeight: 600,
                  color: sortCol === col ? (dark ? "#f9fafb" : "#374151") : "#6b7280", fontSize: 12,
                  cursor: "pointer", userSelect: "none", whiteSpace: "nowrap"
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
            {filteredTrees.map((tree, i) => (
              <tr
                key={tree.id}
                style={{ background: i % 2 === 0 ? card : (dark ? "#253347" : "#fafafa"), transition: "background 0.12s" }}
                onMouseEnter={e => (e.currentTarget.style.background = dark ? "#2d3f52" : "#f0f7ff")}
                onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? card : (dark ? "#253347" : "#fafafa"))}
              >
                {/* Colored status bar + name + species */}
                <td style={{ padding: 0 }}>
                  <div style={{ display: "flex", alignItems: "stretch" }}>
                    <div style={{ width: 4, background: statusColor[tree.status], borderRadius: "2px 0 0 2px", flexShrink: 0 }} />
                    <div style={{ padding: "11px 16px" }}>
                      <div style={{ fontWeight: 600, color: textPrimary }}>{tree.name}</div>
                      <div style={{ fontSize: 12, color: textSecondary, fontStyle: "italic", marginTop: 2 }}>{tree.species}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "11px 16px", color: textSecondary }}>{tree.height} m</td>
                <td style={{ padding: "11px 16px", color: textSecondary }}>{tree.age} y</td>
                <td style={{ padding: "11px 16px" }}>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    padding: "3px 10px", borderRadius: 20, fontSize: 12,
                    background: statusBg[tree.status], color: statusText[tree.status], fontWeight: 600,
                    textTransform: "capitalize",
                  }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor[tree.status], display: "inline-block" }} />
                    {tree.status}
                  </span>
                </td>
                <td style={{ padding: "11px 16px", color: textSecondary }}>{tree.lastCheck}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Trees;
