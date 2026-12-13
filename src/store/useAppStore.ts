import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LESSONS } from '../data/curriculum';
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
  completedChallenges?: string[];
  savedCode: Record<string, string>;
  revealedHints: Record<string, number>;
  playgroundScripts: PlaygroundScript[];
  lastLessonId: string | null;
}

interface AppState {
  theme: ThemeId;
  wordWrap: boolean;
  completedLessons: string[];
  completedChallenges: string[];
  savedCode: Record<string, string>;
  revealedHints: Record<string, number>;
  lastLessonId: string | null;
  playgroundScripts: PlaygroundScript[];
  activePlaygroundId: string;

  setTheme: (theme: ThemeId) => void;
  toggleTheme: () => void;
  toggleWordWrap: () => void;
  markLessonCompleted: (lessonId: string) => void;
  recordChallengePassed: (
    lessonId: string,
    challengeId: string,
    allChallengeIds: string[],
  ) => void;
  saveLessonCode: (lessonId: string, code: string) => void;
  resetLessonCode: (lessonId: string) => void;
  revealNextHint: (lessonId: string, maxHints?: number) => void;
  setLastLessonId: (lessonId: string) => void;

  createPlaygroundScript: (
    name: string,
    code?: string,
    stdin?: string,
    options?: { reuseExisting?: boolean },
  ) => string;
  updatePlaygroundScript: (id: string, patch: Partial<Pick<PlaygroundScript, 'name' | 'code' | 'stdin'>>) => void;
  deletePlaygroundScript: (id: string) => void;
  setActivePlaygroundId: (id: string) => void;

  exportBackup: () => PersistedBackup;
  importBackup: (raw: unknown) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const DEFAULT_SCRIPT_ID = 'welcome-script';

function normalizeScriptName(name: string): string {
  const trimmed = name.trim();
  return trimmed.endsWith('.py') ? trimmed : `${trimmed || 'untitled'}.py`;
}

function uniqueScriptName(name: string, existing: PlaygroundScript[]): string {
  const base = normalizeScriptName(name);
  const taken = new Set(existing.map((s) => s.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;

  const stem = base.replace(/\.py$/i, '');
  let n = 2;
  let candidate = `${stem}-${n}.py`;
  while (taken.has(candidate.toLowerCase())) {
    n += 1;
    candidate = `${stem}-${n}.py`;
  }
  return candidate;
}

/** Keep one script per filename (latest edit wins) so template clicks cannot pile up copies. */
function dedupePlaygroundScripts(
  scripts: PlaygroundScript[],
  preferredId: string | null,
): { scripts: PlaygroundScript[]; activeId: string } {
  const byName = new Map<string, PlaygroundScript>();

  for (const script of scripts) {
    const key = script.name.toLowerCase();
    const current = byName.get(key);
    if (!current) {
      byName.set(key, script);
      continue;
    }
    if (script.id === preferredId) {
      byName.set(key, script);
      continue;
    }
    if (current.id === preferredId) continue;
    if (script.updatedAt >= current.updatedAt) {
      byName.set(key, script);
    }
  }

  const next = Array.from(byName.values());
  const activeId =
    preferredId && next.some((s) => s.id === preferredId)
      ? preferredId
      : (next[0]?.id ?? DEFAULT_SCRIPT_ID);

  return {
    scripts: next.length > 0 ? next : DEFAULT_PLAYGROUND_SCRIPTS,
    activeId: next.length > 0 ? activeId : DEFAULT_SCRIPT_ID,
  };
}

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
      wordWrap: false,
      completedLessons: [],
      completedChallenges: [],
      savedCode: {},
      revealedHints: {},
      lastLessonId: null,
      playgroundScripts: DEFAULT_PLAYGROUND_SCRIPTS,
      activePlaygroundId: DEFAULT_SCRIPT_ID,

      setTheme: (theme) => set({ theme: normalizeThemeId(theme) }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      toggleWordWrap: () => set((state) => ({ wordWrap: !state.wordWrap })),

      markLessonCompleted: (lessonId) =>
        set((state) =>
          state.completedLessons.includes(lessonId)
            ? state
            : { completedLessons: [...state.completedLessons, lessonId] },
        ),

      recordChallengePassed: (lessonId, challengeId, allChallengeIds) =>
        set((state) => {
          const completedChallenges = state.completedChallenges.includes(challengeId)
            ? state.completedChallenges
            : [...state.completedChallenges, challengeId];
          const allDone = allChallengeIds.every((id) => completedChallenges.includes(id));
          let completedLessons = state.completedLessons;
          if (allDone && !completedLessons.includes(lessonId)) {
            completedLessons = [...completedLessons, lessonId];
          } else if (!allDone) {
            completedLessons = completedLessons.filter((id) => id !== lessonId);
          }
          return { completedChallenges, completedLessons };
        }),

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

      createPlaygroundScript: (name, code = '', stdin = '', options) => {
        const existing = get().playgroundScripts;
        const requestedName = normalizeScriptName(name);

        if (options?.reuseExisting) {
          const match = existing.find(
            (s) => s.name.toLowerCase() === requestedName.toLowerCase(),
          );
          if (match) {
            set({ activePlaygroundId: match.id });
            return match.id;
          }
        }

        const id = `script-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const nextScript: PlaygroundScript = {
          id,
          name: options?.reuseExisting
            ? requestedName
            : uniqueScriptName(requestedName, existing),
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
          completedChallenges: s.completedChallenges,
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
        const safeChallenges = Array.isArray(data.completedChallenges)
          ? data.completedChallenges.filter((id): id is string => typeof id === 'string')
          : [];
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
          completedChallenges: Array.from(new Set(safeChallenges)),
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
          completedChallenges: [],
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
        const stored = (persisted ?? {}) as Partial<AppState>;
        const merged = { ...current, ...stored };
        merged.theme = normalizeThemeId(merged.theme);
        merged.wordWrap = merged.wordWrap === true;
        merged.savedCode = { ...(merged.savedCode ?? {}) };
        merged.revealedHints = { ...(merged.revealedHints ?? {}) };
        if (!Array.isArray(stored.completedChallenges)) {
          const seeded: string[] = [];
          const previousLessons = Array.isArray(merged.completedLessons)
            ? merged.completedLessons
            : [];
          for (const lessonId of previousLessons) {
            const first = LESSONS.find((lesson) => lesson.id === lessonId)?.challenges[0];
            if (first) seeded.push(first.id);
          }
          merged.completedChallenges = seeded;
          merged.completedLessons = previousLessons.filter((lessonId) => {
            const lesson = LESSONS.find((item) => item.id === lessonId);
            return Boolean(
              lesson && lesson.challenges.every((challenge) => seeded.includes(challenge.id)),
            );
          });
        }
        for (const lesson of LESSONS) {
          const firstId = lesson.challenges[0]?.id;
          if (!firstId) continue;
          const legacyCode = merged.savedCode[lesson.id];
          if (typeof legacyCode === 'string' && merged.savedCode[firstId] === undefined) {
            merged.savedCode[firstId] = legacyCode;
            delete merged.savedCode[lesson.id];
          }
          const legacyHints = merged.revealedHints[lesson.id];
          if (typeof legacyHints === 'number' && merged.revealedHints[firstId] === undefined) {
            merged.revealedHints[firstId] = legacyHints;
            delete merged.revealedHints[lesson.id];
          }
        }
        if (Array.isArray(merged.playgroundScripts)) {
          const deduped = dedupePlaygroundScripts(
            merged.playgroundScripts,
            typeof merged.activePlaygroundId === 'string'
              ? merged.activePlaygroundId
              : null,
          );
          merged.playgroundScripts = deduped.scripts;
          merged.activePlaygroundId = deduped.activeId;
        }
        return merged;
      },
    },
  ),
);
