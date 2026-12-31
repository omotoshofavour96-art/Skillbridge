import { AppState, Flashcard, Lesson, MatchPair, MysteryScenario, QuizQuestion } from '../types';
import { practiceSourceLessons } from '../utils/scope';

/**
 * Practice, built from real lessons.
 *
 * Nothing on the practice page is written by hand any more and nothing is
 * borrowed from another pathway. Every card, every matching pair and every
 * check is lifted from a lesson in the learner's own pathway that they have
 * already been given — usually the very lesson they just watched. If a learner
 * has only opened lesson one, the practice page is lesson one.
 */

export interface PracticeBundle {
  cards: Flashcard[];
  pairs: MatchPair[];
  scenario: MysteryScenario | null;
  /** Lesson titles that feed this bundle, in pathway order. */
  sources: string[];
  empty: boolean;
}

function shortest(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

function questionsOf(lesson: Lesson): QuizQuestion[] {
  return (lesson.quiz ?? []).filter((q) => q.options?.length > 1 && q.options[q.correctIndex]);
}

export function buildPractice(state: AppState, lessons: Lesson[]): PracticeBundle {
  const sources = practiceSourceLessons(state, lessons).filter((l) => questionsOf(l).length > 0);
  // Most recent first: the lesson they were just in leads the deck.
  const recentFirst = [...sources].reverse();

  const cards: Flashcard[] = [];
  const pairs: MatchPair[] = [];
  const seenPairs = new Set<string>();

  for (const lesson of recentFirst) {
    const questions = questionsOf(lesson);
    for (const q of questions) {
      const answer = q.options[q.correctIndex];
      const where = q.revisionTimestamp ? ` at ${q.revisionTimestamp}` : '';
      cards.push({
        id: `fc-${q.id}`,
        deck: lesson.title,
        front: q.prompt,
        back: `${answer}${q.explanation ? ` — ${q.explanation}` : ''}`,
        hint: q.revisionTopic
          ? `From “${lesson.title}”${where} · ${q.revisionTopic}`
          : `From “${lesson.title}”${where}`,
      });

      if (pairs.length < 6 && !seenPairs.has(shortest(q.prompt, 64)) && answer.length <= 140) {
        seenPairs.add(shortest(q.prompt, 64));
        pairs.push({
          id: `mp-${q.id}`,
          term: shortest(q.prompt, 64),
          definition: answer,
          category: lesson.title,
        });
      }
    }
  }

  let scenario: MysteryScenario | null = null;
  const lead = recentFirst.find((l) => questionsOf(l).length > 0);
  if (lead) {
    const q = questionsOf(lead).find((item) => item.explanation) ?? questionsOf(lead)[0];
    if (q) {
      const where = q.revisionTimestamp ? ` at ${q.revisionTimestamp}` : '';
      scenario = {
        id: `check-${q.id}`,
        title: `One real check from “${lead.title}”`,
        client: `${lead.title} · ${lead.creator.name}`,
        brief: q.prompt,
        options: q.options.map((label, idx) => ({
          label,
          detail: '',
          correct: idx === q.correctIndex,
          feedback:
            idx === q.correctIndex
              ? q.explanation ||
                `Correct — the lesson answers this${where}.`
              : `Not this one. The lesson answers it${where}${
                  q.revisionTopic ? ` in the part on ${q.revisionTopic}` : ''
                }. Watch that moment again, then retry.`,
        })),
      };
    }
  }

  return {
    cards,
    pairs,
    scenario,
    sources: recentFirst.map((l) => l.title),
    empty: cards.length === 0,
  };
}
