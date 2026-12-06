import type { Lesson } from '../../types/curriculum';

export const DATA_LESSONS: Lesson[] = [
  {
    id: 'numpy-vectorized-computing',
    number: 16,
    trackId: 'data',
    title: 'Numerical Computing with NumPy',
    subtitle: 'Replace slow Python loops with vectorized arrays, boolean masks, and fast simulations.',
    projectTitle: 'Vectorized Signal & Monte Carlo Estimator',
    estimatedMinutes: 25,
    tags: ['numpy', 'ndarray', 'vectorization', 'broadcasting'],
    packages: ['numpy'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'Why NumPy Arrays Are Fast',
        paragraphs: [
          'Standard Python lists store pointers to separate Python objects in memory. NumPy arrays (ndarray) pack numbers tightly in contiguous memory, letting C/WebAssembly routines perform arithmetic across thousands of numbers in a single vectorized operation.',
          'First run of a NumPy script automatically loads the numpy package into your browser — subsequent runs execute in milliseconds.',
        ],
        bullets: [
          'Element-wise math: prices * 1.08 applies to the entire array without a loop',
          'Boolean masking: temps[temps > 30] filters values in one expression',
          'Built-in aggregations: arr.mean(), arr.std(), np.percentile(arr, 95)',
        ],
        example: {
          title: 'Vectorized Statistics & Masking',
          description: 'Analyze sensor temperatures with zero Python for-loops.',
          code: `import numpy as np

temps_c = np.array([18.4, 21.0, 24.5, 31.2, 29.8, 19.5, 33.1])
temps_f = temps_c * 9 / 5 + 32
hot_days = temps_c[temps_c >= 28.0]

print("Mean (C):", round(float(temps_c.mean()), 2))
print("Temps (F):", np.round(temps_f, 1))
print("Hot days (>=28C):", hot_days)`,
        },
      },
      {
        heading: 'Reproducible Simulations with np.random.default_rng',
        paragraphs: [
          'Modern NumPy uses rng = np.random.default_rng(seed) to generate reproducible random samples. By sampling thousands of random (x, y) points in the unit square [0, 1) x [0, 1), the fraction landing inside the quarter-circle (x**2 + y**2 <= 1) estimates pi / 4!',
        ],
      },
    ],
    challenge: {
      title: 'Vectorized Normalization & Monte Carlo Pi Estimator',
      summary:
        'Use NumPy vectorized operations to z-score normalize measurements and estimate Pi via a seeded Monte Carlo simulation.',
      requirements: [
        'Write `z_normalize(values)` converting input to a float NumPy array and returning `(arr - arr.mean()) / arr.std()` rounded to 4 decimals (return zeros of the same shape if `arr.std() == 0`).',
        'Write `estimate_pi(samples=50_000, seed=42)` using `rng = np.random.default_rng(seed)` to generate `x` and `y` in `[0, 1)`, compute the vectorized boolean mask `x**2 + y**2 <= 1.0`, and return `float(4.0 * inside.mean())`.',
      ],
      starterCode: `import numpy as np


def z_normalize(values) -> np.ndarray:
    # Convert values to float ndarray and return z-scores rounded to 4 decimals
    pass


def estimate_pi(samples: int = 50_000, seed: int = 42) -> float:
    # Sample x, y uniformly in [0, 1) with default_rng(seed) and return 4 * fraction inside unit circle
    pass


scores = [70, 80, 90, 100]
print("Z-scores:", z_normalize(scores))
print("Pi estimate (50k samples):", round(estimate_pi(50_000, seed=42), 5))
`,
      solutionCode: `import numpy as np


def z_normalize(values) -> np.ndarray:
    arr = np.asarray(values, dtype=float)
    std = arr.std()
    if std == 0:
        return np.zeros_like(arr)
    return np.round((arr - arr.mean()) / std, 4)


def estimate_pi(samples: int = 50_000, seed: int = 42) -> float:
    rng = np.random.default_rng(seed)
    x = rng.random(samples)
    y = rng.random(samples)
    inside = (x ** 2 + y ** 2) <= 1.0
    return float(4.0 * inside.mean())


scores = [70, 80, 90, 100]
print("Z-scores:", z_normalize(scores))
print("Pi estimate (50k samples):", round(estimate_pi(50_000, seed=42), 5))
`,
      hints: [
        'Convert input via `arr = np.asarray(values, dtype=float)` and guard `if arr.std() == 0: return np.zeros_like(arr)`.',
        'Use `np.round((arr - arr.mean()) / std, 4)` for clean floating-point comparison.',
        'In `estimate_pi`, draw `x = rng.random(samples)` and `y = rng.random(samples)`, then compute `float(4.0 * ((x**2 + y**2) <= 1.0).mean())`.',
      ],
      tests: [
        {
          name: 'z_normalize standardizes mean to 0 and std to 1',
          testCode: `import numpy as np
z = z_normalize([10, 20, 30, 40])
assert isinstance(z, np.ndarray)
assert abs(float(z.mean())) < 1e-4
assert abs(float(z.std()) - 1.0) < 1e-3`,
        },
        {
          name: 'z_normalize handles constant arrays without division by zero',
          testCode: `import numpy as np
z = z_normalize([5, 5, 5])
assert np.allclose(z, [0.0, 0.0, 0.0])`,
        },
        {
          name: 'estimate_pi converges near 3.14159 and is reproducible by seed',
          testCode: `p1 = estimate_pi(60_000, seed=7)
p2 = estimate_pi(60_000, seed=7)
assert p1 == p2, "Same seed must produce identical result"
assert 3.10 < p1 < 3.18, f"Expected close to pi, got {p1}"`,
        },
      ],
    },
  },
  {
    id: 'pandas-data-analysis',
    number: 17,
    trackId: 'data',
    title: 'Tabular Data Analysis with Pandas',
    subtitle: 'Load CSV datasets into DataFrames, clean columns, filter rows, and group aggregations.',
    projectTitle: 'Regional Sales Dataset Explorer',
    estimatedMinutes: 30,
    tags: ['pandas', 'DataFrame', 'groupby', 'CSV'],
    packages: ['pandas'],
    featuredTab: 'plots',
    files: {
      'sales.csv': `month,region,category,units,unit_price
2026-01,North,Hardware,42,120.0
2026-01,South,Software,65,49.0
2026-01,West,Hardware,38,120.0
2026-02,North,Software,78,49.0
2026-02,South,Hardware,51,120.0
2026-02,West,Software,90,49.0
2026-03,North,Hardware,55,120.0
2026-03,South,Software,82,49.0
2026-03,West,Hardware,49,120.0
2026-03,North,Services,24,180.0
2026-03,South,Services,19,180.0
2026-03,West,Services,31,180.0
`,
    },
    sections: [
      {
        heading: 'Working with DataFrames',
        paragraphs: [
          'Pandas turns messy CSV files into labeled tables called DataFrames. You can add derived columns with vectorized math, filter rows with boolean masks, and aggregate metrics by group using groupby().',
          'In PyCraft, calling display(df, "Title") — or assigning a DataFrame to a variable — renders a clean formatted table in the Plots & Tables tab!',
        ],
        example: {
          title: 'Loading & Exploring sales.csv',
          description: 'Run this snippet and inspect the interactive table in the Plots & Tables tab.',
          code: `import pandas as pd

df = pd.read_csv("sales.csv")
df["revenue"] = df["units"] * df["unit_price"]
display(df.head(8), "Sales Sample")
print("Total revenue: $", round(float(df["revenue"].sum()), 2))`,
        },
      },
      {
        heading: 'Grouping & Summarizing',
        paragraphs: [
          'The split-apply-combine pattern — df.groupby("region", as_index=False).agg(...) — computes per-region totals, averages, and counts in a few readable lines.',
        ],
      },
    ],
    challenge: {
      title: 'Build a Regional Sales Explorer',
      summary:
        'Load sales.csv into a Pandas DataFrame, compute row-level revenue, and summarize performance by region and top category.',
      requirements: [
        'Write `load_sales(filename="sales.csv")` returning a DataFrame with an added `"revenue"` column equal to `units * unit_price`.',
        'Write `revenue_by_region(df)` returning a DataFrame with columns `["region", "total_units", "total_revenue"]`, sorted by `total_revenue` descending (index reset).',
        'Write `top_category(df)` returning the string name of the category with the highest total revenue.',
      ],
      starterCode: `import pandas as pd


def load_sales(filename: str = "sales.csv") -> pd.DataFrame:
    # Read CSV and add a "revenue" column = units * unit_price
    pass


def revenue_by_region(df: pd.DataFrame) -> pd.DataFrame:
    # Group by region -> columns ["region", "total_units", "total_revenue"], sorted desc
    pass


def top_category(df: pd.DataFrame) -> str:
    # Return the category name with the highest total revenue
    pass


sales_df = load_sales("sales.csv")
region_summary = revenue_by_region(sales_df)
display(region_summary, "Revenue by Region")
print("Top category:", top_category(sales_df))
`,
      solutionCode: `import pandas as pd


def load_sales(filename: str = "sales.csv") -> pd.DataFrame:
    df = pd.read_csv(filename)
    df["revenue"] = df["units"] * df["unit_price"]
    return df


def revenue_by_region(df: pd.DataFrame) -> pd.DataFrame:
    grouped = (
        df.groupby("region", as_index=False)
        .agg(total_units=("units", "sum"), total_revenue=("revenue", "sum"))
        .sort_values("total_revenue", ascending=False)
        .reset_index(drop=True)
    )
    return grouped


def top_category(df: pd.DataFrame) -> str:
    by_cat = df.groupby("category")["revenue"].sum()
    return str(by_cat.idxmax())


sales_df = load_sales("sales.csv")
region_summary = revenue_by_region(sales_df)
display(region_summary, "Revenue by Region")
print("Top category:", top_category(sales_df))
`,
      hints: [
        'In `load_sales`, read with `pd.read_csv(filename)` and assign `df["revenue"] = df["units"] * df["unit_price"]`.',
        'Use `df.groupby("region", as_index=False).agg(total_units=("units", "sum"), total_revenue=("revenue", "sum"))`.',
        'Sort with `.sort_values("total_revenue", ascending=False).reset_index(drop=True)`, and use `df.groupby("category")["revenue"].sum().idxmax()` for `top_category`.',
      ],
      tests: [
        {
          name: 'load_sales computes revenue column accurately',
          testCode: `df = load_sales("sales.csv")
assert "revenue" in df.columns
assert len(df) == 12
assert float(df.loc[0, "revenue"]) == 5040.0`,
        },
        {
          name: 'revenue_by_region returns sorted summary with required columns',
          testCode: `df = load_sales("sales.csv")
summary = revenue_by_region(df)
assert list(summary.columns) == ["region", "total_units", "total_revenue"]
assert len(summary) == 3
revs = list(summary["total_revenue"])
assert revs == sorted(revs, reverse=True), "Regions must be sorted by total_revenue descending"
assert summary.loc[0, "region"] == "West" or summary.loc[0, "total_revenue"] >= summary.loc[1, "total_revenue"]`,
        },
        {
          name: 'top_category identifies Hardware as highest-revenue category',
          testCode: `df = load_sales("sales.csv")
assert top_category(df) == "Hardware", f"Got {top_category(df)!r}"`,
        },
      ],
    },
  },
  {
    id: 'matplotlib-visualization',
    number: 18,
    trackId: 'data',
    title: 'Data Visualization with Matplotlib',
    subtitle: 'Turn raw numbers into publication-ready line charts, bar plots, and multi-panel figures.',
    projectTitle: 'Multi-Chart Trend & Comparison Dashboard',
    estimatedMinutes: 25,
    tags: ['matplotlib', 'charts', 'subplots', 'visualization'],
    packages: ['numpy', 'matplotlib'],
    featuredTab: 'plots',
    sections: [
      {
        heading: 'From Numbers to Visual Insight',
        paragraphs: [
          'Matplotlib’s object-oriented API — fig, ax = plt.subplots(...) — gives you precise control over titles, axis labels, legends, gridlines, and multi-panel layouts.',
          'Whenever you call plt.show() in PyCraft, your figures are rendered directly into the Plots & Tables tab at crisp resolution.',
        ],
        bullets: [
          'Always label axes (ax.set_xlabel / ax.set_ylabel) and add a descriptive title',
          'Use subplots(1, 2, figsize=(10, 4)) to compare two views side-by-side',
          'Add subtle grids (ax.grid(True, alpha=0.3)) so readers can estimate values accurately',
        ],
        example: {
          title: 'Clean Styled Line Chart',
          description: 'Run to render a styled trend chart in the Plots & Tables tab.',
          code: `import matplotlib.pyplot as plt
import numpy as np

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
solar_kwh = [310, 390, 520, 640, 760, 820]
usage_kwh = [540, 490, 460, 430, 480, 560]

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(months, solar_kwh, marker="o", linewidth=2.5, label="Solar Generated", color="#10b981")
ax.plot(months, usage_kwh, marker="s", linewidth=2.5, label="Home Usage", color="#2563eb")
ax.fill_between(months, solar_kwh, usage_kwh, alpha=0.12, color="#10b981")
ax.set_title("Monthly Solar Generation vs. Usage")
ax.set_ylabel("Energy (kWh)")
ax.grid(True, alpha=0.3)
ax.legend()
plt.tight_layout()
plt.show()`,
        },
      },
    ],
    challenge: {
      title: 'Build a Two-Panel Comparison Dashboard',
      summary:
        'Create a function that returns a Matplotlib Figure with two side-by-side subplots: a line trend chart and a category bar chart.',
      requirements: [
        'Write `build_dashboard(months, revenue, categories, shares)` returning a Matplotlib `Figure` (`fig`) containing 2 axes (`len(fig.axes) == 2`).',
        'Left axis (`axes[0]`): line plot of `months` vs `revenue` with a non-empty title and y-axis label.',
        'Right axis (`axes[1]`): bar chart of `categories` vs `shares` with a non-empty title and y-axis label.',
        'Call `plt.show()` in the main script section so your chart renders in the Plots & Tables tab.',
      ],
      starterCode: `import matplotlib.pyplot as plt


def build_dashboard(
    months: list[str],
    revenue: list[float],
    categories: list[str],
    shares: list[float],
):
    # Create fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
    # Plot line trend on ax1 and bar chart on ax2, add titles/labels, and return fig
    pass


months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
revenue = [12.4, 14.1, 15.8, 17.2, 19.5, 22.0]
categories = ["Hardware", "Software", "Services"]
shares = [48, 34, 18]

fig = build_dashboard(months, revenue, categories, shares)
if fig is not None:
    plt.show()
`,
      solutionCode: `import matplotlib.pyplot as plt


def build_dashboard(
    months: list[str],
    revenue: list[float],
    categories: list[str],
    shares: list[float],
):
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))

    ax1.plot(months, revenue, marker="o", linewidth=2.4, color="#2563eb")
    ax1.set_title("Monthly Revenue Trend")
    ax1.set_xlabel("Month")
    ax1.set_ylabel("Revenue ($k)")
    ax1.grid(True, alpha=0.3)

    colors = ["#2563eb", "#7c3aed", "#10b981"]
    ax2.bar(categories, shares, color=colors[: len(categories)])
    ax2.set_title("Revenue Share by Category")
    ax2.set_ylabel("Share (%)")
    ax2.grid(True, axis="y", alpha=0.3)

    fig.tight_layout()
    return fig


months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
revenue = [12.4, 14.1, 15.8, 17.2, 19.5, 22.0]
categories = ["Hardware", "Software", "Services"]
shares = [48, 34, 18]

fig = build_dashboard(months, revenue, categories, shares)
if fig is not None:
    plt.show()
`,
      hints: [
        'Start with `fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))`.',
        'Call `ax1.plot(months, revenue, marker="o")` and `ax2.bar(categories, shares)` to populate the two panels.',
        'Set titles (`ax1.set_title(...)`, `ax2.set_title(...)`) and y-labels (`ax1.set_ylabel(...)`, `ax2.set_ylabel(...)`), call `fig.tight_layout()`, and `return fig`.',
      ],
      tests: [
        {
          name: 'build_dashboard returns a Matplotlib Figure with 2 subplots',
          testCode: `from matplotlib.figure import Figure
import matplotlib.pyplot as plt
f = build_dashboard(["Q1", "Q2", "Q3"], [10, 15, 22], ["A", "B"], [60, 40])
assert isinstance(f, Figure), "Expected a matplotlib Figure"
assert len(f.axes) == 2, f"Expected 2 subplots, got {len(f.axes)}"
plt.close(f)`,
        },
        {
          name: 'Left subplot has line data and right subplot has bar patches with titles & labels',
          testCode: `import matplotlib.pyplot as plt
f = build_dashboard(["Q1", "Q2", "Q3"], [10, 15, 22], ["A", "B"], [60, 40])
ax1, ax2 = f.axes
assert len(ax1.lines) >= 1, "Left subplot should contain a line plot"
assert len(ax2.patches) >= 2, "Right subplot should contain bars"
assert ax1.get_title().strip() != "" and ax1.get_ylabel().strip() != ""
assert ax2.get_title().strip() != "" and ax2.get_ylabel().strip() != ""
plt.close(f)`,
        },
      ],
    },
  },
];
