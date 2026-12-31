import React, { useEffect, useState } from 'react';
import {
  X,
  Search,
  Coffee,
  Award,
  Printer,
  ShieldAlert,
  CheckCircle2,
  BookOpen,
  Compass,
  Plus,
} from 'lucide-react';
import {
  CompletionCertificate,
  Difficulty,
  ExternalCertificate,
  LanguageCode,
  Lesson,
  Pathway,
  SessionDuration,
} from '../types';
import { BrandLogo } from './BrandLogo';

/* Base accessible modal shell */
const ModalShell: React.FC<{
  title: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ title, onClose, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B4D]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#DFE5EE] shadow-2xl animate-view`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-[#EDF1F6]">
          <h2 className="text-[16px] font-bold text-[#172B4D]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
            aria-label={`Close ${title}`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

/* ---------- 1. Global Quick Search ---------- */
export const SearchModal: React.FC<{
  pathways: Pathway[];
  lessons: Lesson[];
  onClose: () => void;
  onSelectPathway: (pathwayId: string) => void;
  onSelectLesson: (lessonId: string) => void;
}> = ({ pathways, lessons, onClose, onSelectPathway, onSelectLesson }) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchingPathways = pathways.filter(
    (p) => !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)
  );
  const matchingLessons = lessons.filter(
    (l) =>
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.summary.toLowerCase().includes(q) ||
      l.creator.platform.toLowerCase().includes(q)
  );

  return (
    <ModalShell title="Search pathways & lessons" onClose={onClose} maxWidth="max-w-xl">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search typography, colour theory, HTML, Figma Learn…"
          className="w-full rounded-xl border border-[#DFE5EE] bg-[#F5F7FA] pl-10 pr-4 py-2.5 text-[14px] text-[#172B4D] placeholder:text-[#5F7087] focus:bg-white focus:border-[#087F8C] focus:outline-none"
        />
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#5F7087] mb-2">
            Pathways ({matchingPathways.length})
          </div>
          {matchingPathways.length === 0 ? (
            <p className="text-[13px] text-[#5F7087]">No pathways match “{query}”.</p>
          ) : (
            <ul className="space-y-1.5">
              {matchingPathways.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPathway(p.id);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#F5F7FA] transition-colors"
                  >
                    <Compass className="h-4 w-4 text-[#087F8C] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#172B4D] truncate">{p.title}</div>
                      <div className="text-[12px] text-[#5F7087] truncate">
                        {p.level} · {p.totalHours}h total
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#5F7087] mb-2">
            Curated lessons &amp; exams ({matchingLessons.length})
          </div>
          {matchingLessons.length === 0 ? (
            <p className="text-[13px] text-[#5F7087]">No lessons match “{query}”.</p>
          ) : (
            <ul className="space-y-1.5">
              {matchingLessons.slice(0, 6).map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectLesson(l.id);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#F5F7FA] transition-colors"
                  >
                    <BookOpen className="h-4 w-4 text-[#173B70] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-semibold text-[#172B4D] truncate">{l.title}</div>
                      <div className="text-[12px] text-[#5F7087] truncate">
                        {l.creator.platform} · {l.durationMinutes} min · {l.format}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------- 2. Gentle Break Reminder ---------- */
/* The five minutes end by themselves: when the clock reaches zero the learner
   lands straight in their lesson workspace — nothing left to press. The timer
   is anchored to a wall-clock deadline, so a throttled or background tab still
   finishes on time instead of drifting. */
const BREAK_SECONDS = 300;
const RETURN_GRACE_MS = 2600;

export const BreakModal: React.FC<{
  onClose: () => void;
  onProtectRestDay: () => void;
  /** Where the learner goes when the five minutes are up. */
  returnLabel?: string;
  /** Fired once when the countdown reaches zero (after a short acknowledgment). */
  onComplete?: () => void;
}> = ({ onClose, onProtectRestDay, returnLabel, onComplete }) => {
  const [remaining, setRemaining] = useState(BREAK_SECONDS);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);
  const deadlineRef = React.useRef<number | null>(null);

  // Count down against a real deadline rather than counting ticks.
  useEffect(() => {
    if (!running || finished) {
      deadlineRef.current = null;
      return;
    }
    if (deadlineRef.current === null) deadlineRef.current = Date.now() + remaining * 1000;
    const tick = () => {
      const deadline = deadlineRef.current;
      if (deadline === null) return;
      const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setFinished(true);
    };
    const id = window.setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
    // `remaining` is read only when the clock (re)starts; the deadline carries it
    // from there so a paused/resumed tab does not drift or skip.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, finished]);

  // Once the break is over, acknowledge it for a couple of seconds, then move.
  useEffect(() => {
    if (!finished) return;
    const id = window.setTimeout(() => {
      if (onComplete) onComplete();
      else onClose();
    }, RETURN_GRACE_MS);
    return () => window.clearTimeout(id);
  }, [finished, onComplete, onClose]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const elapsedShare = Math.min(1, (BREAK_SECONDS - remaining) / BREAK_SECONDS);
  const destination = returnLabel ? returnLabel : 'your workspace';

  return (
    <ModalShell title="Time for a calm breather" onClose={onClose} maxWidth="max-w-md">
      <div className="text-center space-y-4">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            finished ? 'bg-[#E6F4F1] text-[#087F8C]' : 'bg-[#FEF6E1] text-[#734A00]'
          }`}
        >
          {finished ? <CheckCircle2 className="h-7 w-7" /> : <Coffee className="h-7 w-7" />}
        </div>

        {finished ? (
          <>
            <h3 className="text-[20px] font-bold text-[#172B4D]" data-break-state="complete">
              Break complete
            </h3>
            <p className="text-[14px] leading-relaxed text-[#475870]">
              Taking you straight back to {destination} — nothing to press.
            </p>
            <div className="rounded-xl bg-[#E6F4F1] border border-[#BFE3DC] px-4 py-3">
              <div className="text-[13px] font-semibold text-[#0F5F53]">
                Picking up exactly where you stopped.
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/70">
                <div
                  className="h-full rounded-full bg-[#087F8C] animate-view"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onComplete) onComplete();
                else onClose();
              }}
              className="rounded-xl bg-[#173B70] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
            >
              Go now
            </button>
          </>
        ) : (
          <>
            <h3 className="text-[20px] font-bold text-[#172B4D]">Step away for five minutes</h3>
            <p className="text-[14px] leading-relaxed text-[#475870]">
              Learning sticks better when you balance watching, practice, and rest. Stretch your
              shoulders, sip water, and rest your eyes from the screen.
            </p>

            <div className="rounded-xl bg-[#F5F7FA] border border-[#DFE5EE] py-5">
              <div
                className="font-mono text-[38px] font-bold text-[#173B70] tnum"
                data-break-clock
                role="timer"
                aria-live="off"
              >
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </div>
              <div className="mx-auto mt-3 flex h-1.5 w-40 overflow-hidden rounded-full bg-[#DFE5EE]">
                <div
                  className="h-full rounded-full bg-[#087F8C] transition-[width] duration-500"
                  style={{ width: `${Math.round(elapsedShare * 100)}%` }}
                />
              </div>
              <p className="text-[12px] text-[#5F7087] mt-3">
                Taking a break never resets your SkillBridge streak.
              </p>
            </div>

            <p
              className="rounded-xl border border-[#CFE3F5] bg-[#F1F7FE] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#173B70]"
              data-break-return
            >
              When the five minutes are up we take you straight back to {destination} — no button
              to press.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="rounded-xl border border-[#DFE5EE] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
              >
                {running ? 'Pause breather' : 'Resume breather'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRemaining(0);
                  setFinished(true);
                }}
                className="rounded-xl border border-[#DFE5EE] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
              >
                I am ready now
              </button>
              <button
                type="button"
                onClick={() => {
                  onProtectRestDay();
                  onClose();
                }}
                className="rounded-xl bg-[#087F8C] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#06636D]"
              >
                Mark as rest day
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mx-auto block text-[12.5px] font-semibold text-[#5F7087] underline decoration-dotted underline-offset-2 hover:text-[#172B4D]"
            >
              Skip the breather, back to learning now
            </button>
          </>
        )}
      </div>
    </ModalShell>
  );
};

/* ---------- 3. Printable Completion Certificate ---------- */
export const CertificateModal: React.FC<{
  certificate: CompletionCertificate;
  onClose: () => void;
}> = ({ certificate, onClose }) => (
  <ModalShell title="Platform completion certificate" onClose={onClose} maxWidth="max-w-3xl">
    <div
      id="printable-certificate"
      className="relative rounded-xl border-2 border-[#173B70] bg-[#FCFDFE] p-6 sm:p-10 text-center overflow-hidden"
    >
      {/* Subtle double hairline border */}
      <div className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#C9D8EC]" />

      <div className="relative z-10 space-y-5">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E1] border border-[#F0D38C] px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#734A00]">
          <Award className="h-3.5 w-3.5" />
          Platform completion certificate · Not an accredited qualification
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-[12.5px] uppercase tracking-[0.14em] text-[#5F7087] font-semibold">
            This confirms that
          </p>
          <h3 className="font-serif text-[32px] sm:text-[40px] font-semibold text-[#173B70] leading-tight">
            {certificate.learnerName}
          </h3>
          <p className="text-[14px] text-[#475870] max-w-lg mx-auto">
            completed the curated lessons, assessments, and practical project requirements for
          </p>
          <div className="font-serif text-[22px] sm:text-[26px] font-medium text-[#172B4D] pt-1">
            {certificate.pathwayTitle}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-4 border-t border-[#DFE5EE]">
          <div>
            <div className="tnum text-[18px] font-bold text-[#173B70]">{certificate.averageScore}%</div>
            <div className="text-[11px] text-[#5F7087] font-medium">Avg assessment</div>
          </div>
          <div>
            <div className="tnum text-[18px] font-bold text-[#173B70]">{certificate.hoursLogged} hrs</div>
            <div className="text-[11px] text-[#5F7087] font-medium">Guided effort</div>
          </div>
          <div>
            <div className="tnum text-[18px] font-bold text-[#173B70]">{certificate.projectsCompleted}</div>
            <div className="text-[11px] text-[#5F7087] font-medium">Practical works</div>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#EDF1F6] text-left">
          <div>
            <div className="font-serif italic text-[17px] text-[#173B70]">Chidi Nwosu</div>
            <div className="text-[11px] text-[#5F7087]">Lead Tutor, Design Pathways</div>
          </div>
          <div className="text-center sm:text-right">
            <div className="font-mono text-[11.5px] font-medium text-[#172B4D]">
              Ref: {certificate.verificationCode}
            </div>
            <div className="text-[11px] text-[#5F7087]">Issued {certificate.issuedDate}</div>
          </div>
        </div>

        <p className="text-[11px] text-[#5F7087] pt-1">
          Issued by SkillBridge to document self-paced learning and reviewed project evidence. It is a platform completion certificate and does not represent formal university or statutory accreditation.
        </p>
      </div>
    </div>

    <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
      <button
        type="button"
        onClick={onClose}
        className="rounded-xl border border-[#DFE5EE] px-4 py-2 text-[13.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA]"
      >
        Close
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
      >
        <Printer className="h-4 w-4" />
        Print / Save PDF
      </button>
    </div>
  </ModalShell>
);

/* ---------- 4. Report / Moderation Modal ---------- */
export const ReportModal: React.FC<{
  itemTitle: string;
  excerpt: string;
  itemType: 'Discussion post' | 'Lesson submission' | 'Peer review';
  onSubmit: (reason: string) => void;
  onClose: () => void;
}> = ({ itemTitle, excerpt, itemType, onSubmit, onClose }) => {
  const [reason, setReason] = useState('Off-topic or promotional link');
  const [note, setNote] = useState('');

  return (
    <ModalShell title="Report content for moderation" onClose={onClose} maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl bg-[#FDECEB] border border-[#F3C5C1] p-3.5 text-[13px] text-[#9A1D13]">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Flagging: {itemTitle}</div>
            <p className="mt-1 text-[12px] text-[#9A1D13]/90 line-clamp-2">“{excerpt}”</p>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#172B4D] mb-1.5">
            Reason ({itemType})
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13.5px] text-[#172B4D]"
          >
            <option>Off-topic or promotional link</option>
            <option>Unkind or disrespectful tone</option>
            <option>Missing creator rights or attribution</option>
            <option>Inaccurate or misleading lesson content</option>
          </select>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#172B4D] mb-1.5">
            Optional context for moderators
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Share a quick note so our reviewers can respond fairly…"
            className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2 text-[13.5px] text-[#172B4D] focus:border-[#087F8C] focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DFE5EE] px-4 py-2 text-[13.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSubmit(note.trim() ? `${reason} — ${note.trim()}` : reason);
              onClose();
            }}
            className="rounded-xl bg-[#B42318] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#931B12]"
          >
            Send report
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------- 5. Add External Certificate Modal ---------- */
export const ExternalCertModal: React.FC<{
  onAdd: (cert: Omit<ExternalCertificate, 'id'>) => void;
  onClose: () => void;
}> = ({ onAdd, onClose }) => {
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [completedDate, setCompletedDate] = useState('December 2026');
  const [credentialId, setCredentialId] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [tags, setTags] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !issuer.trim()) return;
    const trimmedLink = credentialUrl.trim();
    if (trimmedLink && !/^https?:\/\/[^\s]+\.[^\s]+/.test(trimmedLink)) {
      setUrlError('Enter the full web address, starting with https://');
      return;
    }
    setUrlError(null);
    onAdd({
      title: title.trim(),
      issuer: issuer.trim(),
      completedDate: completedDate.trim() || 'December 2026',
      credentialId: credentialId.trim() || `EXT-${Math.floor(10000 + Math.random() * 89999)}`,
      credentialUrl: credentialUrl.trim(),
      skillTags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 4),
    });
    onClose();
  };

  return (
    <ModalShell title="Add external certificate" onClose={onClose} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-[13px] text-[#475870] leading-relaxed">
          List learning earned outside SkillBridge with clear source attribution. External certificates always display their original issuer name.
        </p>

        <div>
          <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">Certificate title *</label>
          <input
            required
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Foundations of User Experience Design"
            className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">Issuing platform *</label>
            <input
              required
              type="text"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="e.g. Coursera / W3C / Figma"
              className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">Completed date</label>
            <input
              type="text"
              value={completedDate}
              onChange={(e) => setCompletedDate(e.target.value)}
              className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">Credential ID</label>
            <input
              type="text"
              value={credentialId}
              onChange={(e) => setCredentialId(e.target.value)}
              placeholder="Optional reference code"
              className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">Verification link</label>
            <input
              type="url"
              value={credentialUrl}
              onChange={(e) => setCredentialUrl(e.target.value)}
              placeholder="https://…"
              aria-invalid={Boolean(urlError)}
              className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
            />
            {urlError ? (
              <p role="alert" className="mt-1 text-[11.5px] font-semibold text-[#9A1D13]">
                {urlError}
              </p>
            ) : (
              <p className="mt-1 text-[11.5px] text-[#5F7087]">
                Paste the issuer’s verification page so the credit can be checked. Leave blank if the certificate is
                printed only.
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#172B4D] mb-1">Skills (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Wireframing, Accessibility, Research"
            className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DFE5EE] px-4 py-2 text-[13.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
          >
            <Plus className="h-4 w-4" />
            Save certificate
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---------- 6. Pace, Difficulty & Accessibility Preferences ---------- */
export const PreferencesModal: React.FC<{
  learnerName: string;
  preferredPace: Difficulty;
  preferredSession: SessionDuration;
  preferredLanguage: LanguageCode;
  lowBandwidthMode: boolean;
  breakReminders: boolean;
  optInCompetitions: boolean;
  onSave: (patch: {
    learnerName: string;
    preferredPace: Difficulty;
    preferredSession: SessionDuration;
    preferredLanguage: LanguageCode;
    lowBandwidthMode: boolean;
    breakReminders: boolean;
    optInCompetitions: boolean;
  }) => void;
  onClose: () => void;
}> = (props) => {
  const [name, setName] = useState(props.learnerName);
  const [pace, setPace] = useState<Difficulty>(props.preferredPace);
  const [session, setSession] = useState<SessionDuration>(props.preferredSession);
  const [language, setLanguage] = useState<LanguageCode>(props.preferredLanguage);
  const [lowBw, setLowBw] = useState(props.lowBandwidthMode);
  const [breaks, setBreaks] = useState(props.breakReminders);
  const [optIn, setOptIn] = useState(props.optInCompetitions);

  return (
    <ModalShell title="Personal pace & accessibility" onClose={props.onClose} maxWidth="max-w-lg">
      <div className="space-y-5">
        <div>
          <label className="block text-[13px] font-semibold text-[#172B4D] mb-1.5">Display name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#DFE5EE] px-3 py-2.5 text-[13.5px]"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#172B4D] mb-1.5">Current difficulty</label>
            <select
              value={pace}
              onChange={(e) => setPace(e.target.value as Difficulty)}
              className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13.5px]"
            >
              <option value="Beginner">Beginner · Guided</option>
              <option value="Intermediate">Intermediate · Balanced</option>
              <option value="Advanced">Advanced · Independent</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#172B4D] mb-1.5">Typical session length</label>
            <select
              value={session}
              onChange={(e) => setSession(Number(e.target.value) as SessionDuration)}
              className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13.5px]"
            >
              <option value={5}>5 minutes (quick refresh)</option>
              <option value={15}>15 minutes (steady daily)</option>
              <option value={30}>30 minutes (deep lesson)</option>
              <option value={60}>60 minutes (project studio)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#172B4D] mb-1.5">
            Preferred caption &amp; transcript language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13.5px]"
          >
            <option value="en">English</option>
            <option value="fr">Français (French)</option>
            <option value="es">Español (Spanish)</option>
            <option value="yo">Yorùbá</option>
          </select>
          <p className="mt-1 text-[11.5px] text-[#5F7087]">
            Translations appear where permitted by each lesson’s creator.
          </p>
        </div>

        <div className="space-y-3 pt-1 border-t border-[#EDF1F6]">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={lowBw}
              onChange={(e) => setLowBw(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#087F8C]"
            />
            <div>
              <div className="text-[13.5px] font-semibold text-[#172B4D]">Low-bandwidth / text-first mode</div>
              <div className="text-[12px] text-[#5F7087]">
                Prioritises lightweight transcripts and reading notes over heavy images for slower mobile connections.
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={breaks}
              onChange={(e) => setBreaks(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#087F8C]"
            />
            <div>
              <div className="text-[13.5px] font-semibold text-[#172B4D]">Gentle break reminders</div>
              <div className="text-[12px] text-[#5F7087]">
                Offers a calm breather suggestion when your study timer finishes.
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={optIn}
              onChange={(e) => setOptIn(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#087F8C]"
            />
            <div>
              <div className="text-[13.5px] font-semibold text-[#172B4D]">Opt into friendly skill circles</div>
              <div className="text-[12px] text-[#5F7087]">
                Completely optional. Your progress stays private when unchecked.
              </div>
            </div>
          </label>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-xl border border-[#DFE5EE] px-4 py-2 text-[13.5px] font-semibold text-[#475870]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              props.onSave({
                learnerName: name.trim() || props.learnerName,
                preferredPace: pace,
                preferredSession: session,
                preferredLanguage: language,
                lowBandwidthMode: lowBw,
                breakReminders: breaks,
                optInCompetitions: optIn,
              });
              props.onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[#112C56]"
          >
            <CheckCircle2 className="h-4 w-4" />
            Save preferences
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
