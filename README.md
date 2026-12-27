# Panchatantra Preschool · The Forest of Friends

Help Chitranga reunite Munni with her Amma. Pick numbered jamun berries, paint peacock fans, and finish the owl’s bedtime poem. The games can be explored in any order. A child can listen, try again and collect clues at their own pace.

![The Forest of Friends](docs/cover.png)

## Play locally

Use Node.js 24. Run `npm ci`, then `npm run dev`. For offline play use `npm run build` and `npm run preview`. Serve the contents of `dist/` over HTTPS on a tablet. In Safari, open in landscape and use Share → Add to Home Screen. Let the first visit finish caching before disconnecting.

Tap to enter and enable audio. A nickname is optional. Tap the number, shape example or story word for another listen. The large top caption replays ordinary dialogue. Try the frog, flower and butterfly in each picture. The Map button lets a child leave a game. Completed games and the nickname stay in local storage on this device. Play Again at the reunion clears them. No account, tracking, microphone or remote speech service is used during play.

## Project layout

| Path | Contents |
| --- | --- |
| src/engine | PixiJS 8, GSAP, scene switching, lip cues, touch regions and Howler playback |
| src/scenes and src/data | Six story scenes, game rules, hitboxes, dialogue and layouts |
| src/store | Persisted Zustand progress |
| public/assets | Layered artwork, original instrumental music, effects, English speech and timing files |
| scripts | Artwork, placeholder and optional production renderers, Playwright QA |

## Check the game

Run `npx playwright install chromium`, `npm run build`, then `npm run test:qa`. Set `QA_CANVAS=1` for the Pixi canvas backend on slow software GPUs. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use a specific browser binary. Screenshots land in `qa-screenshots/`. Use `?debug=true` for hitboxes, scene jumps and clue unlock. Debug changes affect local progress.

QA covers desktop and emulated landscape iPad touch, rotation, wrong and correct answers, offline reload, the three clues, the reunion and replay. Emulation does not validate physical iPad Safari audio policies or real preschool playtime.

## Asset tools

All assets needed to play are checked in. Use a disposable branch for regeneration. `npm run placeholders` rewrites illustrated assets and development audio with Sharp and FFmpeg. Keep the checked-in recordings for normal builds. The musical numbers are instrumental with separate character narration. The monkey’s counting lines use edited words from the crocodile recording. Both rounds repeat the target number and animate a matching bunch on a wrong tap.

For optional production rendering see `.env.example` and `scripts/generate-assets.ts`. Run `npm run assets` without keys to retain existing media. Configured providers can incur charges. Install FFmpeg, rembg and Rhubarb for the corresponding processing steps. Keep API keys out of Git and browser code.
