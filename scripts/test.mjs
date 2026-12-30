import { randomBytes } from "node:crypto";
import fs from "node:fs";
const passcode = "#" + randomBytes(10).toString("hex") + "*";
import { checkTableProps } from "./drag-test.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";
import { routes } from "./render.mjs";

// A one-second silent PCM file exercises the local player without external media.
function silentWav() {
  const wav = Buffer.alloc(16044);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(16000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  return wav;
}
const port = process.env.TEST_PORT || 5199;
const url = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, ["scripts/dev.mjs", "--dist"], {
  env: {
    ...process.env,
    PORT: port,
    SITE_PASSCODE: passcode,
    SESSION_SECRET: randomBytes(32).toString("hex"),
  },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Preview server exited");
    }),
  ]);
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
  });
  const errors = [];
  const gate = await browser.newPage();
  gate.setDefaultTimeout(8000);
  const images = fs
    .readdirSync("private-build/assets/images")
    .map((img) => "/assets/images/" + img);
  assert(images.length > 0);
  assert.deepEqual(fs.readdirSync("dist"), ["robots.txt"]);
  for (const file of [
    ...images,
    "/assets/audio/i-think-they-call-this-love.mp3",
    "/weather",
    "/app/home.js",
    "/data/stories.json",
    "/styles/site.css",
    "/404.html",
    "/motion/home.json",
  ]) {
    const denied = await gate.request.get(url + file);
    assert.equal(denied.status(), 401);
    assert.match(denied.headers()["cache-control"], /no-store/);
  }
  await gate.goto(url);
  assert.equal(await gate.locator("img, [data-card], script").count(), 0);
  await gate.fill("#code", "incorrect");
  await gate.getByRole("button", { name: "Open Lisa Moments" }).click();
  await gate.getByRole("alert").waitFor();
  await gate.fill("#code", passcode);
  await gate.getByRole("button", { name: "Open Lisa Moments" }).click();
  await gate.locator("[data-card]").first().waitFor({ state: "attached" });
  const storageState = await gate.context().storageState();
  assert(
    storageState.cookies.some((c) => c.httpOnly && c.sameSite === "Strict"),
  );
  for (const file of images) {
    const image = await gate.request.get(url + file);
    assert.equal(image.status(), 200);
    assert.match(image.headers()["content-type"], /^image\//);
    assert.match(image.headers()["cache-control"], /no-store/);
  }
  await gate.getByRole("button", { name: "Lock scrapbook" }).click();
  await gate.locator("#code").waitFor();
  assert.equal((await gate.request.get(url + images[0])).status(), 401);
  await gate.close();
  console.log(
    "Verified lock, unlock and direct access controls for " +
      images.length +
      " images",
  );
  await checkTableProps(browser, url, storageState);
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      storageState,
      viewport: { width, height: 900 },
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(10000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400 && !response.url().endsWith("/missing-page"))
        errors.push(response.url());
    });
    for (const route of routes()) {
      const response = await page.goto(url + route.path);
      assert.equal(response.status(), 200);
      await page.waitForFunction(
        () =>
          document.querySelector("[data-card]")?.hasAttribute("aria-label") ??
          true,
      );
      assert.equal(
        await page.locator("body").getAttribute("data-page-id"),
        route.id,
      );
      assert(
        await page.evaluate(
          () => !!(window.gsap && window.ScrollTrigger && window.Flip),
        ),
      );
      if (route.id === "home") {
        const cards = page.locator("[data-card]");
        assert.equal(await cards.count(), 19);
        assert.equal(
          await page.locator("nav, a[href^='/timeline']").count(),
          0,
        );
        assert.equal(
          await page.locator("[data-card]:visible").count(),
          width === 390 ? 7 : 12,
        );
        const card = page.locator("[data-card]:visible").first();
        if (width === 1440)
          await page.waitForFunction(
            () => gsap.globalTimeline.getChildren().length > 0,
          );
        await page.evaluate(() => {
          const NativeAudioContext = window.AudioContext;
          window.__flipSoundCount = 0;
          window.AudioContext = class extends NativeAudioContext {
            createBufferSource() {
              const source = super.createBufferSource();
              const start = source.start.bind(source);
              source.start = (...args) => {
                window.__flipSoundCount++;
                start(...args);
              };
              return source;
            }
          };
        });
        await card.press("Enter");
        assert.equal(await page.evaluate(() => window.__flipSoundCount), 1);
        if (width === 1440)
          await page.waitForFunction(() => {
            const inner = document.querySelector(
              '[data-flipped="true"] > [data-component="Container"]',
            );
            return (
              inner &&
              Number(gsap.getProperty(inner, "rotationY")) === -180 &&
              Number(gsap.getProperty(inner, "scaleX")) === 1.3
            );
          });
        assert.equal(await card.getAttribute("data-flipped"), "true");
        assert.equal(
          await card
            .locator('[data-component="Front"]')
            .evaluate((e) => e.inert),
          true,
        );
        assert.equal(
          await card.locator("[data-diary-link] p").textContent(),
          "Lisa Moments",
        );
        await card
          .locator('[data-component="Back"] [data-flip]')
          .dispatchEvent("click");
        assert.equal(await card.getAttribute("aria-expanded"), "false");
        await card.locator('[data-component="Img"]').dispatchEvent("click");
        assert.equal(await card.getAttribute("aria-expanded"), "true");
        const second = page.locator("[data-card]:visible").nth(1);
        await second.locator('[data-component="Img"]').dispatchEvent("click");
        assert.equal(await card.getAttribute("aria-expanded"), "false");
        assert.equal(await second.getAttribute("data-flipped"), "true");
        assert.equal(await page.locator('[data-flipped="true"]').count(), 1);
        await card.press("Enter");
        assert.equal(await second.getAttribute("aria-expanded"), "false");
        assert.equal(await card.getAttribute("data-flipped"), "true");
        await card.press("Space");
        assert.equal(await card.getAttribute("data-flipped"), "false");
        for (const [type, x] of [
          ["pointerdown", 10],
          ["pointermove", 50],
          ["pointerup", 50],
        ])
          await card.dispatchEvent(type, {
            pointerId: 1,
            clientX: x,
            button: 0,
          });
        assert.equal(await card.evaluate((e) => e.style.translate), "40px");
        const player = page
          .locator('[data-component="Music Player"] [role="button"]:visible')
          .first();
        if (await player.getAttribute("title")) {
          await player.click({ force: true });
        } else {
          const chooser = page.waitForEvent("filechooser");
          await player.dispatchEvent("click");
          await (
            await chooser
          ).setFiles({
            name: "silent.wav",
            mimeType: "audio/wav",
            buffer: silentWav(),
          });
        }
        await page.waitForSelector(
          '[data-component="Music Player"] [aria-pressed="true"]:visible',
        );
        await player.dispatchEvent("click");
        await page.waitForSelector(
          '[data-component="Music Player"] [aria-pressed="false"]:visible',
        );
        assert.equal(await player.getAttribute("aria-pressed"), "false");
        // The original drag handler ignores clicks for 50ms after a drag.
        await page.waitForTimeout(70);
        await card.press("Enter");
        assert.equal(await card.getAttribute("data-flipped"), "true");
        await card.locator("[data-diary-link]").press("Enter");
        const reader = page.getByRole("dialog");
        await reader.waitFor();
        assert.equal(
          await reader.locator("h2").textContent(),
          await card
            .locator(
              '[data-component="Front"] [data-component="Photo Name"] h2',
            )
            .evaluate((e) => e.textContent.trim()),
        );
        assert.equal(page.url(), url + "/");
        await page.keyboard.press("Escape");
        await reader.waitFor({ state: "hidden" });
        assert.equal(await card.getAttribute("data-flipped"), "true");
        assert.equal(await card.evaluate((e) => e.style.translate), "40px");
        await card.press("Enter");
        for (const item of await cards.all()) {
          await item.dispatchEvent("keydown", { key: "Enter" });
          const moments = item.locator("[data-diary-link]");
          assert.equal((await moments.textContent()).trim(), "Lisa Moments");
          assert.equal(await moments.locator("svg path").count(), 2);
          await moments.dispatchEvent("click");
          await reader.waitFor();
          assert.equal(
            await reader.locator("h2").textContent(),
            await item
              .locator(
                '[data-component="Front"] [data-component="Photo Name"] h2',
              )
              .evaluate((e) => e.textContent.trim()),
          );
          assert.ok(await reader.locator("p").count());
          assert.equal(
            await reader.locator("img").getAttribute("src"),
            await item.locator("img").getAttribute("src"),
          );
          await reader.locator("img").evaluate((img) => img.decode());
          await reader.getByRole("button", { name: "Close story" }).click();
          await reader.waitFor({ state: "hidden" });
          await item.dispatchEvent("keydown", { key: "Enter" });
        }
      }
    }
    for (const path of ["/timeline", "/timeline/heart-in-flight"]) {
      assert.equal((await page.request.get(url + path)).status(), 404);
    }
    assert.equal((await page.goto(url + "/missing-page")).status(), 404);
    assert.equal(
      await page.locator("body").getAttribute("data-page-id"),
      "404",
    );
    await page.close();
    console.log("Passed browser checks at " + width + "px");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.kill();
}
