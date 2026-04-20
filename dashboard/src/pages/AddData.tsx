import React, { useState } from "react";

interface FormData {
  date: string;
  time: string;
  location: string;
  ph: string;
  dissolvedOxygen: string;
  temperature: string;
  turbidity: string;
  notes: string;
}

const initialForm: FormData = {
  date: "",
  time: "",
  location: "Central Lagoon",
  ph: "",
  dissolvedOxygen: "",
  temperature: "",
  turbidity: "",
  notes: "",
};

const AddData: React.FC = () => {
  const [form, setForm] = useState<FormData>(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
  };

  const handleSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleClear = () => {
    setForm(initialForm);
    setSubmitted(false);
  };

  return (
    <div style={{ padding: "28px 28px 60px", background: "#f5f6fa", minHeight: "100vh" }}>

      {/* Page Header */}
      <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 4, color: "#111" }}>Log Water Data</h2>
      <p style={{ color: "#6b7280", marginBottom: 28, fontSize: 14 }}>
        Manually enter water quality measurements for the monitoring system
      </p>

      {/* Success Banner */}
      {submitted && (
        <div style={{
          background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10,
          padding: "12px 18px", marginBottom: 20, color: "#15803d",
          display: "flex", alignItems: "center", gap: 10, fontWeight: 500
        }}>
          ✅ Data logged successfully!
        </div>
      )}

      {/* Main Form Card */}
      <div style={{
        background: "#fff", borderRadius: 16,
        boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
        padding: "28px 32px", marginBottom: 24
      }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Water Quality Measurement</div>
        <div style={{ color: "#9ca3af", fontSize: 13, marginBottom: 24 }}>
          Enter the collected data from your field measurements
        </div>

        {/* Date & Time */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
          <div>
            <label style={labelStyle}>Date</label>
            <div style={{ position: "relative" }}>
              <input
                name="date" type="date" value={form.date} onChange={handleChange}
                style={inputStyle}
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Time</label>
            <input
              name="time" type="time" value={form.time} onChange={handleChange}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Location */}
        <div style={{ marginBottom: 22 }}>
          <label style={labelStyle}>Location</label>
          <input
            name="location" type="text" value={form.location} onChange={handleChange}
            placeholder="Central Lagoon"
            style={inputStyle}
          />
        </div>

        {/* Divider + Parameters header */}
        <div style={{ borderTop: "1px solid #f0f0f0", paddingTop: 20, marginBottom: 18 }}>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Water Quality Parameters</div>
          <div style={{ color: "#9ca3af", fontSize: 13 }}>Enter the collected data from your field measurements</div>
        </div>

        {/* 2-column parameter grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 22 }}>

          {/* pH Level */}
          <div>
            <label style={labelStyle}>pH Level</label>
            <input
              name="ph" type="number" step="0.1" min="0" max="14"
              value={form.ph} onChange={handleChange}
              placeholder="e.g., 7.2"
              style={inputStyle}
            />
            <div style={hintStyle}>Range: 0-14</div>
          </div>

          {/* Dissolved Oxygen */}
          <div>
            <label style={labelStyle}>Dissolved Oxygen (mg/L)</label>
            <input
              name="dissolvedOxygen" type="number" step="0.1" min="0"
              value={form.dissolvedOxygen} onChange={handleChange}
              placeholder="e.g., 8.5"
              style={inputStyle}
            />
            <div style={hintStyle}>Typical: 5-10 mg/L</div>
          </div>

          {/* Temperature */}
          <div>
            <label style={labelStyle}>Temperature (°C)</label>
            <input
              name="temperature" type="number" step="0.1"
              value={form.temperature} onChange={handleChange}
              placeholder="e.g., 22.5"
              style={inputStyle}
            />
            <div style={hintStyle}>In degrees Celsius</div>
          </div>

          {/* Turbidity */}
          <div>
            <label style={labelStyle}>Turbidity (NTU)</label>
            <input
              name="turbidity" type="number" step="0.1" min="0"
              value={form.turbidity} onChange={handleChange}
              placeholder="e.g., 12.0"
              style={inputStyle}
            />
            <div style={hintStyle}>Nephelometric Turbidity Units</div>
          </div>
        </div>

        {/* Notes */}
        <div style={{ marginBottom: 28 }}>
          <label style={labelStyle}>Additional Notes (Optional)</label>
          <textarea
            name="notes" value={form.notes} onChange={handleChange}
            placeholder="Enter any observations, weather conditions, or notable events..."
            rows={4}
            style={{
              ...inputStyle,
              resize: "vertical",
              minHeight: 90,
              fontFamily: "inherit",
            }}
          />
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={handleSubmit}
            style={{
              flex: 1, background: "#111928", color: "#fff",
              border: "none", borderRadius: 10, padding: "13px",
              fontSize: 15, fontWeight: 700, cursor: "pointer",
              transition: "opacity 0.15s"
            }}
            onMouseOver={e => (e.currentTarget.style.opacity = "0.88")}
            onMouseOut={e => (e.currentTarget.style.opacity = "1")}
          >
            Log Data
          </button>
          <button
            onClick={handleClear}
            style={{
              background: "#fff", color: "#374151",
              border: "1.5px solid #e5e7eb", borderRadius: 10, padding: "13px 24px",
              fontSize: 15, fontWeight: 600, cursor: "pointer",
              transition: "background 0.15s"
            }}
            onMouseOver={e => (e.currentTarget.style.background = "#f9fafb")}
            onMouseOut={e => (e.currentTarget.style.background = "#fff")}
          >
            Clear Form
          </button>
        </div>
      </div>

      {/* Reference Values Card */}
      <div style={{
        background: "#f0f4ff", borderRadius: 14,
        padding: "20px 28px",
        border: "1px solid #dbeafe"
      }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16, color: "#1e3a8a" }}>
          Reference Values
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 32px", fontSize: 14 }}>
          <div><span style={{ fontWeight: 700, color: "#111" }}>pH:</span> <span style={{ color: "#374151" }}>6.5–8.5 (optimal)</span></div>
          <div><span style={{ fontWeight: 700, color: "#111" }}>Temperature:</span> <span style={{ color: "#374151" }}>15–25°C (ideal)</span></div>
          <div>
            <span style={{ fontWeight: 700, color: "#111" }}>Dissolved O</span>
            <sub style={{ fontWeight: 700, color: "#111" }}>2</sub>
            <span style={{ color: "#374151" }}>: &gt;5 mg/L (healthy)</span>
          </div>
          <div><span style={{ fontWeight: 700, color: "#111" }}>Turbidity:</span> <span style={{ color: "#374151" }}>&lt;25 NTU (acceptable)</span></div>
        </div>
      </div>

    </div>
  );
};

// ---- Shared styles ----
const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#374151",
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  background: "#f9fafb",
  fontSize: 14,
  color: "#111",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const hintStyle: React.CSSProperties = {
  fontSize: 12,
  color: "#9ca3af",
  marginTop: 4,
};

export default AddData;