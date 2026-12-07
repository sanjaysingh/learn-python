import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, Loader2, Moon, Sun } from 'lucide-react';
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

  const navLinkClass = (active: boolean) =>
    `relative h-14 px-2.5 sm:px-3 text-xs sm:text-[13px] font-medium flex items-center transition-colors ${
      active
        ? 'text-[var(--ink)]'
        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
    }`;

  return (
    <header className="h-14 shrink-0 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-3 z-30">
      <div className="flex items-center gap-5 sm:gap-7 min-w-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[var(--ink)] shrink-0 group"
        >
          <span
            className="w-7 h-7 bg-[var(--ink)] text-[var(--surface)] flex items-center justify-center font-mono text-[11px] font-semibold tracking-tighter relative"
            style={{ borderRadius: 'var(--radius-sm)' }}
            aria-hidden="true"
          >
            Py
            <span
              className="w-1.5 h-1.5 rounded-full absolute -bottom-0.5 -right-0.5 ring-2 ring-[var(--surface)]"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight leading-none">
            PyCraft
          </span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Main navigation">
          <Link to="/" className={navLinkClass(isCurriculum)}>
            <span>Curriculum</span>
            {isCurriculum && (
              <span
                className="absolute bottom-0 left-2.5 right-2.5 h-[2px]"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
          </Link>
          <Link to="/playground" className={navLinkClass(isPlayground)}>
            <span>Playground</span>
            {isPlayground && (
              <span
                className="absolute bottom-0 left-2.5 right-2.5 h-[2px]"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
          </Link>
          <Link to="/setup" className={navLinkClass(isSetup)}>
            <span className="hidden sm:inline">Local Setup</span>
            <span className="sm:hidden">Setup</span>
            {isSetup && (
              <span
                className="absolute bottom-0 left-2.5 right-2.5 h-[2px]"
                style={{ backgroundColor: 'var(--accent)' }}
              />
            )}
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div
          className="hidden md:flex items-center gap-2 text-[11px] font-mono text-[var(--ink-muted)]"
          title={engineStatus.detail}
        >
          {engineStatus.status === 'ready' ? (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--run)' }}
            />
          ) : engineStatus.status === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5 text-[var(--danger)] shrink-0" />
          ) : (
            <Loader2 className="w-3 h-3 animate-spin text-[var(--trace)] shrink-0" />
          )}
          <span className="max-w-[165px] truncate">{engineStatus.detail}</span>
        </div>

        <span
          className="hidden md:inline-block h-4 w-px bg-[var(--border)]"
          aria-hidden="true"
        />

        <Link
          to="/"
          className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
          title="Completed lessons"
        >
          <span className="text-[var(--ink)] font-semibold">{completedCount}</span>
          <span>/</span>
          <span>{LESSONS.length}</span>
          <span className="text-[10px] uppercase tracking-wider hidden lg:inline">
            done
          </span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="h-8 w-8 flex items-center justify-center border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          style={{ borderRadius: 'var(--radius-sm)' }}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
