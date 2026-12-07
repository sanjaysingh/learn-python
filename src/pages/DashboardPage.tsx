import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { getLessonsByTrack, LESSONS, TRACKS } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { Track } from '../types/curriculum';

const TRACK_COLOR_VAR: Record<Track['accent'], string> = {
  blue: 'var(--track-1)',
  violet: 'var(--track-2)',
  emerald: 'var(--track-3)',
  amber: 'var(--track-4)',
};

const CAPABILITIES = [
  {
    num: '01',
    title: 'Step-by-Step Visualizer',
    desc: 'Scrub execution line-by-line to inspect call stack frames, object IDs, and list aliasing.',
  },
  {
    num: '02',
    title: 'Automated Test Suite',
    desc: 'Practical requirements, progressive hints, and instant unit tests built into every lesson.',
  },
  {
    num: '03',
    title: 'Live Web & SQLite Lab',
    desc: 'Author decorator routes and SQLite APIs, dispatch HTTP requests, and preview HTML live.',
  },
  {
    num: '04',
    title: 'NumPy, Pandas & Plots',
    desc: 'Run vectorized math, explore formatted DataFrames, and render Matplotlib figures natively.',
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function DashboardPage() {
  const completedLessons = useAppStore((s) => s.completedLessons);
  const lastLessonId = useAppStore((s) => s.lastLessonId);
  const exportBackup = useAppStore((s) => s.exportBackup);
  const importBackup = useAppStore((s) => s.importBackup);
  const resetAllProgress = useAppStore((s) => s.resetAllProgress);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const nextLesson =
    (lastLessonId && LESSONS.find((l) => l.id === lastLessonId)) ||
    LESSONS.find((l) => !completedLessons.includes(l.id)) ||
    LESSONS[0];

  const completionPct = Math.round((completedLessons.length / LESSONS.length) * 100);

  const handleExport = () => {
    const data = exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pycraft-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Progress backup exported as JSON.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const result = importBackup(parsed);
      setBackupNotice(
        result.ok
          ? 'Progress restored successfully!'
          : result.error || 'Could not import backup.',
      );
    } catch {
      setBackupNotice('Invalid JSON file. Please select a valid PyCraft backup.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <main className="flex-1 overflow-y-auto studio-canvas">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-9 sm:py-14 space-y-12 sm:space-y-14">
        {/* Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold">
                <span
                  className="w-2 h-2"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                Python 3.12 · In-Browser Studio
              </span>
              <span className="opacity-40">/</span>
              <span>Zero Setup</span>
              <span className="opacity-40">/</span>
              <span>{LESSONS.length} Hands-On Lessons</span>
            </div>

            <h1 className="font-display text-4xl sm:text-[3.25rem] font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--ink)]">
              Learn Python by{' '}
              <span className="text-[var(--accent)]">building &amp; tracing</span>{' '}
              real programs
            </h1>

            <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
              Write real Python right in your browser, step through variables and memory
              line-by-line, verify solutions with automated unit tests, test SQLite-backed
              web APIs, and plot charts with NumPy, Pandas, and Matplotlib.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/learn/${nextLesson.id}`}
                className="px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 transition-colors"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <span>
                  {completedLessons.length > 0 || lastLessonId
                    ? `Continue: ${nextLesson.number}. ${nextLesson.title}`
                    : 'Start Lesson 01'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/playground"
                className="px-4 py-2.5 border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink)] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                <span>Open Playground</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              </Link>

              <Link
                to="/setup"
                className="px-3 py-2.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] inline-flex items-center gap-1 transition-colors underline-offset-4 hover:underline"
              >
                <span>Local Setup Guide</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Minimalist Study Ledger */}
          <aside className="lg:col-span-4 lg:border-l lg:border-[var(--border)] lg:pl-8 space-y-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Study Ledger
              </span>
              <span className="font-mono text-xs text-[var(--ink-muted)]">
                {completedLessons.length} / {LESSONS.length} completed
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl font-medium tracking-tight text-[var(--ink)] tabular-nums">
                {completionPct}%
              </span>
              <span className="text-xs text-[var(--ink-muted)]">
                across {TRACKS.length} tracks
              </span>
            </div>

            {/* Per-track segmented hairline meter */}
            <div className="space-y-2.5 pt-1">
              {TRACKS.map((track) => {
                const trackLessons = getLessonsByTrack(track.id);
                const done = trackLessons.filter((l) =>
                  completedLessons.includes(l.id),
                ).length;
                const pct = Math.round((done / trackLessons.length) * 100);
                const colorVar = TRACK_COLOR_VAR[track.accent];

                return (
                  <div key={track.id} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--ink-secondary)] truncate pr-2">
                        <span className="font-mono text-[var(--ink-muted)] mr-1.5">
                          {pad2(track.order)}
                        </span>
                        {track.title}
                      </span>
                      <span className="font-mono text-[var(--ink-muted)] shrink-0">
                        {done}/{trackLessons.length}
                      </span>
                    </div>
                    <div className="h-[3px] w-full bg-[var(--border)] overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: colorVar,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </section>

        {/* Numbered Capabilities Strip */}
        <section className="border-y border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
          {CAPABILITIES.map((cap) => (
            <div key={cap.num} className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0 space-y-1.5">
              <div className="font-mono text-[11px] text-[var(--accent)] font-medium">
                {cap.num}
              </div>
              <h2 className="text-sm font-semibold text-[var(--ink)] tracking-tight">
                {cap.title}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                {cap.desc}
              </p>
            </div>
          ))}
        </section>

        {/* 4 Curriculum Tracks — Editorial Syllabus */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Syllabus
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink)] mt-1">
                Curriculum Tracks
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-md sm:text-right">
              Start from Track 01 or jump directly into any topic — every lesson is
              unlocked and ready to execute.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {TRACKS.map((track) => {
              const colorVar = TRACK_COLOR_VAR[track.accent];
              const lessons = getLessonsByTrack(track.id);
              const doneInTrack = lessons.filter((l) =>
                completedLessons.includes(l.id),
              ).length;
              const pct = Math.round((doneInTrack / lessons.length) * 100);

              return (
                <article
                  key={track.id}
                  className="border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-subtle)',
                  }}
                >
                  {/* Signature hairline accent bar */}
                  <div className="h-[3px] w-full" style={{ backgroundColor: colorVar }} />

                  <div className="p-5 sm:p-6 border-b border-[var(--border)] space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div
                          className="text-[11px] font-mono uppercase tracking-[0.14em] font-medium"
                          style={{ color: colorVar }}
                        >
                          Track {pad2(track.order)}
                        </div>
                        <h3 className="font-display text-xl font-medium text-[var(--ink)] mt-0.5 tracking-tight">
                          {track.title}
                        </h3>
                      </div>
                      <span className="font-mono text-xs px-2 py-0.5 border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] shrink-0">
                        {doneInTrack}/{lessons.length}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                      {track.description}
                    </p>

                    <div className="h-[2px] w-full bg-[var(--border)] overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: colorVar,
                        }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-[var(--border)] flex-1">
                    {lessons.map((lesson) => {
                      const done = completedLessons.includes(lesson.id);
                      return (
                        <Link
                          key={lesson.id}
                          to={`/learn/${lesson.id}`}
                          className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--surface-hover)] transition-colors group"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span
                              className="w-6 h-6 text-[11px] font-mono font-medium flex items-center justify-center shrink-0 mt-0.5 border"
                              style={{
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: done
                                  ? 'var(--run-soft)'
                                  : 'var(--bg-subtle)',
                                borderColor: done
                                  ? 'var(--run-border)'
                                  : 'var(--border)',
                                color: done ? 'var(--run)' : 'var(--ink-muted)',
                              }}
                            >
                              {done ? (
                                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                              ) : (
                                pad2(lesson.number)
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors truncate">
                                {lesson.title}
                              </div>
                              <div className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                                {lesson.projectTitle}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 text-xs font-mono text-[var(--ink-muted)]">
                            <span className="hidden sm:inline">
                              {lesson.estimatedMinutes}m
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-[var(--accent)] transition-all" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Quiet Local Progress & Backup Ledger */}
        <section className="border-t border-[var(--border)] pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Local Storage &amp; Backup
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Code edits and completed lessons are stored locally in your browser. Export a
              JSON snapshot anytime to transfer across devices.
            </p>
            {backupNotice && (
              <p className="text-xs font-medium text-[var(--accent)] pt-0.5">
                {backupNotice}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="px-3 py-1.5 border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <Download className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <Upload className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3 py-1.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                    setBackupNotice('All local progress cleared.');
                  }}
                  className="px-2.5 py-1.5 bg-[var(--danger)] text-white text-xs font-semibold cursor-pointer"
                  style={{ borderRadius: 'var(--radius-sm)' }}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
