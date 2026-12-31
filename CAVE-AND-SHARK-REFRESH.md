# Painted cave faces and Adventure progression

Caves now use four dedicated painted gray and taupe rock faces, clipped to the same roof/floor profiles used for collisions. Broad green bands are removed. Seeded rocky outer relief, recessed mouths, and warm stone rims keep formations distinct from ocean background scenery. The existing bounded idle-tile cache remains in place.

Adventure caves grow to 1.625 times their previous length in the final level. Their routes progress from one bend to four, with wider chambers and alternating internal ledges and hazards. Caves remain optional, with open-water bypasses and occasional underpasses.

The first three tracks remain 22/26/30 seconds. Later tracks grow to 99 seconds at level 35; late speed rises progressively to 2.58 times base speed. Section rhythms vary by level, alternate safe lanes, and add more surface crossings. Surface crossings reserve an underwater route instead of stacking unrestricted special hazards. Designed encounters use three compositions per world. Shark warning, committed attack lanes and capped steering are preserved.

Validation: TypeScript/production build; focused geometry/progression tests; all 35 generated courses retain at least 1.5 times their gem objective; four atlas subjects load. Surface-only simulations fail levels 15, 25 and 35. Cached cave rendering medians on the local test machine were approximately 10–12 ms with forced GPU readback, comparable to the previous version. These checks do not establish subjective difficulty or replace player feedback.

Original cave artwork: built-in image generation, stylized-concept prompt: four isolated large natural underwater cave rock face masses, eroded overhang, cliff shoulder, low cavern ledge and rough cavern wall, painted casual fish-game style, gray slate/taupe, cyan ambient light, navy crevices, irregular craggy silhouettes, transparent background. A background-extraction pass preserved the rock faces and removed the backdrop. Sources: public/cave-faces-v8.png; runtime: public/cave-faces-v8.webp.
