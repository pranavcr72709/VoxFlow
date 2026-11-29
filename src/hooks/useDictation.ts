import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserSpeechEngine } from '../services/speechEngine';
import type { RecordingStatus } from '../types';

export function useDictation(language: string, onComplete: (text: string, duration: number) => void) {
  const engine = useRef(new BrowserSpeechEngine());
  const onCompleteRef = useRef(onComplete);
  const startedAt = useRef<number | null>(null);
  const completedRef = useRef(false);
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [finalText, setFinalText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState('');
  onCompleteRef.current = onComplete;

  const start = useCallback(async () => {
    if (status === 'recording' || status === 'requesting') return;
    setError(''); setFinalText(''); setInterimText(''); setStatus('requesting'); completedRef.current = false;
    try {
      await engine.current.start(language, {
        onText: (final, interim) => { setFinalText(final); setInterimText(interim); },
        onError: (message) => { setError(message); setStatus('error'); },
        onEnd: () => {
          setStatus((current) => current === 'error' ? 'error' : 'idle');
          if (!completedRef.current) {
            completedRef.current = true;
            const duration = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : 0;
            const text = finalTextRef.current;
            if (text.trim()) onCompleteRef.current(text.trim(), duration);
          }
        },
      });
      startedAt.current = Date.now();
      setStatus('recording');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to start dictation.');
      setStatus('error');
    }
  }, [language, status]);

  const finalTextRef = useRef(finalText);
  finalTextRef.current = finalText;

  const stop = useCallback(() => { if (status === 'recording') engine.current.stop(); }, [status]);
  const resetError = useCallback(() => { setError(''); setStatus('idle'); }, []);
  const elapsed = useRecordingClock(status, startedAt);
  return { status, text: finalText + interimText, finalText, error, elapsed, start, stop, resetError };
}

function useRecordingClock(status: RecordingStatus, startedAt: React.MutableRefObject<number | null>) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (status !== 'recording') return;
    const update = () => setElapsed(startedAt.current ? Math.floor((Date.now() - startedAt.current) / 1000) : 0);
    update();
    const timer = window.setInterval(update, 500);
    return () => window.clearInterval(timer);
  }, [status, startedAt]);
  return elapsed;
}
