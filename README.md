# Splash! — Ocean Adventure

Version 2.7.0 is an original one-touch ocean arcade game, built in TypeScript with Canvas. Open **Splash local preview.html** in a modern desktop browser to play offline. Artwork, fonts, effects, and the original soundtrack are embedded. No upload or server is required. Local-file saves and hosted-site saves can be separate.

## Play and controls

Hold the screen, mouse button, or Space to dive. Release to swim upward and leap. Hold in the air to descend faster. Escape or P pauses. Music starts after a player gesture. Touch selection and iOS callouts are disabled during play; menus retain native scrolling.

For development, run `npm install` and `npm run dev`. `npm run build` checks TypeScript and creates `dist/`; `npm test` runs the gameplay checks.

## Android Studio

Open the `android/` directory in Android Studio and select **app** in the run configuration. The app bundles the game locally, so Adventure, Endless, music, and progress work offline. The Android application ID is `com.nakogames.splash`. Its saves belong to the app installation.

On a fresh checkout, use Node 22 and run these from the repository root before opening Android Studio.

```sh
npm ci
npm run android:sync
```

Use Android SDK 36 and a Java 21 Gradle daemon. Android Studio can download a JDK 21 through its Gradle settings. After setup, **Run** picks up edits to `src/`, `public/`, and `index.html` automatically. If Studio cannot find Node, set `splash.node` to the absolute Node executable path in `android/local.properties`. Run `npm run android:sync` again after changing Capacitor configuration or native plugins.

The web build and Android use the same game engine, UI, art, and sound. The platform-specific Android code handles system Back, fullscreen, audio focus, and haptic feedback. A future iOS host can consume the same `npm run build:mobile` output.

### Checks on a phone

- Start a dive, adjust the hardware **media** volume, then toggle music and effects separately. Check a gem sound, a splash, and a world soundtrack with headphones as well as the speaker.
- Lock the phone or switch apps during a dive. Audio should stop. Returning should show the paused dive until you tap **Resume**. Disconnect wired or Bluetooth headphones during playback and check that sound waits for another interaction.
- Turn off system touch feedback and trigger a collision. Repeat with touch feedback enabled and the game's **Vibration** switch off. Both switches must permit feedback for the game to vibrate.
- Try system Back during a dive, on the map, and in a dialog. Rotate the phone in a dive, then relaunch in airplane mode to check saved progress and settings.
- For performance, compare a shallow stretch with a long cave on the same device. Android Studio's System Trace can capture frame timing during both stretches.

## Campaign and progression

Adventure has 35 levels across six playable chapters: Coral Paradise (10), Sunken Ships, Kelp Forest, Frozen Ocean, Volcanic Depths, and Lost Atlantis (five each). Chapter star gates are 0, 18, 28, 40, 52, and 64. Earlier level IDs and saved progress are preserved. Speed, encounter density, cave precision, and combinations increase through the campaign. Each chapter ends with a denser escape or guardian encounter and a first-clear bounty.

Handcrafted encounter patterns are spaced among seeded procedural terrain. New worlds introduce boat-linked falling anchors, swaying kelp thorns, submerged ice, erupting vents, and timed rune gates. Sharks and birds warn before committing to a lane. Mines pulse, hooks retract, and rooted structures remain anchored. Warnings have short distinct effects. Endless keeps escalating and rotates through all six environments.

Seven unlockable fish retain individual stats, five upgrades, and meaningful passives. Optional sky trails, hidden relic pockets, cutter runs, shock channels, and guarded caches favor different builds. Route completion awards bonus gems. Ability bursts and charge rings make the passives visible. First clears, improved stars, and the original Coral mastery reward pay once; replays do not duplicate those rewards.

Adaptive Currents, enabled in Settings, gently reduces Adventure pace after repeated failures, bounded at 12%, and widens cave clearance slightly. A successful run resets the assistance. Settings can export the last 60 local run samples for difficulty and frame-time feedback. These samples stay on the device; nothing is sent to a server. Reset Progress also clears them. Fish trials, practice mode, and additional record/medal systems are omitted from this release.

## World and character rendering

Dedicated wrecks, kelp, ice crystals, basalt, and ancient ruins accompany chapter-specific seabeds. Clouds vary in scale, position, opacity, and parallax; finite birds flap through the sky. Diffuse underwater light, layered depths, contact shadows, and height-scaled splashes keep the water varied. Collectibles never appear beyond the fixed finish zone.

Optional underwater caves have rounded stone entrances, fading darkness, curved interiors, collision-matched ledges, and internal hazards. Some sit on the bottom; others allow a real underpass. Their fixed artwork is cached ahead of arrival, capped at about four million pixels and a 4,096-pixel side. A damped CAVE compass appears before the entrance and points toward its actual location.

The selected fish has subtle tail/body motion, fin breathing, occasional blinks, and mouth movement. Effort, nearby danger, and water-entry impact influence its expression. Tiny background fish use the simpler renderer to preserve frame time. Lossless WebP atlases reduce artwork storage from roughly 14.5 MB to 10.1 MB; AAC reduces the original soundtrack from 7.7 MB to 0.67 MB. Original sources remain in the editable project.

## Validation and limits

The production build and 35 automated tests cover migration, reward deduplication, star gates, upgrades, campaign structure, distinct encounters, warning timing, bounded retry assistance, terrain, caves, progression, and Endless escalation. Simulation completed all 35 levels with invulnerability for layout/finish verification and found no collectibles beyond the finish. Separate collision checks verify safe/active gate and vent windows, guardian dodge behavior, and shark warning lead time. Chromium and WebKit checks cover animation, mobile layouts, local playback, and persistence.

Browser touch/viewport emulation is not physical-device testing. Human playtesting on iPhone and Android remains necessary for subjective difficulty and hardware performance. The local preview and hosting ZIP include the latest build.

## Source and credits

`src/campaign.ts` defines chapters; `encounters.ts` defines patterns and warning windows; `world-art.ts` renders chapter structures; `playtest.ts` stores local balancing samples. `game.ts` handles simulation, `sprites.ts` handles the fish rig, `main.ts` and `style.css` provide responsive screens, and `data.ts`/`career.ts` preserve progression.

Original code and procedural rendering were created for this project. Illustrated artwork was generated for this game; see ARTWORK.md, ARTWORK-V3.md, and ARTWORK-V4.md. The original instrumental soundtrack was generated with Sound. Nonmusical effects use Web Audio. DM Sans and Outfit use the included SIL Open Font Licenses.

## Version 2.4.1 fixes

Route notices describe the environment without naming another fish. Deep Treasure routes remain collectable with any fish, while Lumi retains its rare-gem reveal elsewhere. Full sprite footprints, including jellyfish tentacles and chest decorations, are kept clear of cave roofs, floors, and interior ledges. Clearance is checked when new caves overlap existing generated content, and moving enemies retain clearance during play. Large anchored hazards that cannot fit are omitted. Static gems are placed once, without frame-to-frame repositioning.

Bird swoops stay fully above the water, including body clearance and bobbing. Sharks and pufferfish have subtle tail waves with stable heads; jellyfish pulse their bells and sway their tentacles. Mines have slow, small drift and roll, a steady metal silhouette, and a soft warning lamp; the former whole-body swelling is removed. Checks in Chromium and WebKit sampled roughly 49,000 cave/entity combinations per engine across nine levels, with no wall overlaps, plus bird swoops and route notices. These checks verify geometry and rendering, not human difficulty.

## Version 2.4.2 transitions and desktop bounds

Endless water and seabed colors interpolate with a smooth 120-meter blend centered on each 500-meter boundary, including the final-to-first-world loop. Decorative scenery fades between chapters with the colors. The scenery cache accommodates both sets during a transition. Gameplay mechanics retain their existing chapter milestones.

Generation, enemy simulation, object cleanup, and cave/route retention use the actual visible world width and sprite margins. Items are retained until they leave the desktop screen rather than being removed at a fixed distance behind the fish. Content is generated and simulated beyond the right edge, including ultrawide displays. Unit checks cover phone through 5,120-pixel viewports. Chromium and WebKit checks at 3,440 × 1,440 verify rendering and movement at both edges, removal after leaving the view, forward generation, and continuous pixels across theme boundaries.

## Version 2.4.3 surface handling

An idle fish settles into a gently moving surface float instead of repeatedly crossing the waterline under opposing buoyancy and gravity. A critically damped analytic spring keeps the motion stable across frame rates. Holding immediately restores dive control. Deliberate dives retain full jump momentum; a released landing settles smoothly without starting another automatic jump. Tiny surface crossings do not trigger splash sound, spray, or an impact expression; genuine leaps retain height-scaled entry effects and jump rewards.

Thirty-five automated tests pass. Chromium and WebKit simulations check every fish at ranks 0 and 5 in Adventure and Endless (28 cases per engine): no idle splash events, less than 3.2 world units of settled bob, immediate dive response, real jump height above 220 world units in the sampled dives, and exactly one departure and one landing splash before settling. These are simulation/browser checks rather than physical-device playtesting.

## Version 2.4.4 visible trail guidance

Generic encounter names such as Reef Slalom and Wreck Passage are no longer announced during ordinary gameplay. They describe generated hazard patterns rather than distinct physical landmarks. Chapter finale warnings remain. Bonus trails show a small BONUS TRAIL tag with a short leader to an actual gem only when at least three uncollected gems in that trail are visible ahead of the fish. Empty, hidden, collected, and off-screen trails have no label. The earlier distance-triggered route banner is removed. Chromium and WebKit checks verify these visibility conditions and retained finale warnings; the build and 35 automated checks pass.

## Version 2.4.5 power-up labels

Power-up names now describe their effects: Attract Gems, 1-Hit Shield, 2x Gems, Higher Jumps, Slower Speed, Invincibility, and Fast + Invincible. Pickup notices, active-effect HUD labels, and accessibility text use the same names. Phone HUDs display the names alongside their icons and remaining time. IDs, durations, saved progress, and power-up mechanics are unchanged. TypeScript/Vite builds successfully; Chromium and WebKit checks verify every pickup notice and readable HUD label at 320 × 568.

## Version 2.5.0 loading and upload package

A lightweight branded loading screen is part of the initial HTML, so it appears before the game scripts and artwork arrive. Its progress bar tracks the renderer’s seven shared illustrated images, fonts, and soundtrack download. The game waits for image decoding and atlas preparation before drawing its first frame or revealing the home screen. Required artwork failures show a retry button instead of exposing procedural fallback characters. Fonts and music can retry or use their normal fallback without preventing play; music playback still starts after a user gesture through the shared Web Audio context.

The hosting package contains only runtime WebP images, AAC music, fonts, the app bundles, favicon, and licenses; original PNG/WAV source assets remain in the editable project. Asset references work at the domain root and in /splash/. Extract the ZIP contents into the chosen web folder, replacing the existing index.html and assets together. Public files are 644 and directories 755. Deployment instructions are included in DEPLOYMENT.txt.

Loading validation in Chromium and WebKit holds the fish image request open and confirms the main canvas is hidden and undrawn until it arrives. Simulated artwork failure keeps the loading screen visible and its retry action recovers. Atlas trimming and bird registration run only after image decoding, avoiding an image-readback timing issue observed in WebKit. Both browsers then reach the menu and play music after a gesture.

## Version 2.6.0 journey and Endless menus

Adventure is now a single scrollable ocean journey containing all 35 levels and all six worlds. A continuous dashed route joins circular level markers, including chapter boundaries. Background scenery changes from coral through wrecks, kelp, ice, volcanic formations, and Atlantis. Completed, current, locked, and finale levels have distinct markers. Chapter shortcuts scroll within the same journey; the flag button locates the next playable level. Returning from a level brief restores the map position. Nearby static scenery is painted lazily, and the background gameplay renderer rests while this full-screen map is open. Existing level IDs, stars, rewards, and unlock rules are retained.

The home fish is tappable and opens the fish collection. Home gem and star counters open short explanations. Endless opens a start screen with the local high score, farthest distance, a top-three preview, View Leaderboard, and Start Endless. The full leaderboard contains fixed fictional sample rivals plus the player's saved local best. A first-time name prompt appears when opening the leaderboard; names can be edited and are stored with the existing local save. Demo labels distinguish simulated rivals from real online competition. No backend or score submission is connected. Existing saves gain an empty player-name field automatically.

The local HTML is ready for the user's own playtesting. The latest menu and leaderboard additions were packaged without an automated or browser playtest pass, as requested.

## Version 2.6.1 fish collection

The fish selector is now a compact ocean-themed crew collection. The roster distinguishes locked, owned, equipped, and ready-to-unlock fish; locked thumbnails are muted while their preview remains illustrated. Each preview has one short ability explanation, a role chip, three compact stat meters, and recharge time where relevant. Unlock requirements show separate star and gem progress. Equipped state, five upgrade steps, gem costs, and action availability are visible in a sticky action area. Prices, abilities, upgrades, and saved progress are unchanged. This UI update is provided for user playtesting without an additional review or test pass, as requested.

## Version 2.6.2 simpler Adventure path

Level names and captions are removed from the path; the three stars sit inside each numbered node. Tapping opens a compact anchored popover with the level name, objective, gem goal, approximate duration, and Start Dive. Locked nodes are interactive: their popover explains earlier-level and star requirements and offers an up-arrow shortcut to the current playable dive. Popovers close on outside tap, scrolling, Escape, or navigation. The full-screen level briefing is replaced by this map interaction, including next-level navigation after results.

The header strip is replaced by floating glass back, star-total, current-dive, and world-progress controls. A single vertical water gradient spans the entire path, with feathered decoration layers across chapter boundaries. Later worlds use complete illustrated scenery from the original art set, including shipwrecks, rounded rocks, arches, and relics; flat geometric ice and pillar silhouettes are removed. The source build is packaged for the user's own playtesting without a browser or automated review pass, per the user's preference.

## Version 2.6.3 portrait clipping

Fish portraits now use an explicit clipping rectangle for their own sprite frame, with a unique clip identifier per portrait and a matching intrinsic aspect ratio. Neighboring atlas cells cannot show through the extra space around a resized SVG preview. The fix applies to collection cards, the large fish preview, recommendations, and other portrait-based menus. Gameplay sprite frames and animation coordinates are unchanged. Packaged for user playtesting without an additional test pass.

## Version 2.6.4 single-fish carousel

The collection now presents one fish at a time with previous/next arrows, keyboard arrow navigation, and a compact position indicator. The thumbnail grid is removed. Unlock requirements and unlock/equip/upgrade controls are attached directly to the fish card instead of a sticky page footer. Short ability and stat summaries remain below the card. Fish frames retain explicit clipping. The update is packaged for user playtesting without an added review/test pass.

## Version 2.6.5 consistent resource icons

All UI gem references use the same shiny illustrated blue gem as the ocean collectibles. Stars use one shared gold, bevelled, highlighted SVG design across counters, level nodes, results, requirements, collection controls, and leaderboard decorations. Unearned stars use a muted version of the same silhouette. Illustrated atlas icons have explicit frame clipping so adjacent items stay hidden. This is packaged for user playtesting without a further review pass.

## Automatic website publishing

The GitHub Pages workflow in `.github/workflows/deploy-pages.yml` builds and publishes every push to `main`. See [GITHUB-PAGES.md](GITHUB-PAGES.md) for setup and the live URL. The standard production build remains available, and `npm run build:pages` creates the optimized, subfolder-safe `pages-dist/` website.

## Version 2.7.0 grounded scenery and ocean variety

Landmark artwork is alpha-trimmed before rendering. Terrain-aware placement seats rigid props along the local slope, favors flatter patches for broad structures, and buries their base slightly. A shared sand-profile clip keeps scenery roots behind the sand lip. Small stones are sampled at their own terrain position rather than sharing a nearby plant's height. Former flat-bottom biome tiles have been replaced by individually grounded illustrated landmarks and foliage. Plant families, scale, grouping, and landmarks vary by Adventure level and chapter. Kelp, eelgrass, fans, sponges, and anemones sway gently around fixed roots. Endless scenery remains anchored to world positions while palettes blend.

New original illustrated artwork adds sailboats, fishing boats, motorboats, reef sharks, hammerheads, great whites, two submarines, and four plants. Boats vary in size and gentle rocking; hooks remain connected to a rod scaled to the source boat. Sharks vary in size, color, silhouette, tail motion, and charge speed. Submarines begin at Adventure level 6 and around 230 m in Endless, with bounded lane movement, a warning, spinning propeller details, and bubble wakes. Their collision shape and cave clearance account for the broad hull. Cutter and shockwave abilities can clear submarines.

See [ARTWORK-V5.md](ARTWORK-V5.md) for saved asset paths, the final prompt, and generation method. This release is built and published for the user's playtesting; no added gameplay test pass is run, as requested.

Rooted coral, rocks, vents, and kelp hazards also seat their actual rendered base on the seabed. Kelp tip movement uses the same game-time phase as its drawing, with the root counter-offset fixed to its original sand position.

Stone obstacles are strictly seabed-only: their base is fitted to the terrain slope, clipped into the sand, and fixed in world space. Unstable placements on sharp terrain changes are omitted. Decorative stone clusters likewise skip unstable seats. Rocks are never assigned free-swimming positions.
