export const STORAGE_KEYS = {
  theme: 'nfl-theme',
  favorites: 'nfl-favorites',
} as const;

export function readStorage(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}
