"""Effect van opgetelde wetten op de gemeenschapspot, per generatie, 4 spelers.
Geen simulatie: elke combinatie van wetten en varianten wordt precies uitgerekend.
Het gedrag van spelers blijft in dit model gelijk, welke wet er ook geldt."""
from itertools import combinations
from collections import Counter

# Aannames voor een late generatie (4 spelers); allemaal geschat.
A = dict(families=4, activeringen=5, geld_per_activering=3, activering_L3=1,
         tegels=8, zelf_gekocht=3, tweede_tegel=1, collectief=1,
         claims=4, inname_grid=1, tweede_claim=1, claimers=3,
         tech=4, geen_publieke_werken=2, gevechten=1, links=3, niet_missie=1,
         kolonist=1, afkoop=2, schepen=32, bemand=2)

def oud(a):
    return {
     1:(2-1, a['families'], -2*a['families']),
     2:(a['activeringen']*(a['geld_per_activering']+1), 2*a['families'], -a['tegels']),
     3:(2*a['claims'], 2*a['tweede_claim'], -2*a['inname_grid']),
     4:(2*a['tech'], a['families'], 0),
     5:(-3*a['families'], 0, 0),
     6:(0, 3*a['gevechten'], -a['schepen']),
     7:(3*a['niet_missie']-2*a['links'], -a['links'], 3*a['links']),
     8:(0,0,0),
     9:(-3*a['families'], 0, -2*a['afkoop']),
     10:(0,0,2*2),
     11:(2*a['bemand'], a['claimers'], 0)}

def nieuw(a):
    return {
     1:(0, a['families'], -a['families']),
     2:(a['activeringen'], 2*a['activering_L3'], -2),
     3:(a['claims'], 2*a['tweede_claim'], -a['inname_grid']),
     4:(a['tech'], 0, 0),
     5:(2*a['geen_publieke_werken'], 0, 0),
     6:(0, 2*a['gevechten'], -a['families']),
     7:(2*a['niet_missie'], 0, a['links']),
     8:(0,0,0),
     9:(-2*a['kolonist'], 0, -a['afkoop']),
     10:(2*a['collectief'], 2*a['tweede_tegel'], 0),
     11:(2*a['bemand'], a['claimers'], 0)}

def verdeling(w, k):
    c=Counter()
    for kaarten in combinations(w, k):
        d=Counter({0:1})
        for i in kaarten:
            e=Counter()
            for s,n in d.items():
                for v in w[i]: e[s+v]+=n
            d=e
        c.update(d)
    return c

def pct(c,p):
    t=sum(c.values()); s=0
    for x in sorted(c):
        s+=c[x]
        if s>=p*t: return x

if __name__=='__main__':
    for naam,f in (('oud',oud),('nieuw',nieuw)):
        w=f(A); print('\n',naam)
        for i,v in w.items(): print(f'  wet {i:2}: links {v[0]:+} midden {v[1]:+} rechts {v[2]:+}')
        for k in range(1,6):
            c=verdeling(w,k); t=sum(c.values())
            print(f'  {k} wetten: laagst {min(c):+} p10 {pct(c,.1):+} mediaan {pct(c,.5):+} p90 {pct(c,.9):+} hoogst {max(c):+}'
                  f' | kost pot 10+: {100*sum(n for x,n in c.items() if x<=-10)/t:.1f}% | {t} combinaties')
    print('\nGevoeligheid, nieuw, 4 wetten: drukke tafel (alles x1,5) en rustige tafel (alles x0,5)')
    for f in (1.5,.5):
        a={k:(v if k=='families' else v*f) for k,v in A.items()}
        c=verdeling(nieuw(a),4); print(f, min(c), pct(c,.1), pct(c,.5), pct(c,.9), max(c))
