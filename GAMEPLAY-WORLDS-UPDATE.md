# Star consistency, entrance cues and world variety

- Nodes and their task popovers use the same persisted task mask, including which star positions are filled. Old saves that stored only totals are reconciled without reducing earned stars: an unassigned second star becomes gem-task credit, while already-recorded special tasks are retained. Both displays therefore agree. This is compatibility credit, not reconstructed run history.
- Ready scales into the screen center. Go pops at the waterline splash while the fish continues its descent to the original depth of 130. The underwater path stays bounded and monotonic, ending with zero vertical velocity before normal floating resumes.
- Seabed landmarks are about 18% smaller overall. Coral subjects are smaller again; the ship bell is reduced most. Plants retain their proportions and terrain contact.
- Occasional painted propeller planes replace air-bird encounters from Adventure level 5, or after 130 m of Endless generation. They have two color variants, animated propellers, steady level flight and hazard cues. Collision and collectible-placement envelopes include their full motion. They never home toward the player or descend under water.
- Sunken Ships, Frozen Ocean and Lost Atlantis have moonlit skies. Volcanic Depths has dusk; Coral Paradise and Kelp Forest remain daylight. Stars, moon and cloud brightness crossfade with the sky palette.
- Frozen Ocean adds low snow-topped floating ice blocks alongside the existing icebergs, with gentle bobbing and matching collision/pickup clearance. Snow falls in the sky only. Its opacity follows the world blend in Endless.
- Adventure levels and Endless both receive their world-specific sky and weather. Endless cycles through all six worlds, changing every 500 m and wrapping after 3000 m; difficulty continues rising independently.

Validation: production TypeScript/Vite build and 12 focused tests for legacy task credit, replay progress, entrance timing/shape, aircraft altitude, moving obstacle clearance, continuous skies/snow, and viewport safety. Visual playtesting is left to the user.
