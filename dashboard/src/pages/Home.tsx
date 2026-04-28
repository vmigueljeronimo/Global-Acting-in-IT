import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Droplets, TreePine, PlusCircle, FileDown } from "lucide-react";
import { generateReport } from "../utils/generateReport";
import { useTheme } from "../context/ThemeContext";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine,
} from "recharts";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning,";
  if (hour < 18) return "Good Afternoon,";
  return "Good Evening,";
};

const getUserName = () => { try { return JSON.parse(localStorage.getItem("user") || "{}").name || ""; } catch { return ""; } };

const Home = () => {
  const navigate = useNavigate();
  const { dark } = useTheme();
  const [userName, setUserName] = useState(getUserName);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      await generateReport();
    } catch (err) {
      console.error('Report generation failed:', err);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    const handler = () => setUserName(getUserName());
    window.addEventListener("userUpdated", handler);
    return () => window.removeEventListener("userUpdated", handler);
  }, []);

  const [treeHealth, setTreeHealth] = useState([
    { name: "Healthy",   value: 7, color: "#22c55e" },
    { name: "Attention", value: 3, color: "#f97316" },
    { name: "Critical",  value: 2, color: "#ef4444" },
  ]);

  const [pondPH, setPondPH] = useState([
    { pond: "Humber Pond", ph: 7.2 },
    { pond: "Garden A",    ph: 8.7 },
    { pond: "Garden B",    ph: 6.1 },
    { pond: "Garden C",    ph: 7.0 },
  ]);

  const [pondOxygen, setPondOxygen] = useState([
    { pond: "Humber Pond", o2: 6.8 },
    { pond: "Garden A",    o2: 4.1 },
    { pond: "Garden B",    o2: 3.2 },
    { pond: "Garden C",    o2: 7.5 },
  ]);

  useEffect(() => {
    // Tree species count for the donut chart
    fetch('/api/arboretum/trees')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const forest   = data.filter((t: any) => t.habitatType === 'Forest').length;
          const riparian = data.filter((t: any) => t.habitatType === 'Riparian').length;
          const other    = data.length - forest - riparian;
          setTreeHealth([
            { name: "Forest",   value: forest,   color: "#22c55e" },
            { name: "Riparian", value: riparian, color: "#0ea5e9" },
            { name: "Garden",   value: other,    color: "#f97316" },
          ]);
        }
      })
      .catch(() => {});

    // Water quality charts from sensors + readings
    fetch('/api/monitoring/sensors')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(async (sensors: any[]) => {
        const phSensors = sensors.filter(s => s.sensorType === 'pH');
        const o2Sensors = sensors.filter(s => s.sensorType === 'DissolvedOxygen');

        const phData = await Promise.all(phSensors.map(async (s: any) => {
          const r = await fetch(`/api/monitoring/sensors/${s.sensorID}/readings`).then(res => res.ok ? res.json() : []);
          return { pond: s.landscapeElement?.elementName ?? `Sensor ${s.sensorID}`, ph: r[0]?.value ?? 0 };
        }));

        const o2Data = await Promise.all(o2Sensors.map(async (s: any) => {
          const r = await fetch(`/api/monitoring/sensors/${s.sensorID}/readings`).then(res => res.ok ? res.json() : []);
          return { pond: s.landscapeElement?.elementName ?? `Sensor ${s.sensorID}`, o2: r[0]?.value ?? 0 };
        }));

        if (phData.length > 0) setPondPH(phData);
        if (o2Data.length > 0) setPondOxygen(o2Data);
      })
      .catch(() => {});
  }, []);

  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#f0f0f0";
  const textPrimary = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";
  const gridColor = dark ? "#374151" : "#f0f0f0";
  const axisColor = dark ? "#6b7280" : "#9ca3af";

  const cards = [
    {
      label: "Water Quality",
      desc: "Monitor pond sensors and water parameters",
      to: "/water",
      icon: <Droplets size={22} color="#2563eb" />,
      bg: "#eff6ff", border: "#93c5fd",
      darkBg: "#131f2e", darkBorder: "#2a4a6a",
    },
    {
      label: "Tree Health",
      desc: "View tree status and health indicators",
      to: "/trees",
      icon: <TreePine size={22} color="#16a34a" />,
      bg: "#f0fdf4", border: "#86efac",
      darkBg: "#121f16", darkBorder: "#2a4a30",
    },
    {
      label: "Log Data",
      desc: "Submit new field measurements",
      to: "/add-data",
      icon: <PlusCircle size={22} color="#d96b52" />,
      bg: "#fffaf9", border: "#fac8bc",
      darkBg: "#2a1010", darkBorder: "#7f1d1d",
    },
  ];

  const phBarColor = (ph: number) => ph < 6.5 || ph > 8.5 ? "#ef4444" : ph < 7 || ph > 8 ? "#f97316" : "#22c55e";
  const o2BarColor = (o2: number) => o2 < 4 ? "#ef4444" : o2 < 6 ? "#f97316" : "#3b82f6";

  return (
    <div style={{ padding: "48px 40px", maxWidth: 900 }}>

      {/* Hero */}
      <div style={{
        background: dark ? "#1f2937" : "#ffffff",
        borderRadius: 18,
        padding: "40px 44px",
        marginBottom: 36,
        border: `1px solid ${dark ? "#374151" : "#f0f0f0"}`,
        position: "relative",
        overflow: "hidden",
        boxShadow: dark ? "0 8px 28px rgba(0,0,0,0.4)" : "0 2px 8px rgba(0,0,0,0.06)",
      }}>
        <div style={{ position: "absolute", top: -50, right: -50, width: 220, height: 220, borderRadius: "50%", background: dark ? "rgba(255,255,255,0.03)" : "rgba(22,163,74,0.06)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -30, right: 90, width: 140, height: 140, borderRadius: "50%", background: dark ? "rgba(255,255,255,0.02)" : "rgba(22,163,74,0.04)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 20, right: 180, width: 60, height: 60, borderRadius: "50%", background: dark ? "rgba(255,255,255,0.01)" : "rgba(22,163,74,0.03)", pointerEvents: "none" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative" }}>
          <div>
            <h1 style={{
              margin: "0 0 6px", fontWeight: 700, fontSize: 24,
              color: dark ? "#fff" : "#000",
              textShadow: dark ? "none" : "0 1px 2px rgba(255,255,255,0.4)",
            }}>
              {getGreeting()} {userName ? userName + "!" : ""}
            </h1>
            <p style={{ color: dark ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.6)", fontSize: 15, margin: 0, maxWidth: 460, lineHeight: 1.6 }}>
              Welcome to the Arboretum Monitoring Dashboard.
            </p>
          </div>
          <button
            onClick={handleDownloadReport}
            disabled={downloading}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "10px 18px", borderRadius: 10, cursor: downloading ? "not-allowed" : "pointer",
              border: `1.5px solid ${dark ? "#374151" : "#d1fae5"}`,
              background: downloading ? (dark ? "#374151" : "#f0fdf4") : (dark ? "#1f2937" : "#fff"),
              color: dark ? "#4ade80" : "#16a34a",
              fontSize: 13, fontWeight: 600,
              opacity: downloading ? 0.7 : 1,
              transition: "all 0.15s",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              flexShrink: 0,
            }}
            onMouseEnter={e => { if (!downloading) (e.currentTarget as HTMLElement).style.background = dark ? "#374151" : "#f0fdf4"; }}
            onMouseLeave={e => { if (!downloading) (e.currentTarget as HTMLElement).style.background = dark ? "#1f2937" : "#fff"; }}
          >
            <FileDown size={16} />
            {downloading ? 'Generating…' : 'Download Report'}
          </button>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
          Quick Access
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {cards.map(card => (
            <button
              key={card.to}
              onClick={() => navigate(card.to)}
              style={{
                background: dark ? card.darkBg : card.bg,
                border: `1px solid ${dark ? card.darkBorder : card.border}`,
                borderRadius: 13, padding: "20px", textAlign: "left",
                cursor: "pointer", transition: "all 0.16s",
                display: "flex", flexDirection: "column", alignItems: "flex-start",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 6px 20px rgba(0,0,0,0.12)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)";
              }}
            >
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: dark ? "rgba(255,255,255,0.06)" : "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                lineHeight: 0,
                marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                border: `1px solid ${dark ? card.darkBorder : card.border}`
              }}>
                {card.icon}
              </div>
              <div style={{ fontWeight: 600, fontSize: 14, color: dark ? "#f9fafb" : "#1a1a1a", marginBottom: 4 }}>{card.label}</div>
              <div style={{ fontSize: 12, color: dark ? "#9ca3af" : "#6b7280", lineHeight: 1.5 }}>{card.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Overview Charts */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 14 }}>
          Overview
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>

          {/* Tree Health Donut */}
          <div style={{ background: card, borderRadius: 14, padding: "20px 16px", border: `1px solid ${cardBorder}`, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: textPrimary, marginBottom: 4 }}>Tree Health</div>
            <div style={{ fontSize: 11, color: textSecondary, marginBottom: 12 }}>Status breakdown</div>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie
                  data={treeHealth}
                  cx="50%" cy="50%"
                  innerRadius={42} outerRadius={62}
                  paddingAngle={3}
                  dataKey="value"
                  label={false}
                >
                  {treeHealth.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: dark ? "#1f2937" : "#fff", border: `1px solid ${cardBorder}`, borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: textPrimary }}
                  itemStyle={{ color: textSecondary }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 4 }}>
              {treeHealth.map(t => (
                <div key={t.name} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: textSecondary }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.color, display: "inline-block" }} />
                  {t.name} <span style={{ fontWeight: 600, color: textPrimary }}>{t.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Water pH Bar Chart */}
          <div style={{ background: card, borderRadius: 14, padding: "20px 16px", border: `1px solid ${cardBorder}`, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: textPrimary, marginBottom: 4 }}>Water pH</div>
            <div style={{ fontSize: 11, color: textSecondary, marginBottom: 12 }}>Ideal range 6.5 – 8.5</div>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={pondPH} margin={{ top: 0, right: 4, left: -20, bottom: 0 }} barSize={18}>
                <CartesianGrid vertical={false} stroke={gridColor} />
                <XAxis dataKey="pond" tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 14]} tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                <ReferenceLine y={6.5} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1} />
                <ReferenceLine y={8.5} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1} />
                <Tooltip
                  cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}
                  contentStyle={{ background: dark ? "#1f2937" : "#fff", border: `1px solid ${cardBorder}`, borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [Number(v).toFixed(1), "pH"]}
                />
                <Bar dataKey="ph" radius={[5, 5, 0, 0]}>
                  {pondPH.map((entry, i) => (
                    <Cell key={i} fill={phBarColor(entry.ph)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Dissolved Oxygen Bar Chart */}
          <div style={{ background: card, borderRadius: 14, padding: "20px 16px", border: `1px solid ${cardBorder}`, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: textPrimary, marginBottom: 4 }}>Dissolved O₂</div>
            <div style={{ fontSize: 11, color: textSecondary, marginBottom: 12 }}>mg/L — healthy above 6</div>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={pondOxygen} margin={{ top: 0, right: 4, left: -20, bottom: 0 }} barSize={18}>
                <CartesianGrid vertical={false} stroke={gridColor} />
                <XAxis dataKey="pond" tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                <ReferenceLine y={6} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1} />
                <Tooltip
                  cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}
                  contentStyle={{ background: dark ? "#1f2937" : "#fff", border: `1px solid ${cardBorder}`, borderRadius: 8, fontSize: 12 }}
                  formatter={(v) => [Number(v).toFixed(1), "mg/L"]}
                />
                <Bar dataKey="o2" radius={[5, 5, 0, 0]}>
                  {pondOxygen.map((entry, i) => (
                    <Cell key={i} fill={o2BarColor(entry.o2)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Home;
