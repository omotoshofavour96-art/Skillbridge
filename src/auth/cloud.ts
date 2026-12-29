import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { AppState } from '../types';
import type { Account, AccountPreferences, AccountRole } from './types';

/**
 * Translation layer between Supabase rows and the shapes the interface uses.
 *
 * The database is the source of truth for identity (auth.users), roles
 * (public.profiles) and the learner's own workspace snapshot
 * (public.learner_state). Nothing here stores a password: authentication is
 * handled entirely by Supabase Auth, which keeps passwords hashed (bcrypt) on
 * the server and issues short-lived JWTs to the browser.
 */

export const DEFAULT_PREFERENCES: AccountPreferences = {
  goals: [],
  pathwayIds: [],
  sessionMinutes: 15,
  pace: 'Beginner',
  language: 'en',
  portfolioVisibility: 'link',
  lowBandwidthMode: false,
  breakReminders: true,
  optInCompetitions: false,
};

export type ProfileRow = {
  id: string;
  full_name: string;
  headline: string | null;
  avatar_url: string | null;
  roles: string[] | null;
  active_role: string | null;
  preferences: Partial<AccountPreferences> | null;
  onboarding_completed: boolean | null;
  accepted_terms_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

const VALID_ROLES: AccountRole[] = ['learner', 'tutor', 'admin'];

export function normaliseRoles(roles: string[] | null | undefined): AccountRole[] {
  const clean = (roles ?? []).filter((r): r is AccountRole =>
    VALID_ROLES.includes(r as AccountRole)
  );
  return clean.length > 0 ? Array.from(new Set(clean)) : ['learner'];
}

export function mergePreferences(
  stored: Partial<AccountPreferences> | null | undefined
): AccountPreferences {
  return { ...DEFAULT_PREFERENCES, ...(stored ?? {}) };
}

/** Builds the account object the interface renders from an auth user + profile row. */
export function toAccount(user: User, row: ProfileRow | null): Account {
  const roles = normaliseRoles(row?.roles);
  const activeRole = (row?.active_role ?? roles[0]) as AccountRole;
  const metadataName =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email?.split('@')[0] ??
    'Learner';

  return {
    id: user.id,
    fullName: row?.full_name?.trim() || metadataName,
    email: user.email ?? '',
    roles,
    activeRole: roles.includes(activeRole) ? activeRole : roles[0],
    headline: row?.headline ?? '',
    avatar: row?.avatar_url ?? '',
    createdAt: row?.created_at ?? user.created_at ?? new Date().toISOString(),
    lastSignInAt: user.last_sign_in_at ?? new Date().toISOString(),
    acceptedTermsAt: row?.accepted_terms_at ?? '',
    onboardingCompleted: Boolean(row?.onboarding_completed),
    preferences: mergePreferences(row?.preferences),
    origin: (user.user_metadata?.origin as Account['origin']) ?? 'self-signup',
  };
}

/** Applies a refreshed profile row onto an account already held in memory. */
export function mergeRow(account: Account, row: ProfileRow): Account {
  const roles = normaliseRoles(row.roles);
  const activeRole = (row.active_role ?? account.activeRole) as AccountRole;
  return {
    ...account,
    fullName: row.full_name?.trim() || account.fullName,
    headline: row.headline ?? '',
    avatar: row.avatar_url ?? '',
    roles,
    activeRole: roles.includes(activeRole) ? activeRole : roles[0],
    onboardingCompleted: Boolean(row.onboarding_completed),
    acceptedTermsAt: row.accepted_terms_at ?? account.acceptedTermsAt,
    preferences: mergePreferences(row.preferences),
  };
}

export async function fetchProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as ProfileRow | null) ?? null;
}

/**
 * The signup trigger normally creates the profile row. If a project is restored
 * from a backup without that trigger, or a row is removed by an administrator,
 * the app repairs itself instead of trapping the person on a blank screen.
 */
export async function ensureProfile(
  userId: string,
  seed: { fullName?: string; email?: string } = {}
): Promise<ProfileRow> {
  const existing = await fetchProfile(userId);
  if (existing) return existing;

  const fallbackName = seed.fullName?.trim() || seed.email?.split('@')[0] || 'Learner';
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      full_name: fallbackName,
      roles: ['learner'],
      active_role: 'learner',
      onboarding_completed: false,
      accepted_terms_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as ProfileRow;
}

export async function updateProfileRow(
  userId: string,
  patch: Partial<
    Pick<
      ProfileRow,
      | 'full_name'
      | 'headline'
      | 'avatar_url'
      | 'preferences'
      | 'onboarding_completed'
      | 'accepted_terms_at'
    >
  >
): Promise<ProfileRow> {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as ProfileRow;
}

/* ------------------------------------------------------------------ */
/* Workspace snapshot: learner_state                                   */
/* ------------------------------------------------------------------ */

type StateEnvelope = {
  version: 1;
  savedAt: string;
  data: AppState;
};

export type RemoteState = { state: AppState; savedAt: string; version: number };

function isEnvelope(value: unknown): value is StateEnvelope {
  return Boolean(
    value &&
      typeof value === 'object' &&
      'data' in (value as Record<string, unknown>) &&
      'savedAt' in (value as Record<string, unknown>)
  );
}

export async function fetchLearnerState(userId: string): Promise<RemoteState | null> {
  const { data, error } = await supabase
    .from('learner_state')
    .select('state, version, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const raw = data.state as unknown;
  if (!raw || (typeof raw === 'object' && Object.keys(raw as object).length === 0)) return null;

  const state = isEnvelope(raw) ? raw.data : (raw as AppState);
  const savedAt = isEnvelope(raw)
    ? raw.savedAt
    : ((data.updated_at as string | null) ?? new Date().toISOString());

  if (!state || !Array.isArray(state.pathways) || state.pathways.length === 0) return null;

  return { state, savedAt, version: (data.version as number | null) ?? 1 };
}

export async function saveLearnerState(userId: string, state: AppState): Promise<void> {
  const envelope: StateEnvelope = {
    version: 1,
    savedAt: new Date().toISOString(),
    data: state,
  };

  const { error } = await supabase
    .from('learner_state')
    .upsert({ user_id: userId, state: envelope }, { onConflict: 'user_id' });

  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Friendly error copy                                                 */
/* ------------------------------------------------------------------ */

export function describeAuthError(message: string): string {
  const text = message.toLowerCase();

  if (text.includes('invalid login credentials')) return 'That email and password combination does not match an account.';
  if (text.includes('email not confirmed')) return 'Confirm your email address first — check your inbox for the link we sent.';
  if (text.includes('user already registered')) return 'An account already uses this email. Try signing in instead.';
  if (text.includes('password should be at least')) return 'Your password is shorter than the project allows. Use 10 or more characters.';
  if (text.includes('rate limit') || text.includes('too many')) return 'Too many attempts in a short window. Wait a minute, then try again.';
  if (text.includes('unable to validate email') || text.includes('invalid email')) return 'That email address does not look right.';
  if (text.includes('failed to fetch') || text.includes('networkerror'))
    return 'We could not reach the account service. Check your connection and try again.';
  if (text.includes('new password should be different')) return 'Choose a password you have not used on this account before.';
  return message;
}
