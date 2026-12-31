# Renderer performance

The world canvas uses a total pixel budget rather than scaling indefinitely with display resolution. The nominal budgets are 2,000,000, 1,350,000 and 850,000 pixels. Phone-sized viewports retain a 2× density floor on Retina displays and allow up to 2.5×, even if that exceeds a lower nominal budget; background detail adapts first. Larger screens keep their 1.75 ceiling and can use the lower budgets. Recovery requires 18 seconds of stable headroom. High-quality image smoothing is enabled. HTML controls and labels remain at native display resolution.

Rendering is paced at 60 fps instead of repeating all work at every 120/144 Hz refresh. Late frames advance physics in bounded substeps. Paused scenes, result screens and hidden tabs avoid continuous world rendering.

Other changes:

- Cache saturation/brightness treatments in bounded sprite canvases instead of applying filters every frame.
- Clip scenery locally and reuse the terrain profile; cache deterministic seabed seating.
- Cull decorations above/below the screen, including distant fish.
- Reuse soft shadow and underwater light textures.
- Draw only the visible part of a cave texture and limit each baked cave to two million pixels.
- Reduce cosmetic particles and animation slices as render quality adapts.
- Update HUD text and power-up markup only when displayed values change.

## Targeted validation

An isolated local Chromium comparison used a 3840×2160 CSS-pixel viewport at density 2, and a 412×915 viewport at density 3. The previous code was served from a separate Git snapshot. No real player save or connected browser session was used.

The 4K canvas fell from 7680×4320 (33,177,600 pixels) to 1885×1060 (1,998,100). The phone canvas fell from 824×1830 to 618×1372. With a forced 1-pixel readback to complete each sample, median times for the frozen and deep volcanic scenes changed from 49.4/80.4 ms to 7.5/11.9 ms at the phone viewport. These short, headless rendering measurements show relative cost, not a guarantee of device FPS. A physical Samsung Galaxy S26 was not available.

Targeted functional checks confirmed the low-quality 850,000-pixel limit, a bonus marker anchored to its finalized first gem, and marker dismissal after passing that entrance. No general gameplay review was performed.

The latest focused checks confirmed approximately 2.46× phone density at 390×844 and 844×390 with display scale 3. The earlier measurements below describe the old 1.5× phone cap and are retained as history, not the current phone quality policy.

## Stable seabed and cave rendering

Scenery now uses persistent, spatially bucketed generation reservations. Collecting a treasure or retiring a pooled entity cannot reveal a previously suppressed decoration. Nearby queries are cached and old buckets are pruned. Landmark exclusions are independent of vertical camera visibility, and gameplay no longer substitutes a different reef sprite while world artwork loads. A cold Adventure/Endless start waits for its world atlas; audio unlocking still occurs synchronously in the tap handler.

The layered background paints into a separate surface at up to 1.25 CSS-pixel density. Main actors, obstacles, pickups and HTML controls retain their existing Retina density. Cave detail is prepared in 512-world-unit tiles, one per idle task, with a complete inexpensive silhouette preview until ready. Large shell and occlusion shadow blurs were replaced by existing face shading; small cave lights use radial gradients. Only visible cave texture regions are composited.

An isolated Chromium comparison at 412×915 DPR 3 and 1920×1080 DPR 2 sampled level 1 and 21, seabed and cave views. Forced-readback steady cave medians changed from 25–33 ms to 12–13 ms; seabed medians changed from 25–28 ms to 6.5–9.3 ms. First-frame timings remain variable and can still be expensive, particularly with cold GPU uploads. These are comparative headless measurements, not physical-device FPS guarantees. Foreground canvas sizes remained 948×2107 and 1920×1080.

Focused checks cover persistent chest reservations, cleanup, cave clearance, ambient heading, entrance handoff, and restored main-canvas context. All 35 Adventure starts plus five Endless starts were checked for pickups before the protected opening. The full suite has two pre-existing journey-layout failures: its old >150px spacing and 110px footer expectations do not match the existing 136px spacing and 100px footer. No visual gameplay review was performed.
