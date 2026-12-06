import { describe, expect, it } from 'vitest';
import { explainPythonError } from '../utils/errorExplainer';

describe('explainPythonError', () => {
  it('returns null for empty input', () => {
    expect(explainPythonError('')).toBeNull();
    expect(explainPythonError('   ')).toBeNull();
  });

  it('extracts NameError details and user script line number', () => {
    const tb = `Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(totl)
NameError: name 'totl' is not defined`;
    const explained = explainPythonError(tb);
    expect(explained).not.toBeNull();
    expect(explained?.errorType).toBe('NameError');
    expect(explained?.lineNumber).toBe(7);
    expect(explained?.headline).toContain('totl');
    expect(explained?.tips.length).toBeGreaterThan(0);
  });

  it('explains IndentationError clearly', () => {
    const tb = `  File "main.py", line 3
    return x
IndentationError: expected an indented block after function definition`;
    const explained = explainPythonError(tb);
    expect(explained?.errorType).toBe('IndentationError');
    expect(explained?.lineNumber).toBe(3);
    expect(explained?.headline.toLowerCase()).toContain('indentation');
  });

  it('explains ZeroDivisionError and KeyError', () => {
    const zero = explainPythonError(
      'File "main.py", line 12\nZeroDivisionError: division by zero',
    );
    expect(zero?.errorType).toBe('ZeroDivisionError');
    expect(zero?.lineNumber).toBe(12);

    const key = explainPythonError(`File "main.py", line 5\nKeyError: 'email'`);
    expect(key?.errorType).toBe('KeyError');
    expect(key?.headline).toContain('email');
  });
});
