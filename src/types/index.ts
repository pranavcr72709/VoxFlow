export type View = 'dictation' | 'history' | 'settings';
export type Theme = 'dark' | 'light';
export type RecordingStatus = 'idle' | 'requesting' | 'recording' | 'error';

export interface HistoryEntry {
  id: string;
  title: string;
  text: string;
  createdAt: string;
  durationSeconds: number;
}

export interface Preferences {
  theme: Theme;
  language: string;
  shortcut: string;
}

export interface SpeechEngineCallbacks {
  onText: (finalText: string, interimText: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}
