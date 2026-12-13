import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Code2,
  Database,
  Eye,
  Info,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { getAdjacentLessons, getTrackById } from '../data/curriculum';
import { useAppStore } from '../store/useAppStore';
import type { CodeExample, Lesson, LessonChallenge, Track } from '../types/curriculum';

interface LessonPaneProps {
  lesson: Lesson;
  activeChallengeId: string | null;
  completedChallengeIds: string[];
  savedCode: Record<string, string>;
  onLoadExample: (example: CodeExample, runImmediately?: boolean) => void;
  onStartChallenge: (challenge: LessonChallenge, fresh: boolean) => void;
  onLoadSolution: (challenge: LessonChallenge) => void;
}

function sectionLetter(index: number): string {
  return String.fromCharCode(97 + index);
}

const TRACK_COLOR_VAR: Record<Track['accent'], string> = {
  blue: 'var(--track-1)',
  violet: 'var(--track-2)',
  emerald: 'var(--track-3)',
  amber: 'var(--track-4)',
};

function renderFormattedText(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 font-mono text-[0.86em]"
          style={{
            backgroundColor: 'var(--inline-code-bg)',
            color: 'var(--inline-code-fg)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--ink)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function LessonPane({
  lesson,
  activeChallengeId,
  completedChallengeIds,
  savedCode,
  onLoadExample,
  onStartChallenge,
  onLoadSolution,
}: LessonPaneProps) {
  const track = getTrackById(lesson.trackId);
  const trackColor = TRACK_COLOR_VAR[track.accent];
  const { prev, next } = getAdjacentLessons(lesson.id);
  const isCompleted = useAppStore((s) => s.completedLessons.includes(lesson.id));
  const revealedHints = useAppStore((s) => s.revealedHints);
  const revealNextHint = useAppStore((s) => s.revealNextHint);

  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    setConfirmId(null);
  }, [lesson.id]);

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

  let runningExampleCounter = 0;

  return (
    <div className="h-full overflow-y-auto px-6 sm:px-7 py-6 space-y-7 bg-[var(--surface)]">
      {/* Editorial Lesson Header */}
      <div className="space-y-3 border-b border-[var(--border)] pb-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 text-[11px] font-mono">
            <span className="font-semibold" style={{ color: trackColor }}>
              {track.order}. {track.title}
            </span>
            <span className="text-[var(--border-strong)]">/</span>
            <span className="text-[var(--ink-muted)] inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {lesson.estimatedMinutes}m
            </span>
          </div>
          {isCompleted && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-medium border"
              style={{
                backgroundColor: 'var(--run-soft)',
                borderColor: 'var(--run-border)',
                color: 'var(--run)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <Check className="w-3 h-3" strokeWidth={2.5} />
              Completed
            </span>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-[1.75rem] font-medium tracking-tight leading-snug text-[var(--ink)]">
          <span className="font-mono text-sm text-[var(--ink-muted)] mr-2.5 font-normal">
            {String(lesson.number).padStart(2, '0')}
          </span>
          {lesson.title}
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
          {lesson.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {lesson.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-[11px] font-mono bg-[var(--bg-subtle)] text-[var(--ink-muted)] border border-[var(--border)]"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              {tag}
            </span>
          ))}
        </div>

        {datasetNames.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)]">
              <Database className="w-3.5 h-3.5 text-[var(--run)]" />
              Datasets in <code className="font-mono">/workspace</code>:
            </span>
            {datasetNames.map((name) => (
              <span
                key={name}
                className="px-1.5 py-0.5 font-mono border"
                style={{
                  backgroundColor: 'var(--run-soft)',
                  borderColor: 'var(--run-border)',
                  color: 'var(--run)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Teaching Sections */}
      <div className="space-y-7">
        {lesson.sections.map((section, idx) => {
          const sectionExamples = [
            ...(section.example ? [section.example] : []),
            ...(section.examples ?? []),
          ];

          return (
            <section key={idx} className="space-y-3">
              <h2 className="font-display text-lg font-medium text-[var(--ink)] tracking-tight">
                <span className="font-mono text-sm text-[var(--ink-muted)] font-normal mr-2">
                  {sectionLetter(idx)}.{' '}
                </span>
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[14px] leading-[1.7] text-[var(--ink-secondary)]"
                >
                  {renderFormattedText(p)}
                </p>
              ))}

              {section.bullets && (
                <ul className="space-y-2 pl-4 list-disc text-[14px] text-[var(--ink-secondary)] marker:text-[var(--accent)]">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="leading-[1.65]">
                      {renderFormattedText(b)}
                    </li>
                  ))}
                </ul>
              )}

              {section.callout && (
                <div
                  className="border-l-2 px-4 py-3 text-xs space-y-1"
                  style={{
                    borderColor:
                      section.callout.kind === 'pitfall'
                        ? 'var(--trace)'
                        : section.callout.kind === 'tip'
                          ? 'var(--accent)'
                          : 'var(--border-strong)',
                    backgroundColor:
                      section.callout.kind === 'pitfall'
                        ? 'var(--trace-soft)'
                        : section.callout.kind === 'tip'
                          ? 'var(--accent-soft)'
                          : 'var(--bg)',
                    borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                  }}
                >
                  <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                    {section.callout.kind === 'pitfall' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-[var(--trace)] shrink-0" />
                    ) : section.callout.kind === 'tip' ? (
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    ) : (
                      <Info className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                    )}
                    <span>{section.callout.title}</span>
                  </div>
                  <p className="leading-relaxed text-[var(--ink-secondary)]">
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
                    className="border border-[var(--border)] overflow-hidden bg-[var(--bg)]"
                    style={{ borderRadius: 'var(--radius-md)' }}
                  >
                    <div className="px-3.5 py-2.5 border-b border-[var(--border)] flex items-center justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
                          {indexedExamples.length >= 4 && (
                            <span className="font-mono text-[10px] text-[var(--accent)]">
                              #{exNum}
                            </span>
                          )}
                          <span>{example.title}</span>
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          {example.description}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadExample(example, false)}
                          className="px-2.5 py-1 border border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink)] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                          style={{ borderRadius: 'var(--radius-sm)' }}
                        >
                          <Code2 className="w-3 h-3 text-[var(--ink-muted)]" />
                          <span>Load</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLoadExample(example, true)}
                          className="px-2.5 py-1 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-ink)',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          <Play className="w-3 h-3" />
                          <span>Try It</span>
                        </button>
                      </div>
                    </div>
                    <pre
                      className="p-3.5 text-xs font-mono overflow-x-auto leading-relaxed"
                      style={{
                        backgroundColor: 'var(--code-bg)',
                        color: 'var(--code-fg)',
                      }}
                    >
                      {example.code}
                    </pre>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>

      {/* Challenges */}
      <section data-anchor="lesson-challenge" className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[var(--accent)]">
            <Target className="w-4 h-4 shrink-0" />
            <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.14em]">
              Challenges
            </span>
          </div>
          <p className="text-[13px] text-[var(--ink-secondary)] leading-relaxed">
            Each challenge loads its own starter code into the editor. Run Tests grades only
            the challenge you started.
          </p>
        </div>

        {lesson.challenges.map((challenge, challengeIndex) => {
          const revealedHintCount = revealedHints[challenge.id] ?? 0;
          const passed = completedChallengeIds.includes(challenge.id);
          const active = activeChallengeId === challenge.id;
          const saved = savedCode[challenge.id];
          const hasProgress = typeof saved === 'string' && saved !== challenge.starterCode;
          return (
            <article
              key={challenge.id}
              data-testid={`challenge-${challenge.id}`}
              className="border p-5 space-y-4"
              style={{
                borderRadius: 'var(--radius-md)',
                borderColor: active ? 'var(--accent)' : 'var(--accent-border)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Challenge {challengeIndex + 1} of {lesson.challenges.length}
                  </div>
                  <h3 className="font-display text-lg font-medium text-[var(--ink)] mt-1">
                    <span className="font-mono text-sm text-[var(--ink-muted)] font-normal mr-2">
                      {challengeIndex + 1}.{' '}
                    </span>
                    {challenge.title}
                  </h3>
                </div>
                {passed && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono font-medium border shrink-0"
                    style={{
                      backgroundColor: 'var(--run-soft)',
                      borderColor: 'var(--run-border)',
                      color: 'var(--run)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                    Passed
                  </span>
                )}
              </div>

              <p className="text-[13.5px] text-[var(--ink-secondary)] leading-relaxed">
                {renderFormattedText(challenge.summary)}
              </p>

              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  Requirements
                </div>
                <ul className="space-y-2 text-xs text-[var(--ink-secondary)]">
                  {challenge.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span
                        className="w-4 h-4 font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5 border border-[var(--accent-border)] bg-[var(--surface)] text-[var(--accent)]"
                        style={{ borderRadius: 'var(--radius-sm)' }}
                      >
                        {idx + 1}
                      </span>
                      <span>{renderFormattedText(req)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid={`start-challenge-${challenge.id}`}
                  onClick={() => onStartChallenge(challenge, !hasProgress)}
                  className="px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-ink)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{hasProgress ? 'Continue in editor' : 'Start in editor'}</span>
                </button>
                {hasProgress && (
                  <button
                    type="button"
                    onClick={() => onStartChallenge(challenge, true)}
                    className="px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Start over</span>
                  </button>
                )}
                {active && (
                  <span className="text-[11px] font-mono text-[var(--accent)]">
                    Run Tests checks this challenge
                  </span>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
                {revealedHintCount > 0 && (
                  <div className="space-y-2">
                    {challenge.hints.slice(0, revealedHintCount).map((hint, idx) => (
                      <div
                        key={idx}
                        className="border border-[var(--trace-border)] bg-[var(--bg)] p-2.5 text-xs text-[var(--ink-secondary)] flex items-start gap-2"
                        style={{ borderRadius: 'var(--radius-sm)' }}
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-[var(--trace)] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-[var(--ink)]">
                            Hint {idx + 1}:{' '}
                          </span>
                          <span>{renderFormattedText(hint)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  {revealedHintCount < challenge.hints.length ? (
                    <button
                      type="button"
                      onClick={() => revealNextHint(challenge.id, challenge.hints.length)}
                      className="px-3 py-1.5 border border-[var(--trace-border)] bg-[var(--surface)] hover:bg-[var(--trace-soft)] text-[var(--ink)] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                      style={{ borderRadius: 'var(--radius-sm)' }}
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[var(--trace)]" />
                      <span>
                        Reveal Hint ({revealedHintCount}/{challenge.hints.length})
                      </span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                      All hints revealed
                    </span>
                  )}

                  {confirmId !== challenge.id ? (
                    <button
                      type="button"
                      onClick={() => setConfirmId(challenge.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg)] flex items-center gap-1.5 transition-colors cursor-pointer"
                      style={{ borderRadius: 'var(--radius-sm)' }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Load Solution</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadSolution(challenge);
                          setConfirmId(null);
                        }}
                        className="px-2.5 py-1 bg-[var(--ink)] text-[var(--surface)] text-xs font-semibold cursor-pointer"
                        style={{ borderRadius: 'var(--radius-sm)' }}
                      >
                        Confirm Load Solution
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="px-2 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Prev / Next Navigation Footer */}
      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
        {prev ? (
          <Link
            to={`/learn/${prev.id}`}
            className="px-3 py-2 border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)] text-xs font-medium flex items-center gap-1.5 text-[var(--ink)] transition-colors"
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            <span className="truncate max-w-[150px]">
              {prev.number}. {prev.title}
            </span>
          </Link>
        ) : (
          <Link
            to="/"
            className="px-3 py-2 border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)] text-xs font-medium flex items-center gap-1.5 text-[var(--ink)] transition-colors"
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            <span>All Tracks</span>
          </Link>
        )}

        {next && (
          <Link
            to={`/learn/${next.id}`}
            className="px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <span className="truncate max-w-[170px]">
              Next: {next.number}. {next.title}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
