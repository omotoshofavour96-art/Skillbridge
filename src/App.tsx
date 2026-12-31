import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, X } from 'lucide-react';
import {
  AppState,
  AssessmentRules,
  CompletionCertificate,
  ExternalCertificate,
  LanguageCode,
  PortfolioProject,
  QuizAttempt,
  Role,
  SessionDuration,
  TutorSubmission,
  ViewId,
} from './types';
import { INITIAL_STATE, LESSONS, MEDIA } from './data/seedData';
import { publishedLessonsFrom, tutorLessonsFrom } from './data/community';
import { buildTutorDirectory } from './data/tutorDirectory';
import {
  listPublishedTutorLessons,
  listTutorLessonQueue,
  publishTutorLesson,
  reviewTutorLesson,
} from './services/tutorCatalogue';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { RecoveryScreen } from './components/auth/RecoveryScreen';
import { Account, AccountPreferences } from './auth/types';
import { TutorLessonRow } from './types';
import { createStateForAccount, renameInState } from './auth/accountState';
import { readStateCache, writeStateCache } from './auth/stateCache';
import { fetchLearnerState, saveLearnerState } from './auth/cloud';
import { isBackendConfigured } from './lib/supabase';
import { canAccess, landingViewFor } from './auth/permissions';
import { AuthScreen } from './components/auth/AuthScreen';
import { OnboardingFlow } from './components/auth/OnboardingFlow';
import { AccountModal } from './components/AccountModal';
import { PolicyKey, TrustModal } from './components/TrustModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  BreakModal,
  CertificateModal,
  ExternalCertModal,
  PreferencesModal,
  ReportModal,
  SearchModal,
} from './components/Modals';
import { DashboardView } from './components/views/DashboardView';
import { CatalogueView } from './components/views/CatalogueView';
import { PathwayDetailView } from './components/views/PathwayDetailView';
import { LessonPlayerView } from './components/views/LessonPlayerView';
import { PracticeView } from './components/views/PracticeView';
import { CommunityView } from './components/views/CommunityView';
import { PortfolioView } from './components/views/PortfolioView';
import { TutorView } from './components/views/TutorView';
import { MentorshipView } from './components/views/MentorshipView';
import { AdminView } from './components/views/AdminView';
import { avatarDataUri } from './utils/avatar';
import { buildPractice } from './data/practice';
import { lessonAccess } from './utils/scope';
import { isoDate, shortDate } from './utils/dates';

const LAST_LESSON_KEY = 'skillbridge.last-lesson.v1';

/* ------------------------------------------------------------------ */
/* State persistence, scoped to the signed-in account                  */
/* ------------------------------------------------------------------ */

function buildState(account: Account, saved: AppState | null | undefined): AppState {
  if (saved && Array.isArray(saved.pathways) && saved.pathways.length > 0) {
    const base = createStateForAccount(account);
    return {
      ...base,
      ...saved,
      // Platform-level content always reflects the latest curated catalogue.
      rules: saved.rules ?? base.rules,
      learnerName: account.fullName,
      learnerHeadline: account.headline || saved.learnerHeadline,
      learnerAvatar: account.avatar || saved.learnerAvatar || avatarDataUri(account.fullName),
    };
  }
  return createStateForAccount(account);
}

/** Instant paint from the device cache; the server copy is reconciled on mount. */
function loadStateForAccount(account: Account): AppState {
  return buildState(account, readStateCache(account.id)?.state);
}

/* ------------------------------------------------------------------ */
/* Root: decides between authentication, onboarding and the workspace  */
/* ------------------------------------------------------------------ */

function AppRoot() {
  const { ready, account, completeOnboarding, recovery } = useAuth();
  const [policy, setPolicy] = useState<PolicyKey | null>(null);

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F5F7FA] text-[#173B70]">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        <p className="text-[13px] font-semibold">
          Restoring your secure session<span className="sr-only">, please wait</span>…
        </p>
      </div>
    );
  }

  if (recovery && account) {
    return <RecoveryScreen />;
  }

  if (!account) {
    return (
      <>
        <AuthScreen onOpenPolicy={setPolicy} />
        {policy && (
          <TrustModal policy={policy} onClose={() => setPolicy(null)} onOpenPolicy={setPolicy} />
        )}
      </>
    );
  }

  if (!account.onboardingCompleted) {
    return (
      <OnboardingFlow
        fullName={account.fullName}
        role={account.activeRole}
        pathways={INITIAL_STATE.pathways}
        initial={account.preferences}
        onComplete={(prefs: AccountPreferences) => completeOnboarding(prefs)}
      />
    );
  }

  return <Workspace key={account.id} />;
}

/* ------------------------------------------------------------------ */
/* Workspace                                                           */
/* ------------------------------------------------------------------ */

function Workspace() {
  const { account, signOut, switchRole } = useAuth();

  const [state, setState] = useState<AppState>(() =>
    account ? loadStateForAccount(account) : INITIAL_STATE
  );
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(() => {
    const primary = state.pathways.find((p) => p.enrolled) ?? state.pathways[0];
    return primary?.id ?? 'graphic-design';
  });
  /**
   * The shared free-lesson shelf: lessons every learner can watch, and the tutors
   * who posted them. This is what makes "the tutor whose lesson you just watched"
   * a real person rather than a name in a list.
   */
  const [publishedTutorLessons, setPublishedTutorLessons] = useState<TutorLessonRow[]>([]);
  /** Lessons still waiting on a decision — only a keeper account receives any. */
  const [shelfReviewQueue, setShelfReviewQueue] = useState<TutorLessonRow[]>([]);

  const refreshTutorCatalogue = useCallback(async () => {
    try {
      setPublishedTutorLessons(await listPublishedTutorLessons());
      setShelfReviewQueue(await listTutorLessonQueue());
    } catch {
      setPublishedTutorLessons([]);
      setShelfReviewQueue([]);
    }
  }, []);

  useEffect(() => {
    if (!account) {
      setPublishedTutorLessons([]);
      return;
    }
    void refreshTutorCatalogue();
  }, [account, refreshTutorCatalogue]);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(() => {
    // Return the learner to the lesson they last opened, so choosing a pathway
    // (e.g. cybersecurity) is not undone by tapping "Lesson Player" later.
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(LAST_LESSON_KEY);
    } catch {
      stored = null;
    }
    if (stored && [...LESSONS, ...tutorLessonsFrom(state.tutorSubmissions, state.pathways)].some((l) => l.id === stored))
      return stored;
    const primary = state.pathways.find((p) => p.enrolled) ?? state.pathways[0];
    const first =
      primary?.lastLessonId ?? primary?.modules.flatMap((m) => m.lessonIds).find(Boolean) ?? LESSONS[0]?.id;
    return first ?? 'gd-101';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Utility modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [breakOpen, setBreakOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [extCertOpen, setExtCertOpen] = useState(false);
  const [policy, setPolicy] = useState<PolicyKey | null>(null);
  const [activeCertificate, setActiveCertificate] = useState<CompletionCertificate | null>(null);
  const [flagTarget, setFlagTarget] = useState<{
    itemType: 'Discussion post' | 'Peer review';
    itemTitle: string;
    excerpt: string;
  } | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Reconcile the device cache with the copy stored in the account database.
  const [hydrated, setHydrated] = useState(false);
  const [syncState, setSyncState] = useState<'loading' | 'synced' | 'saving' | 'offline'>('loading');

  useEffect(() => {
    if (!account) return;
    let alive = true;

    if (!isBackendConfigured) {
      setHydrated(true);
      setSyncState('offline');
      return () => {
        alive = false;
      };
    }

    (async () => {
      const cached = readStateCache(account.id);
      let remote = null;
      try {
        remote = await fetchLearnerState(account.id);
      } catch (error) {
        console.warn('[sync] remote fetch failed', error);
        remote = null;
      }
      if (!alive) return;

      const remoteTime = remote ? Date.parse(remote.savedAt) : 0;
      const cacheTime = cached ? Date.parse(cached.savedAt) : 0;

      if (remote && remoteTime > cacheTime) {
        // Another device made the most recent change.
        setState(buildState(account, remote.state));
        writeStateCache(account.id, remote.state);
      } else if (cached && (cacheTime > remoteTime || !remote)) {
        // This device is ahead (or the account has no snapshot stored yet).
        void saveLearnerState(account.id, cached.state).catch(() => undefined);
      }

      setHydrated(true);
      setSyncState('synced');
    })();

    return () => {
      alive = false;
    };
  }, [account]);

  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!account) return;
    // Never touch the cache before the server copy has been read: writing here
    // would make this device look newer than an account that already has
    // progress saved from another device, and that progress would be lost.
    if (!hydrated) return;
    writeStateCache(account.id, state);
    if (!isBackendConfigured) return;

    setSyncState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveLearnerState(account.id, state)
        .then(() => setSyncState('synced'))
        .catch(() => setSyncState('offline'));
    }, 900);

    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [state, account, hydrated]);

  // Keep identity fields aligned with the account record
  useEffect(() => {
    if (!account) return;
    setState((prev) => {
      if (
        prev.learnerName === account.fullName &&
        prev.learnerHeadline === (account.headline ?? prev.learnerHeadline) &&
        prev.learnerAvatar === (account.avatar || prev.learnerAvatar)
      ) {
        return prev;
      }
      return renameInState(
        prev,
        account.fullName,
        account.headline || prev.learnerHeadline,
        account.avatar || prev.learnerAvatar || avatarDataUri(account.fullName)
      );
    });
  }, [account]);

  const role: Role = account?.activeRole ?? 'learner';
  const roles: Role[] = account?.roles ?? ['learner'];

  // On sign-in (or a workspace switch) open the surface that belongs to the active
  // role — an administrator account opens on the review console, a learner on the
  // dashboard. Otherwise just make sure the current view is still allowed.
  const lastRoleKey = useRef<string>('');
  useEffect(() => {
    const key = `${account?.id ?? 'signed-out'}:${role}`;
    const changed = lastRoleKey.current !== key;
    lastRoleKey.current = key;
    if (changed || !canAccess(activeView, roles)) {
      setActiveView(landingViewFor(role));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.id, role]);

  // Session pace countdown timer
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState<number>(state.preferredSession * 60);
  const [sessionRunning, setSessionRunning] = useState(false);

  useEffect(() => {
    if (!sessionRunning) return;
    const id = window.setInterval(() => {
      setSessionSecondsLeft((prev) => {
        if (prev <= 1) {
          setSessionRunning(false);
          if (state.breakReminders) setBreakOpen(true);
          showToast('Session finished — take a well-earned breather!');
          return state.preferredSession * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionRunning, state.breakReminders, state.preferredSession]);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Derived helpers
  const activePathway = state.pathways.find((p) => p.id === selectedPathwayId) || state.pathways[0];
  // Approved tutor lessons become real, playable lessons credited to their author.
  const communityLessons = useMemo(
    () => tutorLessonsFrom(state.tutorSubmissions, state.pathways),
    [state.tutorSubmissions, state.pathways]
  );
  const shelfLessons = useMemo(
    () => publishedLessonsFrom(publishedTutorLessons, state.pathways),
    [publishedTutorLessons, state.pathways]
  );
  /**
   * A tutor lesson belongs to the pathway it was posted in. A graphic design
   * lesson is for graphic design learners — it never appears in another
   * pathway's lists, so nobody is shown work that has nothing to do with what
   * they are studying. A direct link still opens it.
   */
  const tutorLessonsAll = useMemo(
    () => [...communityLessons, ...shelfLessons],
    [communityLessons, shelfLessons]
  );
  const enrolledPathwayIds = useMemo(
    () => new Set(state.pathways.filter((p) => p.enrolled).map((p) => p.id)),
    [state.pathways]
  );
  const tutorLessonsForYou = useMemo(
    () => tutorLessonsAll.filter((l) => enrolledPathwayIds.has(l.pathwayId)),
    [tutorLessonsAll, enrolledPathwayIds]
  );
  const allLessons = useMemo(() => [...LESSONS, ...tutorLessonsForYou], [tutorLessonsForYou]);

  /**
   * Practice is built from the learner's own pathway only — from the lessons
   * they have already been unlocked, most recent first.
   */
  const practice = useMemo(() => buildPractice(state, allLessons), [state, allLessons]);

  /** Seconds watched are banked as they happen; the app never lowers a record. */
  const handleWatchProgress = useCallback((lessonId: string, seconds: number) => {
    setState((prev) => {
      const banked = prev.watchSeconds ?? {};
      if ((banked[lessonId] ?? 0) >= seconds) return prev;
      return { ...prev, watchSeconds: { ...banked, [lessonId]: seconds } };
    });
  }, []);

  /** The pathways this tutor has already had a lesson approved on. */
  const myVerifiedPathways = useMemo(() => {
    if (!account) return [];
    const titles = new Set<string>();
    publishedTutorLessons.forEach((row) => {
      if (row.author_id === account.id && row.status === 'approved') titles.add(row.pathway_title);
    });
    return Array.from(titles);
  }, [publishedTutorLessons, account]);

  /** Tutors, ordered by "teaches a pathway you are on, and you have seen them teach". */
  const tutorDirectory = useMemo(
    () =>
      buildTutorDirectory({
        published: publishedTutorLessons,
        watchSeconds: state.watchSeconds,
        lessonDurations: Object.fromEntries(shelfLessons.map((l) => [l.id, l.durationMinutes])),
        enrolledPathwayTitles: state.pathways.filter((p) => p.enrolled).map((p) => p.title),
        activePathwayTitle: state.pathways.find((p) => p.id === state.activePathwayId)?.title,
        // A lesson with no video, or any lesson in text-first mode, is measured
        // by reading time — so its tutor needs the recall check as well.
        recallRequiredIds: shelfLessons
          .filter((l) => !l.video || state.lowBandwidthMode)
          .map((l) => l.id),
        recallPassed: state.lessonChecks ?? {},
      }),
    [
      publishedTutorLessons,
      state.watchSeconds,
      shelfLessons,
      state.pathways,
      state.activePathwayId,
      state.lowBandwidthMode,
      state.lessonChecks,
    ]
  );

  const activeLesson =
    allLessons.find((l) => l.id === selectedLessonId) ||
    tutorLessonsAll.find((l) => l.id === selectedLessonId) ||
    allLessons[0];

  const openPendingCount = state.tutorSubmissions.filter((s) => s.status === 'pending').length;
  const openReportsCount = state.reports.filter((r) => r.status === 'open').length;
  const candidateCount = state.projects.filter(
    (p) => (p.status === 'portfolio_candidate' || p.status === 'mentor_reviewed') && !p.approvedForPortfolio
  ).length;

  const levelFor = (xp: number) => Math.max(1, Math.floor(xp / 200) + 1);

  /** Two correct recall answers — the honest record that a text lesson was read. */
  const handleLessonCheckPassed = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      lessonChecks: { ...(prev.lessonChecks ?? {}), [lessonId]: true },
    }));
    showToast('Recall check passed — this tutor is unlocked');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const awardXp = (amount: number, label: string) => {
    setState((prev) => {
      const nextXp = prev.xp + amount;
      return { ...prev, xp: nextXp, level: levelFor(nextXp) };
    });
    showToast(`+${amount} XP · ${label}`);
  };

  const navigate = (view: ViewId) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPathway = (pathwayId: string) => {
    setSelectedPathwayId(pathwayId);
    navigate('pathway');
  };

  const handleResumeLesson = (lessonId: string) => {
    const l = allLessons.find((item) => item.id === lessonId);
    // You do not walk into lesson 2 until lesson 1's check is done. The lesson
    // itself opens on a locked screen that says exactly what is missing.
    if (l) {
      const access = lessonAccess(state, l, allLessons);
      if (!access.unlocked && access.blockedBy) {
        showToast(
          `Lesson ${access.position} opens after you pass the check for "${access.blockedBy.title}".`
        );
      }
    }
    if (l) setSelectedPathwayId(l.pathwayId);
    setSelectedLessonId(lessonId);
    try {
      window.localStorage.setItem(LAST_LESSON_KEY, lessonId);
    } catch {
      /* storage blocked — the in-session selection still works */
    }
    setState((prev) => ({
      ...prev,
      activePathwayId: l?.pathwayId ?? prev.activePathwayId,
      pathways: prev.pathways.map((p) =>
        p.id === l?.pathwayId ? { ...p, lastLessonId: lessonId } : p
      ),
    }));
    navigate('lesson');
  };

  /* The five-minute breather ends by itself. When it does, the learner lands in
     their lesson workspace: no "back to learning" press, no lost place. */
  const breakReturnLabel = activeLesson
    ? `"${activeLesson.title}"`
    : 'your lesson workspace';

  const handleBreakComplete = () => {
    setBreakOpen(false);
    if (activeView === 'lesson') {
      showToast('Break over — you are right back in your lesson');
      return;
    }
    if (activeLesson) {
      handleResumeLesson(activeLesson.id);
      showToast(`Break over — back to "${activeLesson.title}"`);
    } else {
      navigate('lesson');
      showToast('Break over — back to your workspace');
    }
  };

  const handleToggleMission = (missionId: string) => {
    setState((prev) => {
      const target = prev.missions.find((m) => m.id === missionId);
      if (!target) return prev;
      const nowDone = !target.completed;
      const nextXp = nowDone ? prev.xp + target.xp : Math.max(0, prev.xp - target.xp);
      showToast(nowDone ? `Mission complete (+${target.xp} XP)` : 'Mission unchecked');
      return {
        ...prev,
        xp: nextXp,
        level: levelFor(nextXp),
        missions: prev.missions.map((m) =>
          m.id === missionId ? { ...m, completed: nowDone } : m
        ),
      };
    });
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    setState((prev) => {
      const already = prev.completedLessonIds.includes(lessonId);
      const nextIds = already
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      const nextXp = already ? prev.xp : prev.xp + 40;
      if (!already) showToast('Lesson completed! +40 XP');
      return {
        ...prev,
        completedLessonIds: nextIds,
        xp: nextXp,
        level: levelFor(nextXp),
      };
    });
  };

  const handleToggleBookmark = (lessonId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedLessonIds.includes(lessonId);
      showToast(exists ? 'Bookmark removed' : 'Lesson saved to bookmarks');
      return {
        ...prev,
        bookmarkedLessonIds: exists
          ? prev.bookmarkedLessonIds.filter((id) => id !== lessonId)
          : [...prev.bookmarkedLessonIds, lessonId],
      };
    });
  };

  const handleSubmitQuiz = (attempt: QuizAttempt) => {
    setState((prev) => {
      const alreadyCompleted = prev.completedLessonIds.includes(attempt.lessonId);
      const nextCompleted =
        attempt.passed && !alreadyCompleted
          ? [...prev.completedLessonIds, attempt.lessonId]
          : prev.completedLessonIds;
      const bonus = attempt.passed ? 60 : 15;
      const nextXp = prev.xp + bonus;
      showToast(
        attempt.passed
          ? `Quiz passed! +${bonus} XP`
          : `Saved attempt — review the suggested lesson cues (+${bonus} XP for practicing)`
      );
      return {
        ...prev,
        completedLessonIds: nextCompleted,
        xp: nextXp,
        level: levelFor(nextXp),
        quizAttempts: {
          ...prev.quizAttempts,
          [attempt.lessonId]: attempt,
        },
      };
    });
  };

  const handleSubmitProject = (project: PortfolioProject) => {
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
      xp: prev.xp + 80,
      level: levelFor(prev.xp + 80),
    }));
    showToast('Project sent to a tutor for review (+80 XP)');
  };

  /** A learner adds their own piece of work — with a photo — to their portfolio. */
  const handleAddPortfolioPiece = (piece: {
    title: string;
    summary: string;
    image: string;
    link: string;
    skills: string[];
  }) => {
    const pathway = state.pathways.find((p) => p.enrolled) ?? state.pathways[0];
    setState((prev) => ({
      ...prev,
      projects: [
        {
          id: `proj-${Date.now()}`,
          title: piece.title,
          clientLabel: 'Self-directed work',
          pathwayId: pathway?.id ?? '',
          pathwayTitle: pathway?.title ?? 'General',
          learnerName: prev.learnerName,
          summary: piece.summary,
          deliverables: [],
          submissionUrl: piece.link,
          image: piece.image,
          skills: piece.skills,
          status: 'submitted',
          submittedAt: isoDate(),
          approvedForPortfolio: true,
          visibility: prev.portfolioVisibility,
        },
        ...prev.projects,
      ],
      xp: prev.xp + 20,
      level: levelFor(prev.xp + 20),
    }));
    showToast('Added to your portfolio — it shows on your public page now');
  };

  const handleAddExperience = (entry: {
    role: string;
    organisation: string;
    startLabel: string;
    endLabel: string;
    summary: string;
  }) => {
    setState((prev) => ({
      ...prev,
      experience: [{ id: `exp-${Date.now()}`, ...entry }, ...(prev.experience ?? [])],
    }));
    showToast('Experience added to your portfolio');
  };

  const handleRemoveExperience = (id: string) => {
    setState((prev) => ({
      ...prev,
      experience: (prev.experience ?? []).filter((entry) => entry.id !== id),
    }));
  };

  const handleToggleEnroll = (pathwayId: string) => {
    setState((prev) => {
      const target = prev.pathways.find((p) => p.id === pathwayId);
      const nextEnrolled = !target?.enrolled;
      showToast(nextEnrolled ? `Joined ${target?.title} (free)` : 'Removed from your active pathways');
      return {
        ...prev,
        pathways: prev.pathways.map((p) =>
          p.id === pathwayId ? { ...p, enrolled: nextEnrolled } : p
        ),
      };
    });
  };

  const handleChangeSession = (mins: SessionDuration) => {
    setState((prev) => ({ ...prev, preferredSession: mins }));
    setSessionRunning(false);
    setSessionSecondsLeft(mins * 60);
    showToast(`Session pace set to ${mins} minutes`);
  };

  const handleProtectRestDay = () => {
    setState((prev) => ({ ...prev, restDaysProtected: prev.restDaysProtected + 1 }));
    showToast('Rest day protected — your gentle pace continues tomorrow.');
  };

  const handleCreateReport = (reason: string) => {
    if (!flagTarget) return;
    setState((prev) => ({
      ...prev,
      reports: [
        {
          id: `rep-${Date.now()}`,
          itemType: flagTarget.itemType,
          itemTitle: flagTarget.itemTitle,
          reportedBy: prev.learnerName,
          reason,
          excerpt: flagTarget.excerpt,
          createdAt: shortDate(),
          status: 'open',
        },
        ...prev.reports,
      ],
    }));
    showToast('Thank you — report sent to the moderation queue.');
  };

  const handleApproveProject = (projectId: string, approved: boolean) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              approvedForPortfolio: approved,
              status: approved ? 'published' : 'portfolio_candidate',
              visibility: approved ? 'public' : 'private',
            }
          : p
      ),
    }));
    showToast(
      approved
        ? 'Approved and added to your portfolio!'
        : 'Moved back to private portfolio candidates.'
    );
  };

  const handleAddExternalCert = (cert: Omit<ExternalCertificate, 'id'>) => {
    setState((prev) => ({
      ...prev,
      externalCerts: [{ ...cert, id: `ext-${Date.now()}` }, ...prev.externalCerts],
    }));
    showToast('External certificate saved with source attribution');
  };

  const handleSubmitTutorLesson = (
    sub: Omit<TutorSubmission, 'id' | 'status' | 'submittedAt'>
  ) => {
    setState((prev) => ({
      ...prev,
      tutorSubmissions: [
        {
          ...sub,
          id: `ts-${Date.now()}`,
          status: 'pending',
          submittedAt: shortDate(),
        },
        ...prev.tutorSubmissions,
      ],
    }));
    if (account) {
      void publishTutorLesson(account.id, {
        tutorName: sub.creatorName.trim() || account.fullName,
        tutorHeadline: account.headline || '',
        tutorCity: '',
        tutorLanguages: [],
        title: sub.title,
        pathwayTitle: sub.pathwayTitle,
        moduleTitle: sub.moduleTitle,
        sourceUrl: sub.sourceUrl,
        summary: sub.summary,
        durationMinutes: sub.durationMinutes,
        format: sub.format,
        hasCaptions: sub.hasCaptions,
        priceNg: sub.priceNg,
        sessionMinutes: sub.sessionMinutes,
        offerIncludes: sub.offerIncludes,
        availability: sub.availability,
      })
        .then(() => {
          showToast('Lesson submitted for review — it is on the shared shelf once SkillBridge approves it.');
          void refreshTutorCatalogue();
        })
        .catch(() => {
          showToast('Lesson saved on this device. The shared library could not be reached.');
        });
    } else {
      showToast('Lesson submitted — now visible in the review queue.');
    }
  };

  /** The keeper's approval of a lesson on the shared shelf. */
  const handleReviewShelfLesson = async (
    id: string,
    decision: 'approved' | 'needs_revision',
    note: string
  ) => {
    try {
      await reviewTutorLesson(id, decision, note);
      await refreshTutorCatalogue();
      showToast(decision === 'approved' ? 'Lesson approved — every learner can watch it now.' : 'Revision requested.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'That review did not save.');
    }
  };

  const handleMentorFeedback = (
    projectId: string,
    payload: {
      mentorName: string;
      feedback: string;
      recommendForPortfolio: boolean;
      scores: { hierarchy: number; contrast: number; craft: number };
    }
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              mentorName: payload.mentorName,
              mentorAvatar: MEDIA.mentorChidi,
              mentorFeedback: payload.feedback,
              mentorReviewedAt: shortDate(),
              status: payload.recommendForPortfolio ? 'portfolio_candidate' : 'mentor_reviewed',
              rubric: [
                { criterion: 'Visual hierarchy & layout balance', score: payload.scores.hierarchy, max: 5, note: '' },
                { criterion: 'Colour accessibility & contrast', score: payload.scores.contrast, max: 5, note: '' },
                { criterion: 'Craft & documentation clarity', score: payload.scores.craft, max: 5, note: '' },
              ],
            }
          : p
      ),
    }));
    showToast('Tutor review saved — the learner sees it on their portfolio.');
  };

  const handleReviewSubmission = (
    subId: string,
    status: 'approved' | 'needs_revision',
    note: string
  ) => {
    setState((prev) => ({
      ...prev,
      tutorSubmissions: prev.tutorSubmissions.map((s) =>
        s.id === subId ? { ...s, status, reviewNote: note } : s
      ),
    }));
    showToast(
      status === 'approved'
        ? 'Lesson approved and published to the pathway.'
        : 'Revision feedback sent back to the tutor.'
    );
  };

  const handleResolveReport = (
    reportId: string,
    status: 'resolved' | 'dismissed',
    note: string
  ) => {
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId ? { ...r, status, resolutionNote: note } : r
      ),
    }));
    showToast(status === 'resolved' ? 'Moderation action recorded' : 'Report dismissed');
  };

  const handleUpdateRules = (patch: Partial<AssessmentRules>) => {
    setState((prev) => ({ ...prev, rules: { ...prev.rules, ...patch } }));
    showToast('Platform rule updated live');
  };

  const handleExportData = () => {
    if (!account) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: account.id,
        fullName: account.fullName,
        email: account.email,
        roles: account.roles,
        activeRole: account.activeRole,
        headline: account.headline,
        createdAt: account.createdAt,
        lastSignInAt: account.lastSignInAt,
        acceptedTermsAt: account.acceptedTermsAt,
        preferences: account.preferences,
        password: 'Held by Supabase Auth as a bcrypt hash. Never readable by the app, never exported.',
      },
      learningRecord: state,
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `skillbridge-${account.fullName.toLowerCase().replace(/\s+/g, '-')}-${isoDate()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      showToast('Data export downloaded');
    } catch {
      showToast('Export blocked by this browser — try opening the app in a new tab');
    }
  };

  const handleSignOut = () => {
    setState((prev) => prev);
    signOut();
  };

  const learnerAvatar = state.learnerAvatar || avatarDataUri(state.learnerName);

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#172B4D]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        activeView={activeView}
        role={role}
        roles={roles}
        learnerName={state.learnerName}
        learnerEmail={account?.email ?? ''}
        learnerAvatar={learnerAvatar}
        openPendingCount={openPendingCount}
        openReportsCount={openReportsCount}
        candidateCount={candidateCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={navigate}
        onSwitchRole={(nextRole: Role) => switchRole(nextRole)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          syncState={syncState}
          activeView={activeView}
          sessionSecondsLeft={sessionSecondsLeft}
          sessionRunning={sessionRunning}
          preferredSession={state.preferredSession}
          streakDays={state.streakDays}
          restDaysProtected={state.restDaysProtected}
          lowBandwidthMode={state.lowBandwidthMode}
          accountName={state.learnerName}
          accountEmail={account?.email ?? ''}
          accountAvatar={learnerAvatar}
          role={role}
          roles={roles}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onToggleSession={() => setSessionRunning((r) => !r)}
          onChangeSession={handleChangeSession}
          onTriggerBreak={() => setBreakOpen(true)}
          onToggleLowBandwidth={() =>
            setState((prev) => {
              const next = !prev.lowBandwidthMode;
              showToast(next ? 'Low-bandwidth reading mode enabled' : 'Full media mode restored');
              return { ...prev, lowBandwidthMode: next };
            })
          }
          onOpenAccount={() => setAccountOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onSignOut={handleSignOut}
        />

        <main
          id="main-content"
          className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
        >
          {activeView === 'dashboard' && (
            <DashboardView
              state={state}
              lessons={allLessons}
              onResumeLesson={handleResumeLesson}
              onOpenPathway={handleOpenPathway}
              onNavigate={navigate}
              onToggleMission={handleToggleMission}
              onOpenCertificate={() => {
                if (state.certificates[0]) setActiveCertificate(state.certificates[0]);
              }}
              onOpenBreak={() => setBreakOpen(true)}
            />
          )}

          {activeView === 'catalogue' && (
            <CatalogueView
              state={state}
              onOpenPathway={handleOpenPathway}
              onToggleEnroll={handleToggleEnroll}
              tutorLessons={tutorLessonsForYou}
              onOpenLesson={(id) => {
                handleResumeLesson(id);
                navigate('lesson');
              }}
            />
          )}

          {activeView === 'pathway' && (
            <PathwayDetailView
              pathway={activePathway}
              state={state}
              lessons={allLessons}
              onBack={() => navigate('catalogue')}
              onStartLesson={handleResumeLesson}
              onOpenPortfolio={() => navigate('portfolio')}
              onToggleEnroll={handleToggleEnroll}
            />
          )}

          {activeView === 'lesson' && (
            <LessonPlayerView
              lesson={activeLesson}
              allLessons={allLessons}
              state={state}
              role={role}
              onSelectLesson={handleResumeLesson}
              onToggleComplete={handleToggleLessonComplete}
              onToggleBookmark={handleToggleBookmark}
              onChangeLanguage={(lang: LanguageCode) => {
                setState((prev) => ({ ...prev, preferredLanguage: lang }));
                showToast('Caption & transcript language updated');
              }}
              onSubmitQuiz={handleSubmitQuiz}
              onSubmitProject={handleSubmitProject}
              onOpenBreak={() => setBreakOpen(true)}
              onToggleLowBandwidth={() =>
                setState((prev) => ({ ...prev, lowBandwidthMode: !prev.lowBandwidthMode }))
              }
              onOpenPortfolio={() => navigate('portfolio')}
              onOpenAccount={() => setAccountOpen(true)}
              watchedSeconds={state.watchSeconds?.[activeLesson.id] ?? 0}
              onLessonCheckPassed={handleLessonCheckPassed}
              onWatchProgress={handleWatchProgress}
            />
          )}

          {activeView === 'practice' && (
            <PracticeView
              state={state}
              practice={practice}
              onMasterFlashcard={(id) => {
                setState((prev) => {
                  const already = prev.flashcardMasteredIds.includes(id);
                  if (already) return prev;
                  return {
                    ...prev,
                    flashcardMasteredIds: [...prev.flashcardMasteredIds, id],
                    xp: prev.xp + 15,
                    level: levelFor(prev.xp + 15),
                  };
                });
                showToast('Marked as understood (+15 XP)');
              }}
              onAwardXp={awardXp}
              onUpdateWellbeing={(patch) => {
                setState((prev) => ({ ...prev, ...patch }));
                if (patch.preferredSession) {
                  setSessionSecondsLeft(patch.preferredSession * 60);
                  setSessionRunning(false);
                }
                showToast('Pacing preference saved');
              }}
            />
          )}

          {activeView === 'community' && (
            <CommunityView
              state={state}
              onShowToast={showToast}
              onFlagItem={(item) => setFlagTarget(item)}
            />
          )}

          {activeView === 'mentorship' && (
            <MentorshipView
              state={state}
              onShowToast={showToast}
              directory={tutorDirectory}
              onOpenLesson={(id) => {
                handleResumeLesson(id);
                navigate('lesson');
              }}
            />
          )}

          {activeView === 'portfolio' && (
            <PortfolioView
              state={state}
              lessons={allLessons}
              onApproveProject={handleApproveProject}
              onSetVisibility={(vis) => {
                setState((prev) => ({ ...prev, portfolioVisibility: vis }));
                showToast(`Portfolio visibility set to ${vis}`);
              }}
              onSetProjectVisibility={(projectId, visibility) => {
                setState((prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.id === projectId ? { ...p, visibility } : p
                  ),
                }));
                showToast('Project visibility updated');
              }}
              onOpenCertificate={(cert) => setActiveCertificate(cert)}
              onOpenAddExternalCert={() => setExtCertOpen(true)}
              onAddPiece={handleAddPortfolioPiece}
              onAddExperience={handleAddExperience}
              onRemoveExperience={handleRemoveExperience}
              onGoToPathways={() => navigate('pathway')}
              onShowToast={showToast}
            />
          )}

          {activeView === 'tutor' && roles.includes('tutor') && (
            <TutorView
              defaultCreatorName={state.learnerName}
              verifiedPathways={myVerifiedPathways}
              onOpenLesson={(id) => {
                handleResumeLesson(id);
                navigate('lesson');
              }}
              state={state}
              onSubmitLesson={handleSubmitTutorLesson}
              onSubmitMentorFeedback={handleMentorFeedback}
            />
          )}

          {activeView === 'admin' && roles.includes('admin') && (
            <AdminView
              state={state}
              shelfLessons={shelfReviewQueue}
              approvedShelfLessons={publishedTutorLessons}
              onReviewShelfLesson={handleReviewShelfLesson}
              onReviewSubmission={handleReviewSubmission}
              onResolveReport={handleResolveReport}
              onUpdateRules={handleUpdateRules}
            />
          )}
        </main>

        {/* Footer with real policy shortcuts */}
        <footer className="border-t border-[#DFE5EE] bg-white/70 mt-auto">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-2">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-[12px] text-[#5F7087]">
              <div className="flex flex-wrap items-center gap-x-2">
                <strong className="text-[#173B70] whitespace-nowrap">SkillBridge</strong>
                <span aria-hidden="true" className="text-[#C6CFDB]">·</span>
                <span>Free, human-centered learning and portfolio platform</span>
              </div>
              <nav aria-label="Policies and transparency" className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                {(['terms', 'privacy', 'accessibility', 'assessment', 'content', 'data'] as PolicyKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPolicy(key)}
                    className="hover:text-[#173B70] hover:underline"
                  >
                    {key === 'terms'
                      ? 'Terms'
                      : key === 'privacy'
                      ? 'Privacy'
                      : key === 'accessibility'
                      ? 'Accessibility'
                      : key === 'assessment'
                      ? 'Assessment rules'
                      : key === 'content'
                      ? 'Content & credits'
                      : 'Data in this build'}
                  </button>
                ))}
              </nav>
            </div>
            <p className="text-[11px] text-[#8A97A8]">
              Completion certificates are non-accredited SkillBridge records. Lessons remain the property of their
              credited creators and platforms.
            </p>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {searchOpen && (
        <SearchModal
          pathways={state.pathways}
          lessons={allLessons}
          onClose={() => setSearchOpen(false)}
          onSelectPathway={handleOpenPathway}
          onSelectLesson={handleResumeLesson}
        />
      )}

      {breakOpen && (
        <BreakModal
          onClose={() => setBreakOpen(false)}
          onProtectRestDay={handleProtectRestDay}
          returnLabel={breakReturnLabel}
          onComplete={handleBreakComplete}
        />
      )}

      {settingsOpen && (
        <PreferencesModal
          learnerName={state.learnerName}
          preferredPace={state.preferredPace}
          preferredSession={state.preferredSession}
          preferredLanguage={state.preferredLanguage}
          lowBandwidthMode={state.lowBandwidthMode}
          breakReminders={state.breakReminders}
          optInCompetitions={state.optInCompetitions}
          onSave={(patch) => {
            setState((prev) => ({ ...prev, ...patch }));
            setSessionSecondsLeft(patch.preferredSession * 60);
            setSessionRunning(false);
            showToast('Preferences saved');
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {accountOpen && account && (
        <AccountModal
          onClose={() => setAccountOpen(false)}
          onSignOut={handleSignOut}
          onExportData={handleExportData}
          onOpenPolicy={(key) => {
            setAccountOpen(false);
            setPolicy(key);
          }}
          progressSummary={{
            lessons: state.completedLessonIds.length,
            projects: state.projects.length,
            xp: state.xp,
            joined: account.createdAt,
          }}
        />
      )}

      {activeCertificate && (
        <CertificateModal
          certificate={activeCertificate}
          onClose={() => setActiveCertificate(null)}
        />
      )}

      {extCertOpen && (
        <ExternalCertModal onAdd={handleAddExternalCert} onClose={() => setExtCertOpen(false)} />
      )}

      {flagTarget && (
        <ReportModal
          itemTitle={flagTarget.itemTitle}
          excerpt={flagTarget.excerpt}
          itemType={flagTarget.itemType}
          onSubmit={handleCreateReport}
          onClose={() => setFlagTarget(null)}
        />
      )}

      {policy && (
        <TrustModal
          policy={policy}
          onClose={() => setPolicy(null)}
          onOpenPolicy={setPolicy}
          assessmentRules={state.rules}
        />
      )}

      {/* Calm accessible Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[#173B70] text-white px-4 py-3 text-[13px] font-semibold shadow-xl border border-white/10 animate-view max-w-sm"
        >
          <CheckCircle2 className="h-4.5 w-4.5 text-[#23B5C4] shrink-0" aria-hidden="true" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="rounded p-0.5 text-white/75 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppRoot />
    </AuthProvider>
  );
}

export default App;
