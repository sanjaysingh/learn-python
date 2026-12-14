import type { Lesson } from '../../types/curriculum';

export const FOUNDATIONS_LESSONS: Lesson[] = [
  {
    id: 'first-steps-variables-math',
    number: 1,
    trackId: 'foundations',
    title: 'First Steps: print(), Variables & Math',
    subtitle: 'Display output, store values in variables, and do arithmetic with Python.',
    projectTitle: 'Trip & Temperature Calculator',
    estimatedMinutes: 20,
    tags: ['print()', 'variables', 'int', 'float', 'math'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'Displaying Output with print()',
        paragraphs: [
          'Every Python program runs from top to bottom, one line at a time. The built-in `print()` command displays text or numbers in the Console below.',
          'Text must be wrapped in quotes (`"..."` or `\'...\'`). Numbers are written without quotes so Python knows it can do math with them. Lines starting with `#` are comments — notes for humans that Python ignores.',
        ],
        example: {
          title: 'Say Hello',
          description: 'Print two lines of text and watch them appear in the Console.',
          code: `# Lines starting with # are comments
print("Hello, Python!")
print("My first program is running.")`,
        },
        examples: [
          {
            title: 'Print a Number and a Sum',
            description: 'Numbers have no quotes. Python can add or multiply them right inside print().',
            code: `print(7)
print(2 + 3)
print("Minutes in 2 hours:", 2 * 60)`,
          },
        ],
      },
      {
        heading: 'Storing a Value, Then Calculating with It',
        paragraphs: [
          'A variable is a labeled box that holds a value so you can reuse it. Create one with `=`, like `laps = 4`. The name goes on the left and the value on the right. Print a variable by writing its name **without** quotes — quotes would print the name itself.',
          'After a number is stored, calculate with it and save the answer in a new variable. Operators: `+` add, `-` subtract, `*` multiply, `/` divide, `//` drop the decimal, `%` remainder, `**` exponent. `round(number, 2)` keeps two digits after the decimal.',
        ],
        bullets: [
          '`str`: text inside quotes like `"Maya"`',
          '`int`: whole numbers like `42` or `4`',
          '`float`: decimal numbers like `1.5` or `22.5`',
          '`/` always gives a decimal (`7 / 2` is `3.5`), while `//` drops the decimal (`7 // 2` is `3`)',
        ],
        callout: {
          kind: 'tip',
          title: 'Choosing Clear Variable Names',
          body: 'Use lowercase letters with underscores (`total_km`, `unit_price`). Variable names cannot contain spaces or start with a digit.',
        },
        example: {
          title: 'Store Values and Multiply',
          description: 'Give a runner a name and a lap length, then multiply to get the total distance.',
          code: `runner_name = "Maya"
lap_km = 1.5
laps = 4
total_km = lap_km * laps

print("Runner:", runner_name)
print("Total distance (km):", total_km)`,
        },
        examples: [
          {
            title: 'Divide, Then a Short Formula',
            description:
              'Turn minutes into hours with `/`, then convert 18 C with the same style of formula the challenge uses — different numbers, so you still get to write it yourself.',
            code: `minutes = 90
hours = minutes / 60
print("Hours:", hours)

celsius = 18
# * 9 / 5 scales the gap; + 32 moves freezing from 0 to 32
fahrenheit = round(celsius * 9 / 5 + 32, 2)
print("18 C in Fahrenheit:", fahrenheit)`,
          },
        ],
      },
    ],
    challenges: [
      {
        id: 'first-steps-variables-math-1',

      title: 'Build a Trip & Temperature Calculator',
      summary:
        'Use variables, arithmetic, and `print()` to compute travel time and convert a Celsius temperature into Fahrenheit.',
      requirements: [
        'Keep `distance_km = 150` and `speed_kmh = 60`, then compute `travel_hours` (`distance_km / speed_kmh`).',
        'Keep `celsius = 22.5`, then compute `fahrenheit` using `celsius * 9 / 5 + 32` rounded to 2 decimal places with `round(..., 2)`.',
        'Use `print()` to display both `travel_hours` and `fahrenheit` in the Console.',
      ],
      starterCode: `# Part 1: Trip duration
distance_km = 150
speed_kmh = 60
travel_hours = 0  # Replace 0 with the calculation

# Part 2: Celsius to Fahrenheit
celsius = 22.5
fahrenheit = 0  # Replace 0 with round(celsius * 9 / 5 + 32, 2)

# Part 3: Print both results
print("Travel hours:", travel_hours)
print("Fahrenheit:", fahrenheit)
`,
      solutionCode: `# Part 1: Trip duration
distance_km = 150
speed_kmh = 60
travel_hours = distance_km / speed_kmh

# Part 2: Celsius to Fahrenheit
celsius = 22.5
fahrenheit = round(celsius * 9 / 5 + 32, 2)

# Part 3: Print both results
print("Travel hours:", travel_hours)
print("Fahrenheit:", fahrenheit)
`,
      hints: [
        'Divide `distance_km` by `speed_kmh` using `/` so `travel_hours` equals `2.5`.',
        'For Fahrenheit, compute `celsius * 9 / 5 + 32` and wrap it in `round(..., 2)`.',
        'Verify your `print(...)` lines display both calculated numbers when you click Run.',
      ],
      tests: [
        {
          name: 'travel_hours is calculated accurately (2.5)',
          testCode: `assert "travel_hours" in globals(), "Define a variable named travel_hours"
assert travel_hours == 2.5, f"Expected 2.5, got {travel_hours}"`,
        },
        {
          name: 'fahrenheit converts 22.5 C to 72.5 F',
          testCode: `assert "fahrenheit" in globals(), "Define a variable named fahrenheit"
assert fahrenheit == 72.5, f"Expected 72.5, got {fahrenheit}"`,
        },
        {
          name: 'Both results are printed to the Console',
          testCode: `assert "2.5" in __stdout__, "Print travel_hours (2.5) to the Console"
assert "72.5" in __stdout__, "Print fahrenheit (72.5) to the Console"`,
        },
      ],
    
      },
      {
        id: "first-steps-variables-math-2",
        title: "Build a Snack Receipt",
        summary:
          "Multiply a price by a quantity, add sales tax, and print the subtotal, tax, and total.",
        requirements: [
          "Keep `item_price = 3.50`, `quantity = 4`, and `tax_rate = 0.08`.",
          "Compute `subtotal = item_price * quantity`, then `tax = round(subtotal * tax_rate, 2)`.",
          "Compute `total = round(subtotal + tax, 2)` and print subtotal, tax, and total.",
        ],
        starterCode: `item_price = 3.50
quantity = 4
tax_rate = 0.08

subtotal = 0  # Replace 0 with item_price * quantity
tax = 0       # Replace 0 with round(subtotal * tax_rate, 2)
total = 0     # Replace 0 with round(subtotal + tax, 2)

print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)
`,
        solutionCode: `item_price = 3.50
quantity = 4
tax_rate = 0.08

subtotal = item_price * quantity
tax = round(subtotal * tax_rate, 2)
total = round(subtotal + tax, 2)

print("Subtotal:", subtotal)
print("Tax:", tax)
print("Total:", total)
`,
        hints: [
          "Multiply with `*` so `subtotal` becomes `14.0`.",
          "`tax = round(subtotal * tax_rate, 2)` keeps the cents at two decimal places.",
          "Add the pieces with `total = round(subtotal + tax, 2)`, then print all three names.",
        ],
        tests: [
        {
          name: "subtotal, tax, and total use the receipt formula",
          testCode: `assert subtotal == 14.0, f"Expected subtotal 14.0, got {subtotal}"
assert tax == 1.12, f"Expected tax 1.12, got {tax}"
assert total == 15.12, f"Expected total 15.12, got {total}"`,
        },
        {
          name: "The receipt prints the total",
          testCode: `assert "15.12" in __stdout__, "Print the total (15.12) to the Console"`,
        }
        ],
      }
    ],
  },
  {
    id: 'strings-formatting-input',
    number: 2,
    trackId: 'foundations',
    title: 'Strings, f-Strings & User Input',
    subtitle: 'Clean up text, format crisp messages with f-strings, and read live input.',
    projectTitle: 'Interactive Score Report',
    estimatedMinutes: 20,
    tags: ['str', 'f-strings', 'input()', 'int()', 'float()'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'Cleaning Text, Then Dropping It into a Sentence',
        paragraphs: [
          'Strings come with handy built-in methods. `.strip()` removes extra spaces at the edges, `.lower()` and `.upper()` change case, and `.title()` capitalizes each word. Try the first example before worrying about sentences.',
          'To insert variables inside a sentence, put the letter `f` right before the opening quote — an **f-string** — and place names inside curly braces `{ }`. Adding `:.1f` inside the braces keeps 1 digit after the decimal.',
        ],
        example: {
          title: 'Strip Spaces and Fix Capitalization',
          description: 'Clean a messy name with .strip() and .title(), then print the before and after.',
          code: `raw_name = "  maya  "
print("Raw:  ", raw_name)
print("Strip:", raw_name.strip())
print("Title:", raw_name.strip().title())`,
        },
        examples: [
          {
            title: 'Insert a Name with an f-String',
            description: 'The f before the quote lets {name} and {points:.1f} fill in at runtime.',
            code: `name = "Maya"
points = 45.5
print(f"Student: {name}")
print(f"Points: {points:.1f}")`,
          },
          {
            title: 'Build a One-Line Score',
            description: 'Combine a cleaned name, a division, and :.1f into one result line.',
            code: `raw_name = "  maya  "
clean_name = raw_name.strip().title()
score = 45
total = 50
percent = (score / total) * 100

print(f"Student: {clean_name}")
print(f"Result: {score}/{total} ({percent:.1f}%)")`,
          },
        ],
      },
      {
        heading: 'Reading User Input & Converting Types',
        paragraphs: [
          'The `input()` function reads one line of text. It **always** returns text (`str`), even when the person typed digits. Convert with `int(...)` for whole numbers or `float(...)` before you do math.',
          'In PyCraft, those lines are already filled in under **Program Inputs (stdin)** in the Console tab — one value per line. The first example reads a name only. The second reads a number and converts it.',
        ],
        callout: {
          kind: 'pitfall',
          title: 'Text "10" Is Not the Number 10',
          body: 'Adding two strings joins them side-by-side (`"10" + "5"` gives `"105"`). Convert with `int("10") + int("5")` or `float(...)` to get `15`.',
        },
        example: {
          title: 'Read a Name',
          description: 'Program Inputs already contains a name with extra spaces. strip() and title() clean it.',
          stdin: '  alex  ',
          code: `raw_name = input("Name: ")
name = raw_name.strip().title()
print(f"Hello, {name}")`,
        },
        examples: [
          {
            title: 'Read a Number and Add to It',
            description: 'input() still returns text. float() turns "40" into a number you can add to.',
            stdin: '40',
            code: `raw_points = input("Points: ")
points = float(raw_points)
print("As a number:", points)
print("Plus five:", points + 5)`,
          },
        ],
      },
    ],
    challenges: [
      {
        id: 'strings-formatting-input-1',

      title: 'Build an Interactive Score Report',
      summary:
        'Read a name, earned points, and total points from `input()`, calculate the percentage, and format a clean one-line report.',
      requirements: [
        'Read three lines using `input()`: `name` (strip extra spaces with `.strip()`), `earned` (convert with `float()`), and `possible` (convert with `float()`).',
        'Calculate `percent = (earned / possible) * 100`.',
        'Build a string variable named `report` using an f-string in the exact format: `"<name>: <earned>/<possible> (<percent>%)"` where `earned` and `possible` are formatted with `:.0f` (or `int`) and `percent` has 1 decimal place (`:.1f`), e.g. `"Alex: 45/50 (90.0%)"`.',
        'Print `report` to the Console.',
      ],
      defaultStdin: 'Alex\n45\n50',
      starterCode: `# Three input lines are pre-filled in Program Inputs (stdin):
# Line 1: name, Line 2: earned points, Line 3: possible points
name = input().strip()
earned = float(input())
possible = float(input())

# Calculate percent and build the report string:
percent = 0.0
report = ""

print(report)
`,
      solutionCode: `# Three input lines are pre-filled in Program Inputs (stdin):
# Line 1: name, Line 2: earned points, Line 3: possible points
name = input().strip()
earned = float(input())
possible = float(input())

percent = (earned / possible) * 100
report = f"{name}: {earned:.0f}/{possible:.0f} ({percent:.1f}%)"

print(report)
`,
      hints: [
        'Compute `percent = (earned / possible) * 100`.',
        'Inside an f-string, `{percent:.1f}` displays exactly one digit after the decimal point (e.g., `90.0` or `66.7`).',
        'Put it together: `report = f"{name}: {earned:.0f}/{possible:.0f} ({percent:.1f}%)"` and then `print(report)`.',
      ],
      tests: [
        {
          name: 'Formats the default input (Alex, 45, 50) accurately',
          testCode: `env = _run_with_inputs(["Alex", "45", "50"])
assert env.get("report") == "Alex: 45/50 (90.0%)", f"Expected 'Alex: 45/50 (90.0%)', got {env.get('report')!r}"
assert "Alex: 45/50 (90.0%)" in env["__stdout__"], "Make sure to print(report)"`,
        },
        {
          name: 'Trims whitespace and rounds repeating decimals to 1 decimal place',
          testCode: `env = _run_with_inputs(["  Jordan  ", "2", "3"])
assert env.get("report") == "Jordan: 2/3 (66.7%)", f"Got {env.get('report')!r}"`,
        },
        {
          name: 'Works dynamically for different inputs (not hardcoded)',
          hidden: true,
          testCode: `env = _run_with_inputs(["Sam", "18", "20"])
assert env.get("report") == "Sam: 18/20 (90.0%)", f"Got {env.get('report')!r}"`,
        },
      ],
    
      },
      {
        id: "strings-formatting-input-2",
        title: "Clean a Name Badge",
        summary:
          "Strip extra spaces, fix capitalization, and build a one-line badge with an f-string.",
        requirements: [
          "Start from `raw_name = \"  sam rivera  \"`.",
          "Set `name` to the stripped, title-cased version of `raw_name`.",
          "Set `badge` to an f-string in the exact form `\"User: Sam Rivera\"` and print it.",
        ],
        starterCode: `raw_name = "  sam rivera  "

name = raw_name  # Replace with strip() and title()
badge = ""       # Build an f-string: f"User: {name}"

print(badge)
`,
        solutionCode: `raw_name = "  sam rivera  "

name = raw_name.strip().title()
badge = f"User: {name}"

print(badge)
`,
        hints: [
          "Call `.strip()` first so the extra spaces disappear, then `.title()` so each word starts with a capital letter.",
          "An f-string starts with `f` before the quote. Put the variable in braces: `f\"User: {name}\"`.",
          "`print(badge)` should display `User: Sam Rivera`.",
        ],
        tests: [
        {
          name: "name is stripped and title-cased",
          testCode: `assert name == "Sam Rivera", f"Expected 'Sam Rivera', got {name!r}"`,
        },
        {
          name: "badge uses the exact f-string format",
          testCode: `assert badge == "User: Sam Rivera", f"Expected 'User: Sam Rivera', got {badge!r}"
assert "User: Sam Rivera" in __stdout__, "Print the badge"`,
        }
        ],
      }
    ],
  },
  {
    id: 'booleans-control-flow',
    number: 3,
    trackId: 'foundations',
    title: 'Decisions: Booleans & if / elif / else',
    subtitle: 'Make programs choose different paths using comparisons, boolean logic, and indentation.',
    projectTitle: 'Smart Cinema Ticket Pricer',
    estimatedMinutes: 25,
    tags: ['bool', 'if/elif/else', 'comparisons', 'indentation'],
    featuredTab: 'console',
    sections: [
      {
        heading: 'Comparisons Produce True or False',
        paragraphs: [
          'A boolean value is either `True` or `False`. Comparing two values produces a boolean: `age < 12` is `True` or `False`. You can combine conditions with `and`, `or`, and `not`.',
          'Print a comparison by itself before you branch on it. That makes the next examples easier to follow.',
        ],
        bullets: [
          'Comparisons: `==` (equals), `!=` (not equals), `<`, `<=`, `>`, `>=`',
          '`and`: both sides must be `True`; `or`: at least one side must be `True`; `not`: flips `True`/`False`',
        ],
        callout: {
          kind: 'pitfall',
          title: '= vs ==',
          body: 'A single `=` assigns a value to a variable (`age = 15`). Double `==` compares two values (`age == 15`).',
        },
        example: {
          title: 'Print a Few Comparisons',
          description: 'Each print shows True or False. Change age in the editor, then click Run.',
          code: `age = 15
print("Under 12?", age < 12)
print("Teen or older?", age >= 13)
print("Exactly 15?", age == 15)
print("Child or senior?", age < 12 or age >= 65)`,
        },
      },
      {
        heading: 'Choosing One Path with if / elif / else',
        paragraphs: [
          'Python uses **indentation** (4 leading spaces) to show which lines belong inside an `if`, `elif`, or `else` block. Every header line ends with a colon `:`.',
          'Python checks `if`, then each `elif`, then `else` from top to bottom and runs only the **first** matching branch. Start with two branches. Add `elif` when you need more than two.',
        ],
        example: {
          title: 'Two Branches: Minor or Adult',
          description: 'One if and one else. Only one label is chosen.',
          code: `age = 15

if age < 18:
    label = "Minor"
else:
    label = "Adult"

print(age, "->", label)`,
        },
        examples: [
          {
            title: 'Several Branches with elif',
            description: 'Change aqi to 30, 78, 120, or 180 in the editor, then click Run to land in a different branch.',
            code: `aqi = 78

if aqi < 0:
    status = "Invalid"
elif aqi <= 50:
    status = "Good"
elif aqi <= 100:
    status = "Moderate"
elif aqi <= 150:
    status = "Sensitive Groups"
else:
    status = "Unhealthy"

print("AQI", aqi, "->", status)`,
          },
        ],
      },
      {
        heading: 'Independent Checks vs. Mutually Exclusive Branches',
        paragraphs: [
          'Use `if / elif / else` when only **one** option can apply (like an age bracket or an air-quality band). Use separate `if` statements when more than one rule can apply at the same time (a matinee discount **and** a member discount).',
          'Each separate `if` is checked on its own. The second one still runs even when the first one already changed `price`.',
        ],
        example: {
          title: 'Two Discounts That Can Both Apply',
          description: 'These flags are independent. Try flipping one of them to False and run again.',
          code: `price = 20.0
is_matinee = True
is_member = True

if is_matinee:
    price = price - 2.5

if is_member:
    price = price * 0.85

print("Price:", round(price, 2))`,
        },
      },
    ],
    challenges: [
      {
        id: 'booleans-control-flow-1',

      title: 'Build a Smart Cinema Ticket Pricer',
      summary:
        'Read visitor age, matinee flag, and membership flag from `input()` and compute the exact ticket price.',
      requirements: [
        'Read three lines from `input()`: `age` (convert with `int()`), `is_matinee` (`input().strip().lower() == "yes"`), and `is_member` (`input().strip().lower() == "yes"`).',
        'Set base `price` by age: under 12 -> `8.0`; 12 to 64 (inclusive) -> `14.0`; 65 or older -> `10.0`.',
        'If `is_matinee` is `True`, subtract `2.5` from `price`.',
        'If `is_member` is `True`, apply a 15% discount (`price = price * 0.85`) AFTER any matinee reduction.',
        'Store the final rounded result in `final_price = round(price, 2)` and print it.',
      ],
      defaultStdin: '30\nyes\nno',
      starterCode: `# Pre-filled inputs: Line 1 = age, Line 2 = matinee (yes/no), Line 3 = member (yes/no)
age = int(input())
is_matinee = input().strip().lower() == "yes"
is_member = input().strip().lower() == "yes"

# 1. Choose base price using if / elif / else
price = 0.0

# 2. Apply matinee discount (-2.5) and member discount (* 0.85)

final_price = round(price, 2)
print(f"Ticket price: \${final_price:.2f}")
`,
      solutionCode: `# Pre-filled inputs: Line 1 = age, Line 2 = matinee (yes/no), Line 3 = member (yes/no)
age = int(input())
is_matinee = input().strip().lower() == "yes"
is_member = input().strip().lower() == "yes"

if age < 12:
    price = 8.0
elif age < 65:
    price = 14.0
else:
    price = 10.0

if is_matinee:
    price = price - 2.5

if is_member:
    price = price * 0.85

final_price = round(price, 2)
print(f"Ticket price: \${final_price:.2f}")
`,
      hints: [
        'Use `if age < 12:`, `elif age < 65:`, and `else:` to assign `8.0`, `14.0`, or `10.0` to `price`.',
        'Use two separate `if` statements (not `elif`) for `is_matinee` and `is_member` so both discounts can apply together.',
        'Subtract `2.5` first when `is_matinee` is True, then multiply by `0.85` when `is_member` is True, and round to 2 decimals.',
      ],
      tests: [
        {
          name: 'Base evening prices work for child, adult, and senior',
          testCode: `assert _run_with_inputs(["8", "no", "no"])["final_price"] == 8.0
assert _run_with_inputs(["12", "no", "no"])["final_price"] == 14.0
assert _run_with_inputs(["64", "no", "no"])["final_price"] == 14.0
assert _run_with_inputs(["65", "no", "no"])["final_price"] == 10.0`,
        },
        {
          name: 'Matinee discount subtracts $2.50',
          testCode: `assert _run_with_inputs(["30", "yes", "no"])["final_price"] == 11.5
assert _run_with_inputs(["7", "yes", "no"])["final_price"] == 5.5`,
        },
        {
          name: 'Member discount applies 15% off after matinee reduction',
          testCode: `assert _run_with_inputs(["70", "yes", "yes"])["final_price"] == 6.38
assert _run_with_inputs(["25", "no", "yes"])["final_price"] == 11.9`,
        },
        {
          name: 'Boundary ages with combined discounts',
          hidden: true,
          testCode: `assert _run_with_inputs(["11", "yes", "yes"])["final_price"] == round((8.0 - 2.5) * 0.85, 2)
assert _run_with_inputs(["12", "yes", "yes"])["final_price"] == round((14.0 - 2.5) * 0.85, 2)`,
        },
      ],
    
      },
      {
        id: "booleans-control-flow-2",
        title: "Price a Parcel",
        summary:
          "Choose a shipping fee from the weight, then add a fragile-item surcharge with a second check.",
        requirements: [
          "Keep `weight_kg = 12` and `is_fragile = True`.",
          "If `weight_kg > 20`, set `fee = 25`. Else if `weight_kg >= 5`, set `fee = 12`. Otherwise set `fee = 6`.",
          "If `is_fragile` is true, add `4` to `fee`, then print the fee.",
        ],
        starterCode: `weight_kg = 12
is_fragile = True

fee = 0
# Choose 25, 12, or 6 from the weight, then add 4 when is_fragile is True.

print("Fee:", fee)
`,
        solutionCode: `weight_kg = 12
is_fragile = True

if weight_kg > 20:
    fee = 25
elif weight_kg >= 5:
    fee = 12
else:
    fee = 6

if is_fragile:
    fee = fee + 4

print("Fee:", fee)
`,
        hints: [
          "Use `if / elif / else` so only one weight branch runs. `12` matches `weight_kg >= 5`, so the base fee is `12`.",
          "A second, separate `if is_fragile:` can add `4` after the weight decision.",
          "The printed fee for this parcel is `16`.",
        ],
        tests: [
        {
          name: "A 12 kg fragile parcel costs 16",
          testCode: `assert fee == 16, f"Expected 16, got {fee}"`,
        },
        {
          name: "The fee is printed",
          testCode: `assert "16" in __stdout__, "Print the fee (16)"`,
        }
        ],
      }
    ],
  },
  {
    id: 'loops-and-iteration',
    number: 4,
    trackId: 'foundations',
    title: 'Repeating Work: for & while Loops',
    subtitle: 'Automate repetition with range(), accumulators, and while loops — and watch every step live.',
    projectTitle: 'Compound Interest Growth Simulator',
    estimatedMinutes: 25,
    tags: ['for', 'while', 'range()', 'accumulators', 'break'],
    featuredTab: 'visualizer',
    sections: [
      {
        heading: 'Counting Loops with for & range()',
        paragraphs: [
          'When you want to repeat a block a known number of times, use a `for` loop with `range()`. `range(1, 6)` produces `1, 2, 3, 4, 5` — it stops right before the second number. The first example only prints those numbers.',
          'An **accumulator** is a variable you set before the loop and update on every pass. The second example adds numbers into `total`. The third uses the same pattern so a balance can grow. Click **Step Trace** on that one to watch `balance` change year by year.',
        ],
        example: {
          title: 'Print Each Number from range()',
          description: 'The loop body runs once per number. Nothing is stored yet.',
          code: `for n in range(1, 6):
    print(n)`,
        },
        examples: [
          {
            title: 'Add Numbers into a Total',
            description: 'total starts at 0 outside the loop and grows by n on each pass.',
            code: `total = 0
for n in range(1, 6):
    total = total + n
    print("After", n, "total is", total)

print("Sum:", total)`,
          },
          {
            title: 'Watch Compound Interest Grow Step-by-Step',
            description: 'Same accumulator idea: balance is updated inside the loop. Click Step Trace to inspect each year.',
            code: `balance = 1000.0
rate = 0.06

for year in range(1, 6):
    interest = balance * rate
    balance = round(balance + interest, 2)
    print(f"Year {year}: \${balance:.2f}")`,
          },
        ],
      },
      {
        heading: 'Repeating Until a Goal with while',
        paragraphs: [
          'Use a `while` loop when you do not know in advance how many repetitions it will take. The loop checks its condition before every pass and stops as soon as that condition is `False`.',
          'The example below adds 10 until the amount reaches 80 and counts the steps. The challenge uses the same shape — check, update, count — with multiplication instead of adding 10.',
        ],
        callout: {
          kind: 'pitfall',
          title: 'Avoiding Infinite Loops',
          body: 'Make sure something inside your `while` loop moves closer to stopping. If you accidentally write an endless loop, click the red Stop button in the toolbar to reset safely.',
        },
        example: {
          title: 'Count Steps Until a Goal',
          description: 'amount starts at 50 and climbs by 10. The loop stops once it is no longer below 80.',
          code: `amount = 50.0
steps = 0

while amount < 80.0:
    amount = amount + 10
    steps = steps + 1
    print("Step", steps, "amount", amount)

print("Steps:", steps)`,
        },
      },
    ],
    challenges: [
      {
        id: 'loops-and-iteration-1',

      title: 'Simulate Compound Growth & Doubling Time',
      summary:
        'Use a `for` loop to compute a 5-year balance and a `while` loop to discover how many years it takes to double an investment.',
      requirements: [
        'Starting with `principal = 1000.0` and `rate = 0.05` (5%), use a `for` loop over `range(1, 6)` to compound `balance` each year (`balance = balance * (1 + rate)`), printing each year and storing the final value in `balance_after_5_years = round(balance, 2)`.',
        'Next, starting from `savings = 1000.0` at `7%` (`0.07`), use a `while` loop (`while savings < 2000.0:`) to count how many whole years it takes to reach or exceed `2000.0`, storing the count in `years_to_double`.',
      ],
      starterCode: `# Part 1: 5-year compound growth at 5%
principal = 1000.0
rate = 0.05
balance = principal

# Write a for loop for years 1..5 updating balance each year


balance_after_5_years = round(balance, 2)
print("After 5 years:", balance_after_5_years)

# Part 2: Years to double $1000 at 7%
savings = 1000.0
years_to_double = 0

# Write a while loop until savings >= 2000.0


print("Years to double at 7%:", years_to_double)
`,
      solutionCode: `# Part 1: 5-year compound growth at 5%
principal = 1000.0
rate = 0.05
balance = principal

for year in range(1, 6):
    balance = balance * (1 + rate)
    print(f"Year {year}: \${balance:.2f}")

balance_after_5_years = round(balance, 2)
print("After 5 years:", balance_after_5_years)

# Part 2: Years to double $1000 at 7%
savings = 1000.0
years_to_double = 0

while savings < 2000.0:
    savings = savings * 1.07
    years_to_double = years_to_double + 1

print("Years to double at 7%:", years_to_double)
`,
      hints: [
        'For Part 1, write `for year in range(1, 6):` and indent `balance = balance * (1 + rate)` inside it.',
        'At 5% for 5 years, `1000 * (1.05 ** 5)` rounds to `1276.28`.',
        'For Part 2, write `while savings < 2000.0:`, multiply `savings = savings * 1.07`, and add `1` to `years_to_double` each iteration.',
      ],
      tests: [
        {
          name: 'balance_after_5_years equals 1276.28',
          testCode: `assert balance_after_5_years == 1276.28, f"Expected 1276.28, got {balance_after_5_years}"`,
        },
        {
          name: 'years_to_double equals 11 at 7% annual interest',
          testCode: `assert years_to_double == 11, f"Expected 11, got {years_to_double}"`,
        },
        {
          name: 'savings reached at least 2000.0 at the end of the while loop',
          testCode: `assert savings >= 2000.0, f"Expected savings >= 2000.0, got {savings}"`,
        },
      ],
    
      },
      {
        id: "loops-and-iteration-2",
        title: "Sum the First Squares",
        summary:
          "Use a for loop to add the squares of the numbers 1 through 5.",
        requirements: [
          "Start `total` at `0`.",
          "Loop `for n in range(1, 6)` and add `n * n` to `total` on each pass.",
          "Print the total. It should be `55`.",
        ],
        starterCode: `total = 0

# Add n * n for each n in range(1, 6)

print("Sum of squares:", total)
`,
        solutionCode: `total = 0

for n in range(1, 6):
    total = total + n * n

print("Sum of squares:", total)
`,
        hints: [
          "`range(1, 6)` yields `1, 2, 3, 4, 5`. The stop value is not included.",
          "Inside the loop, update the accumulator: `total = total + n * n`.",
          "The squares are `1 + 4 + 9 + 16 + 25`, which is `55`.",
        ],
        tests: [
        {
          name: "total is the sum of squares from 1 to 5",
          testCode: `assert total == 55, f"Expected 55, got {total}"`,
        },
        {
          name: "The sum is printed",
          testCode: `assert "55" in __stdout__, "Print the total (55)"`,
        }
        ],
      }
    ],
  },
  {
    id: 'functions-and-scope',
    number: 5,
    trackId: 'foundations',
    title: 'Reusable Functions (def & return)',
    subtitle: 'Package logic into reusable functions with parameters, return values, and local scope.',
    projectTitle: 'Reusable Utility Toolkit',
    estimatedMinutes: 20,
    tags: ['def', 'return', 'parameters', 'default args', 'scope'],
    featuredTab: 'visualizer',
    sections: [
      {
        heading: 'Why Functions? Packaging Code with def',
        paragraphs: [
          'In lessons 1.1–1.4, every time we wanted to run a formula on a new value, we had to re-run the whole script. A **function** lets you name a reusable recipe once with `def`, give it inputs called **parameters**, and hand back a result with `return`.',
          'Notice the key difference between `print()` and `return`: `print()` shows text to a human on the screen, whereas `return` sends a value back to your program so another line of code can store or test it. Try the one-line `double` example first. The next example calls one function from another — use **Step Trace** there to watch the call stack.',
        ],
        bullets: [
          'Define a function: `def function_name(param1, param2):` followed by an indented body',
          'Call a function: `result = function_name(10, 20)`',
          'Default parameters make arguments optional: `def greet(name, excited=False):`',
        ],
        example: {
          title: 'One Function, One Return',
          description: 'double takes a number, hands a result back with return, and print shows it.',
          code: `def double(n):
    return n * 2

print(double(4))
print(double(10))`,
        },
        examples: [
          {
            title: 'Watch the Call Stack in Step Trace',
            description: 'One function calls another. Click Step Trace to watch frames appear and disappear.',
            code: `def celsius_to_fahrenheit(c):
    f = c * 9 / 5 + 32
    return round(f, 2)

def describe_temp(c):
    f = celsius_to_fahrenheit(c)
    if c <= 0:
        label = "Freezing"
    elif c >= 30:
        label = "Hot"
    else:
        label = "Mild"
    return f"{c} C ({f} F) - {label}"

print(describe_temp(0))
print(describe_temp(22))
print(describe_temp(35))`,
          },
        ],
      },
      {
        heading: 'Local Scope',
        paragraphs: [
          'Variables created inside a function live in that function’s **local scope** and vanish once the function returns. Two different functions can both have a local variable named `total` without interfering with each other.',
        ],
        callout: {
          kind: 'tip',
          title: 'What Does pass Mean?',
          body: 'You will often see `pass` in starter functions. `pass` is Python’s "do nothing" placeholder so an empty function stays valid syntax until you replace it with your own code.',
        },
        example: {
          title: 'A Total That Stays Inside the Function',
          description: 'rate and total exist only while add_tax is running. The caller just receives the number that return hands back.',
          code: `def add_tax(price):
    rate = 0.08
    total = price + price * rate
    return round(total, 2)

print(add_tax(10))
print(add_tax(25))`,
        },
      },
    ],
    challenges: [
      {
        id: 'functions-and-scope-1',

      title: 'Build a Reusable Utility Toolkit',
      summary:
        'Turn the formulas and loops you mastered in lessons 1.1–1.4 into clean, reusable Python functions.',
      requirements: [
        'Write `celsius_to_fahrenheit(c)` returning `round(c * 9 / 5 + 32, 2)`.',
        'Write `ticket_price(age, is_matinee=False, is_member=False)` using the cinema rules (under 12 -> `8.0`, 12–64 -> `14.0`, 65+ -> `10.0`; `-2.5` if `is_matinee`; `* 0.85` if `is_member`), returning `round(price, 2)`.',
        'Write `years_to_goal(principal, annual_rate, target)` returning the integer number of whole years until `balance >= target` (returning `0` if `principal >= target`).',
      ],
      starterCode: `def celsius_to_fahrenheit(c):
    # Return Celsius converted to Fahrenheit, rounded to 2 decimals
    pass


def ticket_price(age, is_matinee=False, is_member=False):
    # Return ticket price rounded to 2 decimals
    pass


def years_to_goal(principal, annual_rate, target):
    # Return whole years needed for principal to reach or exceed target
    pass


print("22.5 C ->", celsius_to_fahrenheit(22.5))
print("Senior matinee member:", ticket_price(70, is_matinee=True, is_member=True))
print("Years to double at 7%:", years_to_goal(1000, 0.07, 2000))
`,
      solutionCode: `def celsius_to_fahrenheit(c):
    return round(c * 9 / 5 + 32, 2)


def ticket_price(age, is_matinee=False, is_member=False):
    if age < 12:
        price = 8.0
    elif age < 65:
        price = 14.0
    else:
        price = 10.0

    if is_matinee:
        price -= 2.5
    if is_member:
        price *= 0.85

    return round(price, 2)


def years_to_goal(principal, annual_rate, target):
    balance = float(principal)
    years = 0
    while balance < target:
        balance *= 1 + annual_rate
        years += 1
    return years


print("22.5 C ->", celsius_to_fahrenheit(22.5))
print("Senior matinee member:", ticket_price(70, is_matinee=True, is_member=True))
print("Years to double at 7%:", years_to_goal(1000, 0.07, 2000))
`,
      hints: [
        'Replace each `pass` with your logic and make sure every function ends with `return ...` instead of only `print(...)`.',
        'In `ticket_price`, remember default arguments let callers write `ticket_price(30)` OR `ticket_price(30, is_matinee=True)`.',
        'In `years_to_goal`, start `years = 0` and loop `while balance < target:` — if `principal >= target`, the loop runs 0 times and returns `0` automatically.',
      ],
      tests: [
        {
          name: 'celsius_to_fahrenheit converts freezing, boiling, and negative temps',
          testCode: `assert celsius_to_fahrenheit(0) == 32.0
assert celsius_to_fahrenheit(100) == 212.0
assert celsius_to_fahrenheit(-40) == -40.0
assert celsius_to_fahrenheit(22.333) == 72.2`,
        },
        {
          name: 'ticket_price handles default args and stacked discounts',
          testCode: `assert ticket_price(8) == 8.0
assert ticket_price(30, is_matinee=True) == 11.5
assert ticket_price(70, is_matinee=True, is_member=True) == 6.38`,
        },
        {
          name: 'years_to_goal computes exact years including already-met goals',
          testCode: `assert years_to_goal(1000, 0.07, 2000) == 11
assert years_to_goal(1000, 0.10, 1210) == 2
assert years_to_goal(1500, 0.05, 1000) == 0`,
        },
      ],
    
      },
      {
        id: "functions-and-scope-2",
        title: "Clamp a Number and Average a Pair",
        summary:
          "Write two small functions that return values instead of printing them.",
        requirements: [
          "Write `clamp(value, low, high)` returning `low` when `value` is below it, `high` when `value` is above it, and `value` otherwise.",
          "Write `average(a, b)` returning `(a + b) / 2`.",
          "Both functions must `return` a number. Printing alone does not pass.",
        ],
        starterCode: `def clamp(value, low, high):
    # Return value limited to the range low..high
    pass


def average(a, b):
    # Return the mean of a and b
    pass


print("Clamped:", clamp(15, 0, 10))
print("Average:", average(4, 8))
`,
        solutionCode: `def clamp(value, low, high):
    if value < low:
        return low
    if value > high:
        return high
    return value


def average(a, b):
    return (a + b) / 2


print("Clamped:", clamp(15, 0, 10))
print("Average:", average(4, 8))
`,
        hints: [
          "Replace each `pass` with logic that ends in `return`.",
          "In `clamp`, check `value < low` first, then `value > high`.",
          "`average` is one line: `return (a + b) / 2`.",
        ],
        tests: [
        {
          name: "clamp keeps values inside the requested range",
          testCode: `assert clamp(15, 0, 10) == 10
assert clamp(-3, 0, 10) == 0
assert clamp(4, 0, 10) == 4`,
        },
        {
          name: "average returns the mean",
          testCode: `assert average(4, 8) == 6
assert average(1, 2) == 1.5`,
        }
        ],
      }
    ],
  },
  {
    id: 'lists-tuples-aliasing',
    number: 6,
    trackId: 'foundations',
    title: 'Lists, Tuples & Memory Aliasing',
    subtitle: 'Store ordered collections, loop over items with enumerate(), and see how Python shares lists in memory.',
    projectTitle: 'Growth Schedule & Score Filter',
    estimatedMinutes: 25,
    tags: ['list', 'tuple', 'indexing', 'enumerate()', 'aliasing'],
    featuredTab: 'visualizer',
    sections: [
      {
        heading: 'Storing Sequences in Lists & Tuples',
        paragraphs: [
          'A **list** holds an ordered sequence of values inside square brackets: `scores = [88, 92, 75]`. You can access items by 0-based index (`scores[0]` is `88`, `scores[-1]` is the last item), add items with `.append()`, get the length with `len(scores)`, and loop directly with `for score in scores:`.',
          'A **tuple** uses parentheses like `("Maya", 95)` and is **immutable** — once created, its items cannot be changed. Tuples are great for fixed pairs or records.',
        ],
        bullets: [
          'Indexing starts at 0: `items[0]` is first, `items[-1]` is last',
          'Slicing extracts a sublist: `items[:3]` takes the first 3 items',
          '`for i, item in enumerate(items, start=1):` gives both position and value',
        ],
        example: {
          title: 'Make a List, Then Read and Grow It',
          description: 'Indexes start at 0. append adds to the end, and the loop visits every score.',
          code: `scores = [88, 92, 75]
print("First:", scores[0])
print("Last:", scores[-1])

scores.append(81)
print("After append:", scores)
print("How many:", len(scores))

for score in scores:
    print("Score:", score)`,
        },
      },
      {
        heading: 'References & Aliasing in Memory',
        paragraphs: [
          'Writing `alias = original` does **not** make a separate copy of a list — both variables point to the exact same list object in memory! Appending to `alias` changes `original` too. To create an independent copy, use `original.copy()`.',
        ],
        callout: {
          kind: 'tip',
          title: 'See Memory Object IDs in Step Trace',
          body: 'Click "Try It" and then "Step Trace" on the example below. Compare the `#ID` badges on `original`, `alias`, and `cloned` — you will see `original` and `alias` share the same object!',
        },
        example: {
          title: 'Aliasing vs. Copying',
          description: 'Trace this script to watch shared object IDs update live.',
          code: `original = [10, 20, 30]
alias = original          # Points to the SAME list object
cloned = original.copy()  # Creates a brand-new list object

alias.append(40)
cloned.append(99)

print("original:", original)
print("alias:   ", alias)
print("cloned:  ", cloned)`,
        },
      },
    ],
    challenges: [
      {
        id: 'lists-tuples-aliasing-1',

      title: 'Build a Growth Schedule & Non-Mutating Score Filter',
      summary:
        'Practice building lists in loops and filtering lists cleanly without mutating the caller’s original list.',
      requirements: [
        'Write `growth_schedule(principal, annual_rate, years)` returning a list of yearly ending balances (length equal to `years`), each rounded to 2 decimal places.',
        'Write `passing_scores(scores, threshold=60)` returning a **new** list containing all scores `>= threshold` sorted from highest to lowest (`sorted(..., reverse=True)`), without modifying the original `scores` list.',
      ],
      starterCode: `def growth_schedule(principal, annual_rate, years):
    # Build and return a list of yearly ending balances rounded to 2 decimals
    pass


def passing_scores(scores, threshold=60):
    # Return a NEW list of scores >= threshold sorted highest to lowest
    pass


print("3-year schedule:", growth_schedule(1000, 0.10, 3))
raw_scores = [55, 92, 60, 48, 81]
print("Passing:", passing_scores(raw_scores))
print("Original unchanged:", raw_scores)
`,
      solutionCode: `def growth_schedule(principal, annual_rate, years):
    balances = []
    balance = float(principal)
    for _ in range(years):
        balance = balance * (1 + annual_rate)
        balances.append(round(balance, 2))
    return balances


def passing_scores(scores, threshold=60):
    passed = []
    for s in scores:
        if s >= threshold:
            passed.append(s)
    return sorted(passed, reverse=True)


print("3-year schedule:", growth_schedule(1000, 0.10, 3))
raw_scores = [55, 92, 60, 48, 81]
print("Passing:", passing_scores(raw_scores))
print("Original unchanged:", raw_scores)
`,
      hints: [
        'In `growth_schedule`, start with `balances = []`, loop `for _ in range(years):`, update `balance`, and call `balances.append(round(balance, 2))`.',
        'In `passing_scores`, build a fresh `passed = []` list and append each `s` where `s >= threshold`.',
        'Return `sorted(passed, reverse=True)` (instead of `scores.sort()`) so the caller’s original list stays untouched.',
      ],
      tests: [
        {
          name: 'growth_schedule builds accurate yearly balance list',
          testCode: `assert growth_schedule(1000, 0.10, 3) == [1100.0, 1210.0, 1331.0]
assert growth_schedule(500, 0.05, 0) == []`,
        },
        {
          name: 'passing_scores filters and sorts descending without mutating input',
          testCode: `orig = [55, 92, 60, 48, 81]
snapshot = orig.copy()
assert passing_scores(orig) == [92, 81, 60]
assert orig == snapshot, "Do not mutate the caller's original list!"`,
        },
        {
          name: 'passing_scores respects custom threshold and empty list',
          hidden: true,
          testCode: `assert passing_scores([70, 85, 90], threshold=85) == [90, 85]
assert passing_scores([], threshold=50) == []`,
        },
      ],
    
      },
      {
        id: "lists-tuples-aliasing-2",
        title: "Read the Ends and Copy Before Growing",
        summary:
          "Return the first and last items of a list, and append to a copy so the original list stays unchanged.",
        requirements: [
          "Write `first_and_last(items)` returning a tuple `(items[0], items[-1])`.",
          "Write `grow_copy(items, extra)` returning a new list that is `items` plus `extra` at the end.",
          "Do not modify the list the caller passed in.",
        ],
        starterCode: `def first_and_last(items):
    # Return (first item, last item)
    pass


def grow_copy(items, extra):
    # Return a NEW list with extra appended
    pass


print("Ends:", first_and_last([3, 8, 2]))
original = [1, 2]
print("Grown:", grow_copy(original, 9))
print("Original:", original)
`,
        solutionCode: `def first_and_last(items):
    return (items[0], items[-1])


def grow_copy(items, extra):
    cloned = items.copy()
    cloned.append(extra)
    return cloned


print("Ends:", first_and_last([3, 8, 2]))
original = [1, 2]
print("Grown:", grow_copy(original, 9))
print("Original:", original)
`,
        hints: [
          "`items[0]` is the first value and `items[-1]` is the last. Return them together as `(items[0], items[-1])`.",
          "Start `grow_copy` with `cloned = items.copy()` so you are not pointing at the same list.",
          "Call `cloned.append(extra)` and `return cloned`.",
        ],
        tests: [
        {
          name: "first_and_last returns both ends",
          testCode: `assert first_and_last([3, 8, 2]) == (3, 2)
assert first_and_last(["a"]) == ("a", "a")`,
        },
        {
          name: "grow_copy appends without mutating the original",
          testCode: `original = [1, 2]
grown = grow_copy(original, 9)
assert grown == [1, 2, 9]
assert original == [1, 2], "The caller list must stay unchanged"`,
        }
        ],
      }
    ],
  },
  {
    id: 'dictionaries-and-sets',
    number: 7,
    trackId: 'foundations',
    title: 'Dictionaries & Sets',
    subtitle: 'Look up values instantly by key, count frequencies, deduplicate with sets, and rank records.',
    projectTitle: 'Word Frequency & Leaderboard Engine',
    estimatedMinutes: 25,
    tags: ['dict', 'set', '.get()', '.items()', 'sorted()'],
    featuredTab: 'visualizer',
    sections: [
      {
        heading: 'Key-Value Lookups with Dictionaries & Uniqueness with Sets',
        paragraphs: [
          'A **dictionary** (`dict`) maps unique keys to values, like `scores = {"Maya": 92, "Liam": 98}`. Looking up a key in a dict is near-instant regardless of size. Use `scores.get(name, 0)` when a key might not exist yet — the first example shows a plain lookup, then `.get()`. The second example uses that default to count.',
          'A **set** (`{"python", "sql"}`) stores unique values with duplicates automatically removed. Converting a list with `set(words)` tells you how many unique words appeared. That shows up at the end of the first example, before the counting loop.',
        ],
        example: {
          title: 'Look Up a Key, Then Drop Duplicates',
          description: 'scores["Maya"] reads a key. .get() supplies 0 when the key is missing. set() keeps each choice once.',
          code: `scores = {"Maya": 92, "Liam": 98}
print("Maya:", scores["Maya"])

scores["Ava"] = 85
print("Ava:", scores.get("Ava", 0))
print("Noah:", scores.get("Noah", 0))

choices = ["python", "sql", "python", "sql", "go"]
print("Unique:", set(choices))
print("How many unique:", len(set(choices)))`,
        },
        examples: [
          {
            title: 'Counting Items with .get()',
            description: 'See how a dictionary counts word occurrences cleanly in one pass.',
            code: `votes = ["pizza", "tacos", "pizza", "ramen", "pizza", "tacos"]
counts = {}

for food in votes:
    counts[food] = counts.get(food, 0) + 1

print("Counts:", counts)
print("Unique choices:", len(set(votes)))`,
          },
        ],
      },
      {
        heading: 'Sorting Dictionary Entries with a Key Function',
        paragraphs: [
          'Calling `scores.items()` gives pairs of `(name, score)` tuples. You can sort those pairs by passing a helper function to `sorted(..., key=...)` — Python calls your helper on each pair to decide its sort order.',
          'For short one-line key functions, Python also lets you write an inline `lambda` like `key=lambda pair: (-pair[1], pair[0])`, which means the exact same thing as a tiny `def` helper.',
        ],
        example: {
          title: 'Ranking a Dictionary Without Mutating It',
          description: 'Sort (name, score) pairs by highest score first, breaking ties alphabetically.',
          code: `def sort_key(pair):
    name, score = pair
    return (-score, name)

board = {"Maya": 92, "Liam": 98, "Noah": 92, "Ava": 85}
ranked = sorted(board.items(), key=sort_key)
print("Ranked:", ranked)`,
        },
      },
    ],
    challenges: [
      {
        id: 'dictionaries-and-sets-1',

      title: 'Build a Word Frequency & Leaderboard Engine',
      summary:
        'Combine strings, dictionaries, sets, and custom sort keys to count word frequencies and rank top scorers.',
      requirements: [
        'Write `word_frequencies(words)` taking a list of strings and returning a dict mapping each lowercase word to its count.',
        'Write `unique_word_count(words)` returning the integer count of distinct case-insensitive words.',
        'Write `top_scorers(scores, limit=3)` where `scores` is a dict mapping player name to score. Return a list of `(name, score)` tuples sorted by score descending (ties broken alphabetically ascending), sliced to at most `limit` items, without mutating `scores`.',
      ],
      starterCode: `def word_frequencies(words):
    # Return dict of lowercase word -> count
    pass


def unique_word_count(words):
    # Return count of unique lowercase words
    pass


def top_scorers(scores, limit=3):
    # Return top (name, score) pairs sorted by score desc, then name asc
    pass


sample_words = ["Py", "code", "py", "data", "CODE", "py"]
print("Frequencies:", word_frequencies(sample_words))
print("Unique words:", unique_word_count(sample_words))

board = {"Maya": 92, "Liam": 98, "Noah": 92, "Ava": 85}
print("Top 3:", top_scorers(board, limit=3))
`,
      solutionCode: `def word_frequencies(words):
    counts = {}
    for w in words:
        key = w.lower()
        counts[key] = counts.get(key, 0) + 1
    return counts


def unique_word_count(words):
    unique = set()
    for w in words:
        unique.add(w.lower())
    return len(unique)


def _score_rank_key(pair):
    name, score = pair
    return (-score, name)


def top_scorers(scores, limit=3):
    ranked = sorted(scores.items(), key=_score_rank_key)
    return ranked[:limit]


sample_words = ["Py", "code", "py", "data", "CODE", "py"]
print("Frequencies:", word_frequencies(sample_words))
print("Unique words:", unique_word_count(sample_words))

board = {"Maya": 92, "Liam": 98, "Noah": 92, "Ava": 85}
print("Top 3:", top_scorers(board, limit=3))
`,
      hints: [
        'In `word_frequencies`, normalize each word with `key = w.lower()` and update `counts[key] = counts.get(key, 0) + 1`.',
        'In `unique_word_count`, add `w.lower()` into a `set()` (or take `len(word_frequencies(words))`).',
        'In `top_scorers`, write a small key function returning `(-score, name)` and pass it to `sorted(scores.items(), key=...)[:limit]`.',
      ],
      tests: [
        {
          name: 'word_frequencies counts words case-insensitively',
          testCode: `res = word_frequencies(["Python", "python", "Data", "PYTHON"])
assert res == {"python": 3, "data": 1}, f"Got {res}"`,
        },
        {
          name: 'unique_word_count returns count of distinct lowercase words',
          testCode: `assert unique_word_count(["Hi", "hi", "HI", "there"]) == 2
assert unique_word_count([]) == 0`,
        },
        {
          name: 'top_scorers ranks by score descending and breaks ties alphabetically',
          testCode: `board = {"Maya": 92, "Liam": 98, "Noah": 92, "Ava": 85}
copy_before = dict(board)
assert top_scorers(board, limit=3) == [("Liam", 98), ("Maya", 92), ("Noah", 92)]
assert board == copy_before, "Original dictionary should not be mutated"`,
        },
        {
          name: 'top_scorers handles limit larger than board or empty board',
          hidden: true,
          testCode: `assert top_scorers({"Zoe": 50}, limit=5) == [("Zoe", 50)]
assert top_scorers({}, limit=3) == []`,
        },
      ],
    
      },
      {
        id: "dictionaries-and-sets-2",
        title: "Look Up a Key and Count Unique Words",
        summary:
          "Return a dictionary value when the key exists, and count distinct words with a set.",
        requirements: [
          "Write `lookup(table, key, fallback)` returning `table[key]` when `key` is in `table`, otherwise `fallback`.",
          "Write `unique_count(words)` returning how many distinct values are in `words`.",
          "Do not change the dictionary or the list you were given.",
        ],
        starterCode: `def lookup(table, key, fallback):
    # Return table[key] when present, otherwise fallback
    pass


def unique_count(words):
    # Return the number of distinct words
    pass


scores = {"maya": 95, "leo": 88}
print("Maya:", lookup(scores, "maya", 0))
print("Unique:", unique_count(["a", "b", "a", "c", "b"]))
`,
        solutionCode: `def lookup(table, key, fallback):
    if key in table:
        return table[key]
    return fallback


def unique_count(words):
    return len(set(words))


scores = {"maya": 95, "leo": 88}
print("Maya:", lookup(scores, "maya", 0))
print("Unique:", unique_count(["a", "b", "a", "c", "b"]))
`,
        hints: [
          "Membership uses `in`: `if key in table:`.",
          "When the key is missing, `return fallback` instead of indexing the dictionary.",
          "`set(words)` drops duplicates. `len(...)` counts what remains.",
        ],
        tests: [
        {
          name: "lookup returns the stored value or the fallback",
          testCode: `scores = {"maya": 95}
assert lookup(scores, "maya", 0) == 95
assert lookup(scores, "nia", 0) == 0
assert scores == {"maya": 95}`,
        },
        {
          name: "unique_count ignores repeated words",
          testCode: `assert unique_count(["a", "b", "a", "c", "b"]) == 3
assert unique_count([]) == 0`,
        }
        ],
      }
    ],
  },
];
