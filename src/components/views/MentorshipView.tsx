import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  Lock,
  MessageCircle,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { AppState, MentorshipRequest, MentorPayout, MentorSeat, MentorRecord } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { buildTutorDirectory, DirectoryTutor, TutorDirectory } from '../../data/tutorDirectory';
import {
  MENTORS,
  PAYMENT,
  MENTOR_BY_ID,
} from '../../data/mentorship';
import {
  STATUS_COPY,
  cancelMyRequest,
  createMentorshipRequest,
  listMentorBook,
  listMentorPayouts,
  mentorPublicRecord,
  submitMentorRating,
  listMentorshipQueue,
  listMyRequests,
  markPaymentSent,
  mentorSeatDirectory,
  myMentorSeat,
  staffUpdateRequest,
} from '../../services/mentorship';
import { MoneySummary, PayoutDetails, PayoutForm, SeatDirectory } from './MentorDesk';

interface MentorshipViewProps {
  state: AppState;
  onShowToast: (message: string) => void;
  /** The people a learner can sit with, built from the shared free-lesson shelf. */
  directory?: TutorDirectory;
  /** Open a tutor's free lesson so the learner can watch before they book. */
  onOpenLesson?: (lessonId: string) => void;
}

const statusTone = {
  awaiting_payment: 'amber',
  payment_sent: 'teal',
  confirmed: 'success',
  completed: 'navy',
  cancelled: 'neutral',
} as const;

const statusIcon = {
  awaiting_payment: 'clock',
  payment_sent: 'edit',
  confirmed: 'check',
  completed: 'award',
  cancelled: 'pause',
} as const;

function naira(value: number): string {
  return `₦${value.toLocaleString('en-NG')}`;
}

function formatWhen(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/* ------------------------------------------------------------------ */
/* One request card: status, payment step, staff controls              */
/* ------------------------------------------------------------------ */

const RequestCard: React.FC<{
  request: MentorshipRequest;
  /** administrator, or the mentor who holds the seat this deal belongs to */
  canManage: boolean;
  /** the mentor's own bank details, visible only to that mentor, an admin, and this learner */
  payout?: MentorPayout | null;
  onRefresh: () => void;
  onShowToast: (message: string) => void;
}> = ({ request, canManage, payout, onRefresh, onShowToast }) => {
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [when, setWhen] = useState('');
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');

  const [rated, setRated] = useState(false);
  const [ratingScore, setRatingScore] = useState(5);
  const [happened, setHappened] = useState(true);
  const [ratingNote, setRatingNote] = useState('');

  const mentor = MENTOR_BY_ID[request.mentor_id];
  const copy = STATUS_COPY[request.status];
  const canRate = !canManage && (request.status === 'confirmed' || request.status === 'completed');

  const run = async (label: string, fn: () => Promise<unknown>, done: string) => {
    setBusy(label);
    setError(null);
    try {
      await fn();
      onShowToast(done);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That did not go through. Try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-2xl border border-[#DFE6EF] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              tone={statusTone[request.status]}
              icon={statusIcon[request.status]}
              label={copy.label}
            />
            <span className="text-[12px] font-semibold text-[#5F7087]">
              {request.package_title} · {naira(request.amount_ng)}
            </span>
          </div>
          <h4 className="mt-2 text-[15px] font-bold text-[#172B4D]">
            With {request.mentor_name}
            {request.pathway_title ? (
              <span className="font-semibold text-[#5F7087]"> · {request.pathway_title}</span>
            ) : null}
          </h4>
          <p className="mt-1 text-[13px] leading-relaxed text-[#475870]">{copy.help}</p>
        </div>
        <div className="flex items-center gap-2">
          {mentor ? (
            <img
              src={mentor.avatar}
              alt=""
              className="h-10 w-10 rounded-full object-cover ring-2 ring-[#EBF1F8]"
            />
          ) : null}
        </div>
      </div>

      {request.scheduled_for || request.meeting_link ? (
        <div className="mt-4 rounded-xl border border-[#B9DFCA] bg-[#F2FAF6] p-4 text-[13px]">
          <div className="flex items-center gap-2 font-bold text-[#115E38]">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            {formatWhen(request.scheduled_for) ?? 'Time to be agreed'}
          </div>
          {request.meeting_link ? (
            <a
              href={request.meeting_link}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#06636D] underline underline-offset-2"
            >
              <Video className="h-4 w-4" aria-hidden="true" /> Join the session
            </a>
          ) : null}
        </div>
      ) : null}

      {/* Did it actually happen? This is the learner's record of the mentor. */}
      {canRate ? (
        <div className="mt-4 rounded-xl border border-[#C9D8EC] bg-[#F7FAFE] p-4">
          <div className="flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-wide text-[#173B70]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Did this session happen?
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-[#475870]">
            Your answer is public as a no-show count on {request.mentor_name}&rsquo;s card, but never with your name
            attached. Two no-shows pause the tutor&rsquo;s seat until the SkillBridge team reviews it.
          </p>
          {rated ? (
            <p className="mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#115E38]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Thanks — recorded.
            </p>
          ) : (
            <>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHappened(true)}
                  aria-pressed={happened}
                  className={`rounded-xl border px-3 py-1.5 text-[12px] font-bold ${
                    happened ? 'border-[#0E7C4A] bg-[#E7F4ED] text-[#115E38]' : 'border-[#DFE5EE] bg-white text-[#475870]'
                  }`}
                >
                  Yes, it happened
                </button>
                <button
                  type="button"
                  onClick={() => setHappened(false)}
                  aria-pressed={!happened}
                  className={`rounded-xl border px-3 py-1.5 text-[12px] font-bold ${
                    !happened ? 'border-[#9A1D13] bg-[#FDECEB] text-[#9A1D13]' : 'border-[#DFE5EE] bg-white text-[#475870]'
                  }`}
                >
                  No, it did not
                </button>
                <label className="flex items-center gap-1.5 text-[12px] font-semibold text-[#475870]">
                  Score
                  <select
                    value={ratingScore}
                    onChange={(e) => setRatingScore(Number(e.target.value))}
                    aria-label="Score out of 5"
                    className="rounded-lg border border-[#D9DEE6] bg-white px-2 py-1 text-[12px]"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <input
                value={ratingNote}
                onChange={(e) => setRatingNote(e.target.value)}
                placeholder="Anything you want the workspace owner to know (optional)"
                aria-label="Note about the session"
                className="mt-2 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#173B70]"
              />
              <button
                type="button"
                disabled={busy !== null}
                onClick={() =>
                  run(
                    'rate',
                    async () => {
                      await submitMentorRating(request.id, ratingScore, happened, ratingNote);
                      setRated(true);
                    },
                    happened ? 'Rating recorded — thank you.' : 'Reported. An admin will look at this seat.'
                  )
                }
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#173B70] px-3.5 py-2 text-[12.5px] font-bold text-white disabled:opacity-60"
              >
                {busy === 'rate' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Submit
              </button>
            </>
          )}
        </div>
      ) : null}

      {request.mentor_note ? (
        <p className="mt-3 rounded-xl bg-[#F5F7FA] p-3 text-[13px] leading-relaxed text-[#33445C]">
          <strong className="font-bold">Tutor note: </strong>
          {request.mentor_note}
        </p>
      ) : null}

      {canManage ? (
        <p className="mt-3 text-[12.5px] text-[#5F7087]">
          <strong className="font-semibold text-[#33445C]">
            {request.learner_name || request.learner_email || 'A learner'}
          </strong>
          {request.learner_email ? ` · ${request.learner_email}` : ''} asked for:{' '}
          <em>{request.preferred_window}</em>
        </p>
      ) : (
        <p className="mt-3 text-[12.5px] text-[#5F7087]">
          You asked for: <em>{request.preferred_window}</em>
        </p>
      )}

      {/* Learner: record the transfer */}
      {request.status === 'awaiting_payment' && (
        <div className="mt-4 rounded-xl border border-[#F0D38C] bg-[#FEF9EC] p-4">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#734A00]">
            <Banknote className="h-4 w-4" aria-hidden="true" /> Pay {naira(request.amount_ng)} to confirm this slot
          </div>
          <PayoutDetails
            payout={payout}
            mentorName={request.mentor_name}
            amountLabel={naira(request.amount_ng)}
            onShowToast={onShowToast}
          />
          <p className="mt-2 text-[12.5px] leading-relaxed text-[#4A3A16]">{PAYMENT.note}</p>
          <label
            htmlFor={`ref-${request.id}`}
            className="mt-3 block text-[12px] font-bold uppercase tracking-wide text-[#734A00]"
          >
            Transfer reference
          </label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <input
              id={`ref-${request.id}`}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. 4021338871 or TRF-889201"
              className="w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
            />
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                run(
                  'ref',
                  () => markPaymentSent(request.id, reference),
                  'Payment reference recorded — a tutor will confirm it shortly.'
                )
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-bold text-white disabled:opacity-60"
            >
              {busy === 'ref' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              I have paid
            </button>
          </div>
        </div>
      )}

      {request.payment_reference ? (
        <p className="mt-3 text-[12.5px] text-[#475870]">
          {canManage ? 'Transfer reference given by the learner: ' : 'Reference recorded: '}
          <strong className="tnum font-semibold">{request.payment_reference}</strong>
        </p>
      ) : null}

      {/* Mentor controls: only the mentor holding this seat, or an administrator */}
      {canManage && request.status !== 'completed' && request.status !== 'cancelled' && (
        <div className="mt-4 rounded-xl border border-[#C9D8EC] bg-[#F7FAFE] p-4">
          <div className="flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-wide text-[#173B70]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Check your bank, then confirm
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <input
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              placeholder="2027-01-08T17:00"
              aria-label="Session date and time"
              className="rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#173B70]"
            />
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="Meeting link"
              aria-label="Meeting link"
              className="rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#173B70]"
            />
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note to the learner"
              aria-label="Note to the learner"
              className="rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#173B70]"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                run(
                  'confirm',
                  () =>
                    staffUpdateRequest(request.id, {
                      status: 'confirmed',
                      scheduledFor: when ? new Date(when).toISOString() : undefined,
                      meetingLink: link,
                      mentorNote: note,
                    }),
                  'Request confirmed and the learner can see the session details.'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E7C4A] px-3.5 py-2 text-[12.5px] font-bold text-white disabled:opacity-60"
            >
              Confirm & book
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                run(
                  'complete',
                  () => staffUpdateRequest(request.id, { status: 'completed', mentorNote: note || undefined }),
                  'Marked completed.'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9D8EC] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#173B70] disabled:opacity-60"
            >
              Mark completed
            </button>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() =>
                run(
                  'cancel',
                  () => staffUpdateRequest(request.id, { status: 'cancelled', mentorNote: note || undefined }),
                  'Request cancelled.'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3C7C3] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#9A1D13] disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!canManage && (request.status === 'awaiting_payment' || request.status === 'payment_sent') && (
        <button
          type="button"
          disabled={busy !== null}
          onClick={() =>
            run('cancel', () => cancelMyRequest(request.id), 'Request cancelled — nothing further is owed.')
          }
          className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#9A1D13] underline underline-offset-2"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" /> Cancel this request
        </button>
      )}

      {error ? (
        <p role="alert" className="mt-3 flex items-start gap-1.5 text-[12.5px] font-semibold text-[#9A1D13]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {error}
        </p>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export const MentorshipView: React.FC<MentorshipViewProps> = ({
  state,
  onShowToast,
  directory,
  onOpenLesson,
}) => {
  const { account } = useAuth();
  const roles = account?.roles ?? ['learner'];
  const isAdmin = roles.includes('admin');
  const legacyStaff = isAdmin || roles.includes('tutor');

  const [mine, setMine] = useState<MentorshipRequest[]>([]);
  /** deals the caller may act on: their own seat's deals as a mentor, or every deal as an admin */
  const [book, setBook] = useState<MentorshipRequest[]>([]);
  const [payouts, setPayouts] = useState<Record<string, MentorPayout>>({});
  /** Sessions delivered, average score, no-shows — shown before anybody pays. */
  const [records, setRecords] = useState<Record<string, MentorRecord>>({});
  const [seats, setSeats] = useState<MentorSeat[]>([]);
  /** the mentor seat this account holds, if any */
  const [seatMentorId, setSeatMentorId] = useState<string | null>(null);
  /** false until the mentor-seat migration has run on the database */
  const [seatsEnabled, setSeatsEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  /** Kept only as a fallback record id; the money and title come from the tutor. */
  const packageId = 'tutor-offer';
  const [mentorId, setMentorId] = useState<string>(MENTORS[0].id);

  // With no directory (signed out of the backend) the roster alone is still shown.
  const emptyDirectory = useMemo(() => buildTutorDirectory({ published: [] }), []);
  const fromLessons = directory?.fromLessons ?? [];
  const rosterOnly = directory?.rosterOnly ?? emptyDirectory.rosterOnly;

  /** The pathways this learner has joined — the only ones a tutor may be booked for. */
  const pathwayScope = useMemo(
    () => state.pathways.filter((p) => p.enrolled).map((p) => p.title),
    [state.pathways]
  );

  /**
   * Strict scoping: a tutor is only offered when they teach a pathway this learner
   * is on. Nobody outside those pathways is listed, and nobody can be booked by
   * asking nicely — there is no "show everyone" switch any more.
   */
  const samePathway = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const onMyPathways = (t: DirectoryTutor) =>
    pathwayScope.some((mine) => t.pathwayTitles.some((theirs) => samePathway(mine, theirs)));

  const myLessonTutors = pathwayScope.length ? fromLessons.filter(onMyPathways) : [];
  const myRosterTutors = pathwayScope.length ? rosterOnly.filter(onMyPathways) : [];

  /**
   * The last gate: you may only book a tutor whose free lesson you have actually
   * finished. Watching is free, so the trust goes one way — see them teach first,
   * then ask for their time. Tutors you have not watched stay visible with their
   * lesson beside them, never as a name you can pay.
   */
  const hasWatched = (t: DirectoryTutor) => t.watchedCount > 0;
  const readyTutors = myLessonTutors.filter(hasWatched);
  const lockedLessonTutors = myLessonTutors.filter((t) => !hasWatched(t));
  /** Roster tutors with no free lesson yet cannot be unlocked, so they never book. */
  const lockedRosterTutors = myRosterTutors.filter((t) => !hasWatched(t));

  const bookableTutors = readyTutors;
  const bookableIds = bookableTutors.map((t) => t.id);

  // Selection rules: by default the tutor from the lesson you can watch is picked,
  // because that is the person you have already seen teach. A learner's own choice
  // is never taken away from them, and an out-of-pathway id can never survive.
  const [selectionTouched, setSelectionTouched] = useState(false);
  useEffect(() => {
    if (bookableIds.length === 0) return;
    if (!selectionTouched || !bookableIds.includes(mentorId)) {
      setMentorId(bookableIds[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookableIds.join('|'), selectionTouched]);

  const selectedTutor: DirectoryTutor | undefined = bookableTutors.find((t) => t.id === mentorId);

  const [goal, setGoal] = useState('');
  const [preferred, setPreferred] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const enrolledTitles = useMemo(
    () => state.pathways.filter((p) => p.enrolled).map((p) => p.title),
    [state.pathways]
  );
  const [pathwayTitle, setPathwayTitle] = useState<string>('');

  const refresh = useCallback(async () => {
    if (!account) return;
    setLoadError(null);
    try {
      const probe = await myMentorSeat();
      setSeatsEnabled(probe.ready);
      setSeatMentorId(probe.seat);

      const mineRows = await listMyRequests(account.id);
      setMine(mineRows);

      // Bank details: only for mentors this account may see — their own seat and
      // any mentor they have a live request with. Row level security decides.
      const mentorIds = mineRows.map((r) => r.mentor_id);
      if (probe.seat) mentorIds.push(probe.seat);
      setPayouts(probe.ready ? await listMentorPayouts(mentorIds) : {});
      setRecords(await mentorPublicRecord().catch(() => ({})));

      if (probe.ready && (probe.seat || isAdmin)) {
        setBook(await listMentorBook());
      } else if (!probe.ready && legacyStaff) {
        // Older database without mentor seats: keep the previous behaviour.
        setBook(await listMentorshipQueue());
      } else {
        setBook([]);
      }

      setSeats(probe.ready && isAdmin ? await mentorSeatDirectory() : []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load your tutor sessions.');
    } finally {
      setLoading(false);
    }
  }, [account, isAdmin, legacyStaff]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const activeRequest = mine.find((r) => r.status !== 'cancelled');
  const offerSummary = selectedTutor
    ? selectedTutor.priceNg > 0
      ? `${selectedTutor.sessionMinutes}-minute session · ₦${selectedTutor.priceNg.toLocaleString(
          'en-NG'
        )} · set by ${selectedTutor.name}`
      : `${selectedTutor.name} has not set a price for one-to-one time`
    : 'Choose a tutor below.';

  const canManage = (r: MentorshipRequest) =>
    isAdmin || (seatsEnabled && Boolean(seatMentorId) && r.mentor_id === seatMentorId);
  const canSeeDesk = seatsEnabled ? isAdmin || Boolean(seatMentorId) : legacyStaff;
  const deskOrder: Record<string, number> = {
    payment_sent: 0,
    awaiting_payment: 1,
    confirmed: 2,
    completed: 3,
    cancelled: 4,
  };
  const deskRows = book
    .filter((r) => (seatsEnabled && !isAdmin ? r.mentor_id === seatMentorId : true))
    .slice()
    .sort((a, b) => (deskOrder[a.status] ?? 9) - (deskOrder[b.status] ?? 9));
  const openCount = deskRows.filter((r) => r.status !== 'cancelled' && r.status !== 'completed').length;
  const seatName = seatMentorId ? MENTOR_BY_ID[seatMentorId]?.name ?? seatMentorId : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    if (!selectedTutor || !bookableIds.includes(selectedTutor.id)) {
      setFormError('Pick a tutor who teaches a pathway you are on, after you have watched their free lesson.');
      return;
    }
    if (selectedTutor.watchedCount < 1) {
      setFormError('Watch their free lesson first — 60% of the video unlocks them — then you can book.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const created = await createMentorshipRequest({
        learnerId: account.id,
        learnerName: account.fullName,
        learnerEmail: account.email,
        packageId,
        offer: selectedTutor
          ? {
              title: `${selectedTutor.sessionMinutes}-minute one-to-one with ${selectedTutor.name}`,
              priceNg: selectedTutor.priceNg,
              minutes: selectedTutor.sessionMinutes,
              includes: selectedTutor.offerIncludes,
              availability: selectedTutor.offerAvailability,
            }
          : undefined,
        mentorId,
        mentorName: selectedTutor?.name,
        pathwayTitle,
        goal,
        preferredWindow: preferred.trim() || 'Flexible — suggest a time that works',
      });
      setMine((prev) => [created, ...prev]);
      setGoal('');
      setPreferred('');
      onShowToast('Request sent. The next step is payment — it is on your request card.');
      // The payout details only become readable once this request exists, so
      // re-read them now instead of leaving the payment card empty until reload.
      await refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'That did not go through. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderTutor = (t: DirectoryTutor, lockedReason?: string) => {
    const selected = t.id === mentorId;
    const locked = Boolean(lockedReason);
    const rec = records[t.id];
    return (
      <div
        key={t.id}
        className={`flex h-full flex-col rounded-2xl border p-4 transition-colors ${
          locked
            ? 'border-dashed border-[#DFE6EF] bg-[#FBFCFE]'
            : selected
            ? 'border-[#173B70] bg-[#F7FAFE] ring-2 ring-[#173B70]/15'
            : 'border-[#DFE6EF] bg-white hover:border-[#C9D8EC]'
        }`}
      >
        <button
          type="button"
          disabled={locked}
          onClick={() => {
            setMentorId(t.id);
            setSelectionTouched(true);
          }}
          aria-pressed={selected}
          className={`flex w-full gap-3 text-left ${locked ? 'cursor-default' : ''}`}
        >
          <img
            src={t.avatar}
            alt=""
            className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#EBF1F8]"
          />
          <div className="min-w-0">
            <h3 className="text-[14px] font-bold text-[#172B4D]">{t.name}</h3>
            {t.city ? (
              <p className="text-[11.5px] font-semibold text-[#5F7087]">{t.city}</p>
            ) : null}
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#33445C]">{t.focus}</p>
            {t.lessonCount > 0 ? (
              <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                <span className="rounded-full bg-[#E7F1F2] px-2 py-0.5 text-[#06636D]">
                  {t.lessonCount} free lesson{t.lessonCount === 1 ? '' : 's'}
                </span>
                {t.watchedCount > 0 ? (
                  <span className="rounded-full bg-[#E7F4ED] px-2 py-0.5 text-[#115E38]">
                    You finished {t.watchedCount}
                  </span>
                ) : null}
              </p>
            ) : null}
            {t.sampleLessonTitle ? (
              <p className="mt-1 line-clamp-2 text-[11.5px] italic text-[#5F7087]">
                &ldquo;{t.sampleLessonTitle}&rdquo;
              </p>
            ) : null}
            {t.availability ? (
              <p className="mt-1.5 text-[11.5px] font-semibold text-[#06636D]">{t.availability}</p>
            ) : null}
            {t.pathwayTitles.length > 0 ? (
              <p className="mt-1.5 flex flex-wrap gap-1">
                {t.pathwayTitles.slice(0, 2).map((title) => (
                  <span
                    key={title}
                    className="rounded-full bg-[#EBF1F8] px-2 py-0.5 text-[10.5px] font-semibold text-[#173B70]"
                  >
                    {title}
                  </span>
                ))}
              </p>
            ) : null}
            {t.languages.length > 0 ? (
              <p className="mt-1 text-[11.5px] text-[#5F7087]">Speaks {t.languages.join(', ')}</p>
            ) : null}
            {rec ? (
              <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                <span className="rounded-full bg-[#EBF1F8] px-2 py-0.5 text-[#173B70]">
                  {(rec.sessions_delivered ?? 0) === 0
                    ? 'New on SkillBridge'
                    : `${rec.sessions_delivered} session${rec.sessions_delivered === 1 ? '' : 's'} delivered`}
                </span>
                {rec.average_score !== null && rec.average_score !== undefined ? (
                  <span className="rounded-full bg-[#E7F4ED] px-2 py-0.5 text-[#115E38]">
                    ★ {rec.average_score}/5
                  </span>
                ) : null}
                {rec.no_shows > 0 ? (
                  <span className="rounded-full bg-[#FDECEB] px-2 py-0.5 text-[#9A1D13]">
                    {rec.no_shows} no-show{rec.no_shows === 1 ? '' : 's'}
                  </span>
                ) : null}
                {rec.suspended ? (
                  <span className="rounded-full bg-[#FDECEB] px-2 py-0.5 text-[#9A1D13]">Paused</span>
                ) : null}
              </p>
            ) : null}
          </div>
        </button>
        {lockedReason ? (
          <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] font-semibold text-[#8A5A00]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {lockedReason}
          </p>
        ) : (
          <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] font-semibold text-[#115E38]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {t.watchedLessonTitles[0]
              ? `You finished “${t.watchedLessonTitles[0].slice(0, 46)}${t.watchedLessonTitles[0].length > 46 ? '…' : ''}” — you can book`
              : 'You have watched their lesson — you can book'}
          </p>
        )}
        {t.sampleLessonId && onOpenLesson ? (
          <button
            type="button"
            onClick={() => onOpenLesson(t.sampleLessonId as string)}
            className="mt-2 inline-flex items-center gap-1.5 self-start text-[11.5px] font-bold text-[#06636D] underline underline-offset-2"
          >
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {t.watchedCount > 0 ? 'Watch their lesson again' : 'Watch their free lesson'}
          </button>
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-[#DFE6EF] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#06636D]">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" /> Tutor sessions
            </div>
            <h1 className="mt-2 text-[26px] font-bold leading-tight text-[#172B4D]">
              A tutor beside you, when you want one
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475870]">
              One-to-one sessions are the only paid part of SkillBridge. Every lesson, video, project and certificate stays
              free — you can finish a whole pathway without paying anything. Use this page when you want a
              second pair of eyes, a decision checked, or help getting hired.
            </p>
          </div>
          <div className="rounded-xl border border-[#B9DFCA] bg-[#F2FAF6] p-4 text-[12.5px] leading-relaxed text-[#115E38]">
            <div className="flex items-center gap-1.5 font-bold">
              <Lock className="h-4 w-4" aria-hidden="true" /> No card details here
            </div>
            <p className="mt-1 max-w-[250px]">
              You request a session, pay by bank transfer straight to your tutor’s own account, then record the
              reference. That tutor confirms it. No payment data is stored in this app.
            </p>
          </div>
        </div>
      </section>

      {loadError ? (
        <p role="alert" className="rounded-xl border border-[#F3C7C3] bg-[#FDECEB] p-3 text-[13px] font-semibold text-[#9A1D13]">
          {loadError}
        </p>
      ) : null}

      {/* Active request */}
      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#DFE6EF] bg-white p-5 text-[13px] font-semibold text-[#5F7087]">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking for your requests…
        </div>
      ) : activeRequest ? (
        <section className="space-y-3">
          <h2 className="text-[16px] font-bold text-[#172B4D]">Your request</h2>
          <RequestCard
            request={activeRequest}
            canManage={canManage(activeRequest)}
            payout={payouts[activeRequest.mentor_id] ?? null}
            onRefresh={() => void refresh()}
            onShowToast={onShowToast}
          />
        </section>
      ) : null}

      {/* Their offer — the tutor's own price, written by the tutor */}
      <section>
        <h2 className="text-[16px] font-bold text-[#172B4D]">1 · What your tutor is offering</h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#5F7087]">
          The price, the length and what is included come from your tutor — SkillBridge does not set
          them. Watching their free lesson stays free, always.
        </p>
        <div className="mt-3">
          {!selectedTutor ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#FAFBFD] p-5 text-[13px] text-[#5F7087]">
              Choose a tutor below and their own offer appears here.
            </div>
          ) : selectedTutor.priceNg > 0 ? (
            <article className="rounded-2xl border border-[#173B70] bg-[#F7FAFE] p-5 ring-2 ring-[#173B70]/10">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[11.5px] font-bold uppercase tracking-[0.05em] text-[#087F8C]">
                    {selectedTutor.name} · their own offer
                  </div>
                  <h3 className="text-[16.5px] font-bold text-[#172B4D]">
                    {selectedTutor.sessionMinutes}-minute one-to-one with {selectedTutor.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="tnum text-[22px] font-bold text-[#173B70]">
                    ₦{selectedTutor.priceNg.toLocaleString('en-NG')}
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#5F7087]">
                    set by the tutor
                  </div>
                </div>
              </div>
              {selectedTutor.offerIncludes.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-[12.5px] text-[#33445C]">
                  {selectedTutor.offerIncludes.map((line) => (
                    <li key={line} className="flex gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E7C4A]" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
              {selectedTutor.offerAvailability && (
                <p className="mt-3 text-[12px] font-semibold text-[#173B70]">
                  Available: {selectedTutor.offerAvailability}
                </p>
              )}
            </article>
          ) : (
            <div className="rounded-2xl border border-[#CFE3F5] bg-[#F1F7FE] p-5 text-[13px] text-[#173B70]">
              <strong>{selectedTutor.name} has not set a price.</strong> They teach their free
              lesson and take questions in the study rooms — no paid session is on offer from them
              yet. You can still watch the lesson and ask them there.
            </div>
          )}
        </div>
      </section>

      {/* Tutors — same pathway, and only bookable once you have finished their lesson */}
      <section>
        <h2 className="text-[16px] font-bold text-[#172B4D]">2 · Choose your tutor</h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#5F7087]">
          {pathwayScope.length > 0
            ? `Only tutors who teach ${pathwayScope.slice(0, 2).join(' or ')}${pathwayScope.length > 2 ? ` and ${pathwayScope.length - 2} more` : ''} appear here — and you can book one only after you have finished their free lesson. Watching costs nothing; it is how you know what you are paying for.`
            : 'Join a pathway and the tutors who teach it appear here. Nothing is offered outside your own pathways.'}
        </p>

        {bookableTutors.length > 0 ? (
          <>
            <h3 className="mt-4 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#115E38]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Ready to book — you have watched their lesson
            </h3>
            <div className="mt-2 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {bookableTutors.map((t) => renderTutor(t))}
            </div>
          </>
        ) : null}

        {lockedLessonTutors.length > 0 ? (
          <>
            <h3 className="mt-6 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#5F7087]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Watch their lesson to unlock a session
            </h3>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#5F7087]">
              Their free lesson is open to you right now. If it is a text lesson, the two-question
              recall check at the end is what unlocks the session — reading time alone is not enough.
            </p>
            <div className="mt-2 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {lockedLessonTutors.map((t) =>
                renderTutor(
                  t,
                  t.watchShare >= 1
                    ? `Lesson read — pass the two-question recall check to book ${t.name.split(' ')[0]}.`
                    : t.watchShare > 0
                    ? `${Math.round(t.watchShare * 100)}% watched — keep going and you can book ${t.name.split(' ')[0]}.`
                    : `Watch their lesson first — then you can book ${t.name.split(' ')[0]}.`
                )
              )}
            </div>
          </>
        ) : null}

        {lockedRosterTutors.length > 0 ? (
          <>
            <h3 className="mt-6 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#5F7087]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Not booking yet — no free lesson to watch
            </h3>
            <div className="mt-2 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {lockedRosterTutors.map((t) =>
                renderTutor(t, `${t.name.split(' ')[0]} has not published a free lesson yet, so there is nothing of theirs to watch first.`)
              )}
            </div>
          </>
        ) : null}

        {myLessonTutors.length === 0 && myRosterTutors.length === 0 ? (
          <div className="mt-3 rounded-xl border border-[#C9D8EC] bg-[#F7FAFE] p-4">
            <p className="text-[13px] font-bold text-[#173B70]">
              {pathwayScope.length > 0 ? 'No tutor teaches your pathways yet' : 'Join a pathway first'}
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#33445C]">
              {pathwayScope.length > 0
                ? 'As soon as a tutor publishes a free lesson on your pathway, they appear here with the lesson beside them. Every lesson stays free in the meantime — nothing about your learning is waiting on this.'
                : 'Tutor sessions are attached to a pathway, because the whole point is a tutor who knows the work you are doing. Open Pathways, join the one you want, and come back — the tutors who teach it will be here.'}
            </p>
          </div>
        ) : null}
      </section>

      {/* Request form — only exists when there is a tutor on this learner's pathway */}
      {bookableTutors.length === 0 && lockedLessonTutors.length > 0 ? (
        <section className="rounded-2xl border border-[#F3E0B5] bg-[#FDF8EB] p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#4A3A16]">
            <Lock className="h-4 w-4" aria-hidden="true" /> One lesson first, then you can book
          </h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4A3A16]">
            {lockedLessonTutors.length === 1
              ? `${lockedLessonTutors[0].name} teaches on your pathway.`
              : `${lockedLessonTutors.length} tutors teach on your pathway.`}{' '}
            Open the free lesson above and watch it — the request form unlocks at 60% of the video, and the meter under
            the player shows exactly how far you are. Nothing is charged for the lesson, and there is nothing to pay
            until you and a tutor agree a session.
          </p>
        </section>
      ) : null}

      {bookableTutors.length > 0 ? (
      <section className="rounded-2xl border border-[#DFE6EF] bg-white p-6">
        <h2 className="text-[16px] font-bold text-[#172B4D]">3 · Tell {selectedTutor?.name ?? 'your tutor'} what you need</h2>
        <p className="mt-1 text-[12.5px] text-[#5F7087]">
          {offerSummary}
        </p>

        <form onSubmit={submit} className="mt-4 grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="mentor-goal" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
                What do you want from this?
              </label>
              <textarea
                id="mentor-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                rows={4}
                placeholder="Be specific: “I have finished Module 3 and my portfolio has two pieces. I want help deciding whether to add a third or start applying.”"
                className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] leading-relaxed text-[#172B4D] outline-none focus:border-[#173B70]"
              />
              <p className="mt-1 text-[11.5px] text-[#5F7087]">{goal.trim().length}/20 characters minimum</p>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="mentor-pathway" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
                  Pathway this is about (optional)
                </label>
                <select
                  id="mentor-pathway"
                  value={pathwayTitle}
                  onChange={(e) => setPathwayTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
                >
                  <option value="">Not pathway-specific</option>
                  {(enrolledTitles.length ? enrolledTitles : state.pathways.map((p) => p.title)).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mentor-when" className="block text-[12px] font-bold uppercase tracking-wide text-[#5F7087]">
                  When suits you?
                </label>
                <input
                  id="mentor-when"
                  value={preferred}
                  onChange={(e) => setPreferred(e.target.value)}
                  placeholder="e.g. weekday evenings after 18:00 WAT"
                  className="mt-1 w-full rounded-xl border border-[#D9DEE6] bg-white px-3 py-2 text-[13.5px] text-[#172B4D] outline-none focus:border-[#173B70]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[13.5px] font-bold text-white disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Request this session
            </button>
            <p className="text-[12px] text-[#5F7087]">
              Nothing is charged here. You get transfer details on your request card, and a tutor confirms
              within 24 hours.
            </p>
          </div>

          {formError ? (
            <p role="alert" className="flex items-start gap-1.5 rounded-xl bg-[#FDECEB] p-3 text-[12.5px] font-semibold text-[#9A1D13]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {formError}
            </p>
          ) : null}
        </form>
      </section>
      ) : null}

      {/* Honest risk note: the money goes to a person, not to us */}
      <section className="rounded-2xl border border-[#F0D38C] bg-[#FEF9EC] p-5">
        <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#734A00]">
          <AlertCircle className="h-4 w-4" aria-hidden="true" /> Before you send anyone money, read this
        </div>
        <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-[#4A3A16]">
          Your payment goes into the tutor&rsquo;s own bank account. SkillBridge never holds it, so we cannot reverse a
          transfer — that is the honest trade-off of paying a tutor directly instead of through us. What we do
          instead:
        </p>
        <ul className="mt-2 grid gap-1.5 text-[12.5px] leading-relaxed text-[#4A3A16] md:grid-cols-2">
          <li>• The account name must be the tutor&rsquo;s own name. The app refuses anything else.</li>
          <li>• Changing the account later puts the seat under review, and learners cannot pay until the SkillBridge team clears it.</li>
          <li>• You see their record first: sessions delivered, average score, and any no-shows.</li>
          <li>• Two &ldquo;it did not happen&rdquo; reports pause that tutor&rsquo;s seat until the SkillBridge team reviews it.</li>
        </ul>
        <p className="mt-2 text-[12px] font-semibold leading-relaxed text-[#734A00]">
          Only ever pay the account printed inside your own request card. If anyone messages you with different bank
          details, do not pay it — report it and we will release the seat.
        </p>
      </section>

      {/* The deal, in plain words */}
      <section className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#DFE6EF] bg-white p-4">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#172B4D]">
            <ShieldCheck className="h-4 w-4 text-[#0E7C4A]" aria-hidden="true" /> Nothing hidden
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#475870]">
            Prices are shown in naira before you request anything. You are never asked for card details inside
            SkillBridge.
          </p>
        </div>
        <div className="rounded-2xl border border-[#DFE6EF] bg-white p-4">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#172B4D]">
            <Clock className="h-4 w-4 text-[#087F8C]" aria-hidden="true" /> Rescheduling
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#475870]">
            Move a session with at least 24 hours notice and it carries over. A missed session without notice is
            not refunded — tutors hold that hour for you.
          </p>
        </div>
        <div className="rounded-2xl border border-[#DFE6EF] bg-white p-4">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#172B4D]">
            <MessageCircle className="h-4 w-4 text-[#173B70]" aria-hidden="true" /> Paying is optional
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#475870]">
            Free study rooms, peer critique and tutor feedback on projects stay exactly as they are. Tutor sessions
            just buys someone’s focused time.
          </p>
        </div>
      </section>

      {/* Mentor desk — the mentor whose deals these are, and administrators */}
      {canSeeDesk ? (
        <section className="space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold text-[#172B4D]">
                {seatName
                  ? isAdmin
                    ? `Tutor desk · ${seatName} + every tutor`
                    : `Tutor desk · ${seatName}`
                  : 'Tutor desk · every tutor'}
              </h2>
              <StatusBadge tone="teal" icon="shield" label={`${openCount} open`} />
              {seatName ? <StatusBadge tone="navy" icon="check" label="Your seat" /> : null}
            </div>
            <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-[#5F7087]">
              {seatName && !isAdmin
                ? 'These are your own deals. When a learner records a transfer, check your bank account, then confirm and book the slot. Nobody else can see this money.'
                : seatName && isAdmin
                ? `You hold the ${seatName} seat and you oversee every tutor, so every tutor’s sessions are listed here. The ones addressed to ${seatName} are yours to confirm.`
                : 'Every tutor’s sessions in one place, for oversight. A tutor only ever sees the sessions where they hold the seat.'}
            </p>
          </div>

          <MoneySummary rows={deskRows} combined={isAdmin} />

          {seatMentorId ? (
            <PayoutForm
              mentorId={seatMentorId}
              payout={payouts[seatMentorId] ?? null}
              onSaved={(saved) => setPayouts((prev) => ({ ...prev, [saved.mentor_id]: saved }))}
              onShowToast={onShowToast}
            />
          ) : null}

          {isAdmin && seatsEnabled ? (
            <SeatDirectory seats={seats} onChanged={() => void refresh()} onShowToast={onShowToast} />
          ) : null}

          <div className="space-y-3">
            {deskRows.length === 0 ? (
              <p className="rounded-2xl border border-[#DFE6EF] bg-white p-4 text-[13px] text-[#5F7087]">
                Nothing here yet. New requests land on this desk the moment a learner books.
              </p>
            ) : (
              deskRows.map((r) => (
                <RequestCard
                  key={r.id}
                  request={r}
                  canManage={canManage(r)}
                  payout={null}
                  onRefresh={() => void refresh()}
                  onShowToast={onShowToast}
                />
              ))
            )}
          </div>
        </section>
      ) : null}

      {/* History */}
      {mine.length > 0 ? (
        <section>
          <h2 className="text-[16px] font-bold text-[#172B4D]">Your tutor session history</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-[#DFE6EF] bg-white">
            <table className="w-full text-left text-[12.5px]">
              <thead className="bg-[#F5F7FA] text-[11px] uppercase tracking-wide text-[#5F7087]">
                <tr>
                  <th className="px-4 py-2 font-bold">Package</th>
                  <th className="px-4 py-2 font-bold">Tutor</th>
                  <th className="px-4 py-2 font-bold">Amount</th>
                  <th className="px-4 py-2 font-bold">Status</th>
                  <th className="px-4 py-2 font-bold">Requested</th>
                </tr>
              </thead>
              <tbody>
                {mine.map((r) => (
                  <tr key={r.id} className="border-t border-[#EEF2F7]">
                    <td className="px-4 py-2 font-semibold text-[#172B4D]">{r.package_title}</td>
                    <td className="px-4 py-2 text-[#33445C]">{r.mentor_name}</td>
                    <td className="tnum px-4 py-2 text-[#33445C]">{naira(r.amount_ng)}</td>
                    <td className="px-4 py-2">
                      <StatusBadge
                        tone={statusTone[r.status]}
                        icon={statusIcon[r.status]}
                        label={STATUS_COPY[r.status].label}
                      />
                    </td>
                    <td className="px-4 py-2 text-[#5F7087]">
                      {new Date(r.created_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <p className="flex items-start gap-1.5 pb-2 text-[11.5px] leading-relaxed text-[#5F7087]">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        A tutor session does not include a job guarantee, a certificate of employment or an accredited qualification.
        What it includes is a professional’s time and an honest answer.
      </p>
    </div>
  );
};
