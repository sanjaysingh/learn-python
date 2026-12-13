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
    badgeTone?: 'run' | 'danger' | 'accent' | 'trace';
  }> = [
    { id: 'console', label: 'Console', icon: Terminal },
    {
      id: 'visualizer',
      label: 'Step Trace',
      icon: Sparkles,
      badge: trace?.steps.length ? trace.steps.length : undefined,
      badgeTone: 'trace',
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
            badgeTone: (testResult?.allPassed ? 'run' : 'danger') as 'run' | 'danger',
          },
        ]
      : []),
    {
      id: 'plots',
      label: 'Plots & Tables',
      icon: BarChart3,
      badge: visualCount > 0 ? visualCount : undefined,
      badgeTone: 'accent',
    },
    {
      id: 'web',
      label: 'Web Preview',
      icon: Globe,
      badge: execution?.hasWebApp ? 'Live' : undefined,
      badgeTone: 'run',
    },
    {
      id: 'files',
      label: 'Files',
      icon: FileText,
      badge: files.length > 0 ? files.length : undefined,
      badgeTone: 'accent',
    },
  ];

  const badgeStyle = (tone?: 'run' | 'danger' | 'accent' | 'trace') => {
    if (tone === 'run') {
      return { backgroundColor: 'var(--run-soft)', color: 'var(--run)' };
    }
    if (tone === 'danger') {
      return { backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' };
    }
    if (tone === 'trace') {
      return { backgroundColor: 'var(--trace-soft)', color: 'var(--trace)' };
    }
    return { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' };
  };

  return (
    <div className="h-full flex flex-col bg-[var(--surface)] overflow-hidden">
      {/* Tab Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-subtle)] px-2 shrink-0 overflow-x-auto">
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
                className={`px-2.5 py-2 text-xs font-medium flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon
                  className="w-3.5 h-3.5"
                  style={{ color: active ? 'var(--accent)' : undefined }}
                />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className="px-1.5 py-0.2 text-[10px] font-mono font-semibold"
                    style={{
                      ...badgeStyle(tab.badgeTone),
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {execution && (
          <span className="hidden sm:inline text-[11px] font-mono text-[var(--ink-muted)] px-2 shrink-0">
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
            <div className="border-b border-[var(--border)] bg-[var(--bg)] shrink-0">
              <button
                type="button"
                onClick={() => setShowStdin((s) => !s)}
                className="w-full px-3.5 py-1.5 text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-between hover:bg-[var(--surface-hover)] transition-colors cursor-pointer"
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
                <div className="px-3.5 pb-2.5">
                  <textarea
                    value={stdin}
                    onChange={(e) => onStdinChange(e.target.value)}
                    rows={2}
                    placeholder="Enter one value per line if your program calls input()..."
                    className="w-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] px-2.5 py-1.5 text-xs font-mono resize-y focus:outline-none focus:border-[var(--accent)]"
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-3.5 space-y-3">
              {!execution && !rawError && (
                <div className="text-xs text-[var(--ink-muted)] py-8 text-center">
                  Press{' '}
                  <kbd
                    className="px-1.5 py-0.5 bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--ink)] font-mono"
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  >
                    Ctrl+Enter
                  </kbd>{' '}
                  or click <strong className="text-[var(--ink)]">Run</strong> to execute
                  your Python code.
                </div>
              )}

              {execution?.stdout && (
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-1.5">
                    Standard Output
                  </div>
                  <pre
                    className="p-3.5 text-xs font-mono whitespace-pre-wrap overflow-x-auto border"
                    style={{
                      backgroundColor: 'var(--code-bg)',
                      color: 'var(--code-fg)',
                      borderColor: 'var(--code-border)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                    data-testid="console-stdout"
                  >
                    {execution.stdout}
                  </pre>
                </div>
              )}

              {execution?.stderr && (
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--trace)] mb-1.5">
                    Standard Error
                  </div>
                  <pre
                    className="p-3.5 text-xs font-mono whitespace-pre-wrap overflow-x-auto border"
                    style={{
                      backgroundColor: 'var(--trace-soft)',
                      borderColor: 'var(--trace-border)',
                      color: 'var(--ink)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {execution.stderr}
                  </pre>
                </div>
              )}

              {friendlyError && (
                <div
                  className="border p-3.5 space-y-2"
                  style={{
                    backgroundColor: 'var(--danger-soft)',
                    borderColor: 'var(--danger-border)',
                    borderRadius: 'var(--radius-md)',
                  }}
                  data-testid="friendly-error-card"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[var(--danger)] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {friendlyError.headline}
                        </span>
                        <span
                          className="px-1.5 py-0.5 text-[10px] font-mono border"
                          style={{
                            borderColor: 'var(--danger-border)',
                            color: 'var(--danger)',
                            backgroundColor: 'var(--surface)',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          {friendlyError.errorType}
                          {friendlyError.lineNumber ? ` · Line ${friendlyError.lineNumber}` : ''}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                        {friendlyError.explanation}
                      </p>
                      {friendlyError.tips.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {friendlyError.tips.map((tip, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-[var(--ink-secondary)] flex items-start gap-1.5"
                            >
                              <Lightbulb className="w-3.5 h-3.5 text-[var(--trace)] shrink-0 mt-0.5" />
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
                  <summary className="text-[11px] font-mono text-[var(--ink-muted)] cursor-pointer hover:text-[var(--ink)]">
                    Full Python Traceback
                  </summary>
                  <pre
                    className="mt-1.5 p-3 text-xs font-mono whitespace-pre-wrap overflow-x-auto border"
                    style={{
                      backgroundColor: 'var(--code-bg)',
                      borderColor: 'var(--code-border)',
                      color: '#f0a6a6',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    {rawError}
                  </pre>
                </details>
              )}

              {execution && !execution.stdout && !execution.stderr && !rawError && (
                <div
                  className="text-xs border p-3"
                  style={{
                    backgroundColor: 'var(--run-soft)',
                    borderColor: 'var(--run-border)',
                    color: 'var(--run)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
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
          <div className="h-full overflow-auto p-3.5 space-y-4">
            {visualCount === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)]">
                <BarChart3 className="w-7 h-7 text-[var(--accent)] mb-3" />
                <p className="text-sm font-medium text-[var(--ink)]">
                  Charts &amp; DataFrames Appear Here
                </p>
                <p className="text-xs mt-1 max-w-sm leading-relaxed">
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
                    className="border border-[var(--border)] bg-[var(--bg)] overflow-hidden"
                    style={{ borderRadius: 'var(--radius-md)' }}
                  >
                    <div className="px-3.5 py-2 border-b border-[var(--border)] flex items-center justify-between text-xs">
                      <span className="font-mono font-medium text-[var(--ink)]">
                        Figure {idx + 1}
                      </span>
                      <a
                        href={plot.dataUrl}
                        download={`pycraft-figure-${idx + 1}.png`}
                        className="text-[var(--accent)] hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PNG</span>
                      </a>
                    </div>
                    <div className="p-3 bg-white flex justify-center">
                      <img
                        src={plot.dataUrl}
                        alt={`Matplotlib plot ${idx + 1}`}
                        className="max-w-full h-auto"
                        data-testid="matplotlib-plot"
                      />
                    </div>
                  </div>
                ))}

                {tables.map((tbl) => (
                  <div
                    key={tbl.id}
                    className="border border-[var(--border)] overflow-hidden"
                    style={{ borderRadius: 'var(--radius-md)' }}
                  >
                    <div className="px-3.5 py-2 bg-[var(--bg-subtle)] border-b border-[var(--border)] flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--ink)]">{tbl.title}</span>
                      <span className="text-[var(--ink-muted)] font-mono">
                        {tbl.totalRows} row{tbl.totalRows === 1 ? '' : 's'} ×{' '}
                        {tbl.columns.length} cols
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table
                        className="w-full text-xs text-left border-collapse"
                        data-testid="dataframe-table"
                      >
                        <thead className="bg-[var(--bg)] text-[var(--ink)]">
                          <tr>
                            {tbl.columns.map((col) => (
                              <th
                                key={col}
                                className="px-3 py-2 font-mono font-semibold border-b border-[var(--border)] whitespace-nowrap"
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]">
                          {tbl.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[var(--surface-hover)]">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="px-3 py-1.5 font-mono text-[var(--ink-secondary)] whitespace-nowrap"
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
          <div className="h-full overflow-auto p-3.5 space-y-3">
            {!testResult ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)]">
                <FlaskConical className="w-7 h-7 text-[var(--accent)] mb-3" />
                <p className="text-sm font-medium text-[var(--ink)]">
                  Automated Challenge Verification
                </p>
                <p className="text-xs mt-1 max-w-sm leading-relaxed">
                  These tests grade the challenge loaded in the editor. Click{' '}
                  <strong className="text-[var(--ink)]">Run Tests</strong> (or press{' '}
                  <kbd
                    className="px-1.5 py-0.5 bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--ink)] font-mono"
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  >
                    Shift+Enter
                  </kbd>
                  ) to check your solution against all unit tests.
                </p>
                {onRunTests && (
                  <button
                    type="button"
                    onClick={onRunTests}
                    disabled={isRunning}
                    className="mt-4 px-4 py-2 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-ink)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Tests</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div
                  className="p-3.5 border flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: testResult.allPassed
                      ? 'var(--run-soft)'
                      : 'var(--danger-soft)',
                    borderColor: testResult.allPassed
                      ? 'var(--run-border)'
                      : 'var(--danger-border)',
                    borderRadius: 'var(--radius-md)',
                  }}
                  data-testid="test-summary-banner"
                >
                  <div className="flex items-center gap-2.5">
                    {testResult.allPassed ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--run)] shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[var(--danger)] shrink-0" />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-[var(--ink)]">
                        {testResult.allPassed
                          ? 'All tests passed — lesson marked complete!'
                          : `${testResult.results.filter((r) => r.passed).length} of ${testResult.results.length} tests passed`}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--ink-muted)]">
                        Completed in {testResult.durationMs}ms
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {testResult.results.map((res, idx) => (
                    <div
                      key={`${res.name}-${idx}`}
                      className="border p-3 text-xs"
                      style={{
                        borderColor: res.passed
                          ? 'var(--run-border)'
                          : 'var(--danger-border)',
                        backgroundColor: res.passed
                          ? 'var(--run-soft)'
                          : 'var(--danger-soft)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        {res.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--run)] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                        )}
                        <span className="font-medium text-[var(--ink)]">{res.name}</span>
                        {res.hidden && (
                          <span
                            className="px-1.5 py-0.5 bg-[var(--surface)] border border-[var(--border)] text-[10px] font-mono text-[var(--ink-muted)]"
                            style={{ borderRadius: 'var(--radius-sm)' }}
                          >
                            edge case
                          </span>
                        )}
                      </div>
                      {res.error && (
                        <pre
                          className="mt-2 p-2.5 font-mono text-[11px] whitespace-pre-wrap border"
                          style={{
                            backgroundColor: 'var(--code-bg)',
                            borderColor: 'var(--code-border)',
                            color: '#f0a6a6',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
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
              <div className="w-full flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)]">
                <FileText className="w-7 h-7 opacity-50 mb-2" />
                <p className="text-xs max-w-xs leading-relaxed">
                  No workspace files yet. Run a script that reads datasets or writes files with{' '}
                  <code className="font-mono">open(&quot;out.txt&quot;, &quot;w&quot;)</code>.
                </p>
              </div>
            ) : (
              <>
                <div className="w-44 shrink-0 border-r border-[var(--border)] overflow-y-auto p-2 space-y-1 bg-[var(--bg)]">
                  {files.map((f) => {
                    const active = activeFileObj?.name === f.name;
                    return (
                      <button
                        key={f.name}
                        type="button"
                        onClick={() => setSelectedFile(f.name)}
                        className={`w-full text-left px-2.5 py-1.5 text-xs font-mono truncate flex items-center justify-between gap-1 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
                        }`}
                        style={{ borderRadius: 'var(--radius-sm)' }}
                      >
                        <span className="truncate">{f.name}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1 overflow-auto p-3.5 flex flex-col gap-2">
                  {activeFileObj && (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-[var(--ink)]">
                          {activeFileObj.name}{' '}
                          <span className="font-normal text-[var(--ink-muted)]">
                            ({activeFileObj.size} bytes)
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            downloadTextFile(activeFileObj.name, activeFileObj.content)
                          }
                          className="text-[var(--accent)] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                      <pre
                        className="flex-1 p-3.5 border text-xs font-mono whitespace-pre-wrap overflow-auto"
                        style={{
                          backgroundColor: 'var(--code-bg)',
                          borderColor: 'var(--code-border)',
                          color: 'var(--code-fg)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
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
