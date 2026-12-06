import type { PlaygroundTemplate } from '../../types/curriculum';

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'tpl-visualizer-aliasing',
    title: 'Step Visualizer: Lists & Recursion',
    description: 'Watch call stack frames and list object IDs evolve line-by-line.',
    category: 'Algorithms',
    featuredTab: 'visualizer',
    code: `# Click "Step Trace" to inspect every frame and variable change!
def merge_sort(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged

unsorted = [38, 12, 27, 5, 19]
result = merge_sort(unsorted)
print("Sorted:", result)
`,
  },
  {
    id: 'tpl-web-sqlite',
    title: 'Mini Web App + SQLite API',
    description: 'Run an in-browser JSON & HTML app backed by sqlite3 and test live routes.',
    category: 'Web App',
    featuredTab: 'web',
    webRequests: [
      { label: 'GET /', method: 'GET', path: '/' },
      { label: 'GET /api/bookmarks', method: 'GET', path: '/api/bookmarks' },
      {
        label: 'POST /api/bookmarks',
        method: 'POST',
        path: '/api/bookmarks',
        body: '{"title": "Python Docs", "url": "https://docs.python.org/3/"}',
      },
    ],
    code: `import html
import sqlite3
from miniweb import MiniApp, html_response

app = MiniApp("bookmarks")
conn = sqlite3.connect("bookmarks.db")
conn.row_factory = sqlite3.Row
conn.execute(
    "CREATE TABLE IF NOT EXISTS bookmarks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, url TEXT)"
)
if conn.execute("SELECT COUNT(*) FROM bookmarks").fetchone()[0] == 0:
    conn.execute(
        "INSERT INTO bookmarks (title, url) VALUES (?, ?)",
        ("Real Python Guides", "https://realpython.com"),
    )
    conn.commit()

@app.get("/")
def index():
    rows = conn.execute("SELECT id, title, url FROM bookmarks ORDER BY id DESC").fetchall()
    items = "".join(
        f"<li style='margin:8px 0;'><strong>{html.escape(r['title'])}</strong> — "
        f"<span style='color:#2563eb;'>{html.escape(r['url'])}</span></li>"
        for r in rows
    )
    return html_response(
        f"<html><body style='font-family:system-ui;padding:18px;'>"
        f"<h2>Saved Bookmarks ({len(rows)})</h2><ul>{items}</ul></body></html>"
    )

@app.get("/api/bookmarks")
def list_bookmarks():
    rows = conn.execute("SELECT id, title, url FROM bookmarks ORDER BY id").fetchall()
    return {"bookmarks": [dict(r) for r in rows]}

@app.post("/api/bookmarks")
def add_bookmark(request):
    data = request.json() or {}
    title = str(data.get("title", "")).strip()
    url = str(data.get("url", "")).strip()
    if not title or not url:
        return {"error": "Both title and url are required"}, 400
    cur = conn.execute("INSERT INTO bookmarks (title, url) VALUES (?, ?)", (title, url))
    conn.commit()
    return {"id": cur.lastrowid, "title": title, "url": url}, 201

print("Bookmarks app ready! Switch to the Web Preview tab to try routes.")
`,
  },
  {
    id: 'tpl-data-matplotlib',
    title: 'NumPy + Matplotlib Chart',
    description: 'Simulate damped wave physics and plot two side-by-side charts.',
    category: 'Data & Plots',
    featuredTab: 'plots',
    code: `import numpy as np
import matplotlib.pyplot as plt

t = np.linspace(0, 6 * np.pi, 400)
damped = np.exp(-0.18 * t) * np.sin(2.0 * t)
envelope = np.exp(-0.18 * t)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))

ax1.plot(t, damped, color="#2563eb", linewidth=2, label="Oscillation")
ax1.plot(t, envelope, "--", color="#f59e0b", alpha=0.8, label="Envelope")
ax1.plot(t, -envelope, "--", color="#f59e0b", alpha=0.8)
ax1.set_title("Damped Harmonic Oscillator")
ax1.set_xlabel("Time (s)")
ax1.set_ylabel("Amplitude")
ax1.grid(True, alpha=0.3)
ax1.legend()

rng = np.random.default_rng(42)
samples = rng.normal(loc=100, scale=15, size=2000)
ax2.hist(samples, bins=30, color="#10b981", alpha=0.8, edgecolor="white")
ax2.set_title("Normal Distribution (n=2,000)")
ax2.set_xlabel("Value")
ax2.set_ylabel("Frequency")
ax2.grid(True, axis="y", alpha=0.3)

fig.tight_layout()
plt.show()
print(f"Sample mean: {samples.mean():.2f}, std: {samples.std():.2f}")
`,
  },
  {
    id: 'tpl-pandas-table',
    title: 'Pandas DataFrame Explorer',
    description: 'Analyze tabular data and render rich HTML tables directly in the browser.',
    category: 'Data & Plots',
    featuredTab: 'plots',
    code: `import pandas as pd

data = [
    {"city": "Seattle", "temp_c": 14.2, "rain_mm": 98, "sun_hrs": 145},
    {"city": "Austin", "temp_c": 26.8, "rain_mm": 42, "sun_hrs": 265},
    {"city": "Denver", "temp_c": 16.5, "rain_mm": 35, "sun_hrs": 250},
    {"city": "Boston", "temp_c": 13.4, "rain_mm": 86, "sun_hrs": 195},
    {"city": "San Diego", "temp_c": 21.1, "rain_mm": 12, "sun_hrs": 280},
]

df = pd.DataFrame(data)
df["temp_f"] = (df["temp_c"] * 9 / 5 + 32).round(1)
df["sun_per_rain"] = (df["sun_hrs"] / df["rain_mm"]).round(2)

display(df.sort_values("sun_hrs", ascending=False), "City Climate Comparison")
print("Average temperature (F):", round(float(df["temp_f"].mean()), 1))
`,
  },
  {
    id: 'tpl-interactive-stdin',
    title: 'Interactive Input & Calculator',
    description: 'Practice input() with pre-filled lines in the Console stdin panel.',
    category: 'Core',
    featuredTab: 'console',
    stdin: 'Alex\n180\n72',
    code: `name = input("Your name: ")
height_cm = float(input("Height (cm): "))
weight_kg = float(input("Weight (kg): "))

height_m = height_cm / 100
bmi = weight_kg / (height_m ** 2)

print(f"\\nSummary for {name}:")
print(f"  Height: {height_m:.2f} m")
print(f"  Weight: {weight_kg:.1f} kg")
print(f"  BMI:    {bmi:.1f}")
`,
  },
];
