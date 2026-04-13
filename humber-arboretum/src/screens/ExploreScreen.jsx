// src/screens/ExploreScreen.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IconChevronLeft } from '../components/Icons';
import styles from './ExploreScreen.module.css';

export default function ExploreScreen() {
  const navigate = useNavigate();

  return (
    <div className={styles.screen}>

      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate('/')} aria-label="Voltar">
          <IconChevronLeft />
        </button>
        <span className="screen-title">Arboretum</span>
      </div>

      <div className="scroll-area">

        {/* About */}
        <div className="card">
          <div className="card-label">Sobre nós</div>
          <div className="card-heading">Humber Arboretum</div>
          <p className="card-body">
            Um oásis urbano de 100 acres situado no campus do Humber College, em Toronto.
            Fundado em 1977, o arboretum serve como espaço de educação ambiental, pesquisa
            ecológica e preservação da biodiversidade local.
          </p>
          <div className="stat-row">
            <div className="stat-pill">
              <div className="stat-num">100+</div>
              <div className="stat-lbl">Acres</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">3000+</div>
              <div className="stat-lbl">Espécies</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">1977</div>
              <div className="stat-lbl">Fundado</div>
            </div>
          </div>
        </div>

        {/* Map placeholder */}
        <div className="card">
          <div className="card-label">Localização</div>
          <div className={styles.mapPlaceholder}>
            🗺 Mapa interativo — integração futura
          </div>
        </div>

        {/* Trees */}
        <div className="card">
          <div className="card-label">Árvores em destaque</div>
          <p className="card-body">
            O arboretum alberga uma vasta coleção de espécies nativas e exóticas, incluindo
            carvalhos centenários, bordos, faias e coníferas raras do norte da América.
          </p>
          <div className="tag-row">
            {['Quercus robur','Acer saccharum','Betula papyrifera',
              'Pinus strobus','Fagus grandifolia','Thuja occidentalis'].map(t => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        </div>

        {/* Water health */}
        <div className="card">
          <div className="card-label">Saúde da água</div>
          <div className="card-heading">Monitorização em tempo real</div>
          <p className="card-body">
            Os sensores instalados no wetland e no Humber River fornecem dados contínuos
            de qualidade da água, temperatura e níveis de oxigénio dissolvido.
          </p>
          <div className="stat-row">
            <div className="stat-pill">
              <div className="stat-num">7.4</div>
              <div className="stat-lbl">pH médio</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">8.2</div>
              <div className="stat-lbl">O₂ mg/L</div>
            </div>
            <div className="stat-pill">
              <div className="stat-num">14°C</div>
              <div className="stat-lbl">Temp.</div>
            </div>
          </div>
        </div>

        {/* Wildlife */}
        <div className="card">
          <div className="card-label">Fauna registada</div>
          <p className="card-body">
            Mais de 200 espécies de aves migratórias, 15 espécies de peixes, anfíbios,
            répteis e mamíferos de médio porte como castor e lontra foram documentados
            neste ecossistema.
          </p>
          <div className="tag-row">
            {['🦅 Aves','🐟 Peixes','🦋 Insectos','🦦 Mamíferos'].map(t => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
