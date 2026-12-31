import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  Users,
  BookOpen,
} from 'lucide-react';
import { AppState, AssessmentRules, TutorLessonRow } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { ChannelCheck } from '../ChannelCheck';

interface AdminViewProps {
  state: AppState;
  /** Free lessons on the shared shelf — pending rows are waiting for this decision. */
  shelfLessons?: TutorLessonRow[];
  /** Approved shelf lessons, used to spot a tutor posting outside their pathways. */
  approvedShelfLessons?: TutorLessonRow[];
  onReviewShelfLesson?: (
    id: string,
    decision: 'approved' | 'needs_revision',
    note: string
  ) => void | Promise<void>;
  onReviewSubmission: (
    subId: string,
    status: 'approved' | 'needs_revision',
    note: string
  ) => void;
  onResolveReport: (
    reportId: string,
    status: 'resolved' | 'dismissed',
    note: string
  ) => void;
  onUpdateRules: (patch: Partial<AssessmentRules>) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  state,
  shelfLessons = [],
  approvedShelfLessons = [],
  onReviewShelfLesson,
  onReviewSubmission,
  onResolveReport,
  onUpdateRules,
}) => {
  const [notes, setNotes] = useState<Record<string, string>>({});

  const pendingSubs = state.tutorSubmissions.filter((s) => s.status === 'pending');
  const pendingShelf = shelfLessons.filter((s) => s.status === 'pending');
  const [shelfNotes, setShelfNotes] = useState<Record<string, string>>({});
  const openReports = state.reports.filter((r) => r.status === 'open');

  return (
    <div className="space-y-7 animate-view">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            Admin, moderation &amp; rules
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            Manage content approvals, community safety reports, transparent assessment pass rules, and role permissions across SkillBridge.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <StatusBadge tone="teal" icon="clock" label={`${pendingSubs.length} pending lessons`} />
          <StatusBadge
            tone={openReports.length > 0 ? 'error' : 'success'}
            icon={openReports.length > 0 ? 'alert' : 'check'}
            label={`${openReports.length} open reports`}
          />
        </div>
      </section>

      {/* Assessment Pass Rules & Workflow Settings */}
      <section className="card-surface rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="h-5 w-5 text-[#173B70]" />
          <div>
            <h3 className="text-[16.5px] font-bold text-[#172B4D]">
              Assessment pass rules &amp; quality gates
            </h3>
            <p className="text-[12.5px] text-[#5F7087]">
              Changes apply immediately in the Lesson Player quiz engine and Tutor submission form.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-[#DFE5EE] bg-[#FAFBFD] p-4 space-y-2">
            <div className="flex items-center justify-between text-[13px] font-semibold text-[#172B4D]">
              <span>Pass threshold</span>
              <span className="tnum font-bold text-[#087F8C]">{state.rules.passMarkPercent}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={state.rules.passMarkPercent}
              onChange={(e) => onUpdateRules({ passMarkPercent: Number(e.target.value) })}
              className="w-full accent-[#173B70]"
              aria-label="Pass mark percentage"
            />
            <p className="text-[11.5px] text-[#5F7087]">Minimum score required to pass a quiz or final exam.</p>
          </div>

          <div className="rounded-xl border border-[#DFE5EE] bg-[#FAFBFD] p-4 space-y-2">
            <label className="block text-[13px] font-semibold text-[#172B4D]">Retry limit</label>
            <select
              value={state.rules.maxRetries}
              onChange={(e) => onUpdateRules({ maxRetries: Number(e.target.value) })}
              className="w-full rounded-lg border border-[#DFE5EE] bg-white px-3 py-2 text-[13px] font-semibold text-[#173B70]"
            >
              <option value={2}>2 retries per attempt</option>
              <option value={3}>3 retries per attempt</option>
              <option value={5}>5 retries (supportive)</option>
              <option value={99}>Unlimited retries</option>
            </select>
            <p className="text-[11.5px] text-[#5F7087]">Learners always see explanations before retrying.</p>
          </div>

          <div className="rounded-xl border border-[#DFE5EE] bg-[#FAFBFD] p-4 space-y-2.5">
            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#172B4D] cursor-pointer">
              <input
                type="checkbox"
                checked={state.rules.allowUntimedExams}
                onChange={(e) => onUpdateRules({ allowUntimedExams: e.target.checked })}
                className="h-4 w-4 accent-[#087F8C]"
              />
              Allow untimed exams
            </label>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#172B4D] cursor-pointer">
              <input
                type="checkbox"
                checked={state.rules.requireCaptionsOnSubmission}
                onChange={(e) => onUpdateRules({ requireCaptionsOnSubmission: e.target.checked })}
                className="h-4 w-4 accent-[#087F8C]"
              />
              Require captions on lessons
            </label>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-[#172B4D] cursor-pointer">
              <input
                type="checkbox"
                checked={state.rules.requireMentorBeforePortfolio}
                onChange={(e) => onUpdateRules({ requireMentorBeforePortfolio: e.target.checked })}
                className="h-4 w-4 accent-[#087F8C]"
              />
              Tutor check before portfolio
            </label>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Free lessons waiting on the shared shelf — every learner sees these once approved */}
        <section className="xl:col-span-12 card-surface rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EDF1F6] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-[#087F8C]" />
              <h3 className="text-[15.5px] font-bold text-[#172B4D]">
                Free lessons waiting to publish ({pendingShelf.length})
              </h3>
            </div>
            <span className="text-[11.5px] font-semibold text-[#5F7087]">
              Approving puts the lesson in front of every learner and lists the tutor on Tutor sessions
            </span>
          </div>
          <div className="divide-y divide-[#EDF1F6]">
            {pendingShelf.length === 0 ? (
              <p className="p-5 text-[12.5px] leading-relaxed text-[#475870]">
                Nothing waiting. A tutor's lesson lands here the moment they submit it, and no learner can watch it
                until you approve it.
              </p>
            ) : (
              pendingShelf.map((row) => {
                const alreadyOn = approvedShelfLessons
                  .filter((a) => a.author_id === row.author_id && a.status === 'approved')
                  .map((a) => a.pathway_title);
                const firstOnPathway = !alreadyOn.includes(row.pathway_title);
                return (
                <div key={row.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-[14.5px] font-bold text-[#172B4D]">{row.title}</h4>
                      <div className="text-[12px] text-[#5F7087]">
                        {row.tutor_name} · {row.pathway_title}
                        {row.module_title ? ` · ${row.module_title}` : ''} · {row.duration_minutes} min
                      </div>
                      {firstOnPathway ? (
                        <p className="mt-1 inline-flex rounded-full bg-[#FDF8EB] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-[#4A3A16]">
                          First lesson on this pathway — check the fit
                        </p>
                      ) : (
                        <p className="mt-1 inline-flex rounded-full bg-[#E7F4ED] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-[#115E38]">
                          Already approved on {row.pathway_title}
                        </p>
                      )}
                    </div>
                    <StatusBadge tone="teal" icon="clock" label="Waiting for review" />
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#475870]">{row.summary}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
                    <StatusBadge
                      tone={row.has_captions ? 'success' : 'error'}
                      icon={row.has_captions ? 'check' : 'alert'}
                      label={row.has_captions ? 'Captions ready' : 'Missing captions'}
                    />
                    {row.source_url ? (
                      <a
                        href={row.source_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[#06636D] underline underline-offset-2"
                      >
                        Open the source
                      </a>
                    ) : (
                      <StatusBadge tone="amber" icon="alert" label="No source link" />
                    )}
                  </div>
                  {row.source_url && (
                    <ChannelCheck sourceUrl={row.source_url} claimed={row.tutor_name} />
                  )}
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      value={shelfNotes[row.id] || ''}
                      onChange={(e) => setShelfNotes((p) => ({ ...p, [row.id]: e.target.value }))}
                      placeholder="Optional note for the tutor…"
                      aria-label={`Note for ${row.tutor_name}`}
                      className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[12.5px]"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void onReviewShelfLesson?.(
                            row.id,
                            'approved',
                            shelfNotes[row.id]?.trim() || 'Checked accuracy, captions and attribution — published.'
                          )
                        }
                        className="rounded-lg bg-[#0E7C4A] px-3 py-2 text-[12px] font-bold text-white hover:bg-[#0B6A3F]"
                      >
                        Approve &amp; publish free
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void onReviewShelfLesson?.(
                            row.id,
                            'needs_revision',
                            shelfNotes[row.id]?.trim() || 'Please add a caption example and tighten the summary.'
                          )
                        }
                        className="rounded-lg border border-[#DFE5EE] bg-white px-3 py-2 text-[12px] font-bold text-[#475870] hover:bg-[#F5F7FA]"
                      >
                        Ask for revision
                      </button>
                    </div>
                  </div>
                </div>
                );
              })
            )}
          </div>
        </section>

        {/* Tutor Lesson Approval Queue */}
        <section className="xl:col-span-6 card-surface rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EDF1F6] flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-[#087F8C]" />
            <h3 className="text-[15.5px] font-bold text-[#172B4D]">
              Submitted from this device ({pendingSubs.length})
            </h3>
          </div>

          <div className="divide-y divide-[#EDF1F6]">
            {state.tutorSubmissions.length === 0 && (
              <p className="p-5 text-[12.5px] leading-relaxed text-[#475870]">
                Nothing saved on this device. Lessons a tutor submits on *their* device arrive in the shared queue
                above — this list only holds drafts made from the account you are using now.
              </p>
            )}
            {state.tutorSubmissions.map((sub) => (
              <div key={sub.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-[14.5px] font-bold text-[#172B4D]">{sub.title}</h4>
                    <div className="text-[12px] text-[#5F7087]">
                      {sub.creatorName} · {sub.platform} · {sub.pathwayTitle}
                    </div>
                  </div>
                  {sub.status === 'approved' && <StatusBadge tone="success" icon="check" label="Approved" />}
                  {sub.status === 'pending' && <StatusBadge tone="teal" icon="clock" label="Pending" />}
                  {sub.status === 'needs_revision' && <StatusBadge tone="amber" icon="edit" label="Revisions sent" />}
                </div>
                <p className="text-[13px] text-[#475870]">{sub.summary}</p>
                <div className="flex flex-wrap gap-2 text-[11.5px] font-semibold">
                  <StatusBadge
                    tone={sub.hasCaptions ? 'success' : 'error'}
                    icon={sub.hasCaptions ? 'check' : 'alert'}
                    label={sub.hasCaptions ? 'Captions ready' : 'Missing captions'}
                  />
                  <StatusBadge
                    tone={sub.rightsConfirmed ? 'success' : 'error'}
                    icon={sub.rightsConfirmed ? 'shield' : 'alert'}
                    label={sub.rightsConfirmed ? 'Rights confirmed' : 'Rights unverified'}
                  />
                </div>

                {sub.status === 'pending' && (
                  <div className="space-y-2.5 pt-2">
                    <input
                      type="text"
                      value={notes[sub.id] || ''}
                      onChange={(e) => setNotes((p) => ({ ...p, [sub.id]: e.target.value }))}
                      placeholder="Optional note for tutor (e.g. add one caption example)…"
                      className="w-full rounded-lg border border-[#DFE5EE] px-3 py-2 text-[12.5px]"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onReviewSubmission(
                            sub.id,
                            'approved',
                            notes[sub.id]?.trim() || 'Checked accuracy, captions, and attribution — ready to publish.'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#16794A] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#115E38]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onReviewSubmission(
                            sub.id,
                            'needs_revision',
                            notes[sub.id]?.trim() || 'Please clarify creator attribution and add one quick check question.'
                          )
                        }
                        className="rounded-lg border border-[#F0D38C] bg-[#FEF6E1] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#734A00] hover:bg-[#FCECC0]"
                      >
                        Request revision
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Moderation Reports Queue */}
        <section className="xl:col-span-6 card-surface rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EDF1F6] flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-[#B42318]" />
            <h3 className="text-[15.5px] font-bold text-[#172B4D]">
              Moderation &amp; reports ({openReports.length} open)
            </h3>
          </div>

          <div className="divide-y divide-[#EDF1F6]">
            {state.reports.length === 0 && (
              <p className="p-5 text-[12.5px] leading-relaxed text-[#475870]">
                No open cases. Reports from study rooms, peer reviews and lesson submissions appear here with the
                reporter’s identity hidden from the person reported.
              </p>
            )}
            {state.reports.map((rep) => (
              <div key={rep.id} className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#5F7087]">
                      {rep.itemType} · {rep.createdAt}
                    </div>
                    <h4 className="text-[14.5px] font-bold text-[#172B4D]">{rep.itemTitle}</h4>
                  </div>
                  {rep.status === 'open' && <StatusBadge tone="error" icon="alert" label="Open" />}
                  {rep.status === 'resolved' && <StatusBadge tone="success" icon="check" label="Action taken" />}
                  {rep.status === 'dismissed' && <StatusBadge tone="neutral" icon="none" label="Dismissed" />}
                </div>
                <p className="text-[12.5px] text-[#475870]">
                  <strong>Reason:</strong> {rep.reason} (reported by {rep.reportedBy})
                </p>
                <blockquote className="rounded-lg bg-[#FAFBFD] border-l-2 border-[#DFE5EE] px-3 py-2 text-[12.5px] text-[#5F7087] italic">
                  {rep.excerpt}
                </blockquote>
                {rep.resolutionNote && (
                  <p className="text-[12px] font-semibold text-[#115E38] flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5" /> {rep.resolutionNote}
                  </p>
                )}

                {rep.status === 'open' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onResolveReport(rep.id, 'resolved', 'Content removed and author notified kindly with guidelines.')
                      }
                      className="rounded-lg bg-[#173B70] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#112C56]"
                    >
                      Remove &amp; resolve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onResolveReport(rep.id, 'dismissed', 'Reviewed by moderator — no guideline violation found.')
                      }
                      className="rounded-lg border border-[#DFE5EE] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA]"
                    >
                      Dismiss report
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Roles & permissions matrix */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EDF1F6] flex items-center gap-2">
          <Users className="h-4.5 w-4.5 text-[#173B70]" />
          <div>
            <h3 className="text-[15.5px] font-bold text-[#172B4D]">Roles &amp; permissions matrix</h3>
            <p className="text-[12px] text-[#5F7087]">Clear responsibilities before and after launch</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#FAFBFD] text-[#5F7087] text-[11.5px] uppercase tracking-[0.05em]">
              <tr>
                <th className="px-6 py-3 font-bold">Role</th>
                <th className="px-6 py-3 font-bold">Learn &amp; submit projects</th>
                <th className="px-6 py-3 font-bold">Submit original lessons</th>
                <th className="px-6 py-3 font-bold">Give tutor feedback</th>
                <th className="px-6 py-3 font-bold">Publish &amp; moderate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F6]">
              {[
                { role: 'Learner', a: 'Full access', b: '—', c: 'Peer notes only', d: 'Flag reports only' },
                { role: 'Tutor', a: 'Full access', b: 'Draft & submit', c: 'Rubric & feedback', d: 'Flag reports' },
                { role: 'Administrator', a: 'Full access', b: 'Review & publish', c: 'Oversight', d: 'Approve & moderate' },
              ].map((row) => (
                <tr key={row.role}>
                  <td className="px-6 py-3.5 font-bold text-[#173B70]">{row.role}</td>
                  <td className="px-6 py-3.5 text-[#475870]">{row.a}</td>
                  <td className="px-6 py-3.5 text-[#475870]">{row.b}</td>
                  <td className="px-6 py-3.5 text-[#475870]">{row.c}</td>
                  <td className="px-6 py-3.5 text-[#475870]">{row.d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
