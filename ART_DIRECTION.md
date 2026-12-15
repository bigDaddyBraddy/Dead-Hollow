# Painted Storm

Blackwater should look like a haunted Western poster that you can walk into. At spawn, your eye should go first to the clock face, then to Amos, then down the wet road. A player should recognize a threat before seeing its face.

## References and decisions

In [the early character dev diary](https://www.dailymotion.com/video/xab97js), art director Pete Ellis describes softening horror through caricature and varying body shapes. [Epic’s 2017 storm update](https://www.fortnite.com/news/survive-the-storm---release-notes?lang=en-US) is the period reference for weather and atmosphere. [Epic’s GDC session](https://gdcvault.com/play/1024936/Developing-the-Art-of-Fortnite) gives context on the evolution of that direction.

Keep Dead Hollow’s eclipse, rain, clock tower and cast. Give them their own shape and color language.

- **Sky and light.** Frame the eclipse with scalloped violet cloud banks. Use warm apricot on the horizon, periwinkle in shadow and amber at lamps. Keep the brightest small shapes for faces, paths and useful objects.
- **Town.** Exaggerate rooflines, taper trim and break up parallel rows of boards. Let a few large paint shapes carry a storefront. Keep the door opening and walking surface honest to collision.
- **Cast.** Give each role a distinct shoulder line, stance and clothing mass. Check in grayscale at the far end of the street. Save tiny detail for close encounters.
- **Motion.** Drive bounce from distance actually travelled. Ease to rest against walls, damp landings and settle when aiming. Respect reduced motion.
- **Materials.** Preserve reflections as pools of color. Reduce grit and avoid sparkling microdetail. Check the same composition in Simple lighting with ray tracing disabled.

## Work split

| Owner | First pass | Follow-up |
| --- | --- | --- |
| Codex lead | Materials, light, color grading, integration and browser tests | Profile a busy wave and tune frame pacing |
| Codex sky agent | Cloud banks, eclipse and storm response | Layer the far skyline and ground fog |
| Codex movement agent | Stride, landing and reduced motion | Playtest stops, stairs and turns at several frame rates |
| Claude lead | Separate geometry changes and review both passes | Audit silhouette and triangle cost at distance |
| Claude town agent | Clock tower and storefronts | Give adjacent streets unique landmark shapes and grouped foliage |
| Claude cast agent | Amos and undead shapes and colors | Distinct anticipation, recovery and idle poses |

## What to playtest next

1. Walk from spawn under the clock tower. Try to find Amos and the exit at 640 pixels wide. Check the first wave, a crowded wave and the darkest indoor corner. Repeat on an integrated GPU. Record frame times, missed cues and motion discomfort.
2. Give the HUD and sound the same hierarchy. Try a brief illustrated round banner, a directional danger cue and separate footfalls for mud and boards. Keep the crosshair clear. Test the death screen, restart and offline export after each pass.
3. Start multiplayer once the solo loop feels good. Separate local input, fixed-step simulation and presentation. Test two simulated players on one machine, then a private two-browser co-op wave with an authoritative host. Check shared enemy state, rewards, revive, disconnects and delayed inputs. Keep standalone solo play offline.
