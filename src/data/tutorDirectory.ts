import { TutorLessonRow } from '../types';
import { watchShareFor, WATCH_SHARE } from '../utils/watch';
import { MentorProfile } from './mentorship';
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
  /** How many of *this* learner's lessons were genuinely watched (past the share). */
  watchedCount: number;
  /** The best watch progress across their lessons, 0–1, for honest "x% watched". */
  watchShare: number;
  /** Titles of the lessons this learner has actually finished with this tutor. */
  watchedLessonTitles: string[];
  openSessions: boolean;
  roster: boolean;
  /** Every pathway this tutor teaches in — what the card shows as chips. */
  pathwayTitles: string[];
  /** True when at least one of those pathways is one this learner is on. */
  matchesYou: boolean;
  /** The tutor's own offer, exactly as they posted it. */
  priceNg: number;
  sessionMinutes: number;
  offerIncludes: string[];
  offerAvailability: string;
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

const samePathway = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function buildTutorDirectory(opts: {
  published: TutorLessonRow[];
  /** Seconds watched per lesson id (`tl-<row id>`), from the learner's record. */
  watchSeconds?: Record<string, number>;
  /** Lesson id → duration in minutes, so a lesson's threshold can be worked out. */
  lessonDurations?: Record<string, number>;
  roster?: MentorProfile[];
  /** The pathways this learner is actually on. Empty means "not chosen yet". */
  enrolledPathwayTitles?: string[];
  /** The pathway they are looking at right now, used when they have not enrolled. */
  activePathwayTitle?: string;
  /**
   * Lesson ids whose progress is only reading time (text-first lesson, or
   * text-first mode). Reading time alone must not unlock a tutor, so a passed
   * recall check is required as well.
   */
  recallRequiredIds?: string[];
  /** Lesson id → recall check passed. */
  recallPassed?: Record<string, boolean>;
}): TutorDirectory {
  // No invented roster: a tutor exists here only if they posted a real lesson.
  const roster = opts.roster ?? [];
  const seconds = opts.watchSeconds ?? {};
  const durations = opts.lessonDurations ?? {};
  const shareFor = (row: TutorLessonRow) => {
    const lessonId = `tl-${row.id}`;
    const minutes = durations[lessonId] ?? row.duration_minutes ?? 0;
    if (!minutes) return 0;
    return watchShareFor({ durationMinutes: minutes }, seconds[lessonId]);
  };
  const recallNeeded = new Set(opts.recallRequiredIds ?? []);
  const passed = opts.recallPassed ?? {};
  const watched = (row: TutorLessonRow) => {
    const lessonId = `tl-${row.id}`;
    if (shareFor(row) < WATCH_SHARE) return false;
    // Reading time is the softest door — the recall check closes it.
    if (recallNeeded.has(lessonId) && !passed[lessonId]) return false;
    return true;
  };
  // A learner only hears from tutors who teach something they are studying, unless
  // they have not picked anything yet — then nothing is filtered.
  const mine = (opts.enrolledPathwayTitles ?? []).length
    ? opts.enrolledPathwayTitles ?? []
    : opts.activePathwayTitle
    ? [opts.activePathwayTitle]
    : [];
  const onMyPathway = (titles: string[]) =>
    mine.length === 0 || titles.some((t) => mine.some((m) => samePathway(m, t)));

  const byTutor = new Map<string, { rows: TutorLessonRow[]; watched: number }>();
  opts.published
    .filter((row) => row.status === 'approved')
    .forEach((row) => {
      const key = slug(row.tutor_name);
      const bucket = byTutor.get(key) ?? { rows: [], watched: 0 };
      bucket.rows.push(row);
      if (watched(row)) bucket.watched += 1;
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
      watchShare: bucket.rows.reduce((best, r) => Math.max(best, shareFor(r)), 0),
      watchedLessonTitles: bucket.rows.filter(watched).map((r) => r.title),
      openSessions: seat ? true : first.tutor_open_sessions,
      roster: Boolean(seat),
      pathwayTitles: Array.from(
        new Set([...(seat?.pathways ?? []), ...bucket.rows.map((r) => r.pathway_title)].filter(Boolean))
      ),
      matchesYou: false,
      priceNg: Math.max(0, first.price_ng ?? 0),
      sessionMinutes: first.session_minutes ?? 60,
      offerIncludes: (first.offer_includes ?? []).filter(Boolean),
      offerAvailability: first.availability ?? '',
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
      watchShare: 0,
      watchedLessonTitles: [],
      openSessions: true,
      roster: true,
      pathwayTitles: m.pathways,
      matchesYou: false,
      priceNg: 0,
      sessionMinutes: 60,
      offerIncludes: [],
      offerAvailability: m.availability ?? '',
    }));

  // Only tutors who have said yes to one-to-one requests are offered for booking.
  const bookable = fromLessons
    .filter((t) => t.openSessions)
    .map((t) => ({ ...t, matchesYou: onMyPathway(t.pathwayTitles) }));

  // Tutors on the learner's own pathways come first; everyone else stays reachable
  // behind one tap, never silently removed.
  bookable.sort((a, b) => Number(b.matchesYou) - Number(a.matchesYou));
  const rosterSorted = rosterOnly
    .map((t) => ({ ...t, matchesYou: onMyPathway(t.pathwayTitles) }))
    .sort((a, b) => Number(b.matchesYou) - Number(a.matchesYou));

  return { fromLessons: bookable, rosterOnly: rosterSorted, all: [...bookable, ...rosterSorted] };
}
