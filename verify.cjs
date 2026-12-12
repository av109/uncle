const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on("pageerror", console.error);
    await p.goto("http://127.0.0.1:3900", { waitUntil: "networkidle" });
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
    await p.locator("main input").fill("tikka");
    await p.locator(".add").first().click();
    await p.locator(".bag").click();
    const assert = require("node:assert/strict");
    const { origin, fee } = await import("./app/distance.mjs");
    assert.deepEqual(
      [1.2, 1.20001, 1.6, 1.9, 2, 2.00001].map(fee),
      [10, 15, 15, 15, 15, 20],
    );
    p.setDefaultTimeout(5000);
    await p.evaluate(() => {
      window.open = (url) => (window.draft = decodeURIComponent(url));
    });
    await p.context().grantPermissions(["geolocation"]);
    const submit = p.locator("dialog .pill");
    const visible = async () => {
      let box = await submit.boundingBox();
      assert(box.y >= 0 && box.y + box.height <= 844);
    };
    await visible();
    await submit.click();
    assert.equal(await p.evaluate(() => document.activeElement.name), "name");
    await p.fill("[name=name]", "Test Customer");
    await submit.click();
    assert.equal(
      await p.evaluate(() => document.activeElement.name),
      "address",
    );
    await p.fill("[name=address]", "Test address, Sironj");
    await p.fill("[name=phone]", "9876543210");

    await submit.click();
    await p.locator(".leaflet-container").waitFor();
    await visible();
    assert(!(await p.evaluate(() => window.draft)));
    await p.getByText("Hide map").click();
    for (let [delta, price] of [
      [-0.01, 10],
      [-0.018, 15],
      [-0.021, 20],
      [0.03, 20],
      [0.1, 20],
    ]) {
      await p.context().setGeolocation({
        latitude: origin[0],
        longitude: origin[1] + delta,
        accuracy: 5,
      });
      await p.getByText("Use my location").click();
      await p
        .locator(".delivery [role=status]")
        .filter({
          hasText: "Delivery " + String.fromCharCode(8377) + price,
        })
        .waitFor();
      assert.equal(await submit.isDisabled(), !price);
      if (delta === 0.1) {
        await submit.click();
        assert(
          (await p.evaluate(() => window.draft)).includes("Delivery pin:"),
        );
      }
      if (price === 15) {
        await p.locator("dialog").evaluate((el) => el.scrollTo(0, 0));
        await snap("checkout", 390);
        await submit.click();
        const msg = await p.evaluate(() => window.draft);
        console.log(msg);
        assert(msg.includes("Total: " + String.fromCharCode(8377) + "254"));
      }
    }
    await p.getByText("Pin on map").click();
    await p.locator(".leaflet-container").waitFor();
    await p.locator(".leaflet-marker-icon").waitFor();
    await p.locator(".pinMap").click({ position: { x: 165, y: 130 } });
    assert(await submit.isEnabled());
    await p.getByRole("button", { name: "Self pickup" }).click();
    await submit.click();
    const pickup = await p.evaluate(() => window.draft);
    assert(
      pickup.includes("Self pickup: Free") && !pickup.includes("Delivery pin:"),
    );
    console.log(
      "Verified fees, outside-city orders and validation, map selection and pickup",
    );
  } finally {
    await b.close();
  }
})();
