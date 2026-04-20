// src/components/ArboretumMap.jsx
import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './ArboretumMap.module.css';

const CENTER   = [43.7274, -79.6061];
const ZOOM     = 15;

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
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
        scrollWheelZoom={false}
        attributionControl={true}
      >
        <TileLayer url={tile.url} attribution={tile.attribution} />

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
