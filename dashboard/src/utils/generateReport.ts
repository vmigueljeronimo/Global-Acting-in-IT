import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type RGB = [number, number, number];
const PRIMARY: RGB = [22, 163, 74];   // green
const DANGER:  RGB = [239, 68, 68];   // red
const WARN:    RGB = [249, 115, 22];  // orange
const MUTED:   RGB = [107, 114, 128]; // grey

function header(doc: jsPDF) {
  // Green top bar
  doc.setFillColor(...PRIMARY);
  doc.rect(0, 0, 210, 18, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Humber Arboretum — Monitoring Report', 14, 12);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const now = new Date().toLocaleString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
  doc.text(`Generated: ${now}`, 196, 12, { align: 'right' });

  doc.setTextColor(0, 0, 0);
}

function sectionTitle(doc: jsPDF, text: string, y: number) {
  doc.setFillColor(240, 253, 244);
  doc.rect(10, y - 5, 190, 10, 'F');
  doc.setDrawColor(...PRIMARY);
  doc.setLineWidth(0.8);
  doc.line(10, y - 5, 10, y + 5);
  doc.setTextColor(...PRIMARY);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(text, 15, y + 1);
  doc.setTextColor(0, 0, 0);
  return y + 12;
}

function footer(doc: jsPDF) {
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(10, 287, 200, 287);
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text('Humber Arboretum Monitoring Dashboard', 14, 292);
    doc.text(`Page ${i} of ${pages}`, 196, 292, { align: 'right' });
  }
}

export async function generateReport() {
  // Fetch all data in parallel
  const [treesRes, indicatorsRes, alertsRes, elementsRes] = await Promise.all([
    fetch('/api/arboretum/trees').then(r => r.ok ? r.json() : []),
    fetch('/api/monitoring/indicators').then(r => r.ok ? r.json() : []),
    fetch('/api/monitoring/alerts').then(r => r.ok ? r.json() : []),
    fetch('/api/arboretum/elements').then(r => r.ok ? r.json() : []),
  ]);

  const trees: any[]      = Array.isArray(treesRes)      ? treesRes      : [];
  const indicators: any[] = Array.isArray(indicatorsRes) ? indicatorsRes : [];
  const alerts: any[]     = Array.isArray(alertsRes)     ? alertsRes     : [];
  const elements: any[]   = Array.isArray(elementsRes)   ? elementsRes   : [];

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  header(doc);

  let y = 28;

  // ── 1. Summary strip ──────────────────────────────────────────────────────
  const fieldKey: Record<string, string> = {
    pH: 'phValue', AirTemperature: 'airTemperatureValue',
    WaterTemperature: 'waterTemperatureValue', Humidity: 'humidityValue',
    DissolvedOxygen: 'airQualityValue', Turbidity: 'turbidityValue',
  };

  const triggeredAlerts = alerts.filter((a: any) => {
    const ind = a.analyticsIndicator;
    if (!ind || !a.sensorType) return false;
    const val = ind[fieldKey[a.sensorType]];
    return val > 0 && (val < a.minValue || val > a.maxValue);
  });

  const boxes = [
    { label: 'Tree Species',        value: String(trees.length),              color: PRIMARY },
    { label: 'Monitored Locations', value: String(elements.length),          color: [37, 99, 235] as RGB },
    { label: 'Water Readings',      value: String(indicators.length),        color: [14, 165, 233] as RGB },
    { label: 'Active Alerts',       value: String(triggeredAlerts.length),   color: (triggeredAlerts.length > 0 ? DANGER : PRIMARY) as RGB },
  ];

  const bw = 43, bh = 18, gap = 4, bx = 14;
  boxes.forEach((b, i) => {
    const x = bx + i * (bw + gap);
    doc.setFillColor(...b.color);
    doc.roundedRect(x, y, bw, bh, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(b.value, x + bw / 2, y + 9, { align: 'center' });
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(b.label, x + bw / 2, y + 14, { align: 'center' });
  });
  doc.setTextColor(0, 0, 0);
  y += bh + 10;

  // ── 2. Tree Species ───────────────────────────────────────────────────────
  y = sectionTitle(doc, 'Tree Species Catalogue', y);

  if (trees.length === 0) {
    doc.setFontSize(9); doc.setTextColor(...MUTED);
    doc.text('No tree species recorded.', 14, y); y += 8;
  } else {
    const habitatColors: Record<string, RGB> = {
      Forest: [22, 163, 74], Riparian: [14, 165, 233], Garden: [249, 115, 22],
    };
    autoTable(doc, {
      startY: y,
      head: [['Common Name', 'Scientific Name', 'Habitat', 'Description']],
      body: trees.map((t: any) => [
        t.commonName || '—',
        t.scientificName || '—',
        t.habitatType || '—',
        t.description || '—',
      ]),
      headStyles: { fillColor: PRIMARY, textColor: 255, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 35 },
        1: { fontStyle: 'italic', cellWidth: 40 },
        2: { cellWidth: 25 },
        3: { cellWidth: 'auto' },
      },
      didDrawCell: (data: any) => {
        if (data.section === 'body' && data.column.index === 2) {
          const habitat = data.cell.text[0];
          const rgb = habitatColors[habitat] ?? MUTED;
          doc.setFillColor(...rgb);
          doc.roundedRect(data.cell.x + 1, data.cell.y + 1.5, data.cell.width - 2, data.cell.height - 3, 2, 2, 'F');
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(7);
          doc.text(habitat, data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 1, { align: 'center' });
          doc.setTextColor(0, 0, 0);
        }
      },
      margin: { left: 14, right: 14 },
      alternateRowStyles: { fillColor: [249, 250, 251] },
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // ── 3. Monitored Locations ────────────────────────────────────────────────
  y = sectionTitle(doc, 'Arboretum Locations', y);

  if (elements.length === 0) {
    doc.setFontSize(9); doc.setTextColor(...MUTED);
    doc.text('No locations recorded.', 14, y); y += 8;
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Location Name', 'Latitude', 'Longitude', 'QR Token']],
      body: elements.map((el: any) => [
        el.elementName || '—',
        el.latitude != null ? Number(el.latitude).toFixed(6) : '—',
        el.longitude != null ? Number(el.longitude).toFixed(6) : '—',
        el.qrCodeToken || '—',
      ]),
      headStyles: { fillColor: [37, 99, 235] as RGB, textColor: 255, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 35 },
        2: { cellWidth: 35 },
        3: { cellWidth: 'auto' },
      },
      margin: { left: 14, right: 14 },
      alternateRowStyles: { fillColor: [249, 250, 251] },
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // ── 4. Water Quality ──────────────────────────────────────────────────────
  if (y > 240) { doc.addPage(); header(doc); y = 28; }
  y = sectionTitle(doc, 'Water Quality Readings', y);

  if (indicators.length === 0) {
    doc.setFontSize(9); doc.setTextColor(...MUTED);
    doc.text('No water quality data recorded.', 14, y); y += 8;
  } else {
    const phRange   = { min: 6.5, max: 8.5 };
    const tempRange = { min: 10,  max: 25 };
    const doRange   = { min: 5,   max: 12 };

    autoTable(doc, {
      startY: y,
      head: [['Location', 'pH', 'Air T', 'Water T', 'O₂', 'Humid', 'Turb', 'Recorded']],
      body: indicators.map((ind: any) => [
        ind.kpiCategory || '—',
        ind.phValue > 0 ? ind.phValue.toFixed(1) : '—',
        ind.airTemperatureValue > 0 ? ind.airTemperatureValue.toFixed(1) : '—',
        ind.waterTemperatureValue > 0 ? ind.waterTemperatureValue.toFixed(1) : '—',
        ind.airQualityValue > 0 ? ind.airQualityValue.toFixed(1) : '—',
        ind.humidityValue > 0 ? ind.humidityValue.toFixed(0) + '%' : '—',
        ind.turbidityValue > 0 ? ind.turbidityValue.toFixed(1) : '—',
        ind.timestamp ? new Date(ind.timestamp).toLocaleDateString('en-CA') : '—',
      ]),
      headStyles: { fillColor: [14, 165, 233] as RGB, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
      bodyStyles: { fontSize: 7 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 40 },
        1: { cellWidth: 12 }, 2: { cellWidth: 12 }, 3: { cellWidth: 12 },
        4: { cellWidth: 12 }, 5: { cellWidth: 14 }, 6: { cellWidth: 14 },
        7: { cellWidth: 'auto' },
      },
      didDrawCell: (data: any) => {
        if (data.section !== 'body') return;
        const val = parseFloat(data.cell.text[0]);
        if (isNaN(val) || data.cell.text[0] === '—') return;
        let warn = false;
        if (data.column.index === 1) warn = val < phRange.min || val > phRange.max;
        if (data.column.index === 3) warn = val < tempRange.min || val > tempRange.max;
        if (data.column.index === 4) warn = val < doRange.min;
        if (warn) {
          doc.setTextColor(...DANGER);
          doc.setFontSize(7.5);
          doc.setFont('helvetica', 'bold');
          doc.text(data.cell.text[0], data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 1, { align: 'center' });
          doc.setTextColor(0, 0, 0);
          doc.setFont('helvetica', 'normal');
        }
      },
      margin: { left: 14, right: 14 },
      alternateRowStyles: { fillColor: [240, 249, 255] },
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // ── 5. Active Alerts ──────────────────────────────────────────────────────
  if (y > 240) { doc.addPage(); header(doc); y = 28; }
  y = sectionTitle(doc, 'Active Alerts', y);

  if (triggeredAlerts.length === 0) {
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(14, y, 182, 10, 2, 2, 'F');
    doc.setTextColor(...PRIMARY);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('✓  All sensors are within normal operating ranges.', 20, y + 7);
    doc.setTextColor(0, 0, 0);
    y += 16;
  } else {
    const fieldLabel: Record<string, string> = {
      pH: 'pH', AirTemperature: 'Air Temp',
      WaterTemperature: 'Water Temp', Humidity: 'Humidity (%)',
      DissolvedOxygen: 'Dissolved O₂ (mg/L)', Turbidity: 'Turbidity (NTU)',
    };

    autoTable(doc, {
      startY: y,
      head: [['Location', 'Sensor', 'Reading', 'Safe Range', 'Status']],
      body: triggeredAlerts.map((a: any) => {
        const ind = a.analyticsIndicator;
        const val = ind ? ind[fieldKey[a.sensorType]] : null;
        const direction = val > a.maxValue ? 'Too High ▲' : 'Too Low ▼';
        return [
          ind?.kpiCategory || '—',
          fieldLabel[a.sensorType] || a.sensorType,
          val != null ? val.toFixed(1) : '—',
          `${a.minValue} – ${a.maxValue}`,
          direction,
        ];
      }),
      headStyles: { fillColor: DANGER, textColor: 255, fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 55 },
        1: { cellWidth: 40 }, 2: { cellWidth: 22 },
        3: { cellWidth: 30 }, 4: { cellWidth: 'auto' },
      },
      didDrawCell: (data: any) => {
        if (data.section === 'body' && data.column.index === 4) {
          const isHigh = data.cell.text[0].includes('▲');
          doc.setTextColor(...(isHigh ? DANGER : WARN));
          doc.setFontSize(8);
          doc.setFont('helvetica', 'bold');
          doc.text(data.cell.text[0], data.cell.x + 3, data.cell.y + data.cell.height / 2 + 1);
          doc.setTextColor(0, 0, 0);
          doc.setFont('helvetica', 'normal');
        }
      },
      margin: { left: 14, right: 14 },
      alternateRowStyles: { fillColor: [255, 242, 242] },
    });
  }

  footer(doc);

  const date = new Date().toISOString().slice(0, 10);
  doc.save(`arboretum-report-${date}.pdf`);
}
