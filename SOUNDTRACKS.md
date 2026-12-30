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
