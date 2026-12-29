import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session as SupabaseSession, User } from '@supabase/supabase-js';
import {
  Account,
  AccountPreferences,
  AccountRole,
  AuthResult,
} from './types';
import { stateKeyFor, storage } from './storage';
import { EMAIL_PATTERN, normaliseEmail, passwordMeetsPolicy, passwordPolicyMessage } from './credentials';
import { isBackendConfigured, supabase } from '../lib/supabase';
import {
  describeAuthError,
  ensureProfile,
  fetchProfile,
  mergeRow,
  toAccount,
  updateProfileRow,
} from './cloud';

/**
 * Accounts, sessions and roles live in Supabase.
 *
 * - Passwords are hashed server-side by Supabase Auth; the browser only ever
 *   holds a short-lived JWT plus a refresh token.
 * - Roles are stored in `public.profiles` and can only be changed through the
 *   `claim_role` database function, so a learner cannot promote themselves to
 *   administrator by editing a request.
 * - Progress lives in `public.learner_state`, one row per person, readable and
 *   writable only by its owner (row-level security).
 */

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  role: AccountRole;
  accessCode?: string;
  acceptedTerms: boolean;
}

interface ResetRequestResult {
  ok: boolean;
  error?: string;
  field?: string;
  notice?: string;
}

interface AuthContextValue {
  ready: boolean;
  account: Account | null;
  accounts: Account[];
  isPersistent: boolean;
  /** True when the app is talking to a real Supabase project. */
  backendConnected: boolean;
  /** True while the person is following a password-recovery email link. */
  recovery: boolean;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signIn: (email: string, password: string, remember: boolean) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<ResetRequestResult>;
  completePasswordReset: (newPassword: string) => Promise<AuthResult>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResult>;
  updateProfile: (patch: { fullName?: string; headline?: string; avatar?: string }) => Promise<AuthResult>;
  updateEmail: (email: string, password: string) => Promise<AuthResult>;
  switchRole: (role: AccountRole) => Promise<AuthResult>;
  addRole: (role: AccountRole, accessCode?: string) => Promise<AuthResult>;
  completeOnboarding: (preferences: AccountPreferences) => Promise<AuthResult>;
  deleteAccount: (password: string) => Promise<AuthResult>;
  hasRole: (role: AccountRole) => boolean;
  /** Manual refresh used after a background write. */
  refreshAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function initialsAvatar(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  return initials || 'SB';
}

const RECOVERY_FLAG = 'skillbridge.recovery.v1';

function readRecoveryFlag(): boolean {
  try {
    return window.sessionStorage.getItem(RECOVERY_FLAG) === '1';
  } catch {
    return false;
  }
}

function writeRecoveryFlag(on: boolean): void {
  try {
    if (on) window.sessionStorage.setItem(RECOVERY_FLAG, '1');
    else window.sessionStorage.removeItem(RECOVERY_FLAG);
  } catch {
    /* storage blocked — the in-memory flag still drives this tab */
  }
}

const NOT_CONFIGURED =
  'The account service is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your environment.';

function tooShortPassword() {
  return passwordPolicyMessage();
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [account, setAccount] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const userIdRef = useRef<string | null>(null);

  /** Loads (and if necessary repairs) the profile row for a signed-in user. */
  const loadAccount = useCallback(async (user: User): Promise<Account> => {
    let row = await fetchProfile(user.id);
    if (!row) {
      row = await ensureProfile(user.id, {
        fullName: (user.user_metadata?.full_name as string | undefined) ?? undefined,
        email: user.email ?? undefined,
      });
    }
    const next = toAccount(user, row);
    setAccount(next);
    return next;
  }, []);

  const handleSession = useCallback(
    async (session: SupabaseSession | null) => {
      if (!session?.user) {
        userIdRef.current = null;
        setAccount(null);
        return;
      }
      userIdRef.current = session.user.id;
      try {
        await loadAccount(session.user);
      } catch {
        // A network hiccup should not sign the person out; keep the last known
        // account cached in memory so the workspace still opens.
      }
    },
    [loadAccount]
  );

  useEffect(() => {
    let alive = true;

    if (!isBackendConfigured) {
      setReady(true);
      return () => {
        alive = false;
      };
    }

    // Recovery links land here: the URL carries a code that the SDK exchanges
    // for a short-lived session, and we ask for a new password.
    // A recovery link arrives either as a token in the URL hash (implicit flow)
    // or as a code the SDK exchanges for a session (PKCE). Both end with the
    // PASSWORD_RECOVERY event below; the flag keeps the screen open if the tab
    // is reloaded halfway through choosing a password.
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash.includes('type=recovery')) {
      writeRecoveryFlag(true);
      setRecovery(true);
    } else if (readRecoveryFlag()) {
      setRecovery(true);
    }

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!alive) return;
        await handleSession(data.session);
      })
      .finally(() => {
        if (alive) setReady(true);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!alive) return;
      if (event === 'PASSWORD_RECOVERY') {
        writeRecoveryFlag(true);
        setRecovery(true);
        return;
      }
      if (event === 'SIGNED_OUT') {
        userIdRef.current = null;
        setAccount(null);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void handleSession(session);
      }
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [handleSession]);

  const refreshAccount = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) await loadAccount(data.user);
  }, [loadAccount]);

  const signUp = useCallback(
    async (input: SignUpInput): Promise<AuthResult> => {
      const email = normaliseEmail(input.email);
      const fullName = input.fullName.trim();

      if (fullName.length < 2) return { ok: false, error: 'Please enter your full name.', field: 'fullName' };
      if (!EMAIL_PATTERN.test(email))
        return { ok: false, error: 'That email address does not look right.', field: 'email' };
      if (!passwordMeetsPolicy(input.password))
        return { ok: false, error: tooShortPassword(), field: 'password' };
      if (input.role === 'admin' && !input.accessCode?.trim())
        return { ok: false, error: 'Enter the administrator access code.', field: 'accessCode' };
      if (!input.acceptedTerms)
        return { ok: false, error: 'Please accept the terms and privacy notice to continue.', field: 'terms' };
      if (!isBackendConfigured) return { ok: false, error: NOT_CONFIGURED };

      // Check the administrator code before creating anything, so a typo never
      // leaves a half-finished administrator sign-up behind.
      if (input.role === 'admin') {
        const { data: codeOk, error: codeError } = await supabase.rpc('verify_admin_code', {
          candidate: input.accessCode?.trim() ?? '',
        });
        if (codeError) return { ok: false, error: describeAuthError(codeError.message) };
        if (!codeOk)
          return { ok: false, error: 'That administrator access code is not valid.', field: 'accessCode' };
      }

      const roles: AccountRole[] = input.role === 'learner' ? ['learner'] : ['learner', input.role];
      const redirect =
        typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;

      const { data, error } = await supabase.auth.signUp({
        email,
        password: input.password,
        options: {
          emailRedirectTo: redirect,
          data: {
            full_name: fullName,
            roles,
            active_role: input.role,
            origin: input.role === 'admin' ? 'admin-invite' : 'self-signup',
            accepted_terms_at: new Date().toISOString(),
          },
        },
      });

      if (error) return { ok: false, error: describeAuthError(error.message) };

      // Email confirmation turned on in the project: no session yet.
      if (!data.session) {
        return {
          ok: true,
          notice: `Almost there. We sent a confirmation link to ${email} — open it to finish setting up your workspace.`,
        };
      }

      // Tutor/administrator access is granted by the database, never by the client.
      if (input.role !== 'learner') {
        const { error: roleError } = await supabase.rpc('claim_role', {
          requested_role: input.role,
          access_code: input.accessCode?.trim() ?? null,
        });
        if (roleError) {
          // The account itself is valid, so we never throw it away over a role.
          // The person lands in the learner workspace and can retry the grant
          // later from Account settings → Roles & access.
          if (data.user) await loadAccount(data.user);
          return {
            ok: true,
            notice:
              input.role === 'admin'
                ? 'Your account is ready, but that administrator code was not accepted — administrator access can be added later in Account settings.'
                : `Your account is ready. ${describeAuthError(roleError.message)}`,
          };
        }
      }

      if (data.user) await loadAccount(data.user);
      return { ok: true };
    },
    [loadAccount]
  );

  const signIn = useCallback(
    async (email: string, password: string, remember: boolean): Promise<AuthResult> => {
      const normalised = normaliseEmail(email);
      if (!EMAIL_PATTERN.test(normalised))
        return { ok: false, error: 'Enter the email address you signed up with.', field: 'email' };
      if (!password) return { ok: false, error: 'Enter your password.', field: 'password' };
      if (!isBackendConfigured) return { ok: false, error: NOT_CONFIGURED };

      // "Remember me" keeps the refresh token in localStorage; unticked keeps it
      // in sessionStorage so closing the browser ends the session.
      if (!remember) {
        try {
          window.sessionStorage.setItem('skillbridge.session-only.v1', '1');
        } catch {
          /* storage blocked — fall back to the default behaviour */
        }
      } else {
        try {
          window.sessionStorage.removeItem('skillbridge.session-only.v1');
        } catch {
          /* ignore */
        }
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalised,
        password,
      });

      if (error) return { ok: false, error: describeAuthError(error.message) };
      if (data.user) await loadAccount(data.user);
      return { ok: true };
    },
    [loadAccount]
  );

  const signOut = useCallback(async () => {
    writeRecoveryFlag(false);
    setRecovery(false);
    await supabase.auth.signOut();
    userIdRef.current = null;
    setAccount(null);
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<ResetRequestResult> => {
    const normalised = normaliseEmail(email);
    if (!EMAIL_PATTERN.test(normalised))
      return { ok: false, error: 'Enter a valid email address.', field: 'email' };
    if (!isBackendConfigured) return { ok: false, error: NOT_CONFIGURED };

    const redirect =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;

    const { error } = await supabase.auth.resetPasswordForEmail(normalised, { redirectTo: redirect });
    if (error) return { ok: false, error: describeAuthError(error.message), field: 'email' };

    // Deliberately identical whether or not the address exists: never reveal
    // which emails have accounts.
    return {
      ok: true,
      notice: `If ${normalised} has an account, a reset link is on its way. The link is valid for 60 minutes.`,
    };
  }, []);

  const completePasswordReset = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (!passwordMeetsPolicy(newPassword))
      return { ok: false, error: tooShortPassword(), field: 'newPassword' };

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: describeAuthError(error.message), field: 'newPassword' };

    writeRecoveryFlag(false);
    setRecovery(false);
    await refreshAccount();
    return { ok: true, notice: 'Your password is updated. You are signed in.' };
  }, [refreshAccount]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };
      if (!passwordMeetsPolicy(newPassword))
        return { ok: false, error: tooShortPassword(), field: 'newPassword' };

      // Re-authenticate first: proves the current password without trusting
      // anything held in the browser.
      const check = await supabase.auth.signInWithPassword({
        email: account.email,
        password: currentPassword,
      });
      if (check.error)
        return { ok: false, error: 'Your current password is not correct.', field: 'currentPassword' };

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, error: describeAuthError(error.message), field: 'newPassword' };
      return { ok: true };
    },
    [account]
  );

  const updateProfile = useCallback(
    async (patch: { fullName?: string; headline?: string; avatar?: string }): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };
      if (patch.fullName !== undefined && patch.fullName.trim().length < 2)
        return { ok: false, error: 'Please keep your name at least 2 characters.', field: 'fullName' };

      try {
        const row = await updateProfileRow(account.id, {
          ...(patch.fullName !== undefined ? { full_name: patch.fullName.trim() } : {}),
          ...(patch.headline !== undefined ? { headline: patch.headline.trim() } : {}),
          ...(patch.avatar !== undefined ? { avatar_url: patch.avatar.trim() } : {}),
        });
        setAccount((prev) => (prev ? mergeRow(prev, row) : prev));
        return { ok: true };
      } catch (error) {
        return { ok: false, error: describeAuthError((error as Error).message) };
      }
    },
    [account]
  );

  const updateEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };
      const normalised = normaliseEmail(email);
      if (!EMAIL_PATTERN.test(normalised))
        return { ok: false, error: 'That email address does not look right.', field: 'email' };
      if (normalised === account.email)
        return { ok: false, error: 'That is already the email on this account.', field: 'email' };

      const check = await supabase.auth.signInWithPassword({ email: account.email, password });
      if (check.error)
        return { ok: false, error: 'Confirm with your password to change email.', field: 'password' };

      const redirect =
        typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined;
      const { error } = await supabase.auth.updateUser(
        { email: normalised },
        { emailRedirectTo: redirect }
      );
      if (error) return { ok: false, error: describeAuthError(error.message), field: 'email' };

      return {
        ok: true,
        notice: `Confirm the change from the link we sent to ${normalised}. Your current address keeps working until you do.`,
      };
    },
    [account]
  );

  const switchRole = useCallback(
    async (role: AccountRole): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };
      if (!account.roles.includes(role))
        return { ok: false, error: 'That workspace is not on this account yet.' };

      const { error } = await supabase.rpc('claim_role', { requested_role: role });
      if (error) return { ok: false, error: describeAuthError(error.message) };

      setAccount((prev) => (prev ? { ...prev, activeRole: role } : prev));
      await refreshAccount();
      return { ok: true };
    },
    [account, refreshAccount]
  );

  const addRole = useCallback(
    async (role: AccountRole, accessCode?: string): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };
      if (account.roles.includes(role)) {
        const switched = await switchRole(role);
        return switched;
      }

      const { error } = await supabase.rpc('claim_role', {
        requested_role: role,
        access_code: accessCode?.trim() ?? null,
      });
      if (error) {
        const message = error.message.toLowerCase().includes('access code')
          ? 'That administrator access code is not valid.'
          : describeAuthError(error.message);
        return { ok: false, error: message, field: role === 'admin' ? 'accessCode' : undefined };
      }

      await refreshAccount();
      return { ok: true };
    },
    [account, refreshAccount, switchRole]
  );

  const completeOnboarding = useCallback(
    async (preferences: AccountPreferences): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };

      try {
        const row = await updateProfileRow(account.id, {
          preferences: { ...preferences },
          onboarding_completed: true,
          accepted_terms_at: account.acceptedTermsAt || new Date().toISOString(),
        });
        setAccount((prev) => (prev ? mergeRow(prev, row) : prev));
        return { ok: true };
      } catch (error) {
        return { ok: false, error: describeAuthError((error as Error).message) };
      }
    },
    [account]
  );

  const deleteAccount = useCallback(
    async (password: string): Promise<AuthResult> => {
      if (!account) return { ok: false, error: 'You are not signed in.' };

      const check = await supabase.auth.signInWithPassword({ email: account.email, password });
      if (check.error)
        return { ok: false, error: 'That password does not match this account.', field: 'password' };

      const { error } = await supabase.rpc('delete_my_account');
      if (error) return { ok: false, error: describeAuthError(error.message) };

      storage.remove(stateKeyFor(account.id));
      await supabase.auth.signOut();
      userIdRef.current = null;
      setAccount(null);
      return { ok: true };
    },
    [account]
  );

  const hasRole = useCallback(
    (role: AccountRole) => Boolean(account?.roles.includes(role)),
    [account]
  );

  const value: AuthContextValue = useMemo(
    () => ({
      ready,
      account,
      accounts: account ? [account] : [],
      isPersistent: isBackendConfigured,
      backendConnected: isBackendConfigured,
      recovery,
      signUp,
      signIn,
      signOut,
      requestPasswordReset,
      completePasswordReset,
      changePassword,
      updateProfile,
      updateEmail,
      switchRole,
      addRole,
      completeOnboarding,
      deleteAccount,
      hasRole,
      refreshAccount,
    }),
    [
      ready,
      account,
      recovery,
      signUp,
      signIn,
      signOut,
      requestPasswordReset,
      completePasswordReset,
      changePassword,
      updateProfile,
      updateEmail,
      switchRole,
      addRole,
      completeOnboarding,
      deleteAccount,
      hasRole,
      refreshAccount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
