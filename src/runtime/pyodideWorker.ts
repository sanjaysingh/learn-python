/// <reference lib="webworker" />

import type {
  ChallengeTestCase,
  DataFrameOutput,
  ExecutionResult,
  PlotOutput,
  TestCaseResult,
  TestRunResult,
  TraceResult,
  TraceStep,
  VirtualFileEntry,
  WebHttpRequest,
  WebHttpResponse,
} from '../types/curriculum';

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';

interface PyodideInstance {
  runPython: (code: string) => unknown;
  runPythonAsync: (code: string) => Promise<unknown>;
  loadPackagesFromImports: (
    code: string,
    options?: { messageCallback?: (msg: string) => void },
  ) => Promise<void>;
  globals: {
    set: (key: string, value: unknown) => void;
    get: (key: string) => unknown;
  };
}

type WorkerCommand =
  | { id: number; type: 'init' }
  | {
      id: number;
      type: 'run';
      code: string;
      stdin: string;
      files?: Record<string, string>;
    }
  | {
      id: number;
      type: 'trace';
      code: string;
      stdin: string;
      files?: Record<string, string>;
      maxSteps?: number;
    }
  | {
      id: number;
      type: 'test';
      code: string;
      stdin: string;
      files?: Record<string, string>;
      tests: ChallengeTestCase[];
    }
  | {
      id: number;
      type: 'http';
      request: WebHttpRequest;
    };

let pyodide: PyodideInstance | null = null;
let initPromise: Promise<PyodideInstance> | null = null;

const PYTHON_BOOTSTRAP = `
import builtins
import io
import inspect
import json
import os
import re
import shutil
import sys
import traceback
import types
import urllib.parse
import base64

os.environ["MPLBACKEND"] = "Agg"

WORKSPACE_DIR = "/workspace"
os.makedirs(WORKSPACE_DIR, exist_ok=True)
os.chdir(WORKSPACE_DIR)

# ---------------- miniweb: Flask/FastAPI-inspired in-browser web helper ----------------
miniweb_mod = types.ModuleType("miniweb")

class Request:
    def __init__(self, method, path, params=None, query=None, body="", headers=None):
        self.method = method.upper()
        self.path = path
        self.params = params or {}
        self.query = query or {}
        self.body = body or ""
        self.headers = {k.lower(): v for k, v in (headers or {}).items()}

    def json(self):
        if not self.body or not self.body.strip():
            return None
        return json.loads(self.body)

    def form(self):
        parsed = urllib.parse.parse_qs(self.body or "", keep_blank_values=True)
        return {k: (v[0] if len(v) == 1 else v) for k, v in parsed.items()}

class Response:
    def __init__(self, body="", status=200, content_type="text/plain; charset=utf-8", headers=None):
        self.body = body if isinstance(body, str) else str(body)
        self.status = int(status)
        self.content_type = content_type
        self.headers = dict(headers or {})
        self.headers.setdefault("Content-Type", self.content_type)

def json_response(data, status=200, headers=None):
    return Response(
        body=json.dumps(data, indent=2, default=str),
        status=status,
        content_type="application/json; charset=utf-8",
        headers=headers,
    )

def html_response(html, status=200, headers=None):
    return Response(
        body=str(html),
        status=status,
        content_type="text/html; charset=utf-8",
        headers=headers,
    )

def text_response(text, status=200, headers=None):
    return Response(
        body=str(text),
        status=status,
        content_type="text/plain; charset=utf-8",
        headers=headers,
    )

def _compile_route_pattern(pattern):
    # Supports /tasks/<id> or /tasks/<int:id>
    converters = {}
    regex_parts = ["^"]
    idx = 0
    for match in re.finditer(r"<(?:(int|str):)?([a-zA-Z_][a-zA-Z0-9_]*)>", pattern):
        regex_parts.append(re.escape(pattern[idx:match.start()]))
        conv = match.group(1) or "str"
        name = match.group(2)
        converters[name] = int if conv == "int" else str
        if conv == "int":
            regex_parts.append(f"(?P<{name}>-?\\d+)")
        else:
            regex_parts.append(f"(?P<{name}>[^/]+)")
        idx = match.end()
    regex_parts.append(re.escape(pattern[idx:]))
    regex_parts.append("$")
    return re.compile("".join(regex_parts)), converters

def _coerce_result(result):
    if isinstance(result, Response):
        return result
    if isinstance(result, tuple) and len(result) == 2:
        payload, status = result
        if isinstance(payload, (dict, list)):
            return json_response(payload, status=status)
        if isinstance(payload, str):
            stripped = payload.lstrip()
            if stripped.startswith("<") and ">" in stripped:
                return html_response(payload, status=status)
            return text_response(payload, status=status)
        return text_response(str(payload), status=status)
    if isinstance(result, (dict, list)):
        return json_response(result, status=200)
    if isinstance(result, str):
        stripped = result.lstrip()
        if stripped.startswith("<") and ">" in stripped:
            return html_response(result, status=200)
        return text_response(result, status=200)
    return text_response("" if result is None else str(result), status=200)

class MiniApp:
    def __init__(self, name="app"):
        self.name = name
        self._routes = []

    def route(self, path, methods=None):
        allowed = [m.upper() for m in (methods or ["GET"])]
        regex, converters = _compile_route_pattern(path)
        def decorator(func):
            for method in allowed:
                self._routes.append({
                    "method": method,
                    "path": path,
                    "regex": regex,
                    "converters": converters,
                    "handler": func,
                })
            return func
        return decorator

    def get(self, path):
        return self.route(path, methods=["GET"])

    def post(self, path):
        return self.route(path, methods=["POST"])

    def put(self, path):
        return self.route(path, methods=["PUT"])

    def delete(self, path):
        return self.route(path, methods=["DELETE"])

    def routes_info(self):
        return [{"method": r["method"], "path": r["path"]} for r in self._routes]

    def handle(self, method, full_path, body="", headers=None):
        method = method.upper()
        split = urllib.parse.urlsplit(full_path or "/")
        clean_path = split.path or "/"
        raw_query = urllib.parse.parse_qs(split.query, keep_blank_values=True)
        query = {k: (v[0] if len(v) == 1 else v) for k, v in raw_query.items()}

        path_matched = False
        for route in self._routes:
            match = route["regex"].match(clean_path)
            if not match:
                continue
            path_matched = True
            if route["method"] != method:
                continue
            raw_params = match.groupdict()
            params = {}
            try:
                for k, v in raw_params.items():
                    params[k] = route["converters"][k](v)
            except ValueError:
                return json_response({"error": "Invalid path parameter type"}, status=400)

            req = Request(
                method=method,
                path=clean_path,
                params=params,
                query=query,
                body=body,
                headers=headers,
            )
            handler = route["handler"]
            sig = inspect.signature(handler)
            kwargs = {}
            positional = []
            for p_name, p_obj in sig.parameters.items():
                if p_name in ("req", "request"):
                    positional.append(req)
                elif p_name in params:
                    kwargs[p_name] = params[p_name]
            try:
                if positional:
                    res = handler(*positional, **kwargs)
                elif len(sig.parameters) == 1 and next(iter(sig.parameters)) not in params:
                    res = handler(req)
                else:
                    res = handler(**kwargs)
                return _coerce_result(res)
            except Exception as exc:
                return json_response(
                    {"error": f"{type(exc).__name__}: {exc}"},
                    status=500,
                )

        if path_matched:
            return json_response({"error": f"Method {method} not allowed for {clean_path}"}, status=405)
        return json_response({"error": f"Route not found: {clean_path}"}, status=404)

miniweb_mod.Request = Request
miniweb_mod.Response = Response
miniweb_mod.MiniApp = MiniApp
miniweb_mod.json_response = json_response
miniweb_mod.html_response = html_response
miniweb_mod.text_response = text_response
sys.modules["miniweb"] = miniweb_mod

# ---------------- Runtime state & helpers ----------------
_pycraft_plots = []
_pycraft_tables = []
_pycraft_last_ns = {}
_pycraft_active_app = None
_orig_input = builtins.input

def _reset_workspace(files_dict):
    os.chdir("/")
    if os.path.exists(WORKSPACE_DIR):
        shutil.rmtree(WORKSPACE_DIR)
    os.makedirs(WORKSPACE_DIR, exist_ok=True)
    os.chdir(WORKSPACE_DIR)
    for fname, content in (files_dict or {}).items():
        full = os.path.normpath(os.path.join(WORKSPACE_DIR, fname))
        if not full.startswith(WORKSPACE_DIR):
            continue
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(content)

def _collect_workspace_files():
    collected = []
    for root, _, filenames in os.walk(WORKSPACE_DIR):
        for fname in sorted(filenames):
            full = os.path.join(root, fname)
            rel = os.path.relpath(full, WORKSPACE_DIR).replace("\\\\", "/")
            size = os.path.getsize(full)
            try:
                with open(full, "rb") as f:
                    raw = f.read(100_000)
                if b"\\x00" in raw:
                    text = f"[Binary file — {size} bytes]"
                else:
                    text = raw.decode("utf-8", errors="replace")
            except Exception:
                text = f"[Unreadable file — {size} bytes]"
            collected.append({"name": rel, "content": text, "size": size})
    return collected

def _install_input(stdin_text):
    lines = stdin_text.splitlines() if stdin_text else []
    idx = {"i": 0}
    def _custom_input(prompt=""):
        if prompt:
            sys.stdout.write(str(prompt))
        if idx["i"] >= len(lines):
            raise EOFError(
                "Program called input(), but no more input lines were provided. "
                "Add input values in the 'Program Inputs (stdin)' box in the Console tab."
            )
        val = lines[idx["i"]]
        idx["i"] += 1
        sys.stdout.write(val + "\\n")
        return val
    builtins.input = _custom_input

def _restore_input():
    builtins.input = _orig_input

def _capture_dataframe(obj, title="DataFrame"):
    try:
        pd = sys.modules.get("pandas")
        if pd is not None and isinstance(obj, pd.DataFrame):
            preview = obj.head(50)
            columns = [str(c) for c in preview.columns]
            rows = [[str(v) for v in row] for row in preview.itertuples(index=False, name=None)]
            _pycraft_tables.append({
                "id": f"tbl-{len(_pycraft_tables) + 1}",
                "title": title,
                "columns": columns,
                "rows": rows,
                "totalRows": int(len(obj)),
            })
            return True
    except Exception:
        pass
    return False

def _display_helper(obj, title=""):
    if _capture_dataframe(obj, title=title or "DataFrame"):
        return
    print(obj)

def _patch_matplotlib():
    if "matplotlib" in sys.modules:
        try:
            import matplotlib
            matplotlib.use("Agg", force=True)
        except Exception:
            pass
    if "matplotlib.pyplot" in sys.modules:
        plt = sys.modules["matplotlib.pyplot"]
        def _custom_show(*args, **kwargs):
            for fig_num in list(plt.get_fignums()):
                fig = plt.figure(fig_num)
                buf = io.BytesIO()
                fig.savefig(buf, format="png", dpi=135, bbox_inches="tight", facecolor="white")
                buf.seek(0)
                b64 = base64.b64encode(buf.read()).decode("ascii")
                _pycraft_plots.append({
                    "id": f"plot-{len(_pycraft_plots) + 1}",
                    "dataUrl": f"data:image/png;base64,{b64}",
                })
                plt.close(fig)
        plt.show = _custom_show

def _flush_open_plots():
    if "matplotlib.pyplot" in sys.modules:
        plt = sys.modules["matplotlib.pyplot"]
        for fig_num in list(plt.get_fignums()):
            fig = plt.figure(fig_num)
            buf = io.BytesIO()
            fig.savefig(buf, format="png", dpi=135, bbox_inches="tight", facecolor="white")
            buf.seek(0)
            b64 = base64.b64encode(buf.read()).decode("ascii")
            _pycraft_plots.append({
                "id": f"plot-{len(_pycraft_plots) + 1}",
                "dataUrl": f"data:image/png;base64,{b64}",
            })
            plt.close(fig)

def _detect_web_app(ns):
    global _pycraft_active_app
    _pycraft_active_app = None
    for val in ns.values():
        if isinstance(val, MiniApp):
            _pycraft_active_app = val
            return True, val.routes_info()
    return False, []

def _auto_capture_dataframes(ns):
    if _pycraft_tables:
        return
    pd = sys.modules.get("pandas")
    if pd is None:
        return
    for name, val in ns.items():
        if name.startswith("_"):
            continue
        if isinstance(val, pd.DataFrame):
            _capture_dataframe(val, title=name)

# ---------------- Safe value serializer for Step Visualizer ----------------
def _safe_repr(val, max_len=90):
    try:
        np = sys.modules.get("numpy")
        if np is not None and isinstance(val, np.ndarray):
            txt = f"ndarray(shape={val.shape}, dtype={val.dtype}) {np.array2string(val, threshold=8, edgeitems=2)}"
        else:
            txt = repr(val)
    except Exception:
        txt = f"<{type(val).__name__}>"
    if len(txt) > max_len:
        return txt[: max_len - 3] + "..."
    return txt

def _serialize_var(name, val, id_map):
    raw_id = id(val)
    if raw_id not in id_map:
        id_map[raw_id] = f"#{len(id_map) + 1}"
    obj_id = id_map[raw_id]
    type_name = type(val).__name__
    is_container = isinstance(val, (list, tuple, dict, set))
    items = None
    if isinstance(val, (list, tuple)):
        items = []
        for idx, elem in enumerate(val[:20]):
            e_id = id(elem)
            if e_id not in id_map:
                id_map[e_id] = f"#{len(id_map) + 1}"
            items.append({"key": str(idx), "value": _safe_repr(elem, 48), "objectId": id_map[e_id]})
        if len(val) > 20:
            items.append({"key": "...", "value": f"+{len(val) - 20} more"})
    elif isinstance(val, dict):
        items = []
        for k, v in list(val.items())[:20]:
            v_id = id(v)
            if v_id not in id_map:
                id_map[v_id] = f"#{len(id_map) + 1}"
            items.append({"key": _safe_repr(k, 28), "value": _safe_repr(v, 48), "objectId": id_map[v_id]})
        if len(val) > 20:
            items.append({"key": "...", "value": f"+{len(val) - 20} more"})
    elif isinstance(val, set):
        items = [{"key": str(i), "value": _safe_repr(v, 48)} for i, v in enumerate(list(val)[:20])]
    elif hasattr(val, "__dict__") and not isinstance(val, (types.ModuleType, types.FunctionType, type)):
        is_container = True
        items = [
            {"key": k, "value": _safe_repr(v, 48)}
            for k, v in list(val.__dict__.items())[:15]
            if not k.startswith("__")
        ]

    return {
        "name": name,
        "type": type_name,
        "repr": _safe_repr(val),
        "objectId": obj_id,
        "isContainer": is_container,
        "items": items,
    }

def _is_user_var(name, val):
    if name.startswith("__") and name.endswith("__"):
        return False
    if name == "display":
        return False
    if isinstance(val, (types.ModuleType, types.FunctionType, type, types.BuiltinFunctionType)):
        return False
    return True

def _pycraft_run_code(code, stdin_text, files_json):
    global _pycraft_plots, _pycraft_tables, _pycraft_last_ns
    _pycraft_plots = []
    _pycraft_tables = []
    files_dict = json.loads(files_json) if files_json else {}
    _reset_workspace(files_dict)
    _install_input(stdin_text)

    out_buf = io.StringIO()
    err_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = out_buf, err_buf

    ns = {"__name__": "__main__", "display": _display_helper}
    err_text = None
    try:
        if "matplotlib" in code or "pyplot" in code:
            try:
                import matplotlib
                matplotlib.use("Agg", force=True)
                import matplotlib.pyplot
                _patch_matplotlib()
            except Exception:
                pass
        compiled = compile(code, "main.py", "exec")
        exec(compiled, ns)
        _patch_matplotlib()
        _flush_open_plots()
        _auto_capture_dataframes(ns)
    except Exception:
        err_text = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = old_out, old_err
        _restore_input()

    _pycraft_last_ns = ns
    has_web, routes = _detect_web_app(ns)
    return json.dumps({
        "stdout": out_buf.getvalue(),
        "stderr": err_buf.getvalue(),
        "error": err_text,
        "plots": _pycraft_plots,
        "tables": _pycraft_tables,
        "files": _collect_workspace_files(),
        "hasWebApp": has_web,
        "webRoutes": routes,
    })

def _pycraft_trace_code(code, stdin_text, files_json, max_steps=400):
    global _pycraft_plots, _pycraft_tables, _pycraft_last_ns
    _pycraft_plots = []
    _pycraft_tables = []
    files_dict = json.loads(files_json) if files_json else {}
    _reset_workspace(files_dict)
    _install_input(stdin_text)

    out_buf = io.StringIO()
    err_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = out_buf, err_buf

    ns = {"__name__": "__main__", "display": _display_helper}
    steps = []
    truncated = {"flag": False}
    id_map = {}
    prev_snapshot = {}

    def _snapshot_vars(mapping):
        result = []
        for k, v in mapping.items():
            if _is_user_var(k, v):
                result.append(_serialize_var(k, v, id_map))
        return result

    def _collect_stack(frame):
        frames = []
        cur = frame
        while cur is not None:
            if cur.f_code.co_filename == "main.py":
                fn = cur.f_code.co_name
                label = "<module>" if fn == "<module>" else fn
                frames.append({
                    "funcName": label,
                    "line": cur.f_lineno,
                    "locals": _snapshot_vars(cur.f_locals),
                })
            cur = cur.f_back
        frames.reverse()
        return frames

    def _tracer(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event not in ("line", "call", "return", "exception"):
            return _tracer
        if len(steps) >= max_steps:
            truncated["flag"] = True
            return None

        stack = _collect_stack(frame)
        globals_list = _snapshot_vars(ns)

        # Compute changed variable keys compared to previous step
        current_flat = {}
        for g in globals_list:
            current_flat[g["name"]] = (g["objectId"], g["repr"])
        if stack:
            top = stack[-1]
            for loc in top["locals"]:
                current_flat[f"{top['funcName']}.{loc['name']}"] = (loc["objectId"], loc["repr"])

        changed = [k for k, v in current_flat.items() if prev_snapshot.get(k) != v]
        prev_snapshot.clear()
        prev_snapshot.update(current_flat)

        step_obj = {
            "stepIndex": len(steps),
            "line": frame.f_lineno,
            "event": event,
            "funcName": frame.f_code.co_name,
            "stack": stack,
            "globals": globals_list,
            "stdout": out_buf.getvalue(),
            "changedVars": changed,
        }
        if event == "return":
            step_obj["returnValue"] = _safe_repr(arg, 80)
        elif event == "exception" and arg is not None:
            step_obj["exceptionText"] = f"{arg[0].__name__}: {arg[1]}"

        steps.append(step_obj)
        return _tracer

    err_text = None
    try:
        if "matplotlib" in code or "pyplot" in code:
            try:
                import matplotlib
                matplotlib.use("Agg", force=True)
                import matplotlib.pyplot
                _patch_matplotlib()
            except Exception:
                pass
        compiled = compile(code, "main.py", "exec")
        sys.settrace(_tracer)
        try:
            exec(compiled, ns)
        finally:
            sys.settrace(None)
        _patch_matplotlib()
        _flush_open_plots()
        _auto_capture_dataframes(ns)
    except Exception:
        err_text = traceback.format_exc()
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = old_out, old_err
        _restore_input()

    _pycraft_last_ns = ns
    has_web, routes = _detect_web_app(ns)
    return json.dumps({
        "stdout": out_buf.getvalue(),
        "stderr": err_buf.getvalue(),
        "error": err_text,
        "plots": _pycraft_plots,
        "tables": _pycraft_tables,
        "files": _collect_workspace_files(),
        "hasWebApp": has_web,
        "webRoutes": routes,
        "steps": steps,
        "truncated": truncated["flag"],
    })

def _pycraft_run_tests(code, stdin_text, files_json, tests_json):
    global _pycraft_plots, _pycraft_tables
    _pycraft_plots = []
    _pycraft_tables = []
    files_dict = json.loads(files_json) if files_json else {}
    tests_list = json.loads(tests_json) if tests_json else []
    _reset_workspace(files_dict)
    _install_input(stdin_text)

    out_buf = io.StringIO()
    err_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = out_buf, err_buf

    ns = {"__name__": "__main__", "display": _display_helper}
    setup_error = None
    results = []
    compiled = None
    try:
        if "matplotlib" in code or "pyplot" in code:
            try:
                import matplotlib
                matplotlib.use("Agg", force=True)
                import matplotlib.pyplot
                _patch_matplotlib()
            except Exception:
                pass
        compiled = compile(code, "main.py", "exec")
        exec(compiled, ns)
        ns["__stdout__"] = out_buf.getvalue()
    except Exception:
        setup_error = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = old_out, old_err
        _restore_input()

    def _run_with_inputs(input_lines):
        fresh_out = io.StringIO()
        prev_out = sys.stdout
        sys.stdout = fresh_out
        joined = "\\n".join(str(x) for x in input_lines)
        _install_input(joined)
        fresh_ns = {"__name__": "__main__", "display": _display_helper}
        try:
            exec(compiled, fresh_ns)
            fresh_ns["__stdout__"] = fresh_out.getvalue()
            return fresh_ns
        finally:
            sys.stdout = prev_out
            _restore_input()

    ns["_run_with_inputs"] = _run_with_inputs

    if setup_error:
        for t in tests_list:
            results.append({
                "name": t["name"],
                "passed": False,
                "hidden": bool(t.get("hidden", False)),
                "error": "Your code raised an error before tests could run. Check the Console tab.",
            })
        return json.dumps({
            "results": results,
            "allPassed": False,
            "stdout": out_buf.getvalue(),
            "stderr": err_buf.getvalue(),
            "error": setup_error,
        })

    for t in tests_list:
        t_out = io.StringIO()
        sys.stdout = t_out
        try:
            exec(compile(t["testCode"], f"test_{t['name']}.py", "exec"), ns)
            results.append({
                "name": t["name"],
                "passed": True,
                "hidden": bool(t.get("hidden", False)),
            })
        except AssertionError as exc:
            msg = str(exc) or "Assertion failed — output did not match expected result."
            results.append({
                "name": t["name"],
                "passed": False,
                "hidden": bool(t.get("hidden", False)),
                "error": msg,
            })
        except Exception as exc:
            results.append({
                "name": t["name"],
                "passed": False,
                "hidden": bool(t.get("hidden", False)),
                "error": f"{type(exc).__name__}: {exc}",
            })
        finally:
            sys.stdout = old_out

    all_passed = len(results) > 0 and all(r["passed"] for r in results)
    return json.dumps({
        "results": results,
        "allPassed": all_passed,
        "stdout": out_buf.getvalue(),
        "stderr": err_buf.getvalue(),
        "error": None,
    })

def _pycraft_handle_http(req_json):
    if _pycraft_active_app is None:
        return json.dumps({
            "status": 503,
            "contentType": "application/json; charset=utf-8",
            "headers": {"Content-Type": "application/json; charset=utf-8"},
            "body": json.dumps({"error": "No MiniApp instance is running yet. Click 'Run' first to start your web app."}),
            "isHtml": False,
            "isJson": True,
            "error": "No MiniApp instance active",
        })
    req = json.loads(req_json)
    resp = _pycraft_active_app.handle(
        req.get("method", "GET"),
        req.get("path", "/"),
        req.get("body", ""),
        req.get("headers", {}),
    )
    ct = resp.content_type.lower()
    return json.dumps({
        "status": resp.status,
        "contentType": resp.content_type,
        "headers": resp.headers,
        "body": resp.body,
        "isHtml": "text/html" in ct,
        "isJson": "application/json" in ct,
    })
`;

async function ensurePyodide(): Promise<PyodideInstance> {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    self.postMessage({
      type: 'status',
      status: 'loading-runtime',
      detail: 'Loading Python 3.12 (WebAssembly)...',
    });

    const mod = (await import(/* @vite-ignore */ `${PYODIDE_CDN}pyodide.mjs`)) as {
      loadPyodide: (config: { indexURL: string }) => Promise<PyodideInstance>;
    };
    const instance = await mod.loadPyodide({ indexURL: PYODIDE_CDN });
    await instance.runPythonAsync(PYTHON_BOOTSTRAP);
    pyodide = instance;
    self.postMessage({
      type: 'status',
      status: 'ready',
      detail: 'Python 3.12 Ready',
    });
    return instance;
  })();

  return initPromise;
}

async function ensurePackagesForCode(py: PyodideInstance, code: string): Promise<void> {
  const wantsHeavy =
    /\b(numpy|pandas|matplotlib|sqlite3|scipy)\b/.test(code) ||
    /\bimport\s+/.test(code) ||
    /\bfrom\s+/.test(code);
  if (!wantsHeavy) return;

  try {
    let notified = false;
    await py.loadPackagesFromImports(code, {
      messageCallback: (msg: string) => {
        if (msg.startsWith('Loading ')) {
          notified = true;
          self.postMessage({
            type: 'status',
            status: 'loading-packages',
            detail: msg.replace(/\.$/, '') + '...',
          });
        }
      },
    });
    if (notified) {
      self.postMessage({
        type: 'status',
        status: 'running',
        detail: 'Running Python...',
      });
    }
  } catch {
    // Allow Python execution itself to report ModuleNotFoundError clearly
  }
}

self.onmessage = async (event: MessageEvent<WorkerCommand>) => {
  const cmd = event.data;
  const startedAt = performance.now();

  try {
    const py = await ensurePyodide();

    if (cmd.type === 'init') {
      self.postMessage({ id: cmd.id, ok: true });
      return;
    }

    if (cmd.type === 'run') {
      self.postMessage({ type: 'status', status: 'running', detail: 'Running...' });
      await ensurePackagesForCode(py, cmd.code);
      py.globals.set('_arg_code', cmd.code);
      py.globals.set('_arg_stdin', cmd.stdin ?? '');
      py.globals.set('_arg_files', JSON.stringify(cmd.files ?? {}));
      const raw = (await py.runPythonAsync(
        '_pycraft_run_code(_arg_code, _arg_stdin, _arg_files)',
      )) as string;
      const parsed = JSON.parse(raw) as Omit<ExecutionResult, 'durationMs'>;
      const result: ExecutionResult = {
        ...parsed,
        durationMs: Math.round(performance.now() - startedAt),
      };
      self.postMessage({ type: 'status', status: 'ready', detail: 'Python 3.12 Ready' });
      self.postMessage({ id: cmd.id, ok: true, result });
      return;
    }

    if (cmd.type === 'trace') {
      self.postMessage({ type: 'status', status: 'running', detail: 'Tracing execution...' });
      await ensurePackagesForCode(py, cmd.code);
      py.globals.set('_arg_code', cmd.code);
      py.globals.set('_arg_stdin', cmd.stdin ?? '');
      py.globals.set('_arg_files', JSON.stringify(cmd.files ?? {}));
      py.globals.set('_arg_max_steps', cmd.maxSteps ?? 400);
      const raw = (await py.runPythonAsync(
        '_pycraft_trace_code(_arg_code, _arg_stdin, _arg_files, _arg_max_steps)',
      )) as string;
      const parsed = JSON.parse(raw) as Omit<TraceResult, 'durationMs'> & {
        steps: TraceStep[];
      };
      const result: TraceResult = {
        ...parsed,
        durationMs: Math.round(performance.now() - startedAt),
      };
      self.postMessage({ type: 'status', status: 'ready', detail: 'Python 3.12 Ready' });
      self.postMessage({ id: cmd.id, ok: true, result });
      return;
    }

    if (cmd.type === 'test') {
      self.postMessage({ type: 'status', status: 'running', detail: 'Running tests...' });
      await ensurePackagesForCode(py, cmd.code);
      py.globals.set('_arg_code', cmd.code);
      py.globals.set('_arg_stdin', cmd.stdin ?? '');
      py.globals.set('_arg_files', JSON.stringify(cmd.files ?? {}));
      py.globals.set('_arg_tests', JSON.stringify(cmd.tests));
      const raw = (await py.runPythonAsync(
        '_pycraft_run_tests(_arg_code, _arg_stdin, _arg_files, _arg_tests)',
      )) as string;
      const parsed = JSON.parse(raw) as Omit<TestRunResult, 'durationMs'> & {
        results: TestCaseResult[];
      };
      const result: TestRunResult = {
        ...parsed,
        durationMs: Math.round(performance.now() - startedAt),
      };
      self.postMessage({ type: 'status', status: 'ready', detail: 'Python 3.12 Ready' });
      self.postMessage({ id: cmd.id, ok: true, result });
      return;
    }

    if (cmd.type === 'http') {
      py.globals.set('_arg_req', JSON.stringify(cmd.request));
      const raw = (await py.runPythonAsync('_pycraft_handle_http(_arg_req)')) as string;
      const parsed = JSON.parse(raw) as Omit<WebHttpResponse, 'durationMs'>;
      const result: WebHttpResponse = {
        ...parsed,
        durationMs: Math.round(performance.now() - startedAt),
      };
      self.postMessage({ id: cmd.id, ok: true, result });
      return;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    self.postMessage({ type: 'status', status: 'error', detail: 'Runtime error' });
    self.postMessage({ id: cmd.id, ok: false, error: message });
  }
};

// Keep exported unused type imports clean for strict TS
export type { PlotOutput, DataFrameOutput, VirtualFileEntry };
