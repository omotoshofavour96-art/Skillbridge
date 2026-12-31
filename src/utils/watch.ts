import { Lesson } from '../types';

/**
 * What counts as "watched".
 *
 * A learner may only book a tutor after actually watching that tutor's lesson, so
 * watching has to mean something. We bank seconds of real playback and require a
 * clear share of the lesson's length:
 *
 *   60% of the stated duration, with a 45-second floor so a very short lesson
 *   cannot be unlocked by glancing at it.
 *
 * The learner-facing copy always states the real number ("7:12 of 12 min"), never
 * a vague "mostly watched".
 */
export const WATCH_SHARE = 0.6;
const MINIMUM_SECONDS = 45;

export function watchThresholdSeconds(lesson: Pick<Lesson, 'durationMinutes'>): number {
  return Math.max(MINIMUM_SECONDS, Math.round(lesson.durationMinutes * 60 * WATCH_SHARE));
}

export function watchShareFor(
  lesson: Pick<Lesson, 'durationMinutes'>,
  seconds: number | undefined
): number {
  const threshold = watchThresholdSeconds(lesson);
  return Math.min(1, Math.max(0, (seconds ?? 0) / threshold));
}

export function hasWatchedLesson(
  lesson: Pick<Lesson, 'durationMinutes'>,
  watchSeconds: Record<string, number> | undefined,
  lessonId?: string
): boolean {
  const seconds = watchSeconds?.[lessonId ?? ''] ?? 0;
  return seconds >= watchThresholdSeconds(lesson);
}

/** 4:12 — the same clock style used inside the player. */
export function clock(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
