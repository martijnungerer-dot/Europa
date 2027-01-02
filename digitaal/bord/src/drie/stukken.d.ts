import type { Group, Texture } from "three";

export interface Schipvorm { t: string; tech?: number }
export interface Huisfiche { id: string; kleur: string; symbool: string }
export function textuur(bron: TexImageSource): Texture;
export function leesSchip(buf: ArrayBuffer): void;
export function symbool(x: CanvasRenderingContext2D, naam: string, cx: number, cy: number, maat: number, kleur?: string): void;
export const fiche: (niveau: number) => Group;
export const munt: (waarde: number | string) => Group;
export const familiefiche: (f: Huisfiche) => Group;
export function pion(kleur: string): Group;
export function blok(kleur: string, metaal?: number): Group;
export function bouwVloot(g: Group, v: { kleur: string; schepen: Schipvorm[]; hoek?: number }): void;
