import { Lesson } from '../types';

/**
 * A recall check built from the lesson's own words.
 *
 * Text-first watching means engaged reading time, which is the softest way to
 * "finish" a lesson — nothing proves the learner read it. This closes that door
 * without inventing content: the question is always a real sentence lifted from
 * the lesson text, and the wrong answers are real sentences lifted from other
 * lessons in the same pathway. To answer it you have to have read this one.
 */

export interface RecallQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

const clean = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .replace(/^[-•*\d.\s]+/, '')
    .trim();

const HOUSE_COPY = /skillbridge|guided reading|mark the lesson complete|checked by the [a-z ]*team/i;

function sentencesOf(lesson: Lesson): string[] {
  const raw = [
    ...(lesson.keyTakeaways ?? []),
    ...(lesson.readingBody ?? []),
    lesson.summary ?? '',
  ];
  const out: string[] = [];
  for (const block of raw) {
    const text = clean(block);
    if (!text) continue;
    for (const piece of text.split(/(?<=[.!?])\s+/)) {
      const sentence = clean(piece);
      if (sentence.length < 40 || sentence.length > 170) continue;
      // House copy — the connective sentences the app itself writes around a
      // tutor's lesson — is not the lesson's own teaching, so it can never be the
      // thing a learner is asked to recall.
      if (HOUSE_COPY.test(sentence)) continue;
      out.push(sentence);
    }
  }
  return Array.from(new Set(out));
}

/** Deterministic shuffle so the same lesson always asks the same way. */
function rotate<T>(items: T[], by: number): T[] {
  if (items.length === 0) return items;
  const offset = by % items.length;
  return [...items.slice(offset), ...items.slice(0, offset)];
}

export function buildRecallCheck(lesson: Lesson, others: Lesson[]): RecallQuestion[] {
  const all = [lesson, ...others.filter((o) => o.id !== lesson.id)];
  const bySentence = new Map<string, string[]>();
  for (const l of all) {
    for (const sentence of sentencesOf(l)) {
      const owners = bySentence.get(sentence) ?? [];
      if (!owners.includes(l.id)) owners.push(l.id);
      bySentence.set(sentence, owners);
    }
  }
  /**
   * A sentence that appears in more than one lesson is house boilerplate, so it
   * proves nothing either way — it can neither be asked as a truth nor offered as
   * a wrong answer.
   */
  const only = (sentence: string) => (bySentence.get(sentence)?.length ?? 0) === 1;

  const mine = sentencesOf(lesson).filter(only);
  if (mine.length === 0) return [];

  const pool: string[] = [];
  for (const other of all) {
    if (other.id === lesson.id) continue;
    for (const sentence of sentencesOf(other)) {
      if (only(sentence) && !mine.includes(sentence)) pool.push(sentence);
    }
  }
  const distractors = Array.from(new Set(pool));
  if (distractors.length < 2) return [];

  const questions: RecallQuestion[] = [];
  const truths = rotate(mine, 1).slice(0, 2);

  truths.forEach((truth, qi) => {
    const wrong = rotate(distractors, qi * 3 + 1).slice(0, 3);
    const options = rotate([truth, ...wrong], qi + 1);
    questions.push({
      id: `${lesson.id}-recall-${qi + 1}`,
      prompt:
        qi === 0
          ? 'Which of these is actually said in this lesson?'
          : 'And which of these does this lesson also claim?',
      options,
      correctIndex: options.indexOf(truth),
    });
  });

  return questions;
}
