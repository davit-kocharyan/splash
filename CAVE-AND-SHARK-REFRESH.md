# Natural cave geology, smoother sharks and reward feedback

Cave walls no longer use a repeated stone bitmap. Four broad, uneven geological bands conform to each cave's exact roof/floor shell, with large water-worn hollows, sparse fissures, recessed rim shading and a dark blue interior that fades at both mouths. A few dim distant folds add depth behind the route. No decorative solid rocks are placed inside the swimmable corridor. The existing collision geometry, ledges, underpasses and optional routes are retained.

`cave-geology.ts` derives seeded layer boundaries inside the actual solid wall profiles. Tile baking, weak-reference caching, cropped compositing and the 2 MP cave texture budget remain. The old stone material has no runtime download. Focused comparisons at 412×915 DPR 3 and 1920×1080 DPR 2 measured steady cave samples around 11–12 ms with forced readback. These are local comparative measurements, not device FPS guarantees.

Sharks use damped vertical steering, eased horizontal acceleration, a small committed charge curve, continuous tail phase and a smoothly changing body pitch. Warnings still commit to one lane, one normal shark attacks at a time, and original charge-speed caps are retained. Boss lunges ease in and out, and the boss sprite faces the swimmer. The tail never derives phase by multiplying elapsed time by a suddenly changing speed.

Third-place podium text now uses an explicit single-line number inside a step tall enough to contain it, including compact landscape. All three step labels were checked at 320×568, 390×844, 844×390 and 1440×900. Nine focused geology, steering, clearance and progression unit checks passed; engine checks covered three shark variants and three cave tiers. No general visual gameplay review was performed.
