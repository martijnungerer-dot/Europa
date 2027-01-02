/** Hoe elke kaart, tegel en elk bord getekend wordt. Alleen beeld: wat er ligt, staat in Tafel3D.tsx. */
import { symbool } from "./stukken.js";
import type { Plaatje } from "./toneel.ts";

type X = CanvasRenderingContext2D;
const SCHAAL = 5; // beeldpunten per mm

export const letter = (x: X, t: string | number, px: number, py: number, maat: number, kleur = "#f3ecdd", gewicht = 700, uit: CanvasTextAlign = "left") => {
  x.font = `${gewicht} ${maat}px Barlow, sans-serif`;
  x.fillStyle = kleur;
  x.textAlign = uit;
  x.textBaseline = "middle";
  x.fillText(String(t), px, py);
};
const vak = (x: X, a: number, b: number, c: number, d: number, k: number) => {
  x.beginPath();
  x.roundRect(a, b, c, d, k);
};
/** Het beeld vult het vlak, zonder uitrekken. */
function dek(x: X, im: ImageBitmap | null | undefined, a: number, b: number, c: number, d: number, hoogte = 0.5) {
  if (!im) return;
  const f = Math.max(c / im.width, d / im.height);
  const [w, h] = [c / f, d / f];
  x.drawImage(im, (im.width - w) / 2, (im.height - h) * hoogte, w, h, a, b, c, d);
}
function sluier(x: X, a: number, van: number, b: number, tot: number, boven: string, onder: string) {
  const g = x.createLinearGradient(0, van, 0, tot);
  g.addColorStop(0, boven);
  g.addColorStop(1, onder);
  x.fillStyle = g;
  x.fillRect(a, Math.min(van, tot), b, Math.abs(tot - van));
}
/** Tekst over hooguit `max` regels; geeft de onderkant terug. */
function regels(x: X, t: string, px: number, py: number, breed: number, maat: number, kleur: string, gewicht: number, max: number): number {
  x.font = `${gewicht} ${maat}px Barlow, sans-serif`;
  const uit: string[] = [];
  let nu = "";
  for (const w of t.split(" ")) {
    if (nu && x.measureText(`${nu} ${w}`).width > breed) {
      uit.push(nu);
      nu = w;
    } else nu = nu ? `${nu} ${w}` : w;
  }
  uit.push(nu);
  if (uit.length > max) uit[max - 1] = `${uit[max - 1]!.replace(/[ .,;:]+$/, "")} …`;
  uit.slice(0, max).forEach((r, i) => letter(x, r, px, py + maat * (0.6 + i * 1.16), maat, kleur, gewicht));
  return py + Math.min(max, uit.length) * maat * 1.16;
}
const rand = (x: X, b: number, h: number, kleur: string, dik: number) => {
  vak(x, dik / 2, dik / 2, b - dik, h - dik, 13);
  x.strokeStyle = kleur;
  x.lineWidth = dik;
  x.stroke();
};
const maak = (sleutel: string, b: number, h: number, beelden: (string | undefined)[], teken: Plaatje["teken"]): Plaatje => ({ sleutel, b: Math.round(b * SCHAAL), h: Math.round(h * SCHAAL), beelden, teken });
/** Een kaart die al af is: het hele beeld. */
export const heel = (id: string, url: string, b: number, h: number, donker = false) => maak(`heel:${id}:${b}:${donker}`, b, h, [url], (x, w, v, [im]) => {
  dek(x, im, 0, 0, w, v);
  if (!donker) return;
  x.fillStyle = "#03070c8a";
  x.fillRect(0, 0, w, v);
});

export const naamkaart = (id: string, naam: string, url: string | undefined, b: number, h: number) =>
  maak(`naam:${id}:${naam}`, b, h, [url], (x, w, v, [im]) => {
    dek(x, im, 0, 0, w, v);
    sluier(x, 0, v * 0.45, w, v, "#03070c00", "#03070cf0");
    regels(x, naam, 18, v - 70, w - 36, 28, "#fff", 700, 2);
    rand(x, w, v, "#d3a354", 7);
  });

/** Waar de munten van familie `i` liggen, in dezelfde eenheid als de breedte en de hoogte. */
export const biedplek = (i: number, n: number, b: number, h: number): [number, number] => {
  const rijen = Math.ceil(n / 2);
  return [n % 2 && i === n - 1 ? b / 2 : b * (i % 2 ? 0.74 : 0.26), h * ((Math.floor(i / 2) + 0.5) / rijen)];
};
/** Het vak naast een factietegel: een rondje per familie, in haar kleur en met haar symbool. */
export const bodvak = (huizen: { kleur: string; symbool: string }[], b: number, h: number) =>
  maak(`bod:${huizen.map((q) => q.kleur).join()}`, b, h, [], (x, w, v) => {
    x.fillStyle = "#07101acc";
    x.fillRect(0, 0, w, v);
    huizen.forEach(({ kleur, symbool: teken }, i) => {
      const [px, py] = biedplek(i, huizen.length, w, v);
      x.beginPath();
      x.arc(px, py, 46, 0, 7);
      x.fillStyle = `${kleur}30`;
      x.fill();
      x.strokeStyle = kleur;
      x.lineWidth = 5;
      x.stroke();
      x.globalAlpha = 0.55;
      symbool(x, teken, px, py, 42, kleur);
      x.globalAlpha = 1;
    });
  });

export const leegvak = (tekst: string, b: number, h: number, kleur = "#7fc4a877") =>
  maak(`leeg:${tekst}:${b}x${h}:${kleur}`, b, h, [], (x, w, v) => {
    x.fillStyle = "#07120fcc";
    x.fillRect(0, 0, w, v);
    x.setLineDash([12, 10]);
    rand(x, w, v, kleur, 4);
    x.setLineDash([]);
    regels(x, tekst, 16, v / 2 - 34, w - 32, 27, "#a9bdb4", 600, 3);
  });
/** `tekort`: wat de pot volgens de verwachting tekortkomt; `erg` als er dan ook een huis onderloopt (§13). */
export const potvlak = (geld: number, materialen: number, tekort: number, erg: boolean, b: number, h: number) =>
  maak(`pot:${geld}:${materialen}:${tekort}:${erg}:${b}`, b, h, [], (x, w, v) => {
    const g = x.createRadialGradient(w / 2, v / 2, 10, w / 2, v / 2, w * 0.6);
    g.addColorStop(0, "#3a2c10");
    g.addColorStop(1, "#120d05");
    x.fillStyle = g;
    x.fillRect(0, 0, w, v);
    letter(x, "Pot", 18, 32, 32, "#f6dc9a");
    if (tekort > 0) letter(x, `tekort ${tekort}`, w - 18, 32, 29, erg ? "#ff8a73" : "#f2c14e", 800, "right");
    letter(x, `${geld} geld`, w - 18, v - 64, 29, "#fff", 700, "right");
    letter(x, `${materialen} mat.`, w - 18, v - 30, 29, "#dfe6ec", 700, "right");
    rand(x, w, v, "#d3a354", 7);
  });
export const achterkant = (tekst: string, onder: string, b: number, h: number) =>
  maak(`rug:${tekst}:${onder}`, b, h, [], (x, w, v) => {
    const g = x.createLinearGradient(0, 0, w, v);
    g.addColorStop(0, "#173246");
    g.addColorStop(1, "#081320");
    x.fillStyle = g;
    x.fillRect(0, 0, w, v);
    rand(x, w, v, "#c9964c", 12);
    letter(x, tekst, w / 2, v / 2 - 16, 36, "#f0c977", 800, "center");
    letter(x, onder, w / 2, v / 2 + 24, 27, "#f3ecdd", 600, "center");
  });

export interface Kader { x: number; z: number; b: number; h: number; kleur: string; nummer?: number }
/** Het speelbord van de kolonie: achtergrond met de kaders erop. */
export const koloniebord = (kaders: Kader[], url: string | undefined, b: number, h: number): Plaatje => ({
  sleutel: `kolonie:${JSON.stringify(kaders)}`, b: b * 3, h: h * 3, beelden: [url],
  teken(x, w, v, [im]) {
    dek(x, im, 0, 0, w, v, 0.7);
    x.fillStyle = "#04101a9c";
    x.fillRect(0, 0, w, v);
    for (const k of kaders) {
      const [a, c] = [(k.x + b / 2) * 3, (k.z + h / 2) * 3];
      vak(x, a, c, k.b * 3, k.h * 3, 16);
      x.fillStyle = "#050d15c4";
      x.fill();
      x.strokeStyle = k.kleur;
      x.lineWidth = 3;
      x.stroke();
      if (k.nummer) {
        x.beginPath();
        x.arc(a + 2, c + 2, 15, 0, 7);
        x.fillStyle = "#0a1812";
        x.fill();
        x.stroke();
        letter(x, k.nummer, a + 2, c + 3, 20, "#f3ecdd", 800, "center");
      }
    }
    rand(x, w, v, "#c69345", 5);
  },
});
export const gridbord = (cellen: [number, number][], url: string | undefined, b: number, h: number): Plaatje => ({
  sleutel: "gridbord", b: b * 3, h: h * 3, beelden: [url],
  teken(x, w, v, [im]) {
    x.fillStyle = "#05080f";
    x.fillRect(0, 0, w, v);
    x.globalAlpha = 0.75;
    dek(x, im, 0, 0, w, v, 0.4);
    x.globalAlpha = 1;
    // Onderaan het groen van Europa, daarboven steeds dieper de ruimte in, met sterren.
    const g = x.createLinearGradient(0, v, 0, 0);
    g.addColorStop(0, "#0f5a4acc");
    g.addColorStop(0.3, "#082430d8");
    g.addColorStop(0.6, "#060b14e6");
    g.addColorStop(1, "#04060cf0");
    x.fillStyle = g;
    x.fillRect(0, 0, w, v);
    for (let i = 0, z = 11; i < 420; i++) {
      const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
      x.fillStyle = `rgba(225,236,255,${0.25 + r() * 0.6})`;
      x.beginPath();
      x.arc(r() * w, r() * v * 0.86, 0.8 + r() * 1.9, 0, 7);
      x.fill();
    }
    x.setLineDash([9, 7]);
    for (const [cx, cz] of cellen) {
      vak(x, (cx - 45.3 + b / 2) * 3, (cz - 29.3 + h / 2) * 3, 90.6 * 3, 58.6 * 3, 9);
      x.fillStyle = "#02060c77";
      x.fill();
      x.strokeStyle = "#a8bdd888";
      x.lineWidth = 2;
      x.stroke();
    }
    x.setLineDash([]);
    rand(x, w, v, "#c69345", 6);
  },
});
export const schild = (kleur: string, teken: string) =>
  maak(`schild:${kleur}:${teken}`, 15, 15, [], (x, w, v) => {
    x.fillStyle = kleur;
    x.fillRect(0, 0, w, v);
    x.fillStyle = "#fff";
    x.fill(new Path2D("M37 9 62 18v18c0 15-10 25-25 31C22 61 12 51 12 36V18z"));
    symbool(x, teken, 37, 36, 32, kleur);
  });
