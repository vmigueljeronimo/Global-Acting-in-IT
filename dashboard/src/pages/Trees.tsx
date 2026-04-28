import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import { useTheme } from '../context/ThemeContext';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { TreePine, Leaf } from 'lucide-react';

interface TreeSpeciesItem {
  id: number;
  name: string;
  scientific: string;
  habitat: string;
  description: string;
}

interface MapPin {
  id: number;
  name: string;
  pos: [number, number];
}

const treeMarkerIcon = L.divIcon({
  className: '',
  html: `<div style="width:32px;height:32px;background:#dcfce7;border-radius:50%;border:2px solid #16a34a;box-shadow:0 2px 8px rgba(22,163,74,0.3);display:flex;align-items:center;justify-content:center;font-size:16px;">🌳</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -20],
});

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

function FitBoundsToMarkers({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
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
    if (positions.length === 0) { map.setView(mapCenter, 15); return; }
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

const habitatColor: Record<string, string> = {
  Forest:   "#16a34a",
  Riparian: "#0ea5e9",
  Garden:   "#f97316",
};
const habitatBg: Record<string, string> = {
  Forest:   "#f0fdf4",
  Riparian: "#e0f2fe",
  Garden:   "#fff7ed",
};

const Trees: React.FC = () => {
  const { dark } = useTheme();
  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#f0f0f0";
  const pageBg = dark ? "#111827" : "#f5f6fa";
  const textPrimary = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";

  const [species, setSpecies] = useState<TreeSpeciesItem[]>([]);
  const [mapPins, setMapPins] = useState<MapPin[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<keyof TreeSpeciesItem | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    Promise.all([
      fetch('/api/arboretum/trees')
        .then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`)),
      fetch('/api/arboretum/elements')
        .then(r => r.ok ? r.json() : []),
    ])
      .then(([treesData, elementsData]) => {
        if (Array.isArray(treesData)) {
          setSpecies(treesData.map(t => ({
            id: t.speciesID,
            name: t.commonName,
            scientific: t.scientificName,
            habitat: t.habitatType || 'Unknown',
            description: t.description,
          })));
        }
        if (Array.isArray(elementsData)) {
          setMapPins(
            elementsData
              .filter((el: any) => !el.elementName?.toLowerCase().includes('pond'))
              .map((el: any) => ({
                id: el.elementID,
                name: el.elementName,
                pos: [Number(el.latitude), Number(el.longitude)] as [number, number],
              }))
          );
        }
      })
      .catch(err => console.error('Failed to fetch tree data from backend:', err))
      .finally(() => setLoading(false));
  }, []);

  const habitatCounts = species.reduce<Record<string, number>>((acc, s) => {
    acc[s.habitat] = (acc[s.habitat] ?? 0) + 1;
    return acc;
  }, {});

  const handleSort = (col: keyof TreeSpeciesItem) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  };

  const filteredSpecies = species
    .filter(s => {
      const q = search.toLowerCase();
      return !q ||
        s.name.toLowerCase().includes(q) ||
        s.scientific.toLowerCase().includes(q) ||
        s.habitat.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (!sortCol) return 0;
      if (a[sortCol] < b[sortCol]) return sortDir === 'asc' ? -1 : 1;
      if (a[sortCol] > b[sortCol]) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  return (
    <div style={{ padding: "28px 28px 48px", background: pageBg, minHeight: "100vh" }}>

      {/* Map */}
      <div style={{
        background: card, borderRadius: 16,
        boxShadow: "0 4px 24px rgba(0,0,0,0.04)",
        padding: 18, marginBottom: 24,
        border: `1px solid ${cardBorder}`,
        isolation: "isolate",
      }}>
        <style>{`.leaflet-tile-pane { filter: brightness(1.1) saturate(0.85) contrast(0.88); }`}</style>
        <MapContainer center={mapCenter} zoom={15}
          style={{ width: "100%", height: "500px", borderRadius: "14px" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBoundsToMarkers positions={mapPins.map(p => p.pos)} />
          <ResetViewButton positions={mapPins.map(p => p.pos)} />
          <Polygon
            positions={arboretumBoundary}
            pathOptions={{
              color: "#16a34a", weight: 1, dashArray: "6 4",
              fillColor: "#22c55e", fillOpacity: 0.15,
            }}
          />
          {mapPins.map(pin => (
            <Marker key={pin.id} position={pin.pos} icon={treeMarkerIcon}>
              <Popup>
                <div style={{ fontSize: 13, minWidth: 130 }}>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{pin.name}</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        <div style={{
          background: dark ? "#1e3a5f" : "#eff6ff", borderRadius: 14, flex: "1 1 0", minWidth: 120,
          padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
          border: `1.5px solid #3b82f655`,
        }}>
          <TreePine size={22} color="#3b82f6" />
          <div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#3b82f6", lineHeight: 1 }}>{species.length}</div>
            <div style={{ fontSize: 13, color: textSecondary, marginTop: 3 }}>Total Species</div>
          </div>
        </div>
        {Object.entries(habitatCounts).map(([habitat, count]) => {
          const color = habitatColor[habitat] ?? "#6b7280";
          return (
            <div key={habitat} style={{
              background: dark ? "#1f2937" : (habitatBg[habitat] ?? "#f9fafb"),
              borderRadius: 14, flex: "1 1 0", minWidth: 120,
              padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
              border: `1.5px solid ${color}55`,
            }}>
              <Leaf size={22} color={color} />
              <div>
                <div style={{ fontSize: 26, fontWeight: 700, color, lineHeight: 1 }}>{count}</div>
                <div style={{ fontSize: 13, color: textSecondary, marginTop: 3 }}>{habitat}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Species Table */}
      <div style={{
        background: card, borderRadius: 14,
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)", overflow: "hidden",
        border: `1px solid ${cardBorder}`,
      }}>
        <div style={{ padding: "16px 22px", borderBottom: `1px solid ${cardBorder}`, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 600, color: textPrimary, marginRight: "auto" }}>Tree Species</span>
          <input
            type="text"
            placeholder="Search…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              border: `1px solid ${dark ? "#4b5563" : "#e5e7eb"}`, borderRadius: 8, padding: "5px 11px",
              fontSize: 13, outline: "none", width: 220, color: textPrimary,
              background: dark ? "#374151" : "#f9fafb"
            }}
          />
        </div>
        {loading ? (
          <div style={{ padding: "24px", textAlign: "center", color: textSecondary, fontSize: 13 }}>
            Loading tree data…
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: dark ? "#374151" : "#f9fafb" }}>
                {([
                  ["Species",         "name"],
                  ["Scientific Name", "scientific"],
                  ["Habitat",         "habitat"],
                  ["Description",     "description"],
                ] as [string, keyof TreeSpeciesItem][]).map(([label, col]) => (
                  <th key={col} onClick={() => handleSort(col)} style={{
                    padding: "10px 16px", textAlign: "left", fontWeight: 600,
                    color: sortCol === col ? (dark ? "#f9fafb" : "#374151") : "#6b7280",
                    fontSize: 12, cursor: "pointer", userSelect: "none", whiteSpace: "nowrap"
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
              {filteredSpecies.map((s, i) => {
                const color = habitatColor[s.habitat] ?? "#6b7280";
                const rowBg = i % 2 === 0 ? card : (dark ? "#253347" : "#fafafa");
                return (
                  <tr
                    key={s.id}
                    style={{ background: rowBg, transition: "background 0.12s" }}
                    onMouseEnter={e => (e.currentTarget.style.background = dark ? "#2d3f52" : "#f0f7ff")}
                    onMouseLeave={e => (e.currentTarget.style.background = rowBg)}
                  >
                    <td style={{ padding: 0 }}>
                      <div style={{ display: "flex", alignItems: "stretch" }}>
                        <div style={{ width: 4, background: color, borderRadius: "2px 0 0 2px", flexShrink: 0 }} />
                        <div style={{ padding: "11px 16px" }}>
                          <div style={{ fontWeight: 600, color: textPrimary }}>{s.name}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "11px 16px", color: textSecondary, fontStyle: "italic", fontSize: 13 }}>
                      {s.scientific}
                    </td>
                    <td style={{ padding: "11px 16px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: dark ? "#1f2937" : (habitatBg[s.habitat] ?? "#f9fafb"),
                        color,
                        border: `1px solid ${color}44`,
                      }}>
                        {s.habitat}
                      </span>
                    </td>
                    <td style={{ padding: "11px 16px", color: textSecondary, fontSize: 13 }}>
                      {s.description}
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

export default Trees;
