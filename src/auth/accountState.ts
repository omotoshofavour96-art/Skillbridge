import { Account } from './types';
import { AppState, Pathway } from '../types';
import { INITIAL_STATE, LESSONS } from '../data/seedData';
import { avatarDataUri } from '../utils/avatar';
import { isoDate } from '../utils/dates';

/**
 * A brand-new account starts from a clean slate: no borrowed progress, XP,
 * certificates or portfolio work. Platform-level content that genuinely belongs
 * to everyone (study-room conversations, mentor review queues, moderation
 * reports, assessment rules) is carried over so every workspace is functional
 * from the first sign-in.
 */

function firstLessonFor(pathway: Pathway): string | undefined {
  const ordered = pathway.modules.flatMap((m) => m.lessonIds).filter(Boolean);
  const withContent = ordered.find((id) => LESSONS.some((l) => l.id === id));
  return withContent ?? ordered[0];
}

/**
 * Resets a pathway to "not started yet" for a fresh account: the first node
 * becomes available once enrolled, everything else stays locked until its
 * prerequisites are actually completed.
 */
function freshPathway(pathway: Pathway, enrolled: boolean): Pathway {
  const first = firstLessonFor(pathway);
  return {
    ...pathway,
    enrolled,
    lastLessonId: first,
    skillTree: pathway.skillTree.map((node) =>
      node.prerequisiteIds.length === 0
        ? { ...node, status: enrolled ? 'available' : 'locked' }
        : { ...node, status: 'locked' }
    ),
  };
}

function starterMissions(state: Pick<AppState, 'pathways'>): AppState['missions'] {
  const primary = state.pathways.find((p) => p.enrolled) ?? state.pathways[0];
  const lessonId = primary?.lastLessonId;
  const lesson = LESSONS.find((l) => l.id === lessonId);

  const missions: AppState['missions'] = [
    {
      id: 'm1',
      title: lesson ? `Start “${lesson.title}”` : 'Choose your first pathway',
      description: lesson
        ? `${lesson.durationMinutes} min ${lesson.format.toLowerCase()} with captions, transcript and a quick check for understanding.`
        : 'Browse four curated pathways and pick the one that matches your goal.',
      duration: lesson ? `${lesson.durationMinutes} min` : '10 min',
      xp: 60,
      completed: false,
      targetView: lesson ? 'lesson' : 'catalogue',
    },
    {
      id: 'm2',
      title: 'Review 3 flashcards',
      description: 'Short, spaced practice keeps the ideas you just met from fading.',
      duration: '5 min',
      xp: 35,
      completed: false,
      targetView: 'practice',
    },
    {
      id: 'm3',
      title: 'Introduce yourself in a study room',
      description: 'One sentence about what you are learning. Kindness is the only rule.',
      duration: '5 min',
      xp: 30,
      completed: false,
      targetView: 'community',
    },
  ];

  return missions;
}

export function createStateForAccount(account: Account): AppState {
  const prefs = account.preferences;
  const selected = prefs.pathwayIds.length
    ? prefs.pathwayIds
    : [INITIAL_STATE.pathways[0]?.id].filter(Boolean);

  const pathways = INITIAL_STATE.pathways.map((p) =>
    freshPathway(p, selected.includes(p.id))
  );

  const draft: AppState = {
    ...INITIAL_STATE,
    learnerName: account.fullName,
    learnerHeadline: account.headline,
    learnerBio: '',
    learnerAvatar: account.avatar || avatarDataUri(account.fullName),
    role: account.activeRole,
    preferredPace: prefs.pace,
    preferredSession: prefs.sessionMinutes,
    preferredLanguage: prefs.language,
    lowBandwidthMode: prefs.lowBandwidthMode,
    optInCompetitions: prefs.optInCompetitions,
    breakReminders: prefs.breakReminders,
    portfolioVisibility: prefs.portfolioVisibility,
    xp: 0,
    level: 1,
    streakDays: 0,
    restDaysProtected: 0,
    completedLessonIds: [],
    watchSeconds: {},
    bookmarkedLessonIds: [],
    quizAttempts: {},
    lessonChecks: {},
    flashcardMasteredIds: [],
    pathways,
    projects: [],
    experience: [],
    externalCerts: [],
    certificates: [],
    // Shared community content is real platform activity, so it stays.
    discussionMessages: INITIAL_STATE.discussionMessages,
    peerReviews: INITIAL_STATE.peerReviews,
    tutorSubmissions: account.roles.some((r) => r === 'tutor' || r === 'admin')
      ? INITIAL_STATE.tutorSubmissions
      : [],
    reports: account.roles.includes('admin') ? INITIAL_STATE.reports : [],
    rules: INITIAL_STATE.rules,
    onboardingCompleted: true,
    missions: [],
  };

  draft.missions = starterMissions(draft);
  return draft;
}

/** Applies an in-app display-name change to the persisted state snapshot. */
export function renameInState(state: AppState, fullName: string, headline: string, avatar: string): AppState {
  return {
    ...state,
    learnerName: fullName,
    learnerHeadline: headline,
    learnerAvatar: avatar || avatarDataUri(fullName),
  };
}

export function todayIso(): string {
  return isoDate(new Date());
}
