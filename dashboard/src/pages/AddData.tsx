import React, { useState, useEffect } from "react";
import { CheckCircle, HelpCircle, Droplets, TreePine, AlertCircle } from "lucide-react";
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
  temperature: string;
  turbidity: string;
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

const initialWater: WaterForm = {
  date: "", time: "", location: "",
  ph: "", dissolvedOxygen: "", temperature: "", turbidity: "", notes: "",
};

const initialTree: TreeForm = {
  date: "", location: "", commonName: "", scientificName: "",
  habitat: "Forest", lat: "", lng: "", notes: "",
};

const AddData: React.FC = () => {
  const { dark } = useTheme();
  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#e5e7eb";
  const pageBg = dark ? "#111827" : "#f5f6fa";
  const textPrimary = dark ? "#f9fafb" : "#374151";
  const inputBg = dark ? "#374151" : "#f9fafb";
  const [tab, setTab] = useState<"water" | "tree">("water");
  const [waterForm, setWaterForm] = useState<WaterForm>(initialWater);
  const [treeForm, setTreeForm] = useState<TreeForm>(initialTree);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
        if (!waterForm.ph && !waterForm.temperature && !waterForm.dissolvedOxygen && !waterForm.turbidity) {
          setSubmitError('Enter at least one water quality measurement.');
          return;
        }
        const timestamp = waterForm.date
          ? new Date(`${waterForm.date}T${waterForm.time || '00:00'}:00Z`).toISOString()
          : new Date().toISOString();

        // POST a single AnalyticsIndicator with all measured values
        const res = await fetch('/api/monitoring/indicators', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phValue:          parseFloat(waterForm.ph)              || 0,
            temperatureValue: parseFloat(waterForm.temperature)     || 0,
            airQualityValue:  parseFloat(waterForm.dissolvedOxygen) || 0,
            humidityValue:    parseFloat(waterForm.turbidity)       || 0,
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
      } else {
        if (!treeForm.commonName.trim()) {
          setSubmitError('Common Name is required.');
          return;
        }

        // POST new species to /api/arboretum/trees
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

        // POST new element to /api/arboretum/elements — only if lat/lng provided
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
    else setTreeForm(initialTree);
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
          { key: "tree", label: "Tree Data", icon: <TreePine size={15} /> },
        ] as const).map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => { setTab(key); setSubmitted(false); setSubmitError(''); }}
            style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "9px 20px", borderRadius: 9, border: "none",
              fontSize: 14, fontWeight: 600, cursor: "pointer",
              background: tab === key ? (key === "tree" ? "#16a34a" : "#2563eb") : "transparent",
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
                <label style={labelStyle}>Temperature (°C) <Tooltip text="Ideal: 15–25°C" /></label>
                <input name="temperature" type="number" step="0.1" value={waterForm.temperature} onChange={handleWaterChange} placeholder="e.g., 22.5" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Turbidity (NTU) <Tooltip text="Acceptable: <25 NTU" /></label>
                <input name="turbidity" type="number" step="0.1" min="0" value={waterForm.turbidity} onChange={handleWaterChange} placeholder="e.g., 12.0" style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>Additional Notes (Optional)</label>
              <textarea name="notes" value={waterForm.notes} onChange={handleWaterChange} placeholder="Enter any observations, weather conditions, or notable events..." rows={4} style={{ ...inputStyle, resize: "vertical", minHeight: 90 }} />
            </div>
          </>
        ) : (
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
        )}

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              flex: 1, background: tab === "tree" ? "#16a34a" : "#2563eb", color: "#fff",
              border: "none", borderRadius: 10, padding: "13px",
              fontSize: 15, fontWeight: 700, cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1, transition: "opacity 0.15s"
            }}
          >
            {submitting ? 'Submitting…' : `Log ${tab === "water" ? "Water" : "Tree"} Data`}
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
