import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Link2,
  Lock,
  Plus,
  ExternalLink,
  Copy,
  Check,
  FileCheck2,
  ShieldCheck,
  FolderKanban,
  ArrowRight,
} from 'lucide-react';
import { AppState, CompletionCertificate, Lesson } from '../../types';
import { StatusBadge } from '../StatusBadge';

interface PortfolioViewProps {
  state: AppState;
  lessons: Lesson[];
  onApproveProject: (projectId: string, approved: boolean) => void;
  onSetVisibility: (visibility: 'private' | 'link' | 'public') => void;
  onSetProjectVisibility: (projectId: string, visibility: 'private' | 'link' | 'public') => void;
  onOpenCertificate: (cert: CompletionCertificate) => void;
  onOpenAddExternalCert: () => void;
  onGoToPathways: () => void;
  onShowToast: (message: string) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  state,
  lessons,
  onApproveProject,
  onSetVisibility,
  onSetProjectVisibility,
  onOpenCertificate,
  onOpenAddExternalCert,
  onGoToPathways,
  onShowToast,
}) => {
  const [previewPublic, setPreviewPublic] = useState(false);
  const [copied, setCopied] = useState(false);

  const candidates = state.projects.filter(
    (p) => (p.status === 'portfolio_candidate' || p.status === 'mentor_reviewed') && !p.approvedForPortfolio
  );
  const publishedProjects = state.projects.filter((p) => p.approvedForPortfolio);
  const allOtherProjects = state.projects.filter(
    (p) => !p.approvedForPortfolio && p.status !== 'portfolio_candidate' && p.status !== 'mentor_reviewed'
  );

  const portfolioSlug = state.learnerName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#portfolio/${portfolioSlug}`
      : `#portfolio/${portfolioSlug}`;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    onShowToast('Portfolio link copied — it opens this portfolio in your browser');
    window.setTimeout(() => setCopied(false), 2000);
  };

  /* Shareable Public Showcase Preview Mode */
  if (previewPublic) {
    return (
      <div className="space-y-6 animate-view">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#173B70] px-5 py-3 text-white">
          <div className="flex items-center gap-2 text-[13px] font-medium">
            <Eye className="h-4 w-4 text-[#23B5C4]" />
            <span>Previewing your public shareable portfolio as a hiring team or client sees it</span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewPublic(false)}
            className="rounded-lg bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#173B70] hover:bg-[#F5F7FA]"
          >
            Exit preview
          </button>
        </div>

        <article className="mx-auto max-w-4xl card-surface rounded-2xl overflow-hidden">
          <div className="p-8 sm:p-12 border-b border-[#EDF1F6] bg-[#FCFDFE] flex flex-col sm:flex-row sm:items-center gap-6">
            <img
              src={state.learnerAvatar}
              alt={state.learnerName}
              className="h-24 w-24 rounded-2xl object-cover border border-[#DFE5EE] shrink-0"
            />
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#087F8C]">
                <ShieldCheck className="h-4 w-4" /> SkillBridge Verified Learning Evidence
              </div>
              <h2 className="font-serif text-[32px] font-semibold text-[#173B70] leading-tight">
                {state.learnerName}
              </h2>
              <p className="text-[14.5px] font-semibold text-[#172B4D]">{state.learnerHeadline}</p>
              <p className="text-[14px] text-[#475870] max-w-xl leading-relaxed">{state.learnerBio}</p>
            </div>
          </div>

          <div className="p-8 sm:p-12 space-y-10">
            <section className="space-y-5">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#5F7087]">
                Approved portfolio work ({publishedProjects.length})
              </h3>
              {publishedProjects.length === 0 ? (
                <p className="text-[14px] text-[#5F7087]">No projects have been approved for public sharing yet.</p>
              ) : (
                <div className="space-y-6">
                  {publishedProjects.map((proj) => (
                    <div key={proj.id} className="grid grid-cols-1 md:grid-cols-12 gap-6 rounded-2xl border border-[#DFE5EE] overflow-hidden bg-white">
                      <div className="md:col-span-5 bg-[#EBF1F8] min-h-[200px]">
                        <img src={proj.image} alt={proj.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="md:col-span-7 p-6 space-y-3">
                        <div className="text-[12px] font-semibold text-[#087F8C]">{proj.pathwayTitle}</div>
                        <h4 className="font-serif text-[22px] font-semibold text-[#172B4D]">{proj.title}</h4>
                        <p className="text-[13.5px] leading-relaxed text-[#475870]">{proj.summary}</p>
                        {proj.swatches && (
                          <div className="flex items-center gap-1.5 pt-1">
                            {proj.swatches.map((hex) => (
                              <span
                                key={hex}
                                title={hex}
                                className="h-5 w-5 rounded-full border border-black/10"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        )}
                        {proj.mentorFeedback && (
                          <blockquote className="rounded-xl bg-[#FAFBFD] border-l-2 border-[#087F8C] px-3.5 py-2.5 text-[12.5px] text-[#475870] italic">
                            “{proj.mentorFeedback}” — <strong className="not-italic text-[#172B4D]">{proj.mentorName}</strong>
                          </blockquote>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#EDF1F6]">
              <div>
                <h3 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#5F7087] mb-3">
                  Completion certificates
                </h3>
                {state.certificates.map((c) => (
                  <div key={c.id} className="rounded-xl border border-[#DFE5EE] p-4 space-y-1">
                    <div className="text-[14.5px] font-bold text-[#173B70]">{c.pathwayTitle}</div>
                    <div className="text-[12px] text-[#5F7087]">
                      Issued {c.issuedDate} · Avg {c.averageScore}% · {c.verificationCode}
                    </div>
                    <div className="text-[11px] font-semibold text-[#734A00]">
                      Platform completion certificate (not an accredited qualification)
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#5F7087] mb-3">
                  External credentials (attributed)
                </h3>
                {state.externalCerts.map((e) => (
                  <div key={e.id} className="rounded-xl border border-[#DFE5EE] p-4 space-y-1">
                    <div className="text-[14.5px] font-bold text-[#172B4D]">{e.title}</div>
                    <div className="text-[12px] text-[#087F8C] font-semibold">Issued by {e.issuer}</div>
                    <div className="text-[11.5px] text-[#5F7087]">
                      {e.completedDate} · ID: {e.credentialId}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-view">
      {/* Header + Visibility Control */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#172B4D]">
            Evidence, certificates &amp; portfolio
          </h2>
          <p className="mt-1 text-[14px] text-[#475870] max-w-2xl">
            Every project, assessment, and external credential stays under your control. Nothing becomes public without your explicit approval.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewPublic(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#173B70] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#173B70] hover:bg-[#EBF1F8]"
          >
            <Eye className="h-4 w-4" />
            Preview public view
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#112C56]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied link' : 'Copy share link'}
          </button>
        </div>
      </section>

      {/* Portfolio Visibility Bar */}
      <section className="card-surface rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-[14.5px] font-bold text-[#172B4D]">Portfolio visibility</div>
          <p className="text-[12.5px] text-[#5F7087]">
            Choose who can view your approved work and skill evidence.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[#EDF1F6] p-1 gap-1" role="group" aria-label="Portfolio visibility setting">
          {([
            { id: 'private', label: 'Private', icon: Lock },
            { id: 'link', label: 'Shareable link', icon: Link2 },
            { id: 'public', label: 'Public', icon: Globe },
          ] as const).map((opt) => {
            const Icon = opt.icon;
            const active = state.portfolioVisibility === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSetVisibility(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-all ${
                  active ? 'bg-white text-[#173B70] shadow-xs' : 'text-[#475870] hover:text-[#172B4D]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Portfolio Candidates requiring Learner Approval */}
      {candidates.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center gap-2">
            <StatusBadge tone="amber" icon="award" label="Approval needed" />
            <h3 className="text-[17px] font-bold text-[#172B4D]">
              Portfolio candidates awaiting your sign-off
            </h3>
          </div>

          {candidates.map((proj) => (
            <article key={proj.id} className="rounded-2xl border-2 border-[#F0D38C] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xs">
              <div className="lg:col-span-5 relative min-h-[240px] bg-[#EBF1F8]">
                <img src={proj.image} alt={proj.title} className="absolute inset-0 h-full w-full object-cover" />
                {proj.swatches && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 shadow-xs">
                    {proj.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="amber" icon="clock" label="Mentor recommended" />
                    <span className="text-[12px] text-[#5F7087]">{proj.clientLabel}</span>
                  </div>
                  <h4 className="text-[20px] font-bold text-[#172B4D]">{proj.title}</h4>
                  <p className="text-[13.5px] leading-relaxed text-[#475870]">{proj.summary}</p>

                  {/* Mentor feedback + Rubric */}
                  {proj.mentorFeedback && (
                    <div className="rounded-xl bg-[#FAFBFD] border border-[#DFE5EE] p-4 space-y-3">
                      <div className="flex items-center gap-2.5">
                        {proj.mentorAvatar && (
                          <img
                            src={proj.mentorAvatar}
                            alt={proj.mentorName || 'Mentor'}
                            className="h-8 w-8 rounded-full object-cover border border-[#DFE5EE]"
                          />
                        )}
                        <div>
                          <div className="text-[13px] font-bold text-[#172B4D]">
                            Mentor feedback · {proj.mentorName}
                          </div>
                          <div className="text-[11px] text-[#5F7087]">Reviewed {proj.mentorReviewedAt}</div>
                        </div>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[#283B5C]">
                        “{proj.mentorFeedback}”
                      </p>

                      {proj.rubric && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {proj.rubric.map((r) => (
                            <div
                              key={r.criterion}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white border border-[#EDF1F6] px-3 py-1.5 text-[12px]"
                            >
                              <span className="text-[#475870] truncate">{r.criterion}</span>
                              <span className="tnum font-bold text-[#173B70] shrink-0">
                                {r.score}/{r.max}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onApproveProject(proj.id, true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16794A] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#115E38]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve &amp; add to portfolio
                  </button>
                  <button
                    type="button"
                    onClick={() => onShowToast('Kept private in your drafts — publish whenever you are ready.')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#475870] hover:bg-[#F5F7FA]"
                  >
                    <EyeOff className="h-4 w-4" />
                    Keep private for now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Published Portfolio Items */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[17px] font-bold text-[#172B4D]">
            Published portfolio work ({publishedProjects.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {publishedProjects.length === 0 && (
            <div className="md:col-span-2 rounded-2xl border border-dashed border-[#C6D2E1] bg-white/70 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EBF1F8] border border-[#D6E1EE]">
                <FolderKanban className="h-6 w-6 text-[#173B70]" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <h4 className="text-[15.5px] font-bold text-[#172B4D]">
                  Your published portfolio is empty right now
                </h4>
                <p className="mt-1 text-[13px] leading-relaxed text-[#475870]">
                  That is expected: work only appears here after you submit a practical project, a mentor reviews it
                  against the rubric, and you approve publishing it yourself. Nothing is ever published for you.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToPathways}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#112C56] shrink-0"
              >
                Start a project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
          {publishedProjects.map((proj) => (
            <article key={proj.id} className="card-surface rounded-2xl overflow-hidden flex flex-col">
              <div className="h-44 bg-[#EBF1F8] relative">
                <img src={proj.image} alt={proj.title} className="h-full w-full object-cover" />
                <div className="absolute top-3 left-3">
                  <StatusBadge tone="success" icon="check" label="Approved & published" />
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-[11.5px] font-semibold text-[#087F8C]">{proj.pathwayTitle}</div>
                  <h4 className="text-[17px] font-bold text-[#172B4D]">{proj.title}</h4>
                  <p className="text-[13px] text-[#475870] leading-relaxed">{proj.summary}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.skills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-[#F5F7FA] border border-[#DFE5EE] px-2 py-0.5 text-[11px] font-semibold text-[#475870]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EDF1F6]">
                  <select
                    aria-label={`Visibility for ${proj.title}`}
                    value={proj.visibility}
                    onChange={(e) =>
                      onSetProjectVisibility(
                        proj.id,
                        e.target.value as 'private' | 'link' | 'public'
                      )
                    }
                    className="rounded-lg border border-[#DFE5EE] bg-[#F5F7FA] px-2.5 py-1 text-[12px] font-semibold text-[#173B70]"
                  >
                    <option value="public">Public</option>
                    <option value="link">Link only</option>
                    <option value="private">Private</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onApproveProject(proj.id, false)}
                    className="text-[12px] font-semibold text-[#5F7087] hover:text-[#B42318]"
                  >
                    Move back to drafts
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {allOtherProjects.length > 0 && (
          <div className="pt-2 space-y-2">
            <h4 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#5F7087]">
              In review / drafts ({allOtherProjects.length})
            </h4>
            {allOtherProjects.map((proj) => (
              <div
                key={proj.id}
                className="card-surface rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-[14px] font-bold text-[#172B4D]">{proj.title}</div>
                  <div className="text-[12px] text-[#5F7087]">Submitted {proj.submittedAt} · {proj.pathwayTitle}</div>
                </div>
                <StatusBadge tone="teal" icon="clock" label="Awaiting mentor feedback" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Certificates Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Completion Certificates */}
        <section className="card-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[16.5px] font-bold text-[#172B4D]">Platform completion certificates</h3>
              <p className="text-[12px] text-[#5F7087]">
                Clearly labeled as platform completion certificates — not accredited qualifications.
              </p>
            </div>
            <Award className="h-5 w-5 text-[#F4B942] shrink-0" />
          </div>

          {state.certificates.length === 0 && (
            <p className="rounded-xl border border-dashed border-[#DFE5EE] bg-[#FAFBFD] px-4 py-3 text-[12.5px] leading-relaxed text-[#475870]">
              No pathway certificate yet. A certificate is issued once every core unit is complete, the final
              assessment is passed and the capstone project has been mentor-reviewed — it then records your average
              score, logged hours and a verification code.
            </p>
          )}

          {state.certificates.map((cert) => (
            <div key={cert.id} className="rounded-xl border border-[#C9D8EC] bg-[#FAFBFD] p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <StatusBadge
                    tone="amber"
                    icon="award"
                    label="Not an accredited qualification"
                  />
                  <h4 className="font-serif text-[20px] font-semibold text-[#173B70] mt-2">
                    {cert.pathwayTitle}
                  </h4>
                  <p className="text-[12.5px] text-[#5F7087]">
                    Issued {cert.issuedDate} · Ref: <span className="font-mono">{cert.verificationCode}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#EDF1F6]">
                <span className="tnum text-[12px] font-semibold text-[#475870]">
                  Avg {cert.averageScore}% · {cert.projectsCompleted} reviewed projects
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCertificate(cert)}
                  className="rounded-lg bg-[#173B70] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#112C56]"
                >
                  Open &amp; print
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* External Certificates */}
        <section className="card-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[16.5px] font-bold text-[#172B4D]">External certificates</h3>
              <p className="text-[12px] text-[#5F7087]">
                Displayed with clear attribution to the issuing organization.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAddExternalCert}
              className="inline-flex items-center gap-1 rounded-xl border border-[#087F8C] bg-[#E6F4F5] px-3 py-1.5 text-[12px] font-semibold text-[#06636D] hover:bg-[#D5ECEE]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add external
            </button>
          </div>

          <div className="space-y-3">
            {state.externalCerts.length === 0 && (
              <p className="rounded-xl border border-dashed border-[#DFE5EE] bg-[#FAFBFD] px-4 py-3 text-[12.5px] leading-relaxed text-[#475870]">
                No external credentials added yet. Add certificates you earned elsewhere and they will always show their
                issuer and a verification link — SkillBridge never implies it issued them.
              </p>
            )}

            {state.externalCerts.map((ext) => (
              <div key={ext.id} className="rounded-xl border border-[#DFE5EE] bg-white p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[14.5px] font-bold text-[#172B4D]">{ext.title}</div>
                    <div className="text-[12.5px] font-semibold text-[#087F8C]">Source: {ext.issuer}</div>
                  </div>
                  {ext.credentialUrl ? (
                    <a
                      href={ext.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#173B70]"
                      aria-label={`Verify ${ext.title}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <span
                      className="rounded-lg p-1.5 text-[#C6CFDB]"
                      title="No verification link was provided for this certificate"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="text-[11.5px] text-[#5F7087] font-mono">
                  {ext.completedDate} · ID {ext.credentialId}
                </div>
                {ext.skillTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {ext.skillTags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-[#F5F7FA] px-2 py-0.5 text-[11px] font-medium text-[#475870]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Evidence Log */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EDF1F6] bg-[#FAFBFD] flex items-center gap-2">
          <FileCheck2 className="h-4.5 w-4.5 text-[#087F8C]" />
          <h3 className="text-[15.5px] font-bold text-[#172B4D]">Verified learning evidence log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#FAFBFD] text-[#5F7087] text-[11.5px] uppercase tracking-[0.05em]">
              <tr>
                <th className="px-6 py-3 font-bold">Activity</th>
                <th className="px-6 py-3 font-bold">Creator / Source</th>
                <th className="px-6 py-3 font-bold">Assessment</th>
                <th className="px-6 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1F6]">
              {lessons.filter((l) => state.completedLessonIds.includes(l.id) || state.quizAttempts[l.id])
                .length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-6 text-center text-[12.5px] text-[#475870]">
                    Nothing logged yet. Reading a lesson and passing its quick check adds the first verified row here.
                  </td>
                </tr>
              )}
              {lessons
                .filter(
                  (l) =>
                    state.completedLessonIds.includes(l.id) || state.quizAttempts[l.id]
                )
                .map((l) => {
                  const att = state.quizAttempts[l.id];
                  return (
                    <tr key={l.id} className="hover:bg-[#FAFBFD]">
                      <td className="px-6 py-3.5 font-semibold text-[#172B4D]">{l.title}</td>
                      <td className="px-6 py-3.5 text-[#475870]">{l.creator.platform}</td>
                      <td className="px-6 py-3.5 tnum text-[#172B4D]">
                        {att ? `${att.score}/${att.total} (${Math.round((att.score / att.total) * 100)}%)` : '—'}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge
                          tone="success"
                          icon="check"
                          label={att?.passed ? 'Passed' : 'Completed'}
                        />
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
