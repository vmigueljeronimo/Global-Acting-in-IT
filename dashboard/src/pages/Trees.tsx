import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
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

function ResetViewButton() {
  const map = useMap();
  return (
    <div style={{ position: "absolute", bottom: 20, right: 10, zIndex: 1000 }}>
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
  const summary = getSummary(trees);

  return (
    <div style={{ padding: "28px 28px 48px", background: "#f5f6fa", minHeight: "100vh" }}>

      {/* Map */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 24,
      }}>
        <MapContainer center={mapCenter} zoom={15}
          style={{ width: "100%", height: "500px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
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
