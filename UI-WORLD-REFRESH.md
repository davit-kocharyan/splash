# World and interface refresh

The 36 new landmark illustrations are now used in the playable worlds as well as the Adventure map. Each biome selects from its six corresponding subjects; deterministic placement varies with the level seed, while terrain seating and ground clipping keep structures on the sand. Current and upcoming Endless worlds prefetch their artwork, reusing the existing three-atlas cache. The map is now deliberately lighter: four smaller illustrations in the long Coral chapter, three in each other world, with fewer accent plants and bubbles.

Popups now share a deeper teal/navy palette, warm gold primary actions, and quieter navigation. Level results show score, gems and earned stars; detailed star goals are collapsed by default. Endless shows the personal best and three preview rows. The full leaderboard has no avatars, left-aligned larger names, right-aligned scores, and separate gold/silver/bronze medal artwork. Currency, name entry, pause, settings, reset confirmation and level preview dialogs use shorter copy and fewer default controls. Short landscape layouts use columns to keep primary actions accessible.

Newly playable levels are detected from actual progression rules before and after saving stars. A small local queue shows their lock-to-number animation once on the Adventure map, with a path highlight, brief ring and spark burst. It respects reduced-motion preferences and can be interrupted by navigation.

Sharks now commit to the lane captured during their warning, make one charge, and recover. Their warnings last 1.35–1.6 seconds depending on type, with charges capped at 130/112/96 world units per second and further limited relative to player speed. Only one normal shark prepares or charges at a time. An edge cue makes the warning visible before it reaches the screen. Guardian cycles also have a longer warning and a shorter, slower reach.

The Splash title uses deeper amber gradients and a stronger navy outline for contrast against the homepage.

Validation used isolated local Chromium contexts at 390×844, 320×568, 844×390 and 568×320, checking popup navigation, horizontal overflow, leaderboard medal/name structure, name entry, and the next-level unlock flow. Separate deterministic checks covered shark warning time, charge-speed caps, fixed targets and the one-attacker rule. Player saves in the user's browser were untouched.
