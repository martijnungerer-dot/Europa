// Maakt de losse Incentivefiches (2, 3, 4, 5 geld en de ultieme) per huis uit borden.html van het voorbeeld. Gebruik: node incentives-los.js <map voorbeeld> <uitvoermap>
const { chromium } = require("playwright"), path = require("path");
const KLEUR = { "FB-01": "#c74b85", "FB-02": "#2b7cb3", "FB-03": "#d97228", "FB-04": "#7b52ab", "FB-05": "#6b7a90" }, WAT = [2, 3, 4, 5, "ultiem"];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2960, height: 1300 } });
  await p.goto("file://" + path.resolve(process.argv[2]) + "/borden.html"); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: "body,#incentives{background:transparent!important}" });
  for (const [id, k] of Object.entries(KLEUR)) {
    await p.evaluate((k) => document.querySelectorAll("#incentives .hz").forEach((e) => { e.style.setProperty("--h", k); e.style.filter = "none"; }), k);
    const f = await p.locator("#incentives .hz").all();
    for (let n = 0; n < f.length; n++) await f[n].screenshot({ path: `${process.argv[3]}/${id}-${WAT[n]}.png`, omitBackground: true });
  }
  await b.close();
})();
