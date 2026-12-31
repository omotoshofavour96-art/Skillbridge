import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  KeyRound,
  LogOut,
  Mail,
  PenTool,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { AccountRole, ROLE_LABELS } from '../auth/types';
import { avatarDataUri } from '../utils/avatar';
import { shortDate } from '../utils/dates';
import { PolicyKey } from './TrustModal';

type Tab = 'profile' | 'security' | 'access' | 'data';

interface AccountModalProps {
  onClose: () => void;
  onSignOut: () => void;
  onExportData: () => void;
  onOpenPolicy: (key: PolicyKey) => void;
  progressSummary: { lessons: number; projects: number; xp: number; joined: string };
}

export const AccountModal: React.FC<AccountModalProps> = ({
  onClose,
  onSignOut,
  onExportData,
  onOpenPolicy,
  progressSummary,
}) => {
  const {
    account,
    changePassword,
    updateProfile,
    updateEmail,
    addRole,
    deleteAccount,
    isPersistent,
  } = useAuth();

  const [tab, setTab] = useState<Tab>('profile');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  // Profile
  const [fullName, setFullName] = useState(account?.fullName ?? '');
  const [headline, setHeadline] = useState(account?.headline ?? '');
  const [avatar, setAvatar] = useState(account?.avatar ?? '');

  // Security
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [emailDraft, setEmailDraft] = useState(account?.email ?? '');
  const [emailPassword, setEmailPassword] = useState('');

  // Access
  const [accessCode, setAccessCode] = useState('');

  // Delete
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [pending, setPending] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!account) return null;

  // Learners and tutors never see role management: the workspace switcher and the
  // administrator tools simply do not exist for them. Only an administrator sees this tab.
  const isAdministrator = account.roles.includes('admin');
  const tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'security', label: 'Sign-in & security' },
    ...(isAdministrator ? [{ id: 'access' as const, label: 'Roles & access' }] : []),
    { id: 'data', label: 'Data & privacy' },
  ];

  const saveProfile = async () => {
    setPending(true);
    const result = await updateProfile({ fullName, headline, avatar });
    setPending(false);
    setNotice(
      result.ok
        ? { tone: 'ok', text: 'Profile updated on your account and everywhere in your workspace.' }
        : { tone: 'error', text: result.error }
    );
  };

  const savePassword = async () => {
    setPending(true);
    const result = await changePassword(currentPassword, newPassword);
    setPending(false);
    if (result.ok) {
      setCurrentPassword('');
      setNewPassword('');
    }
    setNotice({ tone: result.ok ? 'ok' : 'error', text: result.ok ? 'Password changed.' : result.error });
  };

  const saveEmail = async () => {
    setPending(true);
    const result = await updateEmail(emailDraft, emailPassword);
    setPending(false);
    if (result.ok) setEmailPassword('');
    setNotice({
      tone: result.ok ? 'ok' : 'error',
      text: result.ok ? (result.notice ?? 'Email address updated.') : result.error,
    });
  };

  const grantRole = async (role: AccountRole) => {
    setPending(true);
    const result = await addRole(role, accessCode);
    setPending(false);
    setNotice({
      tone: result.ok ? 'ok' : 'error',
      text: result.ok ? `${ROLE_LABELS[role]} access enabled.` : result.error,
    });
    if (result.ok) setAccessCode('');
  };

  const performDelete = async () => {
    setPending(true);
    const result = await deleteAccount(deletePassword);
    setPending(false);
    if (result.ok) {
      onSignOut();
      onClose();
    } else {
      setNotice({ tone: 'error', text: result.error });
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DFE5EE] bg-white px-3 py-2.5 text-[13.5px] text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#087F8C]/35';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B4D]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Account settings"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl bg-white border border-[#DFE5EE] shadow-2xl animate-view flex flex-col"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#EDF1F6]">
          <div className="flex items-center gap-3">
            <img
              src={account.avatar || avatarDataUri(account.fullName)}
              alt=""
              className="h-11 w-11 rounded-full border border-[#DFE5EE]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-[16px] font-bold text-[#172B4D]">{account.fullName}</h2>
              <p className="text-[12px] text-[#5F7087]">
                {account.email} · {account.roles.map((r) => ROLE_LABELS[r]).join(' + ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
            aria-label="Close account settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row min-h-0 flex-1">
          <div
            className="sm:w-52 shrink-0 border-b sm:border-b-0 sm:border-r border-[#EDF1F6] bg-[#FAFBFD] px-3 py-3"
            role="tablist"
            aria-label="Account sections"
          >
            <div className="flex sm:flex-col gap-1 overflow-x-auto">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={tab === item.id}
                  onClick={() => {
                    setTab(item.id);
                    setNotice(null);
                  }}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-[12.5px] font-semibold transition-colors ${
                    tab === item.id
                      ? 'bg-white text-[#173B70] border border-[#DFE5EE] shadow-xs'
                      : 'text-[#475870] hover:bg-white/70'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-3 hidden sm:block rounded-lg border border-[#DFE5EE] bg-white p-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087]">Your record</p>
              <dl className="mt-1.5 space-y-1 text-[11.5px] text-[#475870]">
                <div className="flex justify-between gap-2">
                  <dt>Joined</dt>
                  <dd className="font-semibold text-[#172B4D]">{shortDate(progressSummary.joined)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Lessons</dt>
                  <dd className="font-semibold text-[#172B4D]">{progressSummary.lessons}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Projects</dt>
                  <dd className="font-semibold text-[#172B4D]">{progressSummary.projects}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>XP</dt>
                  <dd className="font-semibold text-[#172B4D]">{progressSummary.xp}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {notice && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] ${
                  notice.tone === 'ok'
                    ? 'border-[#B9DFCA] bg-[#E7F4ED] text-[#115E38]'
                    : 'border-[#F3C0BC] bg-[#FDECEB] text-[#9A1D13]'
                }`}
              >
                {notice.tone === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{notice.text}</span>
              </div>
            )}

            {tab === 'profile' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="account-name" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                    <input
                      id="account-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#5F7087]">
                    Printed on completion certificates and shared portfolios.
                  </p>
                </div>
                <div>
                  <label htmlFor="account-headline" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                    Headline
                  </label>
                  <input
                    id="account-headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Aspiring brand & interface designer · Lagos"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="account-avatar" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                    Profile photo URL <span className="font-normal text-[#5F7087]">(optional)</span>
                  </label>
                  <input
                    id="account-avatar"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://…"
                    className={inputClass}
                  />
                  <p className="mt-1 text-[11.5px] text-[#5F7087]">
                    Leave blank to use the generated initials avatar — it always loads, even offline.
                  </p>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={saveProfile}
                    className="rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#112C56]"
                  >
                    Save profile
                  </button>
                </div>
              </div>
            )}

            {tab === 'security' && (
              <div className="space-y-6">
                <section className="space-y-3">
                  <h3 className="text-[13.5px] font-bold text-[#172B4D]">Change your password</h3>
                  <div>
                    <label htmlFor="current-password" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Current password
                    </label>
                    <input
                      id="current-password"
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="new-password" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      New password
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={inputClass}
                    />
                    <p className="mt-1 text-[11.5px] text-[#5F7087]">
                      10+ characters with upper case, lower case and a number. Hashed by Supabase Auth, never stored in the browser.
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={savePassword}
                      disabled={pending || !currentPassword || !newPassword}
                      className="rounded-xl bg-[#173B70] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#112C56] disabled:opacity-50"
                    >
                      Update password
                    </button>
                  </div>
                </section>

                <section className="space-y-3 border-t border-[#EDF1F6] pt-5">
                  <h3 className="text-[13.5px] font-bold text-[#172B4D]">Email address</h3>
                  <div>
                    <label htmlFor="account-email" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="account-email"
                        type="email"
                        value={emailDraft}
                        onChange={(e) => setEmailDraft(e.target.value)}
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="email-password" className="block text-[12.5px] font-semibold text-[#172B4D] mb-1.5">
                      Confirm with your password
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                      <input
                        id="email-password"
                        type="password"
                        value={emailPassword}
                        onChange={(e) => setEmailPassword(e.target.value)}
                        className={`${inputClass} pl-9`}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={saveEmail}
                      disabled={pending || !emailPassword}
                      className="rounded-xl border border-[#DFE5EE] bg-white px-4 py-2 text-[13px] font-semibold text-[#172B4D] hover:border-[#B7C5D8] disabled:opacity-50"
                    >
                      Update email
                    </button>
                  </div>
                </section>

                <section className="border-t border-[#EDF1F6] pt-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[13.5px] font-bold text-[#172B4D]">Sign out of this device</h3>
                    <p className="text-[11.5px] text-[#5F7087]">
                      Your progress is saved before the session closes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#172B4D] hover:border-[#B7C5D8]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </section>
              </div>
            )}

            {tab === 'access' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[13.5px] font-bold text-[#172B4D]">Roles on this account</h3>
                  <p className="mt-0.5 text-[11.5px] text-[#5F7087]">
                    Learning access is always included. Extra roles unlock the workspaces you see in the sidebar.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {(['learner', 'tutor', 'admin'] as AccountRole[]).map((role) => {
                      const held = account.roles.includes(role);
                      return (
                        <li
                          key={role}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2.5"
                        >
                          <div>
                            <div className="text-[13px] font-semibold text-[#172B4D]">{ROLE_LABELS[role]}</div>
                            <div className="text-[11.5px] text-[#5F7087]">
                              {role === 'learner' && 'Pathways, practice, projects, portfolio and certificates.'}
                              {role === 'tutor' && 'Lesson submissions, review status and mentor feedback.'}
                              {role === 'admin' && 'Moderation, review queue, pass rules and role grants.'}
                            </div>
                          </div>
                          {held ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4ED] px-2.5 py-1 text-[11px] font-bold text-[#115E38]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Active
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => grantRole(role)}
                              className="rounded-lg border border-[#DFE5EE] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#173B70] hover:border-[#B7C5D8]"
                            >
                              Add
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {!account.roles.includes('tutor') && (
                  <div className="rounded-xl border border-[#D6E1EE] bg-[#F7FAFD] p-4">
                    <h4 className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#173B70]">
                      <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                      Teaching on SkillBridge
                    </h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#475870]">
                      Tutors submit original lessons that are reviewed for accuracy, rights and suitability before
                      publication. Add the role above to open the Tutor &amp; Mentor workspace.
                    </p>
                  </div>
                )}

                {!account.roles.includes('admin') && (
                  <div className="rounded-xl border border-[#F0D38C] bg-[#FEF6E1] p-4">
                    <h4 className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#734A00]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Administrator access
                    </h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#734A00]/90">
                      Administrator tools affect other people’s content and the platform’s pass rules, so they need a
                      workspace code issued by the workspace owner. Ask them for it — it is never shown in the app.
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <input
                        value={accessCode}
                        onChange={(e) => setAccessCode(e.target.value)}
                        placeholder="Workspace access code"
                        className={`${inputClass} uppercase tracking-wide`}
                      />
                      <button
                        type="button"
                        onClick={() => grantRole('admin')}
                        className="shrink-0 rounded-xl bg-[#734A00] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#5C3B00]"
                      >
                        Unlock
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'data' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#DFE5EE] bg-[#F7FAFD] p-4">
                  <h3 className="text-[13px] font-bold text-[#172B4D]">Where your record lives</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#475870]">
                    Your account is held in SkillBridge&rsquo;s own database (Supabase, London / eu-west-2): your email,
                    a securely hashed password, your roles and a synced copy of your progress. Passwords are hashed by
                    Supabase Auth and never stored in this browser. Each device keeps a local copy so the workspace opens
                    instantly and keeps working if your connection drops.
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-[11.5px] font-semibold text-[#475870]">
                    {isPersistent ? (
                      <>
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16794A]" aria-hidden="true" />
                        Synced with your account — sign in on another device and your pathways, XP and portfolio are
                        already there.
                      </>
                    ) : (
                      <>
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B47700]" aria-hidden="true" />
                        The account service is unreachable right now. Your work is safe on this device and will sync
                        when the connection returns.
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DFE5EE] bg-white p-4">
                  <div>
                    <h3 className="text-[13px] font-bold text-[#172B4D]">Export your data</h3>
                    <p className="text-[11.5px] text-[#5F7087]">
                      A machine-readable JSON copy: profile, progress, projects, feedback and settings.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExportData}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE5EE] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#173B70] hover:border-[#B7C5D8]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download JSON
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['privacy', 'terms', 'data', 'accessibility'] as PolicyKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onOpenPolicy(key)}
                      className="rounded-lg border border-[#DFE5EE] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#475870] hover:border-[#B7C5D8] hover:text-[#173B70]"
                    >
                      {key === 'privacy'
                        ? 'Privacy notice'
                        : key === 'terms'
                        ? 'Terms of use'
                        : key === 'data'
                        ? 'Data in this build'
                        : 'Accessibility'}
                    </button>
                  ))}
                </div>

                <section className="rounded-xl border border-[#F3C0BC] bg-[#FDECEB]/60 p-4">
                  <h3 className="flex items-center gap-1.5 text-[13px] font-bold text-[#9A1D13]">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete this account
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#7A2018]">
                    This permanently deletes your account, profile, progress, projects, feedback and certificates from
                    SkillBridge&rsquo;s database. It cannot be undone and there is no backup elsewhere.
                  </p>
                  {!showDelete ? (
                    <button
                      type="button"
                      onClick={() => setShowDelete(true)}
                      className="mt-2.5 rounded-xl border border-[#F3C0BC] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#9A1D13] hover:bg-[#FDECEB]"
                    >
                      Start account deletion
                    </button>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      <div>
                        <label htmlFor="delete-confirm" className="block text-[11.5px] font-semibold text-[#7A2018] mb-1">
                          Type DELETE to confirm
                        </label>
                        <input
                          id="delete-confirm"
                          value={deleteConfirm}
                          onChange={(e) => setDeleteConfirm(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label htmlFor="delete-password" className="block text-[11.5px] font-semibold text-[#7A2018] mb-1">
                          Your password
                        </label>
                        <input
                          id="delete-password"
                          type="password"
                          value={deletePassword}
                          onChange={(e) => setDeletePassword(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={performDelete}
                          disabled={deleteConfirm !== 'DELETE' || !deletePassword || pending}
                          className="rounded-xl bg-[#B42318] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#93190F] disabled:opacity-50"
                        >
                          {pending ? 'Deleting…' : 'Delete permanently'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowDelete(false);
                            setDeleteConfirm('');
                            setDeletePassword('');
                          }}
                          className="rounded-xl border border-[#F3C0BC] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#9A1D13]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
