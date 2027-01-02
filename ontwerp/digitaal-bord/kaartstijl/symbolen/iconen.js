// Zet elk icoon wit op zwart als png van 96 x 96 klaar, als sjabloon voor zoek.py. Gebruik: node iconen.js <map>
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const bron = path.join(__dirname, "../../iconen/"), uit = process.argv[2];
(async () => {
  fs.mkdirSync(uit, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 96, height: 96 } });
  for (const f of fs.readdirSync(bron)) {
    await p.setContent(`<body style="margin:0;color:#fff;background:#000">${fs.readFileSync(bron + f, "utf8").replace("<svg ", '<svg width="96" height="96" style="display:block" ')}`);
    await p.screenshot({ path: path.join(uit, f.replace(".svg", ".png")) });
  }
  await b.close();
})();
