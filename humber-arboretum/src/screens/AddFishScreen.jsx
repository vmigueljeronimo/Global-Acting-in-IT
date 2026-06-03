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
  const [name, setName] = useState('');
  const [scientific, setScientific] = useState('');
  const [size, setSize] = useState('');
  const [habitat, setHabitat] = useState('');
  const [conservation, setConservation] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      let uploadedFileName = null;
      const file = fileInputRef.current?.files?.[0];
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        const uploadRes = await fetch('/api/pictures/', {
          method: 'POST',
          body: formData,
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          uploadedFileName = uploadData.fileName || uploadData.FileName;
        } else {
          console.error('Failed to upload picture');
        }
      }

      const res = await fetch('/api/arboretum/fish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commonName: name.trim() || 'Unnamed',
          scientificName: scientific.trim(),
          description: description.trim(),
          habitatType: habitat.trim(),
          typeID: 0,
          imageFileName: uploadedFileName,
        }),
      });

      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      navigate('/fish');
    } catch (err) {
      console.error('Failed to save fish:', err);
      setError('Could not save. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
                onClick={() => setImagePreview(null)}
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

          {error && <p className={styles.errorMsg}>{error}</p>}

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate(-1)} disabled={submitting}>
              {strings.addFishCancel}
            </button>
            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Saving…' : strings.addFishSave}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
