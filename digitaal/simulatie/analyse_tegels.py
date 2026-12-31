"""Hoeveel tegels liggen er aan het einde op het bord, en hoeveel plekken blijven leeg?

python3 analyse_tegels.py <bestanden van src/reeks.ts...>
"""
import collections, json, sys

P = [json.loads(r) for b in sys.argv[1:] for r in open(b)]
gem = lambda x: sum(x) / len(x) if x else 0
plekken = lambda n: [n + 4, n + 1, n - 1, n - 2]

for n in (3, 4, 5):
    alle = [p for p in P if p["n"] == n]
    X = [p for p in alle if not p["verloren"]]
    if not X: continue
    print(f"\n## {n} spelers: {len(X)} partijen, {len(alle) - len(X)} verloren door een Catastrofe")
    print("generaties:", dict(sorted(collections.Counter(len(p["bezetting"]) for p in X).items())))
    print("| Level | Plekken | Bij de opzet | Aan het einde | Leeg | Minst - meest | Partijen vol |\n|---|---|---|---|---|---|---|")
    tot = [0, 0, 0]
    for l, plek in enumerate(plekken(n), 1):
        eind = [p["bezetting"][-1][l - 1] for p in X]
        begin = gem([sum(1 for b in p["bord"] if b[0] == 0 and b[2] == l) for p in X])
        tot = [tot[0] + plek, tot[1] + begin, tot[2] + gem(eind)]
        print(f"| {l} | {plek} | {begin:.1f} | {gem(eind):.1f} | {plek - gem(eind):.1f} | {min(eind)} - {max(eind)} | {100 * gem([e >= plek for e in eind]):.0f}% |")
    print(f"| Samen | {tot[0]} | {tot[1]:.1f} | {tot[2]:.1f} | {tot[0] - tot[2]:.1f} | | |")
    print("tegels per level aan het einde van generatie:")
    for g in range(1, 7):
        Y = [p["bezetting"][g - 1] for p in X if len(p["bezetting"]) >= g]
        if Y: print(f"  {g} ({len(Y)} partijen): " + "  ".join(f"L{l + 1} {gem([y[l] for y in Y]):.1f} (vol {100 * gem([y[l] >= plekken(n)[l] for y in Y]):.0f}%)" for l in range(4)))
    for l, plek in enumerate(plekken(n)):
        eerst = [next((g for g, y in enumerate(p["bezetting"], 1) if y[l] >= plek), 0) for p in X]
        print(f"level {l + 1} voor het eerst vol in generatie (0 is nooit):", {g: f"{100 * c / len(X):.0f}%" for g, c in sorted(collections.Counter(eerst).items())})
    # Zou level 1 met n + 2 plekken knellen?
    for minder in (1, 2):
        print(f"level 1 met {minder} plek(ken) minder: {100 * gem([p['bezetting'][-1][0] > plekken(n)[0] - minder for p in X]):.0f}% van de partijen legde er meer, gemiddeld {gem([max(0, p['bezetting'][-1][0] - plekken(n)[0] + minder) for p in X]):.1f} tegel")
    door = collections.Counter("familie" if b[3] else "pot" for p in X for b in p["bord"] if b[0] > 0)
    print("gebouwd per partij:", {k: round(v / len(X), 1) for k, v in door.items()}, "| winnaar", round(gem([max(s["vp"] for s in p["spelers"]) for p in X]), 1), "VP")
    print("aandeel partijen waarin een tegel op het bord komt:")
    c = collections.Counter(i for p in X for i in {b[1] for b in p["bord"]})
    print("  " + ", ".join(f"{i[3:]} {100 * v / len(X):.0f}%" for i, v in c.most_common()))
