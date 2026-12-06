import { Fragment, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Database,
  Eye,
  Info,
  Lightbulb,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import { getAdjacentLessons, getTrackById } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { CodeExample, Lesson } from '../types/curriculum';

interface LessonPaneProps {
  lesson: Lesson;
  onLoadExample: (example: CodeExample, runImmediately?: boolean) => void;
  onLoadSolution: (code: string) => void;
}

const ACCENT_BADGE: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
  violet: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
  emerald: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
};

function renderFormattedText(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function LessonPane({
  lesson,
  onLoadExample,
  onLoadSolution,
}: LessonPaneProps) {
  const track = getTrackById(lesson.trackId);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const isCompleted = useAppStore((s) => s.completedLessons.includes(lesson.id));
  const revealedHintCount = useAppStore((s) => s.revealedHints[lesson.id] ?? 0);
  const revealNextHint = useAppStore((s) => s.revealNextHint);

  const [confirmSolution, setConfirmSolution] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const indexedExamples = useMemo(() => {
    const list: Array<{ index: number; sectionIdx: number; example: CodeExample }> = [];
    let counter = 0;
    lesson.sections.forEach((section, sIdx) => {
      const items = [
        ...(section.example ? [section.example] : []),
        ...(section.examples ?? []),
      ];
      items.forEach((ex) => {
        counter += 1;
        list.push({ index: counter, sectionIdx: sIdx, example: ex });
      });
    });
    return list;
  }, [lesson.sections]);

  const datasetNames = useMemo(
    () => (lesson.files ? Object.keys(lesson.files) : []),
    [lesson.files],
  );

  const scrollToAnchor = (anchorId: string) => {
    const container = scrollContainerRef.current;
    const target = container?.querySelector<HTMLElement>(`[data-anchor="${anchorId}"]`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  let runningExampleCounter = 0;

  return (
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto px-5 py-5 space-y-6 bg-white dark:bg-slate-950"
    >
      {/* Header */}
      <div className="space-y-2.5 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                ACCENT_BADGE[track.accent]
              }`}
            >
              Track {track.order}: {track.title}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {lesson.estimatedMinutes} min
            </span>
            {indexedExamples.length >= 4 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {indexedExamples.length} Examples
              </span>
            )}
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Completed
            </span>
          )}
        </div>

        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          {lesson.number}. {lesson.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">{lesson.subtitle}</p>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {lesson.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800"
            >
              {tag}
            </span>
          ))}
        </div>

        {datasetNames.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
              <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Datasets in <code className="font-mono">/workspace</code>:
            </span>
            {datasetNames.map((name) => (
              <span
                key={name}
                className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 font-mono border border-emerald-200/70 dark:border-emerald-500/25"
              >
                {name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Quick-Jump Examples Index for Example-Rich Lessons */}
      {indexedExamples.length >= 4 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 overflow-hidden">
          <button
            type="button"
            onClick={() => setExamplesOpen((open) => !open)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors"
          >
            <span>Interactive Examples ({indexedExamples.length}) — Click to jump or run</span>
            {examplesOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>
          {examplesOpen && (
            <div className="px-3 pb-3 pt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
              <div className="grid grid-cols-1 gap-1">
                {indexedExamples.map(({ index, example }) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-white dark:hover:bg-slate-900 transition-colors text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToAnchor(`example-${index}`)}
                      className="flex items-center gap-2 text-left min-w-0 flex-1 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                        {index}
                      </span>
                      <span className="truncate font-medium">{example.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onLoadExample(example, true)}
                      className="px-2 py-0.5 rounded bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white text-[10px] font-semibold flex items-center gap-1 shrink-0 transition-colors"
                      title={`Run Example ${index}: ${example.title}`}
                    >
                      <Play className="w-2.5 h-2.5" />
                      <span>Run</span>
                    </button>
                  </div>
                ))}
              </div>
              <div className="pt-1 border-t border-slate-200/70 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => scrollToAnchor('lesson-challenge')}
                  className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                >
                  <Target className="w-3 h-3" />
                  <span>Jump to Practical Challenge</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Teaching Sections */}
      <div className="space-y-6">
        {lesson.sections.map((section, idx) => {
          const sectionExamples = [
            ...(section.example ? [section.example] : []),
            ...(section.examples ?? []),
          ];

          return (
            <section key={idx} className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  {renderFormattedText(p)}
                </p>
              ))}

              {section.bullets && (
                <ul className="space-y-1.5 pl-4 list-disc text-sm text-slate-700 dark:text-slate-300">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="leading-relaxed">
                      {renderFormattedText(b)}
                    </li>
                  ))}
                </ul>
              )}

              {section.callout && (
                <div
                  className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                    section.callout.kind === 'pitfall'
                      ? 'border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100'
                      : section.callout.kind === 'tip'
                        ? 'border-blue-200 bg-blue-50/70 text-blue-950 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-100'
                        : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <div className="font-semibold flex items-center gap-1.5">
                    {section.callout.kind === 'pitfall' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    ) : section.callout.kind === 'tip' ? (
                      <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
                    ) : (
                      <Info className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span>{section.callout.title}</span>
                  </div>
                  <p className="leading-relaxed opacity-90">
                    {renderFormattedText(section.callout.body)}
                  </p>
                </div>
              )}

              {sectionExamples.map((example, exIdx) => {
                runningExampleCounter += 1;
                const exNum = runningExampleCounter;
                return (
                  <div
                    key={exIdx}
                    data-anchor={`example-${exNum}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-900/70"
                  >
                    <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          {indexedExamples.length >= 4 && (
                            <span className="px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300 font-mono text-[10px] font-bold shrink-0">
                              #{exNum}
                            </span>
                          )}
                          <span>{example.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {example.description}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadExample(example, false)}
                          className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium flex items-center gap-1"
                        >
                          <Code2 className="w-3 h-3" />
                          <span>Load</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLoadExample(example, true)}
                          className="px-2 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" />
                          <span>Try It</span>
                        </button>
                      </div>
                    </div>
                    <pre className="p-3 text-xs font-mono bg-slate-950 text-slate-100 overflow-x-auto leading-relaxed">
                      {example.code}
                    </pre>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>

      {/* Hands-On Challenge Card */}
      <section
        data-anchor="lesson-challenge"
        className="rounded-2xl border-2 border-blue-200 dark:border-blue-500/35 bg-blue-50/40 dark:bg-blue-500/5 p-4 space-y-3.5"
      >
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
          <Target className="w-4 h-4 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Practical Challenge
          </span>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {lesson.challenge.title}
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
            {renderFormattedText(lesson.challenge.summary)}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Requirements:
          </div>
          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
            {lesson.challenge.requirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="w-4 h-4 rounded-full bg-blue-600/15 text-blue-700 dark:text-blue-300 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{renderFormattedText(req)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Progressive Hints */}
        <div className="pt-2 border-t border-blue-200/70 dark:border-blue-500/20 space-y-2">
          {revealedHintCount > 0 && (
            <div className="space-y-1.5">
              {lesson.challenge.hints.slice(0, revealedHintCount).map((hint, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 p-2.5 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Hint {idx + 1}: </span>
                    <span>{renderFormattedText(hint)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
            {revealedHintCount < lesson.challenge.hints.length ? (
              <button
                type="button"
                onClick={() => revealNextHint(lesson.id, lesson.challenge.hints.length)}
                className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>
                  Reveal Hint ({revealedHintCount}/{lesson.challenge.hints.length})
                </span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                All hints revealed
              </span>
            )}

            {!confirmSolution ? (
              <button
                type="button"
                onClick={() => setConfirmSolution(true)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Load Solution</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onLoadSolution(lesson.challenge.solutionCode);
                    setConfirmSolution(false);
                  }}
                  className="px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold"
                >
                  Confirm Load Solution
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSolution(false)}
                  className="px-2 py-1 rounded-md text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Prev / Next Navigation Footer */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        {prev ? (
          <Link
            to={`/learn/${prev.id}`}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 text-xs font-medium flex items-center gap-1.5 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="truncate max-w-[140px]">
              {prev.number}. {prev.title}
            </span>
          </Link>
        ) : (
          <Link
            to="/"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 text-xs font-medium flex items-center gap-1.5 text-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Tracks</span>
          </Link>
        )}

        {next && (
          <Link
            to={`/learn/${next.id}`}
            className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span className="truncate max-w-[160px]">
              Next: {next.number}. {next.title}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
