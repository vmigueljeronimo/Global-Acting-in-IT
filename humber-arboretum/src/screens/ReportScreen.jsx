import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft } from '../components/Icons';
import { useSettings } from '../contexts/SettingsContext';
import styles from './ReportScreen.module.css';

export default function ReportScreen() {
  const navigate = useNavigate();
  const { strings } = useSettings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragDelta, setDragDelta] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const dragStartX = useRef(null);
  const isDragging = useRef(false);

  const reportSlides = strings.reportSlides || [];

  function goPrev() {
    setIsAnimating(true);
    setActiveIndex(i => (i - 1 + reportSlides.length) % reportSlides.length);
  }

  function goNext() {
    setIsAnimating(true);
    setActiveIndex(i => (i + 1) % reportSlides.length);
  }

  function beginDrag(clientX) {
    isDragging.current = true;
    dragStartX.current = clientX;
  }

  function updateDrag(clientX) {
    if (!isDragging.current || dragStartX.current == null) return;
    setDragDelta(clientX - dragStartX.current);
  }

  function endDrag() {
    if (!isDragging.current) return;
    if (Math.abs(dragDelta) > 50) {
      if (dragDelta < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
    isDragging.current = false;
    dragStartX.current = null;
    setDragDelta(0);
  }

  React.useEffect(() => {
    if (!isAnimating) return undefined;
    const timeout = setTimeout(() => setIsAnimating(false), 320);
    return () => clearTimeout(timeout);
  }, [activeIndex, isAnimating]);

  const slideTransform = `translateX(calc(-${activeIndex * 100}% + ${dragDelta}px))`;
  const trackStyle = {
    transform: slideTransform,
    transition: isDragging.current ? 'none' : 'transform 0.32s ease, opacity 0.32s ease',
    opacity: isAnimating ? 0.85 : 1,
  };

  return (
    <div className={styles.screen}>
      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate('/')} aria-label={strings.backButton}>
          <IconChevronLeft />
        </button>
        <span className="screen-title">{strings.reportTitle}</span>
      </div>

      <div className="scroll-area">
        <div
          className={styles.carousel}
          onTouchStart={e => beginDrag(e.touches[0].clientX)}
          onTouchMove={e => updateDrag(e.touches[0].clientX)}
          onTouchEnd={endDrag}
          onMouseDown={e => beginDrag(e.clientX)}
          onMouseMove={e => {
            if (isDragging.current) updateDrag(e.clientX);
          }}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
        >
          <div className={styles.slideTrack} style={trackStyle}>
            {reportSlides.map((slide, index) => (
              <article
                key={slide.year}
                className={`${styles.slide} ${index === activeIndex ? styles.slideActive : ''}`}
              >
                <div className={styles.slideHeader}>
                  <span className={styles.slideYear}>{slide.year}</span>
                  <h2 className={styles.slideTitle}>{slide.title}</h2>
                </div>
                <p className={styles.slideSummary}>{slide.summary}</p>
                <div className={styles.statRow}>
                  {slide.stats.map(item => (
                    <div key={item.label} className={styles.statCard}>
                      <div className={styles.statValue}>{item.value}</div>
                      <div className={styles.statLabel}>{item.label}</div>
                    </div>
                  ))}
                </div>
                <div className={styles.factorBlock}>
                  <div className={styles.factorLabel}>{strings.reportFactorsLabel}</div>
                  <ul className={styles.factorList}>
                    {slide.factors.map(factor => (
                      <li key={factor} className={styles.factorItem}>{factor}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className={styles.progressBar}>
          {reportSlides.map((slide, index) => (
            <button
              key={slide.year}
              type="button"
              className={`${styles.dot} ${index === activeIndex ? styles.dotActive : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`${strings.reportYearLabelPrefix} ${slide.year}`}
            />
          ))}
        </div>

        <p className={styles.swipeHint}>{strings.reportSwipeHint}</p>
      </div>
    </div>
  );
}
