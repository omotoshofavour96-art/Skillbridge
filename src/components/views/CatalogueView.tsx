import React, { useState } from 'react';
import {
  Search,
  Clock,
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
} from 'lucide-react';
import { AppState, Difficulty, Lesson } from '../../types';
import { StatusBadge } from '../StatusBadge';

interface CatalogueViewProps {
  state: AppState;
  onOpenPathway: (pathwayId: string) => void;
  onToggleEnroll: (pathwayId: string) => void;
  /** Approved tutor lessons that belong to a pathway this learner is on. */
  tutorLessons?: Lesson[];
  onOpenLesson?: (lessonId: string) => void;
}

export const CatalogueView: React.FC<CatalogueViewProps> = ({
  state,
  onOpenPathway,
  onToggleEnroll,
  tutorLessons = [],
  onOpenLesson,
}) => {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | Difficulty>('All');
  const [enrolledOnly, setEnrolledOnly] = useState(true);
  // A learner's own pathway is the default view. Other pathways stay behind one
  // deliberate tap, so nothing from another subject leaks into daily browsing.
  const [browseAll, setBrowseAll] = useState(false);
  const enrolledCount = state.pathways.filter((p) => p.enrolled).length;

  const filtered = state.pathways.filter((p) => {
    if (!browseAll && !p.enrolled) return false;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.platforms.some((pl) => pl.toLowerCase().includes(q));
    const matchesLevel = levelFilter === 'All' || p.difficulty === levelFilter;
    const matchesEnrolled = !enrolledOnly || p.enrolled;
    return matchesQ && matchesLevel && matchesEnrolled;
  });

  return (
    <div className="space-y-6 animate-view">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            {browseAll ? 'Every pathway on SkillBridge' : 'Your pathway'}
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            {browseAll
              ? 'Every pathway is completely free, organized from foundations to reviewed practical projects, and curated across trusted creators. Join one and it becomes your whole workspace.'
              : 'This is the pathway you joined — its lessons, practice, study rooms and tutors. Other subjects stay out of your workspace unless you deliberately switch.'}
          </p>
        </div>
        <StatusBadge tone="teal" icon="shield" label="100% Free · No paywalls" />
      </section>

      {/* Filters bar */}
      <section className="card-surface rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by skill, topic, or platform…"
            className="w-full rounded-xl border border-[#DFE5EE] bg-[#F5F7FA] pl-10 pr-4 py-2 text-[13.5px] text-[#172B4D] placeholder:text-[#5F7087] focus:bg-white focus:border-[#087F8C] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Beginner', 'Intermediate'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`rounded-xl border px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
                levelFilter === lvl
                  ? 'bg-[#173B70] border-[#173B70] text-white'
                  : 'bg-white border-[#DFE5EE] text-[#475870] hover:bg-[#F5F7FA]'
              }`}
            >
              {lvl === 'All' ? 'All levels' : lvl}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setBrowseAll((v) => {
                const next = !v;
                if (next) setEnrolledOnly(false);
                return next;
              });
            }}
            className="rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
          >
            {browseAll ? `Back to my pathway (${enrolledCount})` : 'Browse other pathways'}
          </button>
          {browseAll && (
            <button
              type="button"
              onClick={() => setEnrolledOnly((v) => !v)}
              aria-pressed={enrolledOnly}
              className={`rounded-xl border px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${
                enrolledOnly
                  ? 'bg-[#E6F4F5] border-[#087F8C] text-[#06636D]'
                  : 'bg-white border-[#DFE5EE] text-[#475870] hover:bg-[#F5F7FA]'
              }`}
            >
              Mine only
            </button>
          )}
        </div>
      </section>

      {/* Honest attribution callout */}
      <div className="flex items-start gap-2.5 rounded-xl bg-[#EBF1F8]/70 border border-[#C9D8EC] px-4 py-3 text-[12.5px] text-[#173B70]">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#087F8C]" />
        <p>
          SkillBridge curates permitted embeds and official links from multiple creators—not a single video site. Every lesson credits its author clearly; external views or creator earnings depend on each platform and its rules.
        </p>
      </div>

      {tutorLessons.length > 0 && (
        <section className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-[17px] font-bold text-[#172B4D]">Free lessons from tutors on your pathways</h3>
              <p className="mt-0.5 text-[12.5px] text-[#475870] max-w-2xl">
                Posted by tutors, checked by the SkillBridge team, free for everyone. Each one plays in-app and can be
                marked complete like any other lesson.
              </p>
            </div>
            <StatusBadge tone="success" icon="check" label={`${tutorLessons.length} published`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {tutorLessons.map((l) => (
              <article key={l.id} className="rounded-2xl border border-[#DFE5EE] bg-white overflow-hidden flex flex-col">
                {!state.lowBandwidthMode && (
                  <img src={l.thumbnail} alt="" className="h-36 w-full object-cover" loading="lazy" />
                )}
                <div className="p-4 flex flex-col gap-2 grow">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#087F8C]">
                    {state.pathways.find((pw) => pw.id === l.pathwayId)?.title ?? 'SkillBridge'}
                  </div>
                  <h4 className="text-[14.5px] font-bold text-[#172B4D] leading-snug">{l.title}</h4>
                  <p className="text-[12.5px] text-[#475870] leading-relaxed line-clamp-3">{l.summary}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="text-[11.5px] text-[#5F7087]">
                      {l.creator.name} · {l.durationMinutes} min
                    </span>
                    {onOpenLesson && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(l.id)}
                        className="rounded-lg bg-[#173B70] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#112C56]"
                      >
                        Open lesson
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Catalogue Grid */}
      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center space-y-2">
          <Compass className="h-8 w-8 mx-auto text-[#5F7087]" />
          <h3 className="text-[16px] font-bold text-[#172B4D]">No pathways match your filters</h3>
          <p className="text-[13.5px] text-[#475870]">Try clearing the search or viewing all difficulty levels.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLevelFilter('All');
              setEnrolledOnly(false);
            }}
            className="mt-2 rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-semibold text-white"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((p) => {
            const lessonIds = p.modules.flatMap((m) => m.lessonIds);
            const done = lessonIds.filter((id) => state.completedLessonIds.includes(id)).length;
            const pct = Math.round((done / Math.max(1, lessonIds.length)) * 100);

            return (
              <article key={p.id} className="card-interactive rounded-2xl overflow-hidden flex flex-col">
                {!state.lowBandwidthMode && (
                  <div className="relative h-48 bg-[#EBF1F8]">
                    <img
                      src={p.coverImage}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#172B4D]/65 via-transparent to-transparent" />
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <StatusBadge
                        tone={p.difficulty === 'Beginner' ? 'teal' : 'navy'}
                        icon="none"
                        label={p.difficulty}
                      />
                      {p.enrolled && (
                        <StatusBadge tone="success" icon="check" label="Enrolled" />
                      )}
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-[12px] font-semibold">
                      <span>{p.category}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {p.estimatedWeeks} wks · {p.totalHours}h
                      </span>
                    </div>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    {state.lowBandwidthMode && (
                      <div className="flex flex-wrap gap-2">
                        <StatusBadge tone="teal" icon="none" label={p.difficulty} />
                        {p.enrolled && <StatusBadge tone="success" icon="check" label="Enrolled" />}
                      </div>
                    )}
                    <div>
                      <h3 className="text-[19px] font-bold tracking-[-0.015em] text-[#172B4D]">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475870]">{p.summary}</p>
                    </div>

                    {/* Key outcomes */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5F7087]">
                        What you will practice
                      </div>
                      <ul className="space-y-1">
                        {p.outcomes.slice(0, 2).map((o) => (
                          <li key={o} className="flex items-start gap-2 text-[12.5px] text-[#475870]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#16794A] shrink-0 mt-0.5" />
                            <span>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Curated source platforms */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {p.platforms.map((pl) => (
                        <span
                          key={pl}
                          className="rounded-md bg-[#F5F7FA] border border-[#DFE5EE] px-2 py-0.5 text-[11px] font-semibold text-[#475870]"
                        >
                          {pl}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EDF1F6] space-y-3">
                    {p.enrolled && (
                      <div>
                        <div className="flex items-center justify-between text-[12px] font-semibold mb-1">
                          <span className="text-[#475870]">Progress</span>
                          <span className="tnum text-[#087F8C]">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#EDF1F6] overflow-hidden">
                          <div className="h-full rounded-full bg-[#087F8C]" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenPathway(p.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#112C56]"
                      >
                        {p.enrolled ? 'Open pathway' : 'Preview roadmap'}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleEnroll(p.id)}
                        className={`rounded-xl border px-3.5 py-2.5 text-[13px] font-semibold transition-colors ${
                          p.enrolled
                            ? 'border-[#DFE5EE] bg-white text-[#475870] hover:bg-[#F5F7FA]'
                            : 'border-[#087F8C] bg-[#E6F4F5] text-[#06636D] hover:bg-[#D5ECEE]'
                        }`}
                      >
                        {p.enrolled ? 'Saved' : 'Join free'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
