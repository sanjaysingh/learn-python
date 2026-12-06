import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Laptop,
  Loader2,
  Moon,
  Sun,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { pythonEngine, type EngineStatusEvent } from '../runtime/pythonEngine';
import { useAppStore } from '../store/useAppStore';

export function Navbar() {
  const location = useLocation();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const completedCount = useAppStore((s) => s.completedLessons.length);
  const [engineStatus, setEngineStatus] = useState<EngineStatusEvent>(() =>
    pythonEngine.getStatus(),
  );

  useEffect(() => {
    const unsub = pythonEngine.subscribeStatus(setEngineStatus);
    return unsub;
  }, []);

  const isCurriculum = location.pathname === '/' || location.pathname.startsWith('/learn');
  const isPlayground = location.pathname.startsWith('/playground');
  const isSetup = location.pathname.startsWith('/setup');

  return (
    <header className="h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur px-4 flex items-center justify-between gap-3 z-20">
      <div className="flex items-center gap-5 min-w-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-white shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Terminal className="w-4 h-4" />
          </span>
          <span className="text-base">PyCraft</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Main navigation">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              isCurriculum
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Curriculum</span>
          </Link>
          <Link
            to="/playground"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              isPlayground
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Playground</span>
          </Link>
          <Link
            to="/setup"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors ${
              isSetup
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
            }`}
          >
            <Laptop className="w-4 h-4" />
            <span className="hidden sm:inline">Local Setup</span>
            <span className="sm:hidden">Setup</span>
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {/* Runtime status pill */}
        <div
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
            engineStatus.status === 'ready'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30'
              : engineStatus.status === 'error'
                ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30'
                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30'
          }`}
          title={engineStatus.detail}
        >
          {engineStatus.status === 'ready' ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          ) : engineStatus.status === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5" />
          ) : (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          )}
          <span className="max-w-[180px] truncate">{engineStatus.detail}</span>
        </div>

        {/* Completion pill */}
        <Link
          to="/"
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          title="Completed lessons"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>
            {completedCount}/{LESSONS.length} done
          </span>
        </Link>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
