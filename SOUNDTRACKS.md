# Splash world soundtracks

The opening Coral Paradise/menu tune remains the existing original Sound-generated soundtrack (`music.m4a`). Five new original instrumental recordings were generated with the Sound plugin for this game. No external songs or recordings were used.

| World | Runtime file | Musical character |
| --- | --- | --- |
| Sunken Ships | music-ships.m4a | Plucked strings, marimba, soft accordion; playful salvage adventure |
| Kelp Forest | music-kelp.m4a | Kalimba, flute, flowing pads and gentle syncopation |
| Frozen Ocean | music-frozen.m4a | Celesta, glassy mallets, airy strings and a cool shimmer |
| Volcanic Depths | music-volcanic.m4a | Low marimba, toms, pulsing bass and muted brass |
| Lost Atlantis | music-atlantis.m4a | Harp, bell mallets, warm strings and ancient wonder |

Each new recording is 40 seconds. Runtime copies have an 0.8-second overlapping seam, matched average levels with conservative peak headroom, and stereo AAC encoding at 128 kbps. Original WAV and private continuation files are retained outside the public repository in the local work/world-music directory.

Adventure increases playback speed/pitch gently by up to 5.5% across each world's levels. Endless repeats the same build-up across each 500 m world section. Frenzy adds 3.5%. Rate changes ease over time; low-pass filtering softens the tone on deeper dives. World changes crossfade for 2.4 seconds after the new tune is decoded, retaining the old tune while downloads finish.

Only the opening soundtrack downloads at boot. Other tracks load on demand, with the next world's tune prefetched near the end of the current world. Decoded audio is limited to three cached tracks (plus a temporarily fading voice), and all playback uses the existing gesture-unlocked shared Web Audio context for iOS.

## Calmer gameplay effects

Splash and gem feedback remain original procedural Web Audio effects in the existing iOS-unlocked context. Gems now use a short, warm sine plink starting at 680 Hz, with a 14 ms attack and a small downward pitch change instead of the former sharp upward sweep. Pickups within 85 ms share one audible cue so a magnet or gem cluster cannot stack a large number of voices.

Splashes use a cached, gently smoothed water-noise buffer, band-limited to remove bass thumps and sharp hiss, with a 25 ms swell and a soft decay. Jump strength changes their fullness/duration within a restrained level range. A 220 ms separation prevents duplicate splash bursts. The bonus ping over a perfect landing or gem trail is also quieter and has a smaller pitch lift. Music, power-up cues, and warning cues retain their existing settings.

Offline Chromium renders at 44.1 and 48 kHz compared single events and dense 30-event clusters against the previous synthesis. Single gem RMS fell about 10.4 dB and splash RMS about 12 dB in the sampled renders; dense clusters no longer sum every pickup into a louder burst. Peak level and sample-to-sample transients decreased in all eight comparisons. These are relative digital-output measurements, not hardware loudness guarantees or a listening review on the user's devices.

Consecutive gem pickups now advance through an original short pentatonic chime contour in the existing procedural effects. Gaps longer than 750 ms reset to the single base plink; isolated pickups do not advance the pattern. Audible pickups keep the 85 ms spacing limit and quiet envelope, with a restrained 1% settling of each pitch. An offline check verified distinct consecutive pitches, reset after a gap, suppressed near-simultaneous duplicates, and a combined peak below .018 in the sampled sequence.
