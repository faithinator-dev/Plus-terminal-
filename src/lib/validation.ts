// Validation constants synchronized verbatim with firebase-blueprint.json and firestore.rules
export const VALID_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const VALID_SYMBOL_PATTERN = /^[A-Z0-9.-]+$/;

export const MAX_ID_LENGTH = 128;
export const MAX_SYMBOL_LENGTH = 16;
export const MAX_DISPLAY_NAME_LENGTH = 120;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_PHOTO_URL_LENGTH = 512;
export const MAX_WATCHLIST_SIZE = 127;
export const MAX_ALERTS_SIZE = 50;
export const MAX_MONETARY_VALUE = 1_000_000_000;
export const ALLOWED_TICK_SPEEDS = [0, 1500, 3000] as const;

export function toHoldingDocId(symbol: string): string {
  return symbol.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, MAX_ID_LENGTH);
}

export function sanitizeDisplayName(name: string | null | undefined, email: string): string {
  const raw = (name && name.trim()) || email.split('@')[0] || 'Trader';
  return raw.slice(0, MAX_DISPLAY_NAME_LENGTH);
}

export function sanitizeWatchlist(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const sym of list) {
    const clean = sym.toUpperCase().trim();
    if (
      clean.length >= 1 &&
      clean.length <= MAX_SYMBOL_LENGTH &&
      VALID_SYMBOL_PATTERN.test(clean) &&
      !seen.has(clean)
    ) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= MAX_WATCHLIST_SIZE) break;
    }
  }
  return out;
}

export function clampTickSpeed(ms: number): 0 | 1500 | 3000 {
  if (ms === 0 || ms === 1500 || ms === 3000) return ms;
  return 1500;
}
