import { useState, useEffect, useMemo } from "react";
import {
  Trash2, Pencil, Search, AlertCircle, TreePine, Droplets, MapPin,
  X, Check, ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight,
  ChevronLeft, ChevronRight, Fish, Image as ImageIcon, Upload,
  ShieldAlert, Clock,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";

interface TreeSpecies {
  speciesID: number;
  commonName: string;
  scientificName: string;
  habitatType: string;
  description: string;
}

interface FishSpecies {
  speciesID: number;
  commonName: string;
  scientificName: string;
  habitatType: string;
  description: string;
  imageFileName?: string;
}

interface FlaggedFish extends FishSpecies {
  validationStatus: string;
  aiFlagReason?: string;
}

interface Indicator {
  indicatorID: number;
  elementID?: number;
  kpiCategory: string;
  phValue: number;
  airTemperatureValue: number;
  waterTemperatureValue: number;
  airQualityValue: number;
  turbidityValue: number;
  humidityValue: number;
  timestamp: string;
}

interface Element {
  elementID: number;
  elementName: string;
  latitude: number;
  longitude: number;
  qrCodeToken: string;
}

type Tab = "trees" | "fish" | "water" | "locations" | "flagged";
type SortDir = "asc" | "desc";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const TABS: { id: Tab; label: string; icon: React.ReactNode; activeLight: string; activeDark: string; activeBgLight: string; activeBgDark: string }[] = [
  { id: "trees",     label: "Trees",     icon: <TreePine    size={15} />, activeLight: "#16a34a", activeDark: "#4ade80", activeBgLight: "#f0fdf4", activeBgDark: "#14532d" },
  { id: "fish",      label: "Fish",      icon: <Fish        size={15} />, activeLight: "#ea580c", activeDark: "#fb923c", activeBgLight: "#fff7ed", activeBgDark: "#431407" },
  { id: "water",     label: "Water",     icon: <Droplets    size={15} />, activeLight: "#2563eb", activeDark: "#60a5fa", activeBgLight: "#eff6ff", activeBgDark: "#1e3a5f" },
  { id: "locations", label: "Locations", icon: <MapPin      size={15} />, activeLight: "#374151", activeDark: "#d1d5db", activeBgLight: "#f3f4f6", activeBgDark: "#1f2937" },
  { id: "flagged",   label: "Flagged",   icon: <ShieldAlert size={15} />, activeLight: "#d97706", activeDark: "#fbbf24", activeBgLight: "#fffbeb", activeBgDark: "#451a03" },
];

const HABITATS = ["All", "Forest", "Riparian", "Garden", "Lake", "Pond", "Unknown"];

// ── Main component ────────────────────────────────────────────────────────────
const DataManagement = () => {
  const { dark } = useTheme();

  const [activeTab, setActiveTab]   = useState<Tab>("trees");
  const [search, setSearch]         = useState("");
  const [pageSize, setPageSize]     = useState(25);
  const [page, setPage]             = useState(1);
  const [sortKey, setSortKey]       = useState<string>("");
  const [sortDir, setSortDir]       = useState<SortDir>("asc");
  const [habitatFilter, setHabitatFilter] = useState("All");
  const [locationTypeFilter, setLocationTypeFilter] = useState<"all" | "pond" | "tree">("all");

  const [trees,        setTrees]        = useState<TreeSpecies[]>([]);
  const [fish,         setFish]         = useState<FishSpecies[]>([]);
  const [indicators,   setIndicators]   = useState<Indicator[]>([]);
  const [elements,     setElements]     = useState<Element[]>([]);
  const [flaggedFish,  setFlaggedFish]  = useState<FlaggedFish[]>([]);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState("");

  const [editTarget, setEditTarget] = useState<any | null>(null);
  const [editData,   setEditData]   = useState<any>({});
  const [saving,     setSaving]     = useState(false);
  const [uploading,  setUploading]  = useState(false);

  // ── Theme shortcuts ──────────────────────────────────────────────────────
  const cardBg       = dark ? "#1f2937" : "#fff";
  const border       = dark ? "#374151" : "#e5e7eb";
  const textPrimary  = dark ? "#f9fafb" : "#111";
  const textSecondary = dark ? "#9ca3af" : "#6b7280";
  const inputBg      = dark ? "#111827" : "#f9fafb";
  const rowHover     = dark ? "#263044" : "#f9fafb";
  const headerBg     = dark ? "#1a222f" : "#f9fafb";

  // ── Fetch ────────────────────────────────────────────────────────────────
  const fetchTrees = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/arboretum/trees");
      if (!res.ok) throw new Error("Failed to fetch trees");
      const data = await res.json();
      setTrees(Array.isArray(data) ? data : []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const fetchFish = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/arboretum/fish");
      if (!res.ok) throw new Error("Failed to fetch fish");
      const data = await res.json();
      setFish(Array.isArray(data) ? data : []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const fetchIndicators = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/monitoring/indicators");
      if (!res.ok) throw new Error("Failed to fetch water readings");
      const data = await res.json();
      setIndicators(Array.isArray(data) ? data : []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const fetchElements = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/arboretum/elements");
      if (!res.ok) throw new Error("Failed to fetch locations");
      const data = await res.json();
      setElements(Array.isArray(data) ? data : []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const fetchFlaggedFish = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/arboretum/fish/flagged");
      if (!res.ok) throw new Error("Failed to fetch flagged fish");
      const data = await res.json();
      setFlaggedFish(Array.isArray(data) ? data : []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    setSearch(""); setPage(1); setSortKey(""); setSortDir("asc");
    setHabitatFilter("All"); setLocationTypeFilter("all");
    setEditTarget(null);
    if      (activeTab === "trees")     fetchTrees();
    else if (activeTab === "fish")      fetchFish();
    else if (activeTab === "water")     fetchIndicators();
    else if (activeTab === "flagged")   fetchFlaggedFish();
    else                                fetchElements();
  }, [activeTab]);

  // reset page on search/filter change
  useEffect(() => { setPage(1); }, [search, habitatFilter, locationTypeFilter]);

  // ── Sort helper ──────────────────────────────────────────────────────────
  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  const sorted = <T extends Record<string, any>>(arr: T[]): T[] => {
    if (!sortKey) return arr;
    return [...arr].sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = typeof av === "string" ? av.localeCompare(bv) : av - bv;
      return sortDir === "asc" ? cmp : -cmp;
    });
  };

  // ── Filter + sort + paginate ─────────────────────────────────────────────
  const filteredTrees = useMemo(() => {
    const q = search.toLowerCase();
    return sorted(
      trees.filter(t =>
        (habitatFilter === "All" || t.habitatType === habitatFilter) &&
        (t.commonName?.toLowerCase().includes(q) || t.scientificName?.toLowerCase().includes(q))
      )
    );
  }, [trees, search, habitatFilter, sortKey, sortDir]);

  const filteredFish = useMemo(() => {
    const q = search.toLowerCase();
    return sorted(
      fish.filter(f =>
        (habitatFilter === "All" || f.habitatType === habitatFilter) &&
        (f.commonName?.toLowerCase().includes(q) || f.scientificName?.toLowerCase().includes(q))
      )
    );
  }, [fish, search, habitatFilter, sortKey, sortDir]);

  const filteredIndicators = useMemo(() => {
    const q = search.toLowerCase();
    return sorted(indicators.filter(i => i.kpiCategory?.toLowerCase().includes(q)));
  }, [indicators, search, sortKey, sortDir]);

  const filteredElements = useMemo(() => {
    const q = search.toLowerCase();
    return sorted(
      elements.filter(el => {
        const isPond = el.elementName?.toLowerCase().includes("pond");
        const typeOk =
          locationTypeFilter === "all" ||
          (locationTypeFilter === "pond" && isPond) ||
          (locationTypeFilter === "tree" && !isPond);
        return typeOk && el.elementName?.toLowerCase().includes(q);
      })
    );
  }, [elements, search, locationTypeFilter, sortKey, sortDir]);

  const activeData = activeTab === "trees" ? filteredTrees : activeTab === "fish" ? filteredFish : activeTab === "water" ? filteredIndicators : activeTab === "flagged" ? flaggedFish : filteredElements;
  const totalPages = Math.max(1, Math.ceil(activeData.length / pageSize));
  const safePage   = Math.min(page, totalPages);
  const pageData   = activeData.slice((safePage - 1) * pageSize, safePage * pageSize);

  // ── API mutations ────────────────────────────────────────────────────────
  const handleDelete = async (endpoint: string, id: number, refetch: () => void) => {
    if (!window.confirm("Delete this entry? This cannot be undone.")) return;
    try {
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      refetch();
    } catch (e: any) { alert(e.message); }
  };

  const openEdit = (item: any) => { setEditTarget(item); setEditData({ ...item }); };

  const handleSave = async (endpoint: string, id: number, refetch: () => void, method: "PUT" | "PATCH" = "PUT") => {
    setSaving(true);
    try {
      const res = await fetch(`${endpoint}/${id}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });
      if (!res.ok) throw new Error("Update failed");
      setEditTarget(null);
      refetch();
    } catch (e: any) { alert(e.message); }
    finally { setSaving(false); }
  };

  const handleValidate = async (id: number) => {
    try {
      const res = await fetch(`/api/arboretum/fish/${id}/validate`, { method: "PATCH" });
      if (!res.ok) throw new Error("Validation failed");
      fetchFlaggedFish();
    } catch (e: any) { alert(e.message); }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/pictures", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Image upload failed");
      const data = await res.json();
      setEditData({ ...editData, imageFileName: data.fileName });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  // ── Shared styles ────────────────────────────────────────────────────────
  const fieldStyle: React.CSSProperties = {
    width: "100%", padding: "9px 12px", borderRadius: 8,
    border: `1px solid ${border}`, background: inputBg,
    color: textPrimary, fontSize: 14, outline: "none", boxSizing: "border-box",
  };

  const actionBtn = (color: string, bg: string): React.CSSProperties => ({
    padding: 7, borderRadius: 7, border: "none", cursor: "pointer",
    background: bg, color, display: "flex", alignItems: "center",
  });

  // ── Column header with sort ──────────────────────────────────────────────
  const SortTh = ({ label, sortField, right }: { label: string; sortField?: string; right?: boolean }) => {
    const active = sortKey === sortField;
    return (
      <th
        onClick={() => sortField && toggleSort(sortField)}
        style={{
          padding: "13px 20px", fontSize: 11, fontWeight: 700,
          color: active ? (dark ? "#60a5fa" : "#2563eb") : textSecondary,
          textTransform: "uppercase", letterSpacing: "0.06em",
          textAlign: right ? "right" : "left",
          cursor: sortField ? "pointer" : "default",
          userSelect: "none",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          {label}
          {sortField && (
            active
              ? (sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />)
              : <ChevronUp size={12} style={{ opacity: 0.25 }} />
          )}
        </span>
      </th>
    );
  };

  // ── Pagination bar ───────────────────────────────────────────────────────
  const Pagination = () => {
    const btnBase: React.CSSProperties = {
      padding: "5px 10px", borderRadius: 7, border: `1px solid ${border}`,
      background: "transparent", color: textSecondary, cursor: "pointer",
      display: "flex", alignItems: "center", fontSize: 13,
    };
    const pageBtn = (n: number): React.CSSProperties => ({
      ...btnBase,
      background: n === safePage ? (dark ? "#1e3a5f" : "#eff6ff") : "transparent",
      color: n === safePage ? (dark ? "#60a5fa" : "#2563eb") : textSecondary,
      fontWeight: n === safePage ? 700 : 400,
      border: n === safePage ? `1px solid ${dark ? "#1e40af" : "#bfdbfe"}` : `1px solid ${border}`,
    });

    const windowPages = () => {
      if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
      const pages: (number | "…")[] = [1];
      if (safePage > 3) pages.push("…");
      for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("…");
      if (totalPages > 1) pages.push(totalPages);
      return pages;
    };

    return (
      <div style={{
        padding: "14px 20px", borderTop: `1px solid ${border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: textSecondary }}>
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
            style={{ ...btnBase, cursor: "pointer", paddingRight: 6 } as any}
          >
            {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
          <span style={{ marginLeft: 4 }}>
            {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, activeData.length)} of {activeData.length}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button style={btnBase} disabled={safePage === 1} onClick={() => setPage(1)}><ChevronsLeft size={14} /></button>
          <button style={btnBase} disabled={safePage === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={14} /></button>
          {windowPages().map((p, i) =>
            p === "…"
              ? <span key={`ellipsis-${i}`} style={{ padding: "5px 4px", color: textSecondary, fontSize: 13 }}>…</span>
              : <button key={p} style={pageBtn(p as number)} onClick={() => setPage(p as number)}>{p}</button>
          )}
          <button style={btnBase} disabled={safePage === totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight size={14} /></button>
          <button style={btnBase} disabled={safePage === totalPages} onClick={() => setPage(totalPages)}><ChevronsRight size={14} /></button>
        </div>
      </div>
    );
  };

  // ── Trees table ──────────────────────────────────────────────────────────
  const TreesTable = () => (
    <>
      {editTarget && activeTab === "trees" && (
        <EditModal title="Edit Tree Species" onClose={() => setEditTarget(null)}
          onSave={() => handleSave("/api/arboretum/trees", editTarget.speciesID, fetchTrees)} saving={saving}>
          <Field label="Common Name">
            <input style={fieldStyle} value={editData.commonName ?? ""} onChange={e => setEditData({ ...editData, commonName: e.target.value })} />
          </Field>
          <Field label="Scientific Name">
            <input style={fieldStyle} value={editData.scientificName ?? ""} onChange={e => setEditData({ ...editData, scientificName: e.target.value })} />
          </Field>
          <Field label="Habitat Type">
            <select style={fieldStyle} value={editData.habitatType ?? ""} onChange={e => setEditData({ ...editData, habitatType: e.target.value })}>
              <option>Forest</option><option>Riparian</option><option>Garden</option><option>Unknown</option>
            </select>
          </Field>
          <Field label="Description">
            <textarea style={{ ...fieldStyle, minHeight: 80, resize: "vertical" }} value={editData.description ?? ""} onChange={e => setEditData({ ...editData, description: e.target.value })} />
          </Field>
        </EditModal>
      )}
      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${border}`, background: headerBg }}>
            <SortTh label="Common Name"    sortField="commonName" />
            <SortTh label="Scientific Name" sortField="scientificName" />
            <SortTh label="Habitat"        sortField="habitatType" />
            <th style={{ padding: "13px 20px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Description</th>
            <SortTh label="Actions" right />
          </tr>
        </thead>
        <tbody>
          {(pageData as TreeSpecies[]).map(t => (
            <tr key={t.speciesID} style={{ borderBottom: `1px solid ${border}`, transition: "background 0.1s" }}
              onMouseEnter={e => (e.currentTarget.style.background = rowHover)}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              <td style={tdStyle}><span style={{ fontWeight: 600, color: textPrimary }}>{t.commonName}</span></td>
              <td style={tdStyle}><em style={{ color: textSecondary, fontSize: 13 }}>{t.scientificName}</em></td>
              <td style={tdStyle}><HabitatBadge habitat={t.habitatType} dark={dark} /></td>
              <td style={tdStyle}><span style={{ color: textSecondary, fontSize: 13 }}>{t.description?.slice(0, 55)}{(t.description?.length ?? 0) > 55 ? "…" : ""}</span></td>
              <td style={{ ...tdStyle, textAlign: "right" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                  <button onClick={() => openEdit(t)} style={actionBtn("#3b82f6", dark ? "#1e3a5f" : "#eff6ff")} title="Edit"><Pencil size={14} /></button>
                  <button onClick={() => handleDelete("/api/arboretum/trees", t.speciesID, fetchTrees)} style={actionBtn("#ef4444", dark ? "#450a0a" : "#fef2f2")} title="Delete"><Trash2 size={14} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination />
    </>
  );

  // ── Fish table ──────────────────────────────────────────────────────────
  const FishTable = () => (
    <>
      {editTarget && activeTab === "fish" && (
        <EditModal title="Edit Fish Species" onClose={() => setEditTarget(null)}
          onSave={() => handleSave("/api/arboretum/fish", editTarget.speciesID, fetchFish)} saving={saving}>
          <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Common Name">
                <input style={fieldStyle} value={editData.commonName ?? ""} onChange={e => setEditData({ ...editData, commonName: e.target.value })} />
              </Field>
              <Field label="Scientific Name">
                <input style={fieldStyle} value={editData.scientificName ?? ""} onChange={e => setEditData({ ...editData, scientificName: e.target.value })} />
              </Field>
              <Field label="Habitat Type">
                <select style={fieldStyle} value={editData.habitatType ?? ""} onChange={e => setEditData({ ...editData, habitatType: e.target.value })}>
                  <option>Lake</option><option>Pond</option><option>Riparian</option><option>Unknown</option>
                </select>
              </Field>
            </div>
            <div style={{ width: 140 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: dark ? "#9ca3af" : "#6b7280", marginBottom: 5, textTransform: "uppercase" }}>Photo</label>
              <div style={{
                width: 140, height: 140, borderRadius: 12, border: `2px dashed ${border}`,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                overflow: "hidden", position: "relative", background: inputBg, cursor: "pointer",
              }} onClick={() => document.getElementById("edit-fish-photo")?.click()}>
                {editData.imageFileName ? (
                  <img src={`/api/pictures/${editData.imageFileName}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ textAlign: "center", color: textSecondary }}>
                    <Upload size={24} style={{ marginBottom: 4 }} />
                    <div style={{ fontSize: 11 }}>Upload</div>
                  </div>
                )}
                {uploading && (
                  <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div className="spinner" style={{ width: 20, height: 20, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  </div>
                )}
              </div>
              <input id="edit-fish-photo" type="file" hidden accept="image/*" onChange={handleFileChange} />
            </div>
          </div>
          <Field label="Description">
            <textarea style={{ ...fieldStyle, minHeight: 80, resize: "vertical" }} value={editData.description ?? ""} onChange={e => setEditData({ ...editData, description: e.target.value })} />
          </Field>
        </EditModal>
      )}
      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${border}`, background: headerBg }}>
            <th style={{ width: 60, padding: "13px 20px" }}><ImageIcon size={14} color={textSecondary} /></th>
            <SortTh label="Common Name"    sortField="commonName" />
            <SortTh label="Scientific Name" sortField="scientificName" />
            <SortTh label="Habitat"        sortField="habitatType" />
            <th style={{ padding: "13px 20px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Description</th>
            <SortTh label="Actions" right />
          </tr>
        </thead>
        <tbody>
          {(pageData as FishSpecies[]).map(f => (
            <tr key={f.speciesID} style={{ borderBottom: `1px solid ${border}`, transition: "background 0.1s" }}
              onMouseEnter={e => (e.currentTarget.style.background = rowHover)}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              <td style={tdStyle}>
                <div style={{ width: 40, height: 40, borderRadius: 8, background: inputBg, overflow: "hidden", border: `1px solid ${border}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {f.imageFileName ? (
                    <img src={`/api/pictures/${f.imageFileName}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : <Fish size={20} color={textSecondary} opacity={0.5} />}
                </div>
              </td>
              <td style={tdStyle}><span style={{ fontWeight: 600, color: textPrimary }}>{f.commonName}</span></td>
              <td style={tdStyle}><em style={{ color: textSecondary, fontSize: 13 }}>{f.scientificName}</em></td>
              <td style={tdStyle}><HabitatBadge habitat={f.habitatType} dark={dark} /></td>
              <td style={tdStyle}><span style={{ color: textSecondary, fontSize: 13 }}>{f.description?.slice(0, 55)}{(f.description?.length ?? 0) > 55 ? "…" : ""}</span></td>
              <td style={{ ...tdStyle, textAlign: "right" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                  <button onClick={() => openEdit(f)} style={actionBtn("#3b82f6", dark ? "#1e3a5f" : "#eff6ff")} title="Edit"><Pencil size={14} /></button>
                  <button onClick={() => handleDelete("/api/arboretum/fish", f.speciesID, fetchFish)} style={actionBtn("#ef4444", dark ? "#450a0a" : "#fef2f2")} title="Delete"><Trash2 size={14} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination />
    </>
  );

  // ── Water table ──────────────────────────────────────────────────────────
  const WaterTable = () => (
    <>
      {editTarget && activeTab === "water" && (
        <EditModal title="Edit Water Reading" onClose={() => setEditTarget(null)}
          onSave={() => handleSave("/api/monitoring/indicators", editTarget.indicatorID, fetchIndicators, "PATCH")} saving={saving}>
          <Field label="Location">
            <select style={fieldStyle} value={editData.elementID ?? ""} onChange={e => setEditData({ ...editData, elementID: parseInt(e.target.value) })}>
              <option value="">Select location...</option>
              {elements.map(el => (
                <option key={el.elementID} value={el.elementID}>{el.elementName}</option>
              ))}
            </select>
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="pH">
              <input type="number" step="0.1" style={fieldStyle} value={editData.phValue ?? ""} onChange={e => setEditData({ ...editData, phValue: parseFloat(e.target.value) })} />
            </Field>
            <Field label="Air Temp (°C)">
              <input type="number" step="0.1" style={fieldStyle} value={editData.airTemperatureValue ?? ""} onChange={e => setEditData({ ...editData, airTemperatureValue: parseFloat(e.target.value) })} />
            </Field>
            <Field label="Water Temp (°C)">
              <input type="number" step="0.1" style={fieldStyle} value={editData.waterTemperatureValue ?? ""} onChange={e => setEditData({ ...editData, waterTemperatureValue: parseFloat(e.target.value) })} />
            </Field>
            <Field label="Dissolved O₂ (mg/L)">
              <input type="number" step="0.1" style={fieldStyle} value={editData.airQualityValue ?? ""} onChange={e => setEditData({ ...editData, airQualityValue: parseFloat(e.target.value) })} />
            </Field>
            <Field label="Turbidity (NTU)">
              <input type="number" step="0.1" style={fieldStyle} value={editData.turbidityValue ?? ""} onChange={e => setEditData({ ...editData, turbidityValue: parseFloat(e.target.value) })} />
            </Field>
            <Field label="Humidity (%)">
              <input type="number" step="0.1" style={fieldStyle} value={editData.humidityValue ?? ""} onChange={e => setEditData({ ...editData, humidityValue: parseFloat(e.target.value) })} />
            </Field>
          </div>
          <Field label="Timestamp">
            <input type="datetime-local" style={fieldStyle} value={editData.timestamp ? editData.timestamp.slice(0, 16) : ""} onChange={e => setEditData({ ...editData, timestamp: e.target.value })} />
          </Field>
        </EditModal>
      )}
      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${border}`, background: headerBg }}>
            <SortTh label="Location"    sortField="kpiCategory" />
            <SortTh label="pH"          sortField="phValue" />
            <SortTh label="Air Temp"    sortField="airTemperatureValue" />
            <SortTh label="Water Temp"  sortField="waterTemperatureValue" />
            <SortTh label="O₂ (mg/L)"   sortField="airQualityValue" />
            <SortTh label="Turbidity"   sortField="turbidityValue" />
            <SortTh label="Humidity"    sortField="humidityValue" />
            <SortTh label="Timestamp"   sortField="timestamp" />
            <SortTh label="Actions" right />
          </tr>
        </thead>
        <tbody>
          {filteredIndicators.map(ind => (
            <tr key={ind.indicatorID} style={{ borderBottom: `1px solid ${border}`, transition: "background 0.1s" }}
              onMouseEnter={e => (e.currentTarget.style.background = rowHover)}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              <td style={tdStyle}><span style={{ fontWeight: 600, color: textPrimary }}>{ind.kpiCategory}</span></td>
              <td style={tdStyle}><PhBadge val={ind.phValue} dark={dark} /></td>
              <td style={tdStyle}><span style={{ color: textSecondary }}>{ind.airTemperatureValue > 0 ? `${ind.airTemperatureValue.toFixed(1)}` : "—"}</span></td>
              <td style={tdStyle}><span style={{ color: textSecondary }}>{ind.waterTemperatureValue > 0 ? `${ind.waterTemperatureValue.toFixed(1)}` : "—"}</span></td>
              <td style={tdStyle}><O2Badge val={ind.airQualityValue} dark={dark} /></td>
              <td style={tdStyle}><span style={{ color: textSecondary }}>{ind.turbidityValue > 0 ? `${ind.turbidityValue.toFixed(1)}` : "—"}</span></td>
              <td style={tdStyle}><span style={{ color: textSecondary }}>{ind.humidityValue > 0 ? `${ind.humidityValue.toFixed(1)}%` : "—"}</span></td>
              <td style={tdStyle}><span style={{ color: textSecondary, fontSize: 12 }}>{ind.timestamp ? new Date(ind.timestamp).toLocaleString() : "—"}</span></td>
              <td style={{ ...tdStyle, textAlign: "right" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                  <button onClick={() => openEdit(ind)} style={actionBtn("#3b82f6", dark ? "#1e3a5f" : "#eff6ff")} title="Edit"><Pencil size={14} /></button>
                  <button onClick={() => handleDelete("/api/monitoring/indicators", ind.indicatorID, fetchIndicators)} style={actionBtn("#ef4444", dark ? "#450a0a" : "#fef2f2")} title="Delete"><Trash2 size={14} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );

  // ── Locations table ──────────────────────────────────────────────────────
  const LocationsTable = () => (
    <>
      {editTarget && activeTab === "locations" && (
        <EditModal title="Edit Location" onClose={() => setEditTarget(null)}
          onSave={() => handleSave("/api/arboretum/elements", editTarget.elementID, fetchElements)} saving={saving}>
          <Field label="Name">
            <input style={fieldStyle} value={editData.elementName ?? ""} onChange={e => setEditData({ ...editData, elementName: e.target.value })} />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Latitude">
              <input type="number" step="0.000001" style={fieldStyle} value={editData.latitude ?? ""} onChange={e => setEditData({ ...editData, latitude: parseFloat(e.target.value) })} />
            </Field>
            <Field label="Longitude">
              <input type="number" step="0.000001" style={fieldStyle} value={editData.longitude ?? ""} onChange={e => setEditData({ ...editData, longitude: parseFloat(e.target.value) })} />
            </Field>
          </div>
          <Field label="QR Code Token">
            <input style={fieldStyle} value={editData.qrCodeToken ?? ""} onChange={e => setEditData({ ...editData, qrCodeToken: e.target.value })} />
          </Field>
        </EditModal>
      )}
      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${border}`, background: headerBg }}>
            <SortTh label="Name"      sortField="elementName" />
            <th style={{ padding: "13px 20px", fontSize: 11, fontWeight: 700, color: textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Type</th>
            <SortTh label="Latitude"  sortField="latitude" />
            <SortTh label="Longitude" sortField="longitude" />
            <SortTh label="QR Token"  sortField="qrCodeToken" />
            <SortTh label="Actions" right />
          </tr>
        </thead>
        <tbody>
          {(pageData as Element[]).map(el => {
            const isPond = el.elementName?.toLowerCase().includes("pond");
            return (
              <tr key={el.elementID} style={{ borderBottom: `1px solid ${border}`, transition: "background 0.1s" }}
                onMouseEnter={e => (e.currentTarget.style.background = rowHover)}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <td style={tdStyle}><span style={{ fontWeight: 600, color: textPrimary }}>{el.elementName}</span></td>
                <td style={tdStyle}>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    padding: "3px 9px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: isPond ? (dark ? "#1e3a5f" : "#eff6ff") : (dark ? "#14532d" : "#f0fdf4"),
                    color: isPond ? (dark ? "#60a5fa" : "#2563eb") : (dark ? "#4ade80" : "#16a34a"),
                  }}>
                    {isPond ? <Droplets size={11} /> : <TreePine size={11} />}
                    {isPond ? "Pond" : "Tree"}
                  </span>
                </td>
                <td style={tdStyle}><span style={{ color: textSecondary, fontFamily: "monospace", fontSize: 13 }}>{Number(el.latitude).toFixed(5)}</span></td>
                <td style={tdStyle}><span style={{ color: textSecondary, fontFamily: "monospace", fontSize: 13 }}>{Number(el.longitude).toFixed(5)}</span></td>
                <td style={tdStyle}><span style={{ color: textSecondary, fontSize: 12 }}>{el.qrCodeToken || "—"}</span></td>
                <td style={{ ...tdStyle, textAlign: "right" }}>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                    <button onClick={() => openEdit(el)} style={actionBtn("#3b82f6", dark ? "#1e3a5f" : "#eff6ff")} title="Edit"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete("/api/arboretum/elements", el.elementID, fetchElements)} style={actionBtn("#ef4444", dark ? "#450a0a" : "#fef2f2")} title="Delete"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Pagination />
    </>
  );

  // ── Flagged fish card grid ────────────────────────────────────────────────
  const FlaggedTable = () => (
    <div style={{ padding: 24, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
      {flaggedFish.map(f => (
        <div key={f.speciesID} style={{
          background: cardBg, border: `1px solid ${border}`, borderRadius: 14, overflow: "hidden",
          boxShadow: dark ? "0 2px 8px rgba(0,0,0,0.3)" : "0 1px 4px rgba(0,0,0,0.06)",
          display: "flex", flexDirection: "column",
        }}>
          <div style={{ width: "100%", height: 160, background: inputBg, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: `1px solid ${border}` }}>
            {f.imageFileName
              ? <img src={`/api/pictures/${f.imageFileName}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt={f.commonName} />
              : <Fish size={48} color={textSecondary} opacity={0.3} />}
          </div>
          <div style={{ padding: "14px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: textPrimary }}>{f.commonName}</span>
            <em style={{ color: textSecondary, fontSize: 13 }}>{f.scientificName}</em>
            {f.validationStatus === "flagged" ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: dark ? "#450a0a" : "#fef2f2", color: dark ? "#f87171" : "#ef4444", width: "fit-content" }}>
                <ShieldAlert size={12} /> Flagged by AI
              </span>
            ) : (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: dark ? "#451a03" : "#fffbeb", color: dark ? "#fbbf24" : "#d97706", width: "fit-content" }}>
                <Clock size={12} /> Pending
              </span>
            )}
            {f.aiFlagReason && (
              <p style={{ fontSize: 12, color: textSecondary, margin: "4px 0 0", lineHeight: 1.5, borderTop: `1px solid ${border}`, paddingTop: 8 }}>
                {f.aiFlagReason}
              </p>
            )}
            <div style={{ display: "flex", gap: 8, marginTop: "auto", paddingTop: 12 }}>
              <button onClick={() => handleValidate(f.speciesID)} style={{ flex: 1, padding: "9px", borderRadius: 8, border: "none", background: dark ? "#14532d" : "#f0fdf4", color: dark ? "#4ade80" : "#16a34a", cursor: "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Check size={14} /> Validate
              </button>
              <button onClick={() => handleDelete("/api/arboretum/fish", f.speciesID, fetchFlaggedFish)} style={{ flex: 1, padding: "9px", borderRadius: 8, border: "none", background: dark ? "#450a0a" : "#fef2f2", color: dark ? "#f87171" : "#ef4444", cursor: "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: "28px 28px 48px", background: dark ? "#111827" : "#f7f8fa", minHeight: "100vh" }}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spinner { border: 2px solid #ccc; border-top-color: #3b82f6; border-radius: 50%; width: 16px; height: 16px; animation: spin 0.8s linear infinite; }
      `}</style>

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: textPrimary, marginBottom: 8 }}>Data Management</h1>
        <p style={{ color: textSecondary, fontSize: 15 }}>View, edit, and delete tree species, fish species, water readings, and monitoring locations.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {TABS.map(tab => {
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              display: "flex", alignItems: "center", gap: 7,
              padding: "9px 18px", borderRadius: 10, border: "none", cursor: "pointer",
              fontWeight: active ? 700 : 500, fontSize: 14,
              background: active ? (dark ? tab.activeBgDark : tab.activeBgLight) : (dark ? "#374151" : "#f3f4f6"),
              color: active ? (dark ? tab.activeDark : tab.activeLight) : (dark ? "#9ca3af" : "#6b7280"),
              transition: "all 0.15s",
            }}>
              {tab.icon}{tab.label}
            </button>
          );
        })}
      </div>

      <div style={{ background: cardBg, borderRadius: 16, border: `1px solid ${border}`, overflow: "hidden", boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.25)" : "0 2px 12px rgba(0,0,0,0.04)" }}>

        {/* Toolbar: search + filters */}
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${border}`, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {/* Search */}
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 180 }}>
            <Search size={15} color={textSecondary} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              placeholder={activeTab === "trees" ? "Search trees…" : activeTab === "fish" ? "Search fish…" : activeTab === "water" ? "Search locations…" : activeTab === "flagged" ? "Search flagged…" : "Search names…"}
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", padding: "9px 14px 9px 36px", borderRadius: 9, border: `1px solid ${border}`, background: inputBg, color: textPrimary, fontSize: 14, outline: "none", boxSizing: "border-box" }}
            />
          </div>

          {/* Habitat filter (trees or fish) */}
          {(activeTab === "trees" || activeTab === "fish") && (
            <select value={habitatFilter} onChange={e => setHabitatFilter(e.target.value)}
              style={{ padding: "9px 12px", borderRadius: 9, border: `1px solid ${border}`, background: inputBg, color: textPrimary, fontSize: 14, outline: "none", cursor: "pointer" }}>
              {HABITATS.map(h => <option key={h} value={h}>{h === "All" ? "All habitats" : h}</option>)}
            </select>
          )}

          {/* Type filter (locations only) */}
          {activeTab === "locations" && (
            <select value={locationTypeFilter} onChange={e => setLocationTypeFilter(e.target.value as any)}
              style={{ padding: "9px 12px", borderRadius: 9, border: `1px solid ${border}`, background: inputBg, color: textPrimary, fontSize: 14, outline: "none", cursor: "pointer" }}>
              <option value="all">All types</option>
              <option value="pond">Ponds only</option>
              <option value="tree">Tree locations only</option>
            </select>
          )}

          <span style={{ marginLeft: "auto", fontSize: 13, color: textSecondary, fontWeight: 500, whiteSpace: "nowrap" }}>
            {activeData.length} {activeTab === "trees" ? "species" : activeTab === "fish" ? "species" : activeTab === "water" ? "readings" : activeTab === "flagged" ? "flagged" : "locations"}
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: "center", color: textSecondary }}>Loading…</div>
        ) : error ? (
          <div style={{ padding: 48, textAlign: "center", color: "#ef4444" }}>
            <AlertCircle size={28} style={{ marginBottom: 8 }} /><div>{error}</div>
          </div>
        ) : activeData.length === 0 ? (
          <div style={{ padding: 48, textAlign: "center", color: textSecondary }}>No entries found.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            {activeTab === "trees"     && <TreesTable />}
            {activeTab === "fish"      && <FishTable />}
            {activeTab === "water"     && <WaterTable />}
            {activeTab === "locations" && <LocationsTable />}
            {activeTab === "flagged"   && <FlaggedTable />}
          </div>
        )}
      </div>
    </div>
  );
};

// ── Shared td style ────────────────────────────────────────────────────────────
const tdStyle: React.CSSProperties = { padding: "13px 20px", verticalAlign: "middle" };

// ── Small helpers ──────────────────────────────────────────────────────────────
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => {
  const { dark } = useTheme();
  return (
    <div>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: dark ? "#9ca3af" : "#6b7280", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </label>
      {children}
    </div>
  );
};

const HabitatBadge = ({ habitat, dark }: { habitat: string; dark: boolean }) => {
  const map: Record<string, [string, string, string, string]> = {
    Forest:   ["#f0fdf4", "#16a34a", "#14532d", "#4ade80"],
    Riparian: ["#eff6ff", "#2563eb", "#1e3a5f", "#60a5fa"],
    Garden:   ["#fdf4ff", "#a21caf", "#3b0764", "#e879f9"],
    Lake:     ["#fff7ed", "#ea580c", "#431407", "#fb923c"],
    Pond:     ["#f0f9ff", "#0284c7", "#082f49", "#38bdf8"],
    Unknown:  ["#f3f4f6", "#6b7280", "#374151", "#9ca3af"],
  };
  const [bg, text, dbg, dtext] = map[habitat] ?? map.Unknown;
  return (
    <span style={{ display: "inline-block", padding: "3px 9px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: dark ? dbg : bg, color: dark ? dtext : text }}>
      {habitat || "Unknown"}
    </span>
  );
};

const PhBadge = ({ val, dark }: { val: number; dark: boolean }) => {
  if (!val || val <= 0) return <span style={{ color: dark ? "#9ca3af" : "#6b7280" }}>—</span>;
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: dark ? "#1e3a5f" : "#eff6ff",
      color: dark ? "#60a5fa" : "#2563eb",
    }}>{val.toFixed(1)}</span>
  );
};

const O2Badge = ({ val, dark }: { val: number; dark: boolean }) => {
  if (!val || val <= 0) return <span style={{ color: dark ? "#9ca3af" : "#6b7280" }}>—</span>;
  const ok = val >= 5;
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: ok ? (dark ? "#14532d" : "#f0fdf4") : (dark ? "#450a0a" : "#fef2f2"),
      color: ok ? (dark ? "#4ade80" : "#16a34a") : (dark ? "#f87171" : "#ef4444"),
    }}>{val.toFixed(1)}</span>
  );
};

const EditModal = ({ title, onClose, onSave, saving, children }: {
  title: string; onClose: () => void; onSave: () => void; saving: boolean; children: React.ReactNode;
}) => {
  const { dark } = useTheme();
  const border = dark ? "#374151" : "#e5e7eb";
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: dark ? "#1f2937" : "#fff", borderRadius: 16, padding: "28px 28px 24px",
        width: 460, maxWidth: "90vw", boxShadow: "0 24px 64px rgba(0,0,0,0.3)",
        border: `1px solid ${border}`, display: "flex", flexDirection: "column", gap: 16,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontWeight: 700, fontSize: 17, color: dark ? "#f9fafb" : "#111" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: dark ? "#9ca3af" : "#6b7280", padding: 4 }}><X size={18} /></button>
        </div>
        {children}
        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", borderRadius: 9, border: `1px solid ${border}`, background: "transparent", color: dark ? "#9ca3af" : "#6b7280", cursor: "pointer", fontSize: 14, fontWeight: 500 }}>
            Cancel
          </button>
          <button onClick={onSave} disabled={saving} style={{ flex: 1, padding: "10px", borderRadius: 9, border: "none", background: saving ? "#22c55e" : "#2563eb", color: "#fff", cursor: saving ? "default" : "pointer", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "background 0.2s" }}>
            {saving ? <><Check size={15} /> Saved</> : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataManagement;
