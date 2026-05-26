import { useState, useEffect, useMemo, useCallback } from 'react';

export interface Pond {
  id: number;
  name: string;
  section: string;
  type: string;
  desc: string;
  pos: [number, number] | null;
  ph: number | null;
  oxygen: number | null;
  temp: number | null;
  airTemp: number | null;
  turbidity: number | null;
  humidity: number | null;
  waterLevel: number | null;
}

export interface WaterStats {
  avgPh: number | null;
  avgO2: number | null;
  avgTemp: number | null;
  avgAirTemp: number | null;
  avgTurbidity: number | null;
  avgHumidity: number | null;
  avgWaterLevel: number | null;
  total: number;
}

export interface UseWaterDataReturn {
  ponds: Pond[];
  alerts: any[];
  stats: WaterStats | null;
  loading: boolean;
  refresh: () => void;
}

export function useWaterData(): UseWaterDataReturn {
  const [ponds, setPonds] = useState<Pond[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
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
              // Now that we have historical logs, we find the LATEST indicator for this element
              const readings = indicators
                .filter((ind: any) => ind.elementID === el.id)
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

              const matched = readings[0]; // Latest entry

              return {
                id: el.id,
                name: el.name,
                section: '',
                type: 'Monitored',
                desc: '',
                pos: el.pos,
                ph:         matched && matched.phValue > 0               ? matched.phValue               : null,
                oxygen:     matched && matched.airQualityValue > 0       ? matched.airQualityValue       : null,
                temp:       matched && matched.waterTemperatureValue > 0 ? matched.waterTemperatureValue : null,
                airTemp:    matched && matched.airTemperatureValue > 0   ? matched.airTemperatureValue   : null,
                turbidity:  matched && matched.turbidityValue > 0        ? matched.turbidityValue        : null,
                humidity:   matched && matched.humidityValue > 0         ? matched.humidityValue         : null,
                waterLevel: matched && matched.waterLevelValue > 0       ? matched.waterLevelValue       : null,
              };
            });
            setPonds(newPonds);
          });
      })
      .catch(err => console.error('Failed to fetch water elements/indicators:', err));

    const alertsReq = fetch('/api/monitoring/alerts')
      .then(res => res.ok ? res.json() : [])
      .then(data => setAlerts(Array.isArray(data) ? data : []))
      .catch(err => console.error('Failed to fetch alerts:', err));

    return Promise.all([elementsReq, alertsReq]);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchData().finally(() => setLoading(false));

    // Set up 10-second refresh interval
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchData]);

  const stats = useMemo((): WaterStats | null => {
    if (ponds.length === 0) return null;
    const withPh         = ponds.filter(p => p.ph         !== null);
    const withO2         = ponds.filter(p => p.oxygen     !== null);
    const withTemp       = ponds.filter(p => p.temp       !== null);
    const withAirTemp    = ponds.filter(p => p.airTemp    !== null);
    const withTurbidity  = ponds.filter(p => p.turbidity  !== null);
    const withHumidity   = ponds.filter(p => p.humidity   !== null);
    const withWaterLevel = ponds.filter(p => p.waterLevel !== null);

    return {
      avgPh:         withPh.length         > 0 ? withPh.reduce((s, p)         => s + p.ph!,         0) / withPh.length         : null,
      avgO2:         withO2.length         > 0 ? withO2.reduce((s, p)         => s + p.oxygen!,     0) / withO2.length         : null,
      avgTemp:       withTemp.length       > 0 ? withTemp.reduce((s, p)       => s + p.temp!,       0) / withTemp.length       : null,
      avgAirTemp:    withAirTemp.length    > 0 ? withAirTemp.reduce((s, p)    => s + p.airTemp!,    0) / withAirTemp.length    : null,
      avgTurbidity:  withTurbidity.length  > 0 ? withTurbidity.reduce((s, p)  => s + p.turbidity!,  0) / withTurbidity.length  : null,
      avgHumidity:   withHumidity.length   > 0 ? withHumidity.reduce((s, p)   => s + p.humidity!,   0) / withHumidity.length   : null,
      avgWaterLevel: withWaterLevel.length > 0 ? withWaterLevel.reduce((s, p) => s + p.waterLevel!, 0) / withWaterLevel.length : null,
      total: ponds.length,
    };
  }, [ponds]);

  return { ponds, alerts, stats, loading, refresh: fetchData };
}
