/**
 * Generated initials avatars.
 * Kept as inline SVG data URIs so they render instantly, need no network
 * request, and never depend on an external image host.
 */

const PALETTE: { bg: string; fg: string }[] = [
  { bg: '#173B70', fg: '#FFFFFF' },
  { bg: '#087F8C', fg: '#FFFFFF' },
  { bg: '#734A00', fg: '#FEF6E1' },
  { bg: '#112C56', fg: '#E6F4F5' },
  { bg: '#06636D', fg: '#FFFFFF' },
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100000;
  }
  return hash;
}

export function initialsFrom(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
  return `${first}${last}`.toUpperCase() || 'SB';
}

export function avatarDataUri(name: string): string {
  const initials = initialsFrom(name);
  const colour = PALETTE[hashString(name || 'SkillBridge') % PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="${initials}"><rect width="96" height="96" rx="48" fill="${colour.bg}"/><text x="48" y="50" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans, Segoe UI, system-ui, sans-serif" font-size="34" font-weight="700" fill="${colour.fg}" letter-spacing="1">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
