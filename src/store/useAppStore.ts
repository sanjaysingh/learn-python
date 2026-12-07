import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_THEME, normalizeThemeId, type ThemeId } from '../themes/themes';

export interface PlaygroundScript {
  id: string;
  name: string;
  code: string;
  stdin: string;
  updatedAt: number;
}

export interface PersistedBackup {
  version: 1;
  exportedAt: string;
  completedLessons: string[];
  savedCode: Record<string, string>;
  revealedHints: Record<string, number>;
  playgroundScripts: PlaygroundScript[];
  lastLessonId: string | null;
}

interface AppState {
  theme: ThemeId;
  completedLessons: string[];
  savedCode: Record<string, string>;
  revealedHints: Record<string, number>;
  lastLessonId: string | null;
  playgroundScripts: PlaygroundScript[];
  activePlaygroundId: string;

  setTheme: (theme: ThemeId) => void;
  toggleTheme: () => void;
  markLessonCompleted: (lessonId: string) => void;
  saveLessonCode: (lessonId: string, code: string) => void;
  resetLessonCode: (lessonId: string) => void;
  revealNextHint: (lessonId: string, maxHints?: number) => void;
  setLastLessonId: (lessonId: string) => void;

  createPlaygroundScript: (name: string, code?: string, stdin?: string) => string;
  updatePlaygroundScript: (id: string, patch: Partial<Pick<PlaygroundScript, 'name' | 'code' | 'stdin'>>) => void;
  deletePlaygroundScript: (id: string) => void;
  setActivePlaygroundId: (id: string) => void;

  exportBackup: () => PersistedBackup;
  importBackup: (raw: unknown) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const DEFAULT_SCRIPT_ID = 'welcome-script';

const DEFAULT_PLAYGROUND_SCRIPTS: PlaygroundScript[] = [
  {
    id: DEFAULT_SCRIPT_ID,
    name: 'scratchpad.py',
    code: `# Welcome to the PyCraft Playground!
# Write any Python 3 code here, trace it step-by-step, or import numpy, pandas & matplotlib.

def fibonacci(n: int) -> list[int]:
    seq = [0, 1]
    for _ in range(2, n):
        seq.append(seq[-1] + seq[-2])
    return seq[:n]

nums = fibonacci(10)
print("First 10 Fibonacci numbers:", nums)
print("Sum:", sum(nums))
`,
    stdin: '',
    updatedAt: Date.now(),
  },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: DEFAULT_THEME,
      completedLessons: [],
      savedCode: {},
      revealedHints: {},
      lastLessonId: null,
      playgroundScripts: DEFAULT_PLAYGROUND_SCRIPTS,
      activePlaygroundId: DEFAULT_SCRIPT_ID,

      setTheme: (theme) => set({ theme: normalizeThemeId(theme) }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      markLessonCompleted: (lessonId) =>
        set((state) =>
          state.completedLessons.includes(lessonId)
            ? state
            : { completedLessons: [...state.completedLessons, lessonId] },
        ),

      saveLessonCode: (lessonId, code) =>
        set((state) => ({
          savedCode: { ...state.savedCode, [lessonId]: code },
        })),

      resetLessonCode: (lessonId) =>
        set((state) => {
          const next = { ...state.savedCode };
          delete next[lessonId];
          return { savedCode: next };
        }),

      revealNextHint: (lessonId, maxHints = 3) =>
        set((state) => {
          const current = state.revealedHints[lessonId] ?? 0;
          if (current >= maxHints) return state;
          return {
            revealedHints: { ...state.revealedHints, [lessonId]: current + 1 },
          };
        }),

      setLastLessonId: (lessonId) => set({ lastLessonId: lessonId }),

      createPlaygroundScript: (name, code = '', stdin = '') => {
        const id = `script-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const cleanName = name.trim().endsWith('.py') ? name.trim() : `${name.trim() || 'untitled'}.py`;
        const nextScript: PlaygroundScript = {
          id,
          name: cleanName,
          code,
          stdin,
          updatedAt: Date.now(),
        };
        set((state) => ({
          playgroundScripts: [...state.playgroundScripts, nextScript],
          activePlaygroundId: id,
        }));
        return id;
      },

      updatePlaygroundScript: (id, patch) =>
        set((state) => ({
          playgroundScripts: state.playgroundScripts.map((script) =>
            script.id === id ? { ...script, ...patch, updatedAt: Date.now() } : script,
          ),
        })),

      deletePlaygroundScript: (id) =>
        set((state) => {
          if (state.playgroundScripts.length <= 1) return state;
          const remaining = state.playgroundScripts.filter((s) => s.id !== id);
          const nextActive =
            state.activePlaygroundId === id ? remaining[0].id : state.activePlaygroundId;
          return {
            playgroundScripts: remaining,
            activePlaygroundId: nextActive,
          };
        }),

      setActivePlaygroundId: (id) => set({ activePlaygroundId: id }),

      exportBackup: () => {
        const s = get();
        return {
          version: 1,
          exportedAt: new Date().toISOString(),
          completedLessons: s.completedLessons,
          savedCode: s.savedCode,
          revealedHints: s.revealedHints,
          playgroundScripts: s.playgroundScripts,
          lastLessonId: s.lastLessonId,
        };
      },

      importBackup: (raw) => {
        if (!raw || typeof raw !== 'object') {
          return { ok: false, error: 'Backup file must be a valid JSON object.' };
        }
        const data = raw as Partial<PersistedBackup>;
        if (data.version !== 1 || !Array.isArray(data.completedLessons)) {
          return {
            ok: false,
            error: 'Unsupported backup format. Expected a PyCraft version 1 backup file.',
          };
        }
        const safeCompleted = data.completedLessons.filter(
          (id): id is string => typeof id === 'string',
        );
        const safeSavedCode: Record<string, string> = {};
        if (data.savedCode && typeof data.savedCode === 'object') {
          for (const [k, v] of Object.entries(data.savedCode)) {
            if (typeof v === 'string') safeSavedCode[k] = v;
          }
        }
        const safeHints: Record<string, number> = {};
        if (data.revealedHints && typeof data.revealedHints === 'object') {
          for (const [k, v] of Object.entries(data.revealedHints)) {
            if (typeof v === 'number' && Number.isFinite(v)) safeHints[k] = v;
          }
        }
        const safeScripts =
          Array.isArray(data.playgroundScripts) && data.playgroundScripts.length > 0
            ? data.playgroundScripts.filter(
                (item): item is PlaygroundScript =>
                  Boolean(item) &&
                  typeof item.id === 'string' &&
                  typeof item.name === 'string' &&
                  typeof item.code === 'string',
              )
            : get().playgroundScripts;

        set({
          completedLessons: Array.from(new Set(safeCompleted)),
          savedCode: safeSavedCode,
          revealedHints: safeHints,
          lastLessonId: typeof data.lastLessonId === 'string' ? data.lastLessonId : null,
          playgroundScripts:
            safeScripts.length > 0 ? safeScripts : DEFAULT_PLAYGROUND_SCRIPTS,
          activePlaygroundId:
            safeScripts.length > 0 ? safeScripts[0].id : DEFAULT_SCRIPT_ID,
        });
        return { ok: true };
      },

      resetAllProgress: () =>
        set({
          completedLessons: [],
          savedCode: {},
          revealedHints: {},
          lastLessonId: null,
          playgroundScripts: DEFAULT_PLAYGROUND_SCRIPTS,
          activePlaygroundId: DEFAULT_SCRIPT_ID,
        }),
    }),
    {
      name: 'pycraft-storage-v1',
      merge: (persisted, current) => {
        const merged = { ...current, ...(persisted as Partial<AppState>) };
        merged.theme = normalizeThemeId(merged.theme);
        return merged;
      },
    },
  ),
);
