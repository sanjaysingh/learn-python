import { useEffect, useRef } from 'react';
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import {
  bracketMatching,
  defaultHighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import { Compartment, EditorState, StateEffect, StateField } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  GutterMarker,
  gutter,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';

const setTraceLineEffect = StateEffect.define<number | null>();

const traceLineDeco = Decoration.line({ class: 'cm-trace-active-line' });

const traceLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    let next = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setTraceLineEffect)) {
        if (effect.value && effect.value >= 1 && effect.value <= tr.state.doc.lines) {
          const line = tr.state.doc.line(effect.value);
          next = Decoration.set([traceLineDeco.range(line.from)]);
        } else {
          next = Decoration.none;
        }
      }
    }
    return next;
  },
  provide: (f) => EditorView.decorations.from(f),
});

class TraceArrowMarker extends GutterMarker {
  toDOM() {
    const span = document.createElement('span');
    span.className = 'cm-trace-gutter-marker';
    span.textContent = '▶';
    return span;
  }
}

const traceMarkerInstance = new TraceArrowMarker();

const traceGutterLineField = StateField.define<number | null>({
  create() {
    return null;
  },
  update(val, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setTraceLineEffect)) return effect.value;
    }
    return val;
  },
});

const traceGutter = gutter({
  class: 'cm-trace-gutter',
  lineMarker(view, line) {
    const active = view.state.field(traceGutterLineField);
    if (!active) return null;
    const lineNum = view.state.doc.lineAt(line.from).number;
    return lineNum === active ? traceMarkerInstance : null;
  },
});

const lightTheme = EditorView.theme({
  '&': {
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  '.cm-gutters': {
    backgroundColor: '#f8fafc',
    color: '#64748b',
    borderRight: '1px solid #e2e8f0',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(59, 130, 246, 0.06)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
  },
});

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  theme: 'light' | 'dark';
  activeLine?: number | null;
  onRun?: () => void;
  onRunTests?: () => void;
}

export function CodeEditor({
  value,
  onChange,
  theme,
  activeLine = null,
  onRun,
  onRunTests,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  const onRunTestsRef = useRef(onRunTests);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;
  onRunTestsRef.current = onRunTests;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const themeCompartment = themeCompartmentRef.current;

    const runKeymap = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
      {
        key: 'Shift-Enter',
        run: () => {
          if (onRunTestsRef.current) {
            onRunTestsRef.current();
            return true;
          }
          return false;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        traceGutterLineField,
        traceGutter,
        traceLineField,
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        indentOnInput(),
        indentUnit.of('    '),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        python(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        themeCompartment.of(theme === 'dark' ? oneDark : lightTheme),
        runKeymap,
        keymap.of([
          indentWithTab,
          ...closeBracketsKeymap,
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: container,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Initial mount only; value/theme/activeLine synced in dedicated effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external code value changes (e.g. switching lessons, loading examples, resetting)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  // Sync light/dark theme dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(
        theme === 'dark' ? oneDark : lightTheme,
      ),
    });
  }, [theme]);

  // Sync Step Visualizer active line decoration + scroll into view
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const validLine =
      activeLine && activeLine >= 1 && activeLine <= view.state.doc.lines
        ? activeLine
        : null;
    view.dispatch({
      effects: setTraceLineEffect.of(validLine),
    });
    if (validLine) {
      const lineInfo = view.state.doc.line(validLine);
      view.dispatch({
        effects: EditorView.scrollIntoView(lineInfo.from, { y: 'center' }),
      });
    }
  }, [activeLine]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-hidden bg-white dark:bg-[#282c34]"
      data-testid="code-editor"
    />
  );
}
