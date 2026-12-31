import { supabase, isBackendConfigured } from '../lib/supabase';
import { TutorLessonRow } from '../types';

/**
 * The shared free-lesson shelf.
 *
 * A tutor's lesson lives in public.tutor_lessons so every learner can watch it,
 * not only the account that posted it. The browser never decides whether a
 * lesson is published: inserts are forced to `pending` by a database trigger and
 * only an admin account can call review_tutor_lesson() to approve one.
 */

const TABLE = 'tutor_lessons';

const COLUMNS =
  'id, author_id, tutor_name, tutor_headline, tutor_city, tutor_languages, tutor_open_sessions, title, pathway_title, module_title, source_url, summary, duration_minutes, format, has_captions, status, review_note, created_at, reviewed_at, price_ng, session_minutes, offer_includes, availability';

export interface NewTutorLesson {
  tutorName: string;
  tutorHeadline: string;
  tutorCity: string;
  tutorLanguages: string[];
  title: string;
  pathwayTitle: string;
  moduleTitle: string;
  sourceUrl: string;
  summary: string;
  durationMinutes: number;
  format: string;
  hasCaptions: boolean;
  /** The tutor's own price for one-to-one time. 0 = they only teach for free. */
  priceNg?: number;
  sessionMinutes?: number;
  offerIncludes?: string[];
  availability?: string;
}

/** Approved lessons — what every learner can watch right now. */
export async function listPublishedTutorLessons(): Promise<TutorLessonRow[]> {
  if (!isBackendConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq('status', 'approved')
    .order('reviewed_at', { ascending: false });
  if (error) {
    if (/does not exist|schema cache/i.test(error.message)) return [];
    throw new Error(error.message);
  }
  return (data ?? []) as TutorLessonRow[];
}

/** The keeper's queue: everything waiting on a decision. RLS decides who may see it. */
export async function listTutorLessonQueue(): Promise<TutorLessonRow[]> {
  if (!isBackendConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .in('status', ['pending', 'needs_revision'])
    .order('created_at', { ascending: true });
  if (error) {
    if (/does not exist|schema cache/i.test(error.message)) return [];
    return [];
  }
  return (data ?? []) as TutorLessonRow[];
}

/** The signed-in tutor's own lessons at any status, so they can see the review note. */
export async function listMyTutorLessons(authorId: string): Promise<TutorLessonRow[]> {
  if (!isBackendConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .eq('author_id', authorId)
    .order('created_at', { ascending: false });
  if (error) {
    if (/does not exist|schema cache/i.test(error.message)) return [];
    throw new Error(error.message);
  }
  return (data ?? []) as TutorLessonRow[];
}

/** Sends a lesson to the shared shelf as `pending`. The trigger keeps it there. */
export async function publishTutorLesson(
  authorId: string,
  lesson: NewTutorLesson
): Promise<TutorLessonRow> {
  if (!isBackendConfigured) {
    throw new Error('The shared lesson library needs the account service.');
  }
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      author_id: authorId,
      tutor_name: lesson.tutorName,
      tutor_headline: lesson.tutorHeadline,
      tutor_city: lesson.tutorCity,
      tutor_languages: lesson.tutorLanguages,
      title: lesson.title,
      pathway_title: lesson.pathwayTitle,
      module_title: lesson.moduleTitle,
      source_url: lesson.sourceUrl,
      summary: lesson.summary,
      duration_minutes: lesson.durationMinutes,
      format: lesson.format,
      has_captions: lesson.hasCaptions,
      price_ng: lesson.priceNg ?? null,
      session_minutes: lesson.sessionMinutes ?? null,
      offer_includes: lesson.offerIncludes ?? null,
      availability: lesson.availability?.trim() || null,
      status: 'pending',
    })
    .select(COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return data as TutorLessonRow;
}

/** The keeper's decision. Refused by the database for any other account. */
export async function reviewTutorLesson(
  id: string,
  decision: 'approved' | 'needs_revision',
  note: string
): Promise<TutorLessonRow> {
  if (!isBackendConfigured) throw new Error('The review queue needs the account service.');
  const { data, error } = await supabase.rpc('review_tutor_lesson', {
    p_id: id,
    p_decision: decision,
    p_note: note,
  });
  if (error) throw new Error(error.message);
  return data as TutorLessonRow;
}

/** A tutor can stop taking one-to-one requests without losing their lessons. */
export async function setTutorOpenToSessions(id: string, open: boolean): Promise<void> {
  if (!isBackendConfigured) return;
  const { error } = await supabase.from(TABLE).update({ tutor_open_sessions: open }).eq('id', id);
  if (error) throw new Error(error.message);
}
