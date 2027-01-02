"""Wat een gratis extra waard is in VP boven de tafel, uit de bestanden van src/giften.ts.

python3 analyse_giften.py <bestand.jsonl...>
"""
import json, sys
from collections import defaultdict
from analyse import fout, gem, tabel

per, nu, gen = defaultdict(list), defaultdict(list), defaultdict(lambda: defaultdict(list))
for b in sys.argv[1:]:
    for r in map(json.loads, open(b)):
        basis = r["uit"].get("niets")
        if not basis: continue
        for k, v in r["uit"].items():
            if k == "niets": continue
            d = v["marge"] - basis["marge"]
            per[k].append(d); nu[k].append(v["nu"] - basis["nu"]); gen[k][r["g"]].append(d)
tabel(["gift", "metingen", "VP boven de tafel", "±", "schatting netwerk vooraf"] + [f"gen {g}" for g in range(1, 6)], [
    [k, len(d), gem(d), fout(d), gem(nu[k])] + [gem(gen[k][g]) for g in range(1, 6)] for k, d in sorted(per.items(), key=lambda x: -gem(x[1]))])
