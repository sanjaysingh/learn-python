import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Download,
  Globe,
  Laptop,
  Layers,
  RotateCcw,
  Sparkles,
  Terminal,
  Upload,
} from 'lucide-react';
import { getLessonsByTrack, LESSONS, TRACKS } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { Track } from '../types/curriculum';

const TRACK_ICON: Record<Track['icon'], typeof Compass> = {
  compass: Compass,
  layers: Layers,
  globe: Globe,
  chart: BarChart3,
};

const TRACK_STYLES: Record<
  Track['accent'],
  { border: string; iconBg: string; bar: string; pill: string }
> = {
  blue: {
    border: 'border-blue-200/80 dark:border-blue-500/25',
    iconBg: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    bar: 'bg-blue-600 dark:bg-blue-500',
    pill: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  },
  violet: {
    border: 'border-violet-200/80 dark:border-violet-500/25',
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    bar: 'bg-violet-600 dark:bg-violet-500',
    pill: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  },
  emerald: {
    border: 'border-emerald-200/80 dark:border-emerald-500/25',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    bar: 'bg-emerald-600 dark:bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  amber: {
    border: 'border-amber-200/80 dark:border-amber-500/25',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    bar: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  },
};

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
    <main className="flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Hero */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white via-blue-50/40 to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 p-6 sm:p-9 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300">
                <Terminal className="w-3.5 h-3.5" />
                <span>100% In-Browser Python 3.12 · Zero Setup</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Learn Python by Building &amp; Tracing Real Programs
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Write real Python right in your browser, step through variables and memory
                line-by-line, verify solutions with automated unit tests, test SQLite-backed
                web APIs, and plot charts with NumPy, Pandas, and Matplotlib.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/learn/${nextLesson.id}`}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <span>
                    {completedLessons.length > 0 || lastLessonId
                      ? `Continue: ${nextLesson.number}. ${nextLesson.title}`
                      : 'Start Lesson 1'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/playground"
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Open Sandbox Playground</span>
                </Link>
                <Link
                  to="/setup"
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Laptop className="w-4 h-4" />
                  <span>Local Setup Guide</span>
                </Link>
              </div>
            </div>

            {/* Progress Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/80 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Your Progress
                </span>
                <span className="text-lg font-bold font-mono text-blue-600 dark:text-blue-400">
                  {completionPct}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-500"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 border border-slate-200/70 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">Completed</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {completedLessons.length}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      / {LESSONS.length}
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 border border-slate-200/70 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">Tracks</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {TRACKS.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              icon: Sparkles,
              title: 'Step-by-Step Visualizer',
              desc: 'Scrub execution line-by-line to inspect call stack frames, object IDs, and aliasing.',
            },
            {
              icon: CheckCircle2,
              title: 'Automated Test Suite',
              desc: 'Every lesson includes practical requirements, progressive hints, and instant unit tests.',
            },
            {
              icon: Globe,
              title: 'Live Web & SQLite Lab',
              desc: 'Write decorator routes and SQLite APIs, then send GET/POST requests and preview HTML.',
            },
            {
              icon: BarChart3,
              title: 'NumPy, Pandas & Plots',
              desc: 'Run vectorized math, explore styled DataFrames, and render Matplotlib figures natively.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-2"
              >
                <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {feat.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* 4 Curriculum Tracks */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Curriculum Tracks
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Start from Track 1 or jump directly to any topic — every lesson is unlocked and
              ready to run.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {TRACKS.map((track) => {
              const Icon = TRACK_ICON[track.icon];
              const styles = TRACK_STYLES[track.accent];
              const lessons = getLessonsByTrack(track.id);
              const doneInTrack = lessons.filter((l) =>
                completedLessons.includes(l.id),
              ).length;
              const pct = Math.round((doneInTrack / lessons.length) * 100);

              return (
                <div
                  key={track.id}
                  className={`rounded-2xl border ${styles.border} bg-white dark:bg-slate-900/70 overflow-hidden flex flex-col shadow-xs`}
                >
                  <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles.iconBg}`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Track {track.order}
                          </div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {track.title}
                          </h3>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold shrink-0 ${styles.pill}`}
                      >
                        {doneInTrack}/{lessons.length}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {track.description}
                    </p>

                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${styles.bar} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
                    {lessons.map((lesson) => {
                      const done = completedLessons.includes(lesson.id);
                      return (
                        <Link
                          key={lesson.id}
                          to={`/learn/${lesson.id}`}
                          className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                                done
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {done ? <CheckCircle2 className="w-4 h-4" /> : lesson.number}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                {lesson.title}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                Project: {lesson.projectTitle}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 text-xs text-slate-400">
                            <span className="hidden sm:inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {lesson.estimatedMinutes}m
                            </span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform text-slate-400 group-hover:text-blue-500" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Local Progress & Backup Footer */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Local Progress &amp; Backup
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              All code edits and completed lessons are saved locally in your browser. Export a
              JSON backup anytime to transfer across devices.
            </p>
            {backupNotice && (
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1.5 font-medium">
                {backupNotice}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExport}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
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
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 inline-flex items-center gap-1.5"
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
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1.5 text-xs text-slate-500"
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
