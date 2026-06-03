import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'humber-arboretum-settings';

const LANGUAGE_OPTIONS = [
  { code: 'pt', label: 'Português' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
];

const UNIT_OPTIONS = [
  { code: 'metric', label: 'Métrico' },
  { code: 'imperial', label: 'Imperial' },
];

const TRANSLATIONS = {
  pt: {
    homeTitle: 'Ecosystem\nMonitor',
    homeSubtitle: 'Acompanhe a saúde da água, explore árvores e descubra a vida selvagem local.',
    startExploring: 'Começar a explorar',
    openSettings: 'Abrir definições',
    aquaticLife: 'Vida aquática',
    reportsLabel: 'Relatórios',
    comingSoon: 'Em breve',
    settingsTitle: 'Definições',
    brightnessTitle: 'Luminosidade',
    brightnessSub: 'Ajustar brilho do ecrã',
    languageTitle: 'Língua',
    languageSub: 'Idioma da aplicação',
    notificationsTitle: 'Notificações',
    notificationsSub: 'Alertas de biodiversidade',
    offlineTitle: 'Modo offline',
    offlineSub: 'Guardar dados localmente',
    reduceMotionTitle: 'Reduzir animações',
    reduceMotionSub: 'Desativar paralaxe e transições',
    highContrastTitle: 'Alto contraste',
    highContrastSub: 'Paleta azul para daltónicos',
    textSizeTitle: 'Tamanho do texto',
    textSizeSub: 'Ajustar tamanho da fonte',
    textSizeSmall: 'Pequeno',
    textSizeMedium: 'Médio',
    textSizeLarge: 'Grande',
    unitsTitle: 'Unidades',
    unitsSub: 'Sistema de medidas',
    appVersion: 'Humber Arboretum v0.1.0 — Wireframe',
    previousSpecies: 'Espécie anterior',
    nextSpecies: 'Próxima espécie',
    sizeLabel: 'Tamanho',
    habitatLabel: 'Habitat',
    iucnLabel: 'Estado IUCN',
    sightingsLabel: 'Avistamentos',
    addSpecies: 'Adicionar nova espécie',
    backButton: 'Voltar',
    exploreTitle: 'Arboretum',
    exploreAboutLabel: 'Sobre nós',
    exploreAboutHeading: 'Humber Arboretum',
    exploreAboutBody: 'Um oásis urbano de 100 acres situado no campus do Humber College, em Toronto. Fundado em 1977, o arboretum serve como espaço de educação ambiental, pesquisa ecológica e preservação da biodiversidade local.',
    exploreStatsAcres: 'Acres',
    exploreStatsSpecies: 'Espécies',
    exploreStatsFounded: 'Fundado',
    exploreLocationLabel: 'Localização',
    exploreMapPlaceholder: '🗺 Mapa interativo — integração futura',
    exploreTreesLabel: 'Árvores em destaque',
    exploreTreesBody: 'O arboretum alberga uma vasta coleção de espécies nativas e exóticas, incluindo carvalhos centenários, bordos, faias e coníferas raras do norte da América.',
    exploreWaterLabel: 'Saúde da água',
    exploreWaterHeading: 'Monitorização em tempo real',
    exploreWaterBody: 'Os sensores instalados no wetland e no Humber River fornecem dados contínuos de qualidade da água, temperatura e níveis de oxigénio dissolvido.',
    exploreWaterPhLabel: 'pH médio',
    exploreWaterOxygenLabel: 'O₂ mg/L',
    exploreWaterTempLabel: 'Temp.',
    exploreWildlifeLabel: 'Fauna registada',
    exploreWildlifeBody: 'Mais de 200 espécies de aves migratórias, 15 espécies de peixes, anfíbios, répteis e mamíferos de médio porte como castor e lontra foram documentados neste ecossistema.',
    exploreWildlifeTags: ['🦅 Aves', '🐟 Peixes', '🦋 Insectos', '🦦 Mamíferos'],
    reportTitle: 'Saúde do Lago',
    reportSwipeHint: 'Deslize o cartão para trocar de ano',
    reportFactorsLabel: 'Factores',
    reportYearLabelPrefix: 'Ano',
    reportSlides: [
      {
        year: '2021',
        title: 'Wetland baseline',
        summary: 'Primeiro ano de monitorização intensa do ecossistema do lago.',
        stats: [
          { label: 'pH', value: '7.1' },
          { label: 'O₂', value: '7.9 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Chuvas normais', 'Espécies nativas estáveis', 'Níveis moderados de nutrientes'],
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
        factors: ['Mais plantas aquáticas nativas', 'Redução de sedimentos', 'Menos algas nocivas'],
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
        factors: ['Ondas de calor', 'Menos chuva de verão', 'Aumento de peixes observados'],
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
        factors: ['Controle de espécies invasoras', 'Mais áreas de sombra natural', 'Maior cobertura de plantas ripárias'],
      },
    ],
    addFishTitle: 'Adicionar Espécie',
    addFishEmojiLabel: 'Emoji',
    addFishNameLabel: 'Nome comum',
    addFishScientificLabel: 'Nome científico',
    addFishSizeLabel: 'Tamanho',
    addFishHabitatLabel: 'Habitat',
    addFishConservationLabel: 'Estado IUCN',
    addFishDescriptionLabel: 'Descrição',
    addFishCancel: 'Cancelar',
    addFishSave: 'Guardar',
  },
  en: {
    homeTitle: 'Ecosystem\nMonitor',
    homeSubtitle: 'Track water health, explore trees, and discover local wildlife.',
    startExploring: 'Start Exploring',
    openSettings: 'Open settings',
    aquaticLife: 'Aquatic life',
    reportsLabel: 'Reports',
    comingSoon: 'Coming soon',
    settingsTitle: 'Settings',
    brightnessTitle: 'Brightness',
    brightnessSub: 'Adjust screen brightness',
    languageTitle: 'Language',
    languageSub: 'App language',
    notificationsTitle: 'Notifications',
    notificationsSub: 'Biodiversity alerts',
    offlineTitle: 'Offline mode',
    offlineSub: 'Save data locally',
    reduceMotionTitle: 'Reduce Motion',
    reduceMotionSub: 'Disable parallax and transitions',
    highContrastTitle: 'High Contrast',
    highContrastSub: 'Colorblind-friendly blue palette',
    textSizeTitle: 'Text Size',
    textSizeSub: 'Adjust font size',
    textSizeSmall: 'Small',
    textSizeMedium: 'Medium',
    textSizeLarge: 'Large',
    unitsTitle: 'Units',
    unitsSub: 'Measurement system',
    appVersion: 'Humber Arboretum v0.1.0 — Wireframe',
    previousSpecies: 'Previous species',
    nextSpecies: 'Next species',
    sizeLabel: 'Size',
    habitatLabel: 'Habitat',
    iucnLabel: 'IUCN status',
    sightingsLabel: 'Sightings',
    addSpecies: 'Add new species',
    backButton: 'Back',
    exploreTitle: 'Arboretum',
    exploreAboutLabel: 'About',
    exploreAboutHeading: 'Humber Arboretum',
    exploreAboutBody: 'A 100-acre urban oasis on the Humber College campus in Toronto. Founded in 1977, the arboretum serves as a place for environmental education, ecological research, and local biodiversity preservation.',
    exploreStatsAcres: 'Acres',
    exploreStatsSpecies: 'Species',
    exploreStatsFounded: 'Founded',
    exploreLocationLabel: 'Location',
    exploreMapPlaceholder: '🗺 Interactive map — future integration',
    exploreTreesLabel: 'Featured trees',
    exploreTreesBody: 'The arboretum hosts a wide collection of native and exotic species, including century-old oaks, maples, beeches, and northern conifers.',
    exploreWaterLabel: 'Water health',
    exploreWaterHeading: 'Real-time monitoring',
    exploreWaterBody: 'Sensors at the wetland and Humber River provide continuous water quality, temperature, and dissolved oxygen data.',
    exploreWaterPhLabel: 'Average pH',
    exploreWaterOxygenLabel: 'O₂ mg/L',
    exploreWaterTempLabel: 'Temp.',
    exploreWildlifeLabel: 'Wildlife recorded',
    exploreWildlifeBody: 'More than 200 migratory bird species, 15 fish species, amphibians, reptiles, and medium mammals like beaver and otter have been documented in this ecosystem.',
    exploreWildlifeTags: ['🦅 Birds', '🐟 Fish', '🦋 Insects', '🦦 Mammals'],
    reportTitle: 'Lake health',
    reportSwipeHint: 'Swipe the card to change the year',
    reportFactorsLabel: 'Factors',
    reportYearLabelPrefix: 'Year',
    reportSlides: [
      {
        year: '2021',
        title: 'Wetland baseline',
        summary: 'First year of intensive monitoring of the lake ecosystem.',
        stats: [
          { label: 'pH', value: '7.1' },
          { label: 'O₂', value: '7.9 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Normal rainfall', 'Stable native species', 'Moderate nutrient levels'],
      },
      {
        year: '2022',
        title: 'Ecological recovery',
        summary: 'Water quality improved and biodiversity increased thanks to local interventions.',
        stats: [
          { label: 'pH', value: '7.4' },
          { label: 'O₂', value: '8.6 mg/L' },
          { label: 'Temp.', value: '15°C' },
        ],
        factors: ['More native aquatic plants', 'Reduced sediment', 'Less harmful algae'],
      },
      {
        year: '2023',
        title: 'Seasonality and stress',
        summary: 'A hot summer brought fluctuations in dissolved oxygen and water pH.',
        stats: [
          { label: 'pH', value: '7.3' },
          { label: 'O₂', value: '7.1 mg/L' },
          { label: 'Temp.', value: '19°C' },
        ],
        factors: ['Heat waves', 'Less summer rain', 'More fish observed'],
      },
      {
        year: '2024',
        title: 'Stability trend',
        summary: 'Indicators show a more balanced trend with ongoing management measures.',
        stats: [
          { label: 'pH', value: '7.5' },
          { label: 'O₂', value: '8.2 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Invasive species control', 'More shaded areas', 'Greater riparian plant coverage'],
      },
    ],
    addFishTitle: 'Add species',
    addFishEmojiLabel: 'Emoji',
    addFishNameLabel: 'Common name',
    addFishScientificLabel: 'Scientific name',
    addFishSizeLabel: 'Size',
    addFishHabitatLabel: 'Habitat',
    addFishConservationLabel: 'IUCN status',
    addFishDescriptionLabel: 'Description',
    addFishCancel: 'Cancel',
    addFishSave: 'Save',
  },
  fr: {
    homeTitle: 'Moniteur\nd\'écosystème',
    homeSubtitle: 'Suivez la santé de l\'eau, explorez les arbres et découvrez la faune locale.',
    startExploring: 'Commencer',
    openSettings: 'Ouvrir les paramètres',
    aquaticLife: 'Vie aquatique',
    reportsLabel: 'Rapports',
    comingSoon: 'Bientôt',
    settingsTitle: 'Paramètres',
    brightnessTitle: 'Luminosité',
    brightnessSub: 'Ajuster la luminosité de l\'écran',
    languageTitle: 'Langue',
    languageSub: 'Langue de l\'application',
    notificationsTitle: 'Notifications',
    notificationsSub: 'Alertes sur la biodiversité',
    offlineTitle: 'Mode hors ligne',
    offlineSub: 'Enregistrer les données localement',
    reduceMotionTitle: 'Réduire les animations',
    reduceMotionSub: 'Désactiver le parallaxe et les transitions',
    highContrastTitle: 'Contraste élevé',
    highContrastSub: 'Palette bleue pour daltoniens',
    textSizeTitle: 'Taille du texte',
    textSizeSub: 'Ajuster la taille de la police',
    textSizeSmall: 'Petit',
    textSizeMedium: 'Moyen',
    textSizeLarge: 'Grand',
    unitsTitle: 'Unités',
    unitsSub: 'Système de mesures',
    appVersion: 'Humber Arboretum v0.1.0 — Wireframe',
    previousSpecies: 'Espèce précédente',
    nextSpecies: 'Espèce suivante',
    sizeLabel: 'Taille',
    habitatLabel: 'Habitat',
    iucnLabel: 'Statut UICN',
    sightingsLabel: 'Observations',
    addSpecies: 'Ajouter une nouvelle espèce',
    backButton: 'Retour',
    exploreTitle: 'Arboretum',
    exploreAboutLabel: 'À propos',
    exploreAboutHeading: 'Humber Arboretum',
    exploreAboutBody: 'Une oasis urbaine de 100 acres sur le campus du Humber College à Toronto. Fondé en 1977, l\'arboretum sert de lieu d\'éducation environnementale, de recherche écologique et de préservation de la biodiversité locale.',
    exploreStatsAcres: 'Acres',
    exploreStatsSpecies: 'Espèces',
    exploreStatsFounded: 'Fondé',
    exploreLocationLabel: 'Emplacement',
    exploreMapPlaceholder: '🗺 Carte interactive — intégration future',
    exploreTreesLabel: 'Arbres en vedette',
    exploreTreesBody: 'L\'arboretum abrite une vaste collection d\'espèces indigènes et exotiques, y compris des chênes centenaires, des érables, des hêtres et des conifères du Nord.',
    exploreWaterLabel: 'Santé de l\'eau',
    exploreWaterHeading: 'Surveillance en temps réel',
    exploreWaterBody: 'Les capteurs installés dans le marais et la rivière Humber fournissent des données continues sur la qualité de l\'eau, la température et l\'oxygène dissous.',
    exploreWaterPhLabel: 'pH moyen',
    exploreWaterOxygenLabel: 'O₂ mg/L',
    exploreWaterTempLabel: 'Temp.',
    exploreWildlifeLabel: 'Faune enregistrée',
    exploreWildlifeBody: 'Plus de 200 espèces d\'oiseaux migrateurs, 15 espèces de poissons, des amphibiens, des reptiles et des mammifères comme le castor et la loutre ont été documentés dans cet écosystème.',
    exploreWildlifeTags: ['🦅 Oiseaux', '🐟 Poissons', '🦋 Insectes', '🦦 Mammifères'],
    reportTitle: 'Santé du lac',
    reportSwipeHint: 'Faites glisser la carte pour changer d\'année',
    reportFactorsLabel: 'Facteurs',
    reportYearLabelPrefix: 'Année',
    reportSlides: [
      {
        year: '2021',
        title: 'Référence du marais',
        summary: 'Première année de surveillance intensive de l\'écosystème du lac.',
        stats: [
          { label: 'pH', value: '7.1' },
          { label: 'O₂', value: '7.9 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Pluies normales', 'Espèces indigènes stables', 'Niveaux modérés de nutriments'],
      },
      {
        year: '2022',
        title: 'Récupération écologique',
        summary: 'La qualité de l\'eau s\'est améliorée et la biodiversité a augmenté grâce à des interventions locales.',
        stats: [
          { label: 'pH', value: '7.4' },
          { label: 'O₂', value: '8.6 mg/L' },
          { label: 'Temp.', value: '15°C' },
        ],
        factors: ['Plus de plantes aquatiques indigènes', 'Réduction des sédiments', 'Moins d\'algues nuisibles'],
      },
      {
        year: '2023',
        title: 'Saisonnalité et stress',
        summary: 'Un été chaud a entraîné des fluctuations de l\'oxygène dissous et du pH de l\'eau.',
        stats: [
          { label: 'pH', value: '7.3' },
          { label: 'O₂', value: '7.1 mg/L' },
          { label: 'Temp.', value: '19°C' },
        ],
        factors: ['Vagues de chaleur', 'Moins de pluie en été', 'Plus de poissons observés'],
      },
      {
        year: '2024',
        title: 'Tendance de stabilité',
        summary: 'Les indicateurs montrent une tendance plus équilibrée avec des mesures de gestion continues.',
        stats: [
          { label: 'pH', value: '7.5' },
          { label: 'O₂', value: '8.2 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Contrôle des espèces invasives', 'Plus de zones ombragées', 'Plus grande couverture de plantes riveraines'],
      },
    ],
    addFishTitle: 'Ajouter une espèce',
    addFishEmojiLabel: 'Emoji',
    addFishNameLabel: 'Nom commun',
    addFishScientificLabel: 'Nom scientifique',
    addFishSizeLabel: 'Taille',
    addFishHabitatLabel: 'Habitat',
    addFishConservationLabel: 'Statut UICN',
    addFishDescriptionLabel: 'Description',
    addFishCancel: 'Annuler',
    addFishSave: 'Enregistrer',
  },
  es: {
    homeTitle: 'Monitor\nde ecosistema',
    homeSubtitle: 'Sigue la salud del agua, explora árboles y descubre la vida silvestre local.',
    startExploring: 'Comenzar',
    openSettings: 'Abrir configuración',
    aquaticLife: 'Vida acuática',
    reportsLabel: 'Informes',
    comingSoon: 'Próximamente',
    settingsTitle: 'Configuración',
    brightnessTitle: 'Brillo',
    brightnessSub: 'Ajustar el brillo de la pantalla',
    languageTitle: 'Idioma',
    languageSub: 'Idioma de la aplicación',
    notificationsTitle: 'Notificaciones',
    notificationsSub: 'Alertas de biodiversidad',
    offlineTitle: 'Modo sin conexión',
    offlineSub: 'Guardar datos localmente',
    reduceMotionTitle: 'Reducir animaciones',
    reduceMotionSub: 'Desactivar paralaje y transiciones',
    highContrastTitle: 'Alto contraste',
    highContrastSub: 'Paleta azul para daltónicos',
    textSizeTitle: 'Tamaño del texto',
    textSizeSub: 'Ajustar el tamaño de fuente',
    textSizeSmall: 'Pequeño',
    textSizeMedium: 'Medio',
    textSizeLarge: 'Grande',
    unitsTitle: 'Unidades',
    unitsSub: 'Sistema de medidas',
    appVersion: 'Humber Arboretum v0.1.0 — Wireframe',
    previousSpecies: 'Especie anterior',
    nextSpecies: 'Próxima especie',
    sizeLabel: 'Tamaño',
    habitatLabel: 'Hábitat',
    iucnLabel: 'Estado UICN',
    sightingsLabel: 'Avistamientos',
    addSpecies: 'Agregar nueva especie',
    backButton: 'Volver',
    exploreTitle: 'Arboretum',
    exploreAboutLabel: 'Sobre nosotros',
    exploreAboutHeading: 'Humber Arboretum',
    exploreAboutBody: 'Un oasis urbano de 100 acres situado en el campus de Humber College en Toronto. Fundado en 1977, el arboreto sirve como lugar de educación ambiental, investigación ecológica y preservación de la biodiversidad local.',
    exploreStatsAcres: 'Acres',
    exploreStatsSpecies: 'Especies',
    exploreStatsFounded: 'Fundado',
    exploreLocationLabel: 'Ubicación',
    exploreMapPlaceholder: '🗺 Mapa interactivo — integración futura',
    exploreTreesLabel: 'Árboles destacados',
    exploreTreesBody: 'El arboreto alberga una amplia colección de especies nativas y exóticas, incluidos robles centenarios, arces, hayas y coníferas del norte.',
    exploreWaterLabel: 'Salud del agua',
    exploreWaterHeading: 'Monitoreo en tiempo real',
    exploreWaterBody: 'Los sensores instalados en el humedal y el río Humber proporcionan datos continuos de calidad del agua, temperatura y oxígeno disuelto.',
    exploreWaterPhLabel: 'pH promedio',
    exploreWaterOxygenLabel: 'O₂ mg/L',
    exploreWaterTempLabel: 'Temp.',
    exploreWildlifeLabel: 'Fauna registrada',
    exploreWildlifeBody: 'Más de 200 especies de aves migratorias, 15 especies de peces, anfibios, reptiles y mamíferos medianos como castor y nutria han sido documentados en este ecosistema.',
    exploreWildlifeTags: ['🦅 Aves', '🐟 Peces', '🦋 Insectos', '🦦 Mamíferos'],
    reportTitle: 'Salud del lago',
    reportSwipeHint: 'Desliza la tarjeta para cambiar de año',
    reportFactorsLabel: 'Factores',
    reportYearLabelPrefix: 'Año',
    reportSlides: [
      {
        year: '2021',
        title: 'Base del humedal',
        summary: 'Primer año de monitoreo intensivo del ecosistema del lago.',
        stats: [
          { label: 'pH', value: '7.1' },
          { label: 'O₂', value: '7.9 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Lluvia normal', 'Especies nativas estables', 'Niveles moderados de nutrientes'],
      },
      {
        year: '2022',
        title: 'Recuperación ecológica',
        summary: 'La calidad del agua mejoró y la biodiversidad aumentó gracias a intervenciones locales.',
        stats: [
          { label: 'pH', value: '7.4' },
          { label: 'O₂', value: '8.6 mg/L' },
          { label: 'Temp.', value: '15°C' },
        ],
        factors: ['Más plantas acuáticas nativas', 'Reducción de sedimentos', 'Menos algas dañinas'],
      },
      {
        year: '2023',
        title: 'Estacionalidad y estrés',
        summary: 'Un verano caluroso trajo fluctuaciones en el oxígeno disuelto y el pH del agua.',
        stats: [
          { label: 'pH', value: '7.3' },
          { label: 'O₂', value: '7.1 mg/L' },
          { label: 'Temp.', value: '19°C' },
        ],
        factors: ['Olas de calor', 'Menos lluvia de verano', 'Más peces observados'],
      },
      {
        year: '2024',
        title: 'Tendencia de estabilidad',
        summary: 'Los indicadores muestran una tendencia más equilibrada con medidas de gestión continuas.',
        stats: [
          { label: 'pH', value: '7.5' },
          { label: 'O₂', value: '8.2 mg/L' },
          { label: 'Temp.', value: '16°C' },
        ],
        factors: ['Control de especies invasoras', 'Más áreas sombreadas', 'Mayor cobertura de plantas ribereñas'],
      },
    ],
    addFishTitle: 'Agregar especie',
    addFishEmojiLabel: 'Emoji',
    addFishNameLabel: 'Nombre común',
    addFishScientificLabel: 'Nombre científico',
    addFishSizeLabel: 'Tamaño',
    addFishHabitatLabel: 'Hábitat',
    addFishConservationLabel: 'Estado IUCN',
    addFishDescriptionLabel: 'Descripción',
    addFishCancel: 'Cancelar',
    addFishSave: 'Guardar',
  },
};

const SettingsContext = createContext(null);

function loadInitialSettings() {
  const osReduceMotion = typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (typeof window === 'undefined') {
    return {
      brightness: 100,
      language: 'en',
      unit: 'metric',
      notificationsEnabled: true,
      offlineMode: false,
      reduceMotion: false,
      highContrast: false,
      textSize: 'md',
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const stored = raw ? JSON.parse(raw) : null;
    return {
      brightness: stored?.brightness ?? 70,
      language: stored?.language ?? 'en',
      unit: stored?.unit ?? 'metric',
      notificationsEnabled: stored?.notificationsEnabled ?? true,
      offlineMode: stored?.offlineMode ?? false,
      reduceMotion: stored?.reduceMotion ?? osReduceMotion,
      highContrast: stored?.highContrast ?? false,
      textSize: stored?.textSize ?? 'md',
    };
  } catch (error) {
    console.error('Failed to load settings from localStorage', error);
    return {
      brightness: 100,
      language: 'en',
      unit: 'metric',
      notificationsEnabled: true,
      offlineMode: false,
      reduceMotion: osReduceMotion,
      highContrast: false,
      textSize: 'md',
    };
  }
}

export function SettingsProvider({ children }) {
  const [brightness, setBrightness] = useState(() => loadInitialSettings().brightness);
  const [language, setLanguage] = useState(() => loadInitialSettings().language);
  const [unit, setUnit] = useState(() => loadInitialSettings().unit);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => loadInitialSettings().notificationsEnabled);
  const [offlineMode, setOfflineMode] = useState(() => loadInitialSettings().offlineMode);
  const [reduceMotion, setReduceMotion] = useState(() => loadInitialSettings().reduceMotion);
  const [highContrast, setHighContrast] = useState(() => loadInitialSettings().highContrast);
  const [textSize, setTextSize] = useState(() => loadInitialSettings().textSize);

  useEffect(() => {
    document.documentElement.style.setProperty('--app-brightness', `${brightness / 100}`);
  }, [brightness]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.classList.remove('text-sm', 'text-md', 'text-lg');
    document.documentElement.classList.add(`text-${textSize}`);
  }, [textSize]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ brightness, language, unit, notificationsEnabled, offlineMode, reduceMotion, highContrast, textSize })
      );
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  }, [brightness, language, unit, notificationsEnabled, offlineMode, reduceMotion, highContrast, textSize]);

  const strings = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.en, [language]);

  const value = useMemo(
    () => ({
      brightness,
      setBrightness,
      language,
      setLanguage,
      languageLabel: LANGUAGE_OPTIONS.find(item => item.code === language)?.label ?? 'English',
      unit,
      setUnit,
      unitLabel: UNIT_OPTIONS.find(item => item.code === unit)?.label ?? 'Métrico',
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
      languageOptions: LANGUAGE_OPTIONS,
      unitOptions: UNIT_OPTIONS,
    }),
    [brightness, language, unit, notificationsEnabled, offlineMode, reduceMotion, highContrast, textSize, strings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
}
