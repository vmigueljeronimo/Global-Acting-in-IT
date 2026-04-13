// src/screens/FishScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft, IconChevronRight, IconPlus } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import fishData from '../data/fishData';
import styles from './FishScreen.module.css';

// ── Dot indicators ──────────────────────────────────────────────
function Dots({ total, active }) {
  return (
    <div className={styles.dots}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={`${styles.dot} ${i === active ? styles.dotActive : ''}`} />
      ))}
    </div>
  );
}

// ── Main screen ─────────────────────────────────────────────────
export default function FishScreen() {
  const navigate = useNavigate();
  const { unit, strings } = useSettings();
  const [species, setSpecies] = useState(fishData);
  const [index,   setIndex]   = useState(0);
  const cardRef = useRef(null);
  const imageRef = useRef(null);
  // infoRef removed (no central info panel now)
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

  // refs for animation state (no re-renders)
  const rafRef = useRef(null);
  const targetRef = useRef({ tx: 0, ty: 0 });
  const stateRef = useRef({ tx: 0, ty: 0 });

  const current = species[index];

  function formatSize(sizeString) {
    if (unit === 'metric') {
      return sizeString;
    }

    const match = sizeString.match(/(\d+(?:\.\d+)?)–(\d+(?:\.\d+)?)/);
    if (!match) {
      return sizeString.replace(/cm/g, 'inches');
    }

    const first = Math.round(Number(match[1]) * 0.393701);
    const second = Math.round(Number(match[2]) * 0.393701);
    return `${first}–${second} in`;
  }

  const [needsPermission, setNeedsPermission] = useState(false);
  const [motionPermission, setMotionPermission] = useState('idle'); // 'idle' | 'granted' | 'denied'

  function prev() {
    setIndex(i => (i - 1 + species.length) % species.length);
  }

  function next() {
    setIndex(i => (i + 1) % species.length);
  }

  // Load any custom fish saved in localStorage (from AddFishScreen)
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

  // Detect if the environment requires explicit permission for device motion (iOS Safari)
  useEffect(() => {
    try {
      const dm = typeof DeviceMotionEvent !== 'undefined' ? DeviceMotionEvent : null;
      const dop = typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : null;
      if ((dm && typeof dm.requestPermission === 'function') || (dop && typeof dop.requestPermission === 'function')) {
        setNeedsPermission(true);
      }
    } catch (err) {
      // ignore
    }
  }, []);

  async function enableMotionPermission() {
    try {
      // Prefer DeviceMotionEvent, fallback to DeviceOrientationEvent
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        const res = await DeviceMotionEvent.requestPermission();
        if (res === 'granted') {
          setMotionPermission('granted');
          setNeedsPermission(false);
          return;
        }
      }
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          setMotionPermission('granted');
          setNeedsPermission(false);
          return;
        }
      }
      setMotionPermission('denied');
    } catch (err) {
      console.error('permission request failed', err);
      setMotionPermission('denied');
    }
  }

  // ── 3D / parallax handlers ───────────────────────────────────
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const card = cardRef.current; // circle
    const image = imageRef.current;
    const bg = bgRef.current;
    const ripple = rippleRef.current;
    const lily = lilyRef.current;
    const reedL = reedLeftRef.current;
    const reedR = reedRightRef.current;
    const fishShadow = fishShadowRef.current;
    const sun = sunRef.current;
    if (!wrapper || !card || !image) return;

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const maxTilt = 12; // degrees
    const maxTranslate = 18; // px for parallax layers
  const maxTranslateBg = 10; // smaller movement for background

    function setTargetsFromPointer(normX, normY) {
      // normX,normY in [-1,1]
      targetRef.current.tx = clamp(normY * maxTilt, -maxTilt, maxTilt);
      targetRef.current.ty = clamp(-normX * maxTilt, -maxTilt, maxTilt);
      targetRef.current.px = clamp(-normX * maxTranslate, -maxTranslate, maxTranslate);
      targetRef.current.py = clamp(-normY * maxTranslate, -maxTranslate, maxTranslate);
    }

    // device orientation
    function onDeviceOrient(e) {
      // gamma: left to right [-90,90], beta: front to back [-180,180]
      const gamma = e.gamma || 0; // left/right
      const beta = e.beta || 0; // front/back
      // normalize to [-1,1]
      const nx = clamp(gamma / 30, -1, 1);
      const ny = clamp(beta / 30, -1, 1);
      setTargetsFromPointer(nx, ny);
    }

    // mouse move (desktop fallback) - use wrapper area so whole block responds
    function onMouseMove(e) {
      const rect = wrapper.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = clamp((e.clientX - cx) / (rect.width / 2), -1, 1);
      const ny = clamp((e.clientY - cy) / (rect.height / 2), -1, 1);
      setTargetsFromPointer(nx, ny);
    }

    // reset when leaving
    function onLeave() {
      targetRef.current = { tx: 0, ty: 0, px: 0, py: 0 };
    }

    // animation loop: lerp towards target and apply transforms
    function animate() {
      const s = stateRef.current;
      const t = targetRef.current;
      // simple exponential smoothing
      s.tx += (t.tx - s.tx) * 0.12;
      s.ty += (t.ty - s.ty) * 0.12;
      s.px = (s.px || 0) + ((t.px || 0) - (s.px || 0)) * 0.12;
      s.py = (s.py || 0) + ((t.py || 0) - (s.py || 0)) * 0.12;

  // rotate the whole centered block for a global 3D feeling
  wrapper.style.transform = `rotateX(${s.tx}deg) rotateY(${s.ty}deg)`;

  // parallax for circle content (pop forward)
  card.style.transform = `translate3d(0,0,18px)`;
  image.style.transform = `translate3d(${s.px}px, ${s.py}px, 26px) scale(1.02)`;
  // (no central info panel now)

  // subtle background parallax: different multipliers for depth
      if (bg) bg.style.transform = `translate3d(${s.px * 0.18}px, ${s.py * 0.18}px, 0px) scale(1.03)`;
      if (ripple) ripple.style.transform = `translate3d(${s.px * 0.08}px, ${s.py * 0.08}px, 0px) scale(1.01)`;
      if (lily) lily.style.transform = `translate3d(${s.px * -0.25}px, ${s.py * -0.25}px, 0px) rotate(${s.ty * 0.6}deg)`;
      if (reedL) reedL.style.transform = `translate3d(${s.px * -0.05}px, ${s.py * -0.02}px, 0px) rotate(${s.ty * 0.6}deg)`;
      if (reedR) reedR.style.transform = `translate3d(${s.px * 0.05}px, ${s.py * 0.02}px, 0px) rotate(${s.ty * -0.4}deg)`;
      if (fishShadow) fishShadow.style.transform = `translate3d(${s.px * 0.12}px, ${s.py * 0.12}px, 0px) scale(1.02)`;
      if (sun) sun.style.transform = `translate3d(${s.px * -0.06}px, ${s.py * -0.04}px, 0px)`;
      if (leftRef?.current) leftRef.current.style.transform = `translate3d(${s.px * -0.5}px, ${s.py * -0.2}px, 0px)`;
      if (rightRef?.current) rightRef.current.style.transform = `translate3d(${s.px * 0.5}px, ${s.py * 0.2}px, 0px)`;

      rafRef.current = requestAnimationFrame(animate);
    }

  // listeners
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
  }, [index, species.length]);

  return (
    <div className={styles.screen}>

      {/* Decorative pond background (wireframe) */}
      <div className={styles.pondBg} aria-hidden="true">
        <div className={styles.water} ref={bgRef} />
        <div className={styles.sun} ref={sunRef} />
        <div className={styles.fishShadow} ref={fishShadowRef} />
        <div className={styles.ripple} ref={rippleRef} />
        <div className={styles.reedLeft} ref={reedLeftRef}>🌾</div>
        <div className={styles.reedRight} ref={reedRightRef}>🌾</div>
        <div className={styles.lily} ref={lilyRef}>🌿</div>
      </div>

      {/* Top bar */}
      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate('/')} aria-label={strings.previousSpecies}>
          <IconChevronLeft />
        </button>
        <span className="screen-title">{strings.aquaticLife}</span>
      </div>

      {/* Motion permission UI for iOS */}
      {needsPermission && (
        <div className={styles.motionWrap} aria-hidden={false}>
          <button className={styles.motionBtn} onClick={enableMotionPermission}>
            Enable motion
          </button>
          {motionPermission === 'granted' && <div className={styles.motionStatus}>Granted</div>}
          {motionPermission === 'denied' && <div className={styles.motionError}>Denied</div>}
        </div>
      )}

      <div className={styles.body}>

    {/* Center layout: left info (2 rects) — circle with fish — right info (2 rects) */}
    <div className={styles.centerWrap} ref={wrapperRef}>
            <button className={styles.arrow} onClick={prev} aria-label={strings.previousSpecies}>
              <IconChevronLeft size={20} />
            </button>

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

              <div className={styles.circleWrap}>
                <div className={styles.circle} ref={cardRef}>
                  <div className={styles.circleInner} ref={imageRef}>
                    <span className={styles.fishEmoji}>{current.emoji}</span>
                  </div>
                  <div className={styles.statusBadge}>{current.status}</div>
                </div>
                <Dots total={species.length} active={index} />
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

            <button className={styles.arrow} onClick={next} aria-label={strings.nextSpecies}>
              <IconChevronRight size={20} />
            </button>
          </div>

        {/* Add species button — navigates to form */}
        <button className={styles.addBtn} onClick={() => navigate('/fish/add')}>
          <IconPlus size={16} />
          {strings.addSpecies}
        </button>

      </div>
    </div>
  );
}
