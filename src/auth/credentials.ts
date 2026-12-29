/**
 * Credential rules shared by the sign-up, sign-in and account settings screens.
 *
 * Password storage and verification happen inside Supabase Auth (bcrypt on the
 * server, short-lived JWTs in the browser). This module only holds the policy
 * the interface enforces before a request is ever sent, so the person sees the
 * requirement rather than a server rejection.
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export interface PasswordRule {
  id: string;
  label: string;
  met: boolean;
}

export function passwordRules(password: string): PasswordRule[] {
  return [
    { id: 'length', label: 'At least 10 characters', met: password.length >= 10 },
    { id: 'lower', label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { id: 'upper', label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { id: 'number', label: 'One number', met: /\d/.test(password) },
    { id: 'symbol', label: 'One symbol (optional but recommended)', met: /[^A-Za-z0-9]/.test(password) },
  ];
}

export type StrengthLevel = 'empty' | 'weak' | 'fair' | 'good' | 'strong';

/** Score 0–4 with the symbol rule treated as a bonus rather than a requirement. */
export function passwordStrength(password: string): { score: number; level: StrengthLevel; label: string } {
  if (!password) return { score: 0, level: 'empty', label: 'Enter a password' };
  const rules = passwordRules(password);
  const required = rules.slice(0, 4).filter((r) => r.met).length;
  const bonus = rules[4].met ? 1 : 0;
  const raw = required + (bonus && required === 4 ? 1 : 0);
  const score = Math.min(4, Math.max(0, raw - 1));
  const map: StrengthLevel[] = ['weak', 'weak', 'fair', 'good', 'strong'];
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, level: map[score], label: labels[score] };
}

export function passwordMeetsPolicy(password: string): boolean {
  return passwordRules(password).slice(0, 4).every((r) => r.met);
}

/** The single sentence every screen uses when the policy is not met. */
export function passwordPolicyMessage(): string {
  return 'Choose a password with 10+ characters, upper and lower case, and a number.';
}
