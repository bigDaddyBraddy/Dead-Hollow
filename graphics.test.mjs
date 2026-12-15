// PLAYWRIGHT_BROWSERS_PATH=0 node graphics.test.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({
  args:
    process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : [],
});
const url = new URL(
  "v1.5.0-Dead-Hollow-IX-Downpour-RT-Optimized.html",
  import.meta.url,
);
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "warning") console.log(m.text().slice(0, 140));
  });
  page.setDefaultTimeout(12000);
  await page.goto(url.href);
  await page.waitForFunction(() => ready && !backup && loadedMaps === 12);
  assert.match(await page.title(), /^v1\.5\.0/);
  assert.equal(await page.locator(".kicker b").innerText(), "v1.5.0");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.ok(await page.evaluate(() => {
    advanceEyeMotion(1/60, .082, 0);
    const moved = eyeMotion !== 0;
    for (let i = 0; i < 60; i++) advanceEyeMotion(1/60, 0, 0);
    return moved && eyeMotion === 0;
  }), "Stride should settle when standing still");
  assert.ok(await page.evaluate(() => {
    for (const fps of [20, 30, 60, 144]) {
      let gait = 1;
      for (let i = 0; i < fps; i++) {
        const next = blendGait(gait, 0, 1 / fps);
        if (next > gait || next < 0 || (i === 0 && next === 0)) return false;
        gait = next;
      }
      if (gait !== 0) return false;
    }
    return canvasWindStrength() > 0;
  }), "Walk should ease to rest and canvas should move in normal mode");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => reduceStride.matches);
  assert.equal(await page.evaluate(() => canvasWindStrength()), 0);
  assert.equal(await page.evaluate(() => {
    advanceEyeMotion(1/60, .1, -6);
    return eyeMotion;
  }), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.click("#openGraphics");

  const state = () =>
    page.evaluate(() => [
      rayMode,
      graphics.lighting,
      canvas.width,
      rw,
      gl.getError(),
      backup,
    ]);
  assert.deepEqual(await state(), [1, "full", 1280, 409, 0, false]);
  await page.selectOption("#rays", "2");
  await page.click("#rayEnabled");
  assert.ok(await page.isDisabled("#rays"));
  assert.equal((await state())[0], 0);
  await page.click("#rayEnabled");
  assert.equal((await state())[0], 2);
  for (const [preset, ray, lighting, width, mirror] of [
    ["ultra", 2, "full", 1536, 737],
    ["balanced", 0, "full", 960, 192],
    ["performance", 0, "simple", 768, 1],
    ["minimum", 0, "simple", 576, 1],
  ]) {
    await page.selectOption("#quality", preset);
    assert.deepEqual(await state(), [ray, lighting, width, mirror, 0, false]);
  }
  await page.click("#rayEnabled");
  assert.deepEqual(await state(), [1, "full", 576, 1, 0, false]);
  await page.selectOption("#lighting", "simple");
  assert.equal((await state())[0], 0);
  await page.waitForFunction(() => loadedMaps === 12);
  assert.equal(await page.evaluate(() => materialSize), 256);
  await page.click("#meter");
  await page.click("#adaptive");
  await page.locator("#scale").press("ArrowRight");
  await page.click("#done");
  await page.reload();
  await page.waitForFunction(() => ready && !backup);
  assert.deepEqual(await state(), [0, "simple", 640, 1, 0, false]);
  await page.click("#play");
  await page.waitForFunction(() => !$("fpsDisplay").hidden && time > 1.5);
  console.log(await page.locator("#fpsDisplay").innerText());
  await page.keyboard.press("p");
  await page.click("#openGraphics");
  await page.setViewportSize({ width: 375, height: 667 });

  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector(".options").scrollWidth <=
        document.querySelector(".options").clientWidth,
    ),
  );
  await page.click("#compat");
  assert.ok(await page.isDisabled("#rayEnabled"));
  await page.click("#compat");
  assert.ok(await page.isEnabled("#rayEnabled"));
  await page.click("#defaults");
  assert.deepEqual(await state(), [1, "full", 375, 120, 0, false]);
  await page.keyboard.press("Escape");
  await page.waitForSelector("#graphicsPanel", { state: "hidden" });
  const download = page.waitForEvent("download");
  await page.click("#save");
  assert.equal((await download).suggestedFilename(), url.pathname.split("/").pop());
  assert.ok(
    (await readFile(await (await download).path())).equals(await readFile(url)),
  );
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : getContext.call(this, type, ...args);
    };
  });
  await page.reload();
  await page.waitForFunction(() => ready && backup);
  await page.click("#openGraphics");
  assert.ok(await page.isDisabled("#quality"));
  assert.ok(await page.isDisabled("#rayEnabled"));
  await page.click("#done");
  await page.click("#play");
  await page.waitForFunction(() => running && time > 0.1);
  assert.deepEqual(errors, []);
  console.log(
    "Passed graphics presets, RT, storage, frame meter, resize, fallback, reset, and export",
  );
} finally {
  await browser.close();
}
