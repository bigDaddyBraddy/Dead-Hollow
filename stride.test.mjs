// Run with node stride.test.mjs. Pass a v1.5.0 HTML path to measure the old baseline.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";

const url = process.argv[2] ? pathToFileURL(process.argv[2]) :
  new URL("v1.6.0-Dead-Hollow-IX-Downpour-RT-Optimized.html", import.meta.url);
const browser = await chromium.launch({
  args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : [],
});
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(url.href);
  await page.waitForFunction(() => ready && !backup && loadedMaps === 12, null, { polling: 100 });
  const results = await page.evaluate(() => {
    // The real update loop advances gait and phase. Supply repeatable movement
    // in place of AI and silence unrelated work for this isolated page.
    const dt = 1 / 30, step = 2 * dt;
    let actor;
    tick = () => { actor.z += step; time += dt; };
    recall = surroundings = () => {};
    dead = false;
    graphics.detail = 1;
    const results = [];
    const baseline = location.pathname.includes("v1.5.0-");
    for (const type of [0, 1, 2, 4, 5, 3]) {
      if (type === 3 && baseline) continue;
      const friendly = type === 5;
      actor = { type, x: p.x, y: 0, z: p.z - 25, seed: type + .5,
        heading: 0, attack: 0, wound: 0, gait: 1, phase: 0 };
      enemies.length = 0;
      if (friendly) amos = actor;
      else enemies.push(actor);
      const samples = Array.from({ length: type === 3 ? 4 : 2 }, () => []);
      for (let frame = 0; frame < 96; frame++) {
        update(dt);
        resetStream();
        character(actor, friendly);
        // Follow the lowest rendered vertex on each side at a fixed LOD.
        // The actor walks along +Z, so world-space Z should hold at contact.
        const soles = samples.map(() => null);
        for (let i = 0; i < used; i += 10) {
          // Split crawler contacts into left/right and front/rear pairs.
          const side = Number(stream[i] > actor.x) +
            (type === 3 && stream[i + 2] > actor.z ? 2 : 0);
          const y = stream[i + 1];
          if (!soles[side] || y < soles[side].y)
            soles[side] = { y, z: stream[i + 2] };
        }
        for (let side = 0; side < samples.length; side++) samples[side].push(soles[side]);
      }
      for (const [side, frames] of samples.entries()) {
        const floor = Math.min(...frames.map(q => q.y));
        let contacts = 0, slip = 0;
        for (let i = 1; i < frames.length; i++) {
          const prev = frames[i - 1], next = frames[i];
          // The crawler’s rounded ankles rock a few millimeters during contact.
          if (Math.max(prev.y, next.y) > floor + (type === 3 ? .003 : .001)) continue;
          contacts++;
          slip += Math.abs(next.z - prev.z);
        }
        results.push({ actor: friendly ? "Amos" : classes[type][0], side, contacts,
          slipFraction: slip / (contacts * step) });
      }
    }
    return results;
  });
  console.table(results);
  if (!url.pathname.includes("v1.5.0-")) {
    const pods = await page.evaluate(() => {
      const heights = [];
      tri = (a, b, c, color) => {
        if (color[0] === 1 && color[1] === .4 && color[2] === .06)
          heights.push(a[1] - ground(a[0], a[2]));
      };
      plantTown();
      return heights;
    });
    assert.equal(pods.length, 16 * 4, "Expected four lower faces per seed pod");
    assert.ok(Math.min(...pods) > .02, "A seed pod touches the terrain");
  }
  assert.deepEqual(errors, []);
  for (const result of results) {
    const label = result.actor + " foot " + result.side;
    assert.ok(result.contacts >= 20, label + " rarely touches down");
    if (!url.pathname.includes("v1.5.0-"))
      assert.ok(result.slipFraction < .15, label + " slides during stance");
  }
} finally {
  await browser.close();
}
