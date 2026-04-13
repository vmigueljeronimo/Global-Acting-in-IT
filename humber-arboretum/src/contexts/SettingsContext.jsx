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
  },
};

const SettingsContext = createContext(null);

function loadInitialSettings() {
  if (typeof window === 'undefined') {
    return {
      brightness: 70,
      language: 'pt',
      unit: 'metric',
      notificationsEnabled: true,
      offlineMode: false,
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const stored = raw ? JSON.parse(raw) : null;
    return {
      brightness: stored?.brightness ?? 70,
      language: stored?.language ?? 'pt',
      unit: stored?.unit ?? 'metric',
      notificationsEnabled: stored?.notificationsEnabled ?? true,
      offlineMode: stored?.offlineMode ?? false,
    };
  } catch (error) {
    console.error('Failed to load settings from localStorage', error);
    return {
      brightness: 70,
      language: 'pt',
      unit: 'metric',
      notificationsEnabled: true,
      offlineMode: false,
    };
  }
}

export function SettingsProvider({ children }) {
  const [brightness, setBrightness] = useState(() => loadInitialSettings().brightness);
  const [language, setLanguage] = useState(() => loadInitialSettings().language);
  const [unit, setUnit] = useState(() => loadInitialSettings().unit);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => loadInitialSettings().notificationsEnabled);
  const [offlineMode, setOfflineMode] = useState(() => loadInitialSettings().offlineMode);

  useEffect(() => {
    document.documentElement.style.setProperty('--app-brightness', `${brightness / 100}`);
  }, [brightness]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ brightness, language, unit, notificationsEnabled, offlineMode })
      );
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  }, [brightness, language, unit, notificationsEnabled, offlineMode]);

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
      strings,
      languageOptions: LANGUAGE_OPTIONS,
      unitOptions: UNIT_OPTIONS,
    }),
    [brightness, language, unit, notificationsEnabled, offlineMode, strings]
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
