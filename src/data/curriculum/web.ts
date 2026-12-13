import type { Lesson } from '../../types/curriculum';

export const WEB_LESSONS: Lesson[] = [
  {
    id: 'web-http-routing',
    number: 13,
    trackId: 'web',
    title: 'HTTP, JSON & Decorator Routing',
    subtitle: 'Map URL paths, query parameters, and HTTP verbs to Python handler functions.',
    projectTitle: 'JSON Greeting & Unit API Service',
    estimatedMinutes: 25,
    tags: ['HTTP', 'JSON', 'routing', 'decorators', 'miniweb'],
    featuredTab: 'web',
    webRequests: [
      { label: 'GET /health', method: 'GET', path: '/health' },
      { label: 'GET /greet/Maya', method: 'GET', path: '/greet/Maya?excited=true' },
      { label: 'GET /convert?km=10', method: 'GET', path: '/convert?km=10' },
      { label: 'GET /missing', method: 'GET', path: '/missing' },
    ],
    sections: [
      {
        heading: 'How Web Backends Work',
        paragraphs: [
          'Every web application follows the Request -> Handler -> Response cycle. A client sends an HTTP method (GET, POST, PUT, DELETE) and URL path; your router matches that path to a Python function; and your function returns a status code plus JSON or HTML.',
          'PyCraft ships with miniweb — a lightweight, Flask/FastAPI-style router running right inside your browser. Click Run to start your app, then test endpoints interactively in the Web Preview tab!',
        ],
        bullets: [
          '200 OK / 201 Created — request succeeded',
          '400 Bad Request — client sent invalid or missing parameters',
          '404 Not Found — requested resource or route does not exist',
          'Decorators like @app.get("/users/<name>") bind URL patterns to handler functions',
        ],
        example: {
          title: 'First In-Browser Python API',
          description: 'Click Run, then switch to the Web Preview tab to send live requests.',
          code: `from miniweb import MiniApp

app = MiniApp("demo")

@app.get("/health")
def health():
    return {"status": "ok", "service": "pycraft-api"}

@app.get("/greet/<name>")
def greet(request, name):
    excited = request.query.get("excited") == "true"
    punctuation = "!" if excited else "."
    return {"message": f"Hello, {name}{punctuation}"}

print("Routes registered:", app.routes_info())`,
        },
      },
      {
        heading: 'Path Parameters & Query Strings',
        paragraphs: [
          'Path parameters identify a specific resource (/books/<int:book_id>), while query strings customize filtering or options (/search?q=python&limit=5). Returning a tuple like ({"error": "Missing km"}, 400) sets a custom HTTP status code.',
        ],
        example: {
          title: 'Read a Query String',
          description: 'The word after ? is not part of the path. request.query reads it.',
          code: `from miniweb import MiniApp

app = MiniApp("search")

@app.get("/search")
def search(request):
    q = request.query.get("q") or ""
    limit = int(request.query.get("limit") or "5")
    return {"q": q, "limit": limit}

resp = app.handle("GET", "/search?q=python&limit=2")
print(resp.status, resp.body)`,
        },
      },
    ],
    challenges: [
      {
        id: 'web-http-routing-1',

      title: 'Build a JSON Utility API',
      summary:
        'Create a MiniApp with health, personalized greeting, and kilometer-to-miles conversion endpoints with proper HTTP status codes.',
      requirements: [
        'Create `app = MiniApp("utility-api")`.',
        'Add `@app.get("/health")` returning `{"status": "ok"}` with status 200.',
        'Add `@app.get("/greet/<name>")` returning `{"message": "Hello, <name>!"}` if query param `excited=true`, otherwise `{"message": "Hello, <name>."}`.',
        'Add `@app.get("/convert")` reading query param `km`, converting to float, and returning `{"km": km, "miles": round(km * 0.621371, 2)}` with status 200. If `km` is missing or not a valid number, return `({"error": "Invalid km parameter"}, 400)`.',
      ],
      starterCode: `from miniweb import MiniApp

app = MiniApp("utility-api")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/greet/<name>")
def greet(request, name):
    # Check request.query.get("excited") == "true"
    pass


@app.get("/convert")
def convert(request):
    # Read request.query.get("km"), validate as float, return km & miles
    pass


print("Registered routes:", app.routes_info())
`,
      solutionCode: `from miniweb import MiniApp

app = MiniApp("utility-api")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/greet/<name>")
def greet(request, name):
    excited = request.query.get("excited") == "true"
    mark = "!" if excited else "."
    return {"message": f"Hello, {name}{mark}"}


@app.get("/convert")
def convert(request):
    raw_km = request.query.get("km")
    if raw_km is None:
        return {"error": "Invalid km parameter"}, 400
    try:
        km = float(raw_km)
    except ValueError:
        return {"error": "Invalid km parameter"}, 400
    return {"km": km, "miles": round(km * 0.621371, 2)}


print("Registered routes:", app.routes_info())
`,
      hints: [
        'In `greet(request, name)`, inspect `request.query.get("excited") == "true"` to pick "!" vs ".".',
        'In `convert(request)`, pull `raw_km = request.query.get("km")` and wrap `float(raw_km)` inside `try / except ValueError:`.',
        'Return `{"error": "Invalid km parameter"}, 400` on missing or invalid input, and `{"km": km, "miles": round(km * 0.621371, 2)}` on success.',
      ],
      tests: [
        {
          name: 'GET /health returns 200 OK JSON',
          testCode: `import json
resp = app.handle("GET", "/health")
assert resp.status == 200
assert json.loads(resp.body) == {"status": "ok"}`,
        },
        {
          name: 'GET /greet/<name> handles excited query flag',
          testCode: `import json
r1 = app.handle("GET", "/greet/Ada")
assert r1.status == 200 and json.loads(r1.body)["message"] == "Hello, Ada."
r2 = app.handle("GET", "/greet/Ada?excited=true")
assert r2.status == 200 and json.loads(r2.body)["message"] == "Hello, Ada!"`,
        },
        {
          name: 'GET /convert converts km to miles and rejects bad input with 400',
          testCode: `import json
ok = app.handle("GET", "/convert?km=10")
assert ok.status == 200
assert json.loads(ok.body) == {"km": 10.0, "miles": 6.21}
bad = app.handle("GET", "/convert?km=nope")
assert bad.status == 400
missing = app.handle("GET", "/convert")
assert missing.status == 400`,
        },
      ],
    
      },
      {
        id: "web-http-routing-2",
        title: "Build an Echo Endpoint",
        summary:
          "Add one route that repeats a path word, with an optional times query parameter.",
        requirements: [
          "Create `app = MiniApp(\"echo-api\")` with `@app.get(\"/echo/<word>\")`.",
          "Return `{\"text\": word}` when `times` is missing. When `times` is an integer from `1` to `5`, repeat the word that many times, separated by spaces.",
          "If `times` is not an integer, or is outside `1`–`5`, return `({\"error\": \"Invalid times\"}, 400)`.",
        ],
        starterCode: `from miniweb import MiniApp

app = MiniApp("echo-api")


@app.get("/echo/<word>")
def echo(request, word):
    # Read request.query.get("times") and return {"text": ...}
    pass


print("Registered routes:", app.routes_info())
`,
        solutionCode: `from miniweb import MiniApp

app = MiniApp("echo-api")


@app.get("/echo/<word>")
def echo(request, word):
    raw = request.query.get("times")
    if raw is None:
        times = 1
    else:
        try:
            times = int(raw)
        except ValueError:
            return {"error": "Invalid times"}, 400
    if times < 1 or times > 5:
        return {"error": "Invalid times"}, 400
    return {"text": " ".join([word] * times)}


print("Registered routes:", app.routes_info())
`,
        hints: [
          "The handler signature is `def echo(request, word):` so the path parameter arrives as `word`.",
          "`request.query.get(\"times\")` is `None` when the query string omits it. Treat that as one repeat.",
          "Wrap `int(raw)` in `try / except ValueError` and return `{\"error\": \"Invalid times\"}, 400` for bad or out-of-range values.",
        ],
        tests: [
        {
          name: "GET /echo/<word> repeats the word once by default",
          testCode: `import json
resp = app.handle("GET", "/echo/hi")
assert resp.status == 200
assert json.loads(resp.body)["text"] == "hi"`,
        },
        {
          name: "times repeats the word and rejects bad input",
          testCode: `import json
ok = app.handle("GET", "/echo/hi?times=3")
assert ok.status == 200
assert json.loads(ok.body)["text"] == "hi hi hi"
bad = app.handle("GET", "/echo/hi?times=no")
assert bad.status == 400`,
        }
        ],
      }
    ],
  },
  {
    id: 'web-rest-sqlite',
    number: 14,
    trackId: 'web',
    title: 'REST APIs, Validation & SQLite',
    subtitle: 'Persist data with SQLite and implement full CRUD REST endpoints with parameterized SQL.',
    projectTitle: 'Task Manager CRUD API (SQLite)',
    estimatedMinutes: 30,
    tags: ['REST', 'POST/DELETE', 'sqlite3', 'CRUD'],
    packages: ['sqlite3'],
    featuredTab: 'web',
    webRequests: [
      { label: 'GET /tasks', method: 'GET', path: '/tasks' },
      {
        label: 'POST /tasks',
        method: 'POST',
        path: '/tasks',
        body: '{"title": "Ship REST API"}',
      },
      { label: 'PUT /tasks/1/toggle', method: 'PUT', path: '/tasks/1/toggle' },
      { label: 'DELETE /tasks/1', method: 'DELETE', path: '/tasks/1' },
    ],
    sections: [
      {
        heading: 'Persistent State with Python’s Built-in sqlite3',
        paragraphs: [
          'Real web backends persist state in a database so data survives across requests. Python ships with sqlite3 in the standard library — and it runs natively right here in the browser!',
          'Always use parameterized queries (`?` placeholders) rather than f-strings inside SQL statements. Parameterization completely eliminates SQL injection vulnerabilities.',
        ],
        callout: {
          kind: 'pitfall',
          title: 'Never Interpolate User Input into SQL',
          body: 'Write cur.execute("INSERT INTO tasks (title) VALUES (?)", (title,)) instead of f"VALUES (\'{title}\')". Parameterized queries are both safer and faster.',
        },
        example: {
          title: 'Safe Parameterized SQLite Queries',
          description: 'Create a table, insert a row safely, and query it back.',
          code: `import sqlite3

conn = sqlite3.connect("demo.db")
conn.row_factory = sqlite3.Row
conn.execute("CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
conn.execute("INSERT INTO items (name) VALUES (?)", ("Learn SQLite",))
conn.commit()

rows = [dict(r) for r in conn.execute("SELECT id, name FROM items").fetchall()]
print("Stored rows:", rows)`,
        },
      },
      {
        heading: 'RESTful Conventions',
        paragraphs: [
          'REST APIs pair HTTP verbs with resource nouns: GET /tasks lists tasks, POST /tasks creates a new task (returning 201 Created), PUT /tasks/<id>/toggle updates it, and DELETE /tasks/<id> removes it (or returns 404 if missing).',
        ],
        example: {
          title: 'List and Create with GET and POST',
          description: 'GET reads the collection. POST adds one task and answers with 201.',
          code: `from miniweb import MiniApp

app = MiniApp("tasks")
tasks = [{"id": 1, "title": "Read the lesson"}]

@app.get("/tasks")
def list_tasks():
    return {"tasks": tasks}

@app.post("/tasks")
def create_task(request):
    data = request.json() or {}
    title = str(data.get("title", "")).strip()
    if not title:
        return {"error": "Title is required"}, 400
    task = {"id": len(tasks) + 1, "title": title}
    tasks.append(task)
    return task, 201

created = app.handle("POST", "/tasks", body='{"title": "Try the example"}')
print(created.status, created.body)`,
        },
      },
    ],
    challenges: [
      {
        id: 'web-rest-sqlite-1',

      title: 'Build a Task Manager CRUD API with SQLite',
      summary:
        'Connect MiniApp routes to a real SQLite database file (tasks.db) to list, create, toggle, and delete tasks.',
      requirements: [
        'Initialize a SQLite database `"tasks.db"` with table `tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)`.',
        'Implement `@app.get("/tasks")` returning `{"tasks": [{"id": ..., "title": ..., "done": bool}, ...]}`.',
        'Implement `@app.post("/tasks")` reading JSON `{"title": "..."}`. If title is missing or blank, return `({"error": "Title is required"}, 400)`. Otherwise insert it and return the created task dict with status `201`.',
        'Implement `@app.put("/tasks/<int:task_id>/toggle")` flipping `done` between 0 and 1, returning the updated task dict (200) or `({"error": "Task not found"}, 404)`.',
        'Implement `@app.delete("/tasks/<int:task_id>")` deleting the task and returning `({"deleted": task_id}, 200)` or `404` if not found.',
      ],
      starterCode: `import sqlite3
from miniweb import MiniApp

app = MiniApp("tasks-api")
DB_PATH = "tasks.db"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


with get_db() as conn:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            done INTEGER NOT NULL DEFAULT 0
        )
        """
    )


def row_to_task(row: sqlite3.Row) -> dict:
    return {"id": row["id"], "title": row["title"], "done": bool(row["done"])}


@app.get("/tasks")
def list_tasks():
    # Query all tasks ordered by id
    pass


@app.post("/tasks")
def create_task(request):
    # Validate JSON body {"title": ...}, insert, and return (task, 201)
    pass


@app.put("/tasks/<int:task_id>/toggle")
def toggle_task(task_id: int):
    # Toggle done flag for task_id, return 404 if missing
    pass


@app.delete("/tasks/<int:task_id>")
def delete_task(task_id: int):
    # Delete task_id, return 404 if missing
    pass


print("Task API ready! Click Run, then test POST/GET/PUT/DELETE in the Web Preview tab.")
`,
      solutionCode: `import sqlite3
from miniweb import MiniApp

app = MiniApp("tasks-api")
DB_PATH = "tasks.db"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


with get_db() as conn:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            done INTEGER NOT NULL DEFAULT 0
        )
        """
    )


def row_to_task(row: sqlite3.Row) -> dict:
    return {"id": row["id"], "title": row["title"], "done": bool(row["done"])}


@app.get("/tasks")
def list_tasks():
    with get_db() as conn:
        rows = conn.execute("SELECT id, title, done FROM tasks ORDER BY id").fetchall()
    return {"tasks": [row_to_task(r) for r in rows]}


@app.post("/tasks")
def create_task(request):
    try:
        payload = request.json() or {}
    except Exception:
        return {"error": "Invalid JSON body"}, 400

    title = str(payload.get("title", "")).strip()
    if not title:
        return {"error": "Title is required"}, 400

    with get_db() as conn:
        cur = conn.execute("INSERT INTO tasks (title, done) VALUES (?, 0)", (title,))
        row = conn.execute(
            "SELECT id, title, done FROM tasks WHERE id = ?", (cur.lastrowid,)
        ).fetchone()
    return row_to_task(row), 201


@app.put("/tasks/<int:task_id>/toggle")
def toggle_task(task_id: int):
    with get_db() as conn:
        row = conn.execute(
            "SELECT id, title, done FROM tasks WHERE id = ?", (task_id,)
        ).fetchone()
        if row is None:
            return {"error": "Task not found"}, 404
        next_done = 0 if row["done"] else 1
        conn.execute("UPDATE tasks SET done = ? WHERE id = ?", (next_done, task_id))
        updated = conn.execute(
            "SELECT id, title, done FROM tasks WHERE id = ?", (task_id,)
        ).fetchone()
    return row_to_task(updated), 200


@app.delete("/tasks/<int:task_id>")
def delete_task(task_id: int):
    with get_db() as conn:
        cur = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        if cur.rowcount == 0:
            return {"error": "Task not found"}, 404
    return {"deleted": task_id}, 200


print("Task API ready! Click Run, then test POST/GET/PUT/DELETE in the Web Preview tab.")
`,
      hints: [
        'Use `with get_db() as conn:` so SQLite automatically commits successful write transactions.',
        'In `create_task`, call `request.json() or {}`, check `title = str(payload.get("title", "")).strip()`, and use `cur.lastrowid` to fetch the inserted task.',
        'In `delete_task`, check `cur.rowcount == 0` to detect whether the ID existed and return 404 when nothing was deleted.',
      ],
      tests: [
        {
          name: 'POST /tasks creates a task (201) and rejects blank title (400)',
          testCode: `import json
bad = app.handle("POST", "/tasks", body='{"title": "   "}')
assert bad.status == 400
created = app.handle("POST", "/tasks", body='{"title": "Write tests"}')
assert created.status == 201
data = json.loads(created.body)
assert data["title"] == "Write tests" and data["done"] is False and isinstance(data["id"], int)`,
        },
        {
          name: 'GET /tasks lists stored tasks and PUT toggles completion',
          testCode: `import json
listed = json.loads(app.handle("GET", "/tasks").body)["tasks"]
assert len(listed) >= 1
tid = listed[-1]["id"]
toggled = app.handle("PUT", f"/tasks/{tid}/toggle")
assert toggled.status == 200
assert json.loads(toggled.body)["done"] is True
missing = app.handle("PUT", "/tasks/999999/toggle")
assert missing.status == 404`,
        },
        {
          name: 'DELETE /tasks/<id> deletes existing task and returns 404 on repeat',
          testCode: `import json
listed = json.loads(app.handle("GET", "/tasks").body)["tasks"]
tid = listed[-1]["id"]
deleted = app.handle("DELETE", f"/tasks/{tid}")
assert deleted.status == 200
assert json.loads(deleted.body)["deleted"] == tid
again = app.handle("DELETE", f"/tasks/{tid}")
assert again.status == 404`,
        },
      ],
    
      },
      {
        id: "web-rest-sqlite-2",
        title: "Store Notes in SQLite",
        summary:
          "Open an in-memory notes table, insert a trimmed body, and list rows back as dictionaries.",
        requirements: [
          "Write `connect_notes()` returning a SQLite connection to `\":memory:\"` with a `notes` table `(id INTEGER PRIMARY KEY, body TEXT NOT NULL)` and `row_factory = sqlite3.Row`.",
          "Write `add_note(conn, body)` that strips `body`, raises `ValueError` when it is empty, inserts it with a `?` placeholder, and returns the new id.",
          "Write `list_notes(conn)` returning `[{\"id\": ..., \"body\": ...}, ...]` ordered by id.",
        ],
        starterCode: `import sqlite3


def connect_notes():
    # Return an in-memory connection with a notes table
    pass


def add_note(conn, body):
    # Insert a stripped body and return the new id
    pass


def list_notes(conn):
    # Return notes as a list of dicts ordered by id
    pass


conn = connect_notes()
add_note(conn, "  hello  ")
print(list_notes(conn))
`,
        solutionCode: `import sqlite3


def connect_notes():
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute(
        "CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT NOT NULL)"
    )
    return conn


def add_note(conn, body):
    clean = body.strip()
    if not clean:
        raise ValueError("body is required")
    conn.execute("INSERT INTO notes (body) VALUES (?)", (clean,))
    conn.commit()
    return conn.execute("SELECT last_insert_rowid()").fetchone()[0]


def list_notes(conn):
    rows = conn.execute("SELECT id, body FROM notes ORDER BY id").fetchall()
    return [{"id": row["id"], "body": row["body"]} for row in rows]


conn = connect_notes()
add_note(conn, "  hello  ")
print(list_notes(conn))
`,
        hints: [
          "`sqlite3.connect(\":memory:\")` plus `conn.row_factory = sqlite3.Row` lets you read columns by name.",
          "Insert with a placeholder: `conn.execute(\"INSERT INTO notes (body) VALUES (?)\", (clean,))`.",
          "`last_insert_rowid()` is the id you just created. List rows with `ORDER BY id`.",
        ],
        tests: [
        {
          name: "add_note stores a stripped body and list_notes reads it back",
          testCode: `conn = connect_notes()
note_id = add_note(conn, "  hello  ")
assert note_id == 1
assert list_notes(conn) == [{"id": 1, "body": "hello"}]`,
        },
        {
          name: "add_note rejects a blank body",
          testCode: `conn = connect_notes()
raised = False
try:
    add_note(conn, "   ")
except ValueError:
    raised = True
assert raised, "Expected ValueError for a blank note"
assert list_notes(conn) == []`,
        }
        ],
      }
    ],
  },
  {
    id: 'web-html-templates-forms',
    number: 15,
    trackId: 'web',
    title: 'Dynamic HTML, Escaping & Forms',
    subtitle: 'Render safe server-generated HTML pages, prevent XSS, and process form submissions.',
    projectTitle: 'Server-Rendered Notes Board',
    estimatedMinutes: 25,
    tags: ['HTML', 'XSS escaping', 'forms', 'templates'],
    featuredTab: 'web',
    webRequests: [
      { label: 'GET / (Preview Page)', method: 'GET', path: '/' },
      {
        label: 'POST /notes (Add Note)',
        method: 'POST',
        path: '/notes',
        body: 'author=Maya&body=Always+escape+HTML+user+input!',
      },
      {
        label: 'POST /notes (XSS Test)',
        method: 'POST',
        path: '/notes',
        body: 'author=Tester&body=%3Cscript%3Ealert(1)%3C%2Fscript%3E',
      },
    ],
    sections: [
      {
        heading: 'Server-Side HTML Rendering & XSS Safety',
        paragraphs: [
          'In addition to JSON APIs, Python web apps frequently generate HTML directly on the server. Whenever you embed user-supplied strings inside HTML, you MUST escape special characters (<, >, &, ") using Python’s built-in html.escape().',
          'Without escaping, a malicious input like <script>alert(1)</script> becomes executable code in another user’s browser — a classic Cross-Site Scripting (XSS) vulnerability.',
        ],
        callout: {
          kind: 'pitfall',
          title: 'Always Escape Dynamic Content with html.escape()',
          body: 'Wrap every user-provided field with html.escape(value, quote=True) before inserting it into an HTML string. Template engines like Jinja2 do this automatically; when building HTML directly, do it explicitly.',
        },
        example: {
          title: 'Safe HTML Escaping in Action',
          description: 'See how html.escape neutralizes raw HTML tags.',
          code: `import html

untrusted = '<script>alert("xss")</script>'
safe = html.escape(untrusted, quote=True)
print("Raw: ", untrusted)
print("Safe:", safe)`,
        },
      },
      {
        heading: 'Processing URL-Encoded Forms',
        paragraphs: [
          'Standard HTML <form method="POST"> submissions send URL-encoded key=value pairs (like author=Maya&body=Hello+World). In miniweb, request.form() parses that body into a clean dictionary. Switch to the Web Preview tab after clicking Run to see your live rendered HTML page!',
        ],
        example: {
          title: 'Read a Form Body and Escape It',
          description: 'request.form() turns author=Maya&body=Hello into a dictionary. html.escape makes the text safe to place in HTML.',
          code: `import html
from miniweb import MiniApp

app = MiniApp("board")

@app.post("/notes")
def add_note(request):
    data = request.form()
    author = html.escape(str(data.get("author", "")).strip(), quote=True)
    body = html.escape(str(data.get("body", "")).strip(), quote=True)
    if not author or not body:
        return "<p>Both author and body are required.</p>", 400
    return f"<p><strong>{author}</strong>: {body}</p>", 201

resp = app.handle("POST", "/notes", body="author=Maya&body=Hello")
print(resp.status, resp.body)`,
        },
      },
    ],
    challenges: [
      {
        id: 'web-html-templates-forms-1',

      title: 'Build a Safe Server-Rendered Notes Board',
      summary:
        'Render a styled HTML notes board and accept URL-encoded form submissions while safely escaping all user text against XSS.',
      requirements: [
        'Keep a list `notes = [{"author": "System", "body": "Welcome to the Notes Board!"}]`.',
        'Implement `@app.get("/")` returning an `html_response(...)` containing every note’s author and body escaped with `html.escape(..., quote=True)` inside an HTML document.',
        'Implement `@app.post("/notes")` reading `request.form()` for `"author"` and `"body"`. Strip whitespace; if either is empty, return `html_response("<p>Both author and body are required.</p>", status=400)`. Otherwise append `{"author": author, "body": body}` to `notes` and return the updated HTML page with status `201`.',
      ],
      starterCode: `import html
from miniweb import MiniApp, html_response

app = MiniApp("notes-board")

notes: list[dict[str, str]] = [
    {"author": "System", "body": "Welcome to the Notes Board!"},
]


def render_page() -> str:
    # Build an HTML string listing all notes safely using html.escape()
    pass


@app.get("/")
def home():
    return html_response(render_page(), status=200)


@app.post("/notes")
def add_note(request):
    # Parse request.form(), validate author & body, append to notes, return 201 HTML
    pass


print("Notes Board ready! Click Run, then open the Web Preview tab and send GET /")
`,
      solutionCode: `import html
from miniweb import MiniApp, html_response

app = MiniApp("notes-board")

notes: list[dict[str, str]] = [
    {"author": "System", "body": "Welcome to the Notes Board!"},
]


def render_page() -> str:
    cards = []
    for note in notes:
        safe_author = html.escape(note["author"], quote=True)
        safe_body = html.escape(note["body"], quote=True)
        cards.append(
            f"<article style='border:1px solid #cbd5e1;border-radius:10px;padding:12px;margin:10px 0;background:#fff;'>"
            f"<strong style='color:#1d4ed8;'>{safe_author}</strong>"
            f"<p style='margin:6px 0 0;color:#334155;'>{safe_body}</p>"
            f"</article>"
        )
    return (
        "<!doctype html><html><body style='font-family:system-ui,sans-serif;padding:18px;background:#f8fafc;'>"
        "<h2 style='margin:0 0 12px;color:#0f172a;'>Notes Board</h2>"
        f"<p style='color:#64748b;font-size:14px;'>Total notes: {len(notes)}</p>"
        f"{''.join(cards)}"
        "</body></html>"
    )


@app.get("/")
def home():
    return html_response(render_page(), status=200)


@app.post("/notes")
def add_note(request):
    form = request.form()
    author = str(form.get("author", "")).strip()
    body = str(form.get("body", "")).strip()
    if not author or not body:
        return html_response("<p>Both author and body are required.</p>", status=400)
    notes.append({"author": author, "body": body})
    return html_response(render_page(), status=201)


print("Notes Board ready! Click Run, then open the Web Preview tab and send GET /")
`,
      hints: [
        'Escape both `note["author"]` and `note["body"]` with `html.escape(value, quote=True)` inside `render_page()`.',
        'In `add_note(request)`, read `form = request.form()` and strip both `form.get("author", "")` and `form.get("body", "")`.',
        'Return `html_response(render_page(), status=201)` after appending the valid note, or status `400` if either field is blank.',
      ],
      tests: [
        {
          name: 'GET / returns 200 HTML containing initial note',
          testCode: `resp = app.handle("GET", "/")
assert resp.status == 200
assert "text/html" in resp.content_type
assert "Welcome to the Notes Board!" in resp.body`,
        },
        {
          name: 'POST /notes appends note and rejects blank fields with 400',
          testCode: `bad = app.handle("POST", "/notes", body="author=&body=Hello")
assert bad.status == 400
ok = app.handle("POST", "/notes", body="author=Liam&body=Great+demo")
assert ok.status == 201
assert "Liam" in ok.body and "Great demo" in ok.body`,
        },
        {
          name: 'Script tags are safely HTML-escaped (XSS protection)',
          testCode: `resp = app.handle("POST", "/notes", body="author=Sec&body=%3Cscript%3Ealert(1)%3C%2Fscript%3E")
assert resp.status == 201
assert "<script>" not in resp.body, "Raw <script> tag found! Escape user content with html.escape()"
assert "&lt;script&gt;" in resp.body`,
        },
      ],
    
      },
      {
        id: "web-html-templates-forms-2",
        title: "Escape a Comment",
        summary:
          "Build one HTML paragraph from an author and a body, with both values escaped.",
        requirements: [
          "Write `render_comment(author, body)` using `html.escape(..., quote=True)` on the stripped author and body.",
          "If either value is empty after stripping, return `\"<p>Both author and body are required.</p>\"`.",
          "Otherwise return `\"<p><strong>AUTHOR</strong>: BODY</p>\"` with the escaped text.",
        ],
        starterCode: `import html


def render_comment(author, body):
    # Escape author and body, then return one HTML paragraph
    pass


print(render_comment("Maya", "Hello"))
`,
        solutionCode: `import html


def render_comment(author, body):
    safe_author = html.escape(author.strip(), quote=True)
    safe_body = html.escape(body.strip(), quote=True)
    if not safe_author or not safe_body:
        return "<p>Both author and body are required.</p>"
    return f"<p><strong>{safe_author}</strong>: {safe_body}</p>"


print(render_comment("Maya", "Hello"))
`,
        hints: [
          "`html.escape(text, quote=True)` turns `<` into `&lt;` and `&` into `&amp;`.",
          "Strip both strings before escaping so a name of only spaces counts as empty.",
          "Put the escaped pieces in the paragraph: `f\"<p><strong>{safe_author}</strong>: {safe_body}</p>\"`.",
        ],
        tests: [
        {
          name: "render_comment builds the paragraph for plain text",
          testCode: `page = render_comment(" Maya ", "Hello")
assert page == "<p><strong>Maya</strong>: Hello</p>"`,
        },
        {
          name: "render_comment escapes markup and rejects blanks",
          testCode: `page = render_comment("<script>", "a&b")
assert "<script>" not in page
assert "&lt;script&gt;" in page
assert "a&amp;b" in page
assert render_comment("  ", "Hello") == "<p>Both author and body are required.</p>"`,
        }
        ],
      }
    ],
  },
];
