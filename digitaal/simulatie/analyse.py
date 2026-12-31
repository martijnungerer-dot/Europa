"""Zet een reeks verslagen (src/reeks.ts) om in tabellen.

python3 analyse.py <verslag.jsonl...>          de hele reeks
python3 analyse.py --duel <verslag.jsonl...>   hoe vaak wint elk soort speler
"""
import csv, json, os, sys
from collections import Counter, defaultdict
from math import sqrt

HIER = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HIER, "..", "..", "data")


def rijen(naam):
    with open(os.path.join(DATA, naam), encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def gem(x):
    x = list(x)
    return sum(x) / len(x) if x else float("nan")


def fout(x):
    x = list(x)
    m = gem(x)
    return sqrt(sum((y - m) ** 2 for y in x) / max(1, len(x) - 1) / len(x)) if len(x) > 1 else float("nan")


def tabel(kop, regels):
    print("| " + " | ".join(kop) + " |")
    print("|" + "---|" * len(kop))
    for r in regels:
        print("| " + " | ".join(f"{x:.2f}" if isinstance(x, float) else str(x) for x in r) + " |")
    print()


def lees(bestanden):
    return [json.loads(r) for b in bestanden for r in open(b, encoding="utf-8")]


def duel(partijen):
    """Per soort speler: winst tegen wat je bij toeval verwacht, en VP ten opzichte van de tafel."""
    winst, kans, vp, marge = defaultdict(list), defaultdict(list), defaultdict(list), defaultdict(list)
    for p in partijen:
        for x in p["spelers"]:
            anderen = [y["vp"] for y in p["spelers"] if y is not x]
            winst[x["speler"]].append(0 if p["verloren"] else int(x["eind"] == 1))
            kans[x["speler"]].append(1 / p["n"])
            vp[x["speler"]].append(x["vp"])
            marge[x["speler"]].append(x["vp"] - gem(anderen))
    tabel(["speler", "aantal", "wint %", "± %", "bij gelijke sterkte %", "VP", "VP boven de tafel", "±"], [
        [s, len(w), 100 * gem(w), 100 * fout(w), 100 * gem(kans[s]), gem(vp[s]), gem(marge[s]), fout(marge[s])]
        for s, w in sorted(winst.items(), key=lambda k: -gem(k[1]))])


def boven(xs):
    """VP ten opzichte van het gemiddelde van de anderen aan tafel, met de fout."""
    m = [x["vp"] - gem(y["vp"] for y in p["spelers"] if y is not x) for p, x in xs]
    return [gem(m), fout(m)]


def hele_reeks(partijen):
    goed = [p for p in partijen if not p["verloren"]]
    print(f"partijen {len(partijen)}, samen verloren {len(partijen) - len(goed)}\n")
    print("## Scores")
    tabel(["spelers", "partijen", "verloren", "winnaar VP", "gemiddeld VP", "laatste VP", "zetten"], [
        [n, len(ps), sum(p["verloren"] for p in ps), gem(max(x["vp"] for x in p["spelers"]) for p in ps if not p["verloren"]),
         gem(x["vp"] for p in ps for x in p["spelers"]), gem(min(x["vp"] for x in p["spelers"]) for p in ps), gem(p["zetten"] for p in ps)]
        for n in (3, 4, 5) if (ps := [p for p in partijen if p["n"] == n])])
    alle = [(p, x) for p in goed for x in p["spelers"]]
    win = [(p, x) for p, x in alle if x["eind"] == 1]
    print("## VP per bron (alle spelers, winnaars)")
    bronnen = sorted({b for _, x in alle for b in x["bronnen"]})
    tabel(["bron", "gemiddeld", "winnaar"], [[b, gem(x["bronnen"].get(b, 0) for _, x in alle), gem(x["bronnen"].get(b, 0) for _, x in win)] for b in bronnen] +
          [["sporen", gem(x["spoorVp"] for _, x in alle), gem(x["spoorVp"] for _, x in win)]])
    print("## Verloop per generatie")
    tabel(["generatie", "VP", "sporen VP", "G", "T", "D", "I", "geld over", "techniek", "schepen", "bezet"], [
        [g + 1] + [gem(x["perGeneratie"][g][k] for _, x in alle if len(x["perGeneratie"]) > g) for k in ("vp", "spoorVp", "G", "T", "D", "I", "geld", "techniek", "schepen", "bezet")] for g in range(6)])
    print("## Race en generatieschip")
    tabel(["spelers", "partijen", "4 generaties %", "5 %", "6 %", "40 VP gehaald %", "koploper na 3 wint %", "na 4 %", "schipdelen per partij", "deelbouwers winnen % vaker"], [
        [n, len(ps)] + [100 * gem(len(p["bezetting"]) == g for p in ps) for g in (4, 5, 6)] +
        [100 * gem(max(x["perGeneratie"][-1]["vp"] for x in p["spelers"]) >= 40 for p in ps)] +
        [100 * gem(max(p["spelers"], key=lambda x: x["perGeneratie"][g]["vp"])["eind"] == 1 for p in ps) for g in (2, 3)] +
        [gem(len(p["schip"]) for p in ps), 100 * gem(int(x["eind"] == 1) - 1 / n for p in ps for x in p["spelers"] if any(d[2] == x["id"] for d in p["schip"]))]
        for n in (3, 4, 5) if (ps := [p for p in goed if p["n"] == n])])
    delen = {r["id"]: r for r in rijen("generatieschip.csv")}
    bouw = [(d, g) for p in goed for g, d, _ in p["schip"]]
    tabel(["onderdeel", "spoor", "VP", "gebouwd %"] + [f"gen {g} %" for g in range(1, 7)], [
        [r["naam"], f"{r['spoor']} {r['spoorniveau']}", r["vp"], 100 * sum(d == i for d, _ in bouw) / len(goed)] + [100 * bouw.count((i, g)) / len(goed) for g in range(1, 7)] for i, r in delen.items()])
    print("## Kolonie per generatie")
    regels = []
    for g in range(1, 7):
        ks = [k for p in partijen for k in p["kolonie"] if k["g"] == g]
        c = Counter(k["nood"] for k in ks)
        if ks: regels.append([g, len(ks)] + [100 * c[n] / len(ks) for n in ("Spanning", "Crisis", "Catastrofe")] + [gem(k["pot"] for k in ks), gem(k["tegels"] for k in ks), gem(k["onder"] for k in ks)])
    tabel(["generatie", "partijen", "Spanning %", "Crisis %", "Catastrofe %", "pot over", "tegels", "ondergelopen"], regels)
    print(f"gevechten per partij {gem(p['gevechten'] for p in partijen):.1f}\n")

    print("## Huizen")
    huis = {r["id"]: r["naam"] for r in rijen("familieborden.csv")}
    tabel(["huis", "partijen", "wint % boven verwacht", "±", "VP boven de tafel", "±"], [
        [huis[h], len(xs), 100 * gem(int(x["eind"] == 1) - 1 / p["n"] for p, x in xs), 100 * fout(int(x["eind"] == 1) - 1 / p["n"] for p, x in xs),
         *boven(xs)]
        for h in huis if (xs := [(p, x) for p, x in alle if x["id"] == h])])
    print("## Plek in de beurtvolgorde in generatie 1 en 5")
    def bij_plek(k, g):
        w = [int(x["eind"] == 1) - 1 / p["n"] for p, x in alle if len(x["volgorde"]) > g and x["volgorde"][g] == k]
        return [100 * gem(w), 100 * fout(w)]
    tabel(["plek", "gen 1: wint % boven verwacht", "±", "gen 5: wint % boven verwacht", "±"], [[k] + bij_plek(k, 0) + bij_plek(k, 4) for k in range(1, 6)])

    print("## Facties")
    fnaam = {r["id"]: r["naam"] for r in rijen("facties.csv")}
    regels = []
    for f in fnaam:
        rs = [(p, x, r) for p, x in alle for r in x["facties"] if r["factie"] == f]
        eerste = [r for _, _, r in rs if r["plaats"] == 1]
        n = sum(len(p["bezetting"]) for p in goed)
        w = [int(x["eind"] == 1) - 1 / p["n"] for p, x, r in rs if r["plaats"] == 1]
        regels.append([fnaam[f], 100 * len(eerste) / n, sum(r["bod"] for _, _, r in rs) / n, gem(r["bod"] for r in eerste)] +
                      [gem(r["bod"] for r in eerste if r["g"] == g) for g in range(1, 6)] + [100 * gem(w)])
    tabel(["factie", "heeft winnaar %", "geboden per generatie", "winnend bod", "gen 1", "gen 2", "gen 3", "gen 4", "gen 5", "winnaars winnen % vaker"], regels)

    print("## Zetten per speler per partij")
    soorten = Counter()
    for _, x in alle: soorten.update(x["zetten"])
    sw = Counter()
    for _, x in win: sw.update(x["zetten"])
    tabel(["zet", "gemiddeld", "winnaar"], [[s, n / len(alle), sw[s] / len(win)] for s, n in soorten.most_common()])

    print("## Personages")
    kaarten = rijen("ontwikkelingskaarten.csv")
    koop, af = defaultdict(list), Counter()
    for p, x in alle:
        for g, k, prijs in x["gekocht"]: koop[k].append((g, prijs, int(x["eind"] == 1) - 1 / p["n"]))
        for g, k in x["afgekocht"]: af[k] += 1
    print(f"per partij gekocht {sum(map(len, koop.values())) / len(goed):.1f}, afgekocht {sum(af.values()) / len(goed):.1f}\n")
    tabel(["personage", "categorie", "prijs", "gekocht per 100 partijen", "afgekocht per 100", "gem. generatie", "kopers winnen % vaker"], sorted([
        [k["naam"], k["categorie"], k["prijs"], 100 * len(koop[k["id"]]) / len(goed), 100 * af[k["id"]] / len(goed), gem(g for g, _, _ in koop[k["id"]]), 100 * gem(w for _, _, w in koop[k["id"]])]
        for k in kaarten], key=lambda r: -r[3]))

    print("## Tegels")
    tegels = rijen("infrastructuur.csv")
    gekocht, acties, tech = Counter(), Counter(), Counter()
    for _, x in alle:
        for g, t in x["tegels"]: gekocht[t] += 1
        for g, t in x["tegelacties"]: acties[t] += 1
        for g, t in x["techniek"]: tech[t] += 1
    tabel(["tegel", "level", "door spelers gekocht per 100", "eigen actie per 100", "upgrade per 100", "fiche per 100", "enginekaart per 100"], [
        [t["naam"], t["level"], 100 * gekocht[t["id"]] / len(goed), 100 * acties[t["id"]] / len(goed)] + [100 * tech[f"{t['id']}:{s}"] / len(goed) if t[v] not in ("", "—") else "–" for s, v in (("upgrade", "upgrade"), ("fiche", "technologiefiche"), ("engine", "enginekaart"))]
        for t in tegels])
    print("## Versnellers")
    v = Counter(n for _, x in alle for _, n, _ in x["versnellers"])
    tabel(["versneller", "per 100 partijen"], [[n, 100 * a / len(goed)] for n, a in v.most_common()])
    print("## Invloedskaarten als effect")
    ik = Counter(n for _, x in alle for _, n in x["invloedskaarten"])
    alles = [r["naam"] for r in rijen("invloedseffecten.csv")]
    tabel(["effect", "per 100 partijen"], [[n, 100 * ik[n] / len(goed)] for n in sorted(alles, key=lambda n: -ik[n])])
    c = Counter(w for p in partijen for w in set(p["waarschuwingen"]))
    print("## Waarschuwingen")
    for w, a in c.most_common(20): print(f"- {a}x {w}")


if __name__ == "__main__":
    if sys.argv[1] == "--duel": duel(lees(sys.argv[2:]))
    else: hele_reeks(lees(sys.argv[1:]))
