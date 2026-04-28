import { useState, useEffect } from 'react';

export interface TreeSpecies {
  id: number;
  name: string;
  scientific: string;
  habitat: string;
  description: string;
}

export interface TreeMapPin {
  id: number;
  name: string;
  pos: [number, number];
}

export interface UseTreeDataReturn {
  species: TreeSpecies[];
  mapPins: TreeMapPin[];
  habitatCounts: Record<string, number>;
  loading: boolean;
}

export function useTreeData(): UseTreeDataReturn {
  const [species, setSpecies] = useState<TreeSpecies[]>([]);
  const [mapPins, setMapPins] = useState<TreeMapPin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/arboretum/trees').then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`)),
      fetch('/api/arboretum/elements').then(r => r.ok ? r.json() : []),
    ])
      .then(([treesData, elementsData]) => {
        if (Array.isArray(treesData)) {
          setSpecies(treesData.map((t: any) => ({
            id: t.speciesID,
            name: t.commonName,
            scientific: t.scientificName,
            habitat: t.habitatType || 'Unknown',
            description: t.description,
          })));
        }
        if (Array.isArray(elementsData)) {
          setMapPins(
            elementsData
              .filter((el: any) => !el.elementName?.toLowerCase().includes('pond'))
              .map((el: any) => ({
                id: el.elementID,
                name: el.elementName,
                pos: [Number(el.latitude), Number(el.longitude)] as [number, number],
              }))
          );
        }
      })
      .catch(err => console.error('Failed to fetch tree data:', err))
      .finally(() => setLoading(false));
  }, []);

  const habitatCounts = species.reduce<Record<string, number>>((acc, s) => {
    acc[s.habitat] = (acc[s.habitat] ?? 0) + 1;
    return acc;
  }, {});

  return { species, mapPins, habitatCounts, loading };
}
