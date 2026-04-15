import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';
import styles from './FishScreen.module.css';

export default function AddFishScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();
  const [emoji, setEmoji] = useState('🐟');
  const [name, setName] = useState('');
  const [scientific, setScientific] = useState('');
  const [size, setSize] = useState('');
  const [habitat, setHabitat] = useState('');
  const [conservation, setConservation] = useState('');
  const [description, setDescription] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const newFish = {
      id: Date.now(),
      emoji: emoji || '🐟',
      name: name || 'Unnamed',
      scientific: scientific || '',
      size: size || '—',
      habitat: habitat || '—',
      conservation: conservation || '—',
      sightings: 0,
      status: 'Novo registo',
      description: description || '',
    };

    try {
      const raw = localStorage.getItem('customFish');
      const arr = raw ? JSON.parse(raw) : [];
      arr.push(newFish);
      localStorage.setItem('customFish', JSON.stringify(arr));
    } catch (err) {
      console.error('failed to save custom fish', err);
    }

    // navigate back to list
    navigate('/fish');
  }

  return (
    <div className={styles.screen}>
      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate(-1)} aria-label={strings.backButton}>←</button>
        <span className="screen-title">{strings.addFishTitle}</span>
      </div>

      <div className={styles.body}>
        <form className={styles.addForm} onSubmit={handleSubmit}>
          <label>
            {strings.addFishEmojiLabel}
            <input value={emoji} onChange={e => setEmoji(e.target.value)} maxLength={2} />
          </label>
          <label>
            {strings.addFishNameLabel}
            <input value={name} onChange={e => setName(e.target.value)} required />
          </label>
          <label>
            {strings.addFishScientificLabel}
            <input value={scientific} onChange={e => setScientific(e.target.value)} />
          </label>
          <label>
            {strings.addFishSizeLabel}
            <input value={size} onChange={e => setSize(e.target.value)} />
          </label>
          <label>
            {strings.addFishHabitatLabel}
            <input value={habitat} onChange={e => setHabitat(e.target.value)} />
          </label>
          <label>
            {strings.addFishConservationLabel}
            <input value={conservation} onChange={e => setConservation(e.target.value)} />
          </label>
          <label>
            {strings.addFishDescriptionLabel}
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} />
          </label>

          <div className={styles.formActions}>
            <button type="button" onClick={() => navigate(-1)} className={styles.cancelBtn}>{strings.addFishCancel}</button>
            <button type="submit" className={styles.submitBtn}>{strings.addFishSave}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
