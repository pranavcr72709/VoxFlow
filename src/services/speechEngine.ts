import type { SpeechEngineCallbacks } from '../types';

interface SpeechResultAlternative { transcript: string }
interface SpeechResult { isFinal: boolean; 0: SpeechResultAlternative }
interface SpeechResultEvent { resultIndex: number; results: ArrayLike<SpeechResult> }
interface NativeRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionConstructor = new () => NativeRecognition;

/** Browser-backed engine adapter. Swap this implementation for local Whisper without changing UI. */
export class BrowserSpeechEngine {
  private recognition: NativeRecognition | null = null;
  private callbacks: SpeechEngineCallbacks | null = null;
  private finalText = '';

  static isSupported(): boolean {
    const browser = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
    return Boolean(browser.SpeechRecognition || browser.webkitSpeechRecognition);
  }

  async start(language: string, callbacks: SpeechEngineCallbacks): Promise<void> {
    const browser = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
    const Constructor = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    if (!Constructor) throw new Error('Speech recognition is not supported in this browser. Try the latest Chrome or Edge.');
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone access is unavailable. Use a secure HTTPS connection.');

    this.callbacks = callbacks;
    this.finalText = '';
    callbacks.onText('', '');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      const message = error instanceof DOMException && error.name === 'NotAllowedError'
        ? 'Microphone permission was denied. Allow microphone access in your browser settings and try again.'
        : 'Could not access your microphone. Check that it is connected and available.';
      throw new Error(message);
    }

    const recognition = new Constructor();
    this.recognition = recognition;
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) this.finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      this.callbacks?.onText(this.finalText, interim);
    };
    recognition.onerror = (event) => {
      const messages: Record<string, string> = {
        'not-allowed': 'Microphone permission was denied. Allow access in browser settings.',
        'audio-capture': 'No microphone was found. Connect a microphone and try again.',
        network: 'Speech recognition connection failed. Check your internet connection.',
        'service-not-allowed': 'The browser speech service is unavailable for this site.',
      };
      this.callbacks?.onError(messages[event.error] || `Speech recognition error: ${event.error}.`);
    };
    recognition.onend = () => {
      this.recognition = null;
      this.callbacks?.onEnd();
    };
    try {
      recognition.start();
    } catch (error) {
      this.recognition = null;
      throw error instanceof Error ? error : new Error('Unable to start speech recognition.');
    }
  }

  stop(): void { this.recognition?.stop(); }
  cancel(): void { this.recognition?.abort(); this.recognition = null; }
}
