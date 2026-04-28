// src/screens/ExploreScreen.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft, IconExpand } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import ArboretumMap from '../components/ArboretumMap';
import styles from './ExploreScreen.module.css';

function emojiForType(type) {
  const t = (type ?? '').toLowerCase();
  if (t.includes('water') || t.includes('pond') || t.includes('wetland') || t.includes('river')) return '💧';
  if (t.includes('tree') || t.includes('forest') || t.includes('garden')) return '🌳';
  if (t.includes('trail') || t.includes('path')) return '🥾';
  return '📍';
}

export default function ExploreScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();
  const [mapFullscreen, setMapFullscreen] = useState(false);
  const [locations, setLocations] = useState(null);

  useEffect(() => {
    fetch('/api/arboretum/locations')
      .then(res => res.ok ? res.json() : Promise.reject(`HTTP ${res.status}`))
      .then(data => {
        if (Array.isArray(data)) {
          setLocations(data.map(loc => ({
            id:    loc.locationID ?? loc.id,
            pos:   [loc.latitude ?? loc.lat, loc.longitude ?? loc.lng],
            emoji: loc.emoji ?? emojiForType(loc.type ?? loc.locationType ?? ''),
            name:  loc.name ?? loc.locationName ?? '',
            desc:  loc.description ?? loc.desc ?? '',
          })));
        }
      })
      .catch(err => console.error('Failed to fetch locations:', err));
  }, []);

  return (
    <div className={styles.screen}>

      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate('/')} aria-label={strings.backButton}>
          <IconChevronLeft />
        </button>
        <span className="screen-title">{strings.exploreTitle}</span>
      </div>

      <div className="scroll-area">

        {/* About */}
        <div className="card">
          <div className="card-label">{strings.exploreAboutLabel}</div>
          <div className="card-heading">{strings.exploreAboutHeading}</div>
          <p className="card-body">{strings.exploreAboutBody}</p>
          <div className="stat-row">
            <div className="stat-pill">
              <div className="stat-num">100+</div>
              <div className="stat-lbl">{strings.exploreStatsAcres}</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">3000+</div>
              <div className="stat-lbl">{strings.exploreStatsSpecies}</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">1977</div>
              <div className="stat-lbl">{strings.exploreStatsFounded}</div>
            </div>
          </div>
        </div>

        {/* Interactive map */}
        <div className="card">
          <div className={styles.mapCardHeader}>
            <div className="card-label">{strings.exploreLocationLabel}</div>
            <button
              className={styles.expandBtn}
              onClick={() => setMapFullscreen(true)}
              aria-label="Open map fullscreen"
            >
              <IconExpand size={16} color="#1a6b45" />
              <span>Full screen</span>
            </button>
          </div>
          <div className={styles.mapWrap}>
            {!mapFullscreen && <ArboretumMap locations={locations} />}
          </div>
        </div>

        {/* Trees */}
        <div className="card">
          <div className="card-label">{strings.exploreTreesLabel}</div>
          <p className="card-body">{strings.exploreTreesBody}</p>
          <div className="tag-row">
            {['Quercus robur','Acer saccharum','Betula papyrifera','Pinus strobus','Fagus grandifolia','Thuja occidentalis'].map(t => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        </div>

        {/* Water health */}
        <div className="card">
          <div className="card-label">{strings.exploreWaterLabel}</div>
          <div className="card-heading">{strings.exploreWaterHeading}</div>
          <p className="card-body">{strings.exploreWaterBody}</p>
          <div className="stat-row">
            <div className="stat-pill">
              <div className="stat-num">7.4</div>
              <div className="stat-lbl">{strings.exploreWaterPhLabel}</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">8.2</div>
              <div className="stat-lbl">{strings.exploreWaterOxygenLabel}</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">14°C</div>
              <div className="stat-lbl">{strings.exploreWaterTempLabel}</div>
            </div>
          </div>
        </div>

        {/* Wildlife */}
        <div className="card">
          <div className="card-label">{strings.exploreWildlifeLabel}</div>
          <p className="card-body">{strings.exploreWildlifeBody}</p>
          <div className="tag-row">
            {strings.exploreWildlifeTags.map(t => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        </div>

      </div>

      {/* Fullscreen map overlay */}
      {mapFullscreen && (
        <div className={styles.fullscreenOverlay}>
          <button
            className={styles.fullscreenBack}
            onClick={() => setMapFullscreen(false)}
            aria-label="Close fullscreen map"
          >
            <IconChevronLeft size={20} color="#1a3d2b" />
            <span>Back</span>
          </button>
          <div className={styles.fullscreenMap}>
            <ArboretumMap locations={locations} />
          </div>
        </div>
      )}

    </div>
  );
}
