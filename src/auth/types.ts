import { Role } from '../types';
import { BRAND } from '../brand';

export type AccountRole = Role;

export interface AccountPreferences {
  goals: string[];
  pathwayIds: string[];
  sessionMinutes: 5 | 15 | 30 | 60;
  pace: 'Beginner' | 'Intermediate' | 'Advanced';
  language: 'en' | 'es' | 'fr' | 'yo';
  portfolioVisibility: 'private' | 'link' | 'public';
  lowBandwidthMode: boolean;
  breakReminders: boolean;
  optInCompetitions: boolean;
}

export interface Account {
  id: string;
  fullName: string;
  email: string;
  roles: AccountRole[];
  activeRole: AccountRole;
  headline: string;
  avatar: string;
  createdAt: string;
  lastSignInAt: string;
  acceptedTermsAt: string;
  onboardingCompleted: boolean;
  preferences: AccountPreferences;
  /** How the account was created, shown in account settings for transparency. */
  origin: 'self-signup' | 'admin-invite';
}

export interface Session {
  accountId: string;
  issuedAt: string;
  remember: boolean;
}

/** `notice` carries a non-blocking confirmation (for example: "check your inbox"). */
export type AuthResult =
  | { ok: true; notice?: string }
  | { ok: false; error: string; field?: string };

export const ROLE_LABELS: Record<AccountRole, string> = {
  learner: BRAND.learner,
  tutor: BRAND.tutor,
  admin: BRAND.admin,
};

