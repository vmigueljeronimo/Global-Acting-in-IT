import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import HomeScreen from './screens/HomeScreen';
import ExploreScreen from './screens/ExploreScreen';
import SettingsScreen from './screens/SettingsScreen';
import FishScreen from './screens/FishScreen';
import AddFishScreen from './screens/AddFishScreen';
import ReportScreen from './screens/ReportScreen';
import { SettingsProvider } from './contexts/SettingsContext';

function AppShell() {
  const location = useLocation();

  return (
    <div className="app-shell">
      <Routes location={location}>
        <Route path="/"           element={<HomeScreen />} />
        <Route path="/explore"    element={<ExploreScreen />} />
        <Route path="/settings"   element={<SettingsScreen />} />
        <Route path="/fish"       element={<FishScreen />} />
        <Route path="/fish/add"   element={<AddFishScreen />} />
        <Route path="/reports"    element={<ReportScreen />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppShell />
    </SettingsProvider>
  );
}
