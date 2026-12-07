import { useEffect, useState } from 'react';
import { Code, Eye, Globe, Play, Send } from 'lucide-react';
import type {
  WebHttpRequest,
  WebHttpResponse,
  WebSampleRequest,
} from '../types/curriculum';

interface WebPreviewPaneProps {
  hasWebApp: boolean;
  routes: Array<{ method: string; path: string }>;
  presets?: WebSampleRequest[];
  onSendRequest: (req: WebHttpRequest) => Promise<WebHttpResponse>;
  onStartApp: () => void;
  isRunning: boolean;
}

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-[var(--run-soft)] text-[var(--run)]',
  POST: 'bg-[var(--accent-soft)] text-[var(--accent)]',
  PUT: 'bg-[var(--trace-soft)] text-[var(--trace)]',
  DELETE: 'bg-[var(--danger-soft)] text-[var(--danger)]',
};

function statusColor(status: number): string {
  if (status >= 200 && status < 300) {
    return 'bg-[var(--run-soft)] text-[var(--run)]';
  }
  if (status >= 400 && status < 500) {
    return 'bg-[var(--trace-soft)] text-[var(--trace)]';
  }
  return 'bg-[var(--danger-soft)] text-[var(--danger)]';
}

export function WebPreviewPane({
  hasWebApp,
  routes,
  presets,
  onSendRequest,
  onStartApp,
  isRunning,
}: WebPreviewPaneProps) {
  const firstPreset = presets?.[0];
  const [method, setMethod] = useState<WebHttpRequest['method']>(
    firstPreset?.method ?? 'GET',
  );
  const [path, setPath] = useState<string>(firstPreset?.path ?? '/');
  const [body, setBody] = useState<string>(firstPreset?.body ?? '');
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<WebHttpResponse | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');

  useEffect(() => {
    if (presets && presets.length > 0) {
      setMethod(presets[0].method);
      setPath(presets[0].path);
      setBody(presets[0].body ?? '');
    }
    setResponse(null);
  }, [presets]);

  const executeRequest = async (req: WebHttpRequest) => {
    setSending(true);
    try {
      const res = await onSendRequest(req);
      setResponse(res);
      setViewMode(res.isHtml ? 'preview' : 'raw');
    } finally {
      setSending(false);
    }
  };

  if (!hasWebApp) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center text-[var(--ink-muted)]">
        <Globe className="w-8 h-8 text-[var(--run)] mb-3" />
        <p className="text-sm font-medium text-[var(--ink)]">
          In-Browser HTTP Simulator &amp; HTML Preview
        </p>
        <p className="text-xs mt-1 max-w-sm">
          Define a <code className="font-mono">MiniApp</code> in your code and click{' '}
          <strong>Run</strong> to start it here, then send live GET, POST, PUT, and DELETE
          requests.
        </p>
        <button
          type="button"
          onClick={onStartApp}
          disabled={isRunning}
          className="mt-4 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50 bg-[var(--run)] text-[var(--run-ink)] cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{isRunning ? 'Starting...' : 'Run & Start Web App'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Request bar */}
      <div className="p-2.5 border-b border-[var(--border)] bg-[var(--bg-subtle)] space-y-2 shrink-0">
        <div className="flex items-center gap-2">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as WebHttpRequest['method'])}
            className="px-2 py-1.5 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] text-xs font-mono font-semibold"
            aria-label="HTTP Method"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>

          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                void executeRequest({ method, path, body });
              }
            }}
            placeholder="/tasks or /greet/Maya?excited=true"
            className="flex-1 px-2.5 py-1.5 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] text-xs font-mono"
            aria-label="Request path"
          />

          <button
            type="button"
            disabled={sending}
            onClick={() => void executeRequest({ method, path, body })}
            className="px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 bg-[var(--run)] text-[var(--run-ink)] cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </div>

        {(method === 'POST' || method === 'PUT') && (
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            placeholder='Request body, e.g. {"title": "Build API"} or author=Maya&body=Hello'
            className="w-full px-2.5 py-1.5 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] text-xs font-mono resize-none"
            aria-label="Request body"
          />
        )}

        {/* Quick presets or discovered routes */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[var(--ink-muted)] mr-1">Quick test:</span>
          {presets && presets.length > 0
            ? presets.map((preset) => (
                <button
                  key={`${preset.method}-${preset.path}-${preset.label}`}
                  type="button"
                  onClick={() => {
                    setMethod(preset.method);
                    setPath(preset.path);
                    setBody(preset.body ?? '');
                    void executeRequest({
                      method: preset.method,
                      path: preset.path,
                      body: preset.body ?? '',
                    });
                  }}
                  className="px-2 py-0.5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)] text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span
                    className={`px-1 rounded text-[10px] font-semibold ${
                      METHOD_COLORS[preset.method] ?? ''
                    }`}
                  >
                    {preset.method}
                  </span>
                  <span className="truncate max-w-[160px]">{preset.label.replace(/^(GET|POST|PUT|DELETE)\s+/, '')}</span>
                </button>
              ))
            : routes.map((route, idx) => (
                <button
                  key={`${route.method}-${route.path}-${idx}`}
                  type="button"
                  onClick={() => {
                    const m = route.method as WebHttpRequest['method'];
                    setMethod(m);
                    setPath(route.path);
                    if (m === 'GET' || m === 'DELETE') {
                      void executeRequest({ method: m, path: route.path, body: '' });
                    }
                  }}
                  className="px-2 py-0.5 border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)] text-[11px] font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  <span
                    className={`px-1 rounded text-[10px] font-semibold ${
                      METHOD_COLORS[route.method] ?? ''
                    }`}
                  >
                    {route.method}
                  </span>
                  <span>{route.path}</span>
                </button>
              ))}
        </div>
      </div>

      {/* Response Viewer */}
      <div className="flex-1 overflow-auto p-3">
        {!response ? (
          <div className="h-full flex items-center justify-center text-xs text-[var(--ink-muted)]">
            Click a quick test route above or press Send to invoke your Python web handler.
          </div>
        ) : (
          <div className="h-full flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`px-2 py-0.5 rounded font-mono font-semibold ${statusColor(response.status)}`}
                >
                  HTTP {response.status}
                </span>
                <span className="text-[var(--ink-muted)] font-mono text-[11px]">
                  {response.contentType}
                </span>
                <span className="text-[var(--ink-muted)] text-[11px]">{response.durationMs}ms</span>
              </div>

              {response.isHtml && (
                <div className="flex items-center border border-[var(--border)] overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('preview')}
                    className={`px-2.5 py-1 flex items-center gap-1 ${
                      viewMode === 'preview'
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[var(--surface)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('raw')}
                    className={`px-2.5 py-1 flex items-center gap-1 ${
                      viewMode === 'raw'
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[var(--surface)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    <Code className="w-3 h-3" />
                    <span>HTML Source</span>
                  </button>
                </div>
              )}
            </div>

            {response.isHtml && viewMode === 'preview' ? (
              <iframe
                title="Sandboxed HTML Response Preview"
                sandbox=""
                srcDoc={response.body}
                className="flex-1 min-h-[180px] w-full border border-[var(--border)] bg-[var(--surface)]"
              />
            ) : (
              <pre className="flex-1 p-3 border border-[var(--code-border)] bg-[var(--code-bg)] text-[var(--code-fg)] text-xs font-mono whitespace-pre-wrap overflow-auto">
                {response.body}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
