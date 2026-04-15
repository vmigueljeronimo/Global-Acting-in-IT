// src/screens/ExploreScreen.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import styles from './ExploreScreen.module.css';

export default function ExploreScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();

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

        {/* Map placeholder */}
        <div className="card">
          <div className="card-label">{strings.exploreLocationLabel}</div>
          <div className={styles.mapPlaceholder}>{strings.exploreMapPlaceholder}</div>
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
    </div>
  );
}
