import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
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
import { CodeEditor } from '../components/CodeEditor';
import { LessonPane } from '../components/LessonPane';
import { OutputDrawer, type OutputTab } from '../components/OutputDrawer';
import { SplitPane } from '../components/SplitPane';
import { getLessonById, getLessonsByTrack, LESSONS, TRACKS } from '../data/curriculum';
import { pythonEngine } from '../runtime/pythonEngine';
import { useAppStore } from '../store/useAppStore';
import type {
  CodeExample,
  ExecutionResult,
  TestRunResult,
  TraceResult,
  WebHttpRequest,
} from '../types/curriculum';

export function LearnPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const lesson = getLessonById(lessonId);

  const theme = useAppStore((s) => s.theme);
  const completedLessons = useAppStore((s) => s.completedLessons);
  const savedCode = useAppStore((s) => s.savedCode);
  const saveLessonCode = useAppStore((s) => s.saveLessonCode);
  const resetLessonCode = useAppStore((s) => s.resetLessonCode);
  const markLessonCompleted = useAppStore((s) => s.markLessonCompleted);
  const setLastLessonId = useAppStore((s) => s.setLastLessonId);

  const [code, setCode] = useState<string>(
    () => (lesson ? savedCode[lesson.id] ?? lesson.challenge.starterCode : ''),
  );
  const [stdin, setStdin] = useState<string>(
    () => lesson?.challenge.defaultStdin ?? '',
  );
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
    const stored = useAppStore.getState().savedCode[lesson.id];
    setCode(stored ?? lesson.challenge.starterCode);
    setStdin(lesson.challenge.defaultStdin ?? '');
    setExecution(null);
    setTrace(null);
    setTraceStep(0);
    setTestResult(null);
    setActiveTab(lesson.featuredTab ?? 'console');
  }, [lesson, setLastLessonId]);

  const handleCodeChange = useCallback(
    (next: string) => {
      setCode(next);
      if (lesson) {
        saveLessonCode(lesson.id, next);
      }
    },
    [lesson, saveLessonCode],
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

  const handleRunTests = useCallback(async () => {
    if (!lesson) return;
    setIsRunning(true);
    setActiveTab('tests');
    try {
      const res = await pythonEngine.runTests(code, lesson.challenge.tests, {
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
        markLessonCompleted(lesson.id);
      }
    } finally {
      setIsRunning(false);
    }
  }, [code, lesson, stdin, markLessonCompleted]);

  const handleStop = useCallback(() => {
    pythonEngine.abort('Execution stopped by user.');
    setIsRunning(false);
  }, []);

  const handleLoadExample = useCallback(
    (example: CodeExample, runImmediately = false) => {
      setCode(example.code);
      if (example.stdin !== undefined) setStdin(example.stdin);
      setMobileView('ide');
      if (runImmediately) {
        void runCustomCode(example.code, example.stdin ?? '');
      }
    },
    [runCustomCode],
  );

  const handleLoadSolution = useCallback(
    (solutionCode: string) => {
      if (!lesson) return;
      setCode(solutionCode);
      saveLessonCode(lesson.id, solutionCode);
      setMobileView('ide');
    },
    [lesson, saveLessonCode],
  );

  const handleReset = () => {
    if (!lesson) return;
    resetLessonCode(lesson.id);
    setCode(lesson.challenge.starterCode);
    setStdin(lesson.challenge.defaultStdin ?? '');
    setTrace(null);
    setTraceStep(0);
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
    <div className="h-full flex flex-col overflow-hidden bg-white dark:bg-slate-950">
      {/* Editor Action Bar */}
      <div className="h-11 px-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            title="Run Python (Ctrl+Enter)"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={() => void handleTrace()}
            disabled={isRunning}
            className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            title="Trace execution step-by-step"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Step Trace</span>
          </button>

          <button
            type="button"
            onClick={() => void handleRunTests()}
            disabled={isRunning}
            className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
            title="Run Challenge Tests (Shift+Enter)"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Run Tests</span>
          </button>

          {isRunning && (
            <button
              type="button"
              onClick={handleStop}
              className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
              title="Stop execution and reset Python runtime"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800"
            title="Reset to starter code"
            aria-label="Reset starter code"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDownloadPy}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800"
            title="Download .py file"
            aria-label="Download Python file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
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
              activeLine={activeTraceLine}
              onRun={handleRun}
              onRunTests={() => void handleRunTests()}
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
              hasChallengeTests
              webPresets={lesson.webRequests}
              onRun={handleRun}
              onTrace={() => void handleTrace()}
              onRunTests={() => void handleRunTests()}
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
      <div className="h-10 px-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="px-2.5 py-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 truncate"
        >
          <List className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            Lesson {lesson.number} of {LESSONS.length}: {lesson.title}
          </span>
        </button>

        {/* Mobile view toggle */}
        <div className="flex lg:hidden items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs">
          <button
            type="button"
            onClick={() => setMobileView('lesson')}
            className={`px-2.5 py-1 flex items-center gap-1 ${
              mobileView === 'lesson'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>Lesson</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView('ide')}
            className={`px-2.5 py-1 flex items-center gap-1 ${
              mobileView === 'ide'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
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
          initialRatio={0.42}
          minRatio={0.28}
          maxRatio={0.62}
          first={
            <LessonPane
              lesson={lesson}
              onLoadExample={handleLoadExample}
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
            onLoadExample={handleLoadExample}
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
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-xl z-50">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                All Lessons
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close lesson menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              {TRACKS.map((track) => (
                <div key={track.id} className="space-y-1.5">
                  <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Track {track.order}: {track.title}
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
                          className={`px-2.5 py-2 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                            active
                              ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-500/15 dark:text-blue-300'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <span className="w-4 text-center font-mono shrink-0">
                            {done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 inline" />
                            ) : (
                              item.number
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
