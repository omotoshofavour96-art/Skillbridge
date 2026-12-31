import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Award,
  Layers,
  MessageSquare,
  Briefcase,
  PlayCircle,
  ClipboardCheck,
  FolderKanban,
  ShieldCheck,
  Heart,
} from 'lucide-react';
import { AppState, Lesson, ViewId } from '../../types';
import { BADGES } from '../../data/seedData';
import { longToday } from '../../utils/dates';
import { StatusBadge } from '../StatusBadge';

interface DashboardViewProps {
  state: AppState;
  lessons: Lesson[];
  onResumeLesson: (lessonId: string) => void;
  onOpenPathway: (pathwayId: string) => void;
  onNavigate: (view: ViewId) => void;
  onToggleMission: (missionId: string) => void;
  onOpenCertificate: () => void;
  onOpenBreak: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  lessons,
  onResumeLesson,
  onOpenPathway,
  onNavigate,
  onToggleMission,
  onOpenCertificate,
  onOpenBreak,
}) => {
  const firstName = state.learnerName.split(' ')[0];
  // Follow the pathway the learner actually opened. Without this, using the
  // placement picker inside Frontend still leaves the dashboard pointing at
  // lesson one of the first enrolled pathway.
  const heroPathway =
    (state.activePathwayId ? state.pathways.find((p) => p.id === state.activePathwayId) : undefined) ??
    state.pathways.find((p) => p.enrolled) ??
    state.pathways[0];
  const nextLessonId =
    heroPathway.lastLessonId ||
    heroPathway.modules.flatMap((m) => m.lessonIds).find(Boolean) ||
    'gd-101';
  const nextLesson = lessons.find((l) => l.id === nextLessonId) || lessons[0];

  const heroLessonIds = heroPathway.modules.flatMap((m) => m.lessonIds);
  const completedInHero = heroLessonIds.filter((id) => state.completedLessonIds.includes(id)).length;
  const heroProgress = Math.round((completedInHero / Math.max(1, heroLessonIds.length)) * 100);
  const nextModule = heroPathway.modules.find((m) => m.lessonIds.includes(nextLesson.id));
  const upNextLabel = nextLesson.isExam
    ? 'Up next · Final assessment'
    : nextModule
    ? `Up next · ${nextModule.title.split('·')[1]?.trim() ?? nextModule.title}`
    : 'Up next';

  const pendingCandidate = state.projects.find(
    (p) => p.status === 'portfolio_candidate' && !p.approvedForPortfolio
  );
  const examPassed = Object.entries(state.quizAttempts).some(
    ([id, attempt]) => attempt.passed && Boolean(lessons.find((l) => l.id === id)?.isExam)
  );

  /**
   * Badges are derived from the learner's real record — never a static list —
   * so a new account never sees achievements it has not unlocked.
   */
  const badgeUnlocked = (id: string): boolean => {
    switch (id) {
      case 'b1':
        return state.completedLessonIds.length >= 1;
      case 'b2':
        // Any real check passed in the learner's own pathway — never a
        // hard-coded lesson from someone else's subject.
        return Object.values(state.quizAttempts).some((a) => a.passed);
      case 'b3':
        return state.peerReviews.some((r) => Boolean(r.yourFeedback));
      case 'b4':
        return state.restDaysProtected >= 1;
      case 'b5':
        return state.projects.some((p) => p.approvedForPortfolio);
      case 'b6':
        return examPassed || state.certificates.length > 0;
      default:
        return false;
    }
  };
  const earnedBadges = BADGES.filter((b) => badgeUnlocked(b.id));
  const nextBadges = BADGES.filter((b) => !badgeUnlocked(b.id)).slice(0, 2);
  const completedMissionsCount = state.missions.filter((m) => m.completed).length;

  const coreCycle = [
    { step: '1', label: 'Watch or read', detail: 'Curated multi-platform lessons', icon: PlayCircle, done: true },
    { step: '2', label: 'Quick challenge', detail: 'Immediate feedback & retries', icon: Layers, done: true },
    { step: '3', label: 'Skill exam', detail: 'Targeted revision tips', icon: ClipboardCheck, active: true },
    { step: '4', label: 'Practical project', detail: 'Tutor-reviewed brief', icon: FolderKanban, done: false },
    { step: '5', label: 'Portfolio proof', detail: 'You choose what to publish', icon: ShieldCheck, done: false },
  ];

  const levelTargetXp = state.level * 200;
  const levelProgress = Math.min(100, Math.round(((state.xp % 200) / 200) * 100));

  return (
    <div className="space-y-7 animate-view">
      {/* Calm welcome header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold text-[#087F8C] tracking-[0.01em]">
            {longToday()}
          </p>
          <h2 className="mt-1 text-[26px] sm:text-[31px] font-bold tracking-[-0.025em] text-[#172B4D] leading-tight">
            Welcome back, {firstName}.
          </h2>
          <p className="mt-1.5 text-[14.5px] text-[#475870] max-w-2xl">
            Pick up your <span className="font-semibold text-[#173B70]">{heroPathway.title}</span> session whenever you are ready—or switch to a calm 5-minute flashcard refresher.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenBreak}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#475870] hover:border-[#B7C5D8] hover:text-[#172B4D] transition-colors"
          >
            <Heart className="h-4 w-4 text-[#087F8C]" />
            Protect a rest day
          </button>
          <button
            type="button"
            onClick={() => onResumeLesson(nextLesson.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56] transition-colors shadow-xs"
          >
            Resume lesson
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Main 12-col editorial layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Primary left column */}
        <div className="xl:col-span-8 space-y-6">
          {/* Hero Continue Learning Card */}
          <article className="card-surface rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
            {!state.lowBandwidthMode && (
              <div className="md:col-span-5 relative min-h-[200px] md:min-h-full bg-[#EBF1F8]">
                <img
                  src={nextLesson.thumbnail}
                  alt={nextLesson.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#173B70]/70 via-[#173B70]/15 to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#173B70]/90 backdrop-blur-xs px-2.5 py-1 text-[11.5px] font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    {nextLesson.durationMinutes} min · {nextLesson.format}
                  </span>
                  {nextLesson.captionsAvailable && (
                    <span className="rounded-md bg-white/90 text-[#172B4D] px-1.5 py-0.5 text-[10.5px] font-bold">
                      CC
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className={`${state.lowBandwidthMode ? 'md:col-span-12' : 'md:col-span-7'} p-6 flex flex-col justify-between gap-5`}>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="teal" icon="clock" label={upNextLabel} />
                  <span className="text-[12px] font-medium text-[#5F7087]">
                    Curated from {nextLesson.creator.platform}
                  </span>
                </div>

                <div>
                  <h3 className="text-[20px] font-bold tracking-[-0.015em] text-[#172B4D] leading-snug">
                    {nextLesson.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475870]">
                    {nextLesson.summary}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="pt-1">
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-1.5">
                    <span className="text-[#172B4D]">{heroPathway.title}</span>
                    <span className="tnum text-[#087F8C]">{heroProgress}% complete</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EDF1F6] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#087F8C] transition-all duration-300"
                      style={{ width: `${heroProgress}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11.5px] text-[#5F7087]">
                    {completedInHero} of {heroLessonIds.length} lessons &amp; assessments done · Credit stays with {nextLesson.creator.name}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onResumeLesson(nextLesson.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
                >
                  <PlayCircle className="h-4 w-4" />
                  Continue lesson
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPathway(heroPathway.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
                >
                  View skill tree
                </button>
              </div>
            </div>
          </article>

          {/* Tutor Review Portfolio Candidate Banner (only when ready) */}
          {pendingCandidate && (
            <section className="rounded-2xl border border-[#F0D38C] bg-[#FEF6E1] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4B942] text-[#172B4D]">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#734A00]">
                    Ready for your approval
                  </div>
                  <h3 className="text-[15.5px] font-bold text-[#172B4D] mt-0.5">
                    {pendingCandidate.title}
                  </h3>
                  <p className="text-[13px] text-[#5C3D00] mt-0.5">
                    {pendingCandidate.mentorName} left rubric feedback and recommended this piece as a portfolio candidate. Nothing publishes until you approve.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#112C56]"
              >
                Review &amp; decide
                <ArrowRight className="h-4 w-4" />
              </button>
            </section>
          )}

          {/* Core Learning Cycle Strip */}
          <section className="card-surface rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-[15.5px] font-bold text-[#172B4D]">How each SkillBridge module works</h3>
                <p className="text-[12.5px] text-[#5F7087] mt-0.5">
                  Real understanding is measured through practice and projects—not video watch time alone.
                </p>
              </div>
              <StatusBadge tone="navy" icon="shield" label="Skill-first" className="hidden sm:inline-flex" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {coreCycle.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      item.active
                        ? 'border-[#087F8C] bg-[#E6F4F5]/60'
                        : item.done
                        ? 'border-[#B9DFCA] bg-[#E7F4ED]/55'
                        : 'border-[#EDF1F6] bg-[#FAFBFD]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon
                        className={`h-4 w-4 ${
                          item.active ? 'text-[#06636D]' : item.done ? 'text-[#16794A]' : 'text-[#5F7087]'
                        }`}
                      />
                      <span className="tnum text-[11px] font-bold text-[#5F7087]">Step {item.step}</span>
                    </div>
                    <div className="text-[13px] font-bold text-[#172B4D]">{item.label}</div>
                    <div className="text-[11.5px] text-[#475870] mt-0.5 leading-snug">{item.detail}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Enrolled Pathways Snapshot */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#172B4D]">Your active pathways</h3>
              <button
                type="button"
                onClick={() => onNavigate('catalogue')}
                className="text-[13px] font-semibold text-[#087F8C] hover:text-[#06636D] inline-flex items-center gap-1"
              >
                Change pathway
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.pathways
                .filter((p) => p.enrolled)
                .map((p) => {
                  const ids = p.modules.flatMap((m) => m.lessonIds);
                  const doneCount = ids.filter((id) => state.completedLessonIds.includes(id)).length;
                  const pct = Math.round((doneCount / Math.max(1, ids.length)) * 100);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenPathway(p.id)}
                      className="card-interactive rounded-2xl p-4 text-left flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-semibold text-[#087F8C]">{p.category}</div>
                          <h4 className="text-[15.5px] font-bold text-[#172B4D] mt-0.5 leading-snug">
                            {p.title}
                          </h4>
                        </div>
                        <span className="tnum shrink-0 rounded-lg bg-[#EBF1F8] px-2 py-1 text-[12px] font-bold text-[#173B70]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#EDF1F6] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#087F8C]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[12px] text-[#5F7087]">
                        <span>{p.level}</span>
                        <span className="font-semibold text-[#173B70]">{p.totalHours} hrs</span>
                      </div>
                    </button>
                  );
                })}
            </div>
          </section>
        </div>

        {/* Calm right rail */}
        <aside className="xl:col-span-4 space-y-6">
          {/* Today's gentle missions */}
          <section className="card-surface rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-[15.5px] font-bold text-[#172B4D]">Daily missions</h3>
                <p className="text-[12px] text-[#5F7087]">
                  {completedMissionsCount} of {state.missions.length} done · No penalty if you skip
                </p>
              </div>
              <span className="tnum rounded-full bg-[#FEF6E1] border border-[#F0D38C] px-2.5 py-0.5 text-[11.5px] font-bold text-[#734A00]">
                Level {state.level}
              </span>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#475870] mb-1">
                <span className="tnum">{state.xp} XP earned</span>
                <span className="tnum">{levelTargetXp} XP next level</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#EDF1F6] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F4B942] transition-all duration-300"
                  style={{ width: `${levelProgress}%` }}
                />
              </div>
            </div>

            <ul className="space-y-2.5">
              {state.missions.map((mission) => (
                <li
                  key={mission.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    mission.completed
                      ? 'border-[#B9DFCA] bg-[#E7F4ED]/50'
                      : 'border-[#EDF1F6] bg-[#FAFBFD] hover:border-[#DFE5EE]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleMission(mission.id)}
                      className="mt-0.5 shrink-0 text-[#087F8C]"
                      aria-label={`Mark "${mission.title}" as ${mission.completed ? 'incomplete' : 'complete'}`}
                    >
                      {mission.completed ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#16794A]" />
                      ) : (
                        <Circle className="h-4.5 w-4.5 text-[#94A3B8]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onNavigate(mission.targetView)}
                        className={`text-left text-[13px] font-semibold leading-snug hover:text-[#173B70] ${
                          mission.completed ? 'line-through text-[#5F7087]' : 'text-[#172B4D]'
                        }`}
                      >
                        {mission.title}
                      </button>
                      <div className="mt-1 flex items-center gap-2 text-[11.5px] text-[#5F7087]">
                        <span>{mission.duration}</span>
                        <span>·</span>
                        <span className="tnum font-semibold text-[#734A00]">+{mission.xp} XP</span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Compact stats & badges */}
          <section className="card-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15.5px] font-bold text-[#172B4D]">Evidence &amp; milestones</h3>
              <button
                type="button"
                onClick={onOpenCertificate}
                className="text-[12px] font-semibold text-[#087F8C] hover:underline"
              >
                View cert
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
                <div className="tnum text-[20px] font-bold text-[#173B70]">
                  {state.completedLessonIds.length}
                </div>
                <div className="text-[11px] font-medium text-[#5F7087]">Lessons</div>
              </div>
              <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
                <div className="tnum text-[20px] font-bold text-[#173B70]">
                  {Object.keys(state.quizAttempts).length}
                </div>
                <div className="text-[11px] font-medium text-[#5F7087]">Quizzes</div>
              </div>
              <div className="rounded-xl bg-[#F5F7FA] border border-[#EDF1F6] p-3">
                <div className="tnum text-[20px] font-bold text-[#173B70]">
                  {state.projects.filter((p) => p.approvedForPortfolio).length}
                </div>
                <div className="text-[11px] font-medium text-[#5F7087]">Portfolio</div>
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <div className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087]">
                Earned badges ({earnedBadges.length}/{BADGES.length})
              </div>
              {earnedBadges.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {earnedBadges.map((b) => (
                    <span
                      key={b.id}
                      title={b.description}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E1] border border-[#F0D38C] px-2.5 py-1 text-[11.5px] font-semibold text-[#734A00]"
                    >
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {b.title}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] leading-relaxed text-[#475870]">
                  Nothing earned yet — and that is the honest starting point. Pass your first quick check to unlock{' '}
                  <strong className="text-[#172B4D]">First Bridge Crossed</strong>.
                </p>
              )}

              {nextBadges.length > 0 && (
                <div className="pt-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5F7087]">
                    Next in reach
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {nextBadges.map((b) => (
                      <span
                        key={b.id}
                        title={b.description}
                        className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#DFE5EE] bg-[#FAFBFD] px-2.5 py-1 text-[11.5px] font-semibold text-[#5F7087]"
                      >
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {b.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Community check-in teaser */}
          <section className="card-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[14.5px] font-bold text-[#172B4D]">
                <MessageSquare className="h-4 w-4 text-[#087F8C]" />
                Study rooms open now
              </div>
              <StatusBadge tone="success" icon="check" label="Calm & moderated" />
            </div>
            <p className="text-[12.5px] leading-relaxed text-[#475870]">
              Learners in {heroPathway.title} are working quietly or trading notes right now. Drop
              in whenever you want company—zero cameras required, and you only ever share a room
              with people on your own pathway.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="flex-1 rounded-xl border border-[#DFE5EE] bg-white py-2 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
              >
                Enter study rooms
              </button>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="flex-1 rounded-xl border border-[#DFE5EE] bg-[#F5F7FA] py-2 text-[12.5px] font-semibold text-[#172B4D] hover:bg-[#EDF1F6]"
              >
                Quick flashcards
              </button>
            </div>
          </section>

          {/* Honest free-platform note */}
          <div className="px-1 flex items-start gap-2 text-[11.5px] text-[#5F7087] leading-relaxed">
            <BookOpen className="h-4 w-4 shrink-0 mt-0.5 text-[#087F8C]" />
            <span>
              Curated lessons come from multiple independent creators and open libraries. External creator views and earnings depend on each platform’s own terms.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
