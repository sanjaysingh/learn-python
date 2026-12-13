export type TrackId = 'foundations' | 'applied' | 'web' | 'data';

export interface CodeExample {
  title: string;
  description: string;
  code: string;
  stdin?: string;
}

export interface LessonSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    kind: 'tip' | 'pitfall' | 'note';
    title: string;
    body: string;
  };
  example?: CodeExample;
  examples?: CodeExample[];
}

export interface ChallengeTestCase {
  name: string;
  /** Python test code executed with user namespace in scope; must use assertions or raise on failure. */
  testCode: string;
  hidden?: boolean;
}

export interface WebSampleRequest {
  label: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  body?: string;
}

export interface LessonChallenge {
  id: string;
  title: string;
  summary: string;
  requirements: string[];
  starterCode: string;
  solutionCode: string;
  defaultStdin?: string;
  hints: [string, string, string];
  tests: ChallengeTestCase[];
}

export interface Lesson {
  id: string;
  number: number;
  trackId: TrackId;
  title: string;
  subtitle: string;
  projectTitle: string;
  estimatedMinutes: number;
  tags: string[];
  /** Recommend opening a specific output tab by default (e.g. 'visualizer', 'web', 'plots') */
  featuredTab?: 'console' | 'visualizer' | 'web' | 'plots' | 'tests';
  /** Optional virtual files pre-loaded into Pyodide MEMFS before each run */
  files?: Record<string, string>;
  /** Optional preset HTTP requests for Track 3 Web lessons */
  webRequests?: WebSampleRequest[];
  /** Optional packages required (for display badge; Pyodide also auto-detects imports) */
  packages?: string[];
  sections: LessonSection[];
  challenges: LessonChallenge[];
}

export interface Track {
  id: TrackId;
  order: number;
  title: string;
  tagline: string;
  description: string;
  accent: 'blue' | 'violet' | 'emerald' | 'amber';
  icon: 'compass' | 'layers' | 'globe' | 'chart';
}

export interface PlaygroundTemplate {
  id: string;
  title: string;
  description: string;
  category: 'Core' | 'Algorithms' | 'Web App' | 'Data & Plots';
  code: string;
  stdin?: string;
  files?: Record<string, string>;
  featuredTab?: 'console' | 'visualizer' | 'web' | 'plots';
  webRequests?: WebSampleRequest[];
}

/* ---------- Runtime & Execution Types ---------- */

export type EngineStatus =
  | 'idle'
  | 'loading-runtime'
  | 'loading-packages'
  | 'ready'
  | 'running'
  | 'error';

export interface DataFrameOutput {
  id: string;
  title: string;
  columns: string[];
  rows: string[][];
  totalRows: number;
}

export interface PlotOutput {
  id: string;
  dataUrl: string;
}

export interface TracedVariable {
  name: string;
  type: string;
  repr: string;
  objectId: string;
  isContainer: boolean;
  items?: Array<{ key: string; value: string; objectId?: string }>;
}

export interface TraceFrame {
  funcName: string;
  line: number;
  locals: TracedVariable[];
}

export interface TraceStep {
  stepIndex: number;
  line: number;
  event: 'line' | 'call' | 'return' | 'exception';
  funcName: string;
  stack: TraceFrame[];
  globals: TracedVariable[];
  stdout: string;
  changedVars: string[];
  returnValue?: string;
  exceptionText?: string;
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  hidden?: boolean;
  error?: string;
}

export interface WebHttpRequest {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  body?: string;
  headers?: Record<string, string>;
}

export interface WebHttpResponse {
  status: number;
  contentType: string;
  headers: Record<string, string>;
  body: string;
  isHtml: boolean;
  isJson: boolean;
  durationMs: number;
  error?: string;
}

export interface VirtualFileEntry {
  name: string;
  content: string;
  size: number;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  error?: string;
  plots: PlotOutput[];
  tables: DataFrameOutput[];
  files: VirtualFileEntry[];
  hasWebApp: boolean;
  webRoutes: Array<{ method: string; path: string }>;
  durationMs: number;
  aborted?: boolean;
}

export interface TraceResult extends ExecutionResult {
  steps: TraceStep[];
  truncated: boolean;
}

export interface TestRunResult {
  results: TestCaseResult[];
  allPassed: boolean;
  stdout: string;
  stderr: string;
  error?: string;
  durationMs: number;
}
