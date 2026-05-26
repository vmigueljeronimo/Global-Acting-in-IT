// src/screens/ExploreScreen.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft, IconExpand } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import ArboretumMap from '../components/ArboretumMap';
import styles from './ExploreScreen.module.css';

export default function ExploreScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();
  const [mapFullscreen, setMapFullscreen] = useState(false);
  const [locations, setLocations] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/arboretum/elements').then(res => res.ok ? res.json() : []),
      fetch('/api/monitoring/indicators').then(res => res.ok ? res.json() : [])
    ])
    .then(([elementsData, indicatorData]) => {
      setLocations(Array.isArray(elementsData) ? elementsData.map(el => ({
        id:    el.elementID,
        pos:   [Number(el.latitude), Number(el.longitude)],
        emoji: '📍',
        name:  el.elementName ?? '',
        desc:  '',
      })) : []);
      setIndicators(Array.isArray(indicatorData) ? indicatorData : []);
    })
    .catch(err => console.error('Failed to fetch explore data:', err))
    .finally(() => setLoading(false));
  }, []);

  const waterStats = useMemo(() => {
    if (indicators.length === 0 || locations.length === 0) return { ph: '7.4', o2: '8.2', temp: '14°C' };

    const pondIds = locations
      .filter(loc => loc.name.toLowerCase().includes('pond'))
      .map(loc => loc.id);

    // Get latest reading for each pond
    const latestPerPond = pondIds.map(id => {
      return indicators
        .filter(ind => ind.elementID === id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
    }).filter(Boolean);

    if (latestPerPond.length === 0) return { ph: '—', o2: '—', temp: '—' };

    const avgPh = latestPerPond.reduce((sum, curr) => sum + curr.phValue, 0) / latestPerPond.length;
    const avgO2 = latestPerPond.reduce((sum, curr) => sum + curr.airQualityValue, 0) / latestPerPond.length;
    const avgTemp = latestPerPond.reduce((sum, curr) => sum + curr.waterTemperatureValue, 0) / latestPerPond.length;

    return {
      ph: avgPh.toFixed(1),
      o2: avgO2.toFixed(1),
      temp: `${Math.round(avgTemp)}°C`
    };
  }, [indicators, locations]);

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
              <div className="stat-num">{waterStats.ph}</div>
              <div className="stat-lbl">{strings.exploreWaterPhLabel}</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">{waterStats.o2}</div>
              <div className="stat-lbl">{strings.exploreWaterOxygenLabel}</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">{waterStats.temp}</div>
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
