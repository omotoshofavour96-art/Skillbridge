import { supabase, isBackendConfigured } from '../lib/supabase';
import { MentorshipRequest, MentorshipStatus } from '../types';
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
  mentorId: string;
  pathwayTitle: string;
  goal: string;
  preferredWindow: string;
}

function require_backend(): void {
  if (!isBackendConfigured) {
    throw new Error('Mentorship needs the account service. Check your connection and try again.');
  }
}

export async function createMentorshipRequest(input: NewRequestInput): Promise<MentorshipRequest> {
  require_backend();
  const pack = PACKAGE_BY_ID[input.packageId];
  const mentor = MENTOR_BY_ID[input.mentorId];
  if (!pack) throw new Error('Choose a mentorship package first.');
  if (!mentor) throw new Error('Choose a mentor first.');
  if (input.goal.trim().length < 20) {
    throw new Error('Tell your mentor a little more — at least one full sentence about what you want from the session.');
  }

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      learner_id: input.learnerId,
      learner_name: input.learnerName,
      learner_email: input.learnerEmail,
      package_id: pack.id,
      package_title: pack.title,
      amount_ng: pack.priceNg,
      mentor_id: mentor.id,
      mentor_name: mentor.name,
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
    help: 'Transfer the session fee, then record your reference below so a mentor can match it.',
  },
  payment_sent: {
    label: 'Payment recorded',
    help: 'Your reference is with the mentor team. Confirmation usually lands within 24 hours, Monday to Saturday.',
  },
  confirmed: {
    label: 'Confirmed',
    help: 'Your session is booked. The date and joining link are on this card.',
  },
  completed: {
    label: 'Completed',
    help: 'Session delivered. Your mentor note stays here for reference.',
  },
  cancelled: {
    label: 'Cancelled',
    help: 'This request was cancelled and nothing further is owed.',
  },
};
