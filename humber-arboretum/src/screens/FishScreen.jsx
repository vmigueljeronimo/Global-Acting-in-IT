// src/screens/FishScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft, IconChevronRight, IconPlus, IconCamera } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import styles from './FishScreen.module.css';

// ── Fish photo — shows image or a tap-to-add placeholder ────────
function FishPhoto({ src, alt, onPickPhoto }) {
  const [errored, setErrored] = useState(false);
  const hasPhoto = src && !errored;

  return (
    <button
      className={styles.fishPhotoBtn}
      onClick={onPickPhoto}
      aria-label={hasPhoto ? 'Change photo' : 'Add photo'}
      type="button"
    >
      {hasPhoto
        ? <img src={src} alt={alt} className={styles.fishImg} onError={() => setErrored(true)} />
        : <div className={styles.fishPhotoPlaceholder}>
            <span className={styles.fishPhotoIcon}>📷</span>
            <span className={styles.fishPhotoHint}>Add photo</span>
          </div>
      }
    </button>
  );
}

// ── Main screen ─────────────────────────────────────────────────
export default function FishScreen() {
  const navigate = useNavigate();
  const { strings, reduceMotion } = useSettings();
  const [species, setSpecies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [index,   setIndex]   = useState(0);
  const [customFish, setCustomFish] = useState([]);
  const [infoOpen, setInfoOpen] = useState(false);
  const cardRef = useRef(null);
  const imageRef = useRef(null);
  const wrapperRef = useRef(null);
  const bgRef = useRef(null);
  const rippleRef = useRef(null);
  const lilyRef = useRef(null);
  const reedLeftRef = useRef(null);
  const reedRightRef = useRef(null);
  const fishShadowRef = useRef(null);
  const sunRef = useRef(null);

  // ref for the circle+dots group (moved as one foreground unit)
  const circleWrapRef = useRef(null);

  // touch/mouse swipe tracking
  const swipeStartX = useRef(null);
  const swipeStartY = useRef(null);
  const dragStartX  = useRef(null);

  // refs for animation state (no re-renders)
  const rafRef = useRef(null);
  const targetRef = useRef({ tx: 0, ty: 0 });
  const stateRef = useRef({ tx: 0, ty: 0 });

  // camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // per-fish custom photos stored in localStorage { [id]: base64 }
  const photoInputRef = useRef(null);
  const [customPhotos, setCustomPhotos] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fishPhotos') || '{}'); }
    catch { return {}; }
  });

  const allSpecies = [...species, ...customFish];
  const current = allSpecies[index] ?? allSpecies[0];

  // photo for the current fish: localStorage override → backend URL → null
  const currentPhoto = customPhotos[current?.id] || current?.image || null;

  async function handlePickPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/pictures/', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const fileName = data.fileName || data.FileName;
        const imageUrl = `/api/pictures/${fileName}`;

        // If this is a backend fish, update it via the PUT endpoint
        if (current._raw) {
          const updatedFish = { ...current._raw, imageFileName: fileName };
          try {
            const putRes = await fetch(`/api/arboretum/fish/${current.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedFish),
            });
            if (putRes.ok) {
              // Update the species array in state so the image updates naturally
              setSpecies(prev => prev.map(s => s.id === current.id ? { ...s, image: imageUrl, _raw: updatedFish } : s));
            } else {
              console.error('Server rejected the PUT request');
            }
          } catch (err) {
            console.error('Failed to update fish on backend', err);
          }
        }
        
        // Also update local storage cache for immediate feedback / custom fish
        const updated = { ...customPhotos, [current.id]: imageUrl };
        setCustomPhotos(updated);
        try { localStorage.setItem('fishPhotos', JSON.stringify(updated)); } catch {}
      } else {
        console.error('Failed to upload picture');
      }
    } catch (err) {
      console.error('Error uploading photo:', err);
    }
    
    e.target.value = '';
  }

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  function prev() { setIndex(i => (i - 1 + allSpecies.length) % allSpecies.length); }
  function next() { setIndex(i => (i + 1) % allSpecies.length); }

  function handleSwipeStart(e) {
    swipeStartX.current = e.touches[0].clientX;
    swipeStartY.current = e.touches[0].clientY;
  }

  function handleSwipeEnd(e) {
    if (swipeStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    const dy = e.changedTouches[0].clientY - swipeStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 48) {
      dx < 0 ? next() : prev();
    }
    swipeStartX.current = null;
    swipeStartY.current = null;
  }

  // Mouse drag (PC swipe equivalent)
  function handleDragStart(e) {
    if (e.button !== 0) return;
    dragStartX.current = e.clientX;
  }
  function handleDragMove(e) { /* just track — no visual drag needed */ }
  function handleDragEnd(e) {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 48) dx < 0 ? next() : prev();
  }

  // Load custom fish from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('customFish');
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr) && arr.length) setCustomFish(arr);
    } catch (err) {
      console.error('failed to load custom fish', err);
    }
  }, []);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // Fetch fish from backend
  useEffect(() => {
    fetch('/api/arboretum/fish')
      .then(res => res.ok ? res.json() : Promise.reject(`HTTP ${res.status}`))
      .then(data => {
        if (Array.isArray(data)) {
          setSpecies(data.map(f => ({
            id: f.speciesID,
            name: f.commonName,
            scientific: f.scientificName,
            description: f.description,
            habitat: f.habitatType ?? '',
            type: f.typeName ?? f.fishType ?? f.type ?? '',
            image: f.imageFileName ? `/api/pictures/${f.imageFileName}` : null,
            _raw: f,
          })));
        }
      })
      .catch(err => console.error('Failed to fetch fish from backend:', err))
      .finally(() => setLoading(false));
  }, []);

  async function startCamera() {
    if (!window.isSecureContext) {
      setCameraError('HTTPS required for camera');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera not supported in this browser');
      return;
    }
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access denied');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera found');
      } else {
        setCameraError('Camera unavailable');
      }
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraError(null);
  }

  async function toggleCamera() {
    if (cameraActive) { stopCamera(); return; }
    // Silently request iOS motion permission while we have a user gesture
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function')
        await DeviceOrientationEvent.requestPermission();
    } catch (_) { /* ignore */ }
    startCamera();
  }

  // ── 3D / parallax handlers ───────────────────────────────────
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const card = cardRef.current;
    const image = imageRef.current;
    const circleWrap = circleWrapRef.current;
    const bg = bgRef.current;
    const ripple = rippleRef.current;
    const lily = lilyRef.current;
    const reedL = reedLeftRef.current;
    const reedR = reedRightRef.current;
    const fishShadow = fishShadowRef.current;
    const sun = sunRef.current;
    if (!wrapper || !card || !image) return;
    if (reduceMotion) return;

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const maxTilt = 7;        // subtle rotation — translation is the star
    const maxTranslate = 34;  // enough to clearly feel on a phone

    function setTargetsFromPointer(normX, normY) {
      targetRef.current.tx = clamp(normY * maxTilt, -maxTilt, maxTilt);
      targetRef.current.ty = clamp(-normX * maxTilt, -maxTilt, maxTilt);
      targetRef.current.px = clamp(-normX * maxTranslate, -maxTranslate, maxTranslate);
      targetRef.current.py = clamp(-normY * maxTranslate, -maxTranslate, maxTranslate);
    }

    function onDeviceOrient(e) {
      const gamma = e.gamma || 0;
      const beta = e.beta || 0;
      const nx = clamp(gamma / 30, -1, 1);
      const ny = clamp(beta / 30, -1, 1);
      setTargetsFromPointer(nx, ny);
    }

    function onMouseMove(e) {
      const rect = wrapper.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = clamp((e.clientX - cx) / (rect.width / 2), -1, 1);
      const ny = clamp((e.clientY - cy) / (rect.height / 2), -1, 1);
      setTargetsFromPointer(nx, ny);
    }

    function onLeave() {
      targetRef.current = { tx: 0, ty: 0, px: 0, py: 0 };
    }

    function animate() {
      const s = stateRef.current;
      const t = targetRef.current;
      s.tx += (t.tx - s.tx) * 0.12;
      s.ty += (t.ty - s.ty) * 0.12;
      s.px = (s.px || 0) + ((t.px || 0) - (s.px || 0)) * 0.12;
      s.py = (s.py || 0) + ((t.py || 0) - (s.py || 0)) * 0.12;

      // Subtle global tilt for 3D depth cue
      wrapper.style.transform = `rotateX(${s.tx}deg) rotateY(${s.ty}deg)`;

      // ── Foreground: fish circle + dots float the most ──
      if (circleWrap) circleWrap.style.transform = `translate3d(${s.px}px, ${s.py}px, 0)`;
      // Circle itself pops in Z; emoji gets a tiny inner float
      card.style.transform = `translate3d(0, 0, 20px)`;
      image.style.transform = `translate3d(${s.px * 0.12}px, ${s.py * 0.12}px, 10px) scale(1.02)`;

      // ── Background layers ──
      if (bg) bg.style.transform = `translate3d(${s.px * 0.18}px, ${s.py * 0.18}px, 0px) scale(1.03)`;
      if (ripple) ripple.style.transform = `translate3d(${s.px * 0.08}px, ${s.py * 0.08}px, 0px) scale(1.01)`;
      if (lily) lily.style.transform = `translate3d(${s.px * -0.22}px, ${s.py * -0.22}px, 0px) rotate(${s.ty * 0.5}deg)`;
      if (reedL) reedL.style.transform = `translate3d(${s.px * -0.05}px, ${s.py * -0.02}px, 0px) rotate(${s.ty * 0.5}deg)`;
      if (reedR) reedR.style.transform = `translate3d(${s.px * 0.05}px, ${s.py * 0.02}px, 0px) rotate(${s.ty * -0.4}deg)`;
      if (fishShadow) fishShadow.style.transform = `translate3d(${s.px * 0.12}px, ${s.py * 0.12}px, 0px) scale(1.02)`;
      if (sun) sun.style.transform = `translate3d(${s.px * -0.06}px, ${s.py * -0.04}px, 0px)`;

      rafRef.current = requestAnimationFrame(animate);
    }

    function onKeyDown(e) {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); setIndex(i => (i - 1 + allSpecies.length) % allSpecies.length); }
      if (e.key === 'ArrowRight') { e.preventDefault(); setIndex(i => (i + 1) % allSpecies.length); }
    }

    wrapper.addEventListener('mousemove', onMouseMove);
    wrapper.addEventListener('mouseleave', onLeave);
    window.addEventListener('deviceorientation', onDeviceOrient, true);
    window.addEventListener('keydown', onKeyDown);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      wrapper.removeEventListener('mousemove', onMouseMove);
      wrapper.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('deviceorientation', onDeviceOrient, true);
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [index, allSpecies.length, reduceMotion]);

  return (
    <div className={styles.screen}>

      {/* Pond background — switches to live camera when active */}
      <div className={`${styles.pondBg} ${cameraActive ? styles.cameraMode : ''}`} aria-hidden="true">
        {/* Live camera video — always mounted so srcObject can be set before state updates */}
        <video
          ref={videoRef}
          className={styles.cameraVideo}
          autoPlay
          playsInline
          muted
          aria-hidden="true"
        />
        <div className={styles.water} ref={bgRef} />
        <div className={styles.sun} ref={sunRef} />
        <div className={styles.fishShadow} ref={fishShadowRef} />
        <div className={styles.ripple} ref={rippleRef} />
        <div className={styles.reedLeft} ref={reedLeftRef}>🌾</div>
        <div className={styles.reedRight} ref={reedRightRef}>🌾</div>
        <div className={styles.lily} ref={lilyRef}>🌿</div>
      </div>

      {/* Top bar */}
      <div className={`top-bar ${styles.topBar}`}>
        <button className="back-btn" onClick={() => navigate('/')} aria-label={strings.previousSpecies}>
          <IconChevronLeft />
        </button>
        <span className="screen-title">{strings.aquaticLife}</span>
        <button
          className={`${styles.cameraBtn} ${cameraActive ? styles.cameraBtnActive : ''}`}
          onClick={toggleCamera}
          aria-label={cameraActive ? 'Stop camera' : 'Start camera'}
          aria-pressed={cameraActive}
        >
          <IconCamera size={20} color={cameraActive ? '#ffffff' : '#1a6b45'} />
        </button>
      </div>

      {/* Camera error toast */}
      {cameraError && (
        <div className={styles.cameraErrorToast} role="alert">
          {cameraError}
        </div>
      )}

      <div
        className={styles.body}
        onTouchStart={handleSwipeStart}
        onTouchEnd={handleSwipeEnd}
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
      >

        {loading && (
          <div className={styles.emptyState}>Loading fish data…</div>
        )}

        {!loading && allSpecies.length === 0 && (
          <div className={styles.emptyState}>No fish data available from the server.</div>
        )}

        {!loading && allSpecies.length > 0 && (
          <>
            {/* Arrows live here — completely outside the 3D centerWrap */}
            <div className={styles.navRow}>
              <button
                className={styles.circleNav}
                onClick={prev}
                aria-label={strings.previousSpecies}
              >
                <IconChevronLeft size={16} color="#1a6b45" />
              </button>

              {/* 3D parallax container */}
              <div className={styles.centerWrap} ref={wrapperRef}>
                <div className={styles.centerArea}>
                  <div className={styles.circleWrap} ref={circleWrapRef}>
                    <p className={styles.fishName}>{current.name}</p>
                    <div className={styles.circle} ref={cardRef}>
                      <div className={styles.circleInner} ref={imageRef}>
                        <FishPhoto
                          src={currentPhoto}
                          alt={current.name}
                          onPickPhoto={() => photoInputRef.current?.click()}
                        />
                      </div>
                      <button
                        className={styles.infoBtn}
                        onTouchStart={e => e.stopPropagation()}
                        onTouchEnd={e => { e.stopPropagation(); e.preventDefault(); setInfoOpen(true); }}
                        onClick={e => { e.stopPropagation(); setInfoOpen(true); }}
                        aria-label="Show fish info"
                        type="button"
                      >i</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hidden file input for photo picking */}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePickPhoto}
                style={{ display: 'none' }}
                aria-hidden="true"
              />

              <button
                className={styles.circleNav}
                onClick={next}
                aria-label={strings.nextSpecies}
              >
                <IconChevronRight size={16} color="#1a6b45" />
              </button>
            </div>

            {/* Add species button */}
            <button className={styles.addBtn} onClick={() => navigate('/fish/add')}>
              <IconPlus size={16} />
              {strings.addSpecies}
            </button>
          </>
        )}

        {/* Info sheet overlay */}
        {infoOpen && current && (
          <>
            <div className={styles.sheetOverlay} onClick={() => setInfoOpen(false)} />
            <div className={styles.infoSheet}>
              <button className={styles.sheetClose} onClick={() => setInfoOpen(false)} aria-label="Close">✕</button>
              <div className={styles.sheetPhotoWrap}>
                <FishPhoto
                  src={currentPhoto}
                  alt={current.name}
                  onPickPhoto={() => { setInfoOpen(false); photoInputRef.current?.click(); }}
                />
              </div>
              <h2 className={styles.sheetName}>{current.name}</h2>
              <p className={styles.sheetScientific}>{current.scientific}</p>
              {(current.description || current.type || current.habitat) ? (
                <div className={styles.sheetGrid}>
                  {current.description ? (
                    <div className={`${styles.sheetItem} ${styles.sheetItemFull}`}>
                      <span className={styles.sheetLabel}>Description</span>
                      <span className={styles.sheetValue}>{current.description}</span>
                    </div>
                  ) : null}
                  {current.type ? (
                    <div className={`${styles.sheetItem} ${!current.habitat ? styles.sheetItemFull : ''}`}>
                      <span className={styles.sheetLabel}>Type</span>
                      <span className={styles.sheetValue}>{current.type}</span>
                    </div>
                  ) : null}
                  {current.habitat ? (
                    <div className={`${styles.sheetItem} ${!current.type ? styles.sheetItemFull : ''}`}>
                      <span className={styles.sheetLabel}>Habitat</span>
                      <span className={styles.sheetValue}>{current.habitat}</span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </>
        )}

      </div>
    </div>
  );
}
