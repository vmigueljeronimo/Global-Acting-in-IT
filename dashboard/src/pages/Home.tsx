import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Droplets, TreePine, PlusCircle, FileDown, ChevronRight } from "lucide-react";
import { generateReport } from "../utils/generateReport";
import { useTheme } from "../context/ThemeContext";
import {
  Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine,
} from "recharts";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
};

const getUserName = () => { try { return JSON.parse(localStorage.getItem("user") || "{}").name || ""; } catch { return ""; } };

const Home = () => {
  const navigate = useNavigate();
  const { dark } = useTheme();
  const [userName, setUserName] = useState(getUserName);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadReport = async () => {
    setDownloading(true);
    try { await generateReport(); } catch (err) { console.error(err); } finally { setDownloading(false); }
  };

  useEffect(() => {
    const handler = () => setUserName(getUserName());
    window.addEventListener("userUpdated", handler);
    return () => window.removeEventListener("userUpdated", handler);
  }, []);

  const [pondPH, setPondPH] = useState<{ pond: string; ph: number }[]>([]);
  const [pondOxygen, setPondOxygen] = useState<{ pond: string; o2: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/arboretum/elements')
      .then(r => r.ok ? r.json() : [])
      .then((elements: any[]) => {
        const pondEls = elements
          .filter((el: any) => el.elementName?.toLowerCase().includes('pond'))
          .map((el: any) => ({ id: el.elementID, name: el.elementName }));
        return fetch('/api/monitoring/indicators')
          .then(r => r.ok ? r.json() : [])
          .then((indicators: any[]) => {
            const phData: { pond: string; ph: number }[] = [];
            const o2Data: { pond: string; o2: number }[] = [];
            pondEls.forEach(el => {
              const matched = indicators.find((ind: any) => {
                const firstSensor = ind.iotSensors?.[0];
                if (firstSensor?.elementID === el.id) return true;
                return ind.kpiCategory?.toLowerCase() === el.name.toLowerCase();
              });
              if (matched?.phValue > 0) phData.push({ pond: el.name, ph: matched.phValue });
              if (matched?.airQualityValue > 0) o2Data.push({ pond: el.name, o2: matched.airQualityValue });
            });
            setPondPH(phData);
            setPondOxygen(o2Data);
          });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pageBg = dark ? "#111827" : "#f5f6fa";
  const card = dark ? "#1f2937" : "#fff";
  const cardBorder = dark ? "#374151" : "#e5e7eb";
  const textPrimary = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";
  const gridColor = dark ? "#374151" : "#f0f0f0";
  const axisColor = dark ? "#6b7280" : "#9ca3af";

  const navCards = [
    {
      label: "Water Quality",
      desc: "Monitor pond sensors and water parameters",
      to: "/water",
      icon: <Droplets size={20} color="#fff" />,
      iconBg: "linear-gradient(135deg, #2563eb, #0ea5e9)",
    },
    {
      label: "Tree Species",
      desc: "Browse species by habitat and view locations on the map",
      to: "/trees",
      icon: <TreePine size={20} color="#fff" />,
      iconBg: "linear-gradient(135deg, #16a34a, #22c55e)",
    },
    {
      label: "Log Data",
      desc: "Submit new field measurements",
      to: "/add-data",
      icon: <PlusCircle size={20} color="#fff" />,
      iconBg: "linear-gradient(135deg, #d96b52, #f97316)",
    },
  ];

  const phBarColor = (ph: number) => ph < 6.5 || ph > 8.5 ? "#ef4444" : ph < 7 || ph > 8 ? "#f97316" : "#3b82f6";
  const pondColors = ["#3b82f6", "#22c55e", "#a855f7", "#f97316", "#ec4899", "#14b8a6"];
  const o2BarColor = (_: number, index: number) => pondColors[index % pondColors.length];

  return (
    <div style={{ padding: "40px 36px", maxWidth: 920, background: pageBg, minHeight: "100vh" }}>

      {/* Hero */}
      <div style={{
        background: dark ? "#1f2937" : "#fff",
        borderRadius: 20,
        padding: "40px 44px",
        marginBottom: 28,
        position: "relative",
        overflow: "hidden",
        border: `1px solid ${dark ? "#374151" : "#e5e7eb"}`,
        boxShadow: dark ? "0 4px 24px rgba(0,0,0,0.3)" : "0 4px 24px rgba(0,0,0,0.06)",
      }}>
        {/* decorative blobs */}
        <div style={{ position: "absolute", top: -60, right: -60, width: 260, height: 260, borderRadius: "50%", background: dark ? "rgba(34,197,94,0.06)" : "rgba(22,163,74,0.07)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -40, right: 80, width: 180, height: 180, borderRadius: "50%", background: dark ? "rgba(14,165,233,0.05)" : "rgba(14,165,233,0.06)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 30, right: 220, width: 90, height: 90, borderRadius: "50%", background: dark ? "rgba(34,197,94,0.03)" : "rgba(22,163,74,0.04)", pointerEvents: "none" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: dark ? "#4ade80" : "#16a34a", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>
              Humber Arboretum
            </div>
            <h1 style={{ margin: "0 0 8px", fontWeight: 800, fontSize: 32, color: dark ? "#f9fafb" : "#111", lineHeight: 1.2 }}>
              {getGreeting()}{userName ? `, ${userName}` : ""}!
            </h1>
            <p style={{ color: textSecondary, fontSize: 15, margin: "0 0 20px", maxWidth: 440, lineHeight: 1.6 }}>
              Welcome to the Arboretum Monitoring Dashboard.
            </p>
            <button
              onClick={handleDownloadReport}
              disabled={downloading}
              style={{
                display: "inline-flex", alignItems: "center", gap: 7,
                padding: "7px 16px", borderRadius: 8,
                cursor: downloading ? "not-allowed" : "pointer",
                border: `1.5px solid ${dark ? "#6b7280" : "#111"}`,
                background: "transparent",
                color: dark ? "#f9fafb" : "#555",
                fontSize: 14, fontWeight: 500,
                opacity: downloading ? 0.6 : 1,
                transition: "all 0.15s",
              }}
              onMouseEnter={e => { if (!downloading) (e.currentTarget as HTMLElement).style.background = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"; }}
              onMouseLeave={e => { if (!downloading) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <FileDown size={16} />
              {downloading ? "Generating…" : "Download Report"}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Access */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
          Quick Access
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {navCards.map(c => (
            <button
              key={c.to}
              onClick={() => navigate(c.to)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "flex-start",
                background: card, border: `1px solid ${cardBorder}`,
                borderRadius: 16, padding: "22px 20px 18px",
                cursor: "pointer", textAlign: "left",
                transition: "all 0.15s",
                boxShadow: dark ? "none" : "0 1px 4px rgba(0,0,0,0.04)",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
                (e.currentTarget as HTMLElement).style.boxShadow = dark ? "0 6px 24px rgba(0,0,0,0.35)" : "0 6px 24px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = dark ? "none" : "0 1px 4px rgba(0,0,0,0.04)";
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", marginBottom: 14 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: c.iconBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                }}>
                  {c.icon}
                </div>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: dark ? "#374151" : "#f0f0f0",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <ChevronRight size={14} color={textSecondary} />
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14, color: textPrimary, marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 12, color: textSecondary, lineHeight: 1.5, flex: 1 }}>{c.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Overview Charts */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: textSecondary, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
          Overview
        </div>
        {loading ? (
          <div style={{ color: textSecondary, fontSize: 13, padding: "20px 0" }}>Loading data…</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

            {/* pH Chart */}
            {(() => {
              const avgPh = pondPH.length > 0 ? pondPH.reduce((s, p) => s + p.ph, 0) / pondPH.length : null;
              const phOk = avgPh !== null && avgPh >= 6.5 && avgPh <= 8.5;
              return (
                <div style={{ background: card, borderRadius: 16, overflow: "hidden", border: `1px solid ${cardBorder}`, boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 2px 12px rgba(0,0,0,0.06)" }}>
                  <div style={{ height: 3, background: dark ? "#374151" : "#111" }} />
                  <div style={{ padding: "18px 20px 20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: textPrimary }}>Water pH</div>
                        <div style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>Ideal range 6.5 – 8.5</div>
                      </div>
                      {avgPh !== null && (
                        <div style={{ background: phOk ? (dark ? "#1e3a5f" : "#eff6ff") : (dark ? "#450a0a" : "#fef2f2"), color: phOk ? "#3b82f6" : "#ef4444", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>
                          avg {avgPh.toFixed(1)}
                        </div>
                      )}
                    </div>
                    <ResponsiveContainer width="100%" height={190}>
                      <BarChart data={pondPH} margin={{ top: 0, right: 4, left: -20, bottom: 0 }} barSize={20}>
                        <CartesianGrid vertical={false} stroke={gridColor} />
                        <XAxis dataKey="pond" tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                        <YAxis domain={[0, 14]} tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                        <ReferenceLine y={6.5} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1.5} />
                        <ReferenceLine y={8.5} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1.5} />
                        <Tooltip cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }} contentStyle={{ background: card, border: `1px solid ${cardBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => [Number(v).toFixed(1), "pH"]} />
                        <Bar dataKey="ph" radius={[6, 6, 0, 0]}>
                          {pondPH.map((entry, i) => <Cell key={i} fill={pondColors[i % pondColors.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })()}

            {/* O₂ Chart */}
            {(() => {
              const avgO2 = pondOxygen.length > 0 ? pondOxygen.reduce((s, p) => s + p.o2, 0) / pondOxygen.length : null;
              const o2Ok = avgO2 !== null && avgO2 >= 6;
              return (
                <div style={{ background: card, borderRadius: 16, overflow: "hidden", border: `1px solid ${cardBorder}`, boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 2px 12px rgba(0,0,0,0.06)" }}>
                  <div style={{ height: 3, background: dark ? "#374151" : "#111" }} />
                  <div style={{ padding: "18px 20px 20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: textPrimary }}>Dissolved O₂</div>
                        <div style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>mg/L — healthy above 6</div>
                      </div>
                      {avgO2 !== null && (
                        <div style={{ background: o2Ok ? (dark ? "#1e3a5f" : "#eff6ff") : (dark ? "#450a0a" : "#fef2f2"), color: o2Ok ? "#3b82f6" : "#ef4444", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>
                          avg {avgO2.toFixed(1)} mg/L
                        </div>
                      )}
                    </div>
                    <ResponsiveContainer width="100%" height={190}>
                      <BarChart data={pondOxygen} margin={{ top: 0, right: 4, left: -20, bottom: 0 }} barSize={20}>
                        <CartesianGrid vertical={false} stroke={gridColor} />
                        <XAxis dataKey="pond" tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                        <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: axisColor }} tickLine={false} axisLine={false} />
                        <ReferenceLine y={6} stroke="#f97316" strokeDasharray="4 3" strokeWidth={1.5} />
                        <Tooltip cursor={{ fill: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }} contentStyle={{ background: card, border: `1px solid ${cardBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => [Number(v).toFixed(1), "mg/L"]} />
                        <Bar dataKey="o2" radius={[6, 6, 0, 0]}>
                          {pondOxygen.map((entry, i) => <Cell key={i} fill={o2BarColor(entry.o2, i)} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })()}

          </div>
        )}
      </div>

    </div>
  );
};

export default Home;
