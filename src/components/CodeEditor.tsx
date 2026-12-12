import { useEffect, useRef } from 'react';
import { WrapText } from 'lucide-react';
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import { bracketMatching, indentOnInput, indentUnit } from '@codemirror/language';
import { Compartment, EditorState, StateEffect, StateField } from '@codemirror/state';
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
import { useAppStore } from '../store/useAppStore';
import { getEditorBackground, getEditorThemeExtension } from '../themes/editorThemes';
import type { ThemeId } from '../themes/themes';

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

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  theme: ThemeId;
  wordWrap?: boolean;
  activeLine?: number | null;
  onRun?: () => void;
  onRunTests?: () => void;
}

export function WordWrapToggle() {
  const enabled = useAppStore((s) => s.wordWrap);
  const toggleWordWrap = useAppStore((s) => s.toggleWordWrap);

  return (
    <button
      type="button"
      onClick={toggleWordWrap}
      aria-pressed={enabled}
      aria-label="Toggle word wrap"
      title={enabled ? 'Word wrap on' : 'Word wrap off'}
      data-testid="word-wrap-toggle"
      className="p-1.5 transition-colors cursor-pointer hover:bg-[var(--surface-hover)]"
      style={{
        borderRadius: 'var(--radius-sm)',
        color: enabled ? 'var(--accent)' : 'var(--ink-muted)',
        backgroundColor: enabled ? 'var(--accent-soft)' : undefined,
      }}
    >
      <WrapText className="w-3.5 h-3.5" />
    </button>
  );
}

export function CodeEditor({
  value,
  onChange,
  theme,
  wordWrap = false,
  activeLine = null,
  onRun,
  onRunTests,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef(new Compartment());
  const wrapCompartmentRef = useRef(new Compartment());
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
    const wrapCompartment = wrapCompartmentRef.current;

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
        themeCompartment.of(getEditorThemeExtension(theme)),
        wrapCompartment.of(wordWrap ? EditorView.lineWrapping : []),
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
    // Initial mount only; value/theme/wordWrap/activeLine synced in dedicated effects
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

  // Sync studio theme dynamically
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(getEditorThemeExtension(theme)),
    });
  }, [theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: wrapCompartmentRef.current.reconfigure(
        wordWrap ? EditorView.lineWrapping : [],
      ),
    });
  }, [wordWrap]);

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
      style={{ backgroundColor: getEditorBackground(theme) }}
      className="h-full w-full overflow-hidden"
      data-testid="code-editor"
    />
  );
}
