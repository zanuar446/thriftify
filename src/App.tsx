import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { RoleSelector } from './components/RoleSelector';
import { PembeliView } from './components/PembeliView';
import { PenjualView } from './components/PenjualView';
import { AdminView } from './components/AdminView';
import { AuthView } from './components/AuthView';

const MainLayout: React.FC = () => {
  const { currentRole, currentUser } = useApp();

  if (!currentUser) {
    return <AuthView />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Simulation/Role Switcher Bar on Top of App */}
      <RoleSelector />

      {/* Conditional View Rendering based on active Role */}
      <div className="flex-1">
        {currentRole === 'pembeli' && <PembeliView />}
        {currentRole === 'penjual' && <PenjualView />}
        {currentRole === 'admin' && <AdminView />}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
