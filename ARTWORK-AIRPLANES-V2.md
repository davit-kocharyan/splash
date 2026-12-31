# Painted seaplanes and rendering repairs

The airplane atlas was generated with the built-in imagegen tool. The complete transparent source is saved at `public/airplanes-v2.png`; the game uses `public/airplanes-v2.webp` (1536 px wide, about 173 KiB). Both connected subjects are registered during loading. Propeller blades are drawn separately so they keep spinning. No external artwork was fetched.

## Generation prompt

Create an original transparent sprite atlas for a polished playful underwater adventure game. EXACTLY TWO separate small cartoon seaplanes arranged in ONE ROW, TWO EQUAL COLUMNS, with generous transparent gutters and margins, complete uncropped subjects. Left plane: warm coral-red and cream vintage single-engine seaplane. Right plane: deep teal-blue and warm cream seaplane of a slightly different rounded design. Both face RIGHT in a clean SIDE VIEW with a slight three-quarter view that reveals dimensional wings, curved fuselage, rounded cockpit glass and twin landing floats. Soft painterly 3D casual-game illustration, clear readable silhouette, rich but restrained shading, rounded shapes, tactile details, navy-soft outlines, subtle highlights. Fits a colorful fish adventure game with painted underwater scenery; avoid shiny toy plastic, avoid flat technical diagram style. Each plane entirely connected by its struts, wings and floats as one subject; do not add isolated decorative fragments. The front engine and nose are at the RIGHTMOST edge of each plane, with a clearly visible small attached propeller hub. IMPORTANT: omit the propeller blades entirely: the game will draw moving propeller blades over the nose. No motion blur, no shadows cast on a floor, no background, no ground, no water, no clouds, no scenery, no text, no labels, no pilots or humans. Genuine transparent alpha. Each airplane has roughly 2.2:1 width-to-height proportions; both have matching visual scale and centered alignment in their equal-width cells.

## Related fixes

- The entrance uses the ordinary gravity/dive simulation while the world advances. Automatic dive input continues to depth 130; then Go marks the control handoff with downward momentum intact. The frozen scripted pose and opacity blinking have been removed.
- Player tail phase is integrated continuously; changing input/speed no longer multiplies a changing rate by the absolute clock. Other fish use a steady carrier frequency.
- Retina phones keep at least 2× render density, up to 2.5×, with high-quality smoothing. Background detail adapts before resolution falls below that floor. The chooser also supports 2.5× density.
- Nets use a rope rim, woven mesh and floats with gentle deformation. Boat artwork is registered to the actual surface wave and has a submerged hull strip; rods track that waterline too.
- Seabed art uses varied size, sand inset and opacity for depth. Fewer plants and stones appear together, decorations avoid grounded hazards, and coincident grounded hazards are deduplicated.
- Stars/moon use subtle celestial parallax, bubble positions are selected from a world-depth field, and snow no longer reflows with the visible sky height.
- Decorative surface foam streaks and the straight secondary surface stripe are removed. Clouds remain.
- Homepage wallet numerals now use dark teal/gold-brown on light glass; the path retains gold on its darker surface. This supersedes the earlier cross-screen color-equality check. The result reward keeps its gem icon and amount without the redundant Gems label.

Validation: production build; 17 targeted unit checks; 18 actual-engine entrance simulations across phone portrait, phone landscape and desktop in isolated Chromium contexts. Those checks confirmed continuous downward motion and forward scrolling until handoff, stable tail phase, correct new atlas registration, matched wallet colors, and no runtime errors while drawing nets, aircraft and boats. No general visual playtest or real player browser/save was used.
