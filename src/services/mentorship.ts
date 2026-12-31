import { supabase, isBackendConfigured } from '../lib/supabase';
import { MentorshipRequest, MentorshipStatus, MentorPayout, MentorSeat, MentorRecord } from '../types';
import { PACKAGE_BY_ID, MENTOR_BY_ID } from '../data/mentorship';

/**
 * Mentorship request storage.
 *
 * Rows live in public.mentorship_requests and are protected by row-level
 * security: a learner sees and edits only their own request, and only a mentor
 * or admin account can move one to 'confirmed' or 'completed'. The browser
 * never holds a service key, so the database — not this file — is the guard.
 */

const TABLE = 'mentorship_requests';

const SELECT = 'id, learner_id, learner_name, learner_email, package_id, package_title, amount_ng, mentor_id, mentor_name, pathway_title, goal, preferred_window, status, payment_reference, scheduled_for, meeting_link, mentor_note, created_at, updated_at';

export interface NewRequestInput {
  learnerId: string;
  learnerName: string;
  learnerEmail: string;
  packageId: string;
  /** The tutor's own offer. When present it replaces the fixed catalogue. */
  offer?: {
    title: string;
    priceNg: number;
    minutes: number;
    includes: string[];
    availability: string;
  };
  mentorId: string;
  /** The tutor's name as the learner saw it. Needed for tutors who are not on the roster. */
  mentorName?: string;
  pathwayTitle: string;
  goal: string;
  preferredWindow: string;
}

function require_backend(): void {
  if (!isBackendConfigured) {
    throw new Error('Tutor sessions need the account service. Check your connection and try again.');
  }
}

export async function createMentorshipRequest(input: NewRequestInput): Promise<MentorshipRequest> {
  require_backend();
  const pack = PACKAGE_BY_ID[input.packageId];
  const mentor = MENTOR_BY_ID[input.mentorId];
  // A tutor's own offer wins over anything SkillBridge wrote: the tutor is the
  // one selling their time, so the title and the amount are theirs.
  const offerTitle = input.offer?.title?.trim();
  const offerPrice = input.offer?.priceNg ?? 0;
  // A tutor who published a free lesson is bookable even though they are not on
  // the built-in roster, so their name travels with the request.
  const mentorName = mentor?.name ?? input.mentorName?.trim();
  const mentorId = mentor?.id ?? input.mentorId.trim();
  if (!input.offer && !pack) throw new Error('Choose a session first.');
  if (input.offer && (!offerTitle || offerPrice <= 0)) {
    throw new Error('This tutor has not set a price for one-to-one time yet.');
  }
  if (!mentorName || !mentorId) throw new Error('Choose a tutor first.');
  if (input.goal.trim().length < 20) {
    throw new Error('Tell your tutor a little more — at least one full sentence about what you want from the session.');
  }

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      learner_id: input.learnerId,
      learner_name: input.learnerName,
      learner_email: input.learnerEmail,
      package_id: input.offer ? `${input.packageId}:${input.offer.minutes}` : pack!.id,
      package_title: input.offer ? offerTitle! : pack!.title,
      amount_ng: input.offer ? offerPrice : pack!.priceNg,
      mentor_id: mentorId,
      mentor_name: mentorName,
      pathway_title: input.pathwayTitle,
      goal: input.goal.trim(),
      preferred_window: input.preferredWindow,
      status: 'awaiting_payment' as MentorshipStatus,
    })
    .select(SELECT)
    .single();

  if (error) throw new Error(error.message);
  return data as MentorshipRequest;
}

export async function listMyRequests(learnerId: string): Promise<MentorshipRequest[]> {
  if (!isBackendConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(SELECT)
    .eq('learner_id', learnerId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as MentorshipRequest[];
}

/** Staff queue. A learner calling this only ever receives their own rows (RLS). */
export async function listMentorshipQueue(): Promise<MentorshipRequest[]> {
  if (!isBackendConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(SELECT)
    .in('status', ['awaiting_payment', 'payment_sent', 'confirmed'])
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw new Error(error.message);
  return (data ?? []) as MentorshipRequest[];
}

export async function markPaymentSent(id: string, reference: string): Promise<MentorshipRequest> {
  require_backend();
  const trimmed = reference.trim();
  if (trimmed.length < 4) {
    throw new Error('Paste the transfer reference or the last digits of the payment so it can be matched.');
  }
  const { data, error } = await supabase
    .from(TABLE)
    .update({ status: 'payment_sent' as MentorshipStatus, payment_reference: trimmed })
    .eq('id', id)
    .select(SELECT)
    .single();

  if (error) throw new Error(error.message);
  return data as MentorshipRequest;
}

export async function cancelMyRequest(id: string): Promise<MentorshipRequest> {
  require_backend();
  const { data, error } = await supabase
    .from(TABLE)
    .update({ status: 'cancelled' as MentorshipStatus })
    .eq('id', id)
    .select(SELECT)
    .single();

  if (error) throw new Error(error.message);
  return data as MentorshipRequest;
}

export interface StaffDecision {
  status: Extract<MentorshipStatus, 'confirmed' | 'completed' | 'cancelled'>;
  scheduledFor?: string;
  meetingLink?: string;
  mentorNote?: string;
}

export async function staffUpdateRequest(id: string, decision: StaffDecision): Promise<MentorshipRequest> {
  require_backend();
  const patch: Record<string, unknown> = { status: decision.status };
  if (decision.scheduledFor) patch.scheduled_for = decision.scheduledFor;
  if (decision.meetingLink !== undefined) patch.meeting_link = decision.meetingLink.trim();
  if (decision.mentorNote !== undefined) patch.mentor_note = decision.mentorNote.trim();

  const { data, error } = await supabase
    .from(TABLE)
    .update(patch)
    .eq('id', id)
    .select(SELECT)
    .single();

  if (error) throw new Error(error.message);
  return data as MentorshipRequest;
}

export const STATUS_COPY: Record<MentorshipStatus, { label: string; help: string }> = {
  awaiting_payment: {
    label: 'Awaiting payment',
    help: 'Transfer the session fee, then record your reference below so your tutor can match it.',
  },
  payment_sent: {
    label: 'Payment recorded',
    help: 'Your reference is with the tutor team. Confirmation usually lands within 24 hours, Monday to Saturday.',
  },
  confirmed: {
    label: 'Confirmed',
    help: 'Your session is booked. The date and joining link are on this card.',
  },
  completed: {
    label: 'Completed',
    help: 'Session delivered. Your tutor note stays here for reference.',
  },
  cancelled: {
    label: 'Cancelled',
    help: 'This request was cancelled and nothing further is owed.',
  },
};

/* ------------------------------------------------------------------ */
/* Mentor seats and payout details                                     */
/*                                                                     */
/* One seat per mentor in public.mentor_profiles. An administrator     */
/* gives a seat to the mentor's own account; that account fills in the */
/* bank details learners pay into and sees the money for its own       */
/* deals. Bank details are readable only by the seat holder, an        */
/* administrator, and a learner who has a live request with that       */
/* mentor — row level security decides, not this file.                 */
/* ------------------------------------------------------------------ */

function isMissingObject(error: { code?: string | null; message?: string | null } | null): boolean {
  if (!error) return false;
  const code = error.code ?? '';
  const message = error.message ?? '';
  return (
    code === 'PGRST202' ||
    code === 'PGRST205' ||
    code === '42883' ||
    code === '42P01' ||
    /could not find the function|does not exist/i.test(message)
  );
}

export interface SeatProbe {
  /** false while the mentor-seat migration has not been applied to the database yet */
  ready: boolean;
  /** the seat this account holds, if any */
  seat: string | null;
}

export async function myMentorSeat(): Promise<SeatProbe> {
  if (!isBackendConfigured) return { ready: false, seat: null };
  const { data, error } = await supabase.rpc('my_mentor_seat');
  if (error) {
    if (isMissingObject(error)) return { ready: false, seat: null };
    throw new Error(error.message);
  }
  return { ready: true, seat: (data as string | null) ?? null };
}

/** Every request visible to the caller: their own deals as a mentor, or all of them as an admin. */
export async function listMentorBook(): Promise<MentorshipRequest[]> {
  if (!isBackendConfigured) return [];
  const { data, error } = await supabase
    .from(TABLE)
    .select(SELECT)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);
  return (data ?? []) as MentorshipRequest[];
}

const PAYOUT_COLUMNS = 'mentor_id, bank_name, account_name, account_number, payment_note';

/** Bank details for the mentors the caller is allowed to see (RLS filters the rest out). */
export async function listMentorPayouts(mentorIds: string[]): Promise<Record<string, MentorPayout>> {
  const unique = Array.from(new Set(mentorIds.filter(Boolean)));
  if (!isBackendConfigured || unique.length === 0) return {};
  const { data, error } = await supabase
    .from('mentor_profiles')
    .select(PAYOUT_COLUMNS)
    .in('mentor_id', unique);

  if (error) {
    if (isMissingObject(error)) return {};
    throw new Error(error.message);
  }
  const map: Record<string, MentorPayout> = {};
  (data ?? []).forEach((row) => {
    const payout = row as MentorPayout;
    map[payout.mentor_id] = payout;
  });
  return map;
}

export interface PayoutInput {
  bankName: string;
  accountName: string;
  accountNumber: string;
  paymentNote: string;
}

export function payoutIsUsable(payout: MentorPayout | null | undefined): boolean {
  return Boolean(payout && payout.bank_name.trim() && payout.account_number.trim());
}

export async function saveMentorPayout(mentorId: string, input: PayoutInput): Promise<MentorPayout> {
  require_backend();
  const bankName = input.bankName.trim();
  const accountName = input.accountName.trim();
  const accountNumber = input.accountNumber.replace(/\s+/g, '');
  const paymentNote = input.paymentNote.trim();

  if (bankName.length < 2) throw new Error('Enter the name of your bank, e.g. Guaranty Trust Bank.');
  if (accountName.length < 2) throw new Error('Enter the account name exactly as your bank shows it.');
  if (!/^[0-9]{6,20}$/.test(accountNumber)) {
    throw new Error('An account number is 6 to 20 digits with no letters or spaces.');
  }
  if (paymentNote.length > 200) throw new Error('Keep the payment note under 200 characters.');

  // Goes through the database, which checks that the account name is the
  // mentor's own name and re-flags the seat for review if the account changes.
  const { error } = await supabase.rpc('set_mentor_payout', {
    p_mentor_id: mentorId,
    p_bank_name: bankName,
    p_account_name: accountName,
    p_account_number: accountNumber,
    p_payment_note: paymentNote,
  });
  if (error) {
    if (isMissingObject(error)) throw new Error('Payout details are not switched on yet.');
    throw new Error(error.message);
  }

  const { data, error: readError } = await supabase
    .from('mentor_profiles')
    .select(PAYOUT_COLUMNS)
    .eq('mentor_id', mentorId)
    .single();
  if (readError) throw new Error(readError.message);
  return data as MentorPayout;
}

export async function mentorPublicRecord(): Promise<Record<string, MentorRecord>> {
  if (!isBackendConfigured) return {};
  const { data, error } = await supabase.rpc('mentor_public_record');
  if (error) {
    if (isMissingObject(error)) return {};
    throw new Error(error.message);
  }
  const map: Record<string, MentorRecord> = {};
  (data ?? []).forEach((row: unknown) => {
    const record = row as MentorRecord;
    map[record.mentor_id] = record;
  });
  return map;
}

export async function submitMentorRating(
  requestId: string,
  score: number,
  happened: boolean,
  comment: string
): Promise<void> {
  require_backend();
  const { error } = await supabase.rpc('submit_mentor_rating', {
    p_request_id: requestId,
    p_score: score,
    p_happened: happened,
    p_comment: comment,
  });
  if (error) {
    if (isMissingObject(error)) throw new Error('Ratings are not switched on yet.');
    throw new Error(error.message);
  }
}

export async function mentorSeatDirectory(): Promise<MentorSeat[]> {
  require_backend();
  const { data, error } = await supabase.rpc('mentor_seat_directory');
  if (error) {
    if (isMissingObject(error)) throw new Error('Tutor seats are not switched on yet.');
    throw new Error(error.message);
  }
  return (data ?? []) as MentorSeat[];
}

export async function assignMentorSeat(mentorId: string, email: string): Promise<void> {
  require_backend();
  if (!email.includes('@')) throw new Error('Enter the email the tutor signed up with.');
  const { error } = await supabase.rpc('assign_mentor_seat', {
    p_mentor_id: mentorId,
    p_email: email.trim(),
  });
  if (error) throw new Error(error.message);
}

export async function reviewMentorSeat(
  mentorId: string,
  approve: boolean,
  suspend: boolean
): Promise<void> {
  require_backend();
  const { error } = await supabase.rpc('admin_review_mentor_seat', {
    p_mentor_id: mentorId,
    p_approve: approve,
    p_suspend: suspend,
  });
  if (error) throw new Error(error.message);
}

export async function releaseMentorSeat(mentorId: string): Promise<void> {
  require_backend();
  const { error } = await supabase.rpc('release_mentor_seat', { p_mentor_id: mentorId });
  if (error) throw new Error(error.message);
}
