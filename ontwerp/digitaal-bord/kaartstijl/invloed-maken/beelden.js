// Maakt uit pagina.html alle losse kaarten (880 x 1360) en controleert of elke tekst past. Gebruik: node beelden.js <map>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const map = path.resolve(process.argv[2]), adres = "file://" + map + "/pagina.html";
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: 2 });
  p.on("pageerror", (e) => { console.error("FOUT", e.message); process.exitCode = 1; });
  await p.goto(adres);
  await p.evaluate(() => { document.body.style.setProperty("--z", 1); return document.fonts.ready; });
  const fout = await p.evaluate(() => [...document.querySelectorAll("#alle .vak")].filter((v) => {
    const n = v.querySelector(".nb"), s = n.querySelector("span");
    return v.querySelector(".tx").offsetHeight > 198 || n.scrollWidth > n.clientWidth || s.scrollWidth > s.clientWidth + 1 || v.querySelector(".mo").offsetHeight > 30;
  }).map((v) => v.dataset.e));
  if (fout.length) { console.error("Past niet:", fout.join(", ")); process.exitCode = 1; }
  fs.mkdirSync(map + "/kaarten", { recursive: true });
  const ids = await p.$$eval(".kaart[id]", (a) => a.map((x) => x.id));
  await p.evaluate(() => { document.documentElement.style.background = document.body.style.background = "transparent"; document.body.style.padding = 0; });
  for (const id of ids) {
    await p.evaluate((i) => { const k = (window.al ??= Object.fromEntries([...document.querySelectorAll(".kaart[id]")].map((x) => [x.id, x])))[i]; document.body.replaceChildren(k); }, id);
    await p.locator(".kaart").screenshot({ path: `${map}/kaarten/${id}.png`, omitBackground: true });
  }
  console.log(ids.length, "beelden");
  await b.close();
})();
