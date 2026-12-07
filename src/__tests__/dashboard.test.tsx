import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { DashboardPage } from '../pages/DashboardPage';
import { useAppStore } from '../store/useAppStore';

describe('DashboardPage', () => {
  beforeEach(() => {
    useAppStore.getState().resetAllProgress();
  });

  it('renders all 4 tracks and progress summary cleanly without persona wording', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    // Track titles appear in both the study ledger and syllabus cards
    expect(screen.getAllByText('Core Foundations').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Applied & Modern Python').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Web Application Development').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Data & Scientific Computing').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('0%')).toBeInTheDocument();

    const bodyText = document.body.textContent ?? '';
    expect(bodyText).not.toMatch(/\b(high school|professional|college)\b/i);
  });

  it('reflects completed lesson progress percentage', () => {
    useAppStore.getState().markLessonCompleted('first-steps-variables-math');
    useAppStore.getState().markLessonCompleted('strings-formatting-input');
    useAppStore.getState().markLessonCompleted('booleans-control-flow');
    useAppStore.getState().markLessonCompleted('loops-and-iteration');
    useAppStore.getState().markLessonCompleted('functions-and-scope');
    useAppStore.getState().markLessonCompleted('lists-tuples-aliasing');
    useAppStore.getState().markLessonCompleted('dictionaries-and-sets');
    useAppStore.getState().markLessonCompleted('strings-comprehensions-files');
    useAppStore.getState().markLessonCompleted('exceptions-and-validation');

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    // 9 / 18 = 50%
    expect(screen.getByText('50%')).toBeInTheDocument();
  });
});
