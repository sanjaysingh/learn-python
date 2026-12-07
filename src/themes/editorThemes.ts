import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import type { ThemeId } from './themes';

interface EditorPalette {
  dark: boolean;
  bg: string;
  fg: string;
  gutterBg: string;
  gutterFg: string;
  gutterBorder: string;
  activeLine: string;
  activeGutter: string;
  selection: string;
  cursor: string;
  keyword: string;
  string: string;
  number: string;
  comment: string;
  func: string;
  type: string;
  operator: string;
  variable: string;
  property: string;
  punctuation: string;
}

const PALETTES: Record<ThemeId, EditorPalette> = {
  light: {
    dark: false,
    bg: '#F7F9FB',
    fg: '#1A1F26',
    gutterBg: '#EEF1F4',
    gutterFg: '#6B7687',
    gutterBorder: '#D5DDE6',
    activeLine: 'rgba(47, 91, 255, 0.05)',
    activeGutter: 'rgba(47, 91, 255, 0.09)',
    selection: 'rgba(47, 91, 255, 0.16)',
    cursor: '#2F5BFF',
    keyword: '#2448D6',
    string: '#0F766E',
    number: '#A65F10',
    comment: '#7A8494',
    func: '#2F5BFF',
    type: '#5B4FCF',
    operator: '#3D4654',
    variable: '#1A1F26',
    property: '#3D5368',
    punctuation: '#6B7687',
  },
  dark: {
    dark: true,
    bg: '#151920',
    fg: '#E8ECF1',
    gutterBg: '#10141A',
    gutterFg: '#6E7888',
    gutterBorder: '#252B35',
    activeLine: 'rgba(107, 140, 255, 0.08)',
    activeGutter: 'rgba(107, 140, 255, 0.12)',
    selection: 'rgba(107, 140, 255, 0.22)',
    cursor: '#6B8CFF',
    keyword: '#89A3FF',
    string: '#3DCFB5',
    number: '#E0A04A',
    comment: '#6E7888',
    func: '#6B8CFF',
    type: '#9B8CFF',
    operator: '#B5BECB',
    variable: '#E8ECF1',
    property: '#A8C0D8',
    punctuation: '#7E8898',
  },
};

function buildThemeExtension(p: EditorPalette): Extension {
  const editorTheme = EditorView.theme(
    {
      '&': {
        backgroundColor: p.bg,
        color: p.fg,
      },
      '.cm-content': {
        caretColor: p.cursor,
        padding: '10px 0',
      },
      '.cm-cursor, .cm-dropCursor': {
        borderLeftColor: p.cursor,
        borderLeftWidth: '2px',
      },
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
        {
          backgroundColor: p.selection,
        },
      '.cm-gutters': {
        backgroundColor: p.gutterBg,
        color: p.gutterFg,
        borderRight: `1px solid ${p.gutterBorder}`,
        paddingRight: '4px',
      },
      '.cm-activeLine': {
        backgroundColor: p.activeLine,
      },
      '.cm-activeLineGutter': {
        backgroundColor: p.activeGutter,
        color: p.fg,
      },
      '.cm-matchingBracket': {
        backgroundColor: p.selection,
        outline: `1px solid ${p.cursor}`,
      },
      '.cm-tooltip': {
        backgroundColor: p.gutterBg,
        border: `1px solid ${p.gutterBorder}`,
        color: p.fg,
      },
      '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
        backgroundColor: p.selection,
        color: p.fg,
      },
    },
    { dark: p.dark },
  );

  const highlightStyle = HighlightStyle.define([
    { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: p.keyword, fontWeight: '500' },
    { tag: [t.string, t.special(t.string), t.regexp], color: p.string },
    { tag: [t.number, t.integer, t.float, t.bool, t.null, t.atom], color: p.number },
    { tag: [t.comment, t.lineComment, t.blockComment], color: p.comment, fontStyle: 'italic' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.variableName)], color: p.func },
    { tag: [t.className, t.typeName, t.standard(t.variableName), t.self], color: p.type },
    { tag: [t.operator, t.compareOperator, t.arithmeticOperator, t.logicOperator], color: p.operator },
    { tag: [t.propertyName, t.attributeName], color: p.property },
    { tag: [t.variableName], color: p.variable },
    { tag: [t.punctuation, t.bracket, t.paren, t.brace, t.squareBracket], color: p.punctuation },
  ]);

  return [editorTheme, syntaxHighlighting(highlightStyle)];
}

const THEME_CACHE: Record<ThemeId, Extension> = {
  light: buildThemeExtension(PALETTES.light),
  dark: buildThemeExtension(PALETTES.dark),
};

export function getEditorThemeExtension(theme: ThemeId): Extension {
  return THEME_CACHE[theme] ?? THEME_CACHE.light;
}

export function getEditorBackground(theme: ThemeId): string {
  return PALETTES[theme]?.bg ?? PALETTES.light.bg;
}
