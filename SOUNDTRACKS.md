# Splash world soundtracks

The opening Coral Paradise/menu tune uses the existing original Sound-generated recording (`music.m4a`), now remastered for a softer background mix. Five new original instrumental recordings were generated with the Sound plugin for this game. No external songs or recordings were used.

| World | Runtime file | Musical character |
| --- | --- | --- |
| Sunken Ships | music-ships.m4a | Plucked strings, marimba, soft accordion; playful salvage adventure |
| Kelp Forest | music-kelp.m4a | Kalimba, flute, flowing pads and gentle syncopation |
| Frozen Ocean | music-frozen.m4a | Celesta, glassy mallets, airy strings and a cool shimmer |
| Volcanic Depths | music-volcanic.m4a | Low marimba, toms, pulsing bass and muted brass |
| Lost Atlantis | music-atlantis.m4a | Harp, bell mallets, warm strings and ancient wonder |

Each new recording is 40 seconds. Runtime copies have an 0.8-second overlapping seam, matched average levels with conservative peak headroom, and stereo AAC encoding at 128 kbps. Original WAV and private continuation files are retained outside the public repository in the local work/world-music directory.

Playback now stays between .98× and .992×, with only a .8% chapter progression lift and .4% Frenzy lift. Rate changes ease over time; low-pass filtering softens the tone on deeper dives. Runtime music gain is .15 underwater, .18 above water and .07 while paused, with smooth transitions. World changes crossfade for 2.4 seconds after the new tune is decoded, retaining the old tune while downloads finish.

Only the opening soundtrack downloads at boot. Other tracks load on demand, with the next world's tune prefetched near the end of the current world. Decoded audio is limited to three cached tracks (plus a temporarily fading voice), and all playback uses the existing gesture-unlocked shared Web Audio context for iOS.

## Calmer gameplay effects

Splash and gem feedback remain original procedural Web Audio effects in the existing iOS-unlocked context. Gems now use a short, warm sine plink starting at 680 Hz, with a 14 ms attack and a small downward pitch change instead of the former sharp upward sweep. Pickups within 85 ms share one audible cue so a magnet or gem cluster cannot stack a large number of voices.

Splashes use a cached, gently smoothed water-noise buffer, band-limited to remove bass thumps and sharp hiss, with a 25 ms swell and a soft decay. Jump strength changes their fullness/duration within a restrained level range. A 220 ms separation prevents duplicate splash bursts. The bonus ping over a perfect landing or gem trail is also quieter and has a smaller pitch lift. Music, power-up cues, and warning cues retain their existing settings.

Offline Chromium renders at 44.1 and 48 kHz compared single events and dense 30-event clusters against the previous synthesis. Single gem RMS fell about 10.4 dB and splash RMS about 12 dB in the sampled renders; dense clusters no longer sum every pickup into a louder burst. Peak level and sample-to-sample transients decreased in all eight comparisons. These are relative digital-output measurements, not hardware loudness guarantees or a listening review on the user's devices.

Consecutive gem pickups now advance through an original short pentatonic chime contour in the existing procedural effects. Gaps longer than 750 ms reset to the single base plink; isolated pickups do not advance the pattern. Audible pickups keep the 85 ms spacing limit and quiet envelope, with a restrained 1% settling of each pitch. An offline check verified distinct consecutive pitches, reset after a gap, suppressed near-simultaneous duplicates, and a combined peak below .018 in the sampled sequence.

## Softer background masters for all worlds

All six runtime AAC tracks were reprocessed from their existing lossless local sources. A shared stereo time/frequency mask softens broadband percussive attacks while preserving sustained notes, followed by a restrained high shelf and conservative level matching. Lost Atlantis uses stronger upper-mid/high transient attenuation. Existing world tunes, stereo image, duration and prepared loop overlaps are retained; a 3 ms edge taper prevents small seam clicks. Original source WAV files stay untouched.

The processing tool is `scripts/soften-soundtracks.py` (optional development tool requiring numpy/scipy and macOS AAC codecs). It accepts the original `work/world-music` source directory, writes processed review WAVs and metrics there, and updates runtime M4As. It is not needed to build or play the game. Runtime URLs use `?mix=calm1` so browsers fetch the new masters rather than an older cached mix.

Measured 99th-percentile high-band attacks fell 57–84% in the prepared WAVs, including about 77% for Atlantis. Upper-frequency RMS fell approximately 2.4–8.5 dB. All six encoded tracks decoded and played in isolated Chromium checks, with the original durations (40 s for Coral, 39.2 s for other prepared loops), stereo channels, safe peaks, lower playback levels and sub-original playback rates. These measurements verify the processing and playback, rather than a listening assessment on the user's devices.

## Water-pop achievement feedback

The former synthetic rising achievement tone is removed. Perfect landings, trails, other combo awards, power rewards and win/unlock feedback use one original short water-pop recording generated with the Sound plugin. The original WAV and matching private continuation remain together in local `work/reward-sound`; public `reward-water-v1.wav` is a trimmed, level-adjusted, faded edit, and `reward-water-v1.m4a` is its compact AAC runtime copy.

The 0.8-second source has its main event from about 0.028 to 0.160 seconds. The prepared cue lasts about 0.198 seconds with rounded edge fades and a peak near .162 before runtime gains of .10–.14. Rewards have a 240 ms separation to prevent stacked achievement bursts. The file is prefetched at boot and decoded in the existing gesture-unlocked audio context. Gem streak chimes and splash effects remain separate. Browser checks confirmed decoding/readiness and playback calls; audio input for a listening audition was unavailable, so source/timing/levels were checked instead.
