import React, { useState } from "react";
import { CheckCircle, HelpCircle, Droplets, TreePine } from "lucide-react";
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
  species: string;
  height: string;
  diameter: string;
  health: string;
  lat: string;
  lng: string;
  notes: string;
}

const initialWater: WaterForm = {
  date: "", time: "", location: "Central Lagoon",
  ph: "", dissolvedOxygen: "", temperature: "", turbidity: "", notes: "",
};

const initialTree: TreeForm = {
  date: "", location: "", species: "", height: "", diameter: "", health: "Good", lat: "", lng: "", notes: "",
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

  const handleWaterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setWaterForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
  };

  const handleTreeChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTreeForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
  };

  const handleSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleClear = () => {
    if (tab === "water") setWaterForm(initialWater);
    else setTreeForm(initialTree);
    setSubmitted(false);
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
            onClick={() => { setTab(key); setSubmitted(false); }}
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
          <CheckCircle size={16} color="#15803d" /> Data logged successfully!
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
                <label style={dark ? darkLabelStyle : labelStyle}>Date</label>
                <input name="date" type="date" value={waterForm.date} onChange={handleWaterChange} style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Time</label>
                <input name="time" type="time" value={waterForm.time} onChange={handleWaterChange} style={dark ? darkInputStyle : inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={dark ? darkLabelStyle : labelStyle}>Location</label>
              <input name="location" type="text" value={waterForm.location} onChange={handleWaterChange} placeholder="Central Lagoon" style={dark ? darkInputStyle : inputStyle} />
            </div>

            <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: 20, marginBottom: 18 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: textPrimary }}>Water Quality Parameters</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 22 }}>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>pH Level <Tooltip text="Healthy range: 6.5–8.5" /></label>
                <input name="ph" type="number" step="0.1" min="0" max="14" value={waterForm.ph} onChange={handleWaterChange} placeholder="e.g., 7.2" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Dissolved Oxygen (mg/L) <Tooltip text="Healthy: >5 mg/L" /></label>
                <input name="dissolvedOxygen" type="number" step="0.1" min="0" value={waterForm.dissolvedOxygen} onChange={handleWaterChange} placeholder="e.g., 8.5" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Temperature (°C) <Tooltip text="Ideal: 15–25°C" /></label>
                <input name="temperature" type="number" step="0.1" value={waterForm.temperature} onChange={handleWaterChange} placeholder="e.g., 22.5" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Turbidity (NTU) <Tooltip text="Acceptable: <25 NTU" /></label>
                <input name="turbidity" type="number" step="0.1" min="0" value={waterForm.turbidity} onChange={handleWaterChange} placeholder="e.g., 12.0" style={dark ? darkInputStyle : inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={dark ? darkLabelStyle : labelStyle}>Additional Notes (Optional)</label>
              <textarea name="notes" value={waterForm.notes} onChange={handleWaterChange} placeholder="Enter any observations, weather conditions, or notable events..." rows={4} style={{ ...(dark ? darkInputStyle : inputStyle), resize: "vertical", minHeight: 90, fontFamily: "inherit" }} />
            </div>
          </>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Date</label>
                <input name="date" type="date" value={treeForm.date} onChange={handleTreeChange} style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Location</label>
                <input name="location" type="text" value={treeForm.location} onChange={handleTreeChange} placeholder="e.g., Forest Block A" style={dark ? darkInputStyle : inputStyle} />
              </div>
            </div>

            <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: 20, marginBottom: 18 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: textPrimary }}>Tree Measurements</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 22 }}>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Species</label>
                <input name="species" type="text" value={treeForm.species} onChange={handleTreeChange} placeholder="e.g., Oak, Pine, Beech" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Health Status</label>
                <select name="health" value={treeForm.health} onChange={handleTreeChange} style={dark ? darkInputStyle : inputStyle}>
                  <option>Good</option>
                  <option>Fair</option>
                  <option>Poor</option>
                  <option>Dead</option>
                </select>
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Height (m) <Tooltip text="Measured from base to crown" /></label>
                <input name="height" type="number" step="0.1" min="0" value={treeForm.height} onChange={handleTreeChange} placeholder="e.g., 12.5" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Trunk Diameter (cm) <Tooltip text="Measured at 1.3m height (DBH)" /></label>
                <input name="diameter" type="number" step="0.1" min="0" value={treeForm.diameter} onChange={handleTreeChange} placeholder="e.g., 45.0" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Latitude <Tooltip text="Decimal degrees, e.g. 43.7296" /></label>
                <input name="lat" type="number" step="0.000001" value={treeForm.lat} onChange={handleTreeChange} placeholder="e.g., 43.7296" style={dark ? darkInputStyle : inputStyle} />
              </div>
              <div>
                <label style={dark ? darkLabelStyle : labelStyle}>Longitude <Tooltip text="Decimal degrees, e.g. -79.6092" /></label>
                <input name="lng" type="number" step="0.000001" value={treeForm.lng} onChange={handleTreeChange} placeholder="e.g., -79.6092" style={dark ? darkInputStyle : inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={dark ? darkLabelStyle : labelStyle}>Additional Notes (Optional)</label>
              <textarea name="notes" value={treeForm.notes} onChange={handleTreeChange} placeholder="Enter any observations, damage, or notable conditions..." rows={4} style={{ ...(dark ? darkInputStyle : inputStyle), resize: "vertical", minHeight: 90, fontFamily: "inherit" }} />
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleSubmit}
            style={{
              flex: 1, background: tab === "tree" ? "#16a34a" : "#2563eb", color: "#fff",
              border: "none", borderRadius: 10, padding: "13px",
              fontSize: 15, fontWeight: 700, cursor: "pointer",
              transition: "opacity 0.15s"
            }}
            onMouseOver={e => (e.currentTarget.style.opacity = "0.88")}
            onMouseOut={e => (e.currentTarget.style.opacity = "1")}
          >
            Log {tab === "water" ? "Water" : "Tree"} Data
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

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px", border: "1px solid #e5e7eb",
  borderRadius: 8, background: "#f9fafb", fontSize: 14, color: "#111",
  outline: "none", boxSizing: "border-box", fontFamily: "inherit",
};

const darkLabelStyle: React.CSSProperties = {
  ...labelStyle, color: "#d1d5db",
};

const darkInputStyle: React.CSSProperties = {
  ...inputStyle, background: "#374151", border: "1px solid #4b5563", color: "#f9fafb",
};

export default AddData;
