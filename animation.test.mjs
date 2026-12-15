import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : [],
});
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(new URL("v1.5.0-Dead-Hollow-IX-Downpour-RT-Optimized.html", import.meta.url).href);
  await page.waitForFunction(() => ready && !backup && loadedMaps === 12, null, { polling: 100 });
  const cases = await page.evaluate(() => {
    let count = 0;
    for (const distance of [3, 12, 26]) {
      for (let type = 0; type < 6; type++) {
        const actor = { x: p.x, y: p.y, z: p.z - distance, type, seed: type + .5, attack: 0 };
        let previous;
        for (let frame = 0; frame < 12; frame++) {
          time = frame * .19;
          actor.gait = frame < 2 ? 0 : 1;
          actor.phase = frame < 2 ? 0 : frame * Math.PI / 4;
          actor.attack = frame === 10 ? 1 : 0;
          actor.wound = frame === 11 ? .1 : 0;
          resetStream();
          character(actor, type === 5);
          const mesh = stream.subarray(0, used);
          if (!used || used % 30 || !mesh.every(Number.isFinite))
            throw Error("Invalid mesh for type " + type + " at frame " + frame);
          if (previous && previous.length === used &&
              !mesh.some((v,i) => i % 10 < 3 && Math.abs(v - previous[i]) > .00001))
            throw Error("Static pose for type " + type + " at frame " + frame);
          previous = mesh.slice();
          count++;
        }
      }
    }
    resetStream();
    render();
    if (gl.getError()) throw Error("WebGL error after pose checks");
    return count;
  });
  assert.equal(cases, 216);
  assert.deepEqual(errors, []);
  console.log("Passed 216 pose checks across six characters and three distances");
} finally {
  await browser.close();
}
