import { describe, expect, it } from 'vitest';
import {
  formatLessonNumber,
  getAdjacentLessons,
  getLessonById,
  getLessonsByTrack,
  LESSONS,
  TRACKS,
} from '../data/curriculum';
import { PLAYGROUND_TEMPLATES } from '../data/curriculum/templates';

describe('Curriculum Integrity', () => {
  it('defines 4 distinct tracks with dedicated Web and Data tracks', () => {
    expect(TRACKS).toHaveLength(4);
    expect(TRACKS.map((t) => t.id)).toEqual(['foundations', 'applied', 'web', 'data']);
  });

  it('has 18 uniquely numbered lessons covering all 4 tracks', () => {
    expect(LESSONS).toHaveLength(18);
    const ids = new Set(LESSONS.map((l) => l.id));
    expect(ids.size).toBe(18);

    const challengeIds = new Set<string>();
    LESSONS.forEach((lesson, idx) => {
      expect(lesson.number).toBe(idx + 1);
      expect(lesson.sections.length).toBeGreaterThan(0);
      expect(lesson.challenges.length).toBeGreaterThanOrEqual(2);
      for (const challenge of lesson.challenges) {
        expect(challengeIds.has(challenge.id)).toBe(false);
        challengeIds.add(challenge.id);
        expect(challenge.starterCode.trim().length).toBeGreaterThan(10);
        expect(challenge.solutionCode.trim().length).toBeGreaterThan(10);
        expect(challenge.hints).toHaveLength(3);
        expect(challenge.tests.length).toBeGreaterThanOrEqual(2);
      }
    });

    expect(getLessonsByTrack('foundations')).toHaveLength(7);
    expect(getLessonsByTrack('applied')).toHaveLength(5);
    expect(getLessonsByTrack('web')).toHaveLength(3);
    expect(getLessonsByTrack('data')).toHaveLength(3);
  });

  it('enforces zero-leak progression in Track 1 Foundations', () => {
    const foundations = getLessonsByTrack('foundations');

    const exampleCode = (lesson: (typeof foundations)[number]) =>
      lesson.sections
        .flatMap((s) => [
          ...(s.example ? [s.example.code] : []),
          ...(s.examples ?? []).map((ex) => ex.code),
        ])
        .join('\n');

    // Lesson 1: no def, no f-strings, no input(), no loops, no type hints
    const challengeCode = (lesson: (typeof foundations)[number]) =>
      lesson.challenges
        .flatMap((challenge) => [challenge.starterCode, challenge.solutionCode])
        .join('\n');

    const lesson1Code = [exampleCode(foundations[0]), challengeCode(foundations[0])].join(
      '\n',
    );
    expect(lesson1Code).not.toMatch(/\bdef\s+/);
    expect(lesson1Code).not.toMatch(/\bf["']/);
    expect(lesson1Code).not.toMatch(/\binput\(/);
    expect(lesson1Code).not.toMatch(/\b(for|while)\s+/);

    // Lessons 1-4: no def functions before Lesson 5 introduces def
    for (const lesson of foundations.slice(0, 4)) {
      const allCode = [exampleCode(lesson), challengeCode(lesson)].join('\n');
      expect(allCode).not.toMatch(/\bdef\s+/);
    }

    // All of Track 1 (Lessons 1-7): no function return type annotations (->)
    for (const lesson of foundations) {
      const allCode = [exampleCode(lesson), challengeCode(lesson)].join('\n');
      expect(allCode).not.toMatch(/\)\s*->\s*/);
    }
  });

  it('gives the first four lessons a short ramp of examples before the challenge', () => {
    const foundations = getLessonsByTrack('foundations');
    for (const lesson of foundations.slice(0, 4)) {
      const examples = lesson.sections.flatMap((s) => [
        ...(s.example ? [s.example] : []),
        ...(s.examples ?? []),
      ]);
      expect(examples.length).toBeGreaterThanOrEqual(4);
      for (const ex of examples) {
        expect(ex.title.trim().length).toBeGreaterThan(3);
        expect(ex.code.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it('numbers lessons within each track', () => {
    expect(formatLessonNumber(getLessonsByTrack('foundations')[0])).toBe('1.1');
    expect(formatLessonNumber(getLessonsByTrack('foundations')[6])).toBe('1.7');
    expect(formatLessonNumber(getLessonsByTrack('applied')[0])).toBe('2.1');
    expect(formatLessonNumber(getLessonsByTrack('web')[2])).toBe('3.3');
    expect(formatLessonNumber(getLessonsByTrack('data')[2])).toBe('4.3');
  });

  it('supports lesson lookup and prev/next navigation', () => {
    const first = getLessonById(LESSONS[0].id);
    expect(first?.number).toBe(1);
    const adjFirst = getAdjacentLessons(LESSONS[0].id);
    expect(adjFirst.prev).toBeUndefined();
    expect(adjFirst.next?.id).toBe(LESSONS[1].id);

    const last = LESSONS[LESSONS.length - 1];
    const adjLast = getAdjacentLessons(last.id);
    expect(adjLast.next).toBeUndefined();
    expect(adjLast.prev?.id).toBe(LESSONS[LESSONS.length - 2].id);
  });

  it('provides 10+ runnable real-data examples in every Data & Visualization lesson', () => {
    const dataLessons = getLessonsByTrack('data');
    expect(dataLessons).toHaveLength(3);

    for (const lesson of dataLessons) {
      const examples = lesson.sections.flatMap((s) => [
        ...(s.example ? [s.example] : []),
        ...(s.examples ?? []),
      ]);
      expect(examples.length).toBeGreaterThanOrEqual(10);
      expect(Object.keys(lesson.files ?? {}).length).toBeGreaterThanOrEqual(3);
      for (const ex of examples) {
        expect(ex.title.trim().length).toBeGreaterThan(3);
        expect(ex.description.trim().length).toBeGreaterThan(5);
        expect(ex.code.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it('keeps all curriculum and template text strictly audience-neutral', () => {
    const serialized = JSON.stringify({ TRACKS, LESSONS, PLAYGROUND_TEMPLATES });
    expect(serialized).not.toMatch(/\b(high school|professional|college|ap cs)\b/i);
  });
});
