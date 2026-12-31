# Splash! softer logo finish

Edited with the built-in imagegen tool, using `public/splash-logo-v2.png` as the edit target. Lettering, mascot, composition and transparent alpha were preserved. The revised artwork has softer painted highlights, honey-gold lettering and teal-blue water.

- Source: `public/splash-logo-v3.png`
- Runtime: `public/splash-logo-v3.webp`, 1140 × 496, about 131 KiB
- Both the loading screen and home page use V3. The standalone HTML embeds it.

## Edit prompt

Edit this existing transparent Splash! fish-game logo with a restrained surface finish and palette adjustment ONLY. Preserve the exact lettering, spelling “Splash!”, playful shapes and composition, the tiny clownfish, blue water exclamation mark, droplets, outlines, overall proportions and true transparent background. The user likes this direction and wants it slightly less shiny, to fit a softly painted ocean adventure game. Make the surfaces soft satin / painted rather than glossy plastic: remove the conspicuous pure-white specular streaks, star-like glints, large bright white reflection blobs on letters and water; retain only small subtle soft highlights that describe the rounded form. Reduce saturation moderately and use warm honey-gold / amber button-like colors (#f5c266, #dda03c) for the letters, mellow orange shading, soft turquoise / teal-blue water and a deep ocean-navy outline. Keep the logo lively, dimensional and clearly readable, not flat, faded or grey. Do not redesign or change any letter, layout or mascot, do not add any new elements or text. Keep the complete logo uncropped, with clean transparent alpha and modest safe margins, no rectangular backing or background.

## Task stars

The path popup shows one filled or hollow star beside each task; the duplicate rating row is removed. `levelGoals` persists separate finish/gem/special-task bits. Completed tasks accumulate across successful replays; unsuccessful runs add no stars. Existing star totals, unlocks and reward ledgers are retained. Legacy totals are reconciled to task credit without reducing earned stars. Where an older two-star save has an unassigned star, the gem task receives that credit; already-recorded tasks are preserved. The node and popup render the same task mask, including star positions. This is compatibility credit, not reconstructed run history.

Validation: TypeScript/Vite production build and four targeted goal-record tests, including legacy migration, independent optional tasks, replay accumulation and failed runs. Visual playtesting remains with the user.
