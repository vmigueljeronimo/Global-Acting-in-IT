// src/screens/SettingsScreen.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import styles from './SettingsScreen.module.css';

function Toggle({ value, onChange }) {
  return (
    <button
      className={`${styles.toggle} ${value ? styles.on : ''}`}
      onClick={() => onChange(!value)}
      role="switch"
      aria-checked={value}
    />
  );
}

export default function SettingsScreen() {
  const navigate = useNavigate();
  const {
    brightness,
    setBrightness,
    language,
    setLanguage,
    languageLabel,
    unit,
    setUnit,
    unitLabel,
    notificationsEnabled,
    setNotificationsEnabled,
    offlineMode,
    setOfflineMode,
    reduceMotion,
    setReduceMotion,
    highContrast,
    setHighContrast,
    textSize,
    setTextSize,
    strings,
    languageOptions,
    unitOptions,
  } = useSettings();

  const TEXT_SIZE_OPTIONS = ['sm', 'md', 'lg'];
  const textSizeLabel = { sm: strings.textSizeSmall, md: strings.textSizeMedium, lg: strings.textSizeLarge };
  const textSizeIndex = TEXT_SIZE_OPTIONS.indexOf(textSize);

  const languageIndex = languageOptions.findIndex(item => item.code === language);
  const unitIndex = unitOptions.findIndex(item => item.code === unit);

  return (
    <div className={styles.screen}>

      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate('/')} aria-label={strings.settingsTitle}>
          <IconChevronLeft />
        </button>
        <span className="screen-title">{strings.settingsTitle}</span>
      </div>

      <div className="scroll-area">

        {/* Brightness */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.brightnessTitle}</span>
            <span className={styles.itemSub}>{strings.brightnessSub}</span>
          </div>
          <div className={styles.brightnessRow}>
            <span className={styles.sunIcon}>☀</span>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={brightness}
              onChange={e => setBrightness(Number(e.target.value))}
              className={styles.slider}
              aria-label={strings.brightnessTitle}
            />
            <span className={styles.brightnessValue}>{brightness}%</span>
          </div>
        </div>

        {/* Language */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.languageTitle}</span>
            <span className={styles.itemSub}>{strings.languageSub}</span>
          </div>
          <button
            className={styles.selectPill}
            onClick={() => {
              const nextIndex = (languageIndex + 1) % languageOptions.length;
              setLanguage(languageOptions[nextIndex].code);
            }}
          >
            {languageLabel}
          </button>
        </div>

        {/* Notifications */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.notificationsTitle}</span>
            <span className={styles.itemSub}>{strings.notificationsSub}</span>
          </div>
          <Toggle value={notificationsEnabled} onChange={setNotificationsEnabled} />
        </div>

        {/* Offline mode */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.offlineTitle}</span>
            <span className={styles.itemSub}>{strings.offlineSub}</span>
          </div>
          <Toggle value={offlineMode} onChange={setOfflineMode} />
        </div>

        {/* Units */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.unitsTitle}</span>
            <span className={styles.itemSub}>{strings.unitsSub}</span>
          </div>
          <button
            className={styles.selectPill}
            onClick={() => {
              const nextIndex = (unitIndex + 1) % unitOptions.length;
              setUnit(unitOptions[nextIndex].code);
            }}
          >
            {unitLabel}
          </button>
        </div>

        {/* Reduce Motion */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.reduceMotionTitle}</span>
            <span className={styles.itemSub}>{strings.reduceMotionSub}</span>
          </div>
          <Toggle value={reduceMotion} onChange={setReduceMotion} />
        </div>

        {/* High Contrast */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.highContrastTitle}</span>
            <span className={styles.itemSub}>{strings.highContrastSub}</span>
          </div>
          <Toggle value={highContrast} onChange={setHighContrast} />
        </div>

        {/* Text Size */}
        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <span className={styles.itemTitle}>{strings.textSizeTitle}</span>
            <span className={styles.itemSub}>{strings.textSizeSub}</span>
          </div>
          <button
            className={styles.selectPill}
            onClick={() => {
              const next = TEXT_SIZE_OPTIONS[(textSizeIndex + 1) % TEXT_SIZE_OPTIONS.length];
              setTextSize(next);
            }}
          >
            {textSizeLabel[textSize]}
          </button>
        </div>

        {/* App version */}
        <p className={styles.version}>{strings.appVersion}</p>

      </div>
    </div>
  );
}
