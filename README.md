# Dead Hollow X — Reckoning

**[v3.0.0 · Reckoning](v3.0.0-Dead-Hollow-X-Reckoning.html)** is the current playable build and the starting point for new changes.

[Download the standalone HTML](https://github.com/bigDaddyBraddy/Dead-Hollow/raw/refs/heads/main/v3.0.0-Dead-Hollow-X-Reckoning.html) (51.3 MB). Open the downloaded file in a desktop browser. All game assets are embedded. No server or installation is needed to play.

The title and menu show the build number. **Save HTML** exports the game with its version prefix. Existing downloads stay on their original version.

## Versions

- **v3.0.0** brings Elias’s Chapter X build to main. Choose **Play solo** to start or open the field journal, run history and controls from the title screen.

- **[v1.6.0 · Downpour RT](v1.6.0-Dead-Hollow-IX-Downpour-RT-Optimized.html)** matches steps to each character’s size and distance traveled to reduce sliding. Crawlers alternate hands and opposite feet. Seed pods now hang clear of sloping ground.
- **v1.5.0** adds layered mesas, desert flowers, sagebrush and agaves around Blackwater. Canvas awnings ripple with the storm and stay still with reduced motion. Amos and the five undead types have distinct idle poses, shifting weight as they walk and easing to a stop.
- **v1.4.0** brings [Painted Storm](ART_DIRECTION.md) to Blackwater. Violet storm clouds, warm lamps and broader painted surfaces carry through both WebGL lighting modes. Striped storefronts and a crooked clock tower frame the street. Amos wears gold, and each undead type has a distinct silhouette and palette. Walking and landing ease to rest, with camera bounce disabled when the system requests reduced motion.
- **v1.3.0** rebuilds the undead and Amos with sculpted, smooth-shaded models. Faces have brows, eye sockets, noses, jaws and teeth. Bodies are shaped from muscle profiles, with layered coats, waistcoats, boots and jointed fingers. Each undead type now has its own silhouette. Detail drops with distance, so the triangle count stays near v1.2.0's.
- **v1.2.0** shows a run summary after death with your final round, kills, survival time, remaining points and personal best. Choose Play Again to restart or Main Menu to change settings. Escape also returns to the menu.
- **v1.1.0** adds faster rendering and navigation, graphics presets, ray tracing controls, a frame limiter and an FPS display. Try Performance or Minimum on slower hardware.
- **[v1.0.0 · Fast](v1.0.0-Dead-Hollow-IX-Downpour-RT-Fast.html)** is the unchanged original baseline. The version prefix was added to its filename only.

## Working together

Start from the latest main branch. Make edits to the current Reckoning HTML in a separate branch, then open a pull request describing the change and how you tested it. Keep the original file for comparisons. For each release, update the version prefix, title, menu, export filename, embedded offline header, tests and this page together.

## Optional browser checks

With Node.js installed, run these commands in the repository directory.

```sh
npm install --no-save --package-lock=false playwright@1.58.2
npx playwright install chromium
node reckoning.test.mjs
```

The Reckoning check launches solo offline, pauses, exports the HTML and starts the exported copy. The following commands still target the archived Downpour builds.

```sh
node graphics.test.mjs
node death.test.mjs
node animation.test.mjs
node stride.test.mjs
node benchmark.mjs
```

The graphics check covers the menu, version, preferences, WebGL fallback and exported file. The benchmark compares synchronized rendering times at 1440 × 900. It checks color and contrast at three fixed viewpoints and reports the visual difference from the original. It applies a framebuffer format fix to the original in memory so both builds use color grading.

Sound and material credits are in the game's menu.
