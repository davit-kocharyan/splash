# Star consistency, entrance cues and world variety

- Nodes and their task popovers use the same persisted task mask, including which star positions are filled. Old saves that stored only totals are reconciled without reducing earned stars: an unassigned second star becomes gem-task credit, while already-recorded special tasks are retained. Both displays therefore agree. This is compatibility credit, not reconstructed run history.
- Ready scales into the screen center. The fish now uses normal jump/dive physics from the start while the world scrolls. Ready remains visible through the automatic dive. Go marks the actual control handoff at depth 130, with positive downward momentum preserved; there is no scripted stop, forced upward float or startup opacity blink.
- Seabed landmarks are about 18% smaller overall. Coral subjects are smaller again; the ship bell is reduced most. Plants retain their proportions and terrain contact.
- Occasional painted propeller planes replace air-bird encounters from Adventure level 5, or after 130 m of Endless generation. They have two color variants, animated propellers, steady level flight and hazard cues. Collision and collectible-placement envelopes include their full motion. They never home toward the player or descend under water.
- Sunken Ships, Frozen Ocean and Lost Atlantis have moonlit skies. Volcanic Depths has dusk; Coral Paradise and Kelp Forest remain daylight. Stars, moon and cloud brightness crossfade with the sky palette.
- Frozen Ocean adds low snow-topped floating ice blocks alongside the existing icebergs, with gentle bobbing and matching collision/pickup clearance. Snow falls in the sky only. Its opacity follows the world blend in Endless.
- Adventure levels and Endless both receive their world-specific sky and weather. Endless cycles through all six worlds, changing every 500 m and wrapping after 3000 m; difficulty continues rising independently.

Validation: production TypeScript/Vite build and 12 focused tests for legacy task credit, replay progress, entrance timing/shape, aircraft altitude, moving obstacle clearance, continuous skies/snow, and viewport safety. Visual playtesting is left to the user.

Cave formations now reserve their complete painted bounds (including mouth/contact shadows) against the full width of seabed decorations, stones and ambient shoals/bubbles. Homepage counters use darker numerals for contrast on light glass.

Seabed props retain their run layout after treasure collection and camera dives. World atlas loading completes before a cold start, avoiding fallback-to-final artwork swaps. Opening pickups are excluded from the first max(480 world units, 1.5 seconds of forward travel), including pickups relocated by the clearance planner. Background schools now contain 2–4 fish before adaptive reduction, use wider gaps between schools and individuals, keep seeded depths independent of the sampled seabed, and have subtle independently phased body/tail movement.

## Interactive first-level practice and temporary beta access

Level 1 now starts with five action-driven lessons: hold to reach diving depth, collect three real blue gems, release and rise, leap out of the water, and dive beneath a practice mine along a marked gem route. Lessons wait for actual inputs/physics, collections and a safe pass; timers alone cannot advance them. Practice gems reappear ahead when missed, practice mine hits allow another attempt, and ordinary world generation resumes after completion or Skip. The finish remains ahead during practice so taking more time cannot prematurely end the level.

`src/playtest-config.ts` contains two temporary beta controls: every valid campaign node is playable, and Level 1 repeats the tutorial on every start, including restarts and existing saves. These controls do not grant stars, gems, or fish. Disable `allLevelsOpen` and `repeatFirstLevelTutorial` to restore normal gating and once-only teaching.

Pause shows live finish, gem and special-task progress for Adventure. The HUD uses the level name and places gems below points in desktop, portrait and landscape layouts. The map's top-right locate flag was removed. Leaderboards have independent Points and Distance boards for each existing period; old undated distance bests appear only in All Time, and mock rivals use nicknames. Small procedural three-stone mouth clusters were removed from caves.

Validation: 20 focused unit checks passed, plus isolated real-physics lesson completion with all seven fish; practice collision/retry, skipping, restart behavior, open nodes, HUD layout, pause goal bars and leaderboard switching were checked without a visual gameplay review.

Tutorial continuity follow-up: the practice mine spawns beyond the actual viewport, including wide desktops. A successful dodge marks the lesson complete without removing the mine; practice objects become ordinary world objects and retire through normal offscreen cleanup. Gems persist through lesson transitions. Ordinary post-tutorial generation also starts beyond the visible edge. Both pause dialogs include a settings gear and return from settings to the paused run. The large fish lock is an unframed icon. Focused checks passed on portrait, landscape and desktop viewports, including mine entry/persistence and settings round trips.
