export interface FriendlyError {
  errorType: string;
  headline: string;
  explanation: string;
  tips: string[];
  lineNumber?: number;
}

function extractLineNumber(traceback: string): number | undefined {
  // Prefer user script line numbers (<exec>, <string>, main.py)
  const userMatches = [
    ...traceback.matchAll(/File "(?:<exec>|<string>|main\.py)", line (\d+)/g),
  ];
  if (userMatches.length > 0) {
    const last = userMatches[userMatches.length - 1];
    const parsed = Number.parseInt(last[1], 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  const fallback = traceback.match(/line (\d+)/);
  if (fallback) {
    const parsed = Number.parseInt(fallback[1], 10);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return undefined;
}

export function explainPythonError(rawError: string): FriendlyError | null {
  if (!rawError || !rawError.trim()) return null;

  const lines = rawError
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const lastLine = lines[lines.length - 1] ?? rawError.trim();
  const lineNumber = extractLineNumber(rawError);

  const match = lastLine.match(/^([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception)):\s*(.*)$/);
  const errorType = match ? match[1] : 'RuntimeError';
  const detail = match ? match[2] : lastLine;

  switch (errorType) {
    case 'IndentationError':
    case 'TabError':
      return {
        errorType,
        headline: 'Python expected a different level of indentation',
        explanation:
          'Python uses leading spaces to group code inside functions, loops, and if-statements. Mixing tabs and spaces or misaligning a block triggers this error.',
        tips: [
          'Use 4 spaces consistently for each nested block.',
          'Check that lines right after a colon (:) are indented one level further.',
          'Make sure lines at the same logical level start in the exact same column.',
        ],
        lineNumber,
      };

    case 'SyntaxError':
      return {
        errorType,
        headline: 'Python could not parse part of your code',
        explanation: `Syntax issue detected: ${detail}. This usually happens when a colon, parenthesis, quote, or bracket is missing or misplaced.`,
        tips: [
          'Check for a missing colon (:) at the end of if, elif, else, for, while, def, or class lines.',
          'Verify every opening (, [, {, or quote has a matching closing character.',
          'Remember that comparison uses == while assignment uses =.',
        ],
        lineNumber,
      };

    case 'NameError': {
      const nameMatch = detail.match(/name '([^']+)' is not defined/);
      const missingName = nameMatch ? nameMatch[1] : 'a variable or function';
      return {
        errorType,
        headline: `Python does not recognize '${missingName}'`,
        explanation: `You referenced '${missingName}' before assigning a value to it, or its spelling/capitalization differs from where it was defined.`,
        tips: [
          `Check the exact spelling and capitalization of '${missingName}' (Python is case-sensitive).`,
          'Make sure the variable or function is defined above the line where you use it.',
          'If you intended plain text, wrap it in quotes ("...").',
        ],
        lineNumber,
      };
    }

    case 'TypeError':
      return {
        errorType,
        headline: 'An operation received an incompatible data type',
        explanation: `Type mismatch: ${detail}. For example, combining text (str) and numbers (int/float) directly, or calling a function with the wrong number of arguments.`,
        tips: [
          'Convert values explicitly with int(), float(), or str() before combining them.',
          'Check the number of arguments you passed into a function call.',
          'Verify you are not trying to call a non-function (like writing my_list(0) instead of my_list[0]).',
        ],
        lineNumber,
      };

    case 'ValueError':
      return {
        errorType,
        headline: 'The data type was right, but the value itself was invalid',
        explanation: `Value problem: ${detail}. Common examples include passing non-numeric text to int() or unpacking the wrong number of items.`,
        tips: [
          'Inspect the input value right before the failing line using print().',
          'Strip whitespace or validate user input before converting with int() or float().',
          'Wrap risky conversions in a try / except ValueError block when validating untrusted data.',
        ],
        lineNumber,
      };

    case 'IndexError':
      return {
        errorType,
        headline: 'List or sequence index is out of range',
        explanation:
          'You tried to access a position that does not exist in a list, tuple, or string. Remember Python indexes start at 0, so the last valid index is len(items) - 1.',
        tips: [
          'Check len(items) before indexing, or iterate directly with "for item in items:".',
          'Watch out for off-by-one errors when using range(len(items)).',
          'Use negative indexing like items[-1] safely only when the sequence is non-empty.',
        ],
        lineNumber,
      };

    case 'KeyError':
      return {
        errorType,
        headline: `Dictionary key ${detail} was not found`,
        explanation: `You looked up ${detail} in a dictionary using dict[key], but that key does not exist in the dictionary.`,
        tips: [
          'Use my_dict.get(key, default_value) when a key might be missing.',
          'Check key membership first with "if key in my_dict:".',
          'Print my_dict.keys() to verify exact key names and types.',
        ],
        lineNumber,
      };

    case 'ZeroDivisionError':
      return {
        errorType,
        headline: 'Attempted to divide by zero',
        explanation:
          'A division (/), floor division (//), or modulo (%) operation had 0 on the right-hand side.',
        tips: [
          'Guard the division with "if denominator == 0:" (for example, when computing an average on an empty list).',
        ],
        lineNumber,
      };

    case 'AttributeError':
      return {
        errorType,
        headline: 'Object does not have that method or attribute',
        explanation: `Attribute lookup failed: ${detail}. This often happens when a variable is None or a different type than expected.`,
        tips: [
          'Check the variable type with print(type(value)).',
          'Watch out for in-place list methods like list.sort() or list.append(), which return None.',
        ],
        lineNumber,
      };

    case 'FileNotFoundError':
      return {
        errorType,
        headline: 'File does not exist in the workspace filesystem',
        explanation: `Could not open the requested file: ${detail}.`,
        tips: [
          'Check the Files tab in the Output Drawer to see the exact filenames available in this lesson.',
          'Verify spelling and capitalization of the filename.',
        ],
        lineNumber,
      };

    case 'RecursionError':
      return {
        errorType,
        headline: 'Function called itself too many times without stopping',
        explanation:
          'Your recursive function exceeded Python’s maximum call stack depth. This usually means the base case is missing or never reached.',
        tips: [
          'Ensure you have a clear base case that returns without making another recursive call.',
          'Verify each recursive call moves the argument closer to the base case.',
        ],
        lineNumber,
      };

    case 'AssertionError':
      return {
        errorType,
        headline: 'An assertion check failed',
        explanation: detail
          ? `Assertion failed: ${detail}`
          : 'An assert statement evaluated to False because the actual output did not match the expected value.',
        tips: [
          'Compare your function’s return value against the expected test case output.',
          'Make sure your function returns the result instead of only printing it.',
        ],
        lineNumber,
      };

    default:
      return {
        errorType,
        headline: `${errorType}: ${detail}`,
        explanation:
          'An exception occurred while running your Python code. Review the line number and traceback below for exact details.',
        tips: [
          'Check the highlighted line and inspect variable values using print() or the Step Visualizer.',
        ],
        lineNumber,
      };
  }
}
