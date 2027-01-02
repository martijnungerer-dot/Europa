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
const munt = (x: X, n: number | string, a: number, c: number, r: number) => {
  x.beginPath();
  x.arc(a, c, r, 0, 7);
  x.fillStyle = "#e0b04a";
  x.fill();
  x.strokeStyle = "#7a4f0c";
  x.lineWidth = r * 0.12;
  x.stroke();
  letter(x, n, a, c + r * 0.06, r * 1.3, "#3b2703", 800, "center");
};

/** Een kaart die al af is: het hele beeld. */
export const heel = (id: string, url: string, b: number, h: number) => maak(`heel:${id}:${b}`, b, h, [url], (x, w, v, [im]) => dek(x, im, 0, 0, w, v));

export const naamkaart = (id: string, naam: string, url: string | undefined, b: number, h: number) =>
  maak(`naam:${id}:${naam}`, b, h, [url], (x, w, v, [im]) => {
    dek(x, im, 0, 0, w, v);
    sluier(x, 0, v * 0.45, w, v, "#03070c00", "#03070cf0");
    regels(x, naam, 18, v - 70, w - 36, 28, "#fff", 700, 2);
    rand(x, w, v, "#d3a354", 7);
  });

export const gebeurtenis = (id: string, naam: string, doet: string, waarde: string, url: string | undefined, b: number, h: number, nu: boolean, wet: boolean, stip: string | null) =>
  maak(`event:${id}:${nu}:${stip}`, b, h, [url], (x, w, v, [im]) => {
    x.fillStyle = wet ? "#21173a" : "#2a1408";
    x.fillRect(0, 0, w, v);
    dek(x, im, 0, 0, w, v * 0.52, 0.35);
    sluier(x, 0, v * 0.3, w, v * 0.53, "#0000", wet ? "#21173a" : "#2a1408");
    const na = regels(x, naam, 17, v * 0.42, w - 34, 33, "#ffffff", 700, 2);
    regels(x, doet, 17, na + 7, w - 34, 26, "#f5e4d8", 600, Math.floor((v - na - 14) / 30));
    if (waarde) {
      x.font = "800 30px Barlow, sans-serif";
      const br = x.measureText(waarde).width + 26;
      vak(x, w - br - 12, 12, br, 42, 12);
      x.fillStyle = "#0a0f14d8";
      x.fill();
      letter(x, waarde, w - 12 - br / 2, 34, 30, "#f6dc9a", 800, "center");
    }
    if (stip) {
      x.beginPath();
      x.arc(34, 34, 17, 0, 7);
      x.fillStyle = stip;
      x.fill();
    }
    rand(x, w, v, nu ? "#f6dc9a" : wet ? "#9d83d6" : "#b5683c", nu ? 11 : 6);
  });

export const factie = (id: string, naam: string, kleur: string, url: string | undefined, zegel: string | undefined, huizen: string[], b: number, h: number) =>
  maak(`factie:${id}:${huizen.join()}`, b, h, [url, zegel], (x, w, v, [im, z]) => {
    dek(x, im, 0, 0, w, v, 0.4);
    sluier(x, 0, 0, w, v * 0.42, kleur, `${kleur}00`);
    sluier(x, 0, v * 0.5, w, v, "#04080e00", "#04080ef0");
    if (z) x.drawImage(z, 14, 12, 58, (58 * z.height) / z.width);
    letter(x, naam, 84, 44, 43);
    huizen.forEach((k, i) => {
      x.beginPath();
      x.arc(...biedplek(i, huizen.length, w, v), 34, 0, 7);
      x.fillStyle = "#04080eb0";
      x.fill();
      x.strokeStyle = k;
      x.lineWidth = 6;
      x.stroke();
    });
    rand(x, w, v, "#dfc07f", 7);
  });
/** Waar de munten van familie `i` liggen, in dezelfde eenheid als de breedte en de hoogte. */
export const biedplek = (i: number, n: number, b: number, h: number): [number, number] => [b / 2 + (i - (n - 1) / 2) * (b / 5.35), h * 0.76];

export interface Tegelstand {
  id: string;
  naam: string;
  url: string | undefined;
  gebouwd: boolean;
  geld: number;
  materialen: number;
  regels: string[];
}
export const tegel = (t: Tegelstand, materiaal: string | undefined, b: number, h: number) =>
  maak(`tegel:${JSON.stringify([t.id, t.naam, t.gebouwd, t.geld, t.materialen, t.regels])}`, b, h, [t.url, materiaal], (x, w, v, [im, mat]) => {
    x.fillStyle = "#07160f";
    x.fillRect(0, 0, w, v);
    if (t.gebouwd) {
      dek(x, im, 0, 0, w, v);
      sluier(x, 0, 0, w, v * 0.55, "#04090fe8", "#04090f00");
    } else {
      x.globalAlpha = 0.2;
      dek(x, im, 0, 0, w, v);
      x.globalAlpha = 1;
    }
    regels(x, t.naam, 15, 11, w - 30, 37, t.gebouwd ? "#fff" : "#d5e6dd", 700, 2);
    if (!t.gebouwd) {
      munt(x, t.geld, 42, v - 42, 27);
      if (t.materialen > 0) {
        if (mat) x.drawImage(mat, 86, v - 68, 52, (52 * mat.height) / mat.width);
        letter(x, t.materialen, 148, v - 40, 40, "#fff", 800);
      }
    }
    t.regels.forEach((r, i) => {
      x.font = "700 25px Barlow, sans-serif";
      const br = Math.min(w - 20, x.measureText(r).width + 20);
      vak(x, w - br - 10, v - 42 - i * 38, br, 33, 8);
      x.fillStyle = "#05090de0";
      x.fill();
      letter(x, r, w - br, v - 25 - i * 38, 25, "#f6dc9a", 700);
    });
    if (t.gebouwd) rand(x, w, v, "#d3a354", 8);
    else {
      x.setLineDash([14, 10]);
      rand(x, w, v, "#7fc4a8", 5);
      x.setLineDash([]);
    }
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
export const potvlak = (geld: number, materialen: number, b: number, h: number) =>
  maak(`pot:${geld}:${materialen}:${b}`, b, h, [], (x, w, v) => {
    const g = x.createRadialGradient(w / 2, v / 2, 10, w / 2, v / 2, w * 0.6);
    g.addColorStop(0, "#3a2c10");
    g.addColorStop(1, "#120d05");
    x.fillStyle = g;
    x.fillRect(0, 0, w, v);
    letter(x, "Pot", 18, 32, 32, "#f6dc9a");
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
