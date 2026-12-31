/** De art uit ontwerp/digitaal-bord/kaartstijl/; wat er nog niet is, krijgt een kleurverloop. */
const beelden = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/{infra,facties,huizen,achtergronden,kaarten,schip}/*.jpg", { query: "?inline", import: "default", eager: true });
const portretten = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaarten/portretten/*.jpg", { query: "?inline", import: "default", eager: true });
const opNaam = Object.fromEntries(Object.entries({ ...portretten, ...beelden }).map(([pad, url]) => [pad.split("/").at(-1)!.replace(".jpg", ""), url]));

export const beeld = (naam: string): string | undefined => opNaam[naam];
/** De achtergrond van een vlak: het beeld, of niets. */
export const achter = (naam: string): React.CSSProperties | undefined => (opNaam[naam] ? { backgroundImage: `url(${opNaam[naam]})` } : undefined);
/** Het beeld van een huis staat onder zijn naam, zonder "Huis". */
export const huisbeeld = (naam: string) => naam.toLowerCase().replace(" ", "-");

const zegels = import.meta.glob<string>("../../../ontwerp/digitaal-bord/kaartstijl/zegels/*.png", { query: "?inline", import: "default", eager: true });
/** Het glimmende token zoals het op de kaarten staat: een middel (geld, materiaal) of een spoor (G, T, D, I). */
export const zegel = (naam: string): string => zegels[`../../../ontwerp/digitaal-bord/kaartstijl/zegels/${naam}.png`]!;
