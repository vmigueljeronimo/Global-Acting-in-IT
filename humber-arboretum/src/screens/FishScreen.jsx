// src/screens/FishScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft, IconPlus, IconCamera } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import fishData from '../data/fishData';
import styles from './FishScreen.module.css';

// ── Main screen ─────────────────────────────────────────────────
export default function FishScreen() {
  const navigate = useNavigate();
  const { unit, strings, reduceMotion } = useSettings();
  const [species, setSpecies] = useState(fishData);
  const [index,   setIndex]   = useState(0);
  const cardRef = useRef(null);
  const imageRef = useRef(null);
  const wrapperRef = useRef(null);
  const bgRef = useRef(null);
  const rippleRef = useRef(null);
  const lilyRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const reedLeftRef = useRef(null);
  const reedRightRef = useRef(null);
  const fishShadowRef = useRef(null);
  const sunRef = useRef(null);

  // ref for the circle+dots group (moved as one foreground unit)
  const circleWrapRef = useRef(null);

  // swipe tracking
  const swipeStartX = useRef(null);
  const swipeStartY = useRef(null);

  // refs for animation state (no re-renders)
  const rafRef = useRef(null);
  const targetRef = useRef({ tx: 0, ty: 0 });
  const stateRef = useRef({ tx: 0, ty: 0 });

  // camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const current = species[index];

  function formatSize(sizeString) {
    if (unit === 'metric') return sizeString;
    const match = sizeString.match(/(\d+(?:\.\d+)?)–(\d+(?:\.\d+)?)/);
    if (!match) return sizeString.replace(/cm/g, 'inches');
    const first = Math.round(Number(match[1]) * 0.393701);
    const second = Math.round(Number(match[2]) * 0.393701);
    return `${first}–${second} in`;
  }

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  function prev() { setIndex(i => (i - 1 + species.length) % species.length); }
  function next() { setIndex(i => (i + 1) % species.length); }

  function handleSwipeStart(e) {
    swipeStartX.current = e.touches[0].clientX;
    swipeStartY.current = e.touches[0].clientY;
  }

  function handleSwipeEnd(e) {
    if (swipeStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    const dy = e.changedTouches[0].clientY - swipeStartY.current;
    // Only trigger on clearly horizontal swipes (dx dominant, min 48px)
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 48) {
      dx < 0 ? next() : prev();
    }
    swipeStartX.current = null;
    swipeStartY.current = null;
  }

  // Load custom fish from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('customFish');
      const arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr) && arr.length) {
        setSpecies(prev => [...prev, ...arr]);
      }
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

      // ── Midground: info panels move same direction, less magnitude ──
      if (leftRef?.current)  leftRef.current.style.transform  = `translate3d(${s.px * 0.6}px, ${s.py * 0.6}px, 0)`;
      if (rightRef?.current) rightRef.current.style.transform = `translate3d(${s.px * 0.6}px, ${s.py * 0.6}px, 0)`;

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

    wrapper.addEventListener('mousemove', onMouseMove);
    wrapper.addEventListener('mouseleave', onLeave);
    window.addEventListener('deviceorientation', onDeviceOrient, true);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      wrapper.removeEventListener('mousemove', onMouseMove);
      wrapper.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('deviceorientation', onDeviceOrient, true);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [index, species.length, reduceMotion]);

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
      >

        {/* Center layout: left info — circle — right info */}
        <div className={styles.centerWrap} ref={wrapperRef}>
          <div className={styles.centerArea}>
            <div className={`${styles.sidePanel} ${styles.leftPanel}`} ref={leftRef}>
              <div className={styles.infoRect}>
                <div className={styles.rectTitle}>{current.name}</div>
                <div className={styles.rectSub}>{current.scientific}</div>
              </div>
              <div className={styles.infoRect}>
                <div className={styles.rectTitle}>{strings.sizeLabel}</div>
                <div className={styles.rectSub}>{formatSize(current.size)} • {current.habitat}</div>
              </div>
            </div>

            <div className={styles.circleWrap} ref={circleWrapRef}>
              <div className={styles.circle} ref={cardRef}>
                <div className={styles.circleInner} ref={imageRef}>
                  <span className={styles.fishEmoji}>{current.emoji}</span>
                </div>
                <div className={styles.statusBadge}>{current.status}</div>
              </div>
            </div>

            <div className={`${styles.sidePanel} ${styles.rightPanel}`} ref={rightRef}>
              <div className={styles.infoRect}>
                <div className={styles.rectTitle}>{strings.iucnLabel}</div>
                <div className={styles.rectSub}>{current.conservation}</div>
              </div>
              <div className={styles.infoRect}>
                <div className={styles.rectTitle}>{strings.sightingsLabel}</div>
                <div className={styles.rectSub}>{current.sightings} • {current.status}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Add species button */}
        <button className={styles.addBtn} onClick={() => navigate('/fish/add')}>
          <IconPlus size={16} />
          {strings.addSpecies}
        </button>

      </div>
    </div>
  );
}
