import { TutorLessonRow } from '../types';
import { MentorProfile, MENTORS } from './mentorship';
import { avatarDataUri } from '../utils/avatar';

/**
 * Who a learner can sit with.
 *
 * Two kinds of tutor exist, and the page shows them differently:
 *
 *   fromLessons — someone who has posted a free lesson to the shared shelf. A
 *                 learner can watch that lesson, then ask the same person for
 *                 one-to-one time. This is the honest kind of trust: you have
 *                 already seen them teach.
 *   roster      — the SkillBridge tutor roster: the people who hold payout seats,
 *                 list their languages and time zones, and are bookable today.
 *
 * A roster tutor who also posts lessons appears once, in the first group, with
 * their seat details intact.
 */

export interface DirectoryTutor {
  /** Roster id when we have one, otherwise a stable id derived from the name. */
  id: string;
  name: string;
  avatar: string;
  city: string;
  focus: string;
  availability?: string;
  languages: string[];
  /** Lessons this tutor has on the shared shelf. */
  lessonCount: number;
  lessonTitles: string[];
  /** The lesson to open when a learner taps "Watch their lesson". */
  sampleLessonId?: string;
  /** Its title, printed on the card so the learner recognises it. */
  sampleLessonTitle?: string;
  /** How many of *this* learner's completed lessons were theirs. */
  watchedCount: number;
  openSessions: boolean;
  roster: boolean;
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'tutor';

const sameName = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

export interface TutorDirectory {
  /** Tutors whose free lessons a learner can watch right now. */
  fromLessons: DirectoryTutor[];
  /** Everyone else on the roster. */
  rosterOnly: DirectoryTutor[];
  /** Every tutor, in display order — used to resolve the current selection. */
  all: DirectoryTutor[];
}

export function buildTutorDirectory(opts: {
  published: TutorLessonRow[];
  completedLessonIds?: string[];
  roster?: MentorProfile[];
}): TutorDirectory {
  const roster = opts.roster ?? MENTORS;
  const completed = new Set(opts.completedLessonIds ?? []);

  const byTutor = new Map<string, { rows: TutorLessonRow[]; watched: number }>();
  opts.published
    .filter((row) => row.status === 'approved')
    .forEach((row) => {
      const key = slug(row.tutor_name);
      const bucket = byTutor.get(key) ?? { rows: [], watched: 0 };
      bucket.rows.push(row);
      if (completed.has(`tl-${row.id}`)) bucket.watched += 1;
      byTutor.set(key, bucket);
    });

  const claimedRosterIds = new Set<string>();
  const fromLessons: DirectoryTutor[] = [];

  byTutor.forEach((bucket, key) => {
    const first = bucket.rows[0];
    const seat = roster.find((m) => sameName(m.name, first.tutor_name));
    if (seat) claimedRosterIds.add(seat.id);
    fromLessons.push({
      id: seat?.id ?? `tut-${key}`,
      name: seat?.name ?? first.tutor_name,
      avatar: seat?.avatar ?? avatarDataUri(first.tutor_name),
      city: seat?.city ?? first.tutor_city,
      focus:
        seat?.focus ??
        (first.tutor_headline && !/^original skillbridge lesson$/i.test(first.tutor_headline.trim())
          ? first.tutor_headline
          : `Teaches ${first.pathway_title}`),
      availability: seat?.availability,
      languages: (seat?.languages ?? first.tutor_languages) || [],
      lessonCount: bucket.rows.length,
      lessonTitles: bucket.rows.map((r) => r.title),
      sampleLessonId: `tl-${bucket.rows[0].id}`,
      sampleLessonTitle: bucket.rows[0].title,
      watchedCount: bucket.watched,
      openSessions: seat ? true : first.tutor_open_sessions,
      roster: Boolean(seat),
    });
  });

  fromLessons.sort((a, b) => b.watchedCount - a.watchedCount || b.lessonCount - a.lessonCount || a.name.localeCompare(b.name));

  const rosterOnly: DirectoryTutor[] = roster
    .filter((m) => !claimedRosterIds.has(m.id))
    .map((m) => ({
      id: m.id,
      name: m.name,
      avatar: m.avatar,
      city: m.city,
      focus: m.focus,
      availability: m.availability,
      languages: m.languages,
      lessonCount: 0,
      lessonTitles: [],
      watchedCount: 0,
      openSessions: true,
      roster: true,
    }));

  // Only tutors who have said yes to one-to-one requests are offered for booking.
  const bookable = fromLessons.filter((t) => t.openSessions);

  return { fromLessons: bookable, rosterOnly, all: [...bookable, ...rosterOnly] };
}
