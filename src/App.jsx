import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';

const ScanContacts = lazy(() => import('./pages/ScanContacts'));
const ContactList = lazy(() => import('./pages/ContactList'));
const CallingScreen = lazy(() => import('./pages/CallingScreen'));
const CallHistory = lazy(() => import('./pages/CallHistory'));
const Settings = lazy(() => import('./pages/Settings'));

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('smartdial_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function PageFallback() {
  return (
    <div className="space-y-4">
      <div className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
      <div className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('smartdial_theme', theme);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, [theme]);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPromptEvent(event);
    };

    const handleInstalled = () => {
      setInstallPromptEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleInstallApp = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    await installPromptEvent.userChoice;
    setInstallPromptEvent(null);
  };

  return (
    <BrowserRouter>
      <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          canInstall={Boolean(installPromptEvent)}
          onInstallApp={handleInstallApp}
        />

        <div className="mx-auto flex w-full max-w-7xl flex-1">
          <Sidebar />

          <main className="flex-1 px-4 py-5 pb-24 sm:px-6 lg:py-8 lg:pb-8">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/scan" element={<ScanContacts />} />
                <Route path="/contacts" element={<ContactList />} />
                <Route path="/calling" element={<CallingScreen />} />
                <Route path="/history" element={<CallHistory />} />
                <Route
                  path="/settings"
                  element={<Settings theme={theme} onToggleTheme={handleToggleTheme} />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

