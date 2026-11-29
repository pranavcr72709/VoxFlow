import { useEffect, useState } from 'react';
import { Copy, Mic, MicOff, Settings2, AudioLines, Check, History, Command, Sparkles, ShieldCheck, Globe2, Trash2, Sun, Moon, X, ChevronRight, Clock3, CircleHelp } from 'lucide-react';
import { useDictation } from './hooks/useDictation';
import { storage } from './services/storage';
import { BrowserSpeechEngine } from './services/speechEngine';
import type { HistoryEntry, Preferences, View } from './types';
import './styles.css';

const languages = [
  ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['es-ES', 'Español'], ['fr-FR', 'Français'],
  ['de-DE', 'Deutsch'], ['it-IT', 'Italiano'], ['pt-BR', 'Português (Brasil)'], ['ja-JP', '日本語'],
];
const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default function App() {
  const [preferences, setPreferences] = useState<Preferences>(() => storage.getPreferences());
  const [history, setHistory] = useState<HistoryEntry[]>(() => storage.getHistory());
  const [view, setView] = useState<View>('dictation');
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState(() => new Date());

  const updatePreferences = (next: Preferences) => { setPreferences(next); storage.savePreferences(next); };
  const addHistory = (text: string, durationSeconds: number) => {
    const entry: HistoryEntry = { id: crypto.randomUUID(), title: text.split(/\s+/).slice(0, 7).join(' ') || 'New dictation', text, createdAt: new Date().toISOString(), durationSeconds };
    setHistory((previous) => { const next = [entry, ...previous].slice(0, 100); storage.saveHistory(next); return next; });
  };
  const dictation = useDictation(preferences.language, addHistory);

  useEffect(() => { document.documentElement.dataset.theme = preferences.theme; }, [preferences.theme]);
  useEffect(() => { const timer = window.setInterval(() => setClock(new Date()), 1000); return () => window.clearInterval(timer); }, []);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.code !== 'Space' || event.repeat || target?.matches('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      if (dictation.status === 'recording') dictation.stop(); else if (dictation.status === 'idle' || dictation.status === 'error') dictation.start();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dictation.status, dictation.start, dictation.stop]);

  const copyText = async (text: string) => {
    if (!text.trim()) return;
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { dictation.resetError(); }
  };
  const removeEntry = (id: string) => setHistory((previous) => { const next = previous.filter((entry) => entry.id !== id); storage.saveHistory(next); return next; });
  const supported = BrowserSpeechEngine.isSupported();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setView('dictation'); }}><span className="brand-mark"><AudioLines size={20} /></span><span>voxflow<span className="brand-dot">.</span></span></a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={view === 'dictation' ? 'nav-item active' : 'nav-item'} onClick={() => setView('dictation')}><Mic size={17} /> Dictation <span className="nav-shortcut">⌘ 1</span></button>
          <button className={view === 'history' ? 'nav-item active' : 'nav-item'} onClick={() => setView('history')}><History size={17} /> History <span className="count-pill">{history.length}</span></button>
          <button className={view === 'settings' ? 'nav-item active' : 'nav-item'} onClick={() => setView('settings')}><Settings2 size={17} /> Settings</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={17} /><div><strong>Your words stay yours</strong><span>Saved only on this device.</span></div></div>
          <div className="profile"><div className="avatar">V</div><div><strong>Personal workspace</strong><span>VoxFlow Preview</span></div><ChevronRight size={15} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{view === 'dictation' ? 'Dictation' : view === 'history' ? 'History' : 'Settings'}</b></div><div className="top-actions"><span className="local-badge"><span /> Local & private</span><button className="icon-button theme-toggle" title="Toggle theme" onClick={() => updatePreferences({ ...preferences, theme: preferences.theme === 'dark' ? 'light' : 'dark' })}>{preferences.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button><div className="clock">{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div></div></header>

          {view === 'dictation' && <section className="dashboard page-enter">
            <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR VOICE, IN FLOW</div><h1>Good {clock.getHours() < 12 ? 'morning' : clock.getHours() < 18 ? 'afternoon' : 'evening'}.</h1><p className="subtitle">Let your thoughts find their words.</p></div><button className="language-select" onClick={() => setView('settings')}><Globe2 size={15} /> {languages.find(([code]) => code === preferences.language)?.[1] ?? preferences.language}<ChevronRight size={14} /></button></div>

            <div className={`recording-card ${dictation.status === 'recording' ? 'is-recording' : ''}`}>
              <div className="card-topline"><div className="live-state"><span className={`status-dot ${dictation.status}`} />{dictation.status === 'recording' ? 'LISTENING' : dictation.status === 'requesting' ? 'CONNECTING' : 'READY WHEN YOU ARE'}</div><span className="engine-label"><span className="engine-pulse" /> BROWSER SPEECH ENGINE</span></div>
              <div className="orb-wrap"><div className={`orb-halo ${dictation.status === 'recording' ? 'active' : ''}`} /><button className={`mic-orb ${dictation.status === 'recording' ? 'recording' : ''}`} onClick={() => dictation.status === 'recording' ? dictation.stop() : dictation.start()} disabled={dictation.status === 'requesting'} aria-label={dictation.status === 'recording' ? 'Stop dictation' : 'Start dictation'}><div className="orb-shine" />{dictation.status === 'recording' ? <MicOff size={28} /> : <Mic size={29} />}</button></div>
              <div className="recording-prompt">{dictation.status === 'recording' ? <><strong>I'm listening</strong><span>Your words will appear below</span></> : dictation.status === 'requesting' ? <><strong>Waking up the mic</strong><span>Allow microphone access if prompted</span></> : <><strong>Tap to start speaking</strong><span>Or press <kbd>Space</kbd> to begin</span></>}</div>
              <div className="recording-footer"><div className="duration"><Clock3 size={14} /><span>{formatTime(dictation.elapsed)}</span></div><div className="waveform" aria-hidden="true">{Array.from({ length: 31 }, (_, index) => <i key={index} style={{ '--bar': `${12 + ((index * 19) % 29)}%` } as React.CSSProperties} />)}</div><button className="push-hint" onClick={() => dictation.status === 'recording' ? dictation.stop() : dictation.start()}><Command size={13} /> Space</button></div>
            </div>

            {!supported && <div className="notice warning"><CircleHelp size={17} /><span><b>Speech recognition isn't available here.</b> Use Chrome or Edge over HTTPS to dictate.</span></div>}
            {dictation.error && <div className="notice error"><CircleHelp size={17} /><span>{dictation.error}</span><button onClick={dictation.resetError} aria-label="Dismiss error"><X size={15} /></button></div>}

            <div className="transcript-heading"><div><div className="section-title">Your transcription</div><div className="section-caption">Real-time words, ready when you are.</div></div><button className="copy-button" disabled={!dictation.text.trim()} onClick={() => void copyText(dictation.text)}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy text'}</button></div>
            <div className={`transcript-box ${dictation.text ? 'has-text' : ''}`}>{dictation.text ? <p>{dictation.finalText}<span className="interim">{dictation.text.slice(dictation.finalText.length)}</span></p> : <div className="empty-transcript"><Sparkles size={16} /><span>Your transcription will appear here</span></div>}</div>
            <div className="below-note"><span>Speech recognition is provided by your browser.</span><button onClick={() => setView('settings')}>Configure settings <ChevronRight size={13} /></button></div>
          </section>}

          {view === 'history' && <section className="subpage page-enter"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR WORDS</div><h1>History</h1><p className="subtitle">A little memory for everything you say.</p></div>{history.length > 0 && <span className="history-total">{history.length} {history.length === 1 ? 'entry' : 'entries'}</span>}</div>
            {history.length ? <div className="history-list">{history.map((entry) => <article className="history-item" key={entry.id}><div className="history-icon"><AudioLines size={17} /></div><div className="history-content"><div className="history-meta"><strong>{entry.title}</strong><span>{new Date(entry.createdAt).toLocaleString()} · {formatTime(entry.durationSeconds)}</span></div><p>{entry.text}</p></div><div className="history-actions"><button title="Copy transcription" onClick={() => void copyText(entry.text)}><Copy size={15} /></button><button title="Delete transcription" onClick={() => removeEntry(entry.id)}><Trash2 size={15} /></button></div></article>)}</div> : <div className="empty-state"><div className="empty-icon"><History size={22} /></div><strong>No dictations yet</strong><span>Your completed recordings will live here, stored only on this device.</span><button className="primary-small" onClick={() => setView('dictation')}>Start your first dictation</button></div>}
          </section>}

          {view === 'settings' && <section className="subpage page-enter"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> MAKE IT YOURS</div><h1>Settings</h1><p className="subtitle">A few small things to make VoxFlow feel like yours.</p></div></div>
            <div className="settings-group"><div className="settings-group-title">PREFERENCES</div><div className="setting-row"><div className="setting-icon"><Globe2 size={17} /></div><div className="setting-copy"><strong>Recognition language</strong><span>Choose the language you'll be speaking.</span></div><select value={preferences.language} onChange={(event) => updatePreferences({ ...preferences, language: event.target.value })}>{languages.map(([code, label]) => <option value={code} key={code}>{label}</option>)}</select></div><div className="setting-row"><div className="setting-icon">{preferences.theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}</div><div className="setting-copy"><strong>Appearance</strong><span>Choose how VoxFlow looks on this device.</span></div><div className="theme-options"><button className={preferences.theme === 'dark' ? 'selected' : ''} onClick={() => updatePreferences({ ...preferences, theme: 'dark' })}><Moon size={14} /> Dark</button><button className={preferences.theme === 'light' ? 'selected' : ''} onClick={() => updatePreferences({ ...preferences, theme: 'light' })}><Sun size={14} /> Light</button></div></div><div className="setting-row"><div className="setting-icon"><Command size={17} /></div><div className="setting-copy"><strong>Keyboard shortcut</strong><span>While this tab is active, Space starts and stops dictation.</span></div><kbd className="shortcut-display">Space</kbd></div></div>
            <div className="settings-group"><div className="settings-group-title">ABOUT & PRIVACY</div><div className="setting-row"><div className="setting-icon"><ShieldCheck size={17} /></div><div className="setting-copy"><strong>Private by design</strong><span>Dictation history and preferences are stored locally in your browser.</span></div><span className="status-chip">ON THIS DEVICE</span></div><div className="setting-row"><div className="setting-icon"><AudioLines size={17} /></div><div className="setting-copy"><strong>Speech engine</strong><span>Browser-native recognition. Availability and processing depend on your browser.</span></div><span className={`status-chip ${supported ? '' : 'unavailable'}`}>{supported ? 'AVAILABLE' : 'UNAVAILABLE'}</span></div></div>
            <div className="about-card"><div className="about-logo"><AudioLines size={19} /></div><div><strong>VoxFlow <span>0.1.0</span></strong><p>A calmer way to get your thoughts into text. AI formatting and native macOS features are not connected in this preview.</p></div></div>
          </section>}
          <footer className="app-footer"><span>Made for the thoughts that move too fast to type.</span><span>VOXFLOW · PREVIEW</span></footer>
      </main>
    </div>
  );
}
