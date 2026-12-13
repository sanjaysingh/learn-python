import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  Check,
  Code2,
  Download,
  FlaskConical,
  List,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { CodeEditor, WordWrapToggle } from '../components/CodeEditor';
import { LessonPane } from '../components/LessonPane';
import { OutputDrawer, type OutputTab } from '../components/OutputDrawer';
import { SplitPane } from '../components/SplitPane';
import { getLessonById, getLessonsByTrack, LESSONS, TRACKS } from '../data/curriculum';
import { pythonEngine } from '../runtime/pythonEngine';
import { useAppStore } from '../store/useAppStore';
import type {
  CodeExample,
  ExecutionResult,
  LessonChallenge,
  TestRunResult,
  TraceResult,
  WebHttpRequest,
} from '../types/curriculum';

const IDLE_NOTE = `# Nothing is loaded in the editor yet.
# Try an example from the lesson, or start a challenge.
# Run Tests appears only after you start a challenge.
`;

type EditorMode =
  | { kind: 'idle' }
  | { kind: 'example'; title: string }
  | { kind: 'challenge'; challengeId: string };

export function LearnPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const lesson = getLessonById(lessonId);

  const theme = useAppStore((s) => s.theme);
  const wordWrap = useAppStore((s) => s.wordWrap);
  const completedLessons = useAppStore((s) => s.completedLessons);
  const completedChallenges = useAppStore((s) => s.completedChallenges);
  const savedCode = useAppStore((s) => s.savedCode);
  const saveLessonCode = useAppStore((s) => s.saveLessonCode);
  const resetLessonCode = useAppStore((s) => s.resetLessonCode);
  const recordChallengePassed = useAppStore((s) => s.recordChallengePassed);
  const setLastLessonId = useAppStore((s) => s.setLastLessonId);

  const [mode, setMode] = useState<EditorMode>({ kind: 'idle' });
  const [code, setCode] = useState<string>(IDLE_NOTE);
  const [stdin, setStdin] = useState<string>('');
  const [activeTab, setActiveTab] = useState<OutputTab>(
    () => lesson?.featuredTab ?? 'console',
  );
  const [execution, setExecution] = useState<ExecutionResult | null>(null);
  const [trace, setTrace] = useState<TraceResult | null>(null);
  const [traceStep, setTraceStep] = useState(0);
  const [testResult, setTestResult] = useState<TestRunResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'lesson' | 'ide'>('lesson');

  // Reset local editor/output state whenever lesson changes
  useEffect(() => {
    if (!lesson) return;
    setLastLessonId(lesson.id);
    setMode({ kind: 'idle' });
    setCode(IDLE_NOTE);
    setStdin('');
    setExecution(null);
    setTrace(null);
    setTraceStep(0);
    setTestResult(null);
    setActiveTab(lesson.featuredTab === 'tests' ? 'console' : lesson.featuredTab ?? 'console');
  }, [lesson, setLastLessonId]);

  const handleCodeChange = useCallback(
    (next: string) => {
      setCode(next);
      if (lesson && mode.kind === 'challenge') {
        saveLessonCode(mode.challengeId, next);
      }
    },
    [lesson, mode, saveLessonCode],
  );

  const runCustomCode = useCallback(
    async (sourceCode: string, customStdin?: string) => {
      if (!lesson) return;
      setIsRunning(true);
      try {
        const res = await pythonEngine.runCode(sourceCode, {
          stdin: customStdin ?? stdin,
          files: lesson.files,
        });
        setExecution(res);
        if (res.error) {
          setActiveTab('console');
        } else if (res.plots.length > 0 || res.tables.length > 0) {
          setActiveTab('plots');
        } else if (res.hasWebApp) {
          setActiveTab('web');
        } else {
          setActiveTab('console');
        }
      } finally {
        setIsRunning(false);
      }
    },
    [lesson, stdin],
  );

  const handleRun = useCallback(() => {
    void runCustomCode(code);
  }, [code, runCustomCode]);

  const handleTrace = useCallback(async () => {
    if (!lesson) return;
    setIsRunning(true);
    setActiveTab('visualizer');
    try {
      const res = await pythonEngine.traceCode(code, {
        stdin,
        files: lesson.files,
      });
      setTrace(res);
      setExecution(res);
      setTraceStep(0);
    } finally {
      setIsRunning(false);
    }
  }, [code, lesson, stdin]);

  const activeChallenge =
    lesson && mode.kind === 'challenge'
      ? lesson.challenges.find((challenge) => challenge.id === mode.challengeId) ?? null
      : null;

  const handleRunTests = useCallback(async () => {
    if (!lesson || !activeChallenge) return;
    setIsRunning(true);
    setActiveTab('tests');
    try {
      const res = await pythonEngine.runTests(code, activeChallenge.tests, {
        stdin,
        files: lesson.files,
      });
      setTestResult(res);
      if (res.error) {
        setExecution({
          stdout: res.stdout,
          stderr: res.stderr,
          error: res.error,
          plots: [],
          tables: [],
          files: [],
          hasWebApp: false,
          webRoutes: [],
          durationMs: res.durationMs,
        });
      }
      if (res.allPassed) {
        recordChallengePassed(
          lesson.id,
          activeChallenge.id,
          lesson.challenges.map((challenge) => challenge.id),
        );
      }
    } finally {
      setIsRunning(false);
    }
  }, [activeChallenge, code, lesson, recordChallengePassed, stdin]);

  const handleStop = useCallback(() => {
    pythonEngine.abort('Execution stopped by user.');
    setIsRunning(false);
  }, []);

  const handleLoadExample = useCallback(
    (example: CodeExample, runImmediately = false) => {
      setMode({ kind: 'example', title: example.title });
      setCode(example.code);
      if (example.stdin !== undefined) setStdin(example.stdin);
      setTestResult(null);
      setMobileView('ide');
      setActiveTab((tab) => (tab === 'tests' ? 'console' : tab));
      if (runImmediately) {
        void runCustomCode(example.code, example.stdin ?? '');
      }
    },
    [runCustomCode],
  );

  const handleStartChallenge = useCallback(
    (challenge: LessonChallenge, fresh: boolean) => {
      const stored = fresh ? undefined : savedCode[challenge.id];
      const nextCode =
        stored && stored !== challenge.starterCode ? stored : challenge.starterCode;
      if (fresh) resetLessonCode(challenge.id);
      setMode({ kind: 'challenge', challengeId: challenge.id });
      setCode(fresh ? challenge.starterCode : nextCode);
      setStdin(challenge.defaultStdin ?? '');
      setTestResult(null);
      setExecution(null);
      setTrace(null);
      setTraceStep(0);
      setActiveTab('tests');
      setMobileView('ide');
    },
    [resetLessonCode, savedCode],
  );

  const handleLoadSolution = useCallback(
    (challenge: LessonChallenge) => {
      setMode({ kind: 'challenge', challengeId: challenge.id });
      setCode(challenge.solutionCode);
      saveLessonCode(challenge.id, challenge.solutionCode);
      setStdin(challenge.defaultStdin ?? '');
      setTestResult(null);
      setActiveTab('tests');
      setMobileView('ide');
    },
    [saveLessonCode],
  );

  const handleReset = () => {
    if (!activeChallenge) return;
    resetLessonCode(activeChallenge.id);
    setCode(activeChallenge.starterCode);
    setStdin(activeChallenge.defaultStdin ?? '');
    setTrace(null);
    setTraceStep(0);
    setTestResult(null);
  };

  const handleDownloadPy = () => {
    if (!lesson) return;
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lesson.id}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendHttp = useCallback(
    (req: WebHttpRequest) => pythonEngine.dispatchHttp(req),
    [],
  );

  if (!lesson) {
    return <Navigate to={`/learn/${LESSONS[0].id}`} replace />;
  }

  const activeTraceLine =
    activeTab === 'visualizer' && trace && trace.steps[traceStep]
      ? trace.steps[traceStep].line
      : null;

  const editorWorkspace = (
    <div className="h-full flex flex-col overflow-hidden bg-[var(--surface)]">
      {/* Editor Action Bar */}
      <div className="h-11 px-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--run)',
              color: 'var(--run-ink)',
              borderRadius: 'var(--radius-sm)',
            }}
            title="Run Python (Ctrl+Enter)"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={() => void handleTrace()}
            disabled={isRunning}
            className="px-2.5 py-1.5 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50 border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--trace-soft)',
              borderColor: 'var(--trace-border)',
              color: 'var(--trace)',
              borderRadius: 'var(--radius-sm)',
            }}
            title="Trace execution step-by-step"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Step Trace</span>
          </button>

          {activeChallenge && (
            <button
              type="button"
              data-testid="run-tests"
              onClick={() => void handleRunTests()}
              disabled={isRunning}
              className="px-2.5 py-1.5 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
                borderRadius: 'var(--radius-sm)',
              }}
              title="Run tests for the loaded challenge (Shift+Enter)"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Run Tests</span>
            </button>
          )}

          {isRunning && (
            <button
              type="button"
              onClick={handleStop}
              className="px-2.5 py-1.5 bg-[var(--danger)] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
              title="Stop execution and reset Python runtime"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <WordWrapToggle />
          {activeChallenge && (
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
              title="Reset this challenge to its starter code"
              aria-label="Reset starter code"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPy}
            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
            title="Download .py file"
            aria-label="Download Python file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div
        data-testid="editor-context"
        className="px-3 py-2 border-b border-[var(--border)] text-xs leading-relaxed"
        style={{
          backgroundColor:
            mode.kind === 'challenge' ? 'var(--accent-soft)' : 'var(--bg-subtle)',
        }}
      >
        {mode.kind === 'challenge' && activeChallenge ? (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                Challenge{' '}
                {lesson.challenges.findIndex((item) => item.id === activeChallenge.id) + 1} of{' '}
                {lesson.challenges.length}
              </div>
              <div className="font-medium text-[var(--ink)] mt-0.5">{activeChallenge.title}</div>
              <p className="text-[var(--ink-secondary)] mt-0.5">
                Run Tests grades this challenge only.
              </p>
            </div>
          </div>
        ) : mode.kind === 'example' ? (
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Example
            </div>
            <div className="font-medium text-[var(--ink)] mt-0.5">{mode.title}</div>
            <p className="text-[var(--ink-secondary)] mt-0.5">
              Practice only. Start a challenge when you want Run Tests.
            </p>
          </div>
        ) : (
          <p className="text-[var(--ink-secondary)]">
            Load an example from the lesson, or start a challenge to put its starter code here.
          </p>
        )}
      </div>

      {/* Vertical Split: Editor + Output Drawer */}
      <div className="flex-1 overflow-hidden">
        <SplitPane
          direction="vertical"
          initialRatio={0.56}
          minRatio={0.25}
          maxRatio={0.8}
          first={
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              theme={theme}
              wordWrap={wordWrap}
              activeLine={activeTraceLine}
              onRun={handleRun}
              onRunTests={activeChallenge ? () => void handleRunTests() : undefined}
            />
          }
          second={
            <OutputDrawer
              activeTab={activeTab}
              onTabChange={setActiveTab}
              execution={execution}
              trace={trace}
              traceStep={traceStep}
              onTraceStepChange={setTraceStep}
              testResult={testResult}
              stdin={stdin}
              onStdinChange={setStdin}
              hasChallengeTests={Boolean(activeChallenge)}
              webPresets={lesson.webRequests}
              onRun={handleRun}
              onTrace={() => void handleTrace()}
              onRunTests={activeChallenge ? () => void handleRunTests() : undefined}
              onSendHttp={handleSendHttp}
              isRunning={isRunning}
            />
          }
        />
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      {/* Sub-header strip for quick lesson drawer + mobile switcher */}
      <div className="h-10 px-4 border-b border-[var(--border)] bg-[var(--bg)] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="px-2 py-1 hover:bg-[var(--surface-hover)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] flex items-center gap-2 truncate transition-colors cursor-pointer"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <List className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
            {String(lesson.number).padStart(2, '0')}/{LESSONS.length}
          </span>
          <span className="truncate text-[var(--ink)]">{lesson.title}</span>
        </button>

        {/* Mobile view toggle */}
        <div
          className="flex lg:hidden items-center border border-[var(--border)] overflow-hidden text-xs"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <button
            type="button"
            onClick={() => setMobileView('lesson')}
            className="px-2.5 py-1 flex items-center gap-1 cursor-pointer"
            style={
              mobileView === 'lesson'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'var(--surface)', color: 'var(--ink-secondary)' }
            }
          >
            <BookOpen className="w-3 h-3" />
            <span>Lesson</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('ide')}
            className="px-2.5 py-1 flex items-center gap-1 cursor-pointer"
            style={
              mobileView === 'ide'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'var(--surface)', color: 'var(--ink-secondary)' }
            }
          >
            <Code2 className="w-3 h-3" />
            <span>Editor</span>
          </button>
        </div>
      </div>

      {/* Desktop Split Pane */}
      <div className="hidden lg:block flex-1 overflow-hidden">
        <SplitPane
          direction="horizontal"
          initialRatio={0.43}
          minRatio={0.28}
          maxRatio={0.62}
          first={
            <LessonPane
              lesson={lesson}
              activeChallengeId={activeChallenge?.id ?? null}
              completedChallengeIds={completedChallenges}
              savedCode={savedCode}
              onLoadExample={handleLoadExample}
              onStartChallenge={handleStartChallenge}
              onLoadSolution={handleLoadSolution}
            />
          }
          second={editorWorkspace}
        />
      </div>

      {/* Mobile / Tablet Single-Pane */}
      <div className="lg:hidden flex-1 overflow-hidden">
        {mobileView === 'lesson' ? (
          <LessonPane
            lesson={lesson}
            activeChallengeId={activeChallenge?.id ?? null}
            completedChallengeIds={completedChallenges}
            savedCode={savedCode}
            onLoadExample={handleLoadExample}
            onStartChallenge={handleStartChallenge}
            onLoadSolution={handleLoadSolution}
          />
        ) : (
          editorWorkspace
        )}
      </div>

      {/* Quick Curriculum Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-[var(--surface)] border-r border-[var(--border)] h-full flex flex-col shadow-2xl z-50">
            <div className="px-4 py-3.5 border-b border-[var(--border)] flex items-center justify-between">
              <span className="font-display text-base font-medium text-[var(--ink)]">
                Curriculum Index
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] cursor-pointer"
                style={{ borderRadius: 'var(--radius-sm)' }}
                aria-label="Close lesson menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
              {TRACKS.map((track) => (
                <div key={track.id} className="space-y-1.5">
                  <div className="px-2 text-[11px] font-semibold text-[var(--ink-secondary)]">
                    {track.order}. {track.title}
                  </div>
                  <div className="space-y-0.5">
                    {getLessonsByTrack(track.id).map((item) => {
                      const active = item.id === lesson.id;
                      const done = completedLessons.includes(item.id);
                      return (
                        <Link
                          key={item.id}
                          to={`/learn/${item.id}`}
                          onClick={() => setDrawerOpen(false)}
                          className={`px-2.5 py-2 text-xs flex items-center gap-2.5 transition-colors ${
                            active
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
                          }`}
                          style={{ borderRadius: 'var(--radius-sm)' }}
                        >
                          <span className="w-4 text-center font-mono text-[11px] shrink-0">
                            {done ? (
                              <Check
                                className="w-3.5 h-3.5 text-[var(--run)] inline"
                                strokeWidth={2.5}
                              />
                            ) : (
                              String(item.number).padStart(2, '0')
                            )}
                          </span>
                          <span className="truncate">{item.title}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
