import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Search,
  Timer,
  Pause,
  Play,
  Coffee,
  Flame,
  Wifi,
  WifiOff,
  ChevronDown,
  User,
  LogOut,
  SlidersHorizontal,
  ShieldCheck,
  CloudCheck,
  CloudUpload,
  CloudOff,
} from 'lucide-react';
import { Role, SessionDuration, ViewId } from '../types';
import { ROLE_LABELS } from '../auth/types';
import { BRAND } from '../brand';

interface TopBarProps {
  activeView: ViewId;
  sessionSecondsLeft: number;
  sessionRunning: boolean;
  preferredSession: SessionDuration;
  streakDays: number;
  restDaysProtected: number;
  lowBandwidthMode: boolean;
  /** Where the latest change is stored: in the account database, mid-save, or only on this device. */
  syncState: 'loading' | 'synced' | 'saving' | 'offline';
  accountName: string;
  accountEmail: string;
  accountAvatar: string;
  role: Role;
  roles: Role[];
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onToggleSession: () => void;
  onChangeSession: (mins: SessionDuration) => void;
  onTriggerBreak: () => void;
  onToggleLowBandwidth: () => void;
  onOpenAccount: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
}

const VIEW_TITLES: Record<ViewId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Learning Overview', subtitle: 'Progress steadily, one focused session at a time' },
  catalogue: { title: 'Learning Pathways', subtitle: 'Structured beginner-to-professional journeys' },
  pathway: { title: 'Pathway Roadmap', subtitle: 'Prerequisites, visual skill tree & modules' },
  lesson: { title: 'Lesson Studio', subtitle: 'Watch, check understanding, practice & reflect' },
  practice: { title: 'Practice & Wellbeing', subtitle: 'Short drills, flashcards & gentle pacing' },
  community: { title: 'Study Rooms', subtitle: 'Quiet sprints & constructive peer feedback' },
  portfolio: { title: 'Portfolio & Certificates', subtitle: 'Approved work, evidence & attribution' },
  mentorship: { title: BRAND.sessions, subtitle: 'One-to-one time with a tutor — learning stays free' },
  tutor: { title: BRAND.studio, subtitle: 'Post free lessons & take one-to-one requests' },
  admin: { title: 'Admin & Safety Console', subtitle: 'Moderation, review queue & pass rules' },
};

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  sessionSecondsLeft,
  sessionRunning,
  preferredSession,
  streakDays,
  restDaysProtected,
  lowBandwidthMode,
  syncState,
  accountName,
  accountEmail,
  accountAvatar,
  role,
  roles,
  onOpenMobileMenu,
  onOpenSearch,
  onToggleSession,
  onChangeSession,
  onTriggerBreak,
  onToggleLowBandwidth,
  onOpenAccount,
  onOpenSettings,
  onSignOut,
}) => {
  const meta = VIEW_TITLES[activeView];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const initials =
    accountName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'SB';

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#DFE5EE]">
      <div className="h-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: mobile menu + current view */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden rounded-lg p-2 text-[#475870] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[16px] sm:text-[17px] font-bold tracking-[-0.015em] text-[#172B4D] truncate">
              {meta.title}
            </h1>
            <p className="hidden sm:block text-[12px] text-[#5F7087] truncate">{meta.subtitle}</p>
          </div>
        </div>

        {/* Right utility controls */}
        <div className="flex items-center gap-2">
          {/* Quick search */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DFE5EE] bg-[#F5F7FA] px-2.5 sm:px-3 py-1.5 text-[12.5px] font-medium text-[#475870] hover:border-[#B7C5D8] hover:text-[#172B4D] transition-colors"
            aria-label="Search pathways and lessons"
          >
            <Search className="h-4 w-4 text-[#5F7087]" />
            <span className="hidden md:inline">Search lessons…</span>
            <kbd className="hidden xl:inline-block rounded bg-white border border-[#DFE5EE] px-1.5 py-0.2 text-[10.5px] font-mono text-[#5F7087]">
              ⌘K
            </kbd>
          </button>

          {/* Low-bandwidth / text-first mode */}
          <button
            type="button"
            onClick={onToggleLowBandwidth}
            title={
              lowBandwidthMode
                ? 'Low-bandwidth reading mode is ON (click to show full media)'
                : 'Switch to low-bandwidth text-first mode'
            }
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
              lowBandwidthMode
                ? 'bg-[#E6F4F5] border-[#087F8C] text-[#06636D]'
                : 'bg-white border-[#DFE5EE] text-[#475870] hover:border-[#B7C5D8]'
            }`}
            aria-pressed={lowBandwidthMode}
          >
            {lowBandwidthMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
            <span className="hidden xl:inline">{lowBandwidthMode ? 'Lite mode' : 'Data-saver'}</span>
          </button>

          <span
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold ${
              syncState === 'offline'
                ? 'border-[#F4B942]/45 bg-[#FFF8EA] text-[#8A6100]'
                : 'border-[#DFE5EE] bg-white text-[#5F7087]'
            }`}
            title={
              syncState === 'synced'
                ? 'Saved to your account — available on any device you sign in to.'
                : syncState === 'saving'
                  ? 'Saving to your account…'
                  : syncState === 'loading'
                    ? 'Loading your saved progress…'
                    : 'Offline: changes are kept on this device until you reconnect.'
            }
          >
            {syncState === 'offline' ? (
              <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : syncState === 'saving' || syncState === 'loading' ? (
              <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <CloudCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {syncState === 'offline'
                ? 'Offline copy'
                : syncState === 'saving' || syncState === 'loading'
                  ? 'Saving'
                  : 'Saved'}
            </span>
          </span>

          {/* Session pace timer pill */}
          <div className="hidden md:flex items-center rounded-lg border border-[#DFE5EE] bg-white overflow-hidden">
            <select
              aria-label="Choose session duration"
              value={preferredSession}
              onChange={(e) => onChangeSession(Number(e.target.value) as SessionDuration)}
              className="bg-[#F5F7FA] px-2 py-1.5 text-[12px] font-semibold text-[#173B70] border-r border-[#DFE5EE] cursor-pointer focus:outline-none"
            >
              <option value={5}>5m</option>
              <option value={15}>15m</option>
              <option value={30}>30m</option>
              <option value={60}>60m</option>
            </select>
            <button
              type="button"
              onClick={onToggleSession}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] font-semibold text-[#172B4D] hover:bg-[#F5F7FA]"
              aria-label={sessionRunning ? 'Pause study timer' : 'Start study timer'}
            >
              <Timer className={`h-3.5 w-3.5 ${sessionRunning ? 'text-[#087F8C]' : 'text-[#5F7087]'}`} />
              <span className="tnum font-mono text-[12px]">{formatClock(sessionSecondsLeft)}</span>
              {sessionRunning ? (
                <Pause className="h-3 w-3 text-[#087F8C]" />
              ) : (
                <Play className="h-3 w-3 text-[#173B70]" />
              )}
            </button>
            <button
              type="button"
              onClick={onTriggerBreak}
              title="Take a short break"
              className="border-l border-[#DFE5EE] px-2 py-1.5 text-[#5F7087] hover:bg-[#FEF6E1] hover:text-[#734A00] transition-colors"
              aria-label="Open gentle break reminder"
            >
              <Coffee className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Gentle streak indicator (amber reserved sparingly for achievement) */}
          <div
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#F0D38C] bg-[#FEF6E1] px-2.5 py-1.5 text-[12px] font-semibold text-[#734A00]"
            title={`${streakDays}-day gentle rhythm with ${restDaysProtected} rest days protected — taking breaks never resets your progress.`}
          >
            <Flame className="h-3.5 w-3.5 text-[#B47700]" aria-hidden="true" />
            <span className="tnum">{streakDays}d</span>
            <span className="hidden xl:inline font-medium text-[#734A00]/85">gentle pace</span>
          </div>

          {/* Account menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE5EE] bg-white pl-1.5 pr-2 py-1 hover:border-[#B7C5D8]"
              aria-label="Account menu"
            >
              {accountAvatar ? (
                <img
                  src={accountAvatar}
                  alt=""
                  className="h-6.5 w-6.5 rounded-full object-cover border border-[#DFE5EE]"
                  aria-hidden="true"
                />
              ) : (
                <span className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-full bg-[#173B70] text-[10.5px] font-bold text-white">
                  {initials}
                </span>
              )}
              <span className="hidden lg:block max-w-[92px] truncate text-[12px] font-semibold text-[#172B4D]">
                {accountName.split(' ')[0]}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#5F7087]" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Account"
                className="absolute right-0 mt-2 w-64 rounded-xl border border-[#DFE5EE] bg-white shadow-xl overflow-hidden animate-view"
              >
                <div className="px-4 py-3 border-b border-[#EDF1F6]">
                  <div className="text-[13px] font-bold text-[#172B4D] truncate">{accountName}</div>
                  <div className="text-[11.5px] text-[#5F7087] truncate">{accountEmail}</div>
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#EBF1F8] px-2 py-0.5 text-[10.5px] font-bold text-[#173B70]">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    {ROLE_LABELS[role]} workspace
                  </div>
                </div>
                <div className="p-1.5">
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAccount();
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
                  >
                    <User className="h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                    Profile & account
                  </button>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold text-[#475870] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-[#5F7087]" aria-hidden="true" />
                    Pace & accessibility
                  </button>
                  {roles.length > 1 && (
                    <div className="px-2.5 py-2">
                      <div className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-1.5">
                        Signed in as
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {roles.map((r) => (
                          <span
                            key={r}
                            className="rounded-full border border-[#DFE5EE] bg-[#FAFBFD] px-2 py-0.5 text-[10.5px] font-semibold text-[#475870]"
                          >
                            {ROLE_LABELS[r]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold text-[#9A1D13] hover:bg-[#FDECEB]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
