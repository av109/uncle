const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on("pageerror", console.error);
    await p.goto("http://127.0.0.1:3500", { waitUntil: "networkidle" });
    async function snap(n, w) {
      await p.waitForTimeout(700);
      await require("sharp")(await p.screenshot())
        .resize(w)
        .toFile(n + ".png");
    }
    console.log(await p.locator("canvas").count());
    await snap("desktop", 850);
    await p.evaluate(() => scrollTo(0, 1800));
    await snap("reveal", 1440);
    await p.evaluate(() => scrollTo(0, 0));
    await p.setViewportSize({ width: 390, height: 844 });
    await snap("mobile", 320);
    await p.evaluate(() => scrollTo(0, 844));
    await snap("split", 280);
    await p.evaluate(() => scrollTo(0, 1688));
    await snap("story", 390);
    await p.evaluate(() => scrollTo(0, 0));
    await p.getByText("Add to bag").click({ timeout: 4000 });
    await p.locator("dialog .more").click();
    await p.locator("input").fill("tikka");
    await p.locator(".add").first().click();
    await p.locator(".bag").click();
    console.log(
      decodeURIComponent(await p.locator("dialog .pill").getAttribute("href")),
    );
  } finally {
    await b.close();
  }
})();
