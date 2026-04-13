import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft } from '../components/Icons';
import styles from './ReportScreen.module.css';

const REPORT_SLIDES = [
  {
    year: '2021',
    title: 'Wetland baseline',
    summary: 'Primeiro ano de monitorização intensa do ecossistema do lago.',
    stats: [
      { label: 'pH', value: '7.1' },
      { label: 'O₂', value: '7.9 mg/L' },
      { label: 'Temp.', value: '16°C' },
    ],
    factors: [
      'Chuvas normais',
      'Espécies nativas estáveis',
      'Níveis moderados de nutrientes',
    ],
  },
  {
    year: '2022',
    title: 'Recuperação ecológica',
    summary: 'A qualidade da água melhorou e a biodiversidade aumentou graças a intervenções locais.',
    stats: [
      { label: 'pH', value: '7.4' },
      { label: 'O₂', value: '8.6 mg/L' },
      { label: 'Temp.', value: '15°C' },
    ],
    factors: [
      'Mais plantas aquáticas nativas',
      'Redução de sedimentos',
      'Menos algas nocivas',
    ],
  },
  {
    year: '2023',
    title: 'Sazonalidade e stress',
    summary: 'O verão quente trouxe oscilações no oxigénio dissolvido e no pH da água.',
    stats: [
      { label: 'pH', value: '7.3' },
      { label: 'O₂', value: '7.1 mg/L' },
      { label: 'Temp.', value: '19°C' },
    ],
    factors: [
      'Ondas de calor',
      'Menos chuva de verão',
      'Aumento de peixes observados',
    ],
  },
  {
    year: '2024',
    title: 'Tendência de estabilidade',
    summary: 'Os indicadores mostram uma tendência mais equilibrada com medidas de gestão contínuas.',
    stats: [
      { label: 'pH', value: '7.5' },
      { label: 'O₂', value: '8.2 mg/L' },
      { label: 'Temp.', value: '16°C' },
    ],
    factors: [
      'Controle de espécies invasoras',
      'Mais áreas de sombra natural',
      'Maior cobertura de plantas ripárias',
    ],
  },
];

export default function ReportScreen() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragDelta, setDragDelta] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const dragStartX = useRef(null);
  const isDragging = useRef(false);

  function goPrev() {
    setIsAnimating(true);
    setActiveIndex(i => (i - 1 + REPORT_SLIDES.length) % REPORT_SLIDES.length);
  }

  function goNext() {
    setIsAnimating(true);
    setActiveIndex(i => (i + 1) % REPORT_SLIDES.length);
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
        <button className="back-btn" onClick={() => navigate('/')} aria-label="Voltar">
          <IconChevronLeft />
        </button>
        <span className="screen-title">Saúde do Lago</span>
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
            {REPORT_SLIDES.map((slide, index) => (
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
                  <div className={styles.factorLabel}>Factores</div>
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
          {REPORT_SLIDES.map((slide, index) => (
            <button
              key={slide.year}
              type="button"
              className={`${styles.dot} ${index === activeIndex ? styles.dotActive : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Ano ${slide.year}`}
            />
          ))}
        </div>

        <p className={styles.swipeHint}>Deslize o cartão para trocar de ano</p>
      </div>
    </div>
  );
}
