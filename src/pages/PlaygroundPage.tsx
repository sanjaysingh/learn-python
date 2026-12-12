import { useCallback, useState } from 'react';
import {
  Download,
  FileCode2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { CodeEditor, WordWrapToggle } from '../components/CodeEditor';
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
  const wordWrap = useAppStore((s) => s.wordWrap);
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

  const templateForScript = (scriptName: string): PlaygroundTemplate | undefined =>
    PLAYGROUND_TEMPLATES.find(
      (tpl) => `${tpl.id.replace(/^tpl-/, '')}.py` === scriptName,
    );

  const restoreTemplate = (tpl: PlaygroundTemplate) => {
    const slug = `${tpl.id.replace(/^tpl-/, '')}.py`;
    const scriptId = createScript(slug, tpl.code, tpl.stdin ?? '', {
      reuseExisting: true,
    });
    updateScript(scriptId, { code: tpl.code, stdin: tpl.stdin ?? '' });
    setWebPresets(tpl.webRequests);
    setExecution(null);
    setTrace(null);
    setTraceStep(0);
    setActiveTab(tpl.featuredTab ?? 'console');
  };

  const handleLoadTemplate = (tpl: PlaygroundTemplate) => {
    const slug = `${tpl.id.replace(/^tpl-/, '')}.py`;
    createScript(slug, tpl.code, tpl.stdin ?? '', { reuseExisting: true });
    setWebPresets(tpl.webRequests);
    setExecution(null);
    setTrace(null);
    setTraceStep(0);
    setActiveTab(tpl.featuredTab ?? 'console');
  };

  const handleResetTemplate = () => {
    const tpl = templateForScript(activeScript.name);
    if (!tpl) return;
    restoreTemplate(tpl);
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
      <aside className="hidden md:flex w-64 shrink-0 border-r border-[var(--border)] bg-[var(--bg-subtle)] flex-col overflow-hidden">
        <div className="p-3 border-b border-[var(--border)] space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            My Scripts
          </div>
          <form onSubmit={handleCreateCustom} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newScriptName}
              onChange={(e) => setNewScriptName(e.target.value)}
              placeholder="new_script.py"
              className="flex-1 min-w-0 px-2 py-1 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] text-xs font-mono"
              style={{ borderRadius: 'var(--radius-sm)' }}
            />
            <button
              type="submit"
              className="p-1.5 shrink-0 cursor-pointer"
              style={{
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
              title="Create script"
              aria-label="Create new script"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        <div className="p-2 space-y-1 max-h-48 overflow-y-auto border-b border-[var(--border)]">
          {scripts.map((script) => {
            const active = script.id === activeScript.id;
            return (
              <div
                key={script.id}
                className={`group px-2 py-1.5 flex items-center justify-between gap-1 text-xs cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--ink)] font-semibold border border-[var(--accent-border)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] border border-transparent'
                }`}
                style={{ borderRadius: 'var(--radius-sm)' }}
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
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-[var(--ink-muted)] hover:text-[var(--danger)] cursor-pointer"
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

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)] flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5" />
            <span>Starter Templates</span>
          </div>
          {PLAYGROUND_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleLoadTemplate(tpl)}
              className="w-full text-left p-2.5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)] hover:bg-[var(--surface-hover)] transition-colors space-y-1 cursor-pointer"
              style={{ borderRadius: 'var(--radius-md)' }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  {tpl.title}
                </span>
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent)]">
                {tpl.category}
              </div>
              <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
                {tpl.description}
              </p>
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden bg-[var(--surface)]">
        <div className="h-11 px-3 border-b border-[var(--border)] bg-[var(--bg-subtle)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={isRunning}
              className="px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              style={{
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--run)',
                color: 'var(--run-ink)',
              }}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run</span>
            </button>

            <button
              type="button"
              onClick={() => void handleTrace()}
              disabled={isRunning}
              className="px-2.5 py-1.5 border text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              style={{
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--trace-soft)',
                borderColor: 'var(--trace-border)',
                color: 'var(--trace)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step Trace</span>
            </button>

            {isRunning && (
              <button
                type="button"
                onClick={handleStop}
                className="px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--danger)',
                  color: '#fff',
                }}
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <WordWrapToggle />
            <span className="hidden sm:inline font-mono text-xs text-[var(--ink-muted)]">
              {activeScript.name}
            </span>
            {templateForScript(activeScript.name) && (
              <button
                type="button"
                onClick={handleResetTemplate}
                className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] cursor-pointer"
                style={{ borderRadius: 'var(--radius-sm)' }}
                title="Restore original template"
                aria-label="Restore original template"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleDownload}
              className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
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
                wordWrap={wordWrap}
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
