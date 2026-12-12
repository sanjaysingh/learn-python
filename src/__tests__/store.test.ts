import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../store/useAppStore';

describe('useAppStore', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllProgress();
  });

  it('tracks completed lessons without duplicates and saves/resets code', () => {
    const store = useAppStore.getState();
    store.markLessonCompleted('first-steps-variables-math');
    store.markLessonCompleted('first-steps-variables-math');
    expect(useAppStore.getState().completedLessons).toEqual([
      'first-steps-variables-math',
    ]);

    store.saveLessonCode('first-steps-variables-math', 'x = 42');
    expect(useAppStore.getState().savedCode['first-steps-variables-math']).toBe('x = 42');

    store.resetLessonCode('first-steps-variables-math');
    expect(useAppStore.getState().savedCode['first-steps-variables-math']).toBeUndefined();
  });

  it('toggles the editor word wrap preference', () => {
    useAppStore.setState({ wordWrap: false });
    useAppStore.getState().toggleWordWrap();
    expect(useAppStore.getState().wordWrap).toBe(true);
    useAppStore.getState().toggleWordWrap();
    expect(useAppStore.getState().wordWrap).toBe(false);
  });

  it('caps progressive hints at maxHints', () => {
    const store = useAppStore.getState();
    store.revealNextHint('loops-and-iteration', 3);
    store.revealNextHint('loops-and-iteration', 3);
    store.revealNextHint('loops-and-iteration', 3);
    store.revealNextHint('loops-and-iteration', 3);
    expect(useAppStore.getState().revealedHints['loops-and-iteration']).toBe(3);
  });

  it('exports and restores valid JSON backups and rejects invalid payloads', () => {
    const store = useAppStore.getState();
    store.markLessonCompleted('web-http-routing');
    store.saveLessonCode('web-http-routing', '# saved route');
    const backup = store.exportBackup();

    store.resetAllProgress();
    expect(useAppStore.getState().completedLessons).toEqual([]);

    const ok = store.importBackup(backup);
    expect(ok.ok).toBe(true);
    expect(useAppStore.getState().completedLessons).toEqual(['web-http-routing']);
    expect(useAppStore.getState().savedCode['web-http-routing']).toBe('# saved route');

    const bad = store.importBackup({ version: 99 });
    expect(bad.ok).toBe(false);
    expect(bad.error).toBeTruthy();
  });

  it('creates, updates, and deletes playground scripts while keeping at least one', () => {
    const store = useAppStore.getState();
    const initialCount = store.playgroundScripts.length;
    const id = store.createPlaygroundScript('demo', 'print(1)');
    expect(useAppStore.getState().playgroundScripts).toHaveLength(initialCount + 1);
    expect(useAppStore.getState().activePlaygroundId).toBe(id);

    store.updatePlaygroundScript(id, { code: 'print(2)' });
    const updated = useAppStore.getState().playgroundScripts.find((s) => s.id === id);
    expect(updated?.code).toBe('print(2)');
    expect(updated?.name).toBe('demo.py');

    store.deletePlaygroundScript(id);
    expect(useAppStore.getState().playgroundScripts).toHaveLength(initialCount);
  });

  it('reuses an existing playground script when a starter template is loaded again', () => {
    const store = useAppStore.getState();
    const firstId = store.createPlaygroundScript(
      'data-matplotlib.py',
      'print("first")',
      '',
      { reuseExisting: true },
    );
    const secondId = store.createPlaygroundScript(
      'data-matplotlib.py',
      'print("second")',
      '',
      { reuseExisting: true },
    );

    expect(secondId).toBe(firstId);
    expect(
      useAppStore.getState().playgroundScripts.filter((s) => s.name === 'data-matplotlib.py'),
    ).toHaveLength(1);
    expect(useAppStore.getState().activePlaygroundId).toBe(firstId);
  });

  it('assigns a unique filename when creating a custom script with a taken name', () => {
    const store = useAppStore.getState();
    store.createPlaygroundScript('demo', 'print(1)');
    const secondId = store.createPlaygroundScript('demo', 'print(2)');
    const second = useAppStore.getState().playgroundScripts.find((s) => s.id === secondId);
    expect(second?.name).toBe('demo-2.py');
  });
});
