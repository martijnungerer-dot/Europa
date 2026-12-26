"""Pagina om door de player aid te lopen. Gebruik: python3 maak_player_aid.py (schrijft player-aid.html ernaast).
Waarden uit regels/ §2, §5, §6, §9 t/m §14 (stand 26-12-2026)."""
import base64, json
from pathlib import Path
hier = Path(__file__).resolve().parent
db = hier.parent
ic = lambda n: f'<i>{(db / f"iconen/{n}.svg").read_text("utf-8").strip()}</i>'
font = lambda fam, f, w: f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode((db / f'kaarten/letters/{f}-latin-{w}-normal.woff2').read_bytes()).decode()}) format('woff2')}}"
letters = "".join([font("Barlow", "barlow", 400), font("Barlow", "barlow", 600), font("Barlow Semi Condensed", "barlow-semi-condensed", 600)])
hx = lambda l, n: f'<u class="{l}">{l}{n}</u>'
li = lambda r: "".join(f'<li>{ic(x[0])}<span>{x[1]}</span></li>' for x in r)
hoofd = [("kaart", "Kaart kopen of afkopen"), ("infrastructuur", "Infrastructuur activeren"), ("upgrade", "Techniek kopen"), ("geld", "Bieden op een factie"), ("raad", "Factie-actie gebruiken"), ("barometer", "Bijdragen aan de missie"), ("ruil", "Ruilen met de pot"), ("populatie", "Publieke Werken")]
grid = [("vloot", "Vloot bewegen of lanceren"), ("schip", "Schepen kopen of ophalen"), ("ruil", "Schepen wisselen")]
fasen = [("oogsten", ["Onthullen", "Facties", "Kaarten", "Deep Space", "Inkomen"]), ("betalen", ["Onderhoud"]), ("bouwen", ["Bouwen, hoogstens 2 tegels"]), ("opruimen", ["Missiepunten", "Reset"])]
n = 0; status = ""
for naam, stappen in fasen:
    status += f"<div class=fase><h4>{naam}</h4><div>"
    for s in stappen:
        n += 1; status += f"<p><b>{n}</b><span>{s}</span></p>"
    status += "</div></div>"
trap = lambda r: "".join(f"<p><b>{a}</b>{b}</p>" for a, b in r)
ink = [1, 2, 4, 6, 9, 12, 14, 16, 18]; vp = {4: 1, 6: 2, 8: 3, 9: 4}
rij = lambda kop, w: f"<tr><th scope=row>{kop}</th>{''.join(f'<td>{x}</td>' for x in w)}</tr>"
blok = lambda nr, cls, inhoud: f'<section class="b {cls}" data-s="{nr}">{inhoud}</section>'
voor = (blok(1, "hf", f"<h3>◆ 1 hoofdactie</h3><ul>{li(hoofd)}</ul>")
  + blok(2, "gr", f"<h3>▲ 1 gridactie, mag ook eerst of niet</h3><ul class=een>{li(grid)}</ul>")
  + blok(3, "", "<h3>Mag erbij, zonder actie</h3><p>Technische subactie (T2, T5, T8), Incentive plaatsen, ondergelopen tegel herstellen, passende invloedskaart.</p>")
  + blok(4, "", """<h3>Einde van elke ronde (5 per generatie)</h3>
<ol><li>Tijdlijn: geld naar de pot en het effect</li><li>Laatste personage valt</li><li>De lijn schuift door</li></ol>""")
  + blok(5, "kk", f'<span>meteen</span><span class=ge>{ic("generatie")}deze generatie</span><span class=bl>{ic("blijvend")}blijvend</span><span class=an>{ic("anderen")}ook anderen</span>'))
achter = (blok(6, "", status)
  + '<div class="twee">' + blok(7, "l", f"<h3>{ic('reach')}Reach</h3>" + trap([(1, "start"), (2, hx("T", 3) + hx("D", 2)), (3, hx("T", 6) + hx("D", 4))]) + f'<p class="bw">Bouwen: <span>{hx("T", 1)} L1,</span> <span>{hx("T", 3)} L2,</span> <span>{hx("T", 6)} L3,</span> <span>{hx("T", 9)} L4</span></p>')
  + blok(8, "l", f"<h3>{ic('vloot')}Vloten</h3>" + trap([(1, "start"), (2, hx("I", 3) + hx("D", 2)), (3, hx("I", 6) + hx("D", 4)), (4, hx("I", 8) + hx("D", 7)), (5, hx("I", 10) + hx("D", 10))])) + "</div>"
  + blok(9, "", f'<table>{rij("Geldspoor", range(1, 10))}{rij("Inkomen", ink)}{rij("Punten aan het einde", [vp.get(i, "") for i in range(1, 10)])}</table><p class="kl">De punten gelden op elk spoor. Bij Deep Space en Invloed krijg je de 4 punten pas op 10.</p>'))
stappen = [
 ["Zo loop je erdoorheen", "Klik op een onderdeel van de kaart, of gebruik Volgende. Hier lees je dan wat het betekent."],
 ["Hoofdactie", "In elke beurt kies je er precies één. Kaarten koop je alleen van plek 4 tot en met 9 van de lijn. Bieden doe je met een munt van 1, 3 of 5; op welke factie blijft geheim tot de statusfase."],
 ["Gridactie", "Eén per beurt, voor of na je hoofdactie. Je mag hem overslaan. Schepen koop je op de Scheepswerf, hoogstens 3 per keer voor één vloot."],
 ["Zonder actie", "Dit kost geen hoofdactie en geen gridactie. De technische subactie mag één keer per generatie, vanaf T8 twee keer. Een tegel herstellen kost zijn level plus 2 geld, aan de pot."],
 ["Einde van de ronde", "Dit gebeurt nadat iedereen één beurt heeft gehad. Het personage op plek 9 valt en doet zijn verval. Daarna komt er op plek 1 een nieuwe kaart bij."],
 ["Kleuren op de kaarten", "De tint van het effectvak zegt hoe lang iets werkt: hoe donkerder, hoe langer. Een dikke rand betekent dat het ook andere families raakt."],
 ["Statusfase", "De negen stappen aan het einde van elke generatie, altijd in deze volgorde. Eerst komt al het geld binnen, dan pas betaalt de pot het onderhoud."],
 ["Reach en bouwen", "Reach is de verste laag van Deep Space waar je mag komen. Je hebt beide sporen nodig: T3 én D2 voor laag 2. Onderaan staat welk level je met Technologie mag bouwen."],
 ["Vloten", "Zoveel vloten mag je hebben. Ook hier heb je beide sporen nodig: Invloed én Deep Space. In een vloot passen hoogstens 3 schepen."],
 ["Geld en punten", "Boven je inkomen per generatie, onder de punten aan het einde van het spel. Per spoor telt alleen het hoogste getal dat je hebt gehaald."],
]
css = """:root{color-scheme:light}*{box-sizing:border-box;min-width:0}body{margin:0;background:#e9eef2;color:#14202c;font:400 17px/1.3 Barlow,sans-serif;padding-bottom:var(--balk,190px)}
h1,h2,h3,h4,b,u,td,button{font-family:"Barlow Semi Condensed",sans-serif;font-weight:600}i,svg{display:block}i{width:25px;height:25px;flex:none}i svg{width:100%;height:100%}
main{max-width:1200px;margin:auto;padding:32px 16px}h1{margin:0;font-size:36px;line-height:1.05}.in{margin:8px 0 18px;font-size:18px;color:#4d6072;max-width:62ch}
.o{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:32px}.kant{margin:0 0 8px;font-size:18px;color:#4d6072}.k{background:#fff;border:2px solid #b39a5c;border-radius:18px;padding:20px 22px;display:flex;flex-direction:column;gap:13px}.o>div{display:flex;flex-direction:column}.k{flex:1}
h2{margin:0;font-size:27px}h3{margin:0 0 9px;font-size:21px;line-height:1.2}h3 i{display:inline-block;vertical-align:-5px;margin-right:7px}p{margin:0}
.b{border-radius:10px;padding:12px 16px;border:1px solid #c7d3dd;background:#f6f8fa;cursor:pointer;scroll-margin:20px 0 calc(var(--balk,190px) + 16px)}.b:hover{box-shadow:0 0 0 3px #1d6a8c40}.b.aan{box-shadow:0 0 0 4px #1d6a8c}
.hf{border:2px solid #a8740f;background:#fdf8ec}.gr{border:2px solid #11806f;background:#effaf8}.hf h3{color:#7f5609}.gr h3{color:#0d6759}
ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}ul.een{grid-template-columns:1fr}ul li{display:flex;gap:9px;align-items:center}ol{margin:0;padding-left:22px}ol li{margin:3px 0}
.k .kk{margin-top:auto;padding:0;border:0;background:none;display:flex;flex-wrap:wrap;gap:8px;border-radius:8px}.kk span{flex:auto;height:44px;padding:0 10px;border-radius:8px;border:1px solid #b39a5c;background:#fff;display:flex;align-items:center;justify-content:center;gap:5px;font-size:16px;white-space:nowrap}.kk i{width:20px;height:20px}.kk .ge{background:#eceff2;border-color:#76838f}.kk .bl{background:#cdd4db;border-color:#2b3743}.kk .an{border:3px solid #14202c}
.fase{display:grid;grid-template-columns:110px 1fr;padding:5px 0}.fase+.fase{border-top:1px solid #c7d3dd}.fase h4{margin:0;padding-top:5px;font-size:17px;color:#4d6072}.fase p,.l p:not(.bw){display:flex;align-items:center;gap:6px;min-height:32px}.fase b,.l p b{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#44515e;color:#fff;font-size:16px;flex:none;margin-right:4px}
.twee{display:grid;grid-template-columns:1fr 1fr;gap:12px}u{text-decoration:none;padding:1px 8px;border-radius:5px}.T{background:#d6ebf4}.D{background:#dde1f4}.I{background:#f0dbe5}.bw{line-height:1.75;margin-top:6px}.bw span{white-space:nowrap}
table{border-collapse:collapse;width:100%;font-size:18px;table-layout:fixed}th{width:33%;text-align:left;font:400 17px/1.2 Barlow,sans-serif;color:#4d6072;padding:3px 6px 3px 0}td{text-align:center;padding:3px 0}.kl{font-size:15px;color:#4d6072;margin-top:6px}
.balk{position:fixed;inset:auto 0 0;background:#14202c;color:#fff}.balk>div{max-width:1200px;margin:auto;padding:14px 16px 16px;display:grid;grid-template-columns:1fr auto;gap:6px 24px;align-items:center}.balk h2{font-size:22px}.balk p{max-width:75ch;min-height:2.6em}.nav{display:flex;gap:8px;grid-row:1/3;grid-column:2}.nav button{min-height:44px;padding:0 18px;font-size:17px;border-radius:9px;border:1px solid #8fa3b3;background:none;color:#fff;cursor:pointer}.nav #vo{background:#fff;color:#14202c;border-color:#fff}.nav button:disabled{opacity:.4;cursor:default}
button:focus-visible{outline:3px solid #e0a526;outline-offset:2px}
@media(max-width:860px){.o{grid-template-columns:minmax(0,1fr)}.nav{grid-row:auto;grid-column:auto}.nav button{flex:1}.balk>div{grid-template-columns:minmax(0,1fr)}.balk p{min-height:5.2em;font-size:16px}}
@media(max-width:480px){h1{font-size:30px}.k{padding:16px 12px}.b{padding:12px}.hf ul{grid-template-columns:1fr}.fase{grid-template-columns:82px 1fr}th{font-size:14px;width:76px}table{font-size:16px}.l p{gap:4px}u{padding:1px 5px}}"""
js = """{const S=__S__,q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];let nu=0;
const balk=q('.balk'),meet=()=>document.documentElement.style.setProperty('--balk',balk.offsetHeight+'px');
const toon=(i,rol)=>{nu=i;const[t,x]=S[i];q('#t').textContent=(i?i+' van '+(S.length-1)+': ':'')+t;q('#x').textContent=x;q('#te').disabled=!i;q('#vo').textContent=i===0?'Begin':i===S.length-1?'Opnieuw':'Volgende';all('.b').forEach(b=>b.classList.toggle('aan',+b.dataset.s===i));meet();if(rol&&i)q('.b[data-s="'+i+'"]').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
all('.b').forEach(b=>b.addEventListener('click',()=>toon(+b.dataset.s,true)));
q('#vo').addEventListener('click',()=>toon(nu===S.length-1?1:nu+1,true));q('#te').addEventListener('click',()=>toon(nu-1,true));
addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&nu<S.length-1)toon(nu+1,true);if(e.key==='ArrowLeft'&&nu)toon(nu-1,true)});
addEventListener('resize',meet);toon(0)}""".replace("__S__", json.dumps(stappen, ensure_ascii=False))
html = f"""<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Europa, player aid</title>
<meta name="claude:search" content="Player aid (spelhulpkaart) van het bordspel Europa, voorkant en achterkant naast elkaar. Je loopt stap voor stap door de onderdelen, met uitleg onderaan. Lichte kaarten met symbolen.">
<style>{letters}{css}</style></head><body><main>
<h1>Player aid</h1><p class="in">Eén kaart per speler, voor iedereen gelijk.</p>
<div class="o"><div><p class="kant">Voorkant</p><div class="k"><h2>Je beurt</h2>{voor}</div></div><div><p class="kant">Achterkant</p><div class="k"><h2>Statusfase en sporen</h2>{achter}</div></div></div>
</main><div class="balk" aria-live="polite"><div><h2 id="t"></h2><p id="x"></p><div class="nav"><button id="te">Vorige</button><button id="vo">Volgende</button></div></div></div><script>{js}</script></body></html>"""
(hier / "player-aid.html").write_text(html, "utf-8")
