/** De art uit ontwerp/digitaal-bord/kaartstijl/; wat er nog niet is, krijgt een kleurverloop. */
const beelden = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/{infra,facties,huizen,achtergronden,kaarten,wetten,missies,events,schip}/*.jpg", { query: "?inline", import: "default", eager: true });
const portretten = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaarten/portretten/*.jpg", { query: "?inline", import: "default", eager: true });
const heel = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/heel/*.jpg", { query: "?inline", import: "default", eager: true });
const heleKaart = Object.fromEntries(Object.entries(heel).map(([pad, url]) => [pad.split("/").at(-1)!.replace(".jpg", ""), url]));
/** De hele ontwikkelingskaart zoals hij gedrukt wordt (kaartstijl/heel/), als die er is. */
export const kaartbeeld = (id: string): string | undefined => heleKaart[id];
const opNaam = Object.fromEntries(Object.entries({ ...portretten, ...beelden }).map(([pad, url]) => [pad.split("/").at(-1)!.replace(".jpg", ""), url]));

export const beeld = (naam: string): string | undefined => opNaam[naam];
/** De achtergrond van een vlak: het beeld, of niets. */
export const achter = (naam: string): React.CSSProperties | undefined => (opNaam[naam] ? { backgroundImage: `url(${opNaam[naam]})` } : undefined);
/** Het beeld van een huis staat onder zijn naam, zonder "Huis". */
export const huisbeeld = (naam: string) => naam.toLowerCase().replace(" ", "-");

const tegelkaarten = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/tegels/*.jpg", { query: "?inline", import: "default", eager: true });
/** De hele infrastructuurtegel zoals hij van karton wordt (kaartstijl/tegels/), als die er is. */
export const tegelbeeld = (id: string): string | undefined => tegelkaarten[`../../../ontwerp/digitaal-bord/kaartstijl/tegels/${id}.jpg`];

const gebeurtenissen = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/gebeurtenissen/*.jpg", { query: "?inline", import: "default", eager: true });
/** De hele gebeurteniskaart zoals hij gedrukt wordt (kaartstijl/gebeurtenissen/). In events/ staat alleen de art. */
export const eventbeeld = (id: string): string | undefined => gebeurtenissen[`../../../ontwerp/digitaal-bord/kaartstijl/gebeurtenissen/${id}.jpg`];

const zegels = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/zegels/*.png", { query: "?inline", import: "default", eager: true });
/** Het glimmende token zoals het op de kaarten staat: een middel (geld, materiaal) of een spoor (G, T, D, I). */
export const zegel = (naam: string): string | undefined => zegels[`../../../ontwerp/digitaal-bord/kaartstijl/zegels/${naam}.png`];

const factietegels = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/factietegels/*.jpg", { query: "?inline", import: "default", eager: true });
/** De hele factietegel (kaartstijl/factietegels/), goedgekeurd door Martijn op 2-1-2027. */
export const factietegel = (id: string): string | undefined => factietegels[`../../../ontwerp/digitaal-bord/kaartstijl/factietegels/${id}.jpg`];

const borden = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/{borden/*.jpg,incentives/*.png,pionnen/*.png}", { query: "?inline", import: "default", eager: true });
const opBord = (pad: string): string | undefined => borden[`../../../ontwerp/digitaal-bord/kaartstijl/${pad}`];
/** Een leeg bord uit kaartstijl/borden/, goedgekeurd door Martijn op 2-1-2027: `FB-0x` van jezelf, `FB-0x-tegenstander` van een ander, `generatieschip` of `publieke-werken`. */
export const bordbeeld = (naam: string): string | undefined => opBord(`borden/${naam}.jpg`);
/** Het Incentivefiche van een huis, met wat het oplevert: 2 tot en met 5 geld, of de ultieme. */
export const incentivefiche = (id: string, wat: number | "ultiem"): string | undefined => opBord(`incentives/${id}-${wat}.png`);
export const pionbeeld = (id: string): string | undefined => opBord(`pionnen/${id}.png`);
