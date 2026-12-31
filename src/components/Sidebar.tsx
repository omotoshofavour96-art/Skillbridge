import React from 'react';
import {
  LayoutDashboard,
  Compass,
  PlayCircle,
  Layers,
  Users,
  Briefcase,
  PenTool,
  ShieldCheck,
  X,
  HeartHandshake,
  SlidersHorizontal,
  LogOut,
  Settings2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Role, ViewId } from '../types';
import { BRAND } from '../brand';

interface SidebarProps {
  activeView: ViewId;
  role: Role;
  roles: Role[];
  learnerName: string;
  learnerEmail: string;
  learnerAvatar: string;
  openPendingCount: number;
  openReportsCount: number;
  candidateCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: ViewId) => void;
  onSwitchRole: (role: Role) => void;
  onOpenSettings: () => void;
  onOpenAccount: () => void;
  onSignOut: () => void;
}

interface NavItem {
  id: ViewId;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  badgeTone?: 'amber' | 'teal' | 'error';
}

const ROLE_TABS: { id: Role; label: string }[] = [
  { id: 'learner', label: BRAND.learner },
  { id: 'tutor', label: BRAND.tutor },
  { id: 'admin', label: 'Admin' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  role,
  roles,
  learnerName,
  learnerEmail,
  learnerAvatar,
  openPendingCount,
  openReportsCount,
  candidateCount,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onSwitchRole,
  onOpenSettings,
  onOpenAccount,
  onSignOut,
}) => {
  const learnerNav: NavItem[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'catalogue', label: 'Pathways', icon: Compass },
    { id: 'lesson', label: 'Lesson Player', icon: PlayCircle },
    { id: 'practice', label: 'Practice & Pace', icon: Layers },
    { id: 'community', label: 'Study Rooms', icon: Users },
    { id: 'mentorship', label: BRAND.sessions, icon: HeartHandshake },
    {
      id: 'portfolio',
      label: 'Portfolio & Certs',
      icon: Briefcase,
      badge: candidateCount > 0 ? candidateCount : undefined,
      badgeTone: 'amber',
    },
  ];

  const allWorkspaceItems: NavItem[] = [
    {
      id: 'tutor',
      label: BRAND.studio,
      icon: PenTool,
      badge: openPendingCount > 0 ? openPendingCount : undefined,
      badgeTone: 'teal',
    },
    {
      id: 'admin',
      label: 'Admin & Safety',
      icon: ShieldCheck,
      badge: openReportsCount > 0 ? openReportsCount : undefined,
      badgeTone: 'error',
    },
  ];
  const workspaceNav = allWorkspaceItems.filter((item) => roles.includes(item.id as Role));

  const handleNav = (view: ViewId) => {
    onNavigate(view);
    onCloseMobile();
  };

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeView === item.id || (activeView === 'pathway' && item.id === 'catalogue');
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => handleNav(item.id)}
          aria-current={isActive ? 'page' : undefined}
          className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors ${
            isActive
              ? 'bg-[#EBF1F8] text-[#173B70]'
              : 'text-[#475870] hover:bg-[#F5F7FA] hover:text-[#172B4D]'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-[#173B70]' : 'text-[#5F7087]'}`} />
            <span className="truncate">{item.label}</span>
          </span>
          {item.badge !== undefined && (
            <span
              className={`tnum inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                item.badgeTone === 'amber'
                  ? 'bg-[#F4B942] text-[#172B4D]'
                  : item.badgeTone === 'error'
                  ? 'bg-[#FDECEB] text-[#9A1D13]'
                  : 'bg-[#E6F4F5] text-[#06636D]'
              }`}
            >
              {item.badge}
            </span>
          )}
        </button>
      </li>
    );
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#DFE5EE]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#EDF1F6]">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="text-left focus-visible:outline-2"
          aria-label="Go to SkillBridge overview"
        >
          <BrandLogo />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-[#5F7087] hover:bg-[#F5F7FA] hover:text-[#172B4D]"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
        <div>
          <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[#5F7087]">
            Learning
          </div>
          <ul className="space-y-1">{learnerNav.map(renderItem)}</ul>
        </div>

        {workspaceNav.length > 0 && (
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-[0.07em] text-[#5F7087]">
              Your workspace
            </div>
            <ul className="space-y-1">{workspaceNav.map(renderItem)}</ul>
          </div>
        )}

        {/* Free & open mission card */}
        <div className="mx-1 rounded-xl bg-[#F5F7FA] border border-[#DFE5EE] p-3.5">
          <div className="flex items-center gap-2 text-[#173B70] font-semibold text-[12.5px]">
            <HeartHandshake className="h-4 w-4 text-[#087F8C] shrink-0" />
            <span>Free &amp; human-centered</span>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#475870]">
            Every lesson, video and certificate is free — no ads, no pressure. One-to-one time with a tutor is the only paid extra, and only if you want it.
          </p>
        </div>
      </nav>

      {/* Workspace switcher & account footer */}
      <div className="border-t border-[#EDF1F6] p-3.5 space-y-3 bg-[#FAFBFD]">
        {roles.length > 1 && (
          <div>
            <span className="block px-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#5F7087] mb-1.5">
              Workspace
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#EDF1F6] p-1" role="group" aria-label="Switch workspace">
              {ROLE_TABS.filter((tab) => roles.includes(tab.id)).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onSwitchRole(tab.id);
                    if (tab.id === 'tutor') handleNav('tutor');
                    else if (tab.id === 'admin') handleNav('admin');
                    else handleNav('dashboard');
                  }}
                  aria-pressed={role === tab.id}
                  className={`rounded-md py-1 text-[11.5px] font-semibold transition-all ${
                    role === tab.id
                      ? 'bg-white text-[#173B70] shadow-xs'
                      : 'text-[#475870] hover:text-[#172B4D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5 px-0.5">
          <button
            type="button"
            onClick={onOpenAccount}
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity"
            aria-label="Open account settings"
          >
            <img
              src={learnerAvatar}
              alt=""
              className="h-9 w-9 rounded-full object-cover border border-[#DFE5EE] shrink-0 bg-white"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-[#172B4D]">{learnerName}</div>
              <div className="truncate text-[11px] text-[#5F7087]">{learnerEmail}</div>
            </div>
          </button>
          <div className="flex items-center">
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-lg p-1.5 text-[#5F7087] hover:bg-white hover:text-[#173B70] border border-transparent hover:border-[#DFE5EE]"
              aria-label="Pace and accessibility preferences"
              title="Pace & accessibility"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenAccount}
              className="rounded-lg p-1.5 text-[#5F7087] hover:bg-white hover:text-[#173B70] border border-transparent hover:border-[#DFE5EE]"
              aria-label="Account settings"
              title="Account settings"
            >
              <Settings2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-lg p-1.5 text-[#5F7087] hover:bg-white hover:text-[#9A1D13] border border-transparent hover:border-[#DFE5EE]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen z-30">
        {navContent}
      </aside>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#172B4D]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
