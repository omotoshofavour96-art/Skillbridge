import { ViewId } from '../types';
import { AccountRole } from './types';

/** Every role can learn — the learning surface is never paywalled or restricted. */
export const LEARNING_VIEWS: ViewId[] = [
  'dashboard',
  'catalogue',
  'pathway',
  'lesson',
  'practice',
  'community',
  'portfolio',
  'mentorship',
];

const ROLE_VIEWS: Record<AccountRole, ViewId[]> = {
  learner: LEARNING_VIEWS,
  tutor: [...LEARNING_VIEWS, 'tutor'],
  admin: [...LEARNING_VIEWS, 'admin'],
};

export function viewsForRoles(roles: AccountRole[]): ViewId[] {
  const set = new Set<ViewId>();
  roles.forEach((role) => ROLE_VIEWS[role].forEach((v) => set.add(v)));
  return Array.from(set);
}

export function canAccess(view: ViewId, roles: AccountRole[]): boolean {
  if (view === 'pathway' || view === 'lesson') return true;
  return viewsForRoles(roles).includes(view);
}

export function landingViewFor(role: AccountRole): ViewId {
  if (role === 'admin') return 'admin';
  if (role === 'tutor') return 'tutor';
  return 'dashboard';
}
