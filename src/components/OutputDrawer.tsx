import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  FlaskConical,
  Globe,
  Lightbulb,
  Play,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import type {
  ExecutionResult,
  TestRunResult,
  TraceResult,
  WebHttpRequest,
  WebHttpResponse,
  WebSampleRequest,
} from '../types/curriculum';
import { explainPythonError } from '../utils/errorExplainer';
import { VisualizerPane } from './VisualizerPane';
import { WebPreviewPane } from './WebPreviewPane';

export type OutputTab = 'console' | 'visualizer' | 'web' | 'plots' | 'tests' | 'files';

interface OutputDrawerProps {
  activeTab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  execution: ExecutionResult | null;
  trace: TraceResult | null;
  traceStep: number;
  onTraceStepChange: (step: number) => void;
  testResult: TestRunResult | null;
  stdin: string;
  onStdinChange: (value: string) => void;
  hasChallengeTests?: boolean;
  webPresets?: WebSampleRequest[];
  onRun: () => void;
  onTrace: () => void;
  onRunTests?: () => void;
  onSendHttp: (req: WebHttpRequest) => Promise<WebHttpResponse>;
  isRunning: boolean;
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function OutputDrawer({
  activeTab,
  onTabChange,
  execution,
  trace,
  traceStep,
  onTraceStepChange,
  testResult,
  stdin,
  onStdinChange,
  hasChallengeTests = false,
  webPresets,
  onRun,
  onTrace,
  onRunTests,
  onSendHttp,
  isRunning,
}: OutputDrawerProps) {
  const [showStdin, setShowStdin] = useState(Boolean(stdin));
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  const rawError = execution?.error || trace?.error || testResult?.error || '';
  const friendlyError = useMemo(
    () => (rawError ? explainPythonError(rawError) : null),
    [rawError],
  );

  const plots = execution?.plots ?? trace?.plots ?? [];
  const tables = execution?.tables ?? trace?.tables ?? [];
  const files = execution?.files ?? trace?.files ?? [];
  const visualCount = plots.length + tables.length;

  const activeFileObj =
    files.find((f) => f.name === selectedFile) ?? (files.length > 0 ? files[0] : null);

  const tabs: Array<{
    id: OutputTab;
    label: string;
    icon: typeof Terminal;
    badge?: string | number;
    badgeTone?: 'emerald' | 'rose' | 'blue' | 'amber';
  }> = [
    { id: 'console', label: 'Console', icon: Terminal },
    {
      id: 'visualizer',
      label: 'Step Trace',
      icon: Sparkles,
      badge: trace?.steps.length ? trace.steps.length : undefined,
      badgeTone: 'amber',
    },
    ...(hasChallengeTests
      ? [
          {
            id: 'tests' as OutputTab,
            label: 'Tests',
            icon: FlaskConical,
            badge: testResult
              ? `${testResult.results.filter((r) => r.passed).length}/${testResult.results.length}`
              : undefined,
            badgeTone: (testResult?.allPassed ? 'emerald' : 'rose') as 'emerald' | 'rose',
          },
        ]
      : []),
    {
      id: 'plots',
      label: 'Plots & Tables',
      icon: BarChart3,
      badge: visualCount > 0 ? visualCount : undefined,
      badgeTone: 'blue',
    },
    {
      id: 'web',
      label: 'Web Preview',
      icon: Globe,
      badge: execution?.hasWebApp ? 'Live' : undefined,
      badgeTone: 'emerald',
    },
    {
      id: 'files',
      label: 'Files',
      icon: FileText,
      badge: files.length > 0 ? files.length : undefined,
      badgeTone: 'blue',
    },
  ];

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-950 overflow-hidden">
      {/* Tab Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 px-2 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-0.5" role="tablist">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`px-2.5 py-2 text-xs font-medium flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                      tab.badgeTone === 'emerald'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : tab.badgeTone === 'rose'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                          : tab.badgeTone === 'amber'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {execution && (
          <span className="hidden sm:inline text-[11px] font-mono text-slate-400 px-2 shrink-0">
            {execution.durationMs}ms
          </span>
        )}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-hidden">
        {/* CONSOLE TAB */}
        {activeTab === 'console' && (
          <div className="h-full flex flex-col overflow-hidden">
            {/* Collapsible Stdin Input Box */}
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 shrink-0">
              <button
                type="button"
                onClick={() => setShowStdin((s) => !s)}
                className="w-full px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/50"
              >
                <span>
                  Program Inputs (stdin for <code className="font-mono">input()</code>)
                  {stdin.trim() ? ` — ${stdin.split(/\r?\n/).length} line(s) queued` : ''}
                </span>
                {showStdin ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {showStdin && (
                <div className="px-3 pb-2.5">
                  <textarea
                    value={stdin}
                    onChange={(e) => onStdinChange(e.target.value)}
                    rows={2}
                    placeholder="Enter one value per line if your program calls input()..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono resize-y"
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-3 space-y-3">
              {!execution && !rawError && (
                <div className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                  Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">Ctrl+Enter</kbd> or click <strong>Run</strong> to execute your Python code.
                </div>
              )}

              {execution?.stdout && (
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Standard Output
                  </div>
                  <pre
                    className="p-3 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono whitespace-pre-wrap overflow-x-auto"
                    data-testid="console-stdout"
                  >
                    {execution.stdout}
                  </pre>
                </div>
              )}

              {execution?.stderr && (
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-500 mb-1">
                    Standard Error
                  </div>
                  <pre className="p-3 rounded-lg bg-amber-950/80 text-amber-100 text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                    {execution.stderr}
                  </pre>
                </div>
              )}

              {friendlyError && (
                <div
                  className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 p-3 space-y-2"
                  data-testid="friendly-error-card"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-rose-900 dark:text-rose-200">
                          {friendlyError.headline}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-rose-200/70 dark:bg-rose-500/20 text-[10px] font-mono text-rose-900 dark:text-rose-200">
                          {friendlyError.errorType}
                          {friendlyError.lineNumber ? ` · Line ${friendlyError.lineNumber}` : ''}
                        </span>
                      </div>
                      <p className="text-xs text-rose-800/90 dark:text-rose-200/80 mt-1">
                        {friendlyError.explanation}
                      </p>
                      {friendlyError.tips.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {friendlyError.tips.map((tip, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-rose-900/90 dark:text-rose-100/90 flex items-start gap-1.5"
                            >
                              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {rawError && (
                <details open={!friendlyError} className="group">
                  <summary className="text-[11px] font-medium text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200">
                    Full Python Traceback
                  </summary>
                  <pre className="mt-1.5 p-3 rounded-lg bg-slate-950 text-rose-300 text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                    {rawError}
                  </pre>
                </details>
              )}

              {execution && !execution.stdout && !execution.stderr && !rawError && (
                <div className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-lg p-3">
                  Program finished with no console output ({execution.durationMs}ms).
                  {execution.hasWebApp &&
                    ' Your MiniApp is live — switch to the Web Preview tab to test routes.'}
                  {visualCount > 0 &&
                    ' Visual output generated — switch to Plots & Tables to view.'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VISUALIZER TAB */}
        {activeTab === 'visualizer' && (
          <VisualizerPane
            trace={trace}
            stepIndex={traceStep}
            onStepChange={onTraceStepChange}
            onStartTrace={onTrace}
            isRunning={isRunning}
          />
        )}

        {/* WEB PREVIEW TAB */}
        {activeTab === 'web' && (
          <WebPreviewPane
            hasWebApp={Boolean(execution?.hasWebApp)}
            routes={execution?.webRoutes ?? []}
            presets={webPresets}
            onSendRequest={onSendHttp}
            onStartApp={onRun}
            isRunning={isRunning}
          />
        )}

        {/* PLOTS & TABLES TAB */}
        {activeTab === 'plots' && (
          <div className="h-full overflow-auto p-3 space-y-4">
            {visualCount === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-500 dark:text-slate-400">
                <BarChart3 className="w-8 h-8 text-blue-500 mb-3" />
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Charts &amp; DataFrames Appear Here
                </p>
                <p className="text-xs mt-1 max-w-sm">
                  Use <code className="font-mono">matplotlib.pyplot.show()</code> to render
                  charts or <code className="font-mono">display(df)</code> to view styled
                  Pandas tables.
                </p>
              </div>
            ) : (
              <>
                {plots.map((plot, idx) => (
                  <div
                    key={plot.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                  >
                    <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        Figure {idx + 1}
                      </span>
                      <a
                        href={plot.dataUrl}
                        download={`pycraft-figure-${idx + 1}.png`}
                        className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PNG</span>
                      </a>
                    </div>
                    <div className="p-3 bg-white flex justify-center">
                      <img
                        src={plot.dataUrl}
                        alt={`Matplotlib plot ${idx + 1}`}
                        className="max-w-full h-auto rounded"
                        data-testid="matplotlib-plot"
                      />
                    </div>
                  </div>
                ))}

                {tables.map((tbl) => (
                  <div
                    key={tbl.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <div className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {tbl.title}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-mono">
                        {tbl.totalRows} row{tbl.totalRows === 1 ? '' : 's'} ×{' '}
                        {tbl.columns.length} cols
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table
                        className="w-full text-xs text-left border-collapse"
                        data-testid="dataframe-table"
                      >
                        <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200">
                          <tr>
                            {tbl.columns.map((col) => (
                              <th
                                key={col}
                                className="px-3 py-2 font-mono font-semibold border-b border-slate-200 dark:border-slate-700 whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {tbl.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className="hover:bg-slate-50 dark:hover:bg-slate-900/60"
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="px-3 py-1.5 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap"
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* TESTS TAB */}
        {activeTab === 'tests' && (
          <div className="h-full overflow-auto p-3 space-y-3">
            {!testResult ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-slate-500 dark:text-slate-400">
                <FlaskConical className="w-8 h-8 text-blue-500 mb-3" />
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Automated Challenge Verification
                </p>
                <p className="text-xs mt-1 max-w-sm">
                  Click <strong>Run Tests</strong> (or press{' '}
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">
                    Shift+Enter
                  </kbd>
                  ) to check your solution against all unit tests.
                </p>
                {onRunTests && (
                  <button
                    type="button"
                    onClick={onRunTests}
                    disabled={isRunning}
                    className="mt-4 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Tests</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div
                  className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                    testResult.allPassed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-200'
                      : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-200'
                  }`}
                  data-testid="test-summary-banner"
                >
                  <div className="flex items-center gap-2">
                    {testResult.allPassed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                    <div>
                      <div className="text-xs font-semibold">
                        {testResult.allPassed
                          ? 'All tests passed — lesson marked complete!'
                          : `${testResult.results.filter((r) => r.passed).length} of ${testResult.results.length} tests passed`}
                      </div>
                      <div className="text-[11px] opacity-80">
                        Completed in {testResult.durationMs}ms
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {testResult.results.map((res, idx) => (
                    <div
                      key={`${res.name}-${idx}`}
                      className={`rounded-lg border p-2.5 text-xs ${
                        res.passed
                          ? 'border-emerald-200 dark:border-emerald-500/25 bg-emerald-50/40 dark:bg-emerald-500/5'
                          : 'border-rose-200 dark:border-rose-500/25 bg-rose-50/40 dark:bg-rose-500/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {res.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {res.name}
                        </span>
                        {res.hidden && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400">
                            edge case
                          </span>
                        )}
                      </div>
                      {res.error && (
                        <pre className="mt-2 p-2 rounded bg-slate-950 text-rose-300 font-mono text-[11px] whitespace-pre-wrap">
                          {res.error}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* FILES TAB */}
        {activeTab === 'files' && (
          <div className="h-full flex overflow-hidden">
            {files.length === 0 ? (
              <div className="w-full flex flex-col items-center justify-center p-6 text-center text-slate-500 dark:text-slate-400">
                <FileText className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-xs">
                  No workspace files yet. Run a script that reads datasets or writes files with{' '}
                  <code className="font-mono">open(&quot;out.txt&quot;, &quot;w&quot;)</code>.
                </p>
              </div>
            ) : (
              <>
                <div className="w-44 shrink-0 border-r border-slate-200 dark:border-slate-800 overflow-y-auto p-2 space-y-1 bg-slate-50/60 dark:bg-slate-900/40">
                  {files.map((f) => {
                    const active = activeFileObj?.name === f.name;
                    return (
                      <button
                        key={f.name}
                        type="button"
                        onClick={() => setSelectedFile(f.name)}
                        className={`w-full text-left px-2 py-1.5 rounded-md text-xs font-mono truncate flex items-center justify-between gap-1 ${
                          active
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200 font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">{f.name}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1 overflow-auto p-3 flex flex-col gap-2">
                  {activeFileObj && (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {activeFileObj.name}{' '}
                          <span className="font-normal text-slate-400">
                            ({activeFileObj.size} bytes)
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            downloadTextFile(activeFileObj.name, activeFileObj.content)
                          }
                          className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                      <pre className="flex-1 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 text-xs font-mono whitespace-pre-wrap overflow-auto">
                        {activeFileObj.content}
                      </pre>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
