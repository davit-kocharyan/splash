# World and interface refresh

The 36 new landmark illustrations are now used in the playable worlds as well as the Adventure map. Each biome selects from its six corresponding subjects; deterministic placement varies with the level seed, while terrain seating and ground clipping keep structures on the sand. Current and upcoming Endless worlds prefetch their artwork, reusing the existing three-atlas cache. The map is now deliberately lighter: four smaller illustrations in the long Coral chapter, three in each other world, with fewer accent plants and bubbles.

Popups now share a deeper teal/navy palette, warm gold primary actions, and quieter navigation. Level results show score, gems and earned stars; detailed star goals are collapsed by default. Endless shows the personal best and three preview rows. The full leaderboard has no avatars, left-aligned larger names, right-aligned scores, and separate gold/silver/bronze medal artwork. Currency, name entry, pause, settings, reset confirmation and level preview dialogs use shorter copy and fewer default controls. Short landscape layouts use columns to keep primary actions accessible.

Newly playable levels are detected from actual progression rules before and after saving stars. A small local queue shows their lock-to-number animation once on the Adventure map, with a path highlight, brief ring and spark burst. It respects reduced-motion preferences and can be interrupted by navigation.

Sharks now commit to the lane captured during their warning, make one charge, and recover. Their warnings last 1.35–1.6 seconds depending on type, with charges capped at 130/112/96 world units per second and further limited relative to player speed. Only one normal shark prepares or charges at a time. An edge cue makes the warning visible before it reaches the screen. Guardian cycles also have a longer warning and a shorter, slower reach.

The Splash title uses the Adventure button gold/orange gradient, cream outline and brown depth edge. The fish tap target is explicitly transparent and positioned over the fish; wallet counters and settings share one horizontal control row.

Validation used isolated local Chromium contexts at 390×844, 320×568, 844×390 and 568×320, checking popup navigation, horizontal overflow, leaderboard medal/name structure, name entry, and the next-level unlock flow. Separate deterministic checks covered shark warning time, charge-speed caps, fixed targets and the one-attacker rule. Player saves in the user's browser were untouched.

## Leaderboard periods and fixed controls

This week, This month and All time are distinct boards. Rival entries remain simulated. Endless runs record local bests for their calendar week (Monday start), calendar month, and all time. Existing undated bests remain in All time and are not assumed to belong to the current week or month. The home Endless button displays a weekly rank only when a named player has a positive score in that period. Resetting progress clears the period records too.

The header, adjacent name/edit control, tabs and column labels sit outside the dedicated scrolling results region. No sticky header color patch or list bleed-through is needed. The Endless preview uses This week's top and places its single Leaderboard link in the section header.

Targeted checks cover week/month boundaries, lower-score retention, legacy scores, transparent fish hit areas, wallet/settings alignment, tab switching and keyboard navigation, name editing, clipped leaderboard scrolling, and rank persistence across reloads. Layout checks include 320/390-pixel portrait, 844-pixel landscape and 1440-pixel desktop contexts.

The Adventure map scenery now spans the viewport, with its 1080px artwork lane translated inside a full-width, pixel-budgeted canvas. Broad lighting fades beyond that lane instead of being cut at its sides. Transition artwork uses the same alignment. Desktop world navigation stacks icon, name, and star total in centered tiles; compact screens retain the icon-and-progress treatment. World signposts use centered crest cards with the emblem above the heading, a corner lock for unavailable worlds, and explicit lead-in space before the first node of each world.

Endless pause now compares current points/distance with both saved personal bests. Short landscape screens use a two-column stats/actions layout. Locked chooser fish have a large centered lock overlay, with no redundant Locked/Unlocked name label; Equipped remains available for the selected fish. Successful purchases keep the same carousel and trigger a short fish pop, ring and bubble sparkle; upgrades also light the stat bars. Effects are skipped for reduced-motion preferences and removed when browsing or finishing. The loss dialog's map action reads “Back to Levels”.

Moon altitude and the distant star field no longer depend on the underwater camera's vertical position. The larger moon uses a bounded cache of shaded sphere artwork with irregular maria, crater rims and subtle grain. Horizontal travel uses distant parallax; the waterline still naturally occludes the sky as the swimmer dives.

Focused validation passed at 390×844, 844×390 and 1440×900, including reduced motion, current/best pause values, successful purchase accounting, in-place chooser preservation, effect cleanup, moon opacity, and the result-button label. Twelve related sky, goal, and leaderboard unit checks passed. No general visual playtest was performed.

Endless results place the Leaderboard shortcut directly beneath Score. Bottom actions are Play again, then Back to home. The home Endless rank gains the matching medal only for weekly ranks 1–3. The top-three preview uses a podium: silver on the left, raised gold in the center, bronze on the right, with vertically stacked nicknames and points. The complete leaderboard keeps its ranked list. Focused checks passed at 320×568, 390×844, 844×390 and 1440×900 for result actions, medal ranks, podium order/alignment, and horizontal bounds.
