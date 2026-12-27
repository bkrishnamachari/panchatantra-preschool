# DESIGN.md — Panchatantra Preschool: The Forest of Friends (MVP)

## 1. Vision & Tone
An interactive 2D point-and-click preschool storybook adventure (ages 2–4) inspired by the classic Indian *Panchatantra* animal fables.
- **Playtime:** 15–20 minutes for a full playthrough.
- **Tone:** Warm, gentle, playful, and encouraging. Zero fail states, zero timers, zero harsh buzzers. Wrong clicks trigger a soft wobble and a warm rhyming hint.
- **Core Loop:** Sign in at the Banyan Tree -> Meet Chitranga the Deer & lost baby Munni -> Explore 3 forest locations from the Crossroads Map -> Complete each mini-game to earn 1 physical clue (3 total) -> Watch Chitranga's thought-bubble portrait evolve -> Reunite Munni with her mother (a gentle Bengal Tigress) in the Bamboo Grove.

## 2. Visual Direction & Art Style Bible
- **Aesthetic:** Hand-drawn 2D cel animation inspired by traditional Indian miniature paintings and classic storybook watercolors/gouache. Soft, expressive ink outlines; textured painted backgrounds; high contrast between foreground characters and background scenery.
- **Color Palette:** Warm marigold yellow (`#F4A261`), banyan leaf green (`#2A9D8F`), terracotta (`#E76F51`), peacock indigo (`#264653`), lotus pink (`#F28482`), and sunlit parchment cream (`#FDF6E3`).
- **Clickable Ambient Hotspots:** Every screen must include **3 to 5 hidden clickable background animations** (e.g., a leaping frog, giggling firefly, dropping mango, rustling lotus, fluttering butterfly). Clicking them triggers a short GSAP animation and an acoustic sound effect.

## 3. Audio, Voice & Music Direction
- **Instrumentation:** Acoustic Indian instruments—tabla, bansuri flute, sitar, santoor, and harmonium—arranged into buoyant, preschool-friendly melodies.
- **Musical Numbers (MVP):**
  1. **Welcome to the Forest** (30s intro theme at the Banyan Tree).
  2. **The Monsoon Dance** (60s animated celebration song unlocked upon completing The Peacock's Glade).
- **UI & Feedback Stingers:** Bansuri flute trill for correct answers, gentle sitar pluck for hover/click, soft tabla *boing* for playful hotspots.
- **Voice Cast (7 Distinct Voices):**
  - **Pandit Vishnu Sharma:** Warm, theatrical, grandfatherly storyteller.
  - **Chitranga (Spotted Deer):** Gentle, curious, reassuring young narrator/guide.
  - **Munni (Lost Baby):** Tiny, giggly, enthusiastic toddler voice.
  - **Raktamukha (Monkey) & Karalamukha (Crocodile):** Playful, energetic comedic duo.
  - **Neelkanth (Peacock):** Proud, melodic, dramatic festival host.
  - **Wise Owl:** Calm, rhythmic, soothing bedtime-storyteller voice.
  - **Bengal Tigress (Finale):** Warm, loving, relieved motherly voice.

## 4. Story Flow & The 3 MVP Mini-Games

### Opening: The Storyteller's Banyan Tree (`TitleScene`)
- Pandit Vishnu Sharma welcomes the child with a short song.
- The child types their name onto a glowing palm-leaf scroll and clicks **Start Adventure**.
- Brief intro cut-in: Chitranga finds giggling baby Munni in the Champaka Forest. Munni says her Amma is "the bravest and warmest in the whole forest," so Chitranga pictures a spotted deer like his own mom.

### Hub: The Forest Crossroads (`MapScene`)
- Three painted wooden signs lead to the **Jamun Riverbank**, **Peacock's Glade**, and **Owl's Hollow**.
- Chitranga stands beside Munni with a visible **Clue Thought-Bubble** that starts as a spotted deer and visibly morphs as each clue is earned:
  - Clue 1 (`orange_fur`): Turns bright orange.
  - Clue 2 (`bold_stripes`): Gains dark, bold stripes.
  - Clue 3 (`loud_purr`): Morphs into a smiling tigress silhouette, automatically triggering the **Bamboo Grove Finale**.

### Mini-Game 1: The Jamun Riverbank (`RiverbankScene`) — Counting & Numbers
- **Story:** Raktamukha the Monkey wants to toss sweet purple jamun berries into Karalamukha the Crocodile's woven basket.
- **Gameplay (2 Rounds):**
  - Round 1: Click all berry clusters stamped with **`2`**.
  - Round 2: Click all berry clusters stamped with **`3`**.
  - Each correct click arcs a berry cluster into the crocodile's basket with a splashy celebration. Finishing Round 2 triggers a comical basket-tip splash and awards **Clue #1: Bright Orange Fur**.

### Mini-Game 2: The Peacock's Glade (`GladeScene`) — Shapes, Colors & Directions
- **Story:** Neelkanth the Peacock's Monsoon Festival dancers have blank white feather-fans that need painting.
- **Gameplay (2 Rounds):**
  - Neelkanth gives two-part spoken instructions (e.g., *"Find the dancer with the triangle and paint it saffron"* / *"Find the circle and paint it emerald"*).
  - Players click a color pot (saffron, emerald, indigo, crimson) and click the matching shape-fan.
  - Completing both rounds unlocks the animated **Monsoon Dance** musical celebration and awards **Clue #2: Dark, Bold Stripes**.

### Mini-Game 3: The Owl's Hollow (`HollowScene`) — Rhyming & Story Building
- **Story:** Chitranga and Munni visit the Wise Owl and two sleepy owlets for a rhyming bedtime story.
- **Gameplay (4 Rhymes):**
  - The Owl speaks a word; three illustrated thought bubbles appear above the owlets.
  - Pairs: **sun / bun**, **tree / bee**, **bell / shell**, **star / jar**.
  - Each match reveals an illustrated rhyming couplet. After all 4, the Owl reads the complete poem aloud and awards **Clue #3: A Proud, Loud Purr**.

### Finale: The Bamboo Grove (`FinaleScene`)
- A warm voice calls *"Munni!"* The **Bengal Tigress** steps out from the bamboo, matching all three clues.
- Munni leaps into her paws. The Tigress thanks Chitranga for his kindness, celebrating the *Panchatantra* lesson of friendship across differences.
- Unlocks **"Play Again"** and **"Back to Map"** buttons, plus a gentle closing farewell from Pandit Vishnu Sharma.
