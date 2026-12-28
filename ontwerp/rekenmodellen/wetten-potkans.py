"""Kans dat de pot tekortkomt met opgetelde wetten erbij (4 spelers, 5 generaties).
Elke partij trekt 5 wetkaarten; per generatie wordt een variant
willekeurig aangenomen en telt vanaf de volgende generatie mee. Alles geschat.
Niet meegeteld: rampen, bezettingsgeld van hemellichamen (1 geld per stuk), ruil met de pot,
verlaging van het onderhoud (zoals Publieke Werken), en beschermen of herstellen door spelers."""
import csv,random,sys
D=sys.argv[1]
W={f:[int(r["waarde"]) for r in csv.DictReader(open(D+"/eventkaarten.csv")) if r["deck"]==f] for f in ("Fase I","Fase II","Fase III")}
TREK=[(5,0,0),(3,2,0),(1,3,1),(0,3,2),(0,1,4)]
NORM=[[1,1,1],[1,2,2],[1,2,3],[2,3],[]]; VEEL=[[1,1,1,1],[1,2,2,2],[2,2,3,3],[3,4,4],[]]
P=[8,8,9,10,10]; INN=[0,1,2,3,3]; PLEK=(8,5,3,2); VLOTEN=[4,5,6,8,8]
# potwaarde per wet: links, midden, rechts. 'v' = min 1 per vloot;
# 'd' = Burgerdividend: 4 geld na het onderhoud, alleen als de pot dat heeft.
# Drie wetten werken pas na het onderhoud (stap 6): Gereguleerde aanbesteding in stap 7a,
# Gemeenschappelijke productie als korting per tegel in stap 7b, Collectieve plicht in stap 8.
PLICHT=(6,0); PRODUCTIE=(9,0); AANBESTEDING=(9,1)
GEEN=None
# Potwaarde per generatie voor de lichte teksten van 27-12 (VORIG) en 28-12 (LAGER).
VORIG=[(0,4,'d'),(5,2,-2),(4,2,-1),(4,0,0),(4,0,0),(0,2,-4),(2,0,3),(0,0,0),(-2,0,-2),(2,2,0),(4,3,0)]
LAGER=[(0,4,'d'),(2,1,-2),(1,1,-1),(0,0,0),(4,0,0),(0,2,'v'),(2,0,3),(0,0,0),(-2,0,1),(2,2,0),(0,3,0)]
def partij(r,wet,miss,afk,bouw):
    d=[r.sample(W[f],len(W[f])) for f in W]; rij=r.sample(range(11),5); keus=[r.randrange(3) for _ in rij]
    pot=0;act=[1,1,1];ond=[];uit=[]
    for g in range(5):
        pot+=sum(d[i].pop() for i in range(3) for _ in range(TREK[g][i]))+miss+afk+2*INN[g]
        div=korting=bouwgeld=missiegeld=0
        if wet:
            for w,k in list(zip(rij,keus))[:g]:
                e=wet[w][k]
                if e=='d': div=4
                elif (w,k)==PRODUCTIE: korting=e
                elif (w,k)==AANBESTEDING: bouwgeld=e
                elif (w,k)==PLICHT: missiegeld=e
                else: pot+=-VLOTEN[g] if e=='v' else e
        nodig=5+P[g]+sum(act); t0=nodig-pot
        if t0>0:
            pot=0;rest=min(t0,sum(act))
            while rest>0 and act:  # §13: hoogste level dat past, anders het laagste level
                t=max([x for x in act if x<=rest],default=min(act))
                act.remove(t);ond.append(t);rest-=t
        else:
            pot-=nodig
            if pot>=div: pot-=div
            for t in sorted(ond):
                if pot>=t+2: pot-=t+2;ond.remove(t);act.append(t)
        for t in bouw[g]:
            if (act+ond).count(t)<PLEK[t-1]: act.append(t)
        pot+=bouwgeld
        for _ in range(9):
            for t in (4,3,2,1):
                if t<=g+1 and pot>=4*t-korting and (act+ond).count(t)<PLEK[t-1]: pot-=4*t-korting;act.append(t);break
            else: break
        pot+=missiegeld
        uit.append(t0>0)
    return uit
if __name__=="__main__":
    N=20000
    for nm,m,a in (("nu: vakjes 12+8, afkoop 5",20,5),("2 per vakje, afkoop 5",4,5),("2 per vakje, afkoop 2",4,2),("1 per vakje, afkoop 2",2,2)):
        for bn,b in (("gewone bouw",NORM),("veel bouw",VEEL)):
            for wn,w in (("geen wetten",GEEN),("vorige teksten",VORIG),("lagere teksten",LAGER)):
                r=random.Random(3); x=[partij(r,w,m,a,b) for _ in range(N)]
                k=[100*sum(p[g] for p in x)/N for g in range(5)]
                print(f"{nm:28}|{bn:12}|{wn:15}| gem {sum(k)/5:4.0f}% | per generatie",[round(v) for v in k])
