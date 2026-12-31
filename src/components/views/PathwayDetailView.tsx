import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
  ClipboardCheck,
  Briefcase,
  BookOpen,
  ExternalLink,
  Compass,
} from 'lucide-react';
import { AppState, Lesson, Module, Pathway } from '../../types';
import { StatusBadge } from '../StatusBadge';

interface PathwayDetailViewProps {
  pathway: Pathway;
  state: AppState;
  lessons: Lesson[];
  onBack: () => void;
  onStartLesson: (lessonId: string) => void;
  onOpenPortfolio: () => void;
  onToggleEnroll: (pathwayId: string) => void;
}

export const PathwayDetailView: React.FC<PathwayDetailViewProps> = ({
  pathway,
  state,
  lessons,
  onBack,
  onStartLesson,
  onOpenPortfolio,
  onToggleEnroll,
}) => {
  const pathwayLessons = lessons.filter((l) => l.pathwayId === pathway.id);
  const completedCount = pathwayLessons.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;
  const pct = Math.round((completedCount / Math.max(1, pathwayLessons.length)) * 100);

  const nodeMap = new Map(pathway.skillTree.map((n) => [n.id, n]));

  /* Placement: an experienced learner picks where they start. Nothing is gated —
     this is purely navigation, and nothing is marked done unless they do it. */
  const [jumpTo, setJumpTo] = useState('');
  const lessonById = new Map(lessons.map((l) => [l.id, l]));
  const shortModuleTitle = (title: string) => title.replace(/^Module\s+\d+\s*[·:-]\s*/i, '');
  const moduleEntries = pathway.modules
    .map((mod, index) => ({ mod, index }))
    .filter(({ mod }) => mod.lessonIds.some((id) => lessonById.has(id)));

  const targetFrom = (entry: { mod: Module; index: number } | undefined) => {
    if (!entry) return null;
    const id = entry.mod.lessonIds.find((lid) => lessonById.has(lid));
    if (!id) return null;
    const lesson = lessonById.get(id)!;
    return { lesson, id, label: `Module ${entry.index + 1}`, title: shortModuleTitle(entry.mod.title) };
  };

  const moduleCount = moduleEntries.length;
  const firstLessonId =
    moduleEntries[0]?.mod.lessonIds.find((id) => lessonById.has(id)) ?? pathwayLessons[0]?.id ?? '';
  const basicsTarget =
    moduleCount >= 2
      ? targetFrom(moduleEntries[Math.min(moduleCount - 1, Math.max(1, Math.floor((moduleCount - 1) / 2)))])
      : null;
  const proIndex = Math.min(moduleCount - 1, Math.max((moduleCount >= 2 ? 1 : 0) + 1, moduleCount - 2));
  const proTargetRaw = moduleCount >= 3 ? targetFrom(moduleEntries[proIndex]) : null;
  const proTarget =
    proTargetRaw && basicsTarget && proTargetRaw.id !== basicsTarget.id ? proTargetRaw : null;

  const jumpLesson = jumpTo ? lessonById.get(jumpTo) : undefined;
  const jumpModule = jumpLesson
    ? moduleEntries.find(({ mod }) => mod.lessonIds.includes(jumpLesson.id))
    : undefined;

  return (
    <div className="space-y-6 animate-view">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475870] hover:text-[#173B70]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all pathways
      </button>

      {/* Pathway Hero Banner */}
      <section className="card-surface rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className={`${state.lowBandwidthMode ? 'lg:col-span-12' : 'lg:col-span-8'} p-6 sm:p-8 flex flex-col justify-between gap-5`}>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="navy" icon="none" label={pathway.category} />
              <StatusBadge tone="teal" icon="clock" label={`${pathway.estimatedWeeks} wks · ${pathway.totalHours}h study`} />
              {pathway.enrolled && <StatusBadge tone="success" icon="check" label="Enrolled free" />}
            </div>

            <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] text-[#172B4D] leading-tight">
              {pathway.title}
            </h2>
            <p className="text-[14.5px] leading-relaxed text-[#475870] max-w-2xl">
              {pathway.summary}
            </p>
          </div>

          <div className="space-y-4">
            <div className="max-w-md">
              <div className="flex items-center justify-between text-[12.5px] font-semibold mb-1.5">
                <span className="text-[#172B4D]">Your progress ({completedCount}/{pathwayLessons.length} core units)</span>
                <span className="tnum text-[#087F8C]">{pct}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#EDF1F6] overflow-hidden">
                <div className="h-full rounded-full bg-[#087F8C] transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onStartLesson(pathway.lastLessonId || pathwayLessons[0]?.id || 'gd-101')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
              >
                <PlayCircle className="h-4 w-4" />
                {completedCount > 0 ? 'Continue pathway' : 'Start first lesson'}
              </button>
              <button
                type="button"
                onClick={() => onToggleEnroll(pathway.id)}
                className="rounded-xl border border-[#DFE5EE] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
              >
                {pathway.enrolled ? 'Enrolled · Free forever' : 'Save to My Pathways'}
              </button>
            </div>
          </div>
        </div>

        {!state.lowBandwidthMode && (
          <div className="lg:col-span-4 relative min-h-[220px] bg-[#EBF1F8]">
            <img src={pathway.coverImage} alt={pathway.title} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}
      </section>

      {/* Pick where to start — placement, not a gate */}
      {moduleCount >= 2 && (
        <section className="card-surface rounded-2xl p-6" id="placement">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-xl">
              <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#172B4D]">
                <Compass className="h-4 w-4 shrink-0 text-[#087F8C]" aria-hidden="true" />
                Already know some of this? Choose where you start.
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[#475870]">
                You do not have to begin at lesson 1. If you already work in this field, jump straight to the part
                you need. Everything before it stays open if you want to come back, and nothing counts as finished
                unless you mark it complete yourself.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  data-placement="beginner"
                  onClick={() => firstLessonId && onStartLesson(firstLessonId)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
                >
                  New to this — start at lesson 1
                </button>
                {basicsTarget ? (
                  <button
                    type="button"
                    data-placement="basics"
                    onClick={() => onStartLesson(basicsTarget.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#B6DFE3] bg-[#E6F4F5] px-3.5 py-2 text-[12.5px] font-semibold text-[#06636D] hover:bg-[#D7EDEF]"
                  >
                    I know the basics → {basicsTarget.label}
                  </button>
                ) : null}
                {proTarget ? (
                  <button
                    type="button"
                    data-placement="pro"
                    onClick={() => onStartLesson(proTarget.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9D8EC] bg-[#EBF1F8] px-3.5 py-2 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#DFE9F5]"
                  >
                    I already work in this → {proTarget.label}
                  </button>
                ) : null}
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-[#5F7087]">
                {basicsTarget ? `${basicsTarget.label}: ${basicsTarget.title}. ` : ''}
                {proTarget ? `${proTarget.label}: ${proTarget.title}. ` : ''}
                {pathwayLessons.length} lessons · {pathway.modules.length} modules · nothing locked.
              </p>
            </div>

            <div className="w-full shrink-0 rounded-xl border border-[#EDF1F6] bg-[#FAFBFD] p-4 lg:w-[340px]">
              <label
                htmlFor="placement-select"
                className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]"
              >
                Or pick the exact lesson
              </label>
              <select
                id="placement-select"
                value={jumpTo}
                onChange={(e) => setJumpTo(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13px] text-[#172B4D] outline-none focus:border-[#173B70]"
              >
                <option value="">Choose a module or lesson…</option>
                {pathway.modules.map((mod, i) => (
                  <optgroup key={mod.id} label={`Module ${i + 1} · ${shortModuleTitle(mod.title)}`}>
                    {mod.lessonIds.map((id, j) => {
                      const l = lessonById.get(id);
                      if (!l) return null;
                      const done = state.completedLessonIds.includes(id);
                      return (
                        <option key={id} value={id}>
                          {`${j + 1}. ${l.isExam ? 'Final assessment' : l.title}${done ? ' ✓' : ''}`}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>

              {jumpLesson ? (
                <p className="mt-2 text-[12px] leading-relaxed text-[#33445C]">
                  You will open{' '}
                  <strong className="font-bold text-[#172B4D]">
                    {jumpLesson.isExam ? 'the final assessment' : jumpLesson.title}
                  </strong>
                  {jumpModule ? ` — Module ${jumpModule.index + 1} · ${shortModuleTitle(jumpModule.mod.title)}` : ''} ·{' '}
                  {jumpLesson.durationMinutes} min · {jumpLesson.format}
                </p>
              ) : (
                <p className="mt-2 text-[12px] leading-relaxed text-[#5F7087]">
                  Every lesson in this pathway is open. Pick one, or use a shortcut on the left.
                </p>
              )}

              <button
                type="button"
                data-placement="custom"
                disabled={!jumpLesson}
                onClick={() => jumpLesson && onStartLesson(jumpLesson.id)}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13px] font-bold text-white hover:bg-[#112C56] disabled:opacity-50"
              >
                <PlayCircle className="h-4 w-4" />
                Start at this lesson
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Prerequisites & Outcomes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="card-surface rounded-2xl p-6 space-y-3">
          <h3 className="text-[15.5px] font-bold text-[#172B4D]">Prerequisites</h3>
          <ul className="space-y-2">
            {pathway.prerequisites.map((req) => (
              <li key={req} className="flex items-start gap-2.5 text-[13.5px] text-[#475870]">
                <CheckCircle2 className="h-4 w-4 text-[#087F8C] shrink-0 mt-0.5" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-surface rounded-2xl p-6 space-y-3">
          <h3 className="text-[15.5px] font-bold text-[#172B4D]">Learning outcomes</h3>
          <ul className="space-y-2">
            {pathway.outcomes.map((out) => (
              <li key={out} className="flex items-start gap-2.5 text-[13.5px] text-[#475870]">
                <CheckCircle2 className="h-4 w-4 text-[#16794A] shrink-0 mt-0.5" />
                <span>{out}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Visual Skill Tree */}
      <section className="card-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-[17px] font-bold text-[#172B4D]">Visual skill tree</h3>
            <p className="text-[13px] text-[#5F7087]">
              Select any unlocked node to jump directly into its curated lesson or assessment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-semibold text-[#475870]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#16794A]" /> Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#087F8C]" /> In progress
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#173B70]" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" /> Upcoming
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EDF1F6] bg-[#FAFBFD] p-2">
          <svg
            viewBox="0 0 840 245"
            className="min-w-[700px] w-full h-auto"
            role="img"
            aria-label={`Interactive skill tree for ${pathway.title}`}
          >
            {/* Connectors */}
            {pathway.skillTree.map((node) =>
              node.prerequisiteIds.map((preId) => {
                const pre = nodeMap.get(preId);
                if (!pre) return null;
                const isDone =
                  pre.lessonId && state.completedLessonIds.includes(pre.lessonId);
                return (
                  <path
                    key={`${preId}-${node.id}`}
                    d={`M ${pre.x + 62} ${pre.y} C ${(pre.x + node.x) / 2} ${pre.y}, ${(pre.x + node.x) / 2} ${node.y}, ${node.x - 62} ${node.y}`}
                    fill="none"
                    stroke={isDone ? '#087F8C' : '#CBD5E1'}
                    strokeWidth={isDone ? 2.5 : 2}
                    strokeDasharray={node.status === 'locked' ? '5 4' : undefined}
                  />
                );
              })
            )}

            {/* Nodes */}
            {pathway.skillTree.map((node) => {
              const liveCompleted =
                node.lessonId && state.completedLessonIds.includes(node.lessonId);
              const status = liveCompleted ? 'completed' : node.status;

              const fill =
                status === 'completed'
                  ? '#E7F4ED'
                  : status === 'in_progress'
                  ? '#E6F4F5'
                  : status === 'available'
                  ? '#FFFFFF'
                  : '#F1F4F8';
              const stroke =
                status === 'completed'
                  ? '#16794A'
                  : status === 'in_progress'
                  ? '#087F8C'
                  : status === 'available'
                  ? '#173B70'
                  : '#CBD5E1';
              const textColor = status === 'locked' ? '#64748B' : '#172B4D';
              const clickable = Boolean(node.lessonId) && status !== 'locked';

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => {
                    if (clickable && node.lessonId) onStartLesson(node.lessonId);
                  }}
                  className={clickable ? 'cursor-pointer' : ''}
                  role={clickable ? 'button' : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (clickable && node.lessonId && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onStartLesson(node.lessonId);
                    }
                  }}
                >
                  <rect
                    x="-62"
                    y="-29"
                    width="124"
                    height="58"
                    rx="12"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={status === 'in_progress' ? 2.2 : 1.6}
                  />
                  <text
                    y="-8"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill={stroke}
                    style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}
                  >
                    {node.stage}
                  </text>
                  <text
                    y="10"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={textColor}
                  >
                    {node.label}
                  </text>
                  <text
                    y="23"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#5F7087"
                  >
                    {status === 'completed'
                      ? '✓ Done'
                      : status === 'in_progress'
                      ? '● In progress'
                      : status === 'available'
                      ? '→ Open lesson'
                      : 'Locked'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Modules & Curated Lessons */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[17px] font-bold text-[#172B4D]">Modules &amp; curated lessons</h3>
          <span className="text-[12.5px] font-medium text-[#5F7087]">
            {pathway.modules.length} module{pathway.modules.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="space-y-4">
          {pathway.modules.map((mod) => (
            <div key={mod.id} className="card-surface rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EDF1F6] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#087F8C]">
                    {mod.stageLabel} · ~{mod.estimatedHours} hrs
                  </div>
                  <h4 className="text-[16px] font-bold text-[#172B4D] mt-0.5">{mod.title}</h4>
                  <p className="text-[13px] text-[#5F7087]">{mod.description}</p>
                </div>
              </div>

              <ul className="divide-y divide-[#EDF1F6]">
                {mod.lessonIds.map((id) => {
                  const lesson = lessons.find((l) => l.id === id);
                  if (!lesson) return null;
                  const done = state.completedLessonIds.includes(id);
                  const attempt = state.quizAttempts[id];
                  return (
                    <li
                      key={id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5F7FA]/70 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            done
                              ? 'bg-[#E7F4ED] text-[#16794A]'
                              : lesson.isExam
                              ? 'bg-[#FEF6E1] text-[#734A00]'
                              : 'bg-[#EBF1F8] text-[#173B70]'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : lesson.isExam ? (
                            <ClipboardCheck className="h-5 w-5" />
                          ) : (
                            <BookOpen className="h-5 w-5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14.5px] font-bold text-[#172B4D]">{lesson.title}</span>
                            {done && <StatusBadge tone="success" icon="check" label="Completed" />}
                            {attempt && (
                              <StatusBadge
                                tone={attempt.passed ? 'teal' : 'error'}
                                icon={attempt.passed ? 'check' : 'alert'}
                                label={`Quiz ${Math.round((attempt.score / attempt.total) * 100)}%`}
                              />
                            )}
                          </div>
                          <p className="text-[12.5px] text-[#475870] mt-0.5">{lesson.summary}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11.5px] text-[#5F7087]">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" /> {lesson.durationMinutes} min
                            </span>
                            <span>{lesson.format}</span>
                            <span className="inline-flex items-center gap-1 font-medium text-[#173B70]">
                              <ExternalLink className="h-3 w-3" /> {lesson.creator.name}
                              {lesson.creator.name !== lesson.creator.platform && ` · ${lesson.creator.platform}`}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartLesson(id)}
                        className={`shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-semibold transition-colors ${
                          done
                            ? 'border border-[#DFE5EE] bg-white text-[#173B70] hover:bg-[#F5F7FA]'
                            : 'bg-[#173B70] text-white hover:bg-[#112C56]'
                        }`}
                      >
                        {done ? 'Revisit' : lesson.isExam ? 'Take exam' : 'Start lesson'}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Capstone connection */}
        {pathway.capstoneProjectId && (
          <div className="rounded-2xl border border-[#C9D8EC] bg-[#EBF1F8]/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#173B70] text-white shrink-0">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-[15px] font-bold text-[#172B4D]">
                  Capstone Brief: Solstice Roasters Brand Identity
                </h4>
                <p className="text-[13px] text-[#475870] mt-0.5">
                  Create a cohesive identity for a fictional business, gather mentor feedback, and approve the finished case study for your portfolio.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenPortfolio}
              className="shrink-0 rounded-xl bg-[#087F8C] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#06636D]"
            >
              Open project evidence
            </button>
          </div>
        )}

        {!pathway.capstoneProjectId && (
          <div className="rounded-xl border border-[#DFE5EE] bg-[#FAFBFD] p-4 flex items-center gap-2.5 text-[13px] text-[#5F7087]">
            <Lock className="h-4 w-4 shrink-0" />
            <span>Additional modules and the capstone project unlock progressively after completing Module 1.</span>
          </div>
        )}
      </section>
    </div>
  );
};
