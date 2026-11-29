# VoxFlow

A browser-based voice dictation app built with React, TypeScript, Vite, Tailwind CSS, and the Web Speech API. Speech recognition support depends on browser and platform; Chrome and Edge generally provide the best support. Recognition may rely on a browser service and is not guaranteed to run locally.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Microphone capture requires a secure context: `localhost` is supported for local development; deployed sites should use HTTPS. Build the production bundle with `npm run build`, then preview it with `npm run preview`.

## What works

- Start/stop dictation with the microphone control or Space while this tab is active (Space is ignored while typing in form fields).
- Live interim and final transcript display, recognition language selection, and elapsed recording time.
- Browser microphone permission/error feedback and unsupported-browser messaging.
- Copy the current transcript and review, copy, or delete local history entries.
- Dark/light themes and preferences/history saved in local storage.
- Speech engine adapter kept separate from UI so another implementation can replace the browser engine.

## Not connected / not implemented

AI rewriting, punctuation enhancement, Whisper/local inference, cloud APIs, system-wide shortcuts, background recording, native text insertion, and macOS menu bar/permissions are not implemented. Browser tab shortcuts work only while the app is open and focused. No API keys or server-side AI services are required.

## Architecture

- `src/services/speechEngine.ts`: browser speech recognition adapter and microphone permission checks.
- `src/hooks/useDictation.ts`: recording lifecycle, transcript and elapsed time.
- `src/services/storage.ts`: local persistence.
- `src/App.tsx`, `src/styles.css`: responsive interface and app views.
- `backend/app`: minimal FastAPI service, kept separate for future transcription/formatting integrations.

A native macOS version would need a Swift/SwiftUI host for system-level shortcuts, background audio, native permissions and text insertion; this browser app does not claim those capabilities.
