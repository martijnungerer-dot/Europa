"""Traint het netwerk op de bestanden van src/oefen.ts.

python3 leer.py <namen.json> <uit.bin> <begin.bin of -> <epochs> <bestand...>
"""
import json, sys
import numpy as np

namen, uit, begin, epochs, *bestanden = sys.argv[1:]
n = len(json.load(open(namen)))
data = np.concatenate([np.fromfile(b, dtype=np.float32).reshape(-1, n + 1) for b in bestanden])
rng = np.random.default_rng(1)
data = data[rng.permutation(len(data))]
X, y = data[:, :n], data[:, n]
toets = min(20000, len(X) // 10)
Xt, yt, X, y = X[:toets], y[:toets], X[toets:], y[toets:]
H1, H2 = 96, 32
if begin == "-":
    W = [rng.normal(0, 0.05, (n, H1)), np.zeros(H1), rng.normal(0, 0.1, (H1, H2)), np.zeros(H2), rng.normal(0, 0.1, H2), np.zeros(1)]
else:
    g = np.fromfile(begin, dtype=np.float32)
    H1, H2 = int(g[1]), int(g[2])
    maten = [(n, H1), (H1,), (H1, H2), (H2,), (H2,), (1,)]
    W, i = [], 3
    for m in maten:
        k = int(np.prod(m)); W.append(g[i:i + k].reshape(m).copy()); i += k
W = [w.astype(np.float32) for w in W]
m1 = [np.zeros_like(w) for w in W]; m2 = [np.zeros_like(w) for w in W]


def vooruit(x):
    a = np.maximum(x @ W[0] + W[1], 0)
    b = np.maximum(a @ W[2] + W[3], 0)
    return a, b, b @ W[4] + W[5][0]


stap, B = 0, 512
totaal = int(epochs) * (len(X) // B)
for e in range(int(epochs)):
    volg = rng.permutation(len(X))
    for i in range(0, len(X) - B, B):
        k = volg[i:i + B]
        x = X[k]
        a, b, p = vooruit(x)
        d = np.clip(p - y[k], -12, 12) / B
        g4 = b.T @ d
        db = np.outer(d, W[4]) * (b > 0)
        g2 = a.T @ db
        da = (db @ W[2].T) * (a > 0)
        G = [x.T @ da, da.sum(0), g2, db.sum(0), g4, np.array([d.sum()], dtype=np.float32)]
        stap += 1
        lr = 1.5e-3 * (1 - stap / (totaal + 1)) + 1e-5
        for j, (w, gr) in enumerate(zip(W, G)):
            if w.ndim == 2: gr = gr + 2e-5 * w
            m1[j] = 0.9 * m1[j] + 0.1 * gr; m2[j] = 0.999 * m2[j] + 0.001 * gr * gr
            w -= lr * (m1[j] / (1 - 0.9 ** stap)) / (np.sqrt(m2[j] / (1 - 0.999 ** stap)) + 1e-8)
    pt = vooruit(Xt)[2]
print(f"standen {len(X)}  verklaard {1 - np.mean((pt - yt) ** 2) / np.var(yt):.3f}")
np.concatenate([np.array([n, H1, H2], dtype=np.float32)] + [w.ravel() for w in W]).astype(np.float32).tofile(uit)
