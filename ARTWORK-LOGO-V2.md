# Splash! illustrated logo

Historical V2 artwork. The current home/loading logo uses the softer V3 finish documented in `ARTWORK-LOGO-V3.md`.

Original artwork generated with the built-in imagegen tool. The source PNG preserves transparency; the game uses a 1140 × 495 WebP (about 148 KiB), including its alpha channel. No font is needed for the logo.

- Source: `public/splash-logo-v2.png`
- Runtime: `public/splash-logo-v2.webp`
- Used by the home page and initial loading screen.
- The boot loader waits for the decoded logo, alongside the game artwork.
- The hosting packager includes the WebP; the standalone HTML embeds it.

## Generation prompt

Create a polished ORIGINAL logo asset for a playful underwater fish adventure mobile/web game. Text EXACTLY: “Splash!” (S p l a s h !), one word only, absolutely no other words. This is a full custom illustrated game logo, NOT a font typed along a curve. Look: premium cheerful casual fish-game branding, chunky irregular hand-sculpted bubble letters with bounce, individual letter rotations, tactile rounded 3D bevels, rich warm golden-yellow faces shading into deep saturated orange lower edges, crisp bright glints, warm dark extrusion. Strong layered ocean blue / deep navy outlines and small cream edge highlights give excellent readability against a light turquoise ocean background. A compact flowing turquoise/blue water splash swoosh hugs the underside and sides; a few beautifully shaped blue droplets, not apostrophes. Clever playful oversized exclamation mark formed like a splashing water shape, visually part of the word and clearly readable. A tiny smiling orange clownfish with big expressive eye and little fins peeks over one letter, integrated into the logo rather than a separate scene. Fun, lively professional characterful fish-game identity. Do not mimic an existing brand's letterforms or composition exactly. Single centered compact logo, wide horizontal composition around 2.3:1, tightly composed with safe clear margins for all outlines and droplets. No scenery, no panel, no rectangular backing, no background, genuinely transparent alpha. Render lettering and illustrated finish extremely clean and sharp, sufficiently bold to read when displayed 280px wide.

## Fish picker

The modal, header, navigation arrows, dots and swipe target persist while browsing. Updates replace only the fish data and portrait, with a 160 ms incoming animation; reduced-motion users get immediate updates. Layout order is carousel → unlock/choose/upgrade action → stats → ocean-colored ability note. The cream note style from the legacy character page is explicitly overridden.

The chooser now uses the shared animated fish renderer on a small transparent canvas at 30 fps, with pixel density capped at 1.75. The underlying ocean is painted once while the chooser is open. Reduced-motion settings retain a static fish. The panel is content-sized on phones and desktop, capped at 420 px wide, with scrolling on short screens. Level nodes use navy rounded numerals and star-shaped recesses directly in the node face, with visibly hollow missing stars and a larger middle star flanked by two smaller stars.
