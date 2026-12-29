import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, LogOut } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useAuth } from '../../auth/AuthContext';
import { passwordMeetsPolicy, passwordPolicyMessage, passwordRules, passwordStrength } from '../../auth/credentials';

/**
 * Shown when someone arrives back from a password-recovery email.
 * Supabase has already exchanged the link for a short-lived session, so the
 * only thing left to do is choose a new password.
 */
export const RecoveryScreen: React.FC = () => {
  const { completePasswordReset, signOut, account } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = passwordStrength(password);
  const rules = passwordRules(password).slice(0, 4);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!passwordMeetsPolicy(password)) return setError(passwordPolicyMessage());
    if (password !== confirm) return setError('Both entries need to match.');

    setBusy(true);
    const result = await completePasswordReset(password);
    setBusy(false);
    if (!result.ok) setError(result.error);
    setPassword('');
    setConfirm('');
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F7FA] px-4 py-10 flex flex-col items-center justify-center">
      <div className="w-full max-w-[460px]">
        <div className="mb-5 flex items-center justify-between">
          <BrandLogo />
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#475870] hover:border-[#B7C5D8]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Cancel
          </button>
        </div>

        <div className="rounded-2xl border border-[#DFE5EE] bg-white p-6 sm:p-7 shadow-[0_18px_50px_-28px_rgba(23,59,112,0.35)]">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4F5] text-[#087F8C]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-3.5 text-[21px] font-bold tracking-[-0.02em] text-[#172B4D]">Choose a new password</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-[#5F7087]">
            {account?.email ? (
              <>
                You are resetting the password for <span className="font-semibold text-[#172B4D]">{account.email}</span>.
              </>
            ) : (
              'Set a new password for your SkillBridge account.'
            )}{' '}
            Your progress and portfolio stay exactly as they are.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-[#F3C0BC] bg-[#FDECEB] px-3.5 py-2.5 text-[12.5px] text-[#9A1D13]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="mt-5 space-y-4" onSubmit={submit} noValidate>
            <div>
              <label htmlFor="recovery-password" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                New password
              </label>
              <div className="relative">
                <input
                  id="recovery-password"
                  type={show ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 10 characters"
                  className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2.5 pr-11 text-[14px] text-[#172B4D] placeholder:text-[#8A97A8] focus:outline-none focus:ring-2 focus:ring-[#087F8C]/35"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password && (
                <div className="mt-2">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EDF1F6]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          strength.score >= 3 ? 'bg-[#16794A]' : strength.score >= 2 ? 'bg-[#F4B942]' : 'bg-[#B42318]'
                        }`}
                        style={{ width: `${((strength.score + 1) / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#5F7087]">{strength.label}</span>
                  </div>
                  <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
                    {rules.map((rule) => (
                      <li
                        key={rule.id}
                        className={`flex items-center gap-1.5 text-[11.5px] ${rule.met ? 'text-[#115E38]' : 'text-[#5F7087]'}`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${rule.met ? 'text-[#16794A]' : 'text-[#C6CFDB]'}`}
                          aria-hidden="true"
                        />
                        {rule.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="recovery-confirm" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                Confirm new password
              </label>
              <input
                id="recovery-confirm"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Type it once more"
                className="w-full rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2.5 text-[14px] text-[#172B4D] placeholder:text-[#8A97A8] focus:outline-none focus:ring-2 focus:ring-[#087F8C]/35"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-70"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {busy ? 'Saving…' : 'Save new password'}
              {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-4 text-[11.5px] leading-relaxed text-[#5F7087]">
            Password reset links expire after 60 minutes and can only be used once. If this one has expired, request a
            fresh link from the sign-in screen.
          </p>
        </div>
      </div>
    </div>
  );
};
