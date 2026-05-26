import React, { useState, useEffect } from "react";
import { CheckCircle, HelpCircle, Droplets, TreePine, AlertCircle, Fish, Upload } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const Tooltip = ({ text }: { text: string }) => {
  const [visible, setVisible] = useState(false);
  return (
    <span
      style={{ position: "relative", display: "inline-flex", alignItems: "center", marginLeft: 5, cursor: "pointer" }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <HelpCircle size={13} color="#9ca3af" />
      {visible && (
        <span style={{
          position: "absolute", bottom: "calc(100% + 6px)", left: "50%",
          transform: "translateX(-50%)",
          background: "#1f2937", color: "#fff", fontSize: 12,
          padding: "5px 10px", borderRadius: 6, whiteSpace: "nowrap",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)", zIndex: 100,
        }}>
          {text}
        </span>
      )}
    </span>
  );
};

interface WaterForm {
  date: string;
  time: string;
  location: string;
  ph: string;
  dissolvedOxygen: string;
  airTemperature: string;
  waterTemperature: string;
  turbidity: string;
  humidity: string;
  notes: string;
}

interface TreeForm {
  date: string;
  location: string;
  commonName: string;
  scientificName: string;
  habitat: string;
  lat: string;
  lng: string;
  notes: string;
}

interface FishForm {
  commonName: string;
  scientificName: string;
  habitat: string;
  description: string;
  imageFileName: string;
}

const initialWater: WaterForm = {
  date: "", time: "", location: "",
  ph: "", dissolvedOxygen: "", airTemperature: "", waterTemperature: "", turbidity: "", humidity: "", notes: "",
};

const initialTree: TreeForm = {
  date: "", location: "", commonName: "", scientificName: "",
  habitat: "Forest", lat: "", lng: "", notes: "",
};

const initialFish: FishForm = {
  commonName: "", scientificName: "", habitat: "Lake", description: "", imageFileName: "",
};

const AddData: React.FC = () => {
  const { dark } = useTheme();
  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#e5e7eb";
  const pageBg = dark ? "#111827" : "#f5f6fa";
  const textPrimary = dark ? "#f9fafb" : "#374151";
  const inputBg = dark ? "#374151" : "#f9fafb";
  const [tab, setTab] = useState<"water" | "tree" | "fish">("water");
  const [waterForm, setWaterForm] = useState<WaterForm>(initialWater);
  const [treeForm, setTreeForm] = useState<TreeForm>(initialTree);
  const [fishForm, setFishForm] = useState<FishForm>(initialFish);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [elements, setElements] = useState<{ elementID: number; elementName: string }[]>([]);

  useEffect(() => {
    fetch('/api/arboretum/elements')
      .then(res => res.ok ? res.json() : [])
      .then(data => setElements(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const handleWaterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setWaterForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
    setSubmitError('');
  };

  const handleTreeChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTreeForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
    setSubmitError('');
  };

  const handleFishChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFishForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
    setSubmitError('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setSubmitError('');
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/pictures", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Image upload failed");
      const data = await res.json();
      setFishForm(prev => ({ ...prev, imageFileName: data.fileName }));
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      if (tab === 'water') {
        if (!waterForm.location) {
          setSubmitError('Please select a location.');
          return;
        }
        if (!waterForm.ph && !waterForm.airTemperature && !waterForm.waterTemperature && !waterForm.dissolvedOxygen && !waterForm.turbidity) {
          setSubmitError('Enter at least one water quality measurement.');
          return;
        }
        const timestamp = waterForm.date
          ? new Date(`${waterForm.date}T${waterForm.time || '00:00'}:00Z`).toISOString()
          : new Date().toISOString();

        const selectedElement = elements.find(el => el.elementName === waterForm.location);

        const res = await fetch('/api/monitoring/indicators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            elementID:             selectedElement?.elementID,
            phValue:               parseFloat(waterForm.ph)               || 0,
            airTemperatureValue:   parseFloat(waterForm.airTemperature)   || 0,
            waterTemperatureValue: parseFloat(waterForm.waterTemperature) || 0,
            airQualityValue:       parseFloat(waterForm.dissolvedOxygen)  || 0,
            humidityValue:         parseFloat(waterForm.humidity)         || 0,
            turbidityValue:        parseFloat(waterForm.turbidity)        || 0,
            moistureValue:    0,
            lightValue:       0,
            kpiCategory:      waterForm.location || 'Water Quality Log',
            timestamp,
          }),
        });
        if (!res.ok) {
          const body = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status}${body ? ` — ${body}` : ''}`);
        }

        setSubmitted(true);
        setWaterForm(initialWater);
      } else if (tab === 'tree') {
        if (!treeForm.commonName.trim()) {
          setSubmitError('Common Name is required.');
          return;
        }

        const speciesRes = await fetch('/api/arboretum/trees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            commonName:     treeForm.commonName.trim(),
            scientificName: treeForm.scientificName.trim(),
            description:    treeForm.notes.trim(),
            habitatType:    treeForm.habitat,
            typeID:         1,
          }),
        });
        if (!speciesRes.ok) {
          const body = await speciesRes.text().catch(() => '');
          throw new Error(`Species POST failed: HTTP ${speciesRes.status}${body ? ` — ${body}` : ''}`);
        }

        if (treeForm.lat && treeForm.lng) {
          const elementRes = await fetch('/api/arboretum/elements', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              elementName:  treeForm.location.trim() || treeForm.commonName.trim(),
              latitude:     parseFloat(treeForm.lat),
              longitude:    parseFloat(treeForm.lng),
              qrCodeToken:  '',
            }),
          });
          if (!elementRes.ok) {
            const body = await elementRes.text().catch(() => '');
            throw new Error(`Element POST failed: HTTP ${elementRes.status}${body ? ` — ${body}` : ''}`);
          }
        }

        setSubmitted(true);
        setTreeForm(initialTree);
      } else {
        // Fish POST
        if (!fishForm.commonName.trim()) {
          setSubmitError('Common Name is required.');
          return;
        }

        const fishRes = await fetch('/api/arboretum/fish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            commonName:     fishForm.commonName.trim(),
            scientificName: fishForm.scientificName.trim(),
            description:    fishForm.description.trim(),
            habitatType:    fishForm.habitat,
            imageFileName:  fishForm.imageFileName,
            typeID:         2, // Assuming 2 for fish
          }),
        });
        if (!fishRes.ok) {
          const body = await fishRes.text().catch(() => '');
          throw new Error(`Fish POST failed: HTTP ${fishRes.status}${body ? ` — ${body}` : ''}`);
        }

        setSubmitted(true);
        setFishForm(initialFish);
      }
    } catch (err) {
      console.error('Submit error:', err);
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit data.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    if (tab === "water") setWaterForm(initialWater);
    else if (tab === "tree") setTreeForm(initialTree);
    else setFishForm(initialFish);
    setSubmitted(false);
    setSubmitError('');
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 14px", border: `1px solid ${cardBorder}`,
    borderRadius: 8, background: inputBg, fontSize: 14, color: textPrimary,
    outline: "none", boxSizing: "border-box", fontFamily: "inherit",
  };

  const labelStyle: React.CSSProperties = {
    display: "block", fontSize: 13, fontWeight: 600, color: dark ? "#d1d5db" : "#374151", marginBottom: 6,
  };

  return (
    <div style={{ padding: "28px 28px 60px", background: pageBg, minHeight: "100vh" }}>

      {/* Tabs */}
      <div style={{
        display: "flex", gap: 4, background: card,
        borderRadius: 12, padding: 4, marginBottom: 24,
        boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
        width: "fit-content",
      }}>
        {([
          { key: "water", label: "Water Data", icon: <Droplets size={15} /> },
          { key: "tree",  label: "Tree Data",  icon: <TreePine size={15} /> },
          { key: "fish",  label: "Fish Data",  icon: <Fish     size={15} /> },
        ] as const).map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setSubmitted(false); setSubmitError(''); }}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "9px 20px", borderRadius: 9, border: "none",
              fontSize: 14, fontWeight: 600, cursor: "pointer",
              background: tab === key
                ? (key === "tree" ? "#16a34a" : key === "fish" ? "#ea580c" : "#2563eb")
                : "transparent",
              color: tab === key ? "#fff" : "#6b7280",
              transition: "all 0.15s",
            }}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Success Banner */}
      {submitted && (
        <div style={{
          background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10,
          padding: "12px 18px", marginBottom: 20, color: "#15803d",
          display: "flex", alignItems: "center", gap: 10, fontWeight: 500
        }}>
          <CheckCircle size={16} color="#15803d" /> Data submitted successfully!
        </div>
      )}

      {/* Error Banner */}
      {submitError && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10,
          padding: "12px 18px", marginBottom: 20, color: "#b91c1c",
          display: "flex", alignItems: "center", gap: 10, fontWeight: 500
        }}>
          <AlertCircle size={16} color="#b91c1c" /> {submitError}
        </div>
      )}

      {/* Form Card */}
      <div style={{
        background: card, borderRadius: 16,
        boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
        padding: "28px 32px", marginBottom: 24,
        border: `1px solid ${cardBorder}`
      }}>

        {tab === "water" ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
              <div>
                <label style={labelStyle}>Date</label>
                <input name="date" type="date" value={waterForm.date} onChange={handleWaterChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Time</label>
                <input name="time" type="time" value={waterForm.time} onChange={handleWaterChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={labelStyle}>Location</label>
              <select name="location" value={waterForm.location} onChange={handleWaterChange} style={inputStyle}>
                <option value="">Select a monitored location…</option>
                {elements.map(el => (
                  <option key={el.elementID} value={el.elementName}>{el.elementName}</option>
                ))}
              </select>
            </div>

            <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: 20, marginBottom: 18 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: textPrimary }}>Water Quality Parameters</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 22 }}>
              <div>
                <label style={labelStyle}>pH Level <Tooltip text="Healthy range: 6.5–8.5" /></label>
                <input name="ph" type="number" step="0.1" min="0" max="14" value={waterForm.ph} onChange={handleWaterChange} placeholder="e.g., 7.2" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Dissolved Oxygen (mg/L) <Tooltip text="Healthy: >5 mg/L" /></label>
                <input name="dissolvedOxygen" type="number" step="0.1" min="0" value={waterForm.dissolvedOxygen} onChange={handleWaterChange} placeholder="e.g., 8.5" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Air Temp (°C)</label>
                <input name="airTemperature" type="number" step="0.1" value={waterForm.airTemperature} onChange={handleWaterChange} placeholder="e.g., 25.0" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Water Temp (°C)</label>
                <input name="waterTemperature" type="number" step="0.1" value={waterForm.waterTemperature} onChange={handleWaterChange} placeholder="e.g., 22.5" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Turbidity (NTU) <Tooltip text="Acceptable: <25 NTU" /></label>
                <input name="turbidity" type="number" step="0.1" min="0" value={waterForm.turbidity} onChange={handleWaterChange} placeholder="e.g., 12.0" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Humidity (%)</label>
                <input name="humidity" type="number" step="0.1" min="0" max="100" value={waterForm.humidity} onChange={handleWaterChange} placeholder="e.g., 65.0" style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>Additional Notes (Optional)</label>
              <textarea name="notes" value={waterForm.notes} onChange={handleWaterChange} placeholder="Enter any observations, weather conditions, or notable events..." rows={4} style={{ ...inputStyle, resize: "vertical", minHeight: 90 }} />
            </div>
          </>
        ) : tab === "tree" ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
              <div>
                <label style={labelStyle}>Date</label>
                <input name="date" type="date" value={treeForm.date} onChange={handleTreeChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Map Location Name <Tooltip text="Name shown on the Trees map pin" /></label>
                <input name="location" type="text" value={treeForm.location} onChange={handleTreeChange} placeholder="e.g., Oak Grove North" style={inputStyle} />
              </div>
            </div>

            <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: 20, marginBottom: 18 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: textPrimary }}>Species Info</div>
              <div style={{ fontSize: 12, color: dark ? "#6b7280" : "#9ca3af", marginTop: 4 }}>Saved to the tree species catalogue — appears in the Trees page table</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 22 }}>
              <div>
                <label style={labelStyle}>Common Name *</label>
                <input name="commonName" type="text" value={treeForm.commonName} onChange={handleTreeChange} placeholder="e.g., Oak" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Scientific Name</label>
                <input name="scientificName" type="text" value={treeForm.scientificName} onChange={handleTreeChange} placeholder="e.g., Quercus robur" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Habitat Type</label>
                <select name="habitat" value={treeForm.habitat} onChange={handleTreeChange} style={inputStyle}>
                  <option value="Forest">Forest</option>
                  <option value="Riparian">Riparian</option>
                  <option value="Garden">Garden</option>
                </select>
              </div>
            </div>

            <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: 20, marginBottom: 18 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: textPrimary }}>Map Coordinates</div>
              <div style={{ fontSize: 12, color: dark ? "#6b7280" : "#9ca3af", marginTop: 4 }}>Optional — adds a pin on the Trees map</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 22 }}>
              <div>
                <label style={labelStyle}>Latitude <Tooltip text="Decimal degrees, e.g. 43.7296" /></label>
                <input name="lat" type="number" step="0.000001" value={treeForm.lat} onChange={handleTreeChange} placeholder="e.g., 43.7296" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Longitude <Tooltip text="Decimal degrees, e.g. -79.6092" /></label>
                <input name="lng" type="number" step="0.000001" value={treeForm.lng} onChange={handleTreeChange} placeholder="e.g., -79.6092" style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>Description (Optional)</label>
              <textarea name="notes" value={treeForm.notes} onChange={handleTreeChange} placeholder="e.g., Large deciduous tree with spreading canopy…" rows={3} style={{ ...inputStyle, resize: "vertical", minHeight: 80 }} />
            </div>
          </>
        ) : (
          /* Fish Form */
          <>
            <div style={{ display: "flex", gap: 32, marginBottom: 22 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
                  <div>
                    <label style={labelStyle}>Common Name *</label>
                    <input name="commonName" type="text" value={fishForm.commonName} onChange={handleFishChange} placeholder="e.g., Largemouth Bass" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Scientific Name</label>
                    <input name="scientificName" type="text" value={fishForm.scientificName} onChange={handleFishChange} placeholder="e.g., Micropterus salmoides" style={inputStyle} />
                  </div>
                </div>
                <div style={{ marginBottom: 18 }}>
                  <label style={labelStyle}>Habitat Type</label>
                  <select name="habitat" value={fishForm.habitat} onChange={handleFishChange} style={inputStyle}>
                    <option value="Lake">Lake</option>
                    <option value="Pond">Pond</option>
                    <option value="Riparian">Riparian</option>
                  </select>
                </div>
              </div>

              <div style={{ width: 200 }}>
                <label style={labelStyle}>Species Photo</label>
                <div
                  onClick={() => document.getElementById("fish-upload")?.click()}
                  style={{
                    width: "100%", height: 160, borderRadius: 12, border: `2px dashed ${cardBorder}`,
                    background: inputBg, display: "flex", flexDirection: "column", alignItems: "center",
                    justifyContent: "center", cursor: "pointer", overflow: "hidden", position: "relative"
                  }}
                >
                  {fishForm.imageFileName ? (
                    <img src={`/api/pictures/${fishForm.imageFileName}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <>
                      <Upload size={28} color={dark ? "#9ca3af" : "#6b7280"} style={{ marginBottom: 8 }} />
                      <span style={{ fontSize: 12, color: dark ? "#9ca3af" : "#6b7280" }}>{uploading ? "Uploading…" : "Click to upload"}</span>
                    </>
                  )}
                  {uploading && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                       <div style={{ width: 24, height: 24, border: "3px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                    </div>
                  )}
                </div>
                <input id="fish-upload" type="file" hidden accept="image/*" onChange={handleFileChange} />
                <style>{` @keyframes spin { to { transform: rotate(360deg); } } `}</style>
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>Description / Conservation Info</label>
              <textarea name="description" value={fishForm.description} onChange={handleFishChange} placeholder="e.g., Key predatory fish in the Humber River system…" rows={4} style={{ ...inputStyle, resize: "vertical", minHeight: 100 }} />
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleSubmit}
            disabled={submitting || uploading}
            style={{
              flex: 1,
              background: tab === "tree" ? "#16a34a" : tab === "fish" ? "#ea580c" : "#2563eb",
              color: "#fff",
              border: "none", borderRadius: 10, padding: "13px",
              fontSize: 15, fontWeight: 700, cursor: (submitting || uploading) ? "not-allowed" : "pointer",
              opacity: (submitting || uploading) ? 0.7 : 1, transition: "opacity 0.15s"
            }}
          >
            {submitting ? 'Submitting…' : `Log ${tab === "water" ? "Water" : tab === "tree" ? "Tree" : "Fish"} Data`}
          </button>
          <button
            onClick={handleClear}
            style={{
              background: card, color: textPrimary,
              border: `1.5px solid ${cardBorder}`, borderRadius: 10, padding: "13px 24px",
              fontSize: 15, fontWeight: 600, cursor: "pointer",
              transition: "background 0.15s"
            }}
            onMouseOver={e => (e.currentTarget.style.background = dark ? "#374151" : "#f9fafb")}
            onMouseOut={e => (e.currentTarget.style.background = card)}
          >
            Clear Form
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddData;
