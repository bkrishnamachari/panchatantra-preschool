# Master Build Prompt

Copy and paste the prompt below directly into your coding agent (e.g., Claude Code, Codex, or Antigravity) from the root of this directory:

---

Read `DESIGN.md` and `AGENTS.md` in full before writing any code. Follow every architectural, visual, audio, iPad PWA, and UX rule specified in those files.

Build the complete vertical-slice MVP of **"Panchatantra Preschool: The Forest of Friends"** in two phases:

### Phase 1: Complete Playable Vertical Slice (Styled Placeholders + iPad PWA)
1. **Scaffold & Core Engine:** Initialize the Vite + TypeScript project and install `pixi.js`, `gsap`, `howler`, `@types/howler`, `zustand`, `vite-plugin-pwa`, and `playwright`.
2. **Engine Modules:** Build `main.ts` (responsive `1920x1080` virtual stage), `gameStore.ts`, `SceneManager.ts`, `AudioManager.ts` (BGM ducking during VO + first-tap iOS audio unlock), `Puppet.ts` (layered sprites, GSAP idle/blink, Rhubarb lip-sync JSON playback), and `HotspotLayer.ts` (with the `?debug=true` hitbox overlay and dev scene-jumper toolbar).
3. **Declarative Data:** Write the complete `src/data/dialogue.json` (with warm, rhyming preschool dialogue, positive reinforcement, and gentle hint variations for all 6 scenes) and `src/data/scenes/*.json` files (including 3–5 clickable ambient hotspots per scene).
4. **Styled Placeholders:** Write and run `scripts/generate-placeholders.ts` to create cohesive, palette-matched watercolor-styled SVG/PNG placeholders for all 6 backgrounds, 6 layered puppets (including mouth shapes A–H and X), interactive props, `public/apple-touch-icon.png`, placeholder `.mp3` audio clips, and sample Rhubarb lip-sync JSONs.
5. **All 6 Scenes:** Implement `TitleScene`, `MapScene`, `RiverbankScene`, `GladeScene`, `HollowScene`, and `FinaleScene` with full gameplay, clue thought-bubble morphing, the Monsoon Dance animation sequence, and the Bamboo Grove reunion.
6. **iPad PWA Readiness:** Configure `vite-plugin-pwa` with offline precaching, add all iOS Safari full-screen meta tags and toddler-proof touch-lock CSS from `AGENTS.md`, use `pointerdown` for all interactions, add the first-tap "Tap to Enter the Forest" audio-unlock screen, and add the portrait-mode "Please turn your iPad sideways!" overlay.

### Phase 2: Automated Final Asset Pipeline & Visual QA
1. **Final Asset Script:** Write `scripts/generate-assets.ts` to swap placeholders for final AI-generated art (with `rembg` + `sharp` post-processing), multi-character TTS voice-overs (normalized to `.mp3` with `ffmpeg`), automated Rhubarb Lip Sync JSON generation, and acoustic music/SFX clips, reading API keys from `.env` and gracefully falling back to placeholders if keys are not yet set.
2. **Visual & Touch QA:** Write `scripts/verify-scenes.ts` using Playwright to launch the app, visit all 6 scenes with `?debug=true` on both desktop (`1280x720`) and iPad landscape touch (`1024x768`, `hasTouch: true`, `isMobile: true`) viewports, assert zero runtime/console errors, tap at least one ambient hotspot per scene, and save screenshots to `qa-screenshots/`.
3. **Verify & Fix:** Run `npm run build` and `npm run test:qa`. Inspect the output and fix any TypeScript, layout, touch, or hitbox issues until both commands pass cleanly.
