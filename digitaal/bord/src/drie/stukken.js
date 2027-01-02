// De losse stukken: schepen, spiraalstandaard, fiches, munten, pionnen. Maten in mm.
import * as T from 'three';
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {TECHTEKENS} from '../techtekens.ts';

export function doek(b,h,teken){const c=document.createElement('canvas');c.width=b;c.height=h;teken(c.getContext('2d'),b,h);return textuur(c)}
export function textuur(bron){const t=new T.Texture(bron);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t}

let romp,kop; // het eigen 3D-printschip van Martijn, en alleen de bol ervan
export function leesSchip(buf){
  const [nv,nf]=new Uint32Array(buf,0,2),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,8,nv*3),3));
  g.setIndex(new T.BufferAttribute(new Uint32Array(buf,8+nv*12,nf*3),1));
  romp=toCreasedNormals(g,.7);
  const p=romp.attributes.position.array,n=romp.attributes.normal.array,a=[],b=[];
  for(let i=0;i<p.length;i+=9)if(Math.max(p[i+1],p[i+4],p[i+7])>3.1)for(let j=0;j<9;j++){a.push(p[i+j]);b.push(n[i+j])}
  kop=new T.BufferGeometry();kop.setAttribute('position',new T.Float32BufferAttribute(a,3));kop.setAttribute('normal',new T.Float32BufferAttribute(b,3));
}

// Voeg alle delen met hetzelfde materiaal samen, zodat een schip één keer getekend wordt.
function samen(groep,kleuren){
  groep.updateMatrixWorld(true);const per=new Map();
  groep.traverse(m=>{if(!m.isMesh)return;
    let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);
    for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);
    const sleutel=kleuren?'x':m.material;
    if(kleuren){const n=g.attributes.position.count;g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(m.material.deel),3))}
    per.has(sleutel)?per.get(sleutel).push(g):per.set(sleutel,[g])});
  return [...per].map(([mat,gs])=>[mat,mergeGeometries(gs)]);
}
const me=(g,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
const cil=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n);
const D={huid:{deel:1},donker:{deel:.34},staal:{deel:.72},gloed:{deel:.5}}; // helderheid van de familiekleur per onderdeel
const ring=(r,d)=>new T.TorusGeometry(r,d,6,44);
function band(R,b,mat){return new T.Mesh(new T.LatheGeometry([[R-.45,-b/2],[R+.45,-b/2],[R+.45,b/2],[R-.45,b/2],[R-.45,-b/2]].map(q=>new T.Vector2(...q)),48),mat)}
function stuwring(R,dik=1){const o=new T.Group();o.add(band(R,1.7*dik,D.huid));for(let i=0;i<16;i++){const a=i/16*6.283,d=me(cil(.42,.42,.3,8),D.gloed,Math.cos(a)*(R+.5),0,Math.sin(a)*(R+.5));d.rotation.set(0,-a,Math.PI/2);o.add(d)}return o}
function bol(R=5){const o=new T.Group(),H=Math.PI/2;
  o.add(me(new T.SphereGeometry(R,36,24,0,6.2832,.82,Math.PI-.82),D.huid,0,0,0,0,0,-H));
  o.add(me(new T.SphereGeometry(R*.98,28,10,0,6.2832,0,.84),D.donker,0,0,0,0,0,-H));
  for(const u of [-.5,.35])o.add(me(ring(Math.sqrt(1-u*u)*R+.02,.17),D.donker,-u*R,0,0,0,H));
  o.add(me(ring(R*Math.sin(.82),.3),D.staal,R*Math.cos(.82),0,0,0,H));return o}
const motor=r=>{const o=new T.Group();o.add(me(cil(r,r*.72,2.6),D.staal,0,0,0,0,0,Math.PI/2));o.add(me(cil(r*.78,r*.78,.2),D.gloed,-1.28,0,0,0,0,Math.PI/2));return o};
const TOP={};
function vorm(type){
  const o=new T.Group(),b=new T.Group(),H=Math.PI/2;let top=13.1;
  const KOP=voet=>{const q=new T.Group(),w=new T.Mesh(voet?romp:kop,D.huid);w.rotation.y=H;w.position.y=-6.2;q.add(w);return q};
  const at=(q,x)=>{q.position.x+=x;b.add(q)};
  if(type=='2-1'||type=='1-2'){const q=KOP(true);q.position.y=6.2;o.add(q);top=11.05;
    if(type=='1-2'){const c=new T.Group();c.position.y=6.2;c.add(me(new T.SphereGeometry(5.5,40,28,0,6.2832,1.02,Math.PI-1.02),D.huid,0,0,0,0,0,-H));
      for(const u of [.5,0,-.5])c.add(me(ring(Math.sqrt(1-u*u)*5.5,.24),D.donker,u*5.5,0,0,0,H));
      for(let i=0;i<4;i++)c.add(me(new T.TorusGeometry(5.5,.2,6,32,Math.PI),D.donker,0,0,0,i*Math.PI/4,0,H));o.add(c);top=12.1}
  }else{b.position.y=7.4;o.add(me(cil(3.9,4.4,1.1,32),D.huid,0,.55),me(cil(1.5,2.2,2.4),D.huid,0,2),b);
    const lijf=(l,h,w,x)=>{b.add(me(new T.BoxGeometry(l,h,w),D.donker,x,-3.4),me(new T.BoxGeometry(l-1,.5,w+.9),D.huid,x,-2.6));for(let i=0;i<l/1.6-1;i++)for(const z of [-1,1])b.add(me(new T.BoxGeometry(.5,.25,.1),D.gloed,x-l/2+1.4+i*1.6,-3.4,z*(w/2+.03)))};
    const boeg=(x,l,w,h)=>{const g=cil(.35,w*.707,l,4);g.rotateY(Math.PI/4);const q=me(g,D.huid,x+l/2,-3.4,0,0,0,-H);q.scale.set(h/w,1,1);b.add(q)};
    const stuw=(R,x,d)=>{const s=stuwring(R,d);s.rotation.z=H;at(s,x)},mot=(r,x,y,z)=>{const q=motor(r);q.position.set(x,y,z);b.add(q)};
    if(type=='2-2'){lijf(19,2.6,4.4,-.5);boeg(9,5,4.4,2.6);at(KOP(),4.9);at(bol(4.7),-5.2);stuw(5.3,-5.2);for(const z of [-2.1,2.1])mot(1.7,-11.3,-2.6,z)}
    if(type=='4-3'){lijf(29,3,4.8,-1.5);boeg(13,6,4.8,3);at(KOP(),9.3);for(const x of [-.9,-11.1]){at(bol(4.9),x);stuw(5.5,x,1.2)}
      for(const z of [-3.6,3.6])b.add(me(cil(.75,.9,15),D.staal,10.5,-3.2,z,0,0,-H),me(cil(1.05,1.05,1.6),D.staal,17.5,-3.2,z,0,0,-H),me(new T.BoxGeometry(6,2,1.8),D.huid,4,-3.2,z));
      for(const [y,z] of [[-3.4,-2.7],[-3.4,2.7],[.6,-2],[.6,2]])mot(1.75,-17,y,z);b.add(me(new T.BoxGeometry(2,5.4,5),D.donker,-15.4,-1.6))}
    if(type=='3-4'){lijf(28,3.4,5.6,-1);boeg(13,4.4,5.6,3.4);for(const x of [9.3,-.9,-11.1])at(bol(5),x);for(const x of [4.2,-6]){const q=band(5.1,2.4,D.donker);q.rotation.z=H;at(q,x)}stuw(5.6,-.9,1.3);
      for(const z of [-1,1])for(const x of [7.6,-.9,-9.4]){const q=me(new T.CylinderGeometry(6.9,6.9,7.6,24,1,true,-.6,1.2),D.huid,x,-.9);q.rotation.set(0,z>0?0:Math.PI,H,'YXZ');b.add(q)}
      for(const z of [-3,0,3])mot(1.6,-16.6,-2.6,z);b.add(me(new T.BoxGeometry(1.8,4,7.4),D.donker,-15.3,-2.2))}
    o.add(me(cil(1.3,1.6,2),D.huid,0,top-.6))}
  TOP[type]=top;return samen(o,true)[0][1]}
const vormen={},huid={};
const plastic=k=>huid[k]??=new T.MeshPhysicalMaterial({color:k,vertexColors:true,roughness:.36,clearcoat:.5,clearcoatRoughness:.3,side:T.DoubleSide});

const schaduw=m=>{m.castShadow=m.receiveShadow=true;return m};
const schijf={};
export function rond(sleutel,r,h,teken,rand='#e8dcc0',metaal=false){
  const s=schijf[sleutel]??=[new T.CylinderGeometry(r,r,h,48),[new T.MeshStandardMaterial({color:rand,roughness:metaal?.3:.7,metalness:metaal?.85:0}),new T.MeshStandardMaterial({map:doek(160,160,teken),roughness:metaal?.35:.5,metalness:metaal?.25:0}),new T.MeshStandardMaterial({color:'#333'})]];
  const m=schaduw(new T.Mesh(...s));m.rotation.y=Math.PI/2;const g=new T.Group();m.position.y=h/2;g.add(m);return g}
// Bovenkant van een cilinder: in three staat het beeld gespiegeld zonder flipY, dus tekenen we het om.
const om=f=>(x,n)=>{x.translate(0,n);x.scale(1,-1);f(x,n)};
export const fiche=naam=>rond('t'+naam,4.3,1.3,om((x,n)=>{const {lijn,getal}=TECHTEKENS[naam]??TECHTEKENS.werk,m=n*.6;x.fillStyle='#1c86ae';x.fillRect(0,0,n,n);x.strokeStyle='#fff';x.lineWidth=n*.035;x.beginPath();x.arc(n/2,n/2,n*.43,0,7);x.stroke();
  x.save();x.translate((n-m)/2,(n-m)/2);x.scale(m/24,m/24);x.lineWidth=2.1;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(lijn));x.restore();
  if(getal){x.fillStyle='#fff';x.font=`800 ${n*.36}px Barlow,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(getal,n/2,n*.38)}}));
export const munt=w=>rond('m'+w,w==10?8:w==5?7:6,1.8,om((x,n)=>{const g=x.createRadialGradient(n*.4,n*.35,5,n/2,n/2,n*.55);g.addColorStop(0,'#ffe9a8');g.addColorStop(.6,'#e0a93a');g.addColorStop(1,'#8f5f12');x.fillStyle=g;x.fillRect(0,0,n,n);x.strokeStyle='#7a4f0c';x.lineWidth=n*.035;x.beginPath();x.arc(n/2,n/2,n*.38,0,7);x.stroke();x.fillStyle='#4a2f05';x.font=`800 ${n*.46}px Barlow,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(w,n/2,n*.53)}),'#c8912c',true);
export const SYMBOOL={passer:'M12 2.7a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6M11 6L5 21M13 6l6 15M7.5 15h9',weegschaal:'M12 3v17M7 20h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5z',komeet:'M16.5 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M14 10L3 21M12 8L5 15M16 12l-7 7',duif:'M3 14c4 0 7-2 9-6 1 3 4 5 9 5-3 4-7 6-12 6l-3 3v-4c-2-1-3-2-3-4z',zuil:'M4 5h16M5 21h14M7 5v16M12 5v16M17 5v16M3 3h18'};
export function symbool(x,naam,cx,cy,maat,kleur='#fff'){x.save();x.translate(cx-maat/2,cy-maat/2);x.scale(maat/24,maat/24);x.strokeStyle=kleur;x.lineWidth=2;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(SYMBOOL[naam]));x.restore()}
export const familiefiche=f=>rond('f'+f.id,4,1.6,om((x,n)=>{x.fillStyle=f.kleur;x.fillRect(0,0,n,n);x.strokeStyle='#ffffffcc';x.lineWidth=n*.03;x.beginPath();x.arc(n/2,n/2,n*.42,0,7);x.stroke();symbool(x,f.symbool,n/2,n/2,n*.5)}),f.kleur);

const pionvorm=new T.LatheGeometry([[0,0],[4.6,0],[4.6,1.6],[3.6,2.6],[2.3,6],[1.7,9.5],[2.6,10.2],[2.6,10.8],[1.9,11.2]].map(q=>new T.Vector2(...q)).concat(Array.from({length:12},(_,i)=>{const a=-.95+i/11*(Math.PI/2+.95);return new T.Vector2(Math.cos(a)*3.1,13.4+Math.sin(a)*3.1)})),32);
const pionhuid={};
export function pion(k){const g=new T.Group();g.add(schaduw(new T.Mesh(pionvorm,pionhuid[k]??=new T.MeshPhysicalMaterial({color:k,roughness:.36,clearcoat:.5}))));return g}
const blokvorm=new T.BoxGeometry(8,8,8),blokhuid={};
export function blok(k,m=.6){const g=new T.Group(),b=schaduw(new T.Mesh(blokvorm,blokhuid[k]??=new T.MeshStandardMaterial({color:k,metalness:m,roughness:.35})));b.position.y=4;g.add(b);return g}

// Spiraalstandaard: drie treden op een oplopende baan
const RAD=9.6,STAP=5.5,A0=Math.PI*.62,DA=-Math.PI*2/3;let stand;
function standaard(){
  if(!stand){const o=new T.Group(),mat=new T.MeshPhysicalMaterial({color:'#2b313c',roughness:.4,metalness:.35,clearcoat:.4,side:T.DoubleSide}),goud=new T.MeshStandardMaterial({color:'#d9b25a',metalness:.9,roughness:.3});
    o.add(me(cil(9.5,10.5,1.4,48),mat,0,.7));
    const n=70,P=[],I=[];for(let i=0;i<=n;i++){const u=i/n,a=A0+2*DA*u,y=1.6+2*STAP*u;for(const [r,h] of [[RAD-3.2,y],[RAD+3.2,y],[RAD+3.2,y-1.6],[RAD-3.2,y-1.6]])P.push(Math.cos(a)*r,h,Math.sin(a)*r)}
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;I.push(a,b,a+4,b,b+4,a+4)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const q=g.toNonIndexed();q.computeVertexNormals();o.add(new T.Mesh(q,mat));
    for(let i=0;i<3;i++){const a=A0+DA*i,y=1.6+STAP*i,x=Math.cos(a)*RAD,z=Math.sin(a)*RAD;o.add(me(cil(5.9,5.9,1.6,40),mat,x,y-.4,z),me(ring(5.3,.45),goud,x,y+.45,z,Math.PI/2));if(i)o.add(me(cil(2,2.6,y),mat,x,y/2,z))}
    stand=samen(o)}
  const o=new T.Group();for(const [m,g] of stand)o.add(schaduw(new T.Mesh(g,m)));return o}
const onzichtbaar=new T.MeshBasicMaterial();
function schip(kleur,s,nr,draai){const o=new T.Group();vormen[s.t]??=vorm(s.t);o.add(schaduw(new T.Mesh(vormen[s.t],plastic(kleur))));
  if(s.tech){const f=fiche(s.tech);f.position.y=TOP[s.t]+.05;f.rotation.y=-draai;o.add(f)}
  const l={'2-2':13,'4-3':19,'3-4':19}[s.t]??6.5,h=new T.Mesh(new T.BoxGeometry(l*2,14,12),onzichtbaar);h.position.y=7;h.visible=false;h.userData.schip=nr;o.add(h);o.rotation.y=draai;return o}
/** Bouw een vloot op in groep g: één schip staat los, twee of drie staan op de standaard. */
export function bouwVloot(g,v){g.clear();
  if(v.schepen.length==1){g.add(schip(v.kleur,v.schepen[0],0,v.hoek??.75));v.r=9;return}
  g.add(standaard());v.r=17;
  const h=new T.Mesh(cil(16,16,5),onzichtbaar);h.position.y=2.5;h.visible=false;g.add(h);
  v.schepen.forEach((s,i)=>{const a=A0+DA*i,q=schip(v.kleur,s,i,-a+Math.PI/2);q.position.set(Math.cos(a)*RAD,2+STAP*i,Math.sin(a)*RAD);g.add(q)})}
