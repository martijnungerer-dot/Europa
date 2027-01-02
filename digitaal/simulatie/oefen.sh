#!/bin/bash
# Laat de geleerde speler oefenen: elke ronde partijen tegen zichzelf spelen en daar het netwerk op bijstellen.
# ./oefen.sh <werkmap> <laatste ronde> <partijen per proces>
# Zet daarna het beste netwerk zelf in geleerd/gewichten.bin en namen.json in geleerd/kenmerken.json.
set -e
hier=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1" && cd "$1"
for r in $(seq 0 "$2"); do
  net=-
  if [ "$r" -gt 0 ]; then net=net$((r - 1)).bin; else node "$hier/src/oefen.ts" 0 1 proef.bin namen.json - > /dev/null; fi
  bezig=()
  for k in 0 1 2 3; do
    begin=$((r * 100000 + k * 10000))
    node "$hier/src/oefen.ts" $begin $((begin + $3)) "r$r-$k.bin" namen.json $net 0.5 0.03 >> "log-$r.txt" & bezig+=($!)
  done
  wait "${bezig[@]}"
  # Leer van de laatste drie rondes.
  bestanden=()
  for q in $((r - 2)) $((r - 1)) $r; do [ "$q" -ge 0 ] && bestanden+=("r$q"-?.bin); done
  python3 "$hier/leer.py" namen.json "net$r.bin" $net 6 "${bestanden[@]}" >> "log-$r.txt"
  if [ "$r" -ge 3 ]; then rm -f "r$((r - 3))"-?.bin; fi
done
