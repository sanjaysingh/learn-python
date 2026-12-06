# PyCraft — Interactive Python Studio

[![Live App](https://img.shields.io/badge/Live%20App-pycraft.sanjaysingh.net-2563eb?style=flat-square)](https://pycraft.sanjaysingh.net)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Python 3.12 (Pyodide)](https://img.shields.io/badge/Python-3.12%20WebAssembly-3776ab?style=flat-square)](https://pyodide.org)
[![React 19 + TypeScript](https://img.shields.io/badge/React%2019-TypeScript%20%2B%20Vite-646cff?style=flat-square)](https://vite.dev)

**PyCraft** is a 100% client-side, interactive Python 3.12 learning studio that runs real CPython directly inside your browser via WebAssembly ([Pyodide](https://pyodide.org)). Learn Python from first principles through applied software engineering, web APIs, SQLite, and data science—with zero backend servers, accounts, or local setup required.

**[Launch PyCraft → https://pycraft.sanjaysingh.net](https://pycraft.sanjaysingh.net)**

---

## Highlights

- **Real Python 3.12 in a Web Worker** — Executes CPython in an isolated WebAssembly worker thread with timeout protection, instant **Stop & Reset** recovery from infinite loops, an in-memory virtual filesystem (`/workspace`), and interactive `input()` queues.
- **Step-by-Step Execution Visualizer** — Trace code line-by-line via `sys.settrace`, scrub through execution history, inspect active call stack frames, track variable diffs, and see object IDs to understand references and memory aliasing.
- **Automated Challenge Grading & Friendly Errors** — Every lesson ends with a hands-on coding challenge backed by automated unit tests, progressive hints, and human-friendly Python error explanations.
- **In-Browser Web App & SQLite Simulator (`miniweb`)** — Build Flask-style route handlers, parameterized SQLite CRUD APIs, and XSS-safe HTML templates and test them live with an integrated HTTP request/response & HTML preview pane.
- **Scientific & Data Stack Out of the Box** — Auto-loads `numpy`, `pandas`, `matplotlib`, and `sqlite3` on demand, rendering rich HTML DataFrame tables and Matplotlib charts directly in the output drawer.
- **Sandbox Playground & Local Persistence** — Experiment freely with 5 starter templates, dark/light themes, resizable split panes, and `localStorage` progress persistence with JSON backup export/import.

---

## Curriculum (4 Tracks · 18 Lessons)

### 1. Core Foundations
1. **First Steps: `print()`, Variables & Math** — Trip & temperature calculator
2. **Strings, f-Strings & User Input** — Interactive score report
3. **Decisions: Booleans & `if` / `elif` / `else`** — Smart cinema ticket pricer
4. **Repeating Work: `for` & `while` Loops** — Compound growth & doubling time simulator
5. **Reusable Functions (`def` & `return`)** — Reusable utility toolkit & call stack tracing
6. **Lists, Tuples & Memory Aliasing** — Growth schedules & non-mutating score filters
7. **Dictionaries & Sets** — Word frequency & leaderboard engine

### 2. Applied & Modern Python
8. **Comprehensions & File I/O** — CSV expense report parser
9. **Exceptions & Defensive Validation** — Resilient registration validator
10. **Object-Oriented Design & Dataclasses** — Inventory & shopping cart engine
11. **Recursion, Search & Algorithms** — Binary search & recursive file size explorer
12. **Modern Python: Generators, Decorators & Pattern Matching** — Streaming log pipeline & call counter decorator

### 3. Web Application Development
13. **HTTP, JSON & Decorator Routing** — JSON utility API
14. **REST APIs, Validation & SQLite** — Task manager CRUD API with parameterized SQL
15. **Dynamic HTML, Escaping & Forms** — XSS-safe server-rendered notes board

### 4. Data & Scientific Computing
16. **Numerical Computing with NumPy** — Vectorized normalization & Monte Carlo Pi estimator
17. **Tabular Data Analysis with Pandas** — Regional sales explorer
18. **Data Visualization with Matplotlib** — Two-panel comparison dashboard

---

## Tech Stack & Architecture

| Layer | Technology |
| --- | --- |
| UI & Styling | React 19, TypeScript, Tailwind CSS v4, `lucide-react` |
| Editor | CodeMirror 6 (`@codemirror/lang-python`, One Dark theme, active-line trace highlighting) |
| Python Runtime | Pyodide (CPython 3.12 WebAssembly) inside an ES-module Web Worker |
| State & Routing | Zustand (`localStorage` persistence), React Router v7 (`HashRouter`) |
| Build & Testing | Vite 6, Vitest, Testing Library, ESLint 9 |
| CI / Hosting | GitHub Actions, GitHub Pages (`pycraft.sanjaysingh.net`) |

### Project Structure

```text
src/
├── components/        # CodeEditor, LessonPane, VisualizerPane, OutputDrawer, WebPreviewPane, SplitPane, Navbar
├── data/curriculum/   # 4 tracks (foundations, applied, web, data) + playground templates
├── pages/             # DashboardPage, LearnPage, PlaygroundPage
├── runtime/           # pyodideWorker.ts (Web Worker runtime & tracer) + pythonEngine.ts (controller)
├── store/             # Zustand state store with localStorage persistence & JSON export/import
├── types/             # TypeScript domain types
├── utils/             # Friendly Python traceback & error explainer
└── __tests__/         # Vitest unit and component tests
```

---

## Local Development

### Prerequisites

- **Node.js 20+** and **npm**

### Setup & Run

```bash
git clone https://github.com/sanjaysingh/learn-python.git
cd learn-python
npm install
npm run dev
```

Open the local Vite URL printed in your terminal (usually `http://localhost:5173`).

### Verification Scripts

```bash
npm run typecheck   # TypeScript strict type-checking
npm run lint        # ESLint checks
npm test            # Vitest test suite
npm run build       # Production static bundle in dist/
npm run preview     # Preview production build locally
```

---

## Deployment

Every push to `main` runs two GitHub Actions workflows:

- **CI (`.github/workflows/ci.yml`)** — Installs dependencies and runs `typecheck`, `lint`, `test`, and `build`.
- **Deploy to GitHub Pages (`.github/workflows/deploy-pages.yml`)** — Builds the static bundle and publishes it to [https://pycraft.sanjaysingh.net](https://pycraft.sanjaysingh.net).

---

## License

This project is licensed under the [MIT License](./LICENSE).
