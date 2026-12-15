import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  args:
    process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : [],
});
const game = new URL(
  "v1.6.0-Dead-Hollow-IX-Downpour-RT-Optimized.html",
  import.meta.url,
);
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 740 },
  });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  await page.goto(game.href);
  await page.waitForFunction(() => ready && !backup && loadedMaps === 12);
  const report = page.locator("#defeat");
  async function attack(level, revive = false) {
    // Let the regular enemy attack and revive logic determine the outcome.
    await page.evaluate(
      ({ level, revive }) => {
        round = level;
        kills = 32;
        points = 2750;
        time = 127;
        remaining = 4;
        spawnDelay = 5;
        p.hp = 1;
        hurt = 1;
        grace = shield = 0;
        revives = Number(revive);
        enemies = [
          {
            x: p.x,
            z: p.z - 0.8,
            y: p.y,
            boss: false,
            hp: 150,
            max: 150,
            attack: 0,
            seed: 1,
            wound: 0,
            type: 0,
            speed: 0,
          },
        ];
        update(0);
      },
      { level, revive },
    );
  }
  await page.click("#play");
  await page.waitForFunction(() => running && time > 0);
  await attack(7, true);
  assert.ok(
    await page.evaluate(
      () => running && !dead && revives === 0 && p.hp === p.max,
    ),
  );
  assert.ok(!(await report.isVisible()));
  await attack(7);
  await report.waitFor();
  assert.ok(
    await page.evaluate(
      () =>
        dead &&
        !running &&
        document.pointerLockElement === null &&
        +$("endRound").textContent === 7,
    ),
  );
  assert.equal(
    await page.locator("#endCause").innerText(),
    "Taken down by a Walker.",
  );
  assert.equal(await page.locator("#endKills").innerText(), "32");
  assert.equal(await page.locator("#endTime").innerText(), "02:07");
  assert.equal(
    await page.locator("#endPoints").textContent(),
    (2750).toLocaleString(),
  );
  assert.match(await page.locator("#endRecord").textContent(), /New best .*7/);
  assert.ok(!(await page.locator("#menu").isVisible()));
  await report.evaluate((el) =>
    Promise.all(el.getAnimations().map((a) => a.finished)),
  );
  if (process.env.REPORT_PREVIEW)
    await page.screenshot({
      path: process.env.REPORT_PREVIEW + "-desktop.png",
    });
  assert.equal(await page.evaluate(() => time), 127);
  await page.click("#retry");
  await page.waitForFunction(() => running && time > 0);
  assert.ok(
    await page.evaluate(
      () =>
        !dead &&
        round === 1 &&
        points === 500 &&
        kills === 0 &&
        time < 5 &&
        p.hp === 100 &&
        best === 7,
    ),
  );
  await page.keyboard.press("p");
  assert.ok(await page.locator("#menu").isVisible());
  assert.ok(!(await report.isVisible()));
  await page.click("#play");
  await attack(2);
  await report.waitFor();
  assert.match(
    await page.locator("#endRecord").textContent(),
    /Personal best .*7/,
  );
  for (const [width, height] of [
    [375, 667],
    [640, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await report.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)),
    );
    assert.ok(
      await report.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth &&
          el.scrollHeight <= el.clientHeight,
      ),
    );
    if (process.env.REPORT_PREVIEW)
      await page.screenshot({
        path: process.env.REPORT_PREVIEW + "-" + width + ".png",
      });
  }
  await page.click("#returnMenu");
  assert.ok(
    await page.evaluate(
      () =>
        !dead &&
        !running &&
        time === 0 &&
        round === 1 &&
        $("play").textContent === "ENTER THE STORM" &&
        localStorage.dh7Best === "7",
    ),
  );
  await page.evaluate(() => $("compat").click());
  await page.click("#play");
  await attack(1);
  await report.waitFor();
  await page.keyboard.press("Escape");
  await report.waitFor({ state: "hidden" });
  assert.ok(
    await page.evaluate(() => backup && !running && !dead && best === 7),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Passed fatal attack, revive, stats, restart, pause, best round, responsive layout, menu and software mode.",
  );
} finally {
  await browser.close();
}
