import type { HistoryEntry, Preferences } from '../types';

const HISTORY_KEY = 'voxflow.history.v1';
const PREFERENCES_KEY = 'voxflow.preferences.v1';

const defaultPreferences: Preferences = { theme: 'dark', language: 'en-US', shortcut: 'Space' };

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const storage = {
  getHistory: (): HistoryEntry[] => readJson<HistoryEntry[]>(HISTORY_KEY, []),
  saveHistory: (entries: HistoryEntry[]) => localStorage.setItem(HISTORY_KEY, JSON.stringify(entries)),
  getPreferences: (): Preferences => ({ ...defaultPreferences, ...readJson<Partial<Preferences>>(PREFERENCES_KEY, {}) }),
  savePreferences: (preferences: Preferences) => localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)),
};
