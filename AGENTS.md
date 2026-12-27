# AGENTS.md — Engineering, Asset Pipeline & iPad PWA Rules

Read `DESIGN.md` for all story, visual, audio, and gameplay specifications.

## Tech Stack (Strict — Zero GUI Game Engines)
- **Language & Build:** TypeScript (strict mode) + Vite + `vite-plugin-pwa`
- **Rendering & Animation:** PixiJS v8 + GSAP
- **Audio:** Howler.js (layered BGM, ambient forest bed, VO, and overlapping SFX)
- **State:** Zustand persisted to `localStorage`
- **Visual QA:** Playwright (headless Chromium, desktop + iPad landscape touch emulation)

## Directory Structure
```text
/
├── AGENTS.md
├── DESIGN.md
├── PROMPT.md
├── .env.example
├── package.json
├── vite.config.ts
├── public/
│   ├── apple-touch-icon.png  # 180x180 iPad home screen icon
│   └── assets/
│       ├── backgrounds/      # 1920x1080 static scene art
│       ├── characters/       # Layered puppet parts (body, head, eyes, mouth A-H/X)
│       ├── props/            # Isolated interactive objects
│       └── audio/
│           ├── music/        # BGM loops + Welcome & Monsoon Dance songs (.mp3/.m4a)
│           ├── voice/        # VO .mp3/.m4a + Rhubarb lip-sync .json
│           └── sfx/          # Acoustic stingers & hotspot SFX (.mp3/.m4a)
├── scripts/
│   ├── generate-placeholders.ts  # Phase 1: Styled SVG/PNG + tone placeholders
│   ├── generate-assets.ts        # Phase 2: AI art, rembg/sharp, TTS, Rhubarb, ffmpeg
│   └── verify-scenes.ts          # Playwright visual QA & hitbox verification
└── src/
    ├── main.ts               # Responsive 1920x1080 virtual stage with letterboxing
    ├── store/gameStore.ts    # playerName, clues[], completedGames[]
    ├── engine/
    │   ├── SceneManager.ts   # Crossfade transitions & scene lifecycle
    │   ├── AudioManager.ts   # Howler wrapper (ducks BGM to 30% during VO, first-tap unlock)
    │   ├── Puppet.ts         # Layered sprites + GSAP idle/blink + Rhubarb lip-sync
    │   └── HotspotLayer.ts   # Data-driven hotspots + ?debug=true overlay
    ├── data/
    │   ├── scenes/           # Declarative JSON per scene (positions, hotspots)
    │   └── dialogue.json     # Master VO script, speaker IDs, and audio keys
    └── scenes/               # TitleScene, MapScene, RiverbankScene, GladeScene, HollowScene, FinaleScene
```

## Non-Negotiable Architecture Rules
1. **Virtual Stage:** Author all coordinates in `1920x1080` virtual space; scale uniformly to fit any viewport with letterboxing.
2. **Data-Driven Scenes:** Keep all hotspot hitboxes, prop positions, and dialogue lines in `src/data/scenes/*.json` and `src/data/dialogue.json`.
3. **Preschool UX:** Minimum `120x120` virtual px hitboxes. Duck BGM to 30% during VO. Allow rapid clicking on ambient hotspots without breaking state; debounce progression buttons.
4. **Puppet & Lip-Sync Pipeline:**
   - Characters use layered parts (`body`, `head`, `eyes_open`/`eyes_closed`, and `mouth_A`–`mouth_H`, `mouth_X`).
   - Drive idle breathing/bobbing with GSAP and blinking with a 3–6s random timer.
   - Sync mouth swaps to Rhubarb Lip Sync JSON (`{ mouthCues: [{ start, end, value }] }`) using Howler's playback seek time, falling back to a simple open/close toggle if JSON is missing.
5. **Debug Mode (`?debug=true`):** Render neon bounding boxes and labels over every interactive prop, character, and ambient hotspot, plus a floating scene-jumper / clue-unlock toolbar.

## iPad & Progressive Web App (PWA) Requirements
The game MUST feel like a native full-screen iPad app when added to the home screen via Safari.

1. **PWA & Offline Caching (`vite-plugin-pwa`):**
   - Configure `vite-plugin-pwa` with `registerType: 'autoUpdate'` and precache all static assets (backgrounds, puppets, props, audio, and JSON) so the game runs smoothly offline once loaded.
   - Include a valid `manifest.webmanifest` (`display: "standalone"`, `orientation: "landscape"`, theme color `#FDF6E3`) and iOS-specific meta tags in `index.html`:
     - `<meta name="apple-mobile-web-app-capable" content="yes">`
     - `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`
     - `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">`
     - Generate a `180x180` `public/apple-touch-icon.png` for the iPad home screen.
2. **Toddler-Proof Touch & Gesture Locking:**
   - Apply `touch-action: none; overscroll-behavior: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;` to `html`, `body`, and the PixiJS `<canvas>`.
   - Prevent accidental pinch-zoom, double-tap zoom, pull-to-refresh, and long-press image-save menus.
   - Use PixiJS `pointerdown` (not `click` or hover-dependent states) for all interactions so taps register instantly without a 300ms delay. No hover-only hints.
3. **iOS Safari Audio Rules:**
   - **Audio Format:** Export all music, VO, and SFX as `.mp3` or `.m4a` (AAC). Do NOT rely on `.ogg` as primary audio (unsupported in iOS Safari).
   - **First-Tap Audio Unlock:** iOS Safari blocks Web Audio until a user gesture. Start on a welcoming, full-screen **"Tap to Enter the Forest"** overlay that unlocks Howler.js's `AudioContext` on the first `pointerdown` event before triggering Pandit Vishnu Sharma's welcome song.
4. **Landscape Orientation & Safe Areas:**
   - If the iPad is held in portrait (`window.innerHeight > window.innerWidth`), pause audio and display a friendly illustrated **"Please turn your iPad sideways!"** overlay until rotated.
   - Respect `env(safe-area-inset-*)` padding so UI buttons never sit under the iPad home indicator bar.
5. **iPad GPU & Memory Hygiene:**
   - Keep individual texture sizes at or below `2048x2048`. Unload or destroy unused scene textures when transitioning if memory grows.
   - In `scripts/verify-scenes.ts`, run an additional Playwright pass using an iPad landscape viewport (`1024x768`, `hasTouch: true`, `isMobile: true`) to verify touch taps and layout fit.

## Asset Generation Pipeline (`scripts/generate-assets.ts`)
- Read API keys from `.env` (`IMAGE_API_KEY`, `TTS_API_KEY`, `MUSIC_API_KEY`). If a key is missing, skip that step cleanly and retain the styled placeholder.
- **Art:** Pass a consistent style prompt from `DESIGN.md` (Indian miniature watercolor/gouache, thick ink outlines, warm palette). Post-process character parts and props with `rembg` (background removal) and `sharp` (trim/resize).
- **Voice & Lip-Sync:** Iterate through `src/data/dialogue.json`, generate each line via TTS API, normalize loudness with `ffmpeg` to `.mp3`, and run `rhubarb -f json` to produce matching lip-sync files alongside each audio clip.

## Commands & Definition of Done
- `npm run build` — Must pass `tsc --noEmit` and Vite build with zero errors.
- `npm run test:qa` — Playwright visits all 6 scenes with `?debug=true` (on both desktop and iPad landscape touch viewports), verifies zero console/page errors, taps ambient hotspots, and writes screenshots to `qa-screenshots/`.
