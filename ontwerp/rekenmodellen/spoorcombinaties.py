#!/usr/bin/env python3
"""Wat is elke combinatie van spoorstappen op een tegel waard? Hoort bij ontwerp/voorstel-spooropbouw-infrastructuur.md.

Vaste stappen: evenveel als het level (4 + 10 + 20 + 35 = 69 combinaties). Naar keuze: één stap minder dan het level (3 combinaties).
Methode: speel partijen met spooropbouw.py en onthoud van elke familie de sporen per generatie. Tel daarna de stappen van
de tegel erbij in de eerste generatie waarin die familie het level kan kopen (T 1, 3, 6 of 9; level 2 niet voor generatie 2,
enzovoort). Families die dat nooit halen, tellen voor dat level niet mee.
Waarde = extra inkomen in de generaties daarna + 9 per extra spoor-VP (§15). Per combinatie telt de familie waar hij het best past.
NIET GETELD: wat technologie, Deep Space en invloed je onderweg laten doen. Daarom staat ernaast hoeveel drempels
je minstens een generatie eerder haalt. Geen spelsimulatie.

Gebruik: python3 spoorcombinaties.py [aantal partijen]
"""
import random, sys
from itertools import combinations_with_replacement as cwr
import spooropbouw as so

INKOMEN = [0, 1, 2, 4, 6, 9, 12, 14, 16, 18]
DREMPEL = {"G": (), "T": (3, 6, 9), "D": (2, 4, 7, 10), "I": (4, 7, 10)}
FAMILIE = ["Econoom", "Expansionist", "Institutionalist", "Diplomaat"]
vp = lambda s, x: 4 if x >= so.MAX[s] else 3 if x >= 8 else 2 if x >= 6 else 1 if x >= 4 else 0


def partijen(n):
    rng, uit = random.Random(11), []
    for _ in range(n):
        verloop = []
        so.speel(rng, nieuw=True, bank=True, kiezen=True, facties="denktank en corporatie", verloop=verloop)
        uit.append(verloop)
    return uit


def effect(loop, i, g, stappen):
    """(geld, VP, verspild, drempels eerder) voor familie i die in generatie g (0-4) deze stappen krijgt."""
    geld = punten = weg = eerder = 0
    for s in "GTDI":
        k = stappen.count(s)
        if not k: continue
        oud = [loop[h][i][s] for h in range(5)]
        nw = [min(so.MAX[s], x + k) if h >= g else x for h, x in enumerate(oud)]
        if s == "G": geld += sum(INKOMEN[b] - INKOMEN[a] for a, b in list(zip(oud, nw))[g:4])  # inkomen na generatie 5 telt niet meer
        punten += vp(s, nw[4]) - vp(s, oud[4])
        weg += k - (nw[4] - oud[4])
        for d in DREMPEL[s]:
            a = next((h for h, x in enumerate(oud) if x >= d), 5); b = next((h for h, x in enumerate(nw) if x >= d), 5)
            eerder += b < a
    return geld, punten, weg, eerder


def waarde(alle, l, stappen=None, vrij=0):
    beste = None
    for i in range(4):
        som, n = [0] * 4, 0
        for loop in alle:
            g = next((h for h in range(l - 1, 5) if loop[h][i]["T"] >= so.T_EIS[l]), None)
            if g is None: continue
            n += 1
            if vrij:   # de speler kiest zelf: de keuze met de meeste waarde
                e = max((effect(loop, i, g, "".join(c)) for c in cwr("GTDI", vrij)), key=lambda e: e[0] + 9 * e[1] + e[3] * .01)
            else: e = effect(loop, i, g, stappen)
            som = [a + b for a, b in zip(som, e)]
        m = [x / max(n, 1) for x in som]; w = m[0] + 9 * m[1]
        if beste is None or w > beste[0]: beste = (w, *m, FAMILIE[i])
    return beste


def tabel(alle):
    rijen = []
    for l in (1, 2, 3, 4):
        r = [("".join(c), waarde(alle, l, "".join(c))) for c in cwr("GTDI", l)]
        if l > 1: r.append(("?" * (l - 1), waarde(alle, l, vrij=l - 1)))
        rijen.append((l, sorted(r, key=lambda x: -x[1][0])))
    return rijen


if __name__ == "__main__":
    alle = partijen(int(sys.argv[1]) if len(sys.argv) > 1 else 1500)
    for l, r in tabel(alle):
        print(f"\nLevel {l}: {len(r)} combinaties   (waarde, waarvan geld, VP, verspilde stappen, drempels eerder, beste familie)")
        for c, (w, a, b, v, e, f) in r: print(f"  {c:4} {w:5.1f}  {a:4.1f} {b:4.2f} {v:4.2f} {e:4.2f}  {f}")
