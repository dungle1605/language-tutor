/**
 * Lesson progress tracking via localStorage.
 * Tracks which lessons are completed and when.
 */

import type { LessonId } from './course';

const STORAGE_KEY = 'lt_lesson_progress';

export interface LessonProgress {
  completedAt: string; // ISO date string
}

export type ProgressMap = Record<LessonId, LessonProgress>;

function load(): ProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

function save(data: ProgressMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage may be unavailable (private browsing quota, etc.)
  }
}

/** Mark a lesson as completed (idempotent — only records the first completion time). */
export function markLessonComplete(lessonId: LessonId): void {
  const data = load();
  if (!data[lessonId]) {
    data[lessonId] = { completedAt: new Date().toISOString() };
    save(data);
  }
}

/** Return true if a lesson has been completed. */
export function isLessonComplete(lessonId: LessonId): boolean {
  return lessonId in load();
}

/** Return the full progress map. */
export function getAllProgress(): ProgressMap {
  return load();
}

/** Return an array of completed lesson IDs. */
export function getCompletedLessonIds(): LessonId[] {
  return Object.keys(load());
}

/** Return the count of completed lessons. */
export function getCompletedCount(): number {
  return Object.keys(load()).length;
}

/** Reset progress for a single lesson (useful for retrying). */
export function resetLesson(lessonId: LessonId): void {
  const data = load();
  delete data[lessonId];
  save(data);
}

/** Clear all progress. */
export function resetAllProgress(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
