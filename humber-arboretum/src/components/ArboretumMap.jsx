// src/components/ArboretumMap.jsx
import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './ArboretumMap.module.css';

const CENTER   = [43.7274, -79.6061];
const ZOOM     = 15;

// Approximate boundary of the Humber Arboretum grounds
const ARB_BOUNDARY = [
  [43.7315, -79.6115],
  [43.7330, -79.6085],
  [43.7318, -79.6035],
  [43.7288, -79.6008],
  [43.7255, -79.6008],
  [43.7228, -79.6032],
  [43.7218, -79.6072],
  [43.7232, -79.6110],
  [43.7268, -79.6128],
];

// Huge rectangle that covers the entire visible world — used as the outer ring
// of the "donut" mask so everything outside the arboretum gets the grey overlay
const WORLD = [[-90, -180], [-90, 180], [90, 180], [90, -180]];

// Restrict panning so users can't wander far from the site
const MAX_BOUNDS = L.latLngBounds([43.716, -79.619], [43.738, -79.596]);

const POIS = [
  { id: 1, pos: [43.7274, -79.6061], emoji: '🌳', name: 'Humber Arboretum',   desc: 'Main arboretum grounds — 100+ acres of natural heritage' },
  { id: 2, pos: [43.7248, -79.6082], emoji: '🐟', name: 'Wetland Pond',        desc: 'Freshwater habitat supporting native fish & amphibians' },
  { id: 3, pos: [43.7290, -79.6075], emoji: '🌿', name: 'Native Meadow',       desc: 'Restored tallgrass prairie with 3000+ plant species' },
  { id: 4, pos: [43.7262, -79.6020], emoji: '🏛️', name: 'Visitor Centre',      desc: 'Start your arboretum visit here' },
  { id: 5, pos: [43.7235, -79.6050], emoji: '🥾', name: 'Trail Head',          desc: 'Access point for the river valley trail network' },
];

const TILES = {
  satellite: {
    url:         'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri — Source: Esri, USDA, USGS, AEX, GeoEye',
    label:       '🗺 Map',
  },
  street: {
    url:         'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    label:       '🛰 Satellite',
  },
};

function makeIcon(emoji) {
  return L.divIcon({
    html: `<div class="arb-marker">${emoji}</div>`,
    className: '',
    iconSize:   [36, 36],
    iconAnchor: [18, 18],
    popupAnchor:[0, -20],
  });
}

export default function ArboretumMap() {
  const [mode, setMode] = useState('satellite');
  const tile = TILES[mode];

  return (
    <div className={styles.wrapper}>
      <MapContainer
        center={CENTER}
        zoom={ZOOM}
        minZoom={14}
        maxZoom={18}
        maxBounds={MAX_BOUNDS}
        maxBoundsViscosity={1.0}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        scrollWheelZoom={false}
        attributionControl={true}
      >
        <TileLayer url={tile.url} attribution={tile.attribution} />

        {/* Grey mask — world rectangle with the arboretum cut out as a hole */}
        <Polygon
          positions={[WORLD, ARB_BOUNDARY]}
          pathOptions={{
            fillColor: '#6b7280',
            fillOpacity: 0.55,
            stroke: false,
          }}
        />

        {/* Green border tracing the arboretum edge */}
        <Polygon
          positions={ARB_BOUNDARY}
          pathOptions={{
            fill: false,
            color: '#1a6b45',
            weight: 2.5,
            opacity: 0.85,
            dashArray: '6 4',
          }}
        />

        <ZoomControl position="bottomleft" />

        {POIS.map(poi => (
          <Marker key={poi.id} position={poi.pos} icon={makeIcon(poi.emoji)}>
            <Popup className={styles.popup}>
              <div className={styles.popupInner}>
                <span className={styles.popupEmoji}>{poi.emoji}</span>
                <div>
                  <div className={styles.popupName}>{poi.name}</div>
                  <div className={styles.popupDesc}>{poi.desc}</div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <button
        className={styles.toggleBtn}
        onClick={() => setMode(m => m === 'satellite' ? 'street' : 'satellite')}
        aria-label="Toggle map layer"
      >
        {tile.label}
      </button>
    </div>
  );
}
