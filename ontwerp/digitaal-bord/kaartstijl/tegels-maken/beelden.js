// Maakt uit pagina.html de losse tegels (1760 x 1260) en zones.json: per tegel elk vak als deel van breedte en hoogte. Gebruik: node beelden.js <map>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const map = path.resolve(process.argv[2]), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1900, height: 2000 }, deviceScaleFactor: 2 });
  await p.goto("file://" + map + "/pagina.html");
  await p.evaluate(() => document.fonts.ready);
  const uit = await p.evaluate(() => {
    const zones = {}, letters = {}, fout = [];
    for (const t of document.querySelectorAll(".ft")) {
      const k = t.getBoundingClientRect(), maten = [];
      for (const r of t.querySelectorAll(".kr")) {
        const past = () => { const a = r.getBoundingClientRect(); return [...r.querySelectorAll(".vak,p,b,em")].every((v) => { const q = v.getBoundingClientRect(); return q.right <= a.right - 12 && q.top >= a.top + 5 && q.bottom <= a.bottom - 5 && v.scrollWidth <= v.clientWidth + 1; }); };
        let f = 2.6;
        while (f > 1.95 && !past()) { f -= 0.05; r.style.setProperty("--f", f.toFixed(2)); }
        if (!past()) fout.push(t.id + ":" + r.dataset.z);
        maten.push(f.toFixed(2));
      }
      const r = (v) => Math.round(v * 1e4) / 1e4;
      zones[t.id] = {}; letters[t.id] = maten;
      for (const e of t.querySelectorAll("[data-z]")) { const q = e.getBoundingClientRect(); zones[t.id][e.dataset.z] = { x: r((q.x - k.x) / k.width), y: r((q.y - k.y) / k.height), b: r(q.width / k.width), h: r(q.height / k.height) }; }
    }
    return { zones, letters, fout };
  });
  await p.evaluate(() => { document.body.style.background = "transparent"; });
  for (const t of await p.locator(".ft").all()) await t.screenshot({ path: `${map}/${await t.getAttribute("id")}.png`, omitBackground: true });
  fs.writeFileSync(map + "/zones.json", JSON.stringify(uit.zones, null, 1));
  console.log(JSON.stringify(uit.letters), uit.fout.length ? "PAST NIET: " + uit.fout : "alles past");
  if (uit.fout.length) process.exitCode = 1;
  await p.evaluate(() => { document.body.style.background = ""; });
  await p.screenshot({ path: map + "/overzicht.png", fullPage: true });
  await b.close();
})();
