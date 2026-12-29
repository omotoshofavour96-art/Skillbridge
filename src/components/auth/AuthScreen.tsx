import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LifeBuoy,
  Loader2,
  Lock,
  Mail,
  PenTool,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { useAuth } from '../../auth/AuthContext';
import { AccountRole, ADMIN_ACCESS_CODE, ROLE_LABELS } from '../../auth/types';
import {
  EMAIL_PATTERN,
  passwordMeetsPolicy,
  passwordRules,
  passwordStrength,
} from '../../auth/credentials';
import { LESSONS, STUDY_ROOMS } from '../../data/seedData';
import { PolicyKey } from '../TrustModal';

type Mode = 'signin' | 'signup' | 'reset';

interface AuthScreenProps {
  onOpenPolicy: (key: PolicyKey) => void;
}

const ROLE_OPTIONS: {
  id: AccountRole;
  title: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'learner',
    title: 'I am here to learn',
    description: 'Pathways, practice, projects, portfolio and certificates.',
    icon: GraduationCap,
  },
  {
    id: 'tutor',
    title: 'I teach or mentor',
    description: 'Submit original lessons and give rubric feedback on projects.',
    icon: PenTool,
  },
  {
    id: 'admin',
    title: 'I run a workspace',
    description: 'Moderation, review queues, pass rules and role grants.',
    icon: ShieldCheck,
  },
];

export const AuthScreen: React.FC<AuthScreenProps> = ({ onOpenPolicy }) => {
  const { signIn, signUp, requestPasswordReset, isPersistent } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement | null>(null);

  // Sign in
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showSignInPassword, setShowSignInPassword] = useState(false);

  // Sign up
  const [fullName, setFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [role, setRole] = useState<AccountRole>('learner');
  const [accessCode, setAccessCode] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Reset
  const [resetEmail, setResetEmail] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'sent'>('request');
  const [resetNotice, setResetNotice] = useState<string>('');
  const [signUpNotice, setSignUpNotice] = useState<string | null>(null);

  const stats = useMemo(() => {
    const creators = new Set(LESSONS.map((l) => `${l.creator.name}·${l.creator.platform}`));
    return {
      lessons: LESSONS.length,
      creators: creators.size,
      rooms: STUDY_ROOMS.length,
      platforms: new Set(LESSONS.map((l) => l.creator.platform)).size,
    };
  }, []);

  const strength = passwordStrength(signUpPassword);
  const rules = passwordRules(signUpPassword);

  const fail = (message: string, field?: string) => {
    setError(message);
    setErrorField(field ?? null);
    window.requestAnimationFrame(() => errorRef.current?.focus());
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setErrorField(null);
  };

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!EMAIL_PATTERN.test(signInEmail.trim())) return fail('Enter the email address you signed up with.', 'email');
    if (!signInPassword) return fail('Enter your password.', 'password');
    setBusy(true);
    const result = await signIn(signInEmail, signInPassword, remember);
    setBusy(false);
    if (!result.ok) fail(result.error, result.field);
  };

  const handleSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) return fail('Please tell us your full name.', 'fullName');
    if (!EMAIL_PATTERN.test(signUpEmail.trim())) return fail('Enter a valid email address.', 'email');
    if (!passwordMeetsPolicy(signUpPassword))
      return fail('Your password needs 10+ characters with upper case, lower case and a number.', 'password');
    if (!acceptedTerms) return fail('Please accept the terms and privacy notice.', 'terms');
    setBusy(true);
    const result = await signUp({
      fullName,
      email: signUpEmail,
      password: signUpPassword,
      role,
      accessCode,
      acceptedTerms,
    });
    setBusy(false);
    if (!result.ok) {
      fail(result.error, result.field);
      return;
    }
    if (result.notice) setSignUpNotice(result.notice);
  };

  const handleRequestReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!EMAIL_PATTERN.test(resetEmail.trim())) return fail('Enter a valid email address.', 'email');
    setBusy(true);
    const result = await requestPasswordReset(resetEmail);
    setBusy(false);
    if (!result.ok) return fail(result.error ?? 'Something went wrong.', result.field ?? 'email');
    setResetNotice(result.notice ?? 'Check your inbox for the reset link.');
    setResetStep('sent');
  };

  const inputClass = (field: string) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-[14px] text-[#172B4D] placeholder:text-[#8A97A8] focus:outline-none focus:ring-2 focus:ring-[#087F8C]/35 ${
      errorField === field ? 'border-[#B42318] bg-[#FDECEB]/40' : 'border-[#DFE5EE] bg-white'
    }`;

  return (
    <div className="min-h-screen w-full bg-[#F5F7FA] lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      {/* ---------- Brand panel ---------- */}
      <section className="relative overflow-hidden bg-[#173B70] text-white px-5 sm:px-10 lg:px-14 py-8 lg:py-12 flex flex-col justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 12%, rgba(35,181,196,0.30), transparent 42%), radial-gradient(circle at 88% 78%, rgba(244,185,66,0.20), transparent 45%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent 78%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent 78%)',
          }}
        />

        <div className="relative">
          <BrandLogo tone="light" />
        </div>

        <div className="relative mt-10 lg:mt-0 max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11.5px] font-semibold tracking-[0.04em] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#7BD3DC]" aria-hidden="true" />
            Free · No ads · No paywalls
          </p>
          <h1 className="mt-5 text-[34px] sm:text-[42px] leading-[1.08] font-bold tracking-[-0.03em]">
            Learn the craft.
            <br />
            Keep the proof.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-white/80 max-w-lg">
            Structured pathways from beginner to professional, honest assessments, mentor feedback and a
            portfolio that shows what you can actually do — not just what you watched.
          </p>

          <ul className="mt-7 space-y-3.5">
            {[
              {
                icon: BookOpen,
                title: 'Curated, credited lessons',
                detail: `${stats.lessons} lessons from ${stats.creators} educators across ${stats.platforms} platforms — always linked, always attributed.`,
              },
              {
                icon: ShieldCheck,
                title: 'Assessment with meaning',
                detail: 'Quick checks, chapter exams and practical briefs reviewed by a mentor against a published rubric.',
              },
              {
                icon: Users,
                title: 'Study rooms that stay kind',
                detail: `${stats.rooms} peer rooms with constructive review prompts, reporting and real moderation.`,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex gap-3.5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/12 border border-white/15">
                    <Icon className="h-4.5 w-4.5 text-[#7BD3DC]" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold">{item.title}</div>
                    <div className="text-[13px] leading-relaxed text-white/70">{item.detail}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative mt-10 lg:mt-0 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-white/65">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#7BD3DC]" aria-hidden="true" />
            WCAG 2.2 AA contrast
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#7BD3DC]" aria-hidden="true" />
            Keyboard-first
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#7BD3DC]" aria-hidden="true" />
            Captions in 4 languages
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#7BD3DC]" aria-hidden="true" />
            Low-bandwidth mode
          </span>
        </div>
      </section>

      {/* ---------- Auth panel ---------- */}
      <section className="flex items-center justify-center px-4 sm:px-8 py-10 lg:py-12">
        <div className="w-full max-w-[440px]">
          <div className="rounded-2xl border border-[#DFE5EE] bg-white shadow-[0_18px_50px_-28px_rgba(23,59,112,0.35)] overflow-hidden">
            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-[#EDF1F6]" role="tablist" aria-label="Account access">
              {(
                [
                  { id: 'signin', label: 'Sign in' },
                  { id: 'signup', label: 'Create account' },
                ] as { id: 'signin' | 'signup'; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={mode === tab.id || (mode === 'reset' && tab.id === 'signin')}
                  onClick={() => switchMode(tab.id)}
                  className={`relative py-3.5 text-[13.5px] font-semibold transition-colors ${
                    mode === tab.id || (mode === 'reset' && tab.id === 'signin')
                      ? 'text-[#173B70]'
                      : 'text-[#5F7087] hover:text-[#172B4D]'
                  }`}
                >
                  {tab.label}
                  {(mode === tab.id || (mode === 'reset' && tab.id === 'signin')) && (
                    <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[#087F8C]" />
                  )}
                </button>
              ))}
            </div>

            <div className="p-6 sm:p-7">
              <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#172B4D]">
                {mode === 'signin' && 'Welcome back'}
                {mode === 'signup' && 'Create your free account'}
                {mode === 'reset' && (resetStep === 'request' ? 'Reset your password' : 'Check your email')}
              </h2>
              <p className="mt-1 text-[13px] text-[#5F7087]">
                {mode === 'signin' && 'Your pathways, practice history and portfolio are waiting.'}
                {mode === 'signup' && 'Sign-up takes under a minute. No card, no trial, no ads.'}
                {mode === 'reset' &&
                  (resetStep === 'request'
                    ? 'Enter the email on your account and we will send a secure link to set a new password.'
                    : 'We sent you a link. Open it on this device to choose a new password.')}
              </p>

              {signUpNotice && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#B9DFCA] bg-[#E7F4ED] px-3.5 py-3 text-[12.5px] text-[#115E38]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{signUpNotice}</span>
                </div>
              )}

              {error && (
                <div
                  ref={errorRef}
                  tabIndex={-1}
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#F3C0BC] bg-[#FDECEB] px-3.5 py-3 text-[12.5px] text-[#9A1D13]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {/* ---- Sign in ---- */}
              {mode === 'signin' && (
                <form className="mt-5 space-y-4" onSubmit={handleSignIn} noValidate>
                  <div>
                    <label htmlFor="signin-email" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="signin-email"
                        type="email"
                        autoComplete="email"
                        value={signInEmail}
                        onChange={(e) => setSignInEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-invalid={errorField === 'email'}
                        className={`${inputClass('email')} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="signin-password" className="block text-[12.5px] font-semibold text-[#172B4D]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(signInEmail);
                          switchMode('reset');
                          setResetStep('request');
                        }}
                        className="text-[12px] font-semibold text-[#087F8C] hover:text-[#06636D] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="signin-password"
                        type={showSignInPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="Your password"
                        aria-invalid={errorField === 'password'}
                        className={`${inputClass('password')} pl-10 pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignInPassword((v) => !v)}
                        aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
                      >
                        {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-[12.5px] text-[#475870] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded accent-[#087F8C]"
                    />
                    Keep me signed in on this device
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-70 transition-colors"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    {busy ? 'Signing in…' : 'Sign in'}
                    {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </form>
              )}

              {/* ---- Sign up ---- */}
              {mode === 'signup' && (
                <form className="mt-5 space-y-4" onSubmit={handleSignUp} noValidate>
                  <div>
                    <label htmlFor="signup-name" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Amara Okafor"
                        aria-invalid={errorField === 'fullName'}
                        className={`${inputClass('fullName')} pl-10`}
                      />
                    </div>
                    <p className="mt-1 text-[11.5px] text-[#5F7087]">
                      This appears on your portfolio and certificates — you can change it later.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="signup-email" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-invalid={errorField === 'email'}
                        className={`${inputClass('email')} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="signup-password" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="signup-password"
                        type={showSignUpPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        placeholder="At least 10 characters"
                        aria-invalid={errorField === 'password'}
                        aria-describedby="password-guidance"
                        className={`${inputClass('password')} pl-10 pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignUpPassword((v) => !v)}
                        aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
                      >
                        {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    <div id="password-guidance" className="mt-2">
                      <div className="flex items-center gap-2" aria-hidden="true">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className={`h-1.5 flex-1 rounded-full ${
                              signUpPassword && strength.score > i
                                ? strength.score >= 3
                                  ? 'bg-[#16794A]'
                                  : strength.score === 2
                                  ? 'bg-[#F4B942]'
                                  : 'bg-[#B42318]'
                                : 'bg-[#EDF1F6]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-1.5 text-[11.5px] font-semibold text-[#475870]">
                        Password strength: <span className="text-[#172B4D]">{strength.label}</span>
                      </p>
                      <ul className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
                        {rules.slice(0, 4).map((rule) => (
                          <li
                            key={rule.id}
                            className={`flex items-center gap-1.5 text-[11.5px] ${
                              rule.met ? 'text-[#115E38]' : 'text-[#5F7087]'
                            }`}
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
                  </div>

                  <fieldset>
                    <legend className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      How will you use SkillBridge?
                    </legend>
                    <div className="space-y-2">
                      {ROLE_OPTIONS.map((option) => {
                        const Icon = option.icon;
                        const active = role === option.id;
                        return (
                          <label
                            key={option.id}
                            className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors ${
                              active
                                ? 'border-[#087F8C] bg-[#E6F4F5]'
                                : 'border-[#DFE5EE] bg-white hover:border-[#B7C5D8]'
                            }`}
                          >
                            <input
                              type="radio"
                              name="account-role"
                              value={option.id}
                              checked={active}
                              onChange={() => setRole(option.id)}
                              className="mt-1 h-4 w-4 accent-[#087F8C]"
                            />
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#172B4D]">
                                <Icon className="h-3.5 w-3.5 text-[#087F8C]" aria-hidden="true" />
                                {option.title}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-snug text-[#5F7087]">
                                {option.description}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-[11.5px] text-[#5F7087]">
                      Undecided? Everyone keeps full learner access — {ROLE_LABELS.learner.toLowerCase()} is your
                      default and additional roles can be added in Account settings.
                    </p>
                  </fieldset>

                  {role === 'admin' && (
                    <div>
                      <label htmlFor="signup-code" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                        Administrator access code
                      </label>
                      <div className="relative">
                        <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                        <input
                          id="signup-code"
                          type="text"
                          value={accessCode}
                          onChange={(e) => setAccessCode(e.target.value)}
                          placeholder="Provided by your workspace owner"
                          aria-invalid={errorField === 'accessCode'}
                          className={`${inputClass('accessCode')} pl-10 uppercase tracking-wide`}
                        />
                      </div>
                      <p className="mt-1 text-[11.5px] text-[#5F7087]">
                        This free build ships with the workspace code{' '}
                        <code className="rounded bg-[#F5F7FA] border border-[#DFE5EE] px-1.5 py-0.5 font-mono text-[11px] text-[#173B70]">
                          {ADMIN_ACCESS_CODE}
                        </code>{' '}
                        so you can review the moderation tools end to end.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#475870] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        aria-invalid={errorField === 'terms'}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#087F8C]"
                      />
                      <span>
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() => onOpenPolicy('terms')}
                          className="font-semibold text-[#087F8C] underline hover:text-[#06636D]"
                        >
                          terms of use
                        </button>{' '}
                        and{' '}
                        <button
                          type="button"
                          onClick={() => onOpenPolicy('privacy')}
                          className="font-semibold text-[#087F8C] underline hover:text-[#06636D]"
                        >
                          privacy notice
                        </button>
                        , including how my learning record is stored in this build.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-70 transition-colors"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                    {busy ? 'Creating your account…' : 'Create free account'}
                    {!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </form>
              )}

              {/* ---- Reset ---- */}
              {mode === 'reset' && resetStep === 'request' && (
                <form className="mt-5 space-y-4" onSubmit={handleRequestReset} noValidate>
                  <div>
                    <label htmlFor="reset-email" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-invalid={errorField === 'email'}
                        className={`${inputClass('email')} pl-10`}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173B70] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-70"
                  >
                    {busy ? 'Sending…' : 'Email me a reset link'}
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="w-full text-center text-[12.5px] font-semibold text-[#475870] hover:text-[#173B70]"
                  >
                    Back to sign in
                  </button>
                </form>
              )}

              {mode === 'reset' && resetStep === 'sent' && (
                <div className="mt-5 space-y-4">
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-[#B9DFCA] bg-[#E7F4ED] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#115E38]"
                  >
                    <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{resetNotice}</span>
                  </div>
                  <ul className="space-y-2 rounded-xl border border-[#DFE5EE] bg-[#FAFBFD] px-3.5 py-3 text-[12px] leading-relaxed text-[#475870]">
                    <li className="flex gap-2">
                      <span className="text-[#087F8C] font-bold">1.</span>
                      Open the email from SkillBridge and choose <span className="font-semibold">Set new password</span>.
                    </li>
                    <li className="flex gap-2">
                      <span className="text-[#087F8C] font-bold">2.</span>
                      The link brings you back here to pick a password — nothing is changed until you do.
                    </li>
                    <li className="flex gap-2">
                      <span className="text-[#087F8C] font-bold">3.</span>
                      No email within a few minutes? Check spam, then request another link.
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      setResetStep('request');
                      setError(null);
                    }}
                    className="w-full text-center text-[12.5px] font-semibold text-[#475870] hover:text-[#173B70]"
                  >
                    Use a different email
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="w-full rounded-xl border border-[#DFE5EE] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#173B70] hover:border-[#B7C5D8]"
                  >
                    Back to sign in
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-[#EDF1F6] bg-[#FAFBFD] px-6 py-3.5">
              <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[#5F7087]">
                <LifeBuoy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#087F8C]" aria-hidden="true" />
                <span>
                  {isPersistent
                    ? 'Accounts are stored on SkillBridge’s own server (Supabase, EU West). Passwords are hashed there and never kept in this browser; your progress syncs across devices.'
                    : 'We cannot reach the account service right now. Check your connection — nothing is lost, and your work syncs as soon as you are back online.'}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11.5px] text-[#5F7087]">
            <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-[#173B70] hover:underline">
              Terms of use
            </button>
            <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-[#173B70] hover:underline">
              Privacy notice
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('accessibility')}
              className="hover:text-[#173B70] hover:underline"
            >
              Accessibility
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('assessment')}
              className="hover:text-[#173B70] hover:underline"
            >
              How assessment works
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
