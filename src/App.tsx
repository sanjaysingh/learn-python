import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { SetupPage } from './pages/SetupPage';
import { pythonEngine } from './runtime/pythonEngine';
import { useAppStore } from './store/useAppStore';
import { isDarkTheme } from './themes/themes';

export function App() {
  const theme = useAppStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (isDarkTheme(theme)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    // Warm up Pyodide WebAssembly in background worker immediately on app load
    if (typeof Worker !== 'undefined') {
      pythonEngine.warmup();
    }
  }, []);

  return (
    <HashRouter>
      <div className="h-full flex flex-col bg-[var(--bg)] text-[var(--ink)]">
        <Navbar />
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/learn/:lessonId" element={<LearnPage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/setup" element={<SetupPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </HashRouter>
  );
}

export default App;
