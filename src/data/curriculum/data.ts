import type { Lesson } from '../../types/curriculum';
import {
  CITY_CLIMATE_MONTHLY_CSV,
  ENERGY_MIX_CSV,
  GLOBAL_CLIMATE_CSV,
  POPULATION_HISTORY_CSV,
  SALES_CSV,
  WORLD_DEMOGRAPHICS_CSV,
} from './realDatasets';

export const DATA_LESSONS: Lesson[] = [
  {
    id: 'numpy-vectorized-computing',
    number: 16,
    trackId: 'data',
    title: 'Numerical Computing with NumPy',
    subtitle:
      'Replace slow Python loops with vectorized arrays, boolean masks, broadcasting, matrix models, and stochastic simulations on real global datasets.',
    projectTitle: 'Vectorized Signal & Monte Carlo Estimator',
    estimatedMinutes: 45,
    tags: ['numpy', 'ndarray', 'vectorization', 'broadcasting', 'linear-algebra', 'simulation'],
    packages: ['numpy'],
    featuredTab: 'console',
    files: {
      'world_demographics.csv': WORLD_DEMOGRAPHICS_CSV,
      'population_history.csv': POPULATION_HISTORY_CSV,
      'global_climate.csv': GLOBAL_CLIMATE_CSV,
    },
    sections: [
      {
        heading: 'Why NumPy Arrays Are Fast: Vectorized Rates & Growth',
        paragraphs: [
          'Standard Python lists store pointers to separate Python objects in memory. NumPy arrays (`ndarray`) pack numbers tightly in contiguous memory, letting compiled routines perform arithmetic across thousands of values in a single vectorized expression.',
          'First run of a NumPy script automatically loads `numpy` into your browser — subsequent runs execute in milliseconds. All 11 examples below use real demographic, climate, and economic data preloaded into `/workspace`.',
        ],
        bullets: [
          'Element-wise arithmetic: `birth_rate - death_rate` operates across every country at once',
          'Finite differences: `np.diff(pop)` computes decade-over-decade changes without indexing loops',
          'Built-in statistics: `arr.mean()`, `arr.std()`, `np.median()`, `np.percentile()`, `np.average(..., weights=...)`',
        ],
        examples: [
          {
            title: 'World Population Growth & Doubling Time (1950–2025)',
            description:
              'Compute decade growth percentages and Rule-of-70 doubling times from real UN world population milestones.',
            code: `import csv
import numpy as np

with open("population_history.csv", newline="") as f:
    rows = list(csv.DictReader(f))

years = np.array([int(r["year"]) for r in rows])
world_pop_b = np.array([float(r["world_pop_b"]) for r in rows])

# Vectorized period changes and annualized compound growth rate (CAGR)
dt = np.diff(years)
added_b = np.diff(world_pop_b)
annual_rate_pct = ((world_pop_b[1:] / world_pop_b[:-1]) ** (1.0 / dt) - 1.0) * 100
doubling_years = 70.0 / annual_rate_pct

print("Period       | Added (B) | Annual Growth | Doubling Time")
print("-" * 56)
for y0, y1, add, rate, dbl in zip(years[:-1], years[1:], added_b, annual_rate_pct, doubling_years):
    print(f"{y0} -> {y1} |  +{add:5.2f}B  |     {rate:5.2f}%    |  ~{dbl:4.1f} yrs")`,
          },
          {
            title: 'Natural Population Increase: Birth Rate vs. Death Rate',
            description:
              'Calculate net natural change per 1,000 people and estimated annual net births (in millions) across 22 countries.',
            code: `import csv
import numpy as np

with open("world_demographics.csv", newline="") as f:
    rows = list(csv.DictReader(f))

countries = np.array([r["country"] for r in rows])
pop_m = np.array([float(r["population_m"]) for r in rows])
birth_rate = np.array([float(r["birth_rate"]) for r in rows])
death_rate = np.array([float(r["death_rate"]) for r in rows])

# Natural increase per 1,000 residents and absolute annual net change (millions)
net_rate = birth_rate - death_rate
annual_net_m = pop_m * (net_rate / 1000.0)

order = np.argsort(annual_net_m)[::-1]
print("Top 6 by Annual Natural Increase:")
for idx in order[:6]:
    print(f"  {countries[idx]:14s} net rate {net_rate[idx]:+5.1f}/1k -> {annual_net_m[idx]:+6.2f}M / yr")

print("\\nCountries in Natural Population Decline (deaths > births):")
declining = np.where(net_rate < 0)[0]
for idx in declining[np.argsort(net_rate[declining])]:
    print(f"  {countries[idx]:14s} net rate {net_rate[idx]:+5.1f}/1k -> {annual_net_m[idx]:+6.2f}M / yr")`,
          },
        ],
      },
      {
        heading: 'Boolean Masking, Percentiles & Weighted Statistics',
        paragraphs: [
          'Boolean masks (`arr > threshold`) let you segment real datasets cleanly without `if` statements inside loops. Combine multiple conditions with `&` (and), `|` (or), and `~` (not) — always wrap each comparison in parentheses.',
          'When summarizing country-level data, watch out for two common traps: **skewed distributions** (where a few wealthy nations pull the mean far above the median) and **unweighted averages** (treating a 5-million-person country equally to a 1.4-billion-person country).',
        ],
        callout: {
          kind: 'pitfall',
          title: 'Simple Mean vs. Population-Weighted Mean',
          body: 'Averaging `life_expectancy` across 22 countries gives Norway (5.6M) the same vote as India (1,442M). Always pass `weights=pop_m` to `np.average()` when you want the average person’s experience.',
        },
        examples: [
          {
            title: 'Boolean Masks: Demographic Regimes by Fertility & Median Age',
            description:
              'Classify 22 countries into rapidly growing, below-replacement, and super-aged groups using compound masks.',
            code: `import csv
import numpy as np

with open("world_demographics.csv", newline="") as f:
    rows = list(csv.DictReader(f))

countries = np.array([r["country"] for r in rows])
fertility = np.array([float(r["fertility_rate"]) for r in rows])
median_age = np.array([float(r["median_age"]) for r in rows])

high_growth = fertility >= 3.0
below_replacement = fertility < 2.1
super_aged = (median_age >= 42.0) & (fertility < 1.5)

print(f"High growth (TFR >= 3.0):       {list(countries[high_growth])}")
print(f"Below replacement (TFR < 2.1):  {below_replacement.sum()} of {len(countries)} countries")
print(f"Super-aged (age>=42 & TFR<1.5): {list(countries[super_aged])}")
print(f"Mean median age (high growth):  {median_age[high_growth].mean():.1f} yrs")
print(f"Mean median age (below repl.):  {median_age[below_replacement].mean():.1f} yrs")`,
          },
          {
            title: 'Percentiles, IQR & Skew in GDP per Capita',
            description:
              'Compare mean vs. median and compute interquartile range (IQR) and outlier thresholds on skewed income data.',
            code: `import csv
import numpy as np

with open("world_demographics.csv", newline="") as f:
    rows = list(csv.DictReader(f))

countries = np.array([r["country"] for r in rows])
gdp = np.array([float(r["gdp_per_capita"]) for r in rows])

q25, q50, q75, p90 = np.percentile(gdp, [25, 50, 75, 90])
iqr = q75 - q25

print(f"Mean GDP/capita:   \${gdp.mean():,.0f}")
print(f"Median GDP/capita: \${q50:,.0f}  (mean is {gdp.mean()/q50:.2f}x the median!)")
print(f"25th / 75th pct:   \${q25:,.0f} / \${q75:,.0f}  (IQR = \${iqr:,.0f})")
print(f"90th percentile:   \${p90:,.0f}")
print("Top 10% countries:", list(countries[gdp >= p90]))`,
          },
          {
            title: 'Weighted Averages: True Global Life Expectancy & Birth Rate',
            description:
              'Contrast unweighted country averages with population-weighted averages using np.average().',
            code: `import csv
import numpy as np

with open("world_demographics.csv", newline="") as f:
    rows = list(csv.DictReader(f))

pop_m = np.array([float(r["population_m"]) for r in rows])
life_exp = np.array([float(r["life_expectancy"]) for r in rows])
birth_rate = np.array([float(r["birth_rate"]) for r in rows])
urban_pct = np.array([float(r["urban_pct"]) for r in rows])

metrics = [
    ("Life Expectancy (yrs)", life_exp),
    ("Birth Rate (per 1k)", birth_rate),
    ("Urban Share (%)", urban_pct),
]

print("Metric                 | Country Mean | Pop-Weighted | Difference")
print("-" * 66)
for label, arr in metrics:
    simple = arr.mean()
    weighted = np.average(arr, weights=pop_m)
    print(f"{label:22s} |    {simple:6.2f}    |    {weighted:6.2f}    |  {weighted - simple:+6.2f}")`,
          },
        ],
      },
      {
        heading: '2D Arrays, Broadcasting & Time-Series Analysis',
        paragraphs: [
          'Two-dimensional NumPy arrays let you manipulate matrices — like a `cities × months` temperature grid — along rows (`axis=1`) or columns (`axis=0`). **Broadcasting** automatically expands smaller arrays (such as a `(4, 1)` column vector of city averages) across a `(4, 12)` matrix without copying data.',
          'For real-world time series such as global warming anomalies and atmospheric CO₂ concentrations, `np.convolve()` computes rolling averages and `np.polyfit()` fits least-squares trends in two lines.',
        ],
        examples: [
          {
            title: '2D Climate Matrix & Broadcasting Anomalies',
            description:
              'Compute annual means, seasonal swings, and monthly temperature departures across 4 world cities.',
            code: `import numpy as np

cities = ["Tokyo", "London", "Cairo", "Sydney"]
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

# Shape (4, 12): average monthly temperature in Celsius
temps = np.array([
    [ 5.4,  6.1,  9.4, 14.3, 18.8, 21.9, 25.7, 26.9, 23.3, 18.0, 12.5,  7.7],  # Tokyo
    [ 5.3,  5.6,  7.7, 10.2, 13.5, 16.5, 18.7, 18.4, 15.6, 12.1,  8.2,  5.8],  # London
    [13.9, 15.4, 17.9, 21.5, 25.1, 27.8, 28.5, 28.4, 26.7, 23.6, 19.1, 15.2],  # Cairo
    [23.0, 22.9, 21.5, 18.8, 15.8, 13.4, 12.6, 13.8, 16.2, 18.4, 20.1, 21.8],  # Sydney
])

city_means = temps.mean(axis=1, keepdims=True)   # shape (4, 1)
anomalies = temps - city_means                   # broadcasts (4, 1) across (4, 12)
swings = temps.max(axis=1) - temps.min(axis=1)

for i, city in enumerate(cities):
    hot_m = months[int(np.argmax(temps[i]))]
    cold_m = months[int(np.argmin(temps[i]))]
    print(f"{city:7s} | avg {city_means[i, 0]:4.1f}C | swing {swings[i]:4.1f}C | warmest {hot_m} ({anomalies[i].max():+.1f}C), coolest {cold_m}")`,
          },
          {
            title: 'Moving Average Smoothing on Global Temperature Anomalies',
            description:
              'Use np.convolve() to filter short-term climate noise and reveal the multi-decade warming signal.',
            code: `import csv
import numpy as np

with open("global_climate.csv", newline="") as f:
    rows = list(csv.DictReader(f))

years = np.array([int(r["year"]) for r in rows])
temp = np.array([float(r["temp_anomaly_c"]) for r in rows])

window = 3
kernel = np.ones(window) / window
smoothed = np.convolve(temp, kernel, mode="valid")

print(f"Overall change ({years[0]} -> {years[-1]}): +{temp[-1] - temp[0]:.2f} C")
print("\\nYear | Raw Anomaly | 3-Point Moving Avg")
print("-" * 40)
for y, raw, avg in zip(years[1:-1], temp[1:-1], smoothed):
    print(f"{y} |    {raw:+.2f} C   |      {avg:+.2f} C")`,
          },
          {
            title: 'Linear Regression & Correlation: Atmospheric CO₂ vs. Warming',
            description:
              'Fit a least-squares line with np.polyfit() and quantify correlation with np.corrcoef() on Mauna Loa CO₂ data.',
            code: `import csv
import numpy as np

with open("global_climate.csv", newline="") as f:
    rows = list(csv.DictReader(f))

co2 = np.array([float(r["co2_ppm"]) for r in rows])
temp = np.array([float(r["temp_anomaly_c"]) for r in rows])
ice = np.array([float(r["arctic_ice_m_km2"]) for r in rows])

slope, intercept = np.polyfit(co2, temp, deg=1)
r_co2_temp = np.corrcoef(co2, temp)[0, 1]
r_co2_ice = np.corrcoef(co2, ice)[0, 1]

predicted_450 = np.polyval([slope, intercept], 450.0)
print(f"Warming slope:     +{slope * 100:.2f} C per +100 ppm CO2")
print(f"Correlation r(CO2, Temp):      {r_co2_temp:+.3f}")
print(f"Correlation r(CO2, ArcticIce): {r_co2_ice:+.3f}")
print(f"Linear model estimate at 450 ppm CO2: +{predicted_450:.2f} C")`,
          },
        ],
      },
      {
        heading: 'Matrix Models, Distance Matrices & Monte Carlo Simulations',
        paragraphs: [
          'Modern NumPy shines in scientific modeling: matrix multiplication (`@`) powers demographic age-cohort projections (Leslie matrices), broadcasting builds pairwise similarity matrices across countries in two lines, and `np.random.default_rng(seed)` simulates thousands of stochastic futures simultaneously.',
          'Notice how the Monte Carlo simulation below runs 5,000 independent 30-year population trajectories at once in a `(5000, 30)` array — taking only a few milliseconds!',
        ],
        examples: [
          {
            title: 'Leslie Matrix: 3-Cohort Population Projection with @',
            description:
              'Project Youth, Working-Age, and Senior cohorts forward 5 generations using matrix multiplication.',
            code: `import numpy as np

# Initial population (millions): [Youth 0-19, Working 20-59, Senior 60+]
cohort = np.array([30.0, 52.0, 18.0])

# Leslie transition matrix:
# Row 0: births per cohort | Row 1: youth surviving to working | Row 2: working surviving to senior
leslie = np.array([
    [0.05, 0.42, 0.00],   # new youth born per 20-year step
    [0.96, 0.50, 0.00],   # youth advancing + working staying
    [0.00, 0.44, 0.35],   # working retiring + seniors surviving
])

print("Step |  Youth | Working | Senior |  Total | Senior %")
print("-" * 54)
for step in range(6):
    total = cohort.sum()
    senior_pct = 100.0 * cohort[2] / total
    print(f"  {step}  | {cohort[0]:6.1f} |  {cohort[1]:6.1f} | {cohort[2]:6.1f} | {total:6.1f} |   {senior_pct:4.1f}%")
    cohort = leslie @ cohort`,
          },
          {
            title: 'Monte Carlo Simulation: 30-Year Population Uncertainty Band',
            description:
              'Simulate 5,000 stochastic world population paths under uncertain annual growth rates using default_rng().',
            code: `import numpy as np

rng = np.random.default_rng(42)
n_paths = 5_000
years = 30
start_pop_b = 8.23  # 2025 world population (billions)

# Mean growth gently slows from +0.85%/yr down to +0.25%/yr over 30 years
mean_drift = np.linspace(0.0085, 0.0025, years)
annual_rates = rng.normal(loc=mean_drift, scale=0.0035, size=(n_paths, years))

# Compound all 5,000 trajectories simultaneously
paths = start_pop_b * np.cumprod(1.0 + annual_rates, axis=1)
final_2055 = paths[:, -1]

p10, p50, p90 = np.percentile(final_2055, [10, 50, 90])
print(f"Starting world population (2025): {start_pop_b:.2f}B")
print(f"Simulated 2055 outcomes across {n_paths:,} scenarios:")
print(f"  10th percentile (low fertility):  {p10:.2f}B")
print(f"  50th percentile (median path):    {p50:.2f}B")
print(f"  90th percentile (high fertility): {p90:.2f}B")`,
          },
          {
            title: 'Pairwise Distance Matrix: Finding Demographic Twin Countries',
            description:
              'Standardize 4 demographic indicators and compute all 22x22 country distances via broadcasting.',
            code: `import csv
import numpy as np

with open("world_demographics.csv", newline="") as f:
    rows = list(csv.DictReader(f))

countries = np.array([r["country"] for r in rows])
features = np.array([
    [
        float(r["fertility_rate"]),
        float(r["life_expectancy"]),
        float(r["median_age"]),
        float(r["urban_pct"]),
    ]
    for r in rows
])

# Z-score standardize each column so all 4 features have equal weight
z = (features - features.mean(axis=0)) / features.std(axis=0)

# Vectorized pairwise Euclidean distance matrix of shape (22, 22)
diff = z[:, None, :] - z[None, :, :]
dist = np.sqrt((diff ** 2).sum(axis=2))
np.fill_diagonal(dist, np.inf)

for target in ["United States", "India", "Japan", "Nigeria", "Brazil"]:
    i = int(np.where(countries == target)[0][0])
    nearest = np.argsort(dist[i])[:2]
    twins = ", ".join(f"{countries[j]} (d={dist[i, j]:.2f})" for j in nearest)
    print(f"{target:14s} -> closest demographic peers: {twins}")`,
          },
        ],
      },
    ],
    challenges: [
      {
        id: 'numpy-vectorized-computing-1',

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
      {
        id: "numpy-vectorized-computing-2",
        title: "Scale Values and Count Above the Mean",
        summary:
          "Rescale an array from 0 to 1, and count how many values sit strictly above the mean.",
        requirements: [
          "Write `min_max_scale(values)` returning a float array scaled so the minimum is `0` and the maximum is `1`, rounded to 4 decimals.",
          "If every value is the same, return zeros of the same shape instead of dividing by zero.",
          "Write `count_above_mean(values)` returning how many values are strictly greater than the array mean.",
        ],
        starterCode: `import numpy as np


def min_max_scale(values):
    # Scale values to 0..1, rounded to 4 decimals
    pass


def count_above_mean(values):
    # Count values strictly greater than the mean
    pass


print("Scaled:", min_max_scale([10, 20, 30]))
print("Above mean:", count_above_mean([1, 2, 3, 4]))
`,
        solutionCode: `import numpy as np


def min_max_scale(values):
    arr = np.asarray(values, dtype=float)
    low = float(arr.min())
    high = float(arr.max())
    if high == low:
        return np.zeros_like(arr)
    return np.round((arr - low) / (high - low), 4)


def count_above_mean(values):
    arr = np.asarray(values, dtype=float)
    return int((arr > arr.mean()).sum())


print("Scaled:", min_max_scale([10, 20, 30]))
print("Above mean:", count_above_mean([1, 2, 3, 4]))
`,
        hints: [
          "Convert with `arr = np.asarray(values, dtype=float)` so the math is vectorized.",
          "Guard the constant case with `if high == low: return np.zeros_like(arr)`.",
          "A boolean mask `arr > arr.mean()` is True on the values you want. `.sum()` counts them.",
        ],
        tests: [
        {
          name: "min_max_scale maps the ends to 0 and 1",
          testCode: `import numpy as np
scaled = min_max_scale([10, 20, 30])
assert isinstance(scaled, np.ndarray)
assert np.allclose(scaled, [0.0, 0.5, 1.0])`,
        },
        {
          name: "constant arrays become zeros and the mean count uses a mask",
          testCode: `import numpy as np
assert np.allclose(min_max_scale([4, 4, 4]), [0, 0, 0])
assert count_above_mean([1, 2, 3, 4]) == 2`,
        }
        ],
      }
    ],
  },
  {
    id: 'pandas-data-analysis',
    number: 17,
    trackId: 'data',
    title: 'Tabular Data Analysis with Pandas',
    subtitle:
      'Load real demographic, climate, energy, and sales CSVs into DataFrames to filter, clean, reshape, merge, and aggregate insights.',
    projectTitle: 'Regional Sales Dataset Explorer',
    estimatedMinutes: 50,
    tags: ['pandas', 'DataFrame', 'groupby', 'pivot_table', 'merge', 'cleaning'],
    packages: ['pandas', 'numpy'],
    featuredTab: 'plots',
    files: {
      'sales.csv': SALES_CSV,
      'world_demographics.csv': WORLD_DEMOGRAPHICS_CSV,
      'population_history.csv': POPULATION_HISTORY_CSV,
      'global_climate.csv': GLOBAL_CLIMATE_CSV,
      'city_climate_monthly.csv': CITY_CLIMATE_MONTHLY_CSV,
      'energy_mix.csv': ENERGY_MIX_CSV,
    },
    sections: [
      {
        heading: 'Exploring Real-World Tables & Filtering with Masks / .query()',
        paragraphs: [
          'Pandas turns CSV files into labeled two-dimensional tables called **DataFrames**. You can derive new columns with vectorized arithmetic, filter rows with boolean masks or readable `.query()` expressions, and sort rankings in a single chain.',
          'In PyCraft, calling `display(df, "Title")` renders a styled interactive table right in the **Plots & Tables** tab!',
        ],
        examples: [
          {
            title: 'Global Demographics Leaderboard: Natural Growth & Annual Births',
            description:
              'Load world_demographics.csv, calculate net growth rate and annual births in millions, and display top nations.',
            code: `import pandas as pd

df = pd.read_csv("world_demographics.csv")
df["net_rate"] = (df["birth_rate"] - df["death_rate"]).round(1)
df["annual_births_m"] = (df["population_m"] * df["birth_rate"] / 1000).round(2)

top_births = df.sort_values("annual_births_m", ascending=False)[
    ["country", "region", "population_m", "birth_rate", "net_rate", "annual_births_m"]
].head(10)

display(top_births, "Top 10 Countries by Estimated Annual Births (Millions)")
print(f"Dataset covers {len(df)} countries totaling {df['population_m'].sum()/1000:.2f}B people.")`,
          },
          {
            title: 'Multi-Condition Filtering with .query() & Boolean Masks',
            description:
              'Spot long-lived, low-fertility nations and contrast them with young, fast-growing populations.',
            code: `import pandas as pd

df = pd.read_csv("world_demographics.csv")

# Readable SQL-like filtering with .query()
aging_long_lived = df.query("life_expectancy >= 80 and fertility_rate < 1.7").sort_values(
    "fertility_rate"
)
young_fast = df[(df["median_age"] < 25) & (df["birth_rate"] > 20)].sort_values(
    "birth_rate", ascending=False
)

display(
    aging_long_lived[["country", "region", "fertility_rate", "life_expectancy", "median_age"]],
    "Long-Lived & Below-Replacement Countries",
)
display(
    young_fast[["country", "region", "birth_rate", "fertility_rate", "median_age"]],
    "Young, High-Birth-Rate Countries",
)`,
          },
        ],
      },
      {
        heading: 'Split-Apply-Combine: GroupBy, Weighted Aggregations & Time Deltas',
        paragraphs: [
          'The `groupby().agg(...)` pattern splits rows by category (like continent or demographic stage), applies summary functions (`sum`, `mean`, `median`, `count`), and combines the result into a clean summary DataFrame.',
          'For historical tables like `population_history.csv`, `.diff()` and `.pct_change()` compute decade-over-decade changes cleanly without manual indexing.',
        ],
        examples: [
          {
            title: 'Regional Demographic Summary with groupby().agg()',
            description:
              'Aggregate total population, average birth rate, fertility, and median GDP per capita by world region.',
            code: `import pandas as pd

df = pd.read_csv("world_demographics.csv")

regional = (
    df.groupby("region", as_index=False)
    .agg(
        countries=("country", "count"),
        total_pop_m=("population_m", "sum"),
        avg_birth_rate=("birth_rate", "mean"),
        avg_fertility=("fertility_rate", "mean"),
        median_gdp=("gdp_per_capita", "median"),
    )
    .sort_values("total_pop_m", ascending=False)
    .round({"total_pop_m": 1, "avg_birth_rate": 1, "avg_fertility": 2, "median_gdp": 0})
)

display(regional, "Demographics Summary by World Region")`,
          },
          {
            title: 'Population-Weighted Averages by Continent',
            description:
              'Compute weighted birth rate and life expectancy per continent without using deprecated groupby.apply patterns.',
            code: `import pandas as pd

df = pd.read_csv("world_demographics.csv")

# Vectorized weighted helper columns -> clean sum-ratio groupby!
df["w_birth"] = df["birth_rate"] * df["population_m"]
df["w_life"] = df["life_expectancy"] * df["population_m"]

summary = df.groupby("region", as_index=False).agg(
    pop_m=("population_m", "sum"),
    simple_life_exp=("life_expectancy", "mean"),
    w_birth_sum=("w_birth", "sum"),
    w_life_sum=("w_life", "sum"),
)

summary["weighted_birth_rate"] = (summary["w_birth_sum"] / summary["pop_m"]).round(1)
summary["weighted_life_exp"] = (summary["w_life_sum"] / summary["pop_m"]).round(1)
summary["simple_life_exp"] = summary["simple_life_exp"].round(1)

display(
    summary[["region", "pop_m", "weighted_birth_rate", "simple_life_exp", "weighted_life_exp"]]
    .sort_values("pop_m", ascending=False),
    "Simple vs. Population-Weighted Regional Averages",
)`,
          },
          {
            title: 'Demographic Transition (1950–2025) with .diff() & .pct_change()',
            description:
              'Track how Africa and Asia shares of world population shifted while global fertility fell by more than half.',
            code: `import pandas as pd

hist = pd.read_csv("population_history.csv")

hist["pop_added_b"] = hist["world_pop_b"].diff().round(2)
hist["pop_growth_pct"] = (hist["world_pop_b"].pct_change() * 100).round(1)
hist["asia_share_pct"] = (100 * hist["asia_pop_b"] / hist["world_pop_b"]).round(1)
hist["africa_share_pct"] = (100 * hist["africa_pop_b"] / hist["world_pop_b"]).round(1)
hist["europe_share_pct"] = (100 * hist["europe_pop_b"] / hist["world_pop_b"]).round(1)

display(
    hist[[
        "year", "world_pop_b", "pop_added_b", "global_birth_rate",
        "global_life_exp", "asia_share_pct", "africa_share_pct", "europe_share_pct",
    ]],
    "75 Years of Global Demographic Change",
)`,
          },
          {
            title: 'Categorizing Continuous Data with pd.cut(): Demographic Stages',
            description:
              'Bucket countries into 4 fertility tiers and compare their median age, urbanization, and income.',
            code: `import pandas as pd

df = pd.read_csv("world_demographics.csv")

bins = [0, 1.4, 2.1, 3.0, 10.0]
labels = [
    "Ultra-Low (<1.4)",
    "Below Replacement (1.4-2.1)",
    "Moderate Growth (2.1-3.0)",
    "High Growth (>3.0)",
]
df["fertility_tier"] = pd.cut(df["fertility_rate"], bins=bins, labels=labels)

tier_summary = (
    df.groupby("fertility_tier", observed=False, as_index=False)
    .agg(
        countries=("country", "count"),
        total_pop_m=("population_m", "sum"),
        avg_median_age=("median_age", "mean"),
        avg_urban_pct=("urban_pct", "mean"),
        median_gdp=("gdp_per_capita", "median"),
    )
    .round(1)
)

display(tier_summary, "Countries Grouped by Fertility Tier")`,
          },
        ],
      },
      {
        heading: 'Reshaping, Merging, Cleaning & Correlation Analysis',
        paragraphs: [
          'Real-world analysis rarely starts with one clean table. You will routinely reshape long rows into wide grids with `pivot_table()`, join separate datasets with `pd.merge()`, clean missing or malformed values, and measure relationships across numeric columns with `.corr()`.',
        ],
        callout: {
          kind: 'tip',
          title: 'Always Inspect Before & After a Merge',
          body: 'When joining two tables (`pd.merge(left, right, on="country", how="inner")`), print `len(left)`, `len(right)`, and `len(merged)` to confirm you did not accidentally drop or duplicate rows due to mismatched country names.',
        },
        examples: [
          {
            title: 'Pivot Table: City × Month Climate Grid & Seasonal Swing',
            description:
              'Reshape 48 monthly rows from city_climate_monthly.csv into a wide City × Month temperature matrix.',
            code: `import pandas as pd

climate = pd.read_csv("city_climate_monthly.csv")
month_order = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

temp_grid = climate.pivot_table(index="city", columns="month", values="avg_temp_c")[month_order]
temp_grid["Annual Avg"] = temp_grid.mean(axis=1).round(1)
temp_grid["Swing (C)"] = (temp_grid[month_order].max(axis=1) - temp_grid[month_order].min(axis=1)).round(1)

display(temp_grid.reset_index(), "Monthly Average Temperatures (°C) by City")

rain_totals = (
    climate.groupby("city", as_index=False)["rain_mm"]
    .sum()
    .rename(columns={"rain_mm": "annual_rain_mm"})
    .sort_values("annual_rain_mm", ascending=False)
)
display(rain_totals, "Total Annual Rainfall (mm)")`,
          },
          {
            title: 'Merging Datasets: Demographics + Clean Electricity Share',
            description:
              'Join world_demographics.csv and energy_mix.csv on country to compare GDP per capita vs. low-carbon power.',
            code: `import pandas as pd

demo = pd.read_csv("world_demographics.csv")
energy = pd.read_csv("energy_mix.csv")

energy["clean_pct"] = (
    energy["nuclear_pct"] + energy["hydro_pct"] + energy["wind_pct"] + energy["solar_pct"]
).round(1)
energy["fossil_pct"] = (energy["coal_pct"] + energy["gas_pct"]).round(1)

merged = pd.merge(
    energy[["country", "clean_pct", "fossil_pct", "wind_pct", "solar_pct"]],
    demo[["country", "region", "population_m", "gdp_per_capita"]],
    on="country",
    how="inner",
).sort_values("clean_pct", ascending=False)

display(merged, "Low-Carbon Electricity Share vs. Population & GDP")
print(f"Matched {len(merged)} of {len(energy)} energy-mix countries.")`,
          },
          {
            title: 'Cleaning Messy Data: Missing Values, Duplicates & Imputation',
            description:
              'Fix malformed strings, drop duplicate country records, and impute missing birth rates with regional medians.',
            code: `import pandas as pd
import numpy as np

raw = pd.DataFrame([
    {"country": "Kenya", "region": "Africa", "birth_rate": "26.9", "life_exp": 63.6},
    {"country": "Nigeria", "region": "Africa", "birth_rate": "N/A", "life_exp": 54.5},
    {"country": "Egypt", "region": "Africa", "birth_rate": "21.5", "life_exp": 71.6},
    {"country": "Japan", "region": "Asia", "birth_rate": "6.0", "life_exp": 84.7},
    {"country": "Japan", "region": "Asia", "birth_rate": "6.0", "life_exp": 84.7},  # duplicate
    {"country": "India", "region": "Asia", "birth_rate": None, "life_exp": 72.0},
    {"country": "Vietnam", "region": "Asia", "birth_rate": "13.6", "life_exp": 74.6},
])

clean = raw.drop_duplicates(subset=["country"]).copy()
clean["birth_rate"] = pd.to_numeric(clean["birth_rate"], errors="coerce")

# Impute missing birth_rate using each row's regional median
regional_medians = clean.groupby("region")["birth_rate"].transform("median")
clean["was_missing"] = clean["birth_rate"].isna()
clean["birth_rate"] = clean["birth_rate"].fillna(regional_medians).round(1)

display(clean.reset_index(drop=True), "Cleaned & Imputed Demographic Table")`,
          },
          {
            title: 'Correlation Matrix & Country Rankings (.corr() & .rank())',
            description:
              'Quantify how strongly birth rate, fertility, life expectancy, urbanization, and GDP move together.',
            code: `import pandas as pd

df = pd.read_csv("world_demographics.csv")
cols = ["birth_rate", "fertility_rate", "life_expectancy", "median_age", "urban_pct", "gdp_per_capita"]

corr = df[cols].corr().round(2)
display(corr.reset_index().rename(columns={"index": "indicator"}), "Demographic Indicator Correlation Matrix")

# Rank countries on both GDP per capita and life expectancy
df["gdp_rank"] = df["gdp_per_capita"].rank(ascending=False).astype(int)
df["life_rank"] = df["life_expectancy"].rank(ascending=False).astype(int)
df["rank_gap"] = df["gdp_rank"] - df["life_rank"]  # positive = lives longer than income rank predicts

display(
    df.sort_values("rank_gap", ascending=False)[
        ["country", "gdp_per_capita", "gdp_rank", "life_expectancy", "life_rank", "rank_gap"]
    ].head(8),
    "Biggest Positive Longevity Overperformers vs. Income Rank",
)`,
          },
          {
            title: 'Preparing for the Challenge: Loading & Summarizing sales.csv',
            description:
              'Inspect the sales.csv workspace file, compute row-level revenue, and preview a region × category pivot.',
            code: `import pandas as pd

df = pd.read_csv("sales.csv")
df["revenue"] = df["units"] * df["unit_price"]

display(df.head(8), "Sales Sample Rows")

pivot = df.pivot_table(
    index="region", columns="category", values="revenue", aggfunc="sum", fill_value=0
)
pivot["Total"] = pivot.sum(axis=1)
display(pivot.reset_index(), "Revenue Breakdown: Region × Category")
print("Total revenue: $", round(float(df["revenue"].sum()), 2))`,
          },
        ],
      },
    ],
    challenges: [
      {
        id: 'pandas-data-analysis-1',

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
      {
        id: "pandas-data-analysis-2",
        title: "Add Revenue and Pick the Best Region",
        summary:
          "Turn a list of sale rows into a DataFrame with a revenue column, then name the region with the highest revenue.",
        requirements: [
          "Write `with_revenue(rows)` returning a DataFrame with a `revenue` column equal to `units * price`.",
          "Write `best_region(df)` returning the region whose `revenue` sum is the largest.",
          "Keep the original row order in the DataFrame you return.",
        ],
        starterCode: `import pandas as pd


def with_revenue(rows):
    # Build a DataFrame and add a revenue column
    pass


def best_region(df):
    # Return the region with the highest total revenue
    pass


sample = [
    {"region": "East", "units": 2, "price": 10},
    {"region": "West", "units": 1, "price": 50},
]
frame = with_revenue(sample)
display(frame, "Revenue Rows")
print("Best region:", best_region(frame))
`,
        solutionCode: `import pandas as pd


def with_revenue(rows):
    df = pd.DataFrame(rows)
    df["revenue"] = df["units"] * df["price"]
    return df


def best_region(df):
    totals = df.groupby("region")["revenue"].sum()
    return str(totals.idxmax())


sample = [
    {"region": "East", "units": 2, "price": 10},
    {"region": "West", "units": 1, "price": 50},
]
frame = with_revenue(sample)
display(frame, "Revenue Rows")
print("Best region:", best_region(frame))
`,
        hints: [
          "`pd.DataFrame(rows)` builds the table. Assign `df[\"revenue\"] = df[\"units\"] * df[\"price\"]`.",
          "`df.groupby(\"region\")[\"revenue\"].sum()` collapses each region to one total.",
          "`totals.idxmax()` is the region name. Wrap it in `str(...)` before returning.",
        ],
        tests: [
        {
          name: "with_revenue adds units times price",
          testCode: `rows = [
    {"region": "East", "units": 2, "price": 10},
    {"region": "West", "units": 1, "price": 50},
    {"region": "East", "units": 1, "price": 5},
]
df = with_revenue(rows)
assert list(df["revenue"]) == [20, 50, 5]`,
        },
        {
          name: "best_region returns the region with the largest revenue sum",
          testCode: `rows = [
    {"region": "East", "units": 2, "price": 10},
    {"region": "West", "units": 1, "price": 50},
    {"region": "East", "units": 1, "price": 5},
]
assert best_region(with_revenue(rows)) == "West"
north = [
    {"region": "North", "units": 3, "price": 4},
    {"region": "South", "units": 1, "price": 2},
]
assert best_region(with_revenue(north)) == "North"`,
        }
        ],
      }
    ],
  },
  {
    id: 'matplotlib-visualization',
    number: 18,
    trackId: 'data',
    title: 'Data Visualization with Matplotlib',
    subtitle:
      'Turn real global population, birth rate, climate, and energy datasets into publication-ready charts, bubble plots, heatmaps, and multi-panel dashboards.',
    projectTitle: 'Multi-Chart Trend & Comparison Dashboard',
    estimatedMinutes: 55,
    tags: ['matplotlib', 'charts', 'subplots', 'heatmaps', 'bubble-plot', 'dashboards'],
    packages: ['numpy', 'pandas', 'matplotlib'],
    featuredTab: 'plots',
    files: {
      'world_demographics.csv': WORLD_DEMOGRAPHICS_CSV,
      'population_history.csv': POPULATION_HISTORY_CSV,
      'global_climate.csv': GLOBAL_CLIMATE_CSV,
      'city_climate_monthly.csv': CITY_CLIMATE_MONTHLY_CSV,
      'energy_mix.csv': ENERGY_MIX_CSV,
    },
    sections: [
      {
        heading: 'Time-Series Storytelling: Lines, Stacked Areas & Dual Axes',
        paragraphs: [
          'Matplotlib’s object-oriented API — `fig, ax = plt.subplots(...)` — gives you complete control over titles, axis labels, annotations, legends, and multi-panel layouts. Whenever you call `plt.show()`, PyCraft renders your figure at crisp resolution in the **Plots & Tables** tab.',
          'Explore these first 3 charts using 75 years of real world population, birth rate, and life expectancy history (`population_history.csv`).',
        ],
        bullets: [
          'Always label axes (`ax.set_xlabel` / `ax.set_ylabel`) with units and add a clear, insight-driven title',
          'Use `ax.annotate(...)` to draw the reader’s eye to historic milestones or inflection points',
          'Use `ax.grid(True, alpha=0.3)` and remove cluttered top/right spines for a clean editorial look',
        ],
        examples: [
          {
            title: 'World Population Trajectory (1950–2025) with Milestone Annotations',
            description:
              'Plot global population growth from 2.5B to 8.2B with shaded area fill and milestone callouts.',
            code: `import pandas as pd
import matplotlib.pyplot as plt

hist = pd.read_csv("population_history.csv")

fig, ax = plt.subplots(figsize=(8, 4.5))
ax.plot(hist["year"], hist["world_pop_b"], marker="o", linewidth=2.6, color="#2563eb")
ax.fill_between(hist["year"], hist["world_pop_b"], alpha=0.14, color="#2563eb")

# Annotate key demographic milestones
ax.annotate("4.45B (1980)", xy=(1980, 4.45), xytext=(1963, 5.6),
            arrowprops=dict(arrowstyle="->", color="#475569"), fontsize=9, fontweight="bold")
ax.annotate("8.23B (2025)", xy=(2025, 8.23), xytext=(2004, 8.4),
            arrowprops=dict(arrowstyle="->", color="#2563eb"), fontsize=9, fontweight="bold", color="#1d4ed8")

ax.set_title("Global Population Growth (1950–2025)", fontsize=13, fontweight="bold")
ax.set_xlabel("Year")
ax.set_ylabel("Population (Billions)")
ax.set_ylim(0, 9.3)
ax.grid(True, alpha=0.3)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Regional Population Share Over Time — Stacked Area Chart',
            description:
              'Visualize how Asia, Africa, Americas, and Europe contributed to global population growth since 1950.',
            code: `import pandas as pd
import matplotlib.pyplot as plt

hist = pd.read_csv("population_history.csv")

fig, ax = plt.subplots(figsize=(8.2, 4.6))
regions = ["asia_pop_b", "africa_pop_b", "americas_pop_b", "europe_pop_b"]
labels = ["Asia", "Africa", "Americas", "Europe"]
colors = ["#2563eb", "#f59e0b", "#10b981", "#8b5cf6"]

ax.stackplot(
    hist["year"],
    [hist[r] for r in regions],
    labels=labels,
    colors=colors,
    alpha=0.85,
)

ax.set_title("World Population by Region (1950–2025)", fontsize=13, fontweight="bold")
ax.set_xlabel("Year")
ax.set_ylabel("Population (Billions)")
ax.legend(loc="upper left", frameon=True)
ax.grid(True, axis="y", alpha=0.25)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'The Demographic Transition — Dual-Axis Chart (twinx)',
            description:
              'Compare falling global birth rates (left axis) against rising global life expectancy (right axis).',
            code: `import pandas as pd
import matplotlib.pyplot as plt

hist = pd.read_csv("population_history.csv")

fig, ax1 = plt.subplots(figsize=(8.2, 4.6))

c1, c2 = "#e11d48", "#0d9488"
l1 = ax1.plot(hist["year"], hist["global_birth_rate"], marker="o", linewidth=2.5, color=c1, label="Crude Birth Rate (per 1,000)")
ax1.set_xlabel("Year")
ax1.set_ylabel("Crude Birth Rate (births / 1,000)", color=c1, fontweight="bold")
ax1.tick_params(axis="y", labelcolor=c1)
ax1.grid(True, alpha=0.25)

ax2 = ax1.twinx()
l2 = ax2.plot(hist["year"], hist["global_life_exp"], marker="s", linewidth=2.5, color=c2, label="Life Expectancy (years)")
ax2.set_ylabel("Global Life Expectancy (years)", color=c2, fontweight="bold")
ax2.tick_params(axis="y", labelcolor=c2)

lines = l1 + l2
ax1.legend(lines, [l.get_label() for l in lines], loc="center right", frameon=True)
ax1.set_title("Global Demographic Transition: Birth Rate vs. Life Expectancy", fontsize=12.5, fontweight="bold")
fig.tight_layout()
plt.show()`,
          },
        ],
      },
      {
        heading: 'Comparing Categories & Relationships: Bars, Bubbles & Trends',
        paragraphs: [
          'Choosing the right chart encoding is half the craft of visualization: horizontal bars keep long country names readable, log-scale bubble plots encode four variables simultaneously (`x`, `y`, `size`, `color`), and scatter plots with fitted trendlines expose structural relationships immediately.',
        ],
        examples: [
          {
            title: 'Birth Rate vs. Death Rate Across 10 Countries — Grouped Horizontal Bars',
            description:
              'Contrast high-growth nations against countries experiencing natural population decline.',
            code: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("world_demographics.csv")
pick = ["Nigeria", "Ethiopia", "Pakistan", "India", "Brazil", "United States", "France", "China", "Germany", "Japan"]
sub = df[df["country"].isin(pick)].copy()
sub["net"] = sub["birth_rate"] - sub["death_rate"]
sub = sub.sort_values("net")

y = np.arange(len(sub))
h = 0.36

fig, ax = plt.subplots(figsize=(8.2, 5.2))
ax.barh(y + h / 2, sub["birth_rate"], height=h, color="#2563eb", label="Birth Rate (per 1k)")
ax.barh(y - h / 2, sub["death_rate"], height=h, color="#f97316", label="Death Rate (per 1k)")

ax.set_yticks(y)
ax.set_yticklabels(sub["country"])
ax.set_xlabel("Rate per 1,000 People")
ax.set_title("Birth Rate vs. Death Rate: Growth vs. Natural Decline", fontsize=12.5, fontweight="bold")
ax.legend(loc="lower right")
ax.grid(True, axis="x", alpha=0.3)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Gapminder Bubble Chart: GDP per Capita vs. Life Expectancy',
            description:
              'Encode 4 dimensions at once — log GDP (x), life expectancy (y), population (bubble size), and region (color).',
            code: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("world_demographics.csv")
palette = {
    "Asia": "#2563eb",
    "Africa": "#f59e0b",
    "Europe": "#8b5cf6",
    "Americas": "#10b981",
    "Oceania": "#ec4899",
}

fig, ax = plt.subplots(figsize=(8.5, 5.0))
for region, grp in df.groupby("region"):
    ax.scatter(
        grp["gdp_per_capita"],
        grp["life_expectancy"],
        s=grp["population_m"] * 1.1 + 40,
        color=palette[region],
        alpha=0.72,
        edgecolors="white",
        linewidth=1.2,
        label=region,
    )

for name in ["India", "China", "United States", "Nigeria", "Japan", "Brazil", "Norway", "Kenya"]:
    r = df[df["country"] == name].iloc[0]
    ax.annotate(name, (r["gdp_per_capita"], r["life_expectancy"]),
                xytext=(6, 4), textcoords="offset points", fontsize=8.5)

ax.set_xscale("log")
ax.set_title("Wealth & Health of Nations (Bubble Size = Population)", fontsize=12.5, fontweight="bold")
ax.set_xlabel("GDP per Capita (USD, log scale)")
ax.set_ylabel("Life Expectancy (years)")
ax.grid(True, which="both", alpha=0.25)
ax.legend(title="Region", loc="lower right", markerscale=0.6)
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Fertility Rate vs. Median Age — Scatter with Trendline & Replacement Line',
            description:
              'Overlay a least-squares regression line and the 2.1 replacement-fertility benchmark across 22 nations.',
            code: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("world_demographics.csv")
x = df["median_age"].to_numpy()
y = df["fertility_rate"].to_numpy()

slope, intercept = np.polyfit(x, y, 1)
x_line = np.linspace(x.min(), x.max(), 100)

fig, ax = plt.subplots(figsize=(8, 4.8))
ax.scatter(x, y, s=75, color="#2563eb", alpha=0.82, edgecolors="white", linewidth=1)
ax.plot(x_line, slope * x_line + intercept, color="#0f172a", linewidth=2, label="Linear Trend")
ax.axhline(2.1, color="#e11d48", linestyle="--", linewidth=1.6, label="Replacement Level (2.1)")

for name in ["Nigeria", "Pakistan", "India", "United States", "China", "Japan", "South Korea"]:
    r = df[df["country"] == name].iloc[0]
    ax.annotate(name, (r["median_age"], r["fertility_rate"]),
                xytext=(5, 4), textcoords="offset points", fontsize=8.5)

ax.set_title("Older Populations Strongly Track Lower Fertility Rates", fontsize=12.5, fontweight="bold")
ax.set_xlabel("Median Age (years)")
ax.set_ylabel("Total Fertility Rate (births per woman)")
ax.grid(True, alpha=0.3)
ax.legend()
fig.tight_layout()
plt.show()`,
          },
        ],
      },
      {
        heading: 'Climate, Energy & Matrix Visuals: Diverging Bars, Stacked Bars & Heatmaps',
        paragraphs: [
          'Different domains call for specialized chart idioms: **color-mapped bars** highlight warming acceleration, **100% stacked horizontal bars** reveal energy composition at a glance, **small multiples** compare seasonal cycles without spaghetti lines, and **annotated heatmaps** expose 2D patterns immediately.',
        ],
        examples: [
          {
            title: 'Global Temperature Anomalies (1980–2024) — Color-Coded Bar & Trend',
            description:
              'Map each year’s global temperature anomaly to a warm color gradient and overlay a smoothed trend line.',
            code: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

clim = pd.read_csv("global_climate.csv")
years = clim["year"].to_numpy()
anom = clim["temp_anomaly_c"].to_numpy()

norm = plt.Normalize(vmin=0.0, vmax=1.35)
colors = plt.cm.YlOrRd(norm(anom))

fig, ax = plt.subplots(figsize=(8.4, 4.5))
ax.bar(years, anom, width=1.6, color=colors, edgecolor="#7c2d12", linewidth=0.5)

coeffs = np.polyfit(years, anom, 2)
xs = np.linspace(years.min(), years.max(), 120)
ax.plot(xs, np.polyval(coeffs, xs), color="#0f172a", linewidth=2.2, linestyle="--", label="Quadratic Trend")

ax.axhline(1.0, color="#dc2626", linestyle=":", linewidth=1.3, label="+1.0°C Threshold")
ax.set_title("Global Mean Temperature Anomaly vs. 1951–1980 Baseline", fontsize=12.5, fontweight="bold")
ax.set_xlabel("Year")
ax.set_ylabel("Temperature Anomaly (°C)")
ax.grid(True, axis="y", alpha=0.3)
ax.legend(loc="upper left")
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Electricity Generation Mix — 100% Stacked Horizontal Bar Chart',
            description:
              'Compare Coal, Gas, Nuclear, Hydro, Wind, and Solar electricity shares across 10 major countries.',
            code: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

energy = pd.read_csv("energy_mix.csv")
energy["clean"] = energy["nuclear_pct"] + energy["hydro_pct"] + energy["wind_pct"] + energy["solar_pct"]
energy = energy.sort_values("clean")

sources = [
    ("coal_pct", "Coal", "#334155"),
    ("gas_pct", "Natural Gas", "#94a3b8"),
    ("nuclear_pct", "Nuclear", "#8b5cf6"),
    ("hydro_pct", "Hydro", "#0284c7"),
    ("wind_pct", "Wind", "#10b981"),
    ("solar_pct", "Solar", "#f59e0b"),
]

fig, ax = plt.subplots(figsize=(8.8, 5.0))
left = np.zeros(len(energy))
y = np.arange(len(energy))

for col, label, color in sources:
    vals = energy[col].to_numpy()
    ax.barh(y, vals, left=left, color=color, label=label, height=0.68)
    left += vals

ax.set_yticks(y)
ax.set_yticklabels(energy["country"])
ax.set_xlabel("Share of Electricity Generation (%)")
ax.set_xlim(0, 102)
ax.set_title("Electricity Mix by Source (Sorted by Clean Energy Share)", fontsize=12.5, fontweight="bold")
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.14), ncol=6, frameon=False, fontsize=8.5)
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Seasonal Climate Fingerprints — 2×2 Small Multiples',
            description:
              'Compare monthly temperature curves and rainfall bars across Tokyo, London, Cairo, and Sydney on aligned scales.',
            code: `import pandas as pd
import matplotlib.pyplot as plt

climate = pd.read_csv("city_climate_monthly.csv")
cities = ["Tokyo", "London", "Cairo", "Sydney"]

fig, axes = plt.subplots(2, 2, figsize=(9.5, 6.0), sharex=True)
for ax, city in zip(axes.flat, cities):
    sub = climate[climate["city"] == city].sort_values("month_num")
    ax_rain = ax.twinx()
    ax_rain.bar(sub["month"], sub["rain_mm"], color="#93c5fd", alpha=0.55, width=0.6)
    ax_rain.set_ylim(0, 260)
    ax_rain.set_ylabel("Rain (mm)", fontsize=8, color="#2563eb")
    ax_rain.tick_params(axis="y", labelsize=8, colors="#2563eb")

    ax.plot(sub["month"], sub["avg_temp_c"], color="#dc2626", marker="o", linewidth=2)
    ax.set_ylim(0, 34)
    ax.set_ylabel("Temp (°C)", fontsize=8, color="#dc2626")
    ax.tick_params(axis="y", labelsize=8, colors="#dc2626")
    ax.set_title(city, fontweight="bold")
    ax.grid(True, axis="y", alpha=0.25)

fig.suptitle("Monthly Temperature & Rainfall Across Four Contrasting Climates", fontsize=13, fontweight="bold")
fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Annotated City Temperature Heatmap with imshow()',
            description:
              'Render a 4×12 matrix of monthly average temperatures with a coolwarm colormap and cell values.',
            code: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

climate = pd.read_csv("city_climate_monthly.csv")
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
grid = climate.pivot_table(index="city", columns="month", values="avg_temp_c")[months]
data = grid.to_numpy()

fig, ax = plt.subplots(figsize=(9.2, 3.6))
im = ax.imshow(data, cmap="coolwarm", aspect="auto", vmin=4, vmax=30)

ax.set_xticks(np.arange(len(months)))
ax.set_xticklabels(months)
ax.set_yticks(np.arange(len(grid.index)))
ax.set_yticklabels(grid.index)

for i in range(data.shape[0]):
    for j in range(data.shape[1]):
        val = data[i, j]
        txt_color = "white" if val < 10 or val > 24 else "#0f172a"
        ax.text(j, i, f"{val:.1f}", ha="center", va="center", fontsize=8.5, fontweight="bold", color=txt_color)

cbar = fig.colorbar(im, ax=ax, pad=0.02)
cbar.set_label("Avg Temp (°C)")
ax.set_title("Monthly Average Temperature Heatmap (°C)", fontsize=12.5, fontweight="bold")
fig.tight_layout()
plt.show()`,
          },
        ],
      },
      {
        heading: 'Distributions & Multi-Panel Executive Dashboards',
        paragraphs: [
          'Averages can hide massive spread inside a group. Combining **boxplots with jittered data points** reveals every single country inside each region, while multi-panel dashboards (`plt.subplots(2, 2)`) pull multiple perspectives into one cohesive visual story.',
        ],
        examples: [
          {
            title: 'Regional Distributions — Boxplot + Jittered Country Points',
            description:
              'Inspect the spread and outliers of birth rates and life expectancy across Asia, Africa, Europe, and the Americas.',
            code: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("world_demographics.csv")
regions = ["Africa", "Asia", "Americas", "Europe"]
rng = np.random.default_rng(12)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.6, 4.4))

for ax, col, title, ylabel, color in [
    (ax1, "birth_rate", "Birth Rate Distribution by Region", "Births per 1,000", "#2563eb"),
    (ax2, "life_expectancy", "Life Expectancy by Region", "Years", "#10b981"),
]:
    groups = [df[df["region"] == r][col].to_numpy() for r in regions]
    bp = ax.boxplot(groups, widths=0.45, patch_artist=True)
    for patch in bp["boxes"]:
        patch.set_facecolor(color)
        patch.set_alpha(0.25)
    for idx, vals in enumerate(groups, start=1):
        jitter = rng.uniform(-0.12, 0.12, size=len(vals))
        ax.scatter(np.full_like(vals, idx) + jitter, vals, color=color, s=36, zorder=3)
    ax.set_xticks(range(1, len(regions) + 1))
    ax.set_xticklabels(regions)
    ax.set_title(title, fontweight="bold")
    ax.set_ylabel(ylabel)
    ax.grid(True, axis="y", alpha=0.3)

fig.tight_layout()
plt.show()`,
          },
          {
            title: 'Executive 2×2 Global Demographics Dashboard',
            description:
              'Combine historical population, fertility vs. life expectancy, regional population totals, and top birth-rate nations into one figure.',
            code: `import pandas as pd
import matplotlib.pyplot as plt

demo = pd.read_csv("world_demographics.csv")
hist = pd.read_csv("population_history.csv")

fig, axes = plt.subplots(2, 2, figsize=(10.5, 7.2))

# Panel 1: World Population Trend
ax = axes[0, 0]
ax.plot(hist["year"], hist["world_pop_b"], marker="o", color="#2563eb", linewidth=2.2)
ax.fill_between(hist["year"], hist["world_pop_b"], alpha=0.12, color="#2563eb")
ax.set_title("1. World Population (1950–2025)", fontweight="bold")
ax.set_ylabel("Billions")
ax.grid(True, alpha=0.3)

# Panel 2: Fertility vs. Life Expectancy
ax = axes[0, 1]
ax.scatter(demo["fertility_rate"], demo["life_expectancy"], s=demo["population_m"] * 0.4 + 35,
           color="#7c3aed", alpha=0.72, edgecolors="white")
ax.axvline(2.1, color="#e11d48", linestyle="--", linewidth=1.2)
ax.set_title("2. Fertility vs. Life Expectancy", fontweight="bold")
ax.set_xlabel("Fertility Rate (births/woman)")
ax.set_ylabel("Life Expectancy (yrs)")
ax.grid(True, alpha=0.3)

# Panel 3: Regional Population Totals (Sample)
ax = axes[1, 0]
reg = demo.groupby("region")["population_m"].sum().sort_values()
ax.barh(reg.index, reg.values / 1000, color="#10b981")
ax.set_title("3. Sample Population by Region", fontweight="bold")
ax.set_xlabel("Population (Billions)")
ax.grid(True, axis="x", alpha=0.3)

# Panel 4: Highest Birth-Rate Countries
ax = axes[1, 1]
top_b = demo.nlargest(6, "birth_rate").sort_values("birth_rate")
ax.barh(top_b["country"], top_b["birth_rate"], color="#f59e0b")
ax.set_title("4. Highest Birth Rates (per 1,000)", fontweight="bold")
ax.set_xlabel("Births / 1,000 people")
ax.grid(True, axis="x", alpha=0.3)

fig.suptitle("Global Demographics Overview Dashboard", fontsize=14, fontweight="bold")
fig.tight_layout()
plt.show()`,
          },
        ],
      },
    ],
    challenges: [
      {
        id: 'matplotlib-visualization-1',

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
      {
        id: "matplotlib-visualization-2",
        title: "Draw a Category Bar Chart",
        summary:
          "Return a one-panel bar chart with a title and a y-axis label.",
        requirements: [
          "Write `build_bar_chart(labels, values)` returning a Matplotlib `Figure` with exactly one axes.",
          "Draw a bar chart of `labels` vs `values` on that axes.",
          "Set a non-empty title and a non-empty y-axis label.",
        ],
        starterCode: `import matplotlib.pyplot as plt


def build_bar_chart(labels, values):
    # Create one axes, draw bars, label it, and return the figure
    pass


labels = ["Hardware", "Software", "Services"]
values = [48, 34, 18]
fig = build_bar_chart(labels, values)
if fig is not None:
    plt.show()
`,
        solutionCode: `import matplotlib.pyplot as plt


def build_bar_chart(labels, values):
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.bar(labels, values, color="#2563eb")
    ax.set_title("Category Totals")
    ax.set_ylabel("Count")
    fig.tight_layout()
    return fig


labels = ["Hardware", "Software", "Services"]
values = [48, 34, 18]
fig = build_bar_chart(labels, values)
if fig is not None:
    plt.show()
`,
        hints: [
          "Start with `fig, ax = plt.subplots(figsize=(6, 4))`.",
          "`ax.bar(labels, values)` draws one bar per category.",
          "Call `ax.set_title(...)` and `ax.set_ylabel(...)`, then `return fig`.",
        ],
        tests: [
        {
          name: "build_bar_chart returns a figure with one axes",
          testCode: `from matplotlib.figure import Figure
import matplotlib.pyplot as plt
fig = build_bar_chart(["A", "B"], [3, 5])
assert isinstance(fig, Figure)
assert len(fig.axes) == 1
plt.close(fig)`,
        },
        {
          name: "the bar chart has patches, a title, and a y label",
          testCode: `import matplotlib.pyplot as plt
fig = build_bar_chart(["A", "B"], [3, 5])
ax = fig.axes[0]
assert len(ax.patches) >= 2, "Expected one bar per label"
assert ax.get_title().strip() != ""
assert ax.get_ylabel().strip() != ""
plt.close(fig)`,
        }
        ],
      }
    ],
  },
];
