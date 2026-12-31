import { AppState, Lesson, Pathway } from '../types';

/**
 * Pathway scope.
 *
 * A learner joins a pathway and that pathway is their whole world: the lessons,
 * the practice decks, the study rooms, the certificates and the tutors they see
 * all come from it. Nothing from another pathway leaks into the signed-in app,
 * because "what am I allowed to see" is answered here, in one place.
 */

/** Pathway ids the learner has actually joined (never empty — the app always has a home). */
export function enrolledPathwayIds(state: AppState): string[] {
  const ids = state.pathways.filter((p) => p.enrolled).map((p) => p.id);
  if (ids.length) return ids;
  const fallback = state.activePathwayId ?? state.pathways[0]?.id;
  return fallback ? [fallback] : [];
}

export function inScope(state: AppState, pathwayId: string | undefined): boolean {
  if (!pathwayId) return false;
  return enrolledPathwayIds(state).includes(pathwayId);
}

/** Every lesson the learner is allowed to see at all. */
export function scopedLessons(state: AppState, lessons: Lesson[]): Lesson[] {
  const ids = enrolledPathwayIds(state);
  return lessons.filter((l) => ids.includes(l.pathwayId));
}

/**
 * A pathway's lessons in the order the learner meets them: module by module,
 * then anything extra (tutor-published lessons) at the end.
 */
export function orderedPathwayLessons(pathway: Pathway, lessons: Lesson[]): Lesson[] {
  const byId = new Map(lessons.map((l) => [l.id, l] as const));
  const out: Lesson[] = [];
  const seen = new Set<string>();
  for (const mod of pathway.modules) {
    for (const id of mod.lessonIds) {
      const lesson = byId.get(id);
      if (lesson && !seen.has(lesson.id)) {
        out.push(lesson);
        seen.add(lesson.id);
      }
    }
  }
  for (const lesson of lessons) {
    if (lesson.pathwayId === pathway.id && !seen.has(lesson.id)) {
      out.push(lesson);
      seen.add(lesson.id);
    }
  }
  return out;
}

/** Has the learner finished (passed the check for) this lesson? */
export function hasFinishedLesson(state: AppState, lessonId: string): boolean {
  return Boolean(state.quizAttempts[lessonId]?.passed) || state.completedLessonIds.includes(lessonId);
}

export interface LessonAccess {
  unlocked: boolean;
  /** The lesson standing in the way, when one does. */
  blockedBy?: Lesson;
  /** 1-based position in the pathway. */
  position: number;
  total: number;
}

/**
 * The rule the learner asked for: you do not walk into lesson 2 until the quiz
 * or challenge for lesson 1 is actually done. Anyone who already finished a
 * lesson keeps it — this gate only ever moves people forward.
 */
export function lessonAccess(state: AppState, lesson: Lesson, lessons: Lesson[]): LessonAccess {
  const pathway = state.pathways.find((p) => p.id === lesson.pathwayId);
  if (!pathway) return { unlocked: true, position: 1, total: 1 };

  // A tutor's free lesson sits outside the pathway's progression: it is a
  // taster of that tutor, not a step in the curriculum, so it never locks and
  // never gates the next module lesson.
  const inCurriculum = pathway.modules.some((mod) => mod.lessonIds.includes(lesson.id));
  if (!inCurriculum) {
    const orderedAll = orderedPathwayLessons(pathway, lessons);
    const at = orderedAll.findIndex((l) => l.id === lesson.id);
    return { unlocked: true, position: at >= 0 ? at + 1 : orderedAll.length, total: Math.max(1, orderedAll.length) };
  }

  const ordered = orderedPathwayLessons(pathway, lessons);
  const index = ordered.findIndex((l) => l.id === lesson.id);
  const position = index >= 0 ? index + 1 : 1;
  const total = Math.max(1, ordered.length);

  if (hasFinishedLesson(state, lesson.id)) return { unlocked: true, position, total };
  if (index <= 0) return { unlocked: true, position, total };

  const blockedBy = ordered[index - 1];
  if (!blockedBy) return { unlocked: true, position, total };
  return { unlocked: hasFinishedLesson(state, blockedBy.id), blockedBy, position, total };
}

/**
 * The lessons whose content the learner may be quizzed on: everything in their
 * pathway they have already been unlocked. Practice is built from these, so a
 * question can only ever come from a lesson they have opened.
 */
export function practiceSourceLessons(state: AppState, lessons: Lesson[]): Lesson[] {
  return scopedLessons(state, lessons).filter((l) => lessonAccess(state, l, lessons).unlocked);
}
