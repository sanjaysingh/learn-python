import type { Lesson, Track, TrackId } from '../../types/curriculum';
import { APPLIED_LESSONS } from './applied';
import { DATA_LESSONS } from './data';
import { FOUNDATIONS_LESSONS } from './foundations';
import { WEB_LESSONS } from './web';

export const TRACKS: Track[] = [
  {
    id: 'foundations',
    order: 1,
    title: 'Core Foundations',
    tagline: 'Variables, control flow, loops, functions, and memory models',
    description:
      'Build rock-solid Python fluency from first principles through practical mini-programs and interactive memory visualization.',
    accent: 'blue',
    icon: 'compass',
  },
  {
    id: 'applied',
    order: 2,
    title: 'Applied & Modern Python',
    tagline: 'Files, error handling, OOP, algorithms, generators & decorators',
    description:
      'Structure resilient, idiomatic Python programs using CSV file I/O, dataclasses, recursion, pattern matching, and decorators.',
    accent: 'violet',
    icon: 'layers',
  },
  {
    id: 'web',
    order: 3,
    title: 'Web Application Development',
    tagline: 'HTTP routing, REST APIs, SQLite databases, and dynamic HTML',
    description:
      'Design and test real Python web routes, SQLite-backed CRUD APIs, and XSS-safe HTML templates right inside your browser.',
    accent: 'emerald',
    icon: 'globe',
  },
  {
    id: 'data',
    order: 4,
    title: 'Data & Scientific Computing',
    tagline: 'Vectorized NumPy, Pandas tables, and Matplotlib charts',
    description:
      'Run numerical simulations, transform real datasets with Pandas DataFrames, and render multi-panel visualizations with Matplotlib.',
    accent: 'amber',
    icon: 'chart',
  },
];

export const LESSONS: Lesson[] = [
  ...FOUNDATIONS_LESSONS,
  ...APPLIED_LESSONS,
  ...WEB_LESSONS,
  ...DATA_LESSONS,
];

export function getLessonById(id: string | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSONS.find((lesson) => lesson.id === id);
}

export function getTrackById(id: TrackId): Track {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0];
}

export function getLessonsByTrack(trackId: TrackId): Lesson[] {
  return LESSONS.filter((lesson) => lesson.trackId === trackId);
}

/** Track-relative label, e.g. the third lesson in track 2 is "2.3". */
export function formatLessonNumber(lesson: Lesson): string {
  const track = getTrackById(lesson.trackId);
  const index = getLessonsByTrack(lesson.trackId).findIndex((item) => item.id === lesson.id);
  return `${track.order}.${index + 1}`;
}

export function getAdjacentLessons(lessonId: string): {
  prev: Lesson | undefined;
  next: Lesson | undefined;
} {
  const index = LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) return { prev: undefined, next: undefined };
  return {
    prev: index > 0 ? LESSONS[index - 1] : undefined,
    next: index < LESSONS.length - 1 ? LESSONS[index + 1] : undefined,
  };
}
