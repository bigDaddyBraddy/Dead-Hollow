// PLAYWRIGHT_BROWSERS_PATH=0 node reckoning.test.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const file = "v3.0.0-Dead-Hollow-X-Reckoning.html";
const url = new URL(file, import.meta.url);
const browser = await chromium.launch({
  args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : [],
});
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", e => { errors.push(e.message); console.error(e.message.slice(0, 200)); });
  async function launch(source) {
    await page.goto(source.href);
    await page.waitForFunction(() => ready && !backup && loadedMaps === 12);
    assert.match(await page.title(), /^v3\.0\.0 · Dead Hollow X/i);
    assert.equal(await page.locator("#buildNumber").textContent(), "v3.0.0");
    await page.click("#play");
    await page.waitForFunction(() => running && time > 0.4);
    assert.equal(await page.evaluate(() => gl.getError()), 0);
    console.log("Offline solo started", await page.title());
  }
  await launch(url);
  await page.keyboard.press("p");
  await page.waitForSelector("#save");
  const event = page.waitForEvent("download");
  await page.click("#save");
  const download = await event;
  assert.equal(download.suggestedFilename(), file);
  const path = (await download.path()) + ".html";
  await download.saveAs(path);
  const identical = (await readFile(path)).equals(await readFile(url));
  console.log("Export identical to original:", identical);
  await launch(pathToFileURL(path));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
