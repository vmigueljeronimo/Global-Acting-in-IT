// src/screens/AddFishScreen.jsx
import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';
import styles from './AddFishScreen.module.css';

export default function AddFishScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();
  const fileInputRef = useRef(null);

  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [name, setName] = useState('');
  const [scientific, setScientific] = useState('');
  const [size, setSize] = useState('');
  const [habitat, setHabitat] = useState('');
  const [conservation, setConservation] = useState('');
  const [description, setDescription] = useState('');

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setImagePreview(preview);

    // Convert to base64 for localStorage persistence
    const reader = new FileReader();
    reader.onload = ev => setImageBase64(ev.target.result);
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newFish = {
      id: Date.now(),
      image: imageBase64 || null,
      emoji: '🐟',
      name: name || 'Unnamed',
      scientific: scientific || '',
      size: size || '—',
      habitat: habitat || '—',
      conservation: conservation || '—',
      sightings: 0,
      status: 'New record',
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

    navigate('/fish');
  }

  return (
    <div className={styles.screen}>
      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate(-1)} aria-label={strings.backButton}>
          ←
        </button>
        <span className="screen-title">{strings.addFishTitle}</span>
      </div>

      <div className="scroll-area">
        <form onSubmit={handleSubmit}>

          {/* Photo picker */}
          <div className={styles.photoSection}>
            <button
              type="button"
              className={styles.photoBtn}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Choose photo"
            >
              {imagePreview
                ? <img src={imagePreview} alt="Preview" className={styles.photoPreview} />
                : <div className={styles.photoPlaceholder}>
                    <span className={styles.photoIcon}>📷</span>
                    <span className={styles.photoHint}>{strings.addFishPhotoHint ?? 'Tap to add photo'}</span>
                  </div>
              }
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className={styles.hiddenInput}
              aria-hidden="true"
            />
            {imagePreview && (
              <button
                type="button"
                className={styles.removePhotoBtn}
                onClick={() => { setImagePreview(null); setImageBase64(null); }}
              >
                {strings.addFishRemovePhoto ?? 'Remove photo'}
              </button>
            )}
          </div>

          {/* Text fields */}
          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{strings.addFishNameLabel}</span>
              <input
                className={styles.input}
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="e.g. Rainbow Trout"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{strings.addFishScientificLabel}</span>
              <input
                className={styles.input}
                value={scientific}
                onChange={e => setScientific(e.target.value)}
                placeholder="e.g. Oncorhynchus mykiss"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{strings.addFishSizeLabel}</span>
              <input
                className={styles.input}
                value={size}
                onChange={e => setSize(e.target.value)}
                placeholder="e.g. 30–76 cm"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{strings.addFishHabitatLabel}</span>
              <input
                className={styles.input}
                value={habitat}
                onChange={e => setHabitat(e.target.value)}
                placeholder="e.g. Cold rivers"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{strings.addFishConservationLabel}</span>
              <input
                className={styles.input}
                value={conservation}
                onChange={e => setConservation(e.target.value)}
                placeholder="e.g. LC, VU, EN"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>{strings.addFishDescriptionLabel}</span>
              <textarea
                className={styles.input}
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe the species…"
              />
            </label>
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate(-1)}>
              {strings.addFishCancel}
            </button>
            <button type="submit" className={styles.submitBtn}>
              {strings.addFishSave}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
