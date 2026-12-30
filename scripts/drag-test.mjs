import assert from "node:assert/strict";

// Use browser input, not DOM dispatchEvent, to detect native image dragging
// and scrolling that can cancel a pointer when it leaves a prop.
export async function checkTableProps(browser, url, storageState) {
  const page = await browser.newPage({
    storageState,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  const session = await page.context().newCDPSession(page);
  const touch = (type, x, y) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  const afterPaint = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 471, 768, 900, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 820 });
    await page.waitForFunction((w) => innerWidth === w, width);
    await afterPaint();
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    const scroll = await page.evaluate(() => scrollY);
    for (const name of ["Fridge magnet", "Lisa’s Homemade Sourdough Pizza"]) {
      const prop = page.locator('[data-component="' + name + '"]');
      assert.equal(
        await prop.evaluate((e) => getComputedStyle(e).position),
        "absolute",
      );
      assert.equal(
        await prop.evaluate((e) => e.offsetParent.tagName),
        "FOOTER",
      );
      const start = await prop.boundingBox();
      const x = start.x + start.width / 2,
        y = start.y + start.height / 2;
      const dx = name === "Lisa’s Homemade Sourdough Pizza" ? -75 : 75,
        dy = width > 809 ? 120 : -135;
      await touch("touchStart", x, y);
      await touch("touchMove", x + dx / 2, y + dy / 2);
      await afterPaint();
      const midway = await prop.boundingBox();
      assert(
        Math.abs(midway.x - start.x - dx / 2) < 1 &&
          Math.abs(midway.y - start.y - dy / 2) < 1,
        name + " tracking at " + width,
      );
      await touch("touchMove", x + dx, y + dy);
      await touch("touchEnd");
      await afterPaint();
      const end = await prop.boundingBox();
      assert(
        Math.abs(end.x - start.x - dx) < 1 &&
          Math.abs(end.y - start.y - dy) < 1,
        name + " touch at " + width,
      );
      assert.equal(await page.evaluate(() => scrollY), scroll);
      await page.mouse.move(x + dx, y + dy);
      await page.mouse.down();
      await page.mouse.move(x, y, { steps: 4 });
      await page.mouse.up();
      await afterPaint();
      const back = await prop.boundingBox();
      assert(
        Math.abs(back.x - start.x) < 1 && Math.abs(back.y - start.y) < 1,
        name + " mouse at " + width,
      );
      assert.equal(await prop.getAttribute("data-local-dragging"), null);
    }
  }
  await page.close();
  console.log("Passed mouse and touch drags at 320–1920px");
}
