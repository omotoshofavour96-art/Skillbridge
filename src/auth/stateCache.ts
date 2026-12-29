import type { AppState } from '../types';
import { stateKeyFor, storage } from './storage';

/**
 * Local cache of the workspace snapshot.
 *
 * The database holds the real copy; this cache exists so the workspace paints
 * instantly on a slow connection and still opens when the person is offline.
 * Each entry records when it was written, which is how the app decides whether
 * the server or the device holds the newer version.
 */

type CachedSnapshot = { savedAt: string; state: AppState };

export function readStateCache(accountId: string): CachedSnapshot | null {
  const raw = storage.readJson<CachedSnapshot | null>(stateKeyFor(accountId), null);
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.state || !Array.isArray(raw.state.pathways) || raw.state.pathways.length === 0) return null;
  return raw;
}

export function writeStateCache(accountId: string, state: AppState): void {
  const payload: CachedSnapshot = { savedAt: new Date().toISOString(), state };
  storage.writeJson(stateKeyFor(accountId), payload);
}

export function clearStateCache(accountId: string): void {
  storage.remove(stateKeyFor(accountId));
}
