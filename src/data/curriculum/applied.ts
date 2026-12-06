import type { Lesson } from '../../types/curriculum';

export const APPLIED_LESSONS: Lesson[] = [
  {
    id: 'strings-comprehensions-files',
    number: 8,
    trackId: 'applied',
    title: 'Comprehensions & File I/O',
    subtitle: 'Transform data concisely with comprehensions and process real CSV files.',
    projectTitle: 'CSV Expense Report Parser',
    estimatedMinutes: 25,
    tags: ['comprehensions', 'csv', 'with open()', 'files'],
    featuredTab: 'console',
    files: {
      'expenses.csv': `date,category,description,amount
2026-01-03,Groceries,Fresh Market,64.50
2026-01-05,Transit,Metro Pass,45.00
2026-01-08,Groceries,Corner Bakery,18.25
2026-01-12,Utilities,Fiber Internet,59.99
2026-01-15,Transit,Airport Train,22.50
2026-01-19,Dining,Noodle House,31.40
2026-01-22,Groceries,Farmers Co-op,42.75
`,
    },
    sections: [
      {
        heading: 'List & Dict Comprehensions',
        paragraphs: [
          'Comprehensions express filtering and transformation in a single readable expression: [transform(x) for x in items if condition(x)]. They replace repetitive append-in-a-loop boilerplate.',
        ],
        example: {
          title: 'Filtering & Summarizing with Comprehensions',
          description: 'Filter high-value transactions and compute totals concisely.',
          code: `amounts = [12.5, 64.0, 8.9, 120.0, 45.5]
large = [a for a in amounts if a >= 40]
taxed = [round(a * 1.08, 2) for a in large]
print("Large items:", large)
print("With 8% tax:", taxed)`,
        },
      },
      {
        heading: 'Safe File I/O with Context Managers',
        paragraphs: [
          'Always open files using a with statement (with open("expenses.csv", encoding="utf-8") as f:). Python guarantees the file is closed automatically even if an exception occurs.',
          'Python’s standard csv.DictReader parses each CSV row into a dictionary keyed by header names. Check the Files tab in the Output Drawer to inspect expenses.csv loaded in this workspace!',
        ],
        callout: {
          kind: 'tip',
          title: 'CSV Values Are Always Strings',
          body: 'csv.DictReader reads numeric columns like row["amount"] as strings ("64.50"). Convert them with float(row["amount"]) before adding.',
        },
      },
    ],
    challenge: {
      title: 'Build a CSV Expense Report Parser',
      summary:
        'Read expenses.csv from the workspace filesystem, aggregate spending by category, and write a clean summary report file.',
      requirements: [
        'Write summarize_expenses(filename) using csv.DictReader that returns a dictionary mapping each category -> total amount rounded to 2 decimal places.',
        'Write export_summary(summary, output_filename) that writes lines formatted as "<category>: $<amount:.2f>" sorted alphabetically by category name, and returns the number of lines written.',
      ],
      starterCode: `import csv


def summarize_expenses(filename):
    # Read CSV rows with csv.DictReader and sum amounts per category
    pass


def export_summary(summary, output_filename):
    # Write sorted "<category>: $<amount:.2f>" lines to output_filename
    pass


totals = summarize_expenses("expenses.csv")
print("Category totals:", totals)
written = export_summary(totals, "report.txt")
print(f"Wrote {written} lines to report.txt (check the Files tab!)")
`,
      solutionCode: `import csv


def summarize_expenses(filename):
    totals = {}
    with open(filename, mode="r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            cat = row["category"].strip()
            amount = float(row["amount"])
            totals[cat] = totals.get(cat, 0.0) + amount
    return {cat: round(val, 2) for cat, val in totals.items()}


def export_summary(summary, output_filename):
    lines = [f"{cat}: \${summary[cat]:.2f}" for cat in sorted(summary)]
    with open(output_filename, mode="w", encoding="utf-8") as f:
        f.write("\\n".join(lines) + ("\\n" if lines else ""))
    return len(lines)


totals = summarize_expenses("expenses.csv")
print("Category totals:", totals)
written = export_summary(totals, "report.txt")
print(f"Wrote {written} lines to report.txt (check the Files tab!)")
`,
      hints: [
        'Open the CSV with `with open(filename, "r", encoding="utf-8", newline="") as f:` and iterate over `csv.DictReader(f)`.',
        'Accumulate `totals[cat] = totals.get(cat, 0.0) + float(row["amount"])`, then round each final value with a dict comprehension.',
        'In export_summary, sort keys with `sorted(summary)`, format each line as `f"{cat}: ${summary[cat]:.2f}"`, write them joined by "\\n", and return `len(lines)`.',
      ],
      tests: [
        {
          name: 'summarize_expenses accurately aggregates expenses.csv',
          testCode: `totals = summarize_expenses("expenses.csv")
assert totals["Groceries"] == 125.5, f"Got {totals.get('Groceries')}"
assert totals["Transit"] == 67.5
assert totals["Utilities"] == 59.99
assert totals["Dining"] == 31.4`,
        },
        {
          name: 'export_summary writes sorted formatted lines and returns line count',
          testCode: `count = export_summary({"Transit": 10.5, "Dining": 4.0}, "test_out.txt")
assert count == 2
with open("test_out.txt", encoding="utf-8") as f:
    lines = [l.strip() for l in f if l.strip()]
assert lines == ["Dining: $4.00", "Transit: $10.50"], f"Got {lines}"`,
        },
      ],
    },
  },
  {
    id: 'exceptions-and-validation',
    number: 9,
    trackId: 'applied',
    title: 'Exceptions & Defensive Validation',
    subtitle: 'Catch specific failures gracefully, raise custom errors, and validate real input.',
    projectTitle: 'Resilient User Registration Validator',
    estimatedMinutes: 20,
    tags: ['try/except', 'raise', 'custom exceptions', 'validation'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'Handling Errors Deliberately',
        paragraphs: [
          'Robust programs expect messy input — malformed numbers, missing keys, or invalid formats. Wrapping risky operations in try / except lets your code recover gracefully instead of crashing.',
          'Always catch the narrowest exception type possible (such as ValueError or KeyError) rather than a bare except:, which hides typos and real bugs.',
        ],
        bullets: [
          'try: run code that might fail',
          'except ValueError as err: recover from a specific expected error',
          'else: runs only when no exception occurred',
          'finally: always runs (great for cleanup)',
        ],
        example: {
          title: 'Safe Parsing with Specific Exceptions',
          description: 'Parse a mixed list of strings without crashing on bad entries.',
          code: `raw_ports = ["80", "443", "abc", "8080", ""]
valid_ports = []

for raw in raw_ports:
    try:
        port = int(raw)
    except ValueError:
        print(f"Skipping invalid port: {raw!r}")
    else:
        valid_ports.append(port)

print("Valid ports:", valid_ports)`,
        },
      },
      {
        heading: 'Custom Exception Classes',
        paragraphs: [
          'Defining a custom exception like class ValidationError(ValueError): makes error handling self-documenting and allows callers to catch domain validation errors cleanly.',
        ],
      },
    ],
    challenge: {
      title: 'Build a Resilient Registration Validator',
      summary:
        'Define a custom ValidationError and validate registration records so invalid data is caught cleanly with clear error messages.',
      requirements: [
        'Define `class ValidationError(ValueError): pass`.',
        'Write validate_registration(username, email, age_text) that checks: (1) username stripped is 3–20 chars and alphanumeric/underscore only, (2) email contains exactly one "@" with non-empty text before it and a "." after "@", (3) age_text parses to an int between 13 and 120 inclusive.',
        'If any check fails, raise ValidationError with a descriptive message. Otherwise return {"username": clean_username, "email": clean_email.lower(), "age": age_int}.',
        'Write validate_batch(records) taking a list of (username, email, age_text) tuples and returning {"valid": [...], "errors": [...] } without crashing on bad rows.',
      ],
      starterCode: `class ValidationError(ValueError):
    pass


def validate_registration(username, email, age_text):
    # Validate username, email, and age_text; raise ValidationError on invalid input
    pass


def validate_batch(records):
    # Return {"valid": [...], "errors": [...]} catching ValidationError per record
    pass


sample_rows = [
    ("ada_dev", "Ada@Example.com", "28"),
    ("x", "bad-email", "19"),
    ("sam_99", "sam@site.org", "not_a_number"),
]
print(validate_batch(sample_rows))
`,
      solutionCode: `class ValidationError(ValueError):
    pass


def validate_registration(username, email, age_text):
    clean_user = username.strip()
    if not (3 <= len(clean_user) <= 20) or not all(ch.isalnum() or ch == "_" for ch in clean_user):
        raise ValidationError(f"Invalid username: {username!r}")

    clean_email = email.strip().lower()
    parts = clean_email.split("@")
    if len(parts) != 2 or not parts[0] or "." not in parts[1] or parts[1].startswith(".") or parts[1].endswith("."):
        raise ValidationError(f"Invalid email: {email!r}")

    try:
        age = int(str(age_text).strip())
    except ValueError as exc:
        raise ValidationError(f"Age must be an integer, got {age_text!r}") from exc

    if not (13 <= age <= 120):
        raise ValidationError(f"Age out of valid range (13-120): {age}")

    return {"username": clean_user, "email": clean_email, "age": age}


def validate_batch(records):
    valid = []
    errors = []
    for record in records:
        try:
            valid.append(validate_registration(*record))
        except ValidationError as err:
            errors.append(str(err))
    return {"valid": valid, "errors": errors}


sample_rows = [
    ("ada_dev", "Ada@Example.com", "28"),
    ("x", "bad-email", "19"),
    ("sam_99", "sam@site.org", "not_a_number"),
]
print(validate_batch(sample_rows))
`,
      hints: [
        'Validate username with `3 <= len(clean_user) <= 20` and `all(ch.isalnum() or ch == "_" for ch in clean_user)`.',
        'Split email on "@": valid emails have `len(parts) == 2`, non-empty `parts[0]`, and `"." in parts[1]`.',
        'Wrap `int(age_text)` in `try / except ValueError:` and raise `ValidationError(...)`, then check `13 <= age <= 120`.',
      ],
      tests: [
        {
          name: 'Valid registration returns normalized dictionary',
          testCode: `res = validate_registration(" ada_01 ", "Ada@Example.COM", "21")
assert res == {"username": "ada_01", "email": "ada@example.com", "age": 21}`,
        },
        {
          name: 'Invalid username, email, or age raises ValidationError',
          testCode: `for bad in [("ab", "a@b.com", "20"), ("good_user", "missing_at.com", "20"), ("good_user", "a@b.com", "abc"), ("good_user", "a@b.com", "10")]:
    raised = False
    try:
        validate_registration(*bad)
    except ValidationError:
        raised = True
    assert raised, f"Expected ValidationError for {bad}"`,
        },
        {
          name: 'validate_batch separates valid items and error messages',
          testCode: `batch = validate_batch([("ok_user", "ok@test.io", "30"), ("no", "bad", "15"), ("alex_2", "a@b.org", "18")])
assert len(batch["valid"]) == 2
assert len(batch["errors"]) == 1`,
        },
      ],
    },
  },
  {
    id: 'oop-and-dataclasses',
    number: 10,
    trackId: 'applied',
    title: 'Object-Oriented Design & Dataclasses',
    subtitle: 'Model real-world entities cleanly using classes, methods, properties, and @dataclass.',
    projectTitle: 'Inventory & Shopping Cart Engine',
    estimatedMinutes: 25,
    tags: ['class', '@dataclass', 'methods', 'encapsulation'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'When Classes Shine',
        paragraphs: [
          'When data and the behaviors that maintain its invariants belong together — like a shopping cart, bank ledger, or game entity — bundling them in a class prevents inconsistent state.',
          'Python’s @dataclass decorator automatically generates __init__, __repr__, and equality comparisons for data-holding classes, removing repetitive boilerplate. Notice that dataclass fields list their type (like `name: str`) so Python knows which attributes to build.',
        ],
        example: {
          title: 'Dataclasses + Methods Working Together',
          description: 'Use @dataclass for crisp records and a class to manage state transitions.',
          code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Product:
    sku: str
    name: str
    unit_price: float

laptop = Product("LP-01", "Ultrabook 14", 999.0)
mouse = Product("MS-02", "Wireless Mouse", 39.5)
print(laptop)
print("Same product?", laptop == Product("LP-01", "Ultrabook 14", 999.0))`,
        },
      },
      {
        heading: 'Protecting Invariants',
        paragraphs: [
          'Good object methods enforce rules automatically: rejecting negative quantities, merging duplicate SKUs cleanly, and removing an item if its quantity drops to zero.',
        ],
      },
    ],
    challenge: {
      title: 'Build an Inventory & Shopping Cart Engine',
      summary:
        'Design an immutable Product dataclass and a ShoppingCart class that tracks quantities, computes subtotals, and supports discount coupons.',
      requirements: [
        'Define `@dataclass(frozen=True)` class `Product` with fields `sku: str`, `name: str`, and `price: float`.',
        'Define class `ShoppingCart` with methods: `add(product, qty=1)` (raises ValueError if qty <= 0; accumulates qty if SKU already exists), `remove(sku, qty=1)` (decrements qty, removing the SKU if remaining <= 0; raises KeyError if SKU not in cart), `item_count()` (total units across all SKUs), and `total(discount_pct=0.0)` (total cost after percentage discount, rounded to 2 decimals).',
      ],
      starterCode: `from dataclasses import dataclass


@dataclass(frozen=True)
class Product:
    sku: str
    name: str
    price: float


class ShoppingCart:
    def __init__(self) -> None:
        self._items: dict[str, tuple[Product, int]] = {}

    def add(self, product: Product, qty: int = 1) -> None:
        pass

    def remove(self, sku: str, qty: int = 1) -> None:
        pass

    def item_count(self) -> int:
        pass

    def total(self, discount_pct: float = 0.0) -> float:
        pass


cart = ShoppingCart()
book = Product("BK-1", "Python Craft", 32.0)
mug = Product("MG-2", "Ceramic Mug", 14.5)
cart.add(book, 2)
cart.add(mug, 1)
print("Items:", cart.item_count(), "Total:", cart.total())
print("With 10% off:", cart.total(discount_pct=10))
`,
      solutionCode: `from dataclasses import dataclass


@dataclass(frozen=True)
class Product:
    sku: str
    name: str
    price: float


class ShoppingCart:
    def __init__(self) -> None:
        self._items: dict[str, tuple[Product, int]] = {}

    def add(self, product: Product, qty: int = 1) -> None:
        if qty <= 0:
            raise ValueError("Quantity must be positive")
        if product.sku in self._items:
            existing_product, existing_qty = self._items[product.sku]
            self._items[product.sku] = (existing_product, existing_qty + qty)
        else:
            self._items[product.sku] = (product, qty)

    def remove(self, sku: str, qty: int = 1) -> None:
        if sku not in self._items:
            raise KeyError(f"SKU not in cart: {sku}")
        product, existing_qty = self._items[sku]
        remaining = existing_qty - qty
        if remaining <= 0:
            del self._items[sku]
        else:
            self._items[sku] = (product, remaining)

    def item_count(self) -> int:
        return sum(qty for _, qty in self._items.values())

    def total(self, discount_pct: float = 0.0) -> float:
        subtotal = sum(prod.price * qty for prod, qty in self._items.values())
        discounted = subtotal * (1 - discount_pct / 100.0)
        return round(discounted, 2)


cart = ShoppingCart()
book = Product("BK-1", "Python Craft", 32.0)
mug = Product("MG-2", "Ceramic Mug", 14.5)
cart.add(book, 2)
cart.add(mug, 1)
print("Items:", cart.item_count(), "Total:", cart.total())
print("With 10% off:", cart.total(discount_pct=10))
`,
      hints: [
        'Store entries keyed by product.sku in `self._items`, updating `(product, existing_qty + qty)` when already present.',
        'In `remove`, raise `KeyError` if `sku not in self._items`; delete the key if `existing_qty - qty <= 0`.',
        'In `total`, compute `subtotal = sum(p.price * q for p, q in self._items.values())` and multiply by `(1 - discount_pct / 100.0)` before rounding.',
      ],
      tests: [
        {
          name: 'Adding items accumulates quantities and calculates totals',
          testCode: `c = ShoppingCart()
p1 = Product("A", "Keyboard", 75.0)
p2 = Product("B", "Cable", 10.0)
c.add(p1, 1)
c.add(p2, 2)
c.add(p1, 1)
assert c.item_count() == 4
assert c.total() == 170.0
assert c.total(discount_pct=10) == 153.0`,
        },
        {
          name: 'Removing items decrements or deletes SKU cleanly',
          testCode: `c = ShoppingCart()
p = Product("X", "Notebook", 12.0)
c.add(p, 3)
c.remove("X", 2)
assert c.item_count() == 1
c.remove("X", 5)
assert c.item_count() == 0
assert c.total() == 0.0`,
        },
        {
          name: 'Invalid qty or unknown SKU raises ValueError / KeyError',
          testCode: `c = ShoppingCart()
try:
    c.add(Product("Y", "Pen", 2.0), 0)
    assert False, "Expected ValueError"
except ValueError:
    pass
try:
    c.remove("NOPE")
    assert False, "Expected KeyError"
except KeyError:
    pass`,
        },
      ],
    },
  },
  {
    id: 'algorithms-and-recursion',
    number: 11,
    trackId: 'applied',
    title: 'Recursion, Search & Algorithms',
    subtitle: 'Solve hierarchical problems recursively and search sorted data in logarithmic time.',
    projectTitle: 'Binary Search & Nested Directory Explorer',
    estimatedMinutes: 25,
    tags: ['recursion', 'binary search', 'complexity', 'trees'],
    featuredTab: 'visualizer',
    sections: [
      {
        heading: 'Divide and Conquer: Binary Search',
        paragraphs: [
          'Linear search checks every element one by one — taking up to 1,000,000 checks on a million-item list. When data is sorted, binary search halves the remaining search window on every step, finishing in at most 20 checks (O(log n)).',
        ],
        example: {
          title: 'Trace Binary Search Step-by-Step',
          description: 'Click Step Trace to watch low, mid, and high narrow down on target 42.',
          code: `def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

data = [4, 9, 15, 23, 31, 42, 58, 71, 88]
print("Index of 42:", binary_search(data, 42))`,
        },
      },
      {
        heading: 'Recursion on Nested Structures',
        paragraphs: [
          'Recursion shines on tree-like data such as file folders, JSON documents, or organization charts, where the depth is unknown ahead of time. Every recursive function needs a base case (non-recursive stop) and a recursive step that shrinks the problem.',
        ],
      },
    ],
    challenge: {
      title: 'Binary Search & Recursive File Size Explorer',
      summary:
        'Implement iterative binary search and a recursive function that sums file sizes inside an arbitrarily nested folder tree.',
      requirements: [
        'Write `binary_search(sorted_items, target)` returning the index of `target` in `sorted_items`, or `-1` if not found.',
        'Write `total_size(node)` where a file is represented as an `int` (bytes) and a folder is a `dict` mapping names to either ints or nested folder dicts. Return the total byte size of all files inside.',
      ],
      starterCode: `def binary_search(sorted_items, target):
    # Return the index of target in sorted_items, or -1 if absent
    pass


def total_size(node):
    # Recursively sum all integer file sizes inside nested folder dicts
    pass


tree = {
    "README.md": 1200,
    "src": {
        "main.py": 3400,
        "utils": {"helpers.py": 1800, "math.py": 950},
    },
    "empty_dir": {},
}
print("Search 31:", binary_search([5, 12, 19, 31, 44, 60], 31))
print("Total bytes:", total_size(tree))
`,
      solutionCode: `def binary_search(sorted_items, target):
    low = 0
    high = len(sorted_items) - 1
    while low <= high:
        mid = (low + high) // 2
        guess = sorted_items[mid]
        if guess == target:
            return mid
        if guess < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1


def total_size(node):
    if isinstance(node, int):
        return node
    return sum(total_size(child) for child in node.values())


tree = {
    "README.md": 1200,
    "src": {
        "main.py": 3400,
        "utils": {"helpers.py": 1800, "math.py": 950},
    },
    "empty_dir": {},
}
print("Search 31:", binary_search([5, 12, 19, 31, 44, 60], 31))
print("Total bytes:", total_size(tree))
`,
      hints: [
        'For binary_search, maintain low = 0 and high = len(sorted_items) - 1, looping while low <= high.',
        'For total_size, your base case is `if isinstance(node, int): return node`.',
        'In the recursive case (a dict), return `sum(total_size(child) for child in node.values())`.',
      ],
      tests: [
        {
          name: 'binary_search finds first, middle, last, and missing items',
          testCode: `arr = [2, 7, 14, 21, 35, 50]
assert binary_search(arr, 2) == 0
assert binary_search(arr, 21) == 3
assert binary_search(arr, 50) == 5
assert binary_search(arr, 99) == -1
assert binary_search([], 5) == -1`,
        },
        {
          name: 'total_size handles deeply nested directories and empty folders',
          testCode: `sample = {"a": 10, "b": {"c": 20, "d": {"e": 30}}, "empty": {}}
assert total_size(sample) == 60
assert total_size(42) == 42
assert total_size({}) == 0`,
        },
      ],
    },
  },
  {
    id: 'modern-python-patterns',
    number: 12,
    trackId: 'applied',
    title: 'Modern Python: Generators, Decorators & Pattern Matching',
    subtitle: 'Write expressive, memory-efficient Python using yield, @decorators, type hints, and match/case.',
    projectTitle: 'Streaming Server Log Pipeline',
    estimatedMinutes: 30,
    tags: ['generators', 'decorators', 'match/case', 'type hints'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'Lazy Pipelines with Generators (yield)',
        paragraphs: [
          'A generator function produces items one at a time using yield instead of loading an entire dataset into a list in memory. Chaining generators creates clean streaming pipelines capable of handling millions of log lines.',
        ],
        example: {
          title: 'Streaming Generator + Structural Pattern Matching',
          description: 'Parse structured events lazily using yield and match/case.',
          code: `def parse_events(lines):
    for line in lines:
        parts = line.strip().split("|")
        match parts:
            case ["ERROR", service, msg]:
                yield {"severity": "high", "service": service, "msg": msg}
            case ["WARN", service, msg]:
                yield {"severity": "medium", "service": service, "msg": msg}
            case _:
                continue

raw = [
    "INFO|auth|login ok",
    "WARN|cache|eviction spike",
    "ERROR|payments|gateway timeout",
]
for alert in parse_events(raw):
    print(alert)`,
        },
      },
      {
        heading: 'Decorators: Wrapping Behavior Cleanly',
        paragraphs: [
          'A decorator is a function that takes another function and returns an enhanced wrapper function. Decorators power caching (@lru_cache), logging, timing, and web route registration (@app.get("/...")) in the next track!',
        ],
        callout: {
          kind: 'tip',
          title: 'Preserve Metadata with @functools.wraps',
          body: 'Using @wraps(func) inside your decorator preserves the original function’s __name__ and docstring, which helps debuggers and frameworks inspect your code.',
        },
      },
    ],
    challenge: {
      title: 'Build a Streaming Log Pipeline & Call Counter Decorator',
      summary:
        'Combine a generator function, structural pattern matching (match/case), and a custom decorator.',
      requirements: [
        'Write a generator function `stream_errors(lines)` that yields `(service, message)` tuples only for lines formatted as `"ERROR:<service>:<message>"` (stripping whitespace). Ignore INFO/WARN/malformed lines.',
        'Write a decorator `count_calls(func)` that wraps `func` (preserving `__name__` with `@functools.wraps`) and tracks how many times it has been called on an attribute `wrapper.calls` starting at `0`.',
      ],
      starterCode: `from functools import wraps
from typing import Iterator


def stream_errors(lines: list[str]) -> Iterator[tuple[str, str]]:
    # Yield (service, message) for each "ERROR:<service>:<message>" line
    pass


def count_calls(func):
    # Decorator that increments wrapper.calls on each invocation
    pass


@count_calls
def format_alert(service: str, message: str) -> str:
    return f"[{service.upper()}] {message}"


logs = [
    "INFO:web:Server started",
    "ERROR:db:Connection refused",
    "WARN:cache:Slow lookup",
    "ERROR:auth:Invalid token",
]

for svc, msg in stream_errors(logs):
    print(format_alert(svc, msg))

print("Alerts formatted:", format_alert.calls)
`,
      solutionCode: `from functools import wraps
from typing import Iterator


def stream_errors(lines: list[str]) -> Iterator[tuple[str, str]]:
    for line in lines:
        parts = [p.strip() for p in line.split(":", 2)]
        match parts:
            case ["ERROR", service, message] if service and message:
                yield (service, message)
            case _:
                continue


def count_calls(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)

    wrapper.calls = 0
    return wrapper


@count_calls
def format_alert(service: str, message: str) -> str:
    return f"[{service.upper()}] {message}"


logs = [
    "INFO:web:Server started",
    "ERROR:db:Connection refused",
    "WARN:cache:Slow lookup",
    "ERROR:auth:Invalid token",
]

for svc, msg in stream_errors(logs):
    print(format_alert(svc, msg))

print("Alerts formatted:", format_alert.calls)
`,
      hints: [
        'Split each line with `line.split(":", 2)` so colons inside the message text stay intact.',
        'Use `yield (service, message)` inside `stream_errors` so it returns a lazy generator rather than building a list.',
        'In `count_calls`, define `wrapper(*args, **kwargs)` decorated with `@wraps(func)`, set `wrapper.calls = 0` before returning `wrapper`, and increment `wrapper.calls += 1` inside.',
      ],
      tests: [
        {
          name: 'stream_errors returns a lazy generator yielding parsed error tuples',
          testCode: `import inspect
gen = stream_errors(["INFO:a:ok", "ERROR:db:timeout:500", "ERROR:api:bad input", "MALFORMED"])
assert inspect.isgenerator(gen), "stream_errors must be a generator function using yield"
assert list(gen) == [("db", "timeout:500"), ("api", "bad input")]`,
        },
        {
          name: 'count_calls counts invocations and preserves function name',
          testCode: `@count_calls
def add(a, b):
    return a + b

assert add.__name__ == "add", "Use @wraps(func) to preserve __name__"
assert add.calls == 0
assert add(2, 3) == 5
assert add(4, 5) == 9
assert add.calls == 2`,
        },
      ],
    },
  },
];
