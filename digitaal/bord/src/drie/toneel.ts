/**
 * De 3D-tafel: één stilstaande camera, platen (kaarten, tegels, borden) en losse stukken. Kent geen spelregels en geen
 * React; je geeft per bord een lijst met wat er ligt, en het toneel zet, schuift of verwijdert wat veranderd is.
 * Maten in mm; x naar rechts, z naar de speler toe.
 */
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { blok, bouwVloot, familiefiche, leesSchip, munt, pion, textuur, type Huisfiche, type Schipvorm } from "./stukken.js";

export type Bord = "kolonie" | "grid";
export type Gloed = "kan" | "doel" | "gekozen";
export interface Plaatje {
  /** Zelfde sleutel is hetzelfde beeld; verandert hij, dan wordt het opnieuw getekend. */
  sleutel: string;
  b: number;
  h: number;
  beelden: (string | undefined)[];
  teken(x: CanvasRenderingContext2D, b: number, h: number, beelden: (ImageBitmap | null)[]): void;
}
export interface Plaat {
  id: string;
  x: number;
  z: number;
  b: number;
  h: number;
  /** Dikte en hoogte waarop hij ligt. */
  d?: number;
  y?: number;
  beeld: Plaatje;
  rand?: "karton" | "goud" | "donker";
  gloed?: Gloed | undefined;
  dof?: boolean;
  onderwater?: boolean;
  /** Een halve slag gedraaid. */
  om?: boolean;
}
export type Soort =
  | { soort: "munt"; waarde: number | string }
  | { soort: "pion"; kleur: string }
  | { soort: "blok" }
  | { soort: "familiefiche"; huis: Huisfiche }
  | { soort: "vloot"; kleur: string; schepen: Schipvorm[] };
export type Stuk = Soort & { id: string; x: number; z: number; y?: number; maat?: number; gloed?: Gloed | undefined; dof?: boolean };

const GLOED: Record<Gloed, string> = { kan: "#f6cf7a", doel: "#6ff0b4", gekozen: "#ffffff" };
const DUUR = 420;
const TEGELHOOGTE = 30;
/** Het hele kolonieblad, waar de camera op past. */
export const VLAK = { b: 792, h: 486 };

const vormen: Record<string, T.ExtrudeGeometry> = {};
function plakvorm(b: number, h: number, d: number, k: number): T.ExtrudeGeometry {
  return (vormen[[b, h, d, k].join()] ??= (() => {
    const q = new T.Shape();
    const [x, y] = [b / 2, h / 2];
    q.moveTo(-x + k, -y); q.lineTo(x - k, -y); q.quadraticCurveTo(x, -y, x, -y + k); q.lineTo(x, y - k); q.quadraticCurveTo(x, y, x - k, y);
    q.lineTo(-x + k, y); q.quadraticCurveTo(-x, y, -x, y - k); q.lineTo(-x, -y + k); q.quadraticCurveTo(-x, -y, -x + k, -y);
    const g = new T.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 6 });
    const { position: p, uv } = g.attributes as { position: T.BufferAttribute; uv: T.BufferAttribute };
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / b + 0.5, 0.5 - p.getY(i) / h);
    g.rotateX(-Math.PI / 2);
    return g;
  })());
}

interface Ding {
  o: T.Group;
  van: T.Vector3;
  naar: T.Vector3;
  begin: number;
  boog: number;
  vorm: string;
  gloed: T.Mesh | null;
  mat?: T.MeshStandardMaterial;
  beeld?: string;
}

const beeldcache = new Map<string, Promise<ImageBitmap | null>>();
const haal = (url: string | undefined): Promise<ImageBitmap | null> => {
  if (!url) return Promise.resolve(null);
  let b = beeldcache.get(url);
  if (!b) beeldcache.set(url, (b = new Promise((klaar) => {
    const im = new Image();
    im.onload = () => createImageBitmap(im).then(klaar, () => klaar(null));
    im.onerror = () => klaar(null);
    im.src = url;
  })));
  return b;
};

export class Toneel {
  readonly #r: T.WebGLRenderer;
  readonly #s = new T.Scene();
  readonly #cam = new T.PerspectiveCamera(30, 1, 50, 6000);
  readonly #borden: Record<Bord, T.Group> = { kolonie: new T.Group(), grid: new T.Group() };
  readonly #dingen: Record<Bord, Map<string, Ding>> = { kolonie: new Map(), grid: new Map() };
  readonly #texturen = new Map<string, T.Texture>();
  readonly #gloedstof = Object.fromEntries(Object.entries(GLOED).map(([k, c]) => [k, new T.MeshBasicMaterial({ color: c, toneMapped: false })])) as Record<Gloed, T.MeshBasicMaterial>;
  readonly #stof = {
    karton: new T.MeshStandardMaterial({ color: "#cdb98f", roughness: 0.85 }),
    goud: new T.MeshStandardMaterial({ color: "#c69345", metalness: 0.85, roughness: 0.35 }),
    donker: new T.MeshStandardMaterial({ color: "#12171f", roughness: 0.6 }),
  };
  readonly #water = new T.MeshPhysicalMaterial({ color: "#2f9fd0", transparent: true, opacity: 0.45, roughness: 0.08, clearcoat: 1, depthWrite: false });
  readonly #sluier = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshBasicMaterial({ color: "#02060b", transparent: true, opacity: 0, depthWrite: false }));
  readonly #veranderd: () => void;
  #b = 1;
  #h = 1;
  #kijkhoek = 68;
  #open = 0;
  #doelOpen = 0;
  #openBegin = 0;
  #openVan = 0;
  #lus = 0;
  #gesleept: string | null = null;
  readonly #stil = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** Grid: schaal en waar het midden ligt als het open is; het komt van rechts binnen. */
  readonly gridschaal = 1.13;
  #gridx = 0;

  /** `veranderd` wordt geroepen als alles op een andere plek in beeld staat (venstermaat of kijkhoek). */
  constructor(canvas: HTMLCanvasElement, schip: ArrayBuffer, veranderd: () => void) {
    this.#veranderd = veranderd;
    leesSchip(schip);
    this.#r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.#r.shadowMap.enabled = true;
    this.#r.shadowMap.type = T.PCFShadowMap;
    this.#r.shadowMap.autoUpdate = false;
    this.#r.toneMapping = T.ACESFilmicToneMapping;
    this.#r.toneMappingExposure = 1.08;
    const s = this.#s;
    s.background = new T.Color("#04070c");
    const pm = new T.PMREMGenerator(this.#r);
    s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    s.environmentIntensity = 0.34;
    pm.dispose();
    const zon = new T.DirectionalLight("#fff0da", 2.7);
    zon.position.set(-260, 620, 330);
    zon.castShadow = true;
    zon.shadow.mapSize.setScalar(Math.min(4096, this.#r.capabilities.maxTextureSize));
    Object.assign(zon.shadow.camera, { left: -460, right: 460, top: 340, bottom: -340, near: 200, far: 1200 });
    zon.shadow.radius = 3;
    zon.shadow.bias = -0.0006;
    zon.shadow.normalBias = 0.5;
    const tegen = new T.DirectionalLight("#6fb4ff", 0.55);
    tegen.position.set(400, 260, -500);
    s.add(zon, tegen, this.#borden.kolonie, this.#borden.grid);
    s.add(...omgeving());
    this.#sluier.rotation.x = -Math.PI / 2;
    this.#sluier.position.y = 24;
    this.#sluier.renderOrder = 1;
    this.#sluier.visible = false;
    s.add(this.#sluier);
    this.#borden.grid.visible = false;
  }

  weg(): void {
    cancelAnimationFrame(this.#lus);
    this.#r.dispose();
  }

  maat(b: number, h: number): void {
    if (b < 2 || h < 2 || (b === this.#b && h === this.#h)) return;
    this.#b = b;
    this.#h = h;
    this.#r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.#r.setSize(b, h, false);
    this.#pas();
  }

  hoek(k: number): void {
    this.#kijkhoek = k;
    this.#pas();
  }

  /** Zet de camera zo dat het hele blad precies in beeld past. Daarna staat hij stil. */
  #pas(): void {
    const c = this.#cam;
    c.aspect = this.#b / this.#h;
    c.updateProjectionMatrix();
    const k = (this.#kijkhoek * Math.PI) / 180;
    let [d, z] = [1000, 0];
    const v = new T.Vector3();
    for (let n = 0; n < 30; n++) {
      c.position.set(0, d * Math.sin(k), z + d * Math.cos(k));
      c.lookAt(0, 0, z);
      c.updateMatrixWorld();
      let [x1, y0, y1] = [0, 9, -9];
      for (const x of [-1, 1]) for (const q of [-1, 1]) {
        v.set((x * VLAK.b) / 2, 0, (q * VLAK.h) / 2).project(c);
        x1 = Math.max(x1, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      d *= Math.max(x1 / 0.985, (y1 - y0) / 1.96) * 0.9 + 0.1;
      z -= ((y0 + y1) / 2) * d * 0.22;
    }
    // Het grid komt tegen de rechterkant te liggen.
    const voor = new T.Vector3(0, TEGELHOOGTE, (GRIDBORD.h / 2) * this.gridschaal).project(c);
    const rechts = this.#straal(0.975, voor.y, TEGELHOOGTE);
    this.#gridx = (rechts?.x ?? VLAK.b / 2) - (GRIDBORD.b / 2) * this.gridschaal;
    this.#veranderd();
    this.#wek(true);
  }

  #straal(nx: number, ny: number, y: number): T.Vector3 | null {
    const r = new T.Raycaster();
    r.setFromCamera(new T.Vector2(nx, ny), this.#cam);
    return r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), new T.Vector3());
  }

  /** Waar een punt van een bord op het scherm staat, in punten vanaf linksboven. */
  scherm(bord: Bord, x: number, y: number, z: number): [number, number] {
    const v = bord === "grid" ? new T.Vector3(this.#gridx + x * this.gridschaal, TEGELHOOGTE + y * this.gridschaal, z * this.gridschaal) : new T.Vector3(x, y, z);
    v.project(this.#cam);
    return [((v.x + 1) / 2) * this.#b, ((1 - v.y) / 2) * this.#h];
  }

  /** Deep Space schuift in één beweging over de kolonie, of weer weg. */
  toonGrid(open: boolean): void {
    if (this.#doelOpen === +open) return;
    this.#doelOpen = +open;
    this.#openVan = this.#open;
    this.#openBegin = performance.now();
    this.#borden.grid.visible = true;
    this.#wek(true);
  }

  #textuur(p: Plaatje): T.Texture {
    const oud = this.#texturen.get(p.sleutel);
    if (oud) return oud;
    const c = document.createElement("canvas");
    // Niet veel scherper dan het scherm: anders wordt kleine tekst bij het verkleinen wazig.
    const f = Math.min(1, 0.56 * Math.min(devicePixelRatio, 2));
    c.width = Math.round(p.b * f);
    c.height = Math.round(p.h * f);
    const x = c.getContext("2d")!;
    x.scale(c.width / p.b, c.height / p.h);
    x.fillStyle = "#0b131c";
    x.fillRect(0, 0, p.b, p.h);
    const t = textuur(c);
    this.#texturen.set(p.sleutel, t);
    void Promise.all([Promise.all(p.beelden.map(haal)), letters()]).then(([beelden]) => {
      x.save();
      p.teken(x, p.b, p.h, beelden);
      x.restore();
      t.needsUpdate = true;
      this.#wek();
    });
    return t;
  }

  zet(bord: Bord, platen: Plaat[], stukken: Stuk[]): void {
    const er = this.#dingen[bord];
    const groep = this.#borden[bord];
    const eerste = er.size === 0;
    const over = new Set(er.keys());
    const nu = performance.now();
    const plaats = (sleutel: string, vorm: string, plek: T.Vector3, maak: () => Ding["o"], boog: number, val: number): Ding => {
      let ding = er.get(sleutel);
      over.delete(sleutel);
      if (ding && ding.vorm !== vorm) {
        // Zelfde stuk, andere samenstelling: het blijft staan waar het stond.
        groep.remove(ding.o);
        const o = maak();
        o.position.copy(ding.o.position);
        groep.add(o);
        ding = { ...ding, o, vorm, gloed: null };
        delete ding.mat;
        delete ding.beeld;
        er.set(sleutel, ding);
      }
      if (!ding) {
        const o = maak();
        o.position.copy(plek);
        if (!eerste) o.position.y += val;
        groep.add(o);
        ding = { o, van: o.position.clone(), naar: plek, begin: eerste || val === 0 ? 0 : nu, boog: 0, vorm, gloed: null };
        er.set(sleutel, ding);
      } else if (!ding.naar.equals(plek) || (this.#gesleept === sleutel)) {
        Object.assign(ding, { van: ding.o.position.clone(), naar: plek, begin: nu, boog: this.#gesleept === sleutel ? 0 : boog });
      }
      return ding;
    };
    for (const p of platen) {
      const d = p.d ?? 0.9;
      const y = p.y ?? 0;
      const plek = new T.Vector3(p.x, y, p.z);
      const ding = plaats(`p:${p.id}`, [p.b, p.h, d, p.rand, p.om, p.onderwater].join(), plek, () => {
        const o = new T.Group();
        const mat = new T.MeshStandardMaterial({ roughness: 0.5, emissive: "#ffffff" });
        const m = new T.Mesh(plakvorm(p.b, p.h, d, p.b > 200 ? 7 : 2.6), [mat, this.#stof[p.rand ?? "donker"]]);
        m.castShadow = d > 0.3;
        m.receiveShadow = true;
        if (p.om) m.rotation.y = Math.PI;
        o.add(m);
        if (p.onderwater) {
          const w = new T.Mesh(plakvorm(p.b + 2, p.h + 2, d + 2.4, 3), this.#water);
          o.add(w);
        }
        return o;
      }, 0, 0);
      const mat = ((ding.o.children[0] as T.Mesh).material as T.MeshStandardMaterial[])[0]!;
      if (ding.beeld !== p.beeld.sleutel) {
        mat.map = mat.emissiveMap = this.#textuur(p.beeld);
        mat.needsUpdate = true;
        ding.beeld = p.beeld.sleutel;
      }
      mat.emissiveIntensity = p.dof ? 0.06 : 0.42;
      mat.color.set(p.dof ? "#4a5158" : "#ffffff");
      this.#gloed(ding, p.gloed, () => plakvorm(p.b + 4.6, p.h + 4.6, d * 0.5, 4.4));
    }
    for (const q of stukken) {
      const plek = new T.Vector3(q.x, q.y ?? 0, q.z);
      const { soort } = q;
      const maat = q.maat ?? 1;
      const vorm = JSON.stringify([soort, maat, "waarde" in q && q.waarde, "kleur" in q && q.kleur, "huis" in q && q.huis.id, "schepen" in q && q.schepen]);
      const ding = plaats(`s:${q.id}`, vorm, plek, () => {
        const o = new T.Group();
        const g = soort === "munt" ? munt(q.waarde) : soort === "pion" ? pion(q.kleur) : soort === "blok" ? blok("#9aa9b8") : soort === "familiefiche" ? familiefiche(q.huis) : new T.Group();
        if (soort === "vloot") bouwVloot(g, { kleur: q.kleur, schepen: q.schepen });
        g.scale.setScalar(maat);
        o.add(g);
        return o;
      }, soort === "vloot" ? 26 : 12, 34);
      const straal = (soort === "vloot" ? (q.schepen.length > 1 ? 17.5 : 9.5) : 8) * maat;
      this.#gloed(ding, q.gloed, () => (vormen[`ring${straal}`] ??= new T.RingGeometry(straal, straal + 2.4, 48).rotateX(-Math.PI / 2).translate(0, 0.35, 0) as unknown as T.ExtrudeGeometry));
    }
    for (const sleutel of over) {
      groep.remove(er.get(sleutel)!.o);
      er.delete(sleutel);
    }
    this.#gesleept = null;
    this.#wek(true);
  }

  #gloed(ding: Ding, gloed: Gloed | undefined, vorm: () => T.BufferGeometry): void {
    if (!gloed) {
      if (ding.gloed) ding.o.remove(ding.gloed);
      ding.gloed = null;
      return;
    }
    if (!ding.gloed) ding.o.add((ding.gloed = new T.Mesh(vorm(), this.#gloedstof[gloed])));
    ding.gloed.material = this.#gloedstof[gloed];
  }

  /** Een vloot oppakken en onder de muis laten zweven. `loslaten` zonder zet legt hem terug. */
  sleep(vloot: string, px: number, py: number): void {
    const ding = this.#dingen.grid.get(`s:vloot:${vloot}`);
    const p = this.#straal((px / this.#b) * 2 - 1, 1 - (py / this.#h) * 2, TEGELHOOGTE + 20);
    if (!ding || !p) return;
    this.#gesleept = `s:vloot:${vloot}`;
    ding.begin = 0;
    ding.o.position.set((p.x - this.#gridx) / this.gridschaal, 16, p.z / this.gridschaal);
    this.#wek(true);
  }
  loslaten(): void {
    const ding = this.#gesleept && this.#dingen.grid.get(this.#gesleept);
    this.#gesleept = null;
    if (!ding) return;
    Object.assign(ding, { van: ding.o.position.clone(), begin: performance.now(), boog: 0 });
    this.#wek(true);
  }

  #schaduw = true;
  #wek(schaduw = false): void {
    this.#schaduw ||= schaduw;
    if (this.#lus === 0) this.#lus = requestAnimationFrame((t) => this.#teken(t));
  }

  #teken(_t: number): void {
    this.#lus = 0;
    const nu = performance.now();
    const deel = (begin: number) => (this.#stil ? 1 : Math.min(1, Math.max(0, (nu - begin) / DUUR)));
    const zacht = (t: number) => 1 - (1 - t) ** 3;
    let bezig = false;
    for (const bord of ["kolonie", "grid"] as const) for (const [sleutel, ding] of this.#dingen[bord]) {
      if (sleutel === this.#gesleept || (ding.begin === 0 && ding.o.position.equals(ding.naar))) continue;
      const t = ding.begin === 0 ? 1 : deel(ding.begin);
      ding.o.position.lerpVectors(ding.van, ding.naar, zacht(t));
      ding.o.position.y += Math.sin(zacht(t) * Math.PI) * ding.boog;
      if (t < 1) bezig = true;
      else {
        ding.begin = 0;
        ding.o.position.copy(ding.naar);
      }
      this.#schaduw = true;
    }
    if (this.#open !== this.#doelOpen) {
      const t = deel(this.#openBegin);
      this.#open = t === 1 ? this.#doelOpen : this.#openVan + (this.#doelOpen - this.#openVan) * zacht(t);
      bezig ||= t < 1;
      this.#schaduw = true;
    }
    const g = this.#borden.grid;
    g.visible = this.#open > 0;
    g.scale.setScalar(this.gridschaal);
    g.position.set(this.#gridx + (1 - this.#open) * 620, TEGELHOOGTE, 0);
    this.#sluier.visible = this.#open > 0;
    (this.#sluier.material as T.MeshBasicMaterial).opacity = 0.62 * this.#open;
    this.#r.shadowMap.needsUpdate = this.#schaduw;
    this.#schaduw = false;
    this.#r.render(this.#s, this.#cam);
    if (bezig) this.#wek(true);
  }
}

/** Het gridbord zelf, in mm (voor de schaal). */
export const GRIDBORD = { b: 392, h: 424 };

/** De ruimte om de tafel heen: het tafelblad, sterren en Jupiter. */
function omgeving(): T.Object3D[] {
  const blad = new T.Mesh(plakvorm(VLAK.b + 44, VLAK.h + 44, 14, 24), new T.MeshStandardMaterial({ color: "#141a22", roughness: 0.55, metalness: 0.3 }));
  blad.position.y = -19.5;
  blad.receiveShadow = true;
  let z = 7;
  const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const p = Array.from({ length: 1400 }, () => {
    const [a, u] = [r() * 6.283, r() * 2 - 1];
    const q = Math.sqrt(1 - u * u);
    return [Math.cos(a) * q * 4500, u * 4500, Math.sin(a) * q * 4500];
  }).flat();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  const sterren = new T.Points(g, new T.PointsMaterial({ color: "#dfe9ff", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.6 }));
  const doek = document.createElement("canvas");
  doek.width = 768;
  doek.height = 384;
  const x = doek.getContext("2d")!;
  const im = x.createImageData(768, 384);
  const k = [[92, 62, 48], [150, 112, 82], [196, 170, 138], [138, 96, 68], [206, 186, 158], [118, 80, 58], [182, 146, 112], [104, 76, 62]];
  for (let y = 0; y < 384; y++) for (let i = 0; i < 768; i++) {
    const a = (i / 768) * 6.2832;
    const w = Math.sin(a * 5 + y * 0.11) * 0.1 + Math.sin(a * 11 - y * 0.23) * 0.06 + Math.sin(a * 23 + y * 0.51) * 0.035;
    const v = (y / 384) * 13 + w * (1 + Math.sin(y * 0.09)) + Math.sin(y * 0.21) * 0.35 + 20;
    const n = Math.floor(v);
    const f = (v - n) ** 2 * (3 - 2 * (v - n));
    for (let c = 0; c < 3; c++) im.data[(y * 768 + i) * 4 + c] = k[n % 8]![c]! + (k[(n + 1) % 8]![c]! - k[n % 8]![c]!) * f;
    im.data[(y * 768 + i) * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const jupiter = new T.Mesh(new T.SphereGeometry(470, 64, 40), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.2, color: "#8d8d93", map: textuur(doek) }));
  jupiter.position.set(640, -620, -330);
  return [blad, sterren, jupiter];
}

let gereed: Promise<unknown> | null = null;
/** Wacht op het lettertype, maar nooit lang: zonder internet tekenen we met het gewone. */
const letters = () => (gereed ??= Promise.race([Promise.all([600, 700, 800].map((g) => document.fonts.load(`${g} 20px Barlow`, "Aé1"))), new Promise((f) => setTimeout(f, 1500))]).catch(() => null));
