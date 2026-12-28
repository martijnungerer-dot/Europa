"""Gevoeligheidstoets: familiefiche op een hemellichaam (besluit Martijn 27-12-2026), op basis van
ontwerp/rekenmodellen/vp-model.py. Gebruik: python3 fiche_vp.py <pad naar vp-model.py>

Aannames bovenop het model: elke generatie worden alle vloten opnieuw ingezet, om de beurt. Een vloot kiest
eerst een hemellichaam zonder eigen fiche waar geen vloot staat (dus ook een onbewaakt hemellichaam van een ander);
is dat er niet, dan valt zij aan met de kansen uit het model, en anders bewaakt zij een eigen hemellichaam.
"overnemen" is de kans dat een vloot een onbewaakt hemellichaam van een ander overweegt.
Een inname geeft de VP op de kaart één keer per speler per kaart (besluit Martijn 28-12-2026); een fiche dat blijft liggen geeft ze elke generatie opnieuw.
"""
import copy, importlib.util, sys
s = importlib.util.spec_from_file_location("vp", sys.argv[1]); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
oud = m.deep_space_bezet

def fiche(routes, g, grid, v, rng, publiek, per_bron, stats, eind):
    if "overnemen" not in v:
        return oud(routes, g, grid, v, rng, publiek, per_bron, stats, eind)
    n = len(routes)
    for laag, nieuw, mx in ((2, m.NIEUW_L2, m.MAX_L2), (3, m.NIEUW_L3, m.MAX_L3)):
        for _ in range(m.poisson(nieuw[g], rng)):
            if sum(h["laag"] == laag for h in grid) < mx:
                grid.append(m.nieuw_hemellichaam(laag, v, rng))
    wil, lr = {}, {}
    for i, r in enumerate(routes):
        t, d, inv = (m.niveau_in_gen(eind[i], k, g) for k in "TDI")
        wil[i] = min(m.POSITIES[r][g], m.vloten(inv, d)); lr[i] = m.reach(t, d)
    vloot = {}                                  # id(hemellichaam) -> speler met een vloot erop
    while any(wil.values()):
        for i in m.weighted_order(range(n), [2.0 if r in m.MILITAIR else 1.0 for r in routes], rng):
            if not wil[i]:
                continue
            wil[i] -= 1
            ber = [h for h in grid if h["laag"] <= lr[i]]
            sleutel = lambda h: (h["laag"], h["vp"], rng.random())
            doel = [h for h in ber if id(h) not in vloot and h["houder"] != i
                    and (h["houder"] is None or rng.random() < v["overnemen"])]
            if doel:
                vloot[id(max(doel, key=sleutel))] = i
                continue
            vijand = [h for h in ber if vloot.get(id(h), i) != i]
            if vijand and rng.random() < m.AANVAL_KANS[routes[i]]:
                h = max(vijand, key=sleutel); stats["aanvallen"] += 1
                kans = m.AANVAL_BASIS + m.MILITAIR_VOORDEEL * ((routes[i] in m.MILITAIR) - (routes[vloot[id(h)]] in m.MILITAIR))
                if rng.random() < kans:
                    vloot[id(h)] = i; stats["afgepakt"] += 1
                continue
            eigen = [h for h in ber if id(h) not in vloot and h["houder"] == i]
            if eigen:
                vloot[id(max(eigen, key=sleutel))] = i
    for h in grid:
        i = vloot.get(id(h), h["houder"])
        if i is None:
            continue
        if i == h["houder"]:
            geld, pot = m.BEZETTING[h["laag"]], 1; stats["bezettingen"] += 1
        else:
            geld, pot = h["geld"], m.POTWAARDE; stats["innames"] += 1
        vp = h["vp"] if i == h["houder"] or i not in h.setdefault("gehad", set()) else 0
        h.setdefault("gehad", set()).add(i)
        h["houder"] = i
        per_bron[i]["ds_geld"] += geld; per_bron[i]["ds_pot"] += pot
        publiek[i] += vp; per_bron[i]["deepspace"] += vp
    stats["l2_vol"][g] += sum(h["laag"] == 2 for h in grid) >= m.MAX_L2
m.deep_space_bezet = fiche

b = copy.deepcopy(m.VOORSTEL); b.update(ds_modus="bezet", vp_per_generatie=True, pot_per_bezetting=1)
for eind_i in (None, 6):
    extra = {"eind_i_expansionist": eind_i} if eind_i else {}
    naam = " (Expansionist met I 6)" if eind_i else ""
    m.tabel("Zoals nu: vloot moet blijven" + naam, m.draai({**b, **extra}, 20000, 1))
    for o in (1.0, 0.5, 0.0):
        m.tabel(f"Fiche is genoeg, overnemen {o:.0%}" + naam, m.draai({**b, **extra, "overnemen": o}, 20000, 1))
