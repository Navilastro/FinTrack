function trimTrailingSlashes(url) {
  let clean = String(url || '').trim();
  while (clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const API_BASE_URL = trimTrailingSlashes(rawApiUrl);
export const SESSION_STORAGE_KEY = 'fintrack_session';
