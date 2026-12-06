import type {
  ChallengeTestCase,
  EngineStatus,
  ExecutionResult,
  TestRunResult,
  TraceResult,
  WebHttpRequest,
  WebHttpResponse,
} from '../types/curriculum';

export interface EngineStatusEvent {
  status: EngineStatus;
  detail: string;
}

type StatusListener = (event: EngineStatusEvent) => void;

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
  timer?: number;
}

class PythonEngineController {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingRequest>();
  private listeners = new Set<StatusListener>();
  private currentStatus: EngineStatusEvent = {
    status: 'idle',
    detail: 'Initializing Python...',
  };

  private emitStatus(status: EngineStatus, detail: string) {
    this.currentStatus = { status, detail };
    for (const listener of this.listeners) {
      listener(this.currentStatus);
    }
  }

  public getStatus(): EngineStatusEvent {
    return this.currentStatus;
  }

  public subscribeStatus(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.currentStatus);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private spawnWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./pyodideWorker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event: MessageEvent) => {
      const msg = event.data as {
        type?: string;
        status?: EngineStatus;
        detail?: string;
        id?: number;
        ok?: boolean;
        result?: unknown;
        error?: string;
      };
      if (msg.type === 'status' && msg.status) {
        this.emitStatus(msg.status, msg.detail ?? '');
        return;
      }
      if (typeof msg.id === 'number') {
        const entry = this.pending.get(msg.id);
        if (!entry) return;
        if (entry.timer) window.clearTimeout(entry.timer);
        this.pending.delete(msg.id);
        if (msg.ok) {
          entry.resolve(msg.result);
        } else {
          entry.reject(new Error(msg.error ?? 'Unknown Python runtime error'));
        }
      }
    };
    worker.onerror = (err) => {
      const message = err.message || 'Python worker crashed unexpectedly';
      this.emitStatus('error', message);
      for (const [, entry] of this.pending) {
        if (entry.timer) window.clearTimeout(entry.timer);
        entry.reject(new Error(message));
      }
      this.pending.clear();
      this.worker?.terminate();
      this.worker = null;
    };
    this.worker = worker;
    return worker;
  }

  public warmup(): void {
    const worker = this.spawnWorker();
    const id = this.nextId++;
    this.pending.set(id, {
      resolve: () => {},
      reject: () => {},
    });
    worker.postMessage({ id, type: 'init' });
  }

  private send<T>(payload: Record<string, unknown>, timeoutMs?: number): Promise<T> {
    const worker = this.spawnWorker();
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      const entry: PendingRequest = {
        resolve: resolve as (value: unknown) => void,
        reject,
      };
      if (timeoutMs && timeoutMs > 0) {
        entry.timer = window.setTimeout(() => {
          this.pending.delete(id);
          this.abort('Execution timed out. Check for an infinite loop and try again.');
          reject(
            new Error(
              `Execution timed out after ${Math.round(timeoutMs / 1000)}s. Possible infinite loop — runtime was safely restarted.`,
            ),
          );
        }, timeoutMs);
      }
      this.pending.set(id, entry);
      worker.postMessage({ ...payload, id });
    });
  }

  public abort(reason = 'Execution stopped by user.'): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    for (const [, entry] of this.pending) {
      if (entry.timer) window.clearTimeout(entry.timer);
      entry.reject(new Error(reason));
    }
    this.pending.clear();
    this.emitStatus('loading-runtime', 'Restarting Python runtime...');
    this.warmup();
  }

  public async runCode(
    code: string,
    options?: { stdin?: string; files?: Record<string, string>; timeoutMs?: number },
  ): Promise<ExecutionResult> {
    const hasHeavyImports = /\b(numpy|pandas|matplotlib|scipy|sqlite3)\b/.test(code);
    const isColdStart = this.currentStatus.status !== 'ready';
    const defaultTimeout = isColdStart || hasHeavyImports ? 60_000 : 12_000;
    try {
      return await this.send<ExecutionResult>(
        {
          type: 'run',
          code,
          stdin: options?.stdin ?? '',
          files: options?.files ?? {},
        },
        options?.timeoutMs ?? defaultTimeout,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        stdout: '',
        stderr: '',
        error: msg,
        plots: [],
        tables: [],
        files: [],
        hasWebApp: false,
        webRoutes: [],
        durationMs: 0,
        aborted: true,
      };
    }
  }

  public async traceCode(
    code: string,
    options?: {
      stdin?: string;
      files?: Record<string, string>;
      maxSteps?: number;
      timeoutMs?: number;
    },
  ): Promise<TraceResult> {
    try {
      return await this.send<TraceResult>(
        {
          type: 'trace',
          code,
          stdin: options?.stdin ?? '',
          files: options?.files ?? {},
          maxSteps: options?.maxSteps ?? 400,
        },
        options?.timeoutMs ?? 15_000,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        stdout: '',
        stderr: '',
        error: msg,
        plots: [],
        tables: [],
        files: [],
        hasWebApp: false,
        webRoutes: [],
        durationMs: 0,
        steps: [],
        truncated: false,
        aborted: true,
      };
    }
  }

  public async runTests(
    code: string,
    tests: ChallengeTestCase[],
    options?: { stdin?: string; files?: Record<string, string>; timeoutMs?: number },
  ): Promise<TestRunResult> {
    const hasHeavyImports = /\b(numpy|pandas|matplotlib|scipy|sqlite3)\b/.test(code);
    const isColdStart = this.currentStatus.status !== 'ready';
    const defaultTimeout = isColdStart || hasHeavyImports ? 60_000 : 15_000;
    try {
      return await this.send<TestRunResult>(
        {
          type: 'test',
          code,
          stdin: options?.stdin ?? '',
          files: options?.files ?? {},
          tests,
        },
        options?.timeoutMs ?? defaultTimeout,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        results: tests.map((t) => ({
          name: t.name,
          passed: false,
          hidden: t.hidden,
          error: msg,
        })),
        allPassed: false,
        stdout: '',
        stderr: '',
        error: msg,
        durationMs: 0,
      };
    }
  }

  public async dispatchHttp(request: WebHttpRequest): Promise<WebHttpResponse> {
    try {
      return await this.send<WebHttpResponse>({ type: 'http', request }, 10_000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        status: 500,
        contentType: 'application/json; charset=utf-8',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ error: msg }, null, 2),
        isHtml: false,
        isJson: true,
        durationMs: 0,
        error: msg,
      };
    }
  }
}

export const pythonEngine = new PythonEngineController();
