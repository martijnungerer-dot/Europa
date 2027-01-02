// Maakt de Scheepswerftegel (68 x 44 mm) met een vakje per schip (Martijn, 2-1-2027).
// Gebruik: node scheepswerf.js <map met projectbestanden> <uit.png>. Schrijft ook de plaats van vakjes en symbolen naar stdout,
// als deel van breedte en hoogte: voor digitaal/bord/src/drie/zones.ts en kaartstijl/symbolen.json.
// Kop en linkerbalk komen uit de eerder goedgekeurde tegel; prijzen en eisen horen bij data/tegelteksten.csv.
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');const[,,bestanden,uit]=process.argv;
const K=path.join(__dirname,'../../'),P=bestanden+'/',elite='2-3',D=3,b=(f,t)=>`data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const z=n=>b(K+`kaartstijl/zegels/${n}.png`,'image/png'),ic=n=>fs.readFileSync(K+`iconen/${n}.svg`,'utf8').replace('<svg ',`<svg class="ic" data-s="${n}" `);
const oud=b(P+'spooropbouw/tegels-68x44/oud-elite-2-2/IN-scheepswerf-l1.png','image/png'),art=b(P+'art-scherp/infrastructuur/infra-1-scheepswerf.jpg','image/jpeg');
const let_=[500,600,700].map(g=>`@font-face{font-family:S;font-weight:${g};src:url(${b(K+`kaarten/letters/barlow-semi-condensed-latin-${g}-normal.woff2`,'font/woff2')})}`).join('');
const munt=n=>`<span class="munt" data-s="geld">${n}</span>`,prijs=(g,m)=>`${munt(g)}<span class="m">${m}<img data-s="materiaal" src="${z('materiaal')}"></span>`;
const vak=(wd,naam,foto,eis,g)=>`<div class="vak"><div class="kop"><i style="background-image:url(${b(P+`art-scherp/fighters/fighter-${foto}-b.jpg`,'image/jpeg')})"></i><div><b>${wd}</b><span>${naam}</span></div></div><div class="rij"><em>Eis</em>${eis}</div><div class="rij p"><em>Prijs</em>${prijs(g,1)}</div></div>`;
const geen='<span class="geen">geen</span>';
const h=`<style>${let_}*{box-sizing:border-box}body{margin:0;width:920px;height:598px;font-family:S;color:#f4f4ee;background:transparent}
.t{position:relative;width:920px;height:598px;background:url(${oud})}
.pan{position:absolute;left:148px;top:178px;width:766px;height:414px;border-radius:0 0 22px 0;overflow:hidden;background:linear-gradient(#0c1a22d9,#0c1a22e6),url(${art}) 60% 85%/920px auto;padding:12px 16px 0}
.r1{display:flex;align-items:center;gap:9px;height:48px;font:500 33px S;white-space:nowrap}.r1 b{color:#e3b768;font-weight:700;margin-right:5px}.r1 .g{margin-left:auto;font-weight:700;font-size:28px}
.ic{width:37px;height:37px}.v{display:grid;grid-template-columns:repeat(3,1fr);gap:11px;margin-top:8px}
.vak,.werk{border:2px solid #c99a48;border-radius:13px;background:#122833e0;overflow:hidden}
.kop{display:flex;height:126px;align-items:center}.kop i{width:104px;height:126px;background-size:146%;background-position:50% 46%;-webkit-mask:linear-gradient(90deg,#000 78%,transparent)}
.kop b{display:block;font:700 56px/50px S}.kop span{font:600 26px/28px S;color:#e3b768}.kop div{margin-left:2px}
.rij{display:flex;align-items:center;gap:8px;height:56px;border-top:2px solid #47626c;padding:0 11px;font:600 34px S}.rij em,.werk em{font:600 26px S;color:#e3b768;width:58px}
.rij img{height:42px}.geen{font:500 29px S;color:#b9c6c8}
.munt{display:inline-flex;width:45px;height:45px;border-radius:50%;align-items:center;justify-content:center;font:700 31px S;color:#2a1c08;background:radial-gradient(circle at 35% 28%,#ffe3a0,#e5ad4b 55%,#b87a24);border:2px solid #f0c673;box-shadow:0 2px 4px #0008}
.m{display:inline-flex;align-items:center;gap:3px;font:600 34px S;margin-left:4px}.m img{height:45px!important}
.werk{display:flex;align-items:center;height:70px;margin-top:11px;padding:0 11px;white-space:nowrap}.werk b{font:700 46px S}.werk .n{font:600 27px S;color:#e3b768;margin:0 auto 0 11px}.werk em{width:auto;margin-right:9px}.werk .e{display:flex;align-items:center;gap:7px;font:600 28px S;margin-right:auto}.werk .e .ic{width:35px;height:35px}</style>
<div class="t"><div class="pan"><div class="r1"><b>Actie</b>Koop tot 3 ${ic('schip')} voor één ${ic('vloot')} in de Dokring.<span class="g">Gridactie</span></div>
<div class="v">${vak('2-1','Aanvaller','aanvaller',geen,2)}${vak('1-2','Verdediger','verdediger',geen,2)}${vak(elite,'Elite','elite',+D?`<img data-s="D" src="${z('D')}">${D}`:geen,4)}</div>
<div class="werk"><b>1-3</b><span class="n">Verdedigingswerk</span><span class="e"><em>Eis</em>${ic('upgrade')}Railgun-sloten</span>${prijs(1,1)}</div></div></div>`;
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:920,height:598},deviceScaleFactor:1});await p.setContent(h);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const meet=await p.evaluate(()=>{const r=e=>{const q=e.getBoundingClientRect();return[q.x/920,q.y/598,q.width/920,q.height/598].map(n=>+n.toFixed(3))};
return{past:![...document.querySelectorAll('.pan,.r1,.vak,.kop,.rij,.werk')].some(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1),vakken:[...document.querySelectorAll('.vak,.werk')].map(r),symbolen:[...document.querySelectorAll('[data-s]')].map(e=>[e.dataset.s,...r(e)])}});
console.log(JSON.stringify(meet));
await p.screenshot({path:uit,omitBackground:true});await br.close()})()
