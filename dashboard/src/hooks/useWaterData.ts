import { useState, useEffect, useMemo } from 'react';

export interface Pond {
  name: string;
  section: string;
  type: string;
  desc: string;
  pos: [number, number] | null;
  ph: number | null;
  oxygen: number | null;
  temp: number | null;
  turbidity: number | null;
}

export interface WaterStats {
  avgPh: number | null;
  avgO2: number | null;
  avgTemp: number | null;
  avgTurbidity: number | null;
  total: number;
}

export interface UseWaterDataReturn {
  ponds: Pond[];
  alerts: any[];
  stats: WaterStats | null;
  loading: boolean;
}

export function useWaterData(): UseWaterDataReturn {
  const [ponds, setPonds] = useState<Pond[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const elementsReq = fetch('/api/arboretum/elements')
      .then(r => r.ok ? r.json() : [])
      .then((elements: any[]) => {
        const pondEls = elements
          .filter((el: any) => el.elementName?.toLowerCase().includes('pond'))
          .map((el: any) => ({
            id: el.elementID,
            name: el.elementName,
            pos: [Number(el.latitude), Number(el.longitude)] as [number, number],
          }));

        return fetch('/api/monitoring/indicators')
          .then(r => r.ok ? r.json() : [])
          .then((indicators: any[]) => {
            const newPonds: Pond[] = pondEls.map(el => {
              const matched = indicators.find((ind: any) => {
                const firstSensor = ind.iotSensors?.[0];
                if (firstSensor?.elementID === el.id) return true;
                return ind.kpiCategory?.toLowerCase() === el.name.toLowerCase();
              });
              return {
                name: el.name,
                section: '',
                type: 'Monitored',
                desc: '',
                pos: el.pos,
                ph:        matched && matched.phValue > 0          ? matched.phValue          : null,
                oxygen:    matched && matched.airQualityValue > 0  ? matched.airQualityValue  : null,
                temp:      matched && matched.temperatureValue > 0 ? matched.temperatureValue : null,
                turbidity: matched && matched.turbidityValue > 0   ? matched.turbidityValue   : null,
              };
            });
            setPonds(newPonds);
          });
      })
      .catch(err => console.error('Failed to fetch water data:', err));

    const alertsReq = fetch('/api/monitoring/alerts')
      .then(res => res.ok ? res.json() : [])
      .then(data => setAlerts(Array.isArray(data) ? data : []))
      .catch(() => {});

    Promise.all([elementsReq, alertsReq]).finally(() => setLoading(false));
  }, []);

  const stats = useMemo((): WaterStats | null => {
    if (ponds.length === 0) return null;
    const withPh       = ponds.filter(p => p.ph        !== null);
    const withO2       = ponds.filter(p => p.oxygen    !== null);
    const withTemp     = ponds.filter(p => p.temp      !== null);
    const withTurbidity = ponds.filter(p => p.turbidity !== null);

    return {
      avgPh:        withPh.length        > 0 ? withPh.reduce((s, p)        => s + p.ph!,        0) / withPh.length        : null,
      avgO2:        withO2.length        > 0 ? withO2.reduce((s, p)        => s + p.oxygen!,    0) / withO2.length        : null,
      avgTemp:      withTemp.length      > 0 ? withTemp.reduce((s, p)      => s + p.temp!,      0) / withTemp.length      : null,
      avgTurbidity: withTurbidity.length > 0 ? withTurbidity.reduce((s, p) => s + p.turbidity!, 0) / withTurbidity.length : null,
      total: ponds.length,
    };
  }, [ponds]);

  return { ponds, alerts, stats, loading };
}
