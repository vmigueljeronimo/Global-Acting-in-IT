// src/screens/HomeScreen.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IconSettings, IconFish, IconComingSoon } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import styles from './HomeScreen.module.css';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();

  return (
    <div className={styles.screen}>

      {/* Top bar */}
      <div className={styles.topBar}>
        <img src="/humber-logo.png" alt="Humber Arboretum" className={styles.logoBadge} />
        <button
          className={styles.settingsBtn}
          onClick={() => navigate('/settings')}
          aria-label={strings.openSettings}
        >
          <IconSettings size={22} />
        </button>
      </div>

      {/* Hero */}
      <div className={styles.hero}>
        <h1 className={styles.title}>
          {strings.homeTitle.split('\n').map((line, index) => (
            <React.Fragment key={index}>
              {line}
              {index < strings.homeTitle.split('\n').length - 1 && <br />}
            </React.Fragment>
          ))}
        </h1>
        <p className={styles.subtitle}>{strings.homeSubtitle}</p>
        <button
          className={styles.startBtn}
          onClick={() => navigate('/explore')}
        >
          {strings.startExploring}
        </button>
      </div>

      {/* Bottom nav */}
      <div className={styles.bottomNav}>
        <button
          className={styles.primaryNav}
          onClick={() => navigate('/fish')}
          aria-label={strings.aquaticLife}
        >
          <IconFish size={30} color="#fff" />
          <span>{strings.aquaticLife}</span>
        </button>
        <button
          className={styles.secondaryNav}
          onClick={() => navigate('/reports')}
          aria-label={strings.reportsLabel || 'Reports'}
        >
          <IconComingSoon size={16} color="#5a8a6e" />
          <span>{strings.reportsLabel || 'Reports'}</span>
        </button>
      </div>

    </div>
  );
}
