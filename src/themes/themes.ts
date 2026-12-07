export type ThemeId = 'light' | 'dark';

export const DEFAULT_THEME: ThemeId = 'light';

/** Map persisted / legacy theme IDs onto light | dark. */
export function normalizeThemeId(value: unknown): ThemeId {
  if (value === 'dark' || value === 'observatory' || value === 'kyoto') {
    return 'dark';
  }
  // light, atelier, braun, or anything unknown → light
  return 'light';
}

export function isDarkTheme(theme: ThemeId): boolean {
  return theme === 'dark';
}
