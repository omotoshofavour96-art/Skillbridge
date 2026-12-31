import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  Subtitles,
  Globe,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  BookOpen,
  ClipboardCheck,
  FolderKanban,
  ArrowRight,
  Coffee,
  WifiOff,
  Clock,
  Info,
  Sparkles,
  Lock,
  ImagePlus,
} from 'lucide-react';
import {
  AppState,
  LanguageCode,
  Lesson,
  PortfolioProject,
  QuizAttempt,
  Role,
} from '../../types';
import { StatusBadge } from '../StatusBadge';
import { MEDIA } from '../../data/seedData';
import { shortDate } from '../../utils/dates';
import { clock, watchThresholdSeconds, WATCH_SHARE } from '../../utils/watch';
import { lessonAccess, orderedPathwayLessons } from '../../utils/scope';
import { useWatchProgress } from '../../hooks/useWatchProgress';
import { fileToDataUri } from '../../utils/image';
import { buildRecallCheck, RecallQuestion } from '../../utils/recallCheck';

interface LessonPlayerViewProps {
  lesson: Lesson;
  allLessons: Lesson[];
  state: AppState;
  role: Role;
  onSelectLesson: (lessonId: string) => void;
  onToggleComplete: (lessonId: string) => void;
  onToggleBookmark: (lessonId: string) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSubmitQuiz: (attempt: QuizAttempt) => void;
  onSubmitProject: (project: PortfolioProject) => void;
  onOpenBreak: () => void;
  onToggleLowBandwidth: () => void;
  onOpenPortfolio: () => void;
  onOpenAccount: () => void;
  /** Seconds of this lesson already watched, from the learner's own record. */
  watchedSeconds?: number;
  /** Bank newly watched seconds — the app keeps the highest value it sees. */
  onWatchProgress?: (lessonId: string, seconds: number) => void;
  /** The two-question recall check was answered correctly. */
  onLessonCheckPassed?: (lessonId: string) => void;
}

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  yo: 'Yorùbá',
};

export const LessonPlayerView: React.FC<LessonPlayerViewProps> = ({
  lesson,
  allLessons,
  state,
  role,
  onOpenAccount,
  onSelectLesson,
  onToggleComplete,
  onToggleBookmark,
  onChangeLanguage,
  onSubmitQuiz,
  onSubmitProject,
  onOpenBreak,
  onToggleLowBandwidth,
  onOpenPortfolio,
  watchedSeconds = 0,
  onWatchProgress,
  onLessonCheckPassed,
}) => {
  const [tab, setTab] = useState<'lesson' | 'quiz' | 'project'>(
    lesson.isExam ? 'quiz' : 'lesson'
  );
  const [playing, setPlaying] = useState(false);
  const [progressSec, setProgressSec] = useState(0);
  const [captionsOn, setCaptionsOn] = useState(true);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [timedMode, setTimedMode] = useState(!state.rules.allowUntimedExams);
  const [examSeconds, setExamSeconds] = useState((lesson.examMinutes || 15) * 60);

  // Practical project submission state
  const [projTitle, setProjTitle] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projUrl, setProjUrl] = useState('');
  const [projImage, setProjImage] = useState('');
  const [projSaved, setProjSaved] = useState(false);

  const totalSec = lesson.durationMinutes * 60;
  // Placement: an experienced learner can jump to any lesson in this pathway.
  const pathwayLessons = allLessons.filter((l) => l.pathwayId === lesson.pathwayId);
  const lessonIndex = pathwayLessons.findIndex((l) => l.id === lesson.id);
  const isCompleted = state.completedLessonIds.includes(lesson.id);
  const isBookmarked = state.bookmarkedLessonIds.includes(lesson.id);
  const previousAttempt = state.quizAttempts[lesson.id];

  // Watching: seconds only accrue while the lesson is genuinely on screen — and,
  // when the player can report back, only while the video is actually playing.
  const watchThreshold = watchThresholdSeconds(lesson);
  const watchedNow = Math.max(watchedSeconds, 0);
  const watchDone = watchedNow >= watchThreshold;

  /**
   * When there is no video to measure — a text-first lesson, or text-first mode
   * turned on — the meter is engaged reading time. That is the softest door, so
   * a two-question recall check from the lesson's own sentences has to be
   * answered before this tutor unlocks.
   */
  const isTutorLesson = lesson.id.startsWith('tl-');
  // Only a tutor's free lesson carries the watch gate, so only that lesson asks.
  const needsRecall = isTutorLesson && (!lesson.video || state.lowBandwidthMode);
  const recallPassed = Boolean(state.lessonChecks?.[lesson.id]);
  const recallQuestions: RecallQuestion[] =
    needsRecall && !recallPassed ? buildRecallCheck(lesson, allLessons) : [];
  // The reading time comes first; the questions are the last thing before the
  // tutor unlocks, never a hurdle thrown at someone who has not read a word.
  const recallRequired =
    needsRecall && !recallPassed && recallQuestions.length > 0 && watchDone;
  const [recallAnswers, setRecallAnswers] = useState<Record<string, number>>({});
  const [recallError, setRecallError] = useState<string | null>(null);
  const recallAllCorrect =
    recallQuestions.length > 0 &&
    recallQuestions.every((q) => recallAnswers[q.id] === q.correctIndex);
  const watchPct = Math.min(100, Math.round((watchedNow / watchThreshold) * 100));
  const [playerState, setPlayerState] = useState<{ apiReady: boolean; playing: boolean }>({
    apiReady: false,
    playing: false,
  });

  useWatchProgress({
    lessonKey: lesson.id,
    lessonId: lesson.id,
    hasVideo: Boolean(lesson.video) && !state.lowBandwidthMode && !lesson.isExam,
    provider: lesson.video?.provider === 'vimeo' ? 'vimeo' : 'youtube',
    enabled: Boolean(onWatchProgress) && !lesson.isExam,
    banked: watchedNow,
    onProgress: (id, seconds) => onWatchProgress?.(id, seconds),
    onPlayerState: setPlayerState,
  });

  // Reset local player & quiz state when switching lesson
  useEffect(() => {
    setPlaying(false);
    setProgressSec(0);
    setAnswers({});
    setSubmitted(false);
    setTab(lesson.isExam ? 'quiz' : 'lesson');
    setExamSeconds((lesson.examMinutes || 15) * 60);
    setProjSaved(false);
  }, [lesson.id, lesson.isExam, lesson.examMinutes]);

  // Simulated gentle playback timer
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgressSec((s) => (s < totalSec ? s + 5 : totalSec));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, totalSec]);

  // Optional exam countdown
  useEffect(() => {
    if (!lesson.isExam || !timedMode || submitted || tab !== 'quiz') return;
    const id = window.setInterval(() => {
      setExamSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lesson.isExam, timedMode, submitted, tab]);

  // Determine current transcript cue
  const activeCue =
    [...lesson.transcript].reverse().find((c) => progressSec >= c.seconds) ||
    lesson.transcript[0];

  // Score calculation
  const correctCount = lesson.quiz.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const scorePct = Math.round((correctCount / Math.max(1, lesson.quiz.length)) * 100);
  const passed = scorePct >= state.rules.passMarkPercent;
  const missedQuestions = lesson.quiz.filter(
    (q) => answers[q.id] !== q.correctIndex
  );

  const handleGradeQuiz = () => {
    setSubmitted(true);
    onSubmitQuiz({
      lessonId: lesson.id,
      score: correctCount,
      total: lesson.quiz.length,
      passed,
      missedTopics: missedQuestions.map((m) => m.revisionTopic),
      attemptCount: (previousAttempt?.attemptCount || 0) + 1,
      completedAt: '2026-12-29',
    });
  };

  const handleRetryQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projSummary.trim()) return;
    const newProj: PortfolioProject = {
      id: `proj-${Date.now()}`,
      title: projTitle.trim() || 'Practical Design Submission',
      clientLabel: `Submitted from ${lesson.title}`,
      pathwayId: lesson.pathwayId,
      pathwayTitle:
        state.pathways.find((p) => p.id === lesson.pathwayId)?.title || 'Graphic Design & Brand Identity',
      learnerName: state.learnerName,
      summary: projSummary.trim(),
      deliverables: ['Design rationale', 'Visual draft link'],
      submissionUrl: projUrl.trim(),
      image: projImage || lesson.thumbnail || MEDIA.solsticeBoard,
      skills: ['Practical task', 'Visual craft'],
      status: 'submitted',
      submittedAt: shortDate(),
      approvedForPortfolio: false,
      visibility: 'private',
    };
    onSubmitProject(newProj);
    setProjSaved(true);
    setProjSummary('');
  };

  // Tabs follow the pathway's real module order, so "up next" and the lock on
  // the next lesson always agree with each other.
  const siblingLessons = (() => {
    const pathway = state.pathways.find((p) => p.id === lesson.pathwayId);
    if (pathway) {
      const ordered = orderedPathwayLessons(pathway, allLessons);
      if (ordered.some((l) => l.id === lesson.id)) return ordered;
    }
    return allLessons.filter((l) => l.pathwayId === lesson.pathwayId);
  })();
  const currentIdx = siblingLessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = siblingLessons[currentIdx + 1];

  const formatTime = (s: number) => {
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  };

  /** Pathway order decides what is open: lesson 2 waits for lesson 1's check. */
  const access = lessonAccess(state, lesson, allLessons);

  if (!access.unlocked && access.blockedBy) {
    const blockerAccess = lessonAccess(state, access.blockedBy, allLessons);
    return (
      <div className="space-y-6 animate-view">
        <section className="card-surface rounded-2xl p-7 space-y-4 max-w-2xl" data-locked-lesson>
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF6E1] text-[#734A00]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#734A00]">
                Lesson {access.position} of {access.total} · locked for now
              </div>
              <h2 className="text-[20px] font-bold text-[#172B4D] leading-snug">{lesson.title}</h2>
            </div>
          </div>

          <p className="text-[14px] leading-relaxed text-[#475870]">
            Lessons open in order, one at a time. Before this one you need to pass the quick check
            for{' '}
            <strong className="text-[#172B4D]">“{access.blockedBy.title}”</strong> — marking it
            complete is not the same thing. The check is short, you can retry it, and it is built
            from the lesson you just watched.
          </p>

          <div className="rounded-xl border border-[#CFE3F5] bg-[#F1F7FE] p-4">
            <div className="text-[12.5px] font-bold text-[#173B70]">
              Lesson {blockerAccess.position}: {access.blockedBy.title}
            </div>
            <p className="mt-1 text-[12.5px] text-[#475870]">
              {access.blockedBy.quiz?.length ?? 0} questions ·{' '}
              {access.blockedBy.durationMinutes} min · credited to {access.blockedBy.creator.name}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onSelectLesson(access.blockedBy!.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
            >
              <ClipboardCheck className="h-4 w-4" />
              Take that check now
            </button>
            <button
              type="button"
              onClick={onOpenPortfolio}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2.5 text-[13px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
            >
              Go to my portfolio
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-view">
      {/* Top lesson switcher & utility strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {siblingLessons.map((l, idx) => {
            const done = state.completedLessonIds.includes(l.id);
            const active = l.id === lesson.id;
            const locked = !lessonAccess(state, l, allLessons).unlocked;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelectLesson(l.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#173B70] border-[#173B70] text-white'
                    : done
                    ? 'bg-[#E7F4ED] border-[#B9DFCA] text-[#115E38] hover:bg-[#D7EDDF]'
                    : locked
                    ? 'bg-[#FAFBFD] border-dashed border-[#CBD5E1] text-[#8A99AD]'
                    : 'bg-white border-[#DFE5EE] text-[#475870] hover:bg-[#F5F7FA]'
                }`}
              >
                {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                {locked && !done && <Lock className="h-3.5 w-3.5" />}
                <span>{l.isExam ? 'Final Exam' : `Lesson ${idx + 1}`}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLowBandwidth}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-semibold ${
              state.lowBandwidthMode
                ? 'border-[#087F8C] bg-[#E6F4F5] text-[#06636D]'
                : 'border-[#DFE5EE] bg-white text-[#475870] hover:bg-[#F5F7FA]'
            }`}
          >
            <WifiOff className="h-3.5 w-3.5" />
            {state.lowBandwidthMode ? 'Text-first ON' : 'Text-first'}
          </button>
          <button
            type="button"
            onClick={() => onToggleBookmark(lesson.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#475870] hover:text-[#173B70]"
            aria-pressed={isBookmarked}
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-3.5 w-3.5 text-[#087F8C]" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" />
            )}
            {isBookmarked ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={onOpenBreak}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#475870] hover:bg-[#FEF6E1] hover:text-[#734A00]"
          >
            <Coffee className="h-3.5 w-3.5" />
            Break
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Stage + Tabs */}
        <div className="xl:col-span-8 space-y-5">
          {/* Header & Creator Attribution */}
          <div className="card-surface rounded-2xl overflow-hidden">
            {/* Media stage OR Lightweight Text-First card */}
            {!state.lowBandwidthMode && !lesson.isExam && lesson.video ? (
              <div className="w-full bg-[#0F1E36]">
                <div className="relative aspect-[16/9] max-h-[420px] w-full">
                  <iframe
                    data-watch-key={lesson.id}
                    className="absolute inset-0 h-full w-full"
                    src={`https://www.${lesson.video.provider === 'youtube' ? 'youtube-nocookie' : 'vimeo'}.com/embed/${lesson.video.id}?rel=0&modestbranding=1${
                      lesson.video.provider === 'youtube' ? '&enablejsapi=1' : ''
                    }`}
                    title={`${lesson.video.title} — ${lesson.video.channel}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-[#132D55] px-4 py-2 text-[11.5px] text-[#C9D7EA]">
                  <Info className="h-3.5 w-3.5 shrink-0 text-[#23B5C4]" aria-hidden="true" />
                  <span>
                    Playing the creator&apos;s official upload. Views and any earnings count on{' '}
                    <span className="font-semibold text-white">{lesson.video.channel}</span>&apos;s channel.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/10 bg-[#0F1E36] px-4 py-2 text-[11.5px] text-[#9FB4D0]">
                  <span>Player not loading? Some mobile networks and in-app browsers block embedded YouTube.</span>
                  <a
                    href={lesson.video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#23B5C4] underline decoration-[#23B5C4]/40 underline-offset-2 hover:text-white"
                  >
                    Open this video on YouTube
                  </a>
                  <span className="text-[#6E86A6]">(same official upload, views still go to the creator)</span>
                </div>
              </div>
            ) : !state.lowBandwidthMode && !lesson.isExam ? (
              <div className="relative aspect-[16/9] max-h-[380px] w-full bg-[#172B4D] overflow-hidden">
                <img
                  src={lesson.thumbnail}
                  alt={lesson.title}
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10213D]/95 via-[#10213D]/25 to-[#10213D]/35" />

                {/* Top tags */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#173B70]/90 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur-xs">
                    <Clock className="h-3.5 w-3.5" />
                    {lesson.format} · {lesson.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-semibold text-[#172B4D]">
                    {lesson.creator.platform}
                  </span>
                </div>

                {/* Play/Pause center button */}
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-[#173B70] shadow-xl hover:scale-105 transition-transform"
                  aria-label={playing ? 'Pause lesson preview' : 'Play lesson preview'}
                >
                  {playing ? (
                    <Pause className="h-7 w-7" />
                  ) : (
                    <Play className="h-7 w-7 ml-1" />
                  )}
                </button>

                {/* Live Captions overlay */}
                {captionsOn && activeCue && (
                  <div className="absolute bottom-16 left-4 right-4 flex justify-center">
                    <p className="max-w-xl rounded-lg bg-[#0F1E36]/90 px-4 py-2 text-center text-[13.5px] leading-snug text-white shadow-lg">
                      {activeCue.text[state.preferredLanguage]}
                    </p>
                  </div>
                )}

                {/* Player control bar */}
                <div className="absolute bottom-0 inset-x-0 px-4 py-3 flex items-center gap-3 bg-[#0F1E36]/90 text-white">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="rounded-md p-1 hover:bg-white/15"
                    aria-label={playing ? 'Pause' : 'Play'}
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <span className="font-mono text-[11.5px] tnum w-11">
                    {formatTime(progressSec)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={totalSec}
                    value={progressSec}
                    onChange={(e) => setProgressSec(Number(e.target.value))}
                    aria-label="Lesson progress scrubber"
                    className="flex-1 accent-[#23B5C4] cursor-pointer h-1.5"
                  />
                  <span className="font-mono text-[11.5px] tnum w-11 text-right">
                    {formatTime(totalSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCaptionsOn((c) => !c)}
                    className={`rounded-md p-1 transition-colors ${
                      captionsOn ? 'bg-[#087F8C] text-white' : 'hover:bg-white/15 text-white/75'
                    }`}
                    aria-label={captionsOn ? 'Hide captions' : 'Show captions'}
                    aria-pressed={captionsOn}
                  >
                    <Subtitles className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : state.lowBandwidthMode && !lesson.isExam ? (
              <div className="bg-[#E6F4F5]/70 border-b border-[#B6DFE3] px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#06636D]">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <WifiOff className="h-4 w-4" />
                  Low-bandwidth reading view active — full notes &amp; transcript loaded without heavy video media.
                </span>
                <button
                  type="button"
                  onClick={onToggleLowBandwidth}
                  className="underline font-semibold"
                >
                  Show media stage
                </button>
              </div>
            ) : null}

            {!lesson.isExam && !lesson.video && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-[#EDF1F6] bg-[#F7FAFD] px-6 py-2.5 text-[11.5px] text-[#5F7087]">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#087F8C]" aria-hidden="true" />
                <span className="font-semibold text-[#173B70]">Guided transcript preview.</span>
                <span>
                  The full class is hosted by {lesson.creator.platform} — use “Open source” below the credits.
                </span>
              </div>
            )}

            {/* Lesson Title + Creator Attribution */}
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      tone={lesson.isExam ? 'amber' : 'navy'}
                      icon={lesson.isExam ? 'clock' : 'none'}
                      label={lesson.isExam ? 'Final Assessment' : lesson.format}
                    />
                    {isCompleted && <StatusBadge tone="success" icon="check" label="Completed" />}
                  </div>
                  <h2 className="text-[22px] sm:text-[25px] font-bold tracking-[-0.02em] text-[#172B4D]">
                    {lesson.examTitle || lesson.title}
                  </h2>
                  {lesson.id.startsWith('tu-') && (
                    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-[#B9DFCA] bg-[#E7F4ED] px-2.5 py-1 text-[11.5px] font-semibold text-[#115E38]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Free community lesson posted by {lesson.creator.name} · checked by the SkillBridge team
                    </div>
                  )}
                  <p className="text-[14px] text-[#475870] leading-relaxed max-w-2xl">
                    {lesson.summary}
                  </p>

                  {allLessons.length > 1 ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1.5">
                      <label
                        htmlFor="lesson-jump"
                        className="text-[11.5px] font-bold uppercase tracking-wide text-[#5F7087]"
                      >
                        Jump to
                      </label>
                      <select
                        id="lesson-jump"
                        value={lesson.id}
                        onChange={(e) => {
                          if (e.target.value !== lesson.id) onSelectLesson(e.target.value);
                        }}
                        className="max-w-[320px] rounded-lg border border-[#D9DEE6] bg-white px-2.5 py-1.5 text-[12.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
                      >
                        {state.pathways
                          .filter((pw) => pw.enrolled)
                          .map((pw) => {
                          const pwLessons = orderedPathwayLessons(pw, allLessons);
                          if (pwLessons.length === 0) return null;
                          return (
                            <optgroup key={pw.id} label={pw.title}>
                              {pwLessons.map((l, i) => {
                                const locked = !lessonAccess(state, l, allLessons).unlocked;
                                return (
                                  <option key={l.id} value={l.id} disabled={locked}>
                                    {`${i + 1}. ${l.isExam ? 'Final assessment' : l.title}${
                                      state.completedLessonIds.includes(l.id) ? ' \u2713' : ''
                                    }${locked ? ' (locked)' : ''}`}
                                  </option>
                                );
                              })}
                            </optgroup>
                          );
                        })}
                      </select>
                      <span className="text-[11.5px] text-[#5F7087]">
                        Lesson {lessonIndex >= 0 ? lessonIndex + 1 : 1} of {pathwayLessons.length} in{' '}
                        {state.pathways.find((pw) => pw.id === lesson.pathwayId)?.title ?? 'this pathway'} — lessons
                        open in order, so locked ones are marked.
                      </span>
                    </div>
                  ) : null}
                </div>

                {!lesson.isExam && (
                  <div className="mb-3 rounded-xl border border-[#DFE6EF] bg-[#FAFBFD] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#172B4D]">
                        {watchDone ? 'Watched' : 'Watching counts here'}
                      </span>
                      <span className="tnum text-[11.5px] font-semibold text-[#5F7087]">
                        {watchDone && !recallRequired
                          ? `${clock(watchedNow)} played — this tutor is unlocked`
                          : watchDone && recallRequired
                          ? `${clock(watchedNow)} played · two questions to unlock`
                          : `${clock(watchedNow)} of ${clock(watchThreshold)} · ${watchPct}%`}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4EAF2]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${watchDone ? 'bg-[#0E7C4A]' : 'bg-[#087F8C]'}`}
                        style={{ width: `${watchPct}%` }}
                        role="progressbar"
                        aria-valuenow={watchPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Lesson watched"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#5F7087]">
                      {watchDone && !recallRequired
                        ? 'You can now ask this tutor for a one-to-one session. Nothing about the lesson itself was ever locked.'
                        : watchDone && recallRequired
                        ? 'Reading time is counted, so finish the two questions below to prove you read it — then this tutor unlocks.'
                        : Boolean(lesson.video) && !state.lowBandwidthMode && playerState.apiReady && !playerState.playing
                        ? `Press play — the meter counts the video, not the page. ${Math.round(WATCH_SHARE * 100)}% unlocks that tutor for a one-to-one session.`
                        : `Seconds count while the video plays — ${Math.round(WATCH_SHARE * 100)}% of the lesson unlocks that tutor for a one-to-one session. Watching is always free.`}
                    </p>
                  </div>
                )}

                {recallRequired && (
                  <div className="mb-3 rounded-xl border border-[#CFE3F5] bg-[#F1F7FE] p-3.5 space-y-3" data-recall-check>
                    <div>
                      <div className="text-[12.5px] font-bold text-[#173B70]">
                        Two questions, then this tutor unlocks
                      </div>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#475870]">
                        Reading time counts here, so we check that you read it. Both answers come
                        from this lesson's own text — the wrong ones come from other lessons.
                      </p>
                    </div>

                    {recallQuestions.map((q, qi) => (
                      <div key={q.id} className="space-y-1.5">
                        <div className="text-[12px] font-semibold text-[#172B4D]">
                          {qi + 1}. {q.prompt}
                        </div>
                        {q.options.map((option, oi) => {
                          const picked = recallAnswers[q.id] === oi;
                          return (
                            <button
                              key={`${q.id}-${oi}`}
                              type="button"
                              onClick={() => {
                                setRecallError(null);
                                setRecallAnswers((prev) => ({ ...prev, [q.id]: oi }));
                              }}
                              className={`w-full rounded-lg border px-3 py-2 text-left text-[12px] leading-snug transition-colors ${
                                picked
                                  ? 'border-[#173B70] bg-white font-semibold text-[#172B4D]'
                                  : 'border-[#D9E4F2] bg-white/60 text-[#475870] hover:border-[#087F8C]'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    ))}

                    {recallError && (
                      <p className="text-[11.5px] font-semibold text-[#9A1D13]">{recallError}</p>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (recallAllCorrect) {
                          onLessonCheckPassed?.(lesson.id);
                          setRecallError(null);
                        } else {
                          setRecallError(
                            'One of those is not from this lesson. Scroll back, read that part again, and retry.'
                          );
                        }
                      }}
                      disabled={Object.keys(recallAnswers).length < recallQuestions.length}
                      className="rounded-xl bg-[#173B70] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-45"
                    >
                      Check my answers
                    </button>
                  </div>
                )}

                {!lesson.isExam && (
                  <button
                    type="button"
                    onClick={() => onToggleComplete(lesson.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                      isCompleted
                        ? 'bg-[#E7F4ED] border border-[#B9DFCA] text-[#115E38]'
                        : 'bg-[#087F8C] text-white hover:bg-[#06636D]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isCompleted ? 'Completed' : 'Mark complete'}
                  </button>
                )}
              </div>

              {/* Creator Credit Bar */}
              <div className="rounded-xl bg-[#FAFBFD] border border-[#EDF1F6] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {lesson.creator.avatar && (
                    <img
                      src={lesson.creator.avatar}
                      alt={lesson.creator.name}
                      className="h-9 w-9 rounded-full object-cover border border-[#DFE5EE] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#172B4D] truncate">
                      {lesson.creator.name}{' '}
                      {lesson.creator.name !== lesson.creator.platform && (
                        <span className="font-normal text-[#5F7087]">· {lesson.creator.platform}</span>
                      )}
                    </div>
                    <div className="text-[11.5px] text-[#5F7087] truncate">
                      {lesson.creator.licenseNote}
                    </div>
                  </div>
                </div>
                {lesson.video && (
                  <a
                    href={lesson.video.url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#087F8C] hover:bg-[#F5F7FA]"
                  >
                    Open video
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {lesson.creator.url.startsWith('http') && (
                  <a
                    href={lesson.creator.url}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
                  >
                    Open source
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <p className="text-[11.5px] text-[#5F7087] flex items-center gap-1.5 -mt-1.5">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#087F8C]" />
                External views and creator earnings depend on each platform’s rules and are never guaranteed by SkillBridge.
              </p>
            </div>
          </div>

          {/* Core Cycle Tabs */}
          <div className="flex items-center gap-2 border-b border-[#DFE5EE] overflow-x-auto">
            {([
              { id: 'lesson', label: 'Lesson & Notes', icon: BookOpen },
              ...(lesson.quiz.length > 0
                ? [
                    {
                      id: 'quiz' as const,
                      label: lesson.isExam
                        ? `Final Exam (${lesson.quiz.length}Q)`
                        : `Quick Challenge (${lesson.quiz.length}Q)`,
                      icon: ClipboardCheck,
                    },
                  ]
                : []),
              { id: 'project', label: 'Practical Task', icon: FolderKanban },
            ] as const).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 px-4 py-3 text-[13.5px] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#173B70] text-[#173B70]'
                      : 'border-transparent text-[#5F7087] hover:text-[#172B4D]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel: Lesson & Notes */}
          {tab === 'lesson' && (
            <section className="card-surface rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="text-[16px] font-bold text-[#172B4D]">Short notes</h3>
                <p className="text-[12.5px] text-[#5F7087]">Watch the video first, then keep these.</p>
              </div>

              {lesson.relate && (
                <div className="rounded-xl border border-[#F0D38C] bg-[#FEF6E1] px-4 py-3">
                  <div className="text-[12px] font-bold text-[#734A00]">Think of it like this</div>
                  <p className="mt-0.5 text-[15px] leading-relaxed text-[#172B4D]">{lesson.relate}</p>
                </div>
              )}

              <ul className="space-y-2">
                {lesson.keyTakeaways.map((kt) => (
                  <li key={kt} className="flex items-start gap-2.5 text-[14px] text-[#172B4D]">
                    <CheckCircle2 className="h-4 w-4 text-[#087F8C] shrink-0 mt-1" />
                    <span className="leading-relaxed">{kt}</span>
                  </li>
                ))}
              </ul>

              <details key={lesson.id} className="rounded-xl border border-[#EDF1F6] px-4 py-3">
                <summary className="cursor-pointer text-[13.5px] font-semibold text-[#173B70]">
                  Want a little more? (optional)
                </summary>
                <div className="mt-3 space-y-3 max-w-[68ch]">
                  {lesson.readingBody.map((para, i) => (
                    <p key={i} className="text-[14.5px] leading-relaxed text-[#283B5C]">
                      {para}
                    </p>
                  ))}
                </div>
              </details>

              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF1F6]">
                <span className="text-[13px] text-[#5F7087]">
                  Ready to check your understanding?
                </span>
                <button
                  type="button"
                  onClick={() => setTab('quiz')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
                >
                  Take quick challenge
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* Tab Panel: Interactive Quiz / Exam */}
          {tab === 'quiz' && (
            <section className="card-surface rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EDF1F6]">
                <div>
                  <h3 className="text-[17px] font-bold text-[#172B4D]">
                    {lesson.isExam ? 'Skill Assessment' : 'Quick Understanding Check'}
                  </h3>
                  <p className="text-[13px] text-[#5F7087] mt-0.5">
                    Pass rule: <span className="font-semibold text-[#172B4D]">{state.rules.passMarkPercent}%</span> · Up to{' '}
                    <span className="font-semibold text-[#172B4D]">{state.rules.maxRetries} retries</span> allowed · Full explanations included.
                  </p>
                </div>

                {lesson.isExam && (
                  <div className="flex items-center gap-2">
                    {state.rules.allowUntimedExams && (
                      <button
                        type="button"
                        onClick={() => setTimedMode((v) => !v)}
                        className="rounded-lg border border-[#DFE5EE] bg-[#F5F7FA] px-2.5 py-1.5 text-[12px] font-semibold text-[#173B70]"
                      >
                        {timedMode ? 'Switch to untimed' : 'Enable timer'}
                      </button>
                    )}
                    {timedMode && (
                      <span className="font-mono text-[13px] font-bold tnum rounded-lg bg-[#FEF6E1] border border-[#F0D38C] px-2.5 py-1.5 text-[#734A00]">
                        {formatTime(examSeconds)}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Questions */}
              <div className="space-y-6">
                {lesson.quiz.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <fieldset key={q.id} className="space-y-3">
                      <legend className="text-[14.5px] font-semibold text-[#172B4D] leading-snug">
                        <span className="text-[#087F8C] font-bold mr-1.5">Q{qIdx + 1}.</span>
                        {q.prompt}
                      </legend>
                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          let style =
                            'border-[#DFE5EE] bg-white text-[#172B4D] hover:bg-[#F5F7FA]';
                          if (!submitted && selected) {
                            style = 'border-[#173B70] bg-[#EBF1F8] text-[#173B70] font-semibold';
                          } else if (submitted && optIdx === q.correctIndex) {
                            style = 'border-[#16794A] bg-[#E7F4ED] text-[#115E38] font-semibold';
                          } else if (submitted && selected && optIdx !== q.correctIndex) {
                            style = 'border-[#B42318] bg-[#FDECEB] text-[#9A1D13]';
                          }

                          return (
                            <label
                              key={optIdx}
                              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-[13.5px] cursor-pointer transition-colors ${style}`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={selected}
                                disabled={submitted}
                                onChange={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className="mt-0.5 accent-[#173B70]"
                              />
                              <span className="flex-1">{opt}</span>
                              {submitted && optIdx === q.correctIndex && (
                                <CheckCircle2 className="h-4 w-4 text-[#16794A] shrink-0 mt-0.5" />
                              )}
                              {submitted && selected && optIdx !== q.correctIndex && (
                                <AlertCircle className="h-4 w-4 text-[#B42318] shrink-0 mt-0.5" />
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          className={`rounded-xl border px-4 py-3 text-[13px] leading-relaxed ${
                            isCorrect
                              ? 'border-[#B9DFCA] bg-[#E7F4ED]/65 text-[#115E38]'
                              : 'border-[#F3C5C1] bg-[#FDECEB]/70 text-[#9A1D13]'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5">
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" /> Spot on
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-4 w-4" /> Worth revisiting: {q.revisionTopic}
                              </>
                            )}
                          </div>
                          <p className="mt-1 text-[#172B4D]">{q.explanation}</p>
                          {!isCorrect && (
                            <button
                              type="button"
                              onClick={() => {
                                onSelectLesson(q.revisionLessonId);
                                setTab('lesson');
                              }}
                              className="mt-2 inline-flex items-center gap-1 font-semibold text-[#173B70] underline"
                            >
                              Go back to the lesson
                            </button>
                          )}
                        </div>
                      )}
                    </fieldset>
                  );
                })}
              </div>

              {/* Quiz Actions & Summary */}
              {!submitted ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EDF1F6]">
                  <span className="text-[12.5px] text-[#5F7087]">
                    {Object.keys(answers).length} of {lesson.quiz.length} answered
                  </span>
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < lesson.quiz.length}
                    onClick={handleGradeQuiz}
                    className="rounded-xl bg-[#173B70] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Check answers
                  </button>
                </div>
              ) : (
                <div
                  className={`rounded-2xl border p-5 space-y-3 ${
                    passed
                      ? 'border-[#B9DFCA] bg-[#E7F4ED]'
                      : 'border-[#F0D38C] bg-[#FEF6E1]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {passed ? (
                        <CheckCircle2 className="h-6 w-6 text-[#16794A]" />
                      ) : (
                        <AlertCircle className="h-6 w-6 text-[#734A00]" />
                      )}
                      <div>
                        <div className="text-[16px] font-bold text-[#172B4D]">
                          {passed ? 'Passed — well done!' : 'Keep going — targeted revision helps'}
                        </div>
                        <div className="text-[13px] text-[#475870] tnum">
                          Score: {correctCount}/{lesson.quiz.length} ({scorePct}%) · Pass threshold {state.rules.passMarkPercent}%
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleRetryQuiz}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Retry check
                      </button>
                      {nextLesson && passed && (
                        <button
                          type="button"
                          onClick={() => onSelectLesson(nextLesson.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#112C56]"
                        >
                          Next lesson
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Tab Panel: Practical Project Submission */}
          {tab === 'project' && (
            <section className="card-surface rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="text-[17px] font-bold text-[#172B4D]">Practical project submission</h3>
                <p className="text-[13.5px] text-[#475870] mt-1">
                  Apply this module to a real brief. Once submitted, a tutor reviews your work with constructive rubric feedback before you decide whether to publish it in your portfolio.
                </p>
              </div>

              {projSaved ? (
                <div className="rounded-xl border border-[#B9DFCA] bg-[#E7F4ED] p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[#115E38] font-bold">
                    <CheckCircle2 className="h-5 w-5" />
                    Sent to a tutor for review!
                  </div>
                  <p className="text-[13px] text-[#172B4D]">
                    {role === 'tutor' || role === 'admin'
                      ? 'Open the Tutor Studio to review submitted work with the rubric, or view every project inside your Portfolio.'
                      : 'A tutor reviews your work against the published rubric. You can follow the review status in your Portfolio at any time.'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {role !== 'tutor' && role !== 'admin' && (
                      <button
                        type="button"
                        onClick={onOpenAccount}
                        className="rounded-xl border border-[#B9DFCA] bg-white px-4 py-2 text-[13px] font-semibold text-[#115E38] hover:bg-[#F3FAF6]"
                      >
                        Become a tutor
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onOpenPortfolio}
                      className="rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-semibold text-white"
                    >
                      Open Portfolio &amp; Evidence
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjSaved(false)}
                      className="rounded-xl border border-[#DFE5EE] bg-white px-4 py-2 text-[13px] font-semibold text-[#172B4D]"
                    >
                      Submit another draft
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProjectSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">
                      Project title
                    </label>
                    <input
                      type="text"
                      required
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">
                      Brief rationale &amp; what you learned *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={projSummary}
                      onChange={(e) => setProjSummary(e.target.value)}
                      placeholder="Explain your layout, colour choices, contrast checks, and one thing you changed after testing…"
                      className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px] focus:border-[#087F8C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">
                      Link to draft or prototype (Penpot, Figma, GitHub, Drive)
                    </label>
                    <input
                      type="url"
                      value={projUrl}
                      onChange={(e) => setProjUrl(e.target.value)}
                      placeholder="https://…"
                      className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">
                      Photo of the work
                    </label>
                    <label className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-3.5 py-3 text-[12.5px] font-semibold text-[#173B70] cursor-pointer">
                      <ImagePlus className="h-4 w-4 text-[#087F8C]" />
                      {projImage ? 'Replace the photo' : 'Add a photo (it appears in your portfolio)'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            setProjImage(await fileToDataUri(file));
                          } catch {
                            /* unreadable image — keep the lesson image */
                          }
                        }}
                      />
                    </label>
                    {projImage && (
                      <img
                        src={projImage}
                        alt="Your work"
                        className="mt-2 h-32 w-full rounded-xl object-cover border border-[#DFE5EE]"
                      />
                    )}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#06636D]"
                    >
                      <FolderKanban className="h-4 w-4" />
                      Ask a tutor for feedback
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>

        {/* Right rail: Transcript & Language accessibility */}
        <aside className="xl:col-span-4 space-y-5">
          <section className="card-surface rounded-2xl p-5 space-y-4 sticky top-22">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-bold text-[#172B4D]">
                  {lesson.video ? 'In your language' : 'Transcript & captions'}
                </h3>
                <p className="text-[11.5px] text-[#5F7087]">
                  {lesson.video ? 'The main points in a few lines' : 'Click any cue to jump there'}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-lg border border-[#DFE5EE] bg-[#F5F7FA] px-2 py-1">
                <Globe className="h-3.5 w-3.5 text-[#087F8C]" />
                <select
                  aria-label="Select transcript language"
                  value={state.preferredLanguage}
                  onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                  className="bg-transparent text-[12px] font-semibold text-[#173B70] focus:outline-none cursor-pointer"
                >
                  {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGE_LABELS[code]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {lesson.transcript.length === 0 && (
              <ul className="space-y-2 text-[12.5px] leading-relaxed text-[#475870]">
                <li className="rounded-lg border border-[#EDF1F6] bg-[#FAFBFD] px-3 py-2">
                  1. Watch the video above end to end — it plays the tutor&apos;s own upload.
                </li>
                <li className="rounded-lg border border-[#EDF1F6] bg-[#FAFBFD] px-3 py-2">
                  2. Read the notes in the Lesson &amp; Notes tab and note one thing you will change this week.
                </li>
                <li className="rounded-lg border border-[#EDF1F6] bg-[#FAFBFD] px-3 py-2">
                  3. Press <span className="font-semibold text-[#172B4D]">Mark complete</span>. Community lessons carry no
                  quiz — the tutor&apos;s video and notes are the whole lesson.
                </li>
              </ul>
            )}

            <ul className={`space-y-2 max-h-[340px] overflow-y-auto pr-1 ${lesson.transcript.length === 0 ? 'hidden' : ''}`}>
              {lesson.transcript.map((cue) => {
                const isActive = !lesson.video && activeCue?.id === cue.id;
                return (
                  <li key={cue.id}>
                    <button
                      type="button"
                      disabled={!!lesson.video}
                      onClick={() => setProgressSec(cue.seconds)}
                      className={`w-full text-left rounded-xl border p-3 transition-colors ${
                        isActive
                          ? 'border-[#087F8C] bg-[#E6F4F5]/75'
                          : 'border-[#EDF1F6] bg-[#FAFBFD] hover:border-[#DFE5EE]'
                      }`}
                    >
                      {!lesson.video && (
                        <span className="font-mono text-[11px] font-semibold text-[#087F8C] tnum">
                          {cue.time}
                        </span>
                      )}
                      <p className="mt-1 text-[13px] leading-relaxed text-[#172B4D]">
                        {cue.text[state.preferredLanguage]}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="text-[11px] text-[#5F7087] leading-relaxed border-t border-[#EDF1F6] pt-3">
              These are SkillBridge’s own short notes, not a transcript of the video. For video captions, use the CC button on the player.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};
