"""Zoekt de symbolen op de goedgekeurde kaartbeelden (OpenCV, sjablonen uit zegels/ en iconen/).

Gebruik: node iconen.js /tmp/t ; python3 zoek.py /tmp/t vondst.json 'heel/*.jpg' 'tegels/*.jpg' ...
Alle mappen samen kosten een paar minuten: draai alleen wat veranderd is. In v/ komen controlebeelden.
Daarna voegt maak.py de vondsten samen tot ../symbolen.json.
"""
import sys,glob,os,json,cv2,numpy as np
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
ZEG=['G','T','D','I','keuze','invloed','legitimiteit','materiaal','populatie','geld']
ICO='upgrade fiche engine schip vloot vizier pot achteraan vooraan anderen blijvend invloedskaart infrastructuur ruil schild snelheid raad generatie kompas diamant sleutel lamp omdraaien onderhoud reach materiaal populatie invloed legitimiteit tech geld deepspace'.split()
zt={}
for z in ZEG:
    im=cv2.imread(D+'zegels/'+z+'.png',cv2.IMREAD_UNCHANGED);a=im[...,3:]/255.;ys,xs=np.where(im[...,3]>40)
    im=(im[...,:3]*a+np.array([34,26,20])*(1-a)).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1];zt[z]=im
it={}
for i in ICO:
    im=cv2.imread(sys.argv[1]+'/'+i+'.png',0);ys,xs=np.where(im>60);it[i]=(im[ys.min():ys.max()+1,xs.min():xs.max()+1])
from multiprocessing import Pool
cv2.setNumThreads(1)
MZ=list(range(22,88,3));MI=list(range(20,64,3))
def half(t,f): return cv2.resize(t,(max(4,round(t.shape[1]*f)),max(4,round(t.shape[0]*f))),interpolation=cv2.INTER_AREA)
T=[(k,t,[m/t.shape[0] for m in MZ],True) for k,t in zt.items() if k!='geld']+[(k,t,[m/96 for m in MI],False) for k,t in it.items()]
PLAT={'materiaal','populatie','invloed','legitimiteit','tech','geld','deepspace'}
def goud(m,x,y,r):
    k=np.zeros_like(m);cv2.circle(k,(int(x),int(y)),int(r*.9),255,-1);return m[k>0].mean()>140
_v=it['vizier'];_r=_v.copy();cv2.circle(_r,(_r.shape[1]//2,_r.shape[0]//2),int(_r.shape[0]*.3),0,-1);T.append(('vizier',_r,[m/96 for m in MI],False))
def munten(im):
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);m=cv2.inRange(hsv,(10,55,95),(34,255,255))
    uit=[];cs,h=cv2.findContours(m,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)
    for c in cs:
        (x,y),r=cv2.minEnclosingCircle(c)
        if 11<=r<=40 and cv2.contourArea(c)>.84*3.1416*r*r and goud(m,x,y,r): uit.append((1.0,'geld',int(x-r),int(y-r),int(2*r),int(2*r)))
    return uit
def een(f):
    im=cv2.imread(f);g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);h=half(im,.5);hg=cv2.cvtColor(h,cv2.COLOR_BGR2GRAY);r=munten(im)
    ik='invloed/' in f;ev='gebeurt' in f
    for k,t,fs,kl in T:
        if k in PLAT and not kl and not ev: continue
        cand=[]
        for s in fs:
            tt=half(t,s*.5)
            if min(tt.shape[:2])<5: continue
            q=cv2.matchTemplate(h if kl else hg,tt,cv2.TM_CCOEFF_NORMED);q=q if kl else np.abs(q)
            for y,x in zip(*np.where(q>(.55 if k=='vizier' else .6 if ik and kl else .68))): cand.append((q[y,x],x*2,y*2,s))
        cand.sort(reverse=True);gez=[]
        for q,x,y,s in cand:
            if any(abs(x-a)<10 and abs(y-b)<10 for a,b in gez): continue
            gez.append((x,y))
            if len(gez)>25: break
            best=(0,)
            for s2 in np.linspace(s*.88,s*1.12,9):
                tt=half(t,s2);a,b=max(0,y-7),max(0,x-7);w=(im if kl else g)[a:y+tt.shape[0]+8,b:x+tt.shape[1]+8]
                if w.shape[0]<tt.shape[0] or w.shape[1]<tt.shape[1]: continue
                qq=cv2.matchTemplate(w,tt,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(qq if kl else np.abs(qq))
                if v>best[0]: best=(v,k,b+p[0],a+p[1],tt.shape[1],tt.shape[0])
            if best[0]>({'vizier':.6,'populatie':.76}.get(k,.64 if ik else .79) if kl or k=='vizier' else .87): r.append(best)
    r.sort(reverse=True);uit=[]
    for q in r:
        cx,cy=q[2]+q[4]/2,q[3]+q[5]/2
        if all(abs(cx-(u[2]+u[4]/2))>max(q[4],u[4])*.5 or abs(cy-(u[3]+u[5]/2))>max(q[5],u[5])*.5 for u in uit): uit.append(q)
    H,W=im.shape[:2]
    for s,k,x,y,w,hh in uit:
        cv2.rectangle(im,(x,y),(x+w,y+hh),(0,255,0),1);cv2.putText(im,f'{k} {s:.2f}',(x,y-2),0,.42,(0,255,255),1)
    n=f.replace(D,'');cv2.imwrite('v/'+n.replace('/','_'),im)
    return n,[[k,round(x/W,4),round(y/H,4),round(w/W,4),round(hh/H,4),round(float(s),2)] for s,k,x,y,w,hh in uit]
if __name__=='__main__':
    os.makedirs('v',exist_ok=True);fs=[f for d in sys.argv[3:] for f in sorted(glob.glob(D+d))]
    with Pool(4) as p: r=dict(p.imap_unordered(een,fs))
    json.dump(r,open(sys.argv[2],'w'));print(len(r),sum(map(len,r.values())))
