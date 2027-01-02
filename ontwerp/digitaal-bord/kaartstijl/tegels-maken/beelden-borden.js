// Maakt uit borden.html de losse beelden op dubbele scherpte en zones-borden.json (vakken als deel van breedte en hoogte). Gebruik: node beelden-borden.js <map>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const map = path.resolve(process.argv[2]), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2680, height: 1300 }, deviceScaleFactor: 1.5 });
  await p.goto("file://" + map + "/borden.html");
  await p.evaluate(() => document.fonts.ready);
  const { zones, fout } = await p.evaluate(() => {
    const zones = {}, fout = [], r = (v) => Math.round(v * 1e4) / 1e4;
    for (const t of document.querySelectorAll(".bord")) {
      const k = t.getBoundingClientRect();
      zones[t.id] = {};
      for (const e of t.querySelectorAll("[data-z]")) { const q = e.getBoundingClientRect(); zones[t.id][e.dataset.z] = { x: r((q.x - k.x) / k.width), y: r((q.y - k.y) / k.height), b: r(q.width / k.width), h: r(q.height / k.height) }; }
      for (const e of t.querySelectorAll(".een,.hex u,.voet,.voet b,.voet p,.doe,.links,section>div,.tk,.fb .inc")) if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) fout.push(t.id + ":" + e.className + ":" + e.textContent.trim().slice(0, 30));
    }
    document.body.style.background = "transparent";
    return { zones, fout };
  });
  for (const t of await p.locator(".bord").all()) await t.screenshot({ path: `${map}/${await t.getAttribute("id")}.png`, omitBackground: true });
  fs.writeFileSync(map + "/zones-borden.json", JSON.stringify(zones, null, 1));
  console.log(fout.length ? "PAST NIET: " + fout.join(" | ") : "alles past");
  await b.close();
})();
