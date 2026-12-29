import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Single Supabase client for the whole app.
 *
 * The project URL and publishable key are public values — they identify the
 * project, they do not authorise anything on their own. Every table is
 * protected by row-level security, and privileged operations (role grants,
 * account deletion) run through SECURITY DEFINER functions that check
 * auth.uid() themselves.
 */

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const publicKey = (
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)
)?.trim();

export const isBackendConfigured = Boolean(url && publicKey);

export const backendUrl = url ?? '';

/**
 * Session storage that honours the "Remember me" choice.
 *
 * Ticked: the refresh token lives in localStorage, so the session survives a
 * browser restart. Unticked: it lives in sessionStorage and disappears when the
 * tab closes. Both are read back on load, so a reload never loses the session.
 */
const SESSION_ONLY_FLAG = 'skillbridge.session-only.v1';

function sessionOnlyRequested(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_ONLY_FLAG) === '1';
  } catch {
    return false;
  }
}

const sessionStorageAdapter = {
  getItem(key: string): string | null {
    try {
      return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (sessionOnlyRequested()) {
        window.sessionStorage.setItem(key, value);
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
        window.sessionStorage.removeItem(key);
      }
    } catch {
      /* storage blocked — the SDK keeps the session in memory for this tab */
    }
  },
  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const supabase: SupabaseClient = createClient(
  url ?? 'http://localhost:54321',
  publicKey ?? 'public-anon-key-placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true, // handles email confirmation + recovery links
      flowType: 'pkce',
      storageKey: 'skillbridge.auth.v1',
      storage: sessionStorageAdapter,
    },
    global: {
      headers: { 'x-application-name': 'skillbridge-web' },
    },
  }
);
