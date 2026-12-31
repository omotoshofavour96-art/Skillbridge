import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  ClipboardCheck,
  BookOpen,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { AppState, TutorSubmission } from '../../types';
import { StatusBadge } from '../StatusBadge';

interface TutorViewProps {
  state: AppState;
  onSubmitLesson: (sub: Omit<TutorSubmission, 'id' | 'status' | 'submittedAt'>) => void;
  onSubmitMentorFeedback: (
    projectId: string,
    payload: {
      mentorName: string;
      feedback: string;
      recommendForPortfolio: boolean;
      scores: { hierarchy: number; contrast: number; craft: number };
    }
  ) => void;
  /** Open a published tutor lesson the way a learner would see it. */
  onOpenLesson?: (lessonId: string) => void;
  /** Pre-fill the creator field with the signed-in tutor's own name. */
  defaultCreatorName?: string;
  /**
   * Pathways this tutor has already had a lesson approved on. Their picker opens on
   * those, because a typo here would post a graphic design lesson to mobile students.
   */
  verifiedPathways?: string[];
}

export const TutorView: React.FC<TutorViewProps> = ({
  state,
  onSubmitLesson,
  onSubmitMentorFeedback,
  onOpenLesson,
  defaultCreatorName,
  verifiedPathways = [],
}) => {
  const [title, setTitle] = useState('');
  const [pathwayTitle, setPathwayTitle] = useState(
    verifiedPathways[0] || 'Graphic Design & Brand Identity'
  );
  /** Pathways this tutor has not been approved on yet — offered, but flagged. */
  const newPathways = state.pathways.map((p) => p.title).filter((t) => !verifiedPathways.includes(t));
  const teachingNewPathway = verifiedPathways.length > 0 && !verifiedPathways.includes(pathwayTitle);
  const [moduleTitle, setModuleTitle] = useState('Module 3 · Typography');
  const [creatorName, setCreatorName] = useState(defaultCreatorName || 'Your name');
  const [platform, setPlatform] = useState('Original SkillBridge Lesson');
  const [sourceUrl, setSourceUrl] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [format, setFormat] = useState<TutorSubmission['format']>('Video class');
  const [summary, setSummary] = useState('');
  const [hasCaptions, setHasCaptions] = useState(true);
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [sourceError, setSourceError] = useState<string | null>(null);
  // The tutor's own one-to-one offer: they set the price, not SkillBridge.
  const [priceNg, setPriceNg] = useState('');
  const [sessionMinutes, setSessionMinutes] = useState(60);
  const [offerIncludes, setOfferIncludes] = useState('');
  const [availability, setAvailability] = useState('');

  // Mentor feedback state
  const [activeProjectId, setActiveProjectId] = useState<string>(
    state.projects.find((p) => p.status === 'submitted')?.id || state.projects[0]?.id || ''
  );
  const [feedbackText, setFeedbackText] = useState('');
  const [recommendPortfolio, setRecommendPortfolio] = useState(true);
  const [scoreH, setScoreH] = useState(5);
  const [scoreC, setScoreC] = useState(4);
  const [scoreK, setScoreK] = useState(5);

  const selectedProject = state.projects.find((p) => p.id === activeProjectId);

  const handleLessonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !rightsConfirmed) return;
    if (state.rules.requireCaptionsOnSubmission && !hasCaptions) return;
    const trimmedUrl = sourceUrl.trim();
    if (trimmedUrl && !/^https?:\/\/[^\s]+\.[^\s]+/.test(trimmedUrl)) {
      setSourceError('Enter the full web address, starting with https://');
      return;
    }
    setSourceError(null);
    onSubmitLesson({
      title: title.trim(),
      pathwayTitle,
      moduleTitle,
      creatorName: creatorName.trim() || 'SkillBridge Tutor',
      platform: platform.trim() || 'Original Lesson',
      sourceUrl: trimmedUrl,
      durationMinutes: Number(durationMinutes) || 15,
      format,
      summary: summary.trim(),
      hasCaptions,
      rightsConfirmed,
      priceNg: Math.max(0, Math.round(Number(priceNg) || 0)),
      sessionMinutes: Number(sessionMinutes) || 60,
      offerIncludes: offerIncludes
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      availability: availability.trim(),
    });
    setTitle('');
    setSummary('');
    setSourceUrl('');
    setRightsConfirmed(false);
    setPriceNg('');
    setOfferIncludes('');
    setAvailability('');
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !feedbackText.trim()) return;
    onSubmitMentorFeedback(selectedProject.id, {
      mentorName: 'Chidi Nwosu',
      feedback: feedbackText.trim(),
      recommendForPortfolio: recommendPortfolio,
      scores: { hierarchy: scoreH, contrast: scoreC, craft: scoreK },
    });
    setFeedbackText('');
  };

  return (
    <div className="space-y-7 animate-view">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            Tutor studio
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            Submit original or properly attributed lessons for quality review, and give constructive feedback on learners’ practical projects.
          </p>
        </div>
        <StatusBadge tone="navy" icon="shield" label="Review workflow active" />
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Submit original lesson form */}
        <section className="xl:col-span-6 card-surface rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#087F8C]" />
            <div>
              <h3 className="text-[16.5px] font-bold text-[#172B4D]">Submit a lesson for review</h3>
              <p className="text-[12px] text-[#5F7087]">
                Every submission is checked for accuracy, rights, captions and suitability before it goes live to learners.
              </p>
            </div>
          </div>

          <form onSubmit={handleLessonSubmit} className="space-y-4">
            <div>
              <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Lesson title *</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Responsive Spacing on Small Phone Screens"
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13.5px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Pathway</label>
                <select
                  value={pathwayTitle}
                  onChange={(e) => setPathwayTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13px]"
                >
                  {verifiedPathways.length > 0 ? (
                    <>
                      <optgroup label="Your pathways — already approved">
                        {verifiedPathways.map((title) => (
                          <option key={title}>{title}</option>
                        ))}
                      </optgroup>
                      {newPathways.length > 0 ? (
                        <optgroup label="Teach a new pathway — goes through review">
                          {newPathways.map((title) => (
                            <option key={title}>{title}</option>
                          ))}
                        </optgroup>
                      ) : null}
                    </>
                  ) : (
                    state.pathways.map((p) => <option key={p.id}>{p.title}</option>)
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Module label</label>
                <input
                  type="text"
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13px]"
                />
              </div>
            </div>

            {verifiedPathways.length > 0 ? (
              <p className="text-[11.5px] leading-relaxed text-[#5F7087]">
                You are approved on{' '}
                <strong className="text-[#172B4D]">{verifiedPathways.join(', ')}</strong>. Post under more than one
                pathway if you teach more than one.
              </p>
            ) : null}

            {teachingNewPathway ? (
              <p className="rounded-xl border border-[#F3E0B5] bg-[#FDF8EB] px-3 py-2 text-[11.5px] leading-relaxed text-[#4A3A16]">
                <strong>New pathway for you.</strong> You have not had a lesson approved on{' '}
                <strong>{pathwayTitle}</strong> yet, so this one is read closely before it publishes. If it is
                approved, that pathway stays on your list for next time.
              </p>
            ) : (
              <p className="rounded-xl border border-[#C9D8EC] bg-[#F7FAFE] px-3 py-2 text-[11.5px] leading-relaxed text-[#33445C]">
                Only learners on <strong>{pathwayTitle}</strong> will see this lesson, and only they will find you on
                Tutor sessions for it.
                {verifiedPathways.length === 0
                  ? ' This first lesson is what puts you on a pathway, so pick the one your work actually belongs to.'
                  : ''}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Creator name</label>
                <input
                  type="text"
                  value={creatorName}
                  onChange={(e) => setCreatorName(e.target.value)}
                  className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as TutorSubmission['format'])}
                  className="w-full rounded-xl border border-[#DFE5EE] bg-white px-2.5 py-2 text-[13px]"
                >
                  <option>Video class</option>
                  <option>Guided reading</option>
                  <option>Studio walkthrough</option>
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Minutes</label>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2 text-[13px] tnum"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Platform / source</label>
                <input
                  type="text"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Permitted link</label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://…"
                  aria-invalid={Boolean(sourceError)}
                  className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2 text-[13px]"
                />
                {sourceError ? (
                  <p role="alert" className="mt-1 text-[11.5px] font-semibold text-[#9A1D13]">
                    {sourceError}
                  </p>
                ) : (
                  <p className="mt-1 text-[11.5px] text-[#5F7087]">
                    Required for curated third-party lessons. Leave blank only for an original SkillBridge lesson.
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">Lesson summary *</label>
              <textarea
                required
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe what learners will practice and how understanding is checked…"
                className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13px]"
              />
            </div>

            {/* The tutor's own offer — no fixed catalogue, no price set by us */}
            <div className="rounded-xl border border-[#CFE3F5] bg-[#F1F7FE] p-3.5 space-y-3">
              <div>
                <div className="text-[12.5px] font-bold text-[#173B70]">
                  Your one-to-one offer
                </div>
                <p className="text-[11.5px] text-[#475870]">
                  You set this — the price, the length, what a learner gets. Separate from the free
                  lesson above, which stays free forever.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="mb-1 block text-[11.5px] font-semibold text-[#172B4D]">
                    Price (₦) · 0 = free
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={priceNg}
                    onChange={(e) => setPriceNg(e.target.value)}
                    placeholder="e.g. 20000"
                    className="tnum w-full rounded-lg border border-[#D9DEE6] bg-white px-3 py-2 text-[13px]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11.5px] font-semibold text-[#172B4D]">
                    Session length
                  </span>
                  <select
                    value={sessionMinutes}
                    onChange={(e) => setSessionMinutes(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#D9DEE6] bg-white px-2.5 py-2 text-[13px]"
                  >
                    {[30, 45, 60, 90].map((m) => (
                      <option key={m} value={m}>
                        {m} minutes
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-[11.5px] font-semibold text-[#172B4D]">
                  What they get (one per line)
                </span>
                <textarea
                  rows={3}
                  value={offerIncludes}
                  onChange={(e) => setOfferIncludes(e.target.value)}
                  placeholder={'Portfolio review of two pieces\nWritten action plan in 24 hours'}
                  className="w-full rounded-lg border border-[#D9DEE6] bg-white px-3 py-2 text-[12.5px]"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11.5px] font-semibold text-[#172B4D]">
                  When you are available
                </span>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g. Tue–Sat · 16:00–20:00 WAT"
                  className="w-full rounded-lg border border-[#D9DEE6] bg-white px-3 py-2 text-[12.5px]"
                />
              </label>
            </div>

            <div className="space-y-2 rounded-xl bg-[#FAFBFD] border border-[#EDF1F6] p-3.5">
              <label className="flex items-start gap-2.5 cursor-pointer text-[12.5px] text-[#172B4D]">
                <input
                  type="checkbox"
                  checked={hasCaptions}
                  onChange={(e) => setHasCaptions(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#087F8C]"
                />
                <span>
                  Captions or plain-text transcript included
                  {state.rules.requireCaptionsOnSubmission && (
                    <span className="ml-1 font-semibold text-[#06636D]">(required by SkillBridge policy)</span>
                  )}
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer text-[12.5px] text-[#172B4D]">
                <input
                  type="checkbox"
                  required
                  checked={rightsConfirmed}
                  onChange={(e) => setRightsConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#087F8C]"
                />
                <span>
                  I confirm this is original work or a permitted official link respecting creator rights and attribution. *
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!rightsConfirmed || (state.rules.requireCaptionsOnSubmission && !hasCaptions)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
              Send for review
            </button>
          </form>
        </section>

        {/* Tutor Project Review Studio */}
        <section className="xl:col-span-6 card-surface rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-[#173B70]" />
            <div>
              <h3 className="text-[16.5px] font-bold text-[#172B4D]">Tutor project review queue</h3>
              <p className="text-[12px] text-[#5F7087]">
                Feedback you post here appears immediately on the learner’s Portfolio &amp; Evidence screen.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {state.projects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveProjectId(p.id)}
                className={`rounded-xl border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  activeProjectId === p.id
                    ? 'bg-[#EBF1F8] border-[#173B70] text-[#173B70]'
                    : 'bg-white border-[#DFE5EE] text-[#475870] hover:bg-[#F5F7FA]'
                }`}
              >
                {p.title.split('—')[0].trim()}
                {p.status === 'submitted' ? ' · New' : ''}
              </button>
            ))}
          </div>

          {state.projects.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#C6D2E1] bg-[#FAFBFD] p-5">
              <h4 className="text-[13.5px] font-bold text-[#172B4D]">No projects in the review queue yet</h4>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#475870]">
                Projects arrive here the moment a learner submits one from a lesson’s practical brief. In this
                device-only build you can try the whole loop yourself: submit a project as a learner, then return here
                to score it against the rubric — the same review a real tutor would give.
              </p>
            </div>
          )}

          {selectedProject && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#EDF1F6] bg-[#FAFBFD] p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[15px] font-bold text-[#172B4D]">{selectedProject.title}</div>
                    <div className="text-[12px] text-[#5F7087]">
                      {selectedProject.learnerName} · Submitted {selectedProject.submittedAt}
                    </div>
                  </div>
                  <StatusBadge
                    tone={
                      selectedProject.status === 'published'
                        ? 'success'
                        : selectedProject.status === 'portfolio_candidate'
                        ? 'amber'
                        : 'teal'
                    }
                    icon={selectedProject.status === 'published' ? 'check' : 'clock'}
                    label={
                      selectedProject.status === 'published'
                        ? 'Published'
                        : selectedProject.status === 'portfolio_candidate'
                        ? 'Recommended'
                        : 'Needs review'
                    }
                  />
                </div>
                <p className="text-[13px] text-[#475870] leading-relaxed">{selectedProject.summary}</p>
                {selectedProject.submissionUrl.startsWith('http') && (
                  <a
                    href={selectedProject.submissionUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#087F8C] hover:underline"
                  >
                    Inspect draft link <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Hierarchy', val: scoreH, set: setScoreH },
                    { label: 'Contrast', val: scoreC, set: setScoreC },
                    { label: 'Craft', val: scoreK, set: setScoreK },
                  ].map((r) => (
                    <div key={r.label} className="rounded-xl border border-[#DFE5EE] p-3">
                      <label className="block text-[11.5px] font-semibold text-[#5F7087] mb-1">
                        {r.label}
                      </label>
                      <select
                        value={r.val}
                        onChange={(e) => r.set(Number(e.target.value))}
                        className="w-full font-bold text-[#173B70] tnum focus:outline-none"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} / 5
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#172B4D] mb-1">
                    Constructive tutor feedback *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Highlight what worked clearly, plus one specific next refinement…"
                    className="w-full rounded-xl border border-[#DFE5EE] px-3.5 py-2.5 text-[13px]"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-[13px] font-semibold text-[#172B4D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recommendPortfolio}
                    onChange={(e) => setRecommendPortfolio(e.target.checked)}
                    className="h-4 w-4 accent-[#087F8C]"
                  />
                  Recommend as a portfolio candidate (learner still approves before publishing)
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#087F8C] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#06636D]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Post tutor review
                </button>
              </form>
            </div>
          )}
        </section>
      </div>

      {/* Submission status table */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#FAFBFD] border-b border-[#EDF1F6]">
          <h3 className="text-[15.5px] font-bold text-[#172B4D]">
            Lesson submission status ({state.tutorSubmissions.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#FAFBFD] text-[#5F7087] text-[11.5px] uppercase tracking-[0.05em]">
              <tr>
                <th className="px-6 py-3 font-bold">Lesson</th>
                <th className="px-6 py-3 font-bold">Pathway</th>
                <th className="px-6 py-3 font-bold">Creator &amp; source</th>
                <th className="px-6 py-3 font-bold">Status</th>
                <th className="px-6 py-3 font-bold">Review note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F6]">
              {state.tutorSubmissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-[#172B4D]">{sub.title}</div>
                    <div className="text-[11.5px] text-[#5F7087]">
                      {sub.format} · {sub.durationMinutes} min · {sub.submittedAt}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#475870]">{sub.pathwayTitle}</td>
                  <td className="px-6 py-4 text-[#475870]">
                    <div>{sub.creatorName}</div>
                    <div className="text-[11.5px] text-[#087F8C]">{sub.platform}</div>
                  </td>
                  <td className="px-6 py-4">
                    {sub.status === 'approved' && (
                      <div className="space-y-1.5">
                        <StatusBadge tone="success" icon="check" label="Published · free for learners" />
                        {onOpenLesson && (
                          <button
                            type="button"
                            onClick={() => onOpenLesson(`tu-${sub.id}`)}
                            className="block rounded-lg border border-[#173B70] px-2.5 py-1 text-[11.5px] font-semibold text-[#173B70] hover:bg-[#EBF1F8]"
                          >
                            Open as a learner
                          </button>
                        )}
                      </div>
                    )}
                    {sub.status === 'pending' && (
                      <StatusBadge tone="teal" icon="clock" label="Pending review" />
                    )}
                    {sub.status === 'needs_revision' && (
                      <StatusBadge tone="amber" icon="edit" label="Needs revision" />
                    )}
                  </td>
                  <td className="px-6 py-4 text-[12.5px] text-[#475870] max-w-xs">
                    {sub.reviewNote ? (
                      <span className="inline-flex items-start gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5 text-[#087F8C] shrink-0 mt-0.5" />
                        {sub.reviewNote}
                      </span>
                    ) : (
                      <span className="text-[#5F7087]">With the SkillBridge team</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
