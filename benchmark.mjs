// Run with PLAYWRIGHT_BROWSERS_PATH=0 node benchmark.mjs from Dead Hollow.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const browser = await chromium.launch({
  args:
    process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : [],
});
const errors = [];
const reference = [];
try {
  for (const version of ["Fast", "Optimized"]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route(/^https?:/, (route) => route.abort());
    await page.addInitScript(() => {
      let seed = 424242;
      Math.random = () =>
        ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      // Drive the clock and camera ourselves so neither version can lower resolution.
      window.requestAnimationFrame = () => 0;
    });
    const url = new URL(
      version === "Fast" ? "v1.0.0-Dead-Hollow-IX-Downpour-RT-Fast.html" : "v1.6.0-Dead-Hollow-IX-Downpour-RT-Optimized.html",
      import.meta.url,
    );
    // Match the original RGB canvas in the baseline's post-process copy on Chromium.
    const source = (await readFile(url, "utf8")).replace(
      "gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null",
      "gl.RGB,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null",
    );
    await page.route("http://127.0.0.1/game", (route) =>
      route.fulfill({ contentType: "text/html; charset=utf-8", body: source }),
    );
    await page.goto("http://127.0.0.1/game", { timeout: 120000 });
    await page.waitForFunction(() => loadedMaps === scanData.length, null, {
      polling: 100,
    });
    const info = await page.evaluate(() => ({
      ready,
      backup,
      filmOff,
      width: canvas.width,
      height: canvas.height,
      gpu: gl.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ||
          gl.RENDERER,
      ),
    }));
    console.log(version, info);
    assert.ok(info.ready && !info.backup && !info.filmOff);
    for (const mode of [2, 1, 0]) {
      const result = await page.evaluate((mode) => {
        if (!mode && $("rayEnabled")) {
          $("rayEnabled").checked = false;
          $("rayEnabled").onchange();
        } else {
          $("rays").value = String(mode);
          $("rays").onchange();
        }
        const pixel = new Uint8Array(4);
        const times = [];
        for (let i = -3; i < 15; i++) {
          time = weatherTimer = 3 + i / 60;
          p.a = (i - 7) * 0.025;
          const start = performance.now();
          render();
          drawHUD();
          // Finish the GPU work before stopping the timer. This is not live FPS.
          gl.readPixels(720, 450, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          if (i >= 0) times.push(performance.now() - start);
        }
        return {
          medianMs: times.sort((a, b) => a - b)[7],
          mode: rayMode,
          error: gl.getError(),
          filmOff,
        };
      }, mode);
      console.log(result);
      assert.equal(result.mode, mode);
      assert.equal(result.error, 0);
      assert.equal(result.filmOff, false);
    }
    for (const [index, pose] of [
      [60, 87, 0, 0.078],
      [22, 65, 1, -0.1],
      [60, 51, 3, 0.15],
    ].entries()) {
      const pixels = await page.evaluate(([x, z, a, pitch]) => {
        Object.assign(p, { x, z, a, pitch, y: ground(x, z) });
        $("rays").value = "2";
        $("rays").onchange();
        const data = new Uint8Array(canvas.width * canvas.height * 4);
        gl.readPixels(
          0,
          0,
          canvas.width,
          canvas.height,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          data,
        );
        const sample = [];
        for (let i = 0; i < data.length; i += 4 * 37)
          sample.push(data[i], data[i + 1], data[i + 2]);
        return sample;
      }, pose);
      if (version === "Fast") reference.push(pixels);
      else {
        const diff =
          pixels.reduce(
            (sum, v, i) => sum + Math.abs(v - reference[index][i]),
            0,
          ) / pixels.length;
        console.log("Mean absolute RGB difference out of 255", pose, diff);
        // The old photographic palette is now a reference only. Check that
        // fixed viewpoints retain scene detail and distinct paint colors.
        const light = [];
        let color = 0;
        for (let i = 0; i < pixels.length; i += 3) {
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
          light.push(0.213 * r + 0.715 * g + 0.072 * b);
          color += Math.max(r,g,b) - Math.min(r,g,b);
        }
        light.sort((a, b) => a - b);
        const contrast = light[Math.floor(light.length * .95)] - light[Math.floor(light.length * .05)];
        const chroma = color / light.length;
        console.log({ contrast, chroma });
        // The third camera faces a plank wall at arm's length. Expect a
        // smaller tonal range there, while keeping the grain distinguishable.
        const wall = index === 2;
        assert.ok(wall ? contrast > 24 && contrast < 65 : contrast > 75,
          "Unexpected tonal range at " + pose);
        assert.ok(chroma > 35 && chroma < 88, "Unexpected color intensity at " + pose);
      }
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
