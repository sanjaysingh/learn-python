import { useCallback, useState } from 'react';
import {
  Download,
  FileCode2,
  Play,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { CodeEditor } from '../components/CodeEditor';
import { OutputDrawer, type OutputTab } from '../components/OutputDrawer';
import { SplitPane } from '../components/SplitPane';
import { PLAYGROUND_TEMPLATES } from '../data/curriculum/templates';
import { pythonEngine } from '../runtime/pythonEngine';
import { useAppStore } from '../store/useAppStore';
import type {
  ExecutionResult,
  PlaygroundTemplate,
  TraceResult,
  WebHttpRequest,
  WebSampleRequest,
} from '../types/curriculum';

export function PlaygroundPage() {
  const theme = useAppStore((s) => s.theme);
  const scripts = useAppStore((s) => s.playgroundScripts);
  const activeId = useAppStore((s) => s.activePlaygroundId);
  const createScript = useAppStore((s) => s.createPlaygroundScript);
  const updateScript = useAppStore((s) => s.updatePlaygroundScript);
  const deleteScript = useAppStore((s) => s.deletePlaygroundScript);
  const setActiveId = useAppStore((s) => s.setActivePlaygroundId);

  const activeScript = scripts.find((s) => s.id === activeId) ?? scripts[0];

  const [activeTab, setActiveTab] = useState<OutputTab>('console');
  const [execution, setExecution] = useState<ExecutionResult | null>(null);
  const [trace, setTrace] = useState<TraceResult | null>(null);
  const [traceStep, setTraceStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [webPresets, setWebPresets] = useState<WebSampleRequest[] | undefined>(undefined);
  const [newScriptName, setNewScriptName] = useState('');

  const handleRun = useCallback(
    async (overrideCode?: string, overrideStdin?: string) => {
      setIsRunning(true);
      try {
        const res = await pythonEngine.runCode(overrideCode ?? activeScript.code, {
          stdin: overrideStdin ?? activeScript.stdin,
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
    [activeScript.code, activeScript.stdin],
  );

  const handleTrace = useCallback(async () => {
    setIsRunning(true);
    setActiveTab('visualizer');
    try {
      const res = await pythonEngine.traceCode(activeScript.code, {
        stdin: activeScript.stdin,
      });
      setTrace(res);
      setExecution(res);
      setTraceStep(0);
    } finally {
      setIsRunning(false);
    }
  }, [activeScript.code, activeScript.stdin]);

  const handleStop = useCallback(() => {
    pythonEngine.abort('Execution stopped by user.');
    setIsRunning(false);
  }, []);

  const handleLoadTemplate = (tpl: PlaygroundTemplate) => {
    const slug = `${tpl.id.replace(/^tpl-/, '')}.py`;
    createScript(slug, tpl.code, tpl.stdin ?? '');
    setWebPresets(tpl.webRequests);
    setExecution(null);
    setTrace(null);
    setTraceStep(0);
    setActiveTab(tpl.featuredTab ?? 'console');
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScriptName.trim()) return;
    createScript(newScriptName.trim(), '# Start writing Python here\nprint("Hello, PyCraft!")\n');
    setNewScriptName('');
  };

  const handleDownload = () => {
    const blob = new Blob([activeScript.code], {
      type: 'text/x-python;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeScript.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendHttp = useCallback(
    (req: WebHttpRequest) => pythonEngine.dispatchHttp(req),
    [],
  );

  const activeTraceLine =
    activeTab === 'visualizer' && trace && trace.steps[traceStep]
      ? trace.steps[traceStep].line
      : null;

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Sidebar: Saved Scripts + Templates */}
      <aside className="hidden md:flex w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex-col overflow-hidden">
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            My Scripts
          </div>
          <form onSubmit={handleCreateCustom} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newScriptName}
              onChange={(e) => setNewScriptName(e.target.value)}
              placeholder="new_script.py"
              className="flex-1 min-w-0 px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
            <button
              type="submit"
              className="p-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white shrink-0"
              title="Create script"
              aria-label="Create new script"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        <div className="p-2 space-y-1 max-h-48 overflow-y-auto border-b border-slate-200 dark:border-slate-800">
          {scripts.map((script) => {
            const active = script.id === activeScript.id;
            return (
              <div
                key={script.id}
                className={`group rounded-lg px-2 py-1.5 flex items-center justify-between gap-1 text-xs cursor-pointer ${
                  active
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
                onClick={() => {
                  setActiveId(script.id);
                  setTrace(null);
                  setTraceStep(0);
                }}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-mono truncate">{script.name}</span>
                </div>
                {scripts.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteScript(script.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-rose-600 dark:hover:text-rose-400"
                    title="Delete script"
                    aria-label={`Delete ${script.name}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Starter Templates */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5" />
            <span>Starter Templates</span>
          </div>
          {PLAYGROUND_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleLoadTemplate(tpl)}
              className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-blue-400 dark:hover:border-blue-500 transition-colors space-y-1"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {tpl.title}
                </span>
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                {tpl.category}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {tpl.description}
              </p>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Playground Workspace */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-slate-950">
        <div className="h-11 px-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={isRunning}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run</span>
            </button>

            <button
              type="button"
              onClick={() => void handleTrace()}
              disabled={isRunning}
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step Trace</span>
            </button>

            {isRunning && (
              <button
                type="button"
                onClick={handleStop}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline font-mono text-xs text-slate-500 dark:text-slate-400">
              {activeScript.name}
            </span>
            <button
              type="button"
              onClick={handleDownload}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800"
              title="Download .py file"
              aria-label="Download script"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <SplitPane
            direction="vertical"
            initialRatio={0.56}
            minRatio={0.25}
            maxRatio={0.8}
            first={
              <CodeEditor
                value={activeScript.code}
                onChange={(nextCode) =>
                  updateScript(activeScript.id, { code: nextCode })
                }
                theme={theme}
                activeLine={activeTraceLine}
                onRun={() => void handleRun()}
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
                testResult={null}
                stdin={activeScript.stdin}
                onStdinChange={(nextStdin) =>
                  updateScript(activeScript.id, { stdin: nextStdin })
                }
                webPresets={webPresets}
                onRun={() => void handleRun()}
                onTrace={() => void handleTrace()}
                onSendHttp={handleSendHttp}
                isRunning={isRunning}
              />
            }
          />
        </div>
      </div>
    </div>
  );
}
