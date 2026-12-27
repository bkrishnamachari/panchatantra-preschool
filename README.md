# Panchatantra Preschool · The Forest of Friends

[Play the storybook](https://panchatantra-forest-friends.bhaskark2.chatgpt.site/)

Help Chitranga find Munni’s Amma. Explore eight locations in any order, listen to the animals and collect a clue at each stop. Tap the thought bubble to hear the latest clue. The last clue unlocks the reunion in the bamboo grove.

![The Forest of Friends](docs/cover.png)

[Forest Songbook](https://panchatantra-forest-friends.bhaskark2.chatgpt.site/songbook.html) · [Seven-phase dashboard](https://panchatantra-forest-friends.bhaskark2.chatgpt.site/dashboard.html) · [Family observation checklist](https://panchatantra-forest-friends.bhaskark2.chatgpt.site/playtest.html)

The Songbook has nine lyric sheets with movement cues and original instrumental previews. Sung recordings are still pending. Family observations stay in the browser until cleared or copied manually.

## Choosing a level

Choose Easy, Medium or Hard on the name screen. Easy is the default. Tap the Level button at the bottom of the map to cycle through the three settings. The choice stays on this device and changing it keeps collected clues.

| Skill | Easy | Medium | Hard |
| --- | --- | --- | --- |
| Sequencing at Jamun | Order 1–3 with visual cues | Order 1–4 | Order 1–5 |
| Colour sorting | 3, 3, 4 baskets | 3, 4, 6 baskets | 4, 6, 6 patterned sets |
| Number and letter memory | 3, 3, 4 pairs | 3, 4, 6 pairs | 4, 6, 6 pairs, with mixed case in later letter rounds |
| Repeating patterns in the Glade | AB | AAB and ABB | ABC and ABCB |
| Alphabet in the Orchard | Uppercase | Lowercase in round three | Match across cases in both directions |
| Stream phonics | Letters, letters, picture | Letter, picture, sound | Picture, sound, sound |
| Rhymes at the Hollow | 2 picture choices | 3 picture choices | 4 picture choices |

## Eight stops on the trail

| Location | What children do | Clue |
| --- | --- | --- |
| Jamun Riverbank | Count along with bouncing jamuns and order fruit cards after counting | Swishing tail |
| Potter’s Courtyard | Sort scarves and pots by colour | Orange fur |
| Lotus Pond | Match numbers and dots behind lotus buds | Bold stripes |
| Peacock’s Glade | Paint two fans, finish two patterns and join the Monsoon Dance | Padded paws |
| Mango Orchard | Raise the water with lettered pebbles and hear each highlighted letter or tap any letter to replay it | Round ears |
| Stepping-Stone Stream | Cross three times with letter, picture or sound cues | Whiskers |
| Owl’s Hollow | Finish four rhymes and hear the bedtime poem | Pink nose |
| Banyan Canopy | Pair letters, collect mangoes and wake the sleepy lion | Four strong legs and a proud purr |

## Take the forest trail

Choose a sign to follow Chitranga and Munni. Each 14½-second walk opens with a variation on the flute and percussion theme, then blends into the destination’s Songbook tune at 5½ seconds. The tune continues more quietly during play, drops under speech, and returns to its opening phrase for the clue. The peacock dance and spoken alphabet have their own backing tracks. Tap the fluttering companion to invite little friends along. Skip jumps to the destination. After the activity, listen to the pair talk about the clue on their walk back. A completed sign shows the friend you met. Returning to that location plays a shorter instrumental introduction.

Tap Map mid-game for a three-second trip home without hearing an unearned clue. The game keeps progress for completed locations only.

After the reunion, open **Forest Orchestra**. Tap the elephant, monkey, peacock or owl to add sounds to an eight-beat pattern. Change the tempo, clear the pattern, or go back to the reunion. To revisit the orchestra after finishing the story, tap the completed thought bubble at the crossroads.

## Play

Tap the guide bird to find an unvisited stop, or tap Munni or the stars to hear earned clues. Sort by tapping or dragging. In memory games, tap the guide to get a sparkle hint. In the orchard all 26 letter names are available. The stream practises B, M and S. In Owl’s Hollow the owl names each picture before giving a hint or reading the verse. Tap Amma to repeat the hug and Chitranga for a group wave.

At Jamun Riverbank, tap the little fruit above the number to count again. Tap the monkey, wait for him to land, then tap the crocodile for a surprise. After earning the clue, come back for shuffled bunches and try finding them before asking for help.

In Peacock’s Glade, paint the orange triangle and green circle to start the Monsoon Dance. Echo the ten spoken lines, clap or flap along, or tap the action button to make the peacocks respond. Try stopping the shower during the raindrop verse. Continue goes straight to the clue.

Use a landscape browser and tap to enable sound. The nickname field is optional. Tap the illustrated goal for another listen or use the top caption to replay ordinary prompts. The stream’s last crossing needs sound. Tap the Map button to leave a game. Progress saves after each completed activity on this device. Returning players keep their completed locations and receive the corresponding new clues. Play Again clears the nickname and progress.

No account, tracking, microphone or remote speech service is needed during play. A service worker caches the game on supported browsers after the first online visit. On iPad, use Safari’s Share menu to add the game to the Home Screen. Reopen online to pick up a new release.

## Run locally

Use Node.js 24. Run `npm ci` and `npm run dev`. To try offline mode use `npm run build` and `npm run preview`. A static host should serve the complete `dist/` directory over HTTPS.

| Path | Contents |
| --- | --- |
| src/engine | PixiJS 8, GSAP, scene switching, lip cues, touch regions and Howler playback |
| src/scenes and src/data | Eleven scenes, gameplay, dialogue, touch regions and layouts |
| src/store | Local Zustand storage, clue mapping and migration |
| public/assets | Layered artwork, original music, effects, English speech and timing files |
| scripts | Art and voice tools, optional production renderers and Playwright QA |

## Verify

Run `npx playwright install chromium`, `npm run build`, then `npm run test:qa`. Set `QA_CANVAS=1` for Pixi’s canvas backend on slow software GPUs. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use a particular Chromium binary. Screenshots land in `qa-screenshots/`. Use `?debug=true` for hitboxes, scene jumps and clue unlock. Debug changes affect local progress.

Browser checks visit all scenes on desktop and emulated iPad, check saved progress migration and rotation, then reload offline and play through the eight activities to the finale and restart. The full playthrough checks all 16 journeys and the orchestra. It skips the remainder of the peacock and orchard musical interludes. After building, run `node --import tsx scripts/verify-travel.ts` to test the shorter revisit, rotation, skips and early returns. The latter test also saves an arrival image per destination. Physical iPad Safari and playtime with preschoolers need separate testing.

## Media notes

The welcome, monsoon and alphabet tracks use instrumental music with spoken dialogue or visual prompts. The orchard highlights and speaks each letter. Matching targets draw from the available spoken letters (A B C D E F G H I L M N O R S T U X). Other letters appear as comparison choices. The stream teaches B, M and S. The monkey’s counting lines use edited words from the crocodile recording. Some character voices vary between takes. Several ambient interactions share short feedback sounds.

The game ships with its assets. Use a disposable branch for regeneration. `npm run placeholders` rewrites the artwork and creates missing development audio with Sharp and FFmpeg. Keep the checked-in recordings for ordinary builds. For optional paid renderers see `.env.example` and `scripts/generate-assets.ts`. Running `npm run assets` without keys retains existing media. Install FFmpeg, rembg and Rhubarb for the corresponding processing steps. Never put provider credentials in Git or browser code.

## Journey assets

The 16 mixes in `public/assets/audio/music` use `trip-` and `back-` with the scene identifier. The timed dialogue for both directions lives in `src/data/travel.json`. Run `TRAIL_ONLY=1 node --import tsx scripts/art.ts` for the five scenery layers and `node --import tsx scripts/travelers.ts` for the articulated character atlas. These commands leave the recordings intact.
