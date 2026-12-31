import { isBackendConfigured, supabase } from '../lib/supabase';
import { avatarDataUri } from '../utils/avatar';

/**
 * Community content written by people, not by us.
 *
 * Study rooms, the messages inside them, work posted for peer review and the
 * feedback on that work all live in Postgres, written by signed-in learners.
 * Nothing here is seeded, invented or pre-filled: if no one has posted, the
 * screen says so and invites the first person to start.
 */

export interface LiveRoom {
  id: string;
  authorName: string;
  pathwayTitle: string;
  title: string;
  topic: string;
  description: string;
  createdAt: string;
  mine: boolean;
  /** Closed rooms keep their thread readable but stop new posts. */
  closed: boolean;
}

export interface LiveMessage {
  id: string;
  roomId: string;
  authorName: string;
  roleLabel: string;
  body: string;
  helpfulCount: number;
  createdAt: string;
  mine: boolean;
  avatar: string;
}

export interface LiveFeedback {
  id: string;
  workId: string;
  authorName: string;
  strength: string;
  suggestion: string;
  question: string;
  createdAt: string;
  mine: boolean;
}

export interface LiveWork {
  id: string;
  authorName: string;
  pathwayTitle: string;
  title: string;
  summary: string;
  image: string;
  link: string;
  createdAt: string;
  mine: boolean;
  feedback: LiveFeedback[];
}

export type LiveResult<T> = { ok: true; data: T } | { ok: false; error: string };

const offline = <T,>(): LiveResult<T> => ({
  ok: false,
  error: 'Community needs a signed-in connection. Reconnect and try again.',
});

const shortStamp = (iso: string): string => {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const timeAgo = shortStamp;

async function me(): Promise<{ id: string; name: string; pathway: string } | null> {
  if (!isBackendConfigured) return null;
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, preferences')
    .eq('id', user.id)
    .maybeSingle();
  const pathwayIds: string[] =
    ((profile?.preferences as { pathwayIds?: string[] } | null)?.pathwayIds ?? []) || [];
  return {
    id: user.id,
    name: profile?.full_name?.trim() || user.email?.split('@')[0] || 'Learner',
    pathway: pathwayIds[0] ?? '',
  };
}

/* ---------------- study rooms ---------------- */

export async function loadRooms(): Promise<LiveResult<LiveRoom[]>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  const { data, error } = await supabase
    .from('study_rooms')
    .select('id, created_by, author_name, pathway_title, title, topic, description, created_at, closed')
    .order('created_at', { ascending: false })
    .limit(60);
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: (data ?? []).map((row) => ({
      id: row.id,
      authorName: row.author_name,
      pathwayTitle: row.pathway_title,
      title: row.title,
      topic: row.topic ?? '',
      description: row.description ?? '',
      createdAt: row.created_at,
      mine: who ? row.created_by === who.id : false,
      closed: Boolean(row.closed),
    })),
  };
}

export async function createRoom(input: {
  title: string;
  topic: string;
  description: string;
  pathwayTitle: string;
}): Promise<LiveResult<LiveRoom>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  if (!who) return offline();
  const { data, error } = await supabase
    .from('study_rooms')
    .insert({
      created_by: who.id,
      author_name: who.name,
      pathway_title: input.pathwayTitle || who.pathway || 'General',
      title: input.title.trim(),
      topic: input.topic.trim(),
      description: input.description.trim(),
    })
    .select('id, created_by, author_name, pathway_title, title, topic, description, created_at, closed')
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? 'Could not open the room.' };
  return {
    ok: true,
    data: {
      id: data.id,
      authorName: data.author_name,
      pathwayTitle: data.pathway_title,
      title: data.title,
      topic: data.topic ?? '',
      description: data.description ?? '',
      createdAt: data.created_at,
      mine: true,
      closed: Boolean(data.closed),
    },
  };
}

export async function loadMessages(roomId: string): Promise<LiveResult<LiveMessage[]>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  const { data, error } = await supabase
    .from('room_messages')
    .select('id, room_id, author_id, author_name, role_label, body, helpful_count, created_at')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: (data ?? []).map((row) => ({
      id: row.id,
      roomId: row.room_id,
      authorName: row.author_name,
      roleLabel: row.role_label ?? 'Learner',
      body: row.body,
      helpfulCount: row.helpful_count ?? 0,
      createdAt: row.created_at,
      mine: who ? row.author_id === who.id : false,
      avatar: avatarDataUri(row.author_name),
    })),
  };
}

export async function postMessage(input: {
  roomId: string;
  body: string;
  roleLabel: string;
}): Promise<LiveResult<LiveMessage>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  if (!who) return offline();
  const { data, error } = await supabase
    .from('room_messages')
    .insert({
      room_id: input.roomId,
      author_id: who.id,
      author_name: who.name,
      role_label: input.roleLabel,
      body: input.body.trim(),
    })
    .select('id, room_id, author_id, author_name, role_label, body, helpful_count, created_at')
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? 'Message was not sent.' };
  return {
    ok: true,
    data: {
      id: data.id,
      roomId: data.room_id,
      authorName: data.author_name,
      roleLabel: data.role_label ?? 'Learner',
      body: data.body,
      helpfulCount: data.helpful_count ?? 0,
      createdAt: data.created_at,
      mine: true,
      avatar: avatarDataUri(data.author_name),
    },
  };
}

/** The room's opener decides whether it takes new posts. */
export async function setRoomClosed(roomId: string, closed: boolean): Promise<LiveResult<boolean>> {
  if (!isBackendConfigured) return offline();
  const { error } = await supabase.from('study_rooms').update({ closed }).eq('id', roomId);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: closed };
}

/** A room owner may remove any post in their room; anyone may remove their own. */
export async function deleteMessage(messageId: string): Promise<LiveResult<string>> {
  if (!isBackendConfigured) return offline();
  const { error } = await supabase.from('room_messages').delete().eq('id', messageId);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: messageId };
}

export async function markHelpful(messageId: string, nextCount: number): Promise<LiveResult<number>> {
  if (!isBackendConfigured) return offline();
  const { error } = await supabase
    .from('room_messages')
    .update({ helpful_count: nextCount })
    .eq('id', messageId);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: nextCount };
}

/* ---------------- peer review ---------------- */

export async function loadWork(): Promise<LiveResult<LiveWork[]>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  const [{ data: works, error: worksError }, { data: feedback, error: feedbackError }] =
    await Promise.all([
      supabase
        .from('peer_work')
        .select('id, author_id, author_name, pathway_title, title, summary, image, link, created_at')
        .order('created_at', { ascending: false })
        .limit(40),
      supabase
        .from('peer_feedback')
        .select('id, work_id, author_id, author_name, strength, suggestion, question, created_at')
        .order('created_at', { ascending: true })
        .limit(400),
    ]);
  if (worksError) return { ok: false, error: worksError.message };
  if (feedbackError) return { ok: false, error: feedbackError.message };

  const byWork = new Map<string, LiveFeedback[]>();
  for (const row of feedback ?? []) {
    const list = byWork.get(row.work_id) ?? [];
    list.push({
      id: row.id,
      workId: row.work_id,
      authorName: row.author_name,
      strength: row.strength,
      suggestion: row.suggestion,
      question: row.question ?? '',
      createdAt: row.created_at,
      mine: who ? row.author_id === who.id : false,
    });
    byWork.set(row.work_id, list);
  }

  return {
    ok: true,
    data: (works ?? []).map((row) => ({
      id: row.id,
      authorName: row.author_name,
      pathwayTitle: row.pathway_title,
      title: row.title,
      summary: row.summary ?? '',
      image: row.image ?? '',
      link: row.link ?? '',
      createdAt: row.created_at,
      mine: who ? row.author_id === who.id : false,
      feedback: byWork.get(row.id) ?? [],
    })),
  };
}

export async function postWork(input: {
  pathwayTitle: string;
  title: string;
  summary: string;
  image: string;
  link: string;
}): Promise<LiveResult<LiveWork>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  if (!who) return offline();
  const { data, error } = await supabase
    .from('peer_work')
    .insert({
      author_id: who.id,
      author_name: who.name,
      pathway_title: input.pathwayTitle || who.pathway || 'General',
      title: input.title.trim(),
      summary: input.summary.trim(),
      image: input.image,
      link: input.link.trim(),
    })
    .select('id, author_name, pathway_title, title, summary, image, link, created_at')
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? 'Work was not posted.' };
  return {
    ok: true,
    data: {
      id: data.id,
      authorName: data.author_name,
      pathwayTitle: data.pathway_title,
      title: data.title,
      summary: data.summary ?? '',
      image: data.image ?? '',
      link: data.link ?? '',
      createdAt: data.created_at,
      mine: true,
      feedback: [],
    },
  };
}

export async function postFeedback(input: {
  workId: string;
  strength: string;
  suggestion: string;
  question: string;
}): Promise<LiveResult<LiveFeedback>> {
  if (!isBackendConfigured) return offline();
  const who = await me();
  if (!who) return offline();
  const { data, error } = await supabase
    .from('peer_feedback')
    .insert({
      work_id: input.workId,
      author_id: who.id,
      author_name: who.name,
      strength: input.strength.trim(),
      suggestion: input.suggestion.trim(),
      question: input.question.trim(),
    })
    .select('id, work_id, author_id, author_name, strength, suggestion, question, created_at')
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? 'Feedback was not saved.' };
  return {
    ok: true,
    data: {
      id: data.id,
      workId: data.work_id,
      authorName: data.author_name,
      strength: data.strength,
      suggestion: data.suggestion,
      question: data.question ?? '',
      createdAt: data.created_at,
      mine: true,
    },
  };
}
