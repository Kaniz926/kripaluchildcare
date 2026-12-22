"""Generates src/shapes.js: evenly spaced beads on six shapes. Run: python3 tools/make_shapes.py"""
import numpy as np, base64
from scipy.spatial import cKDTree
rng=np.random.default_rng(7); N=9000
A=np.array
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cap(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1)
    return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def spline(pts,n=10):
    P=A(pts,float); P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for i in range(1,len(P)-2):
        for t in np.arange(n)/n:
            a,b,c,d=P[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return A(o+[P[-2]])
def tube(p,pts,n=8):           # pts: x,y,z,r
    S=spline(pts,n); d=np.full(len(p),9.)
    for a,b in zip(S[:-1],S[1:]): d=np.minimum(d,cap(p,a[:3],b[:3],a[3],b[3]))
    return d
def ell(p,c,r):
    q=(p-A(c))/A(r); k=np.linalg.norm(q,axis=1); g=np.linalg.norm(q/A(r),axis=1)+1e-9
    return k*(k-1)/g
def curve(p,pts,n=14):
    S=spline(pts,n); d,i=cKDTree(S[:,:3]).query(p); return d,i/len(S)

# ---- heart
H_ao=[(.05,.55,.05,.24),(-.05,1.0,.08,.23),(.1,1.38,.0,.22),(.45,1.45,-.15,.2),(.68,1.15,-.3,.18),(.7,.8,-.42,.17)]
H_br=[[(-.02,1.4,.0,.09),(-.12,1.82,.04,.08)],[(.2,1.5,-.05,.08),(.2,1.9,-.03,.07)],[(.42,1.5,-.13,.08),(.52,1.88,-.13,.07)]]
H_pa=[(.22,.45,.42,.22),(.3,.85,.38,.2),(.5,1.02,.14,.16),(.95,1.08,.0,.13)]
H_v=[[(-.62,.4,.0,.17),(-.6,1.0,.0,.16),(-.56,1.55,.02,.15)],[(-.55,.1,-.2,.16),(-.55,-.72,-.2,.14)]]
def heart(p):
    m=smin(cap(p,(.12,.12,0),(.48,-1.02,.2),.74,.24),cap(p,(-.32,.12,.26),(.22,-.72,.3),.5,.26),.18)
    m=smin(m,ell(p,(-.62,.42,.05),(.36,.42,.36)),.14); m=smin(m,ell(p,(.62,.55,-.1),(.32,.28,.34)),.12)
    v=tube(p,H_ao)
    for b in H_br: v=smin(v,tube(p,b,3),.05)
    for b in [H_pa]+H_v: v=np.minimum(v,tube(p,b))
    return smin(m,v,.07)
C=[[(.3,.5,.75),(.22,.1,.85),(.28,-.3,.75),(.42,-.75,.55),(.5,-1.1,.4)],[(.25,.1,.85),(.55,-.15,.7),(.72,-.5,.45)],[(.24,-.1,.82),(-.02,-.35,.75),(-.08,-.62,.55)],[(-.2,.5,.72),(-.55,.15,.62),(-.62,-.15,.4),(-.4,-.5,.3)]]
def heartT(p):
    t=.16*np.sin(p[:,1]*3+p[:,0]*2)+.16
    blue=np.minimum(np.minimum(tube(p,H_pa),tube(p,H_v[0])),tube(p,H_v[1]))
    body=np.min([cap(p,(.12,.12,0),(.48,-1.02,.2),.74,.24),cap(p,(-.32,.12,.26),(.22,-.72,.3),.5,.26),ell(p,(-.62,.42,.05),(.36,.42,.36)),tube(p,H_ao)],0)
    t[(blue<.03)&(body>.05)]=2
    for c in C:
        d,_=curve(p,c); t[(d<.1)&(p[:,2]>.1)]=1
    ao=np.minimum(tube(p,H_ao),np.min([tube(p,b,3) for b in H_br],0)); t[(ao<.03)&(p[:,1]>.72)&(blue>.02)]=.62
    return t
# ---- lungs
TR=[(0,1.75,0,.14),(0,1.2,0,.14),(0,.72,-.02,.14)]
BR=[[(0,.76,-.02,.12),(-.3,.5,0,.11),(-.6,.32,0,.1)],[(0,.76,-.02,.12),(.3,.48,0,.1),(.6,.28,0,.09)]]
def lobe(p,s):
    q=p.copy(); q[:,0]=q[:,0]*s
    y=q[:,1]; q[:,0]+=.16*np.clip(y,-1,1.2)            # lean in at the top
    w=1-.3*np.clip((y+.1)/1.2,0,1)
    d=ell(q/np.stack([w,np.ones_like(w),w],1),(.84,-.1,0),(.6,1.22,.56))*.75
    d=np.maximum(d,.24-q[:,0]+.1*np.clip(y,0,1)*0)
    d=np.maximum(d,1.5-np.linalg.norm(q-A((.62,-2.42,0)),axis=1))
    if s>0: d=-smin(-d,np.linalg.norm(p-A((.12,-.55,.35)),axis=1)-.42,.08)
    return d
def lungs(p):
    a=np.minimum(lobe(p,1),lobe(p,-1)); return np.minimum(a,np.minimum(tube(p,TR),np.minimum(tube(p,BR[0]),tube(p,BR[1]))))
def lungsT(p):
    t=.3+.3*np.sin(p[:,1]*2.2+1)
    f=np.abs(p[:,1]+.1-.75*(np.abs(p[:,0])-.8)); t[f<.05]=1.35
    g=np.abs(p[:,1]-.42+.12*np.abs(p[:,0])); t[(g<.045)&(p[:,0]<0)&(p[:,2]>0)]=1.35
    w=np.minimum(tube(p,TR),np.minimum(tube(p,BR[0]),tube(p,BR[1])))<.03
    t[w]=np.where(np.sin(p[w,1]*38)>-.1,2,1.5); return t
# ---- teddy bear
def teddy(p):
    q=p.copy(); q[:,0]=np.abs(q[:,0])
    m=smin(ell(p,(0,.85,0),(.8,.7,.68)),ell(q,(.6,1.42,-.02),(.29,.29,.17)),.06)
    m=smin(m,ell(p,(0,.64,.55),(.36,.27,.27)),.05); b=ell(p,(0,-.45,0),(.72,.82,.62))
    b=smin(b,cap(q,(.4,-1.0,.2),(.62,-1.14,.8),.31,.31),.08)
    b=smin(b,cap(p,(.58,0,.1),(.86,-.62,.36),.24,.23),.06); b=smin(b,cap(p,(-.58,0,.1),(-1.24,.5,.28),.23,.24),.06)
    m=smin(m,b,.05); m=np.minimum(m,np.minimum(ell(p,(0,.78,.8),(.15,.1,.09)),ell(q,(.3,1.0,.6),(.11,.12,.1))))
    return np.minimum(m,np.minimum(ell(q,(.24,.12,.66),(.23,.17,.12)),ell(p,(0,.12,.7),(.09,.1,.1))))
def teddyT(p):
    q=p.copy(); q[:,0]=np.abs(q[:,0]); t=np.zeros(len(p))
    t[ell(p,(0,.64,.55),(.36,.27,.27))<.02]=1; t[(ell(q,(.6,1.42,.17),(.17,.17,.1))<.02)]=1
    t[(ell(p,(0,-.45,.5),(.46,.5,.3))<.02)&(p[:,2]>.3)]=1; t[(q[:,0]>.35)&(p[:,2]>1.02)&(p[:,1]<-.8)]=1
    mouth=np.abs(p[:,1]-(.53+.9*p[:,0]**2)); t[(mouth<.024)&(q[:,0]<.2)&(p[:,2]>.6)]=2; t[(q[:,0]<.022)&(p[:,1]>.53)&(p[:,1]<.72)&(p[:,2]>.7)]=2
    t[np.minimum(ell(p,(0,.78,.8),(.15,.1,.09)),ell(q,(.3,1.0,.6),(.11,.12,.1)))<.015]=2
    for x in(-.33,.27): t[np.linalg.norm((p-A((x,1.05,.69)))[:,:2],axis=1)<np.where(p[:,2]>.5,.034,0)]=1
    t[np.linalg.norm((p-A((-.05,.82,.88)))[:,:2],axis=1)<np.where(p[:,2]>.8,.03,0)]=1
    t[np.minimum(ell(q,(.24,.12,.66),(.23,.17,.12)),ell(p,(0,.12,.7),(.09,.1,.1)))<.02]=3; return t
# ---- newborn feet, soles facing us
TOES=[(.27,1.16,.05,.215),(.58,1.2,.05,.145),(.79,1.09,.04,.13),(.96,.93,.02,.12),(1.09,.73,0,.108)]
def feetq(p):
    q=p.copy(); q[:,0]=np.abs(q[:,0])-.06; c,s=np.cos(.1),np.sin(.1); return np.stack([q[:,0]*c-q[:,1]*s,q[:,0]*s+q[:,1]*c,q[:,2]],1)
def feet(p):
    q=feetq(p); m=smin(ell(q,(.5,-.95,0),(.36,.42,.34)),ell(q,(.6,-.25,-.04),(.33,.75,.26)),.2)
    m=smin(m,ell(q,(.6,.45,.02),(.52,.46,.32)),.2)
    for x,y,z,r in TOES: m=smin(m,np.linalg.norm(q-A((x,y,z)),axis=1)-r,.03)
    return m
def feetT(p):
    q=feetq(p); f=p[:,2]>.05; t=.12+.12*np.sin(q[:,1]*3)
    d=np.min([np.linalg.norm((q-A((x,y,z)))[:,:2],axis=1)-r*.72 for x,y,z,r in TOES],0)
    t[f&(d<0)]=1; t[f&(np.hypot((q[:,0]-.5)/.25,(q[:,1]+.98)/.29)<1)]=1; t[f&(np.hypot((q[:,0]-.6)/.4,(q[:,1]-.5)/.27)<1)]=1; return t
# ---- giraffe calf
def giraffe(p):
    q=p.copy(); q[:,2]=np.abs(q[:,2])
    m=smin(ell(p,(-.3,-.42,0),(.66,.44,.38)),cap(p,(.12,-.25,0),(.5,.98,0),.31,.19),.16)
    for x,k in((-.68,-.06),(.12,.05)): m=smin(m,cap(q,(x,-.6,.2),(x+k,-1.68,.22),.17,.125),.08)
    h=smin(cap(p,(.5,1.2,0),(1.0,1.02,0),.265,.185),cap(p,(.5,1.0,0),(.5,1.2,0),.19,.22),.06)
    h=smin(h,ell(q,(.36,1.36,.32),(.1,.12,.2)),.04); h=smin(h,cap(q,(.48,1.4,.11),(.42,1.72,.13),.055,.05),.03); h=np.minimum(h,np.linalg.norm(q-A((.42,1.76,.13)),axis=1)-.09)
    h=np.minimum(h,np.linalg.norm(q-A((.68,1.27,.225)),axis=1)-.07)
    return np.minimum(smin(m,h,.06),tube(p,[(-.9,-.3,0,.06),(-1.1,-.5,0,.05),(-1.14,-.85,0,.05),(-1.14,-1.0,0,.1)]))
GC=np.random.default_rng(3).uniform((-1.1,-1.3,-.5),(.9,1.3,.5),(150,3))
def giraffeT(p):
    q=p.copy(); q[:,2]=np.abs(q[:,2]); d,_=cKDTree(GC).query(p,k=2); t=np.where(d[:,1]-d[:,0]>.075,1.,0.)
    t[p[:,1]<-1.2]=0; t[(p[:,1]>1.0)&(p[:,0]>.3)]=0; t[p[:,1]<-1.64]=2
    t[(p[:,0]>.93)]=3; t[ell(q,(.36,1.36,.32),(.1,.12,.2))<-.0]=3
    t[(np.linalg.norm(q-A((.42,1.76,.13)),axis=1)<.12)|(np.linalg.norm(q-A((.68,1.27,.225)),axis=1)<.09)]=2
    t[(p[:,0]<-1.0)&(p[:,1]<-.88)]=2; t[(np.linalg.norm(q-A((1.16,1.06,.08)),axis=1)<.05)]=2
    n=(p[:,1]+.25)/1.23; t[(n>.12)&(n<1.1)&(np.abs(p[:,2])<.07)&(p[:,0]<.12+.38*n-.12)]=2; return t
# ---- stethoscope
S1=[(-.62,1.62,.1,.055),(-.74,1.3,.05,.055),(-.62,.8,0,.055),(-.3,.4,0,.06),(0,.2,0,.09)]
S2=[(-x,y,z,r) for x,y,z,r in S1]
S3=[(0,.2,0,.1),(0,-.3,.02,.1),(-.18,-.9,.05,.1),(-.62,-1.3,.05,.1),(-1.0,-.95,.05,.1),(-.95,-.4,.05,.1),(-.72,-.02,.05,.1)] 
S3=[(0,.2,0,.1),(.02,-.35,.02,.1),(-.22,-.95,.05,.1),(-.72,-1.2,.05,.1),(-1.08,-.8,.05,.1),(-1.06,-.2,.05,.1),(-1.0,.12,.1,.1)]
def disc(p,c,r,h):
    q=p-A(c); a=np.linalg.norm(q[:,:2],axis=1)-r+.05; b=np.abs(q[:,2])-h+.05
    return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a,0),np.maximum(b,0))-.05
S3=[(0,.2,0,.1),(0,-.35,.02,.1),(.1,-.95,.05,.1),(.55,-1.32,.05,.1),(1.02,-1.05,.05,.1),(1.12,-.55,.05,.1),(1.02,-.3,.1,.1)]
def steth(p):
    d=np.minimum(np.minimum(tube(p,S1),tube(p,S2)),tube(p,S3))
    for s in(-1,1): d=np.minimum(d,ell(p,(s*.58,1.68,.1),(.11,.13,.11)))
    d=np.minimum(d,disc(p,(.95,.12,.12),.46,.09)); return np.minimum(d,disc(p,(.95,.12,.24),.34,.07))
def stethT(p):
    t=np.full(len(p),.0); m=np.minimum(tube(p,S1),tube(p,S2))<.03; t[m&(p[:,1]>.45)]=1
    for s in(-1,1): t[ell(p,(s*.58,1.68,.1),(.11,.13,.11))<.02]=2
    k=np.minimum(disc(p,(.95,.12,.12),.46,.09),disc(p,(.95,.12,.24),.34,.07))<.03; t[k]=1
    r=np.hypot(p[:,0]-.95,p[:,1]-.12); t[k&(r<.3)&(p[:,2]>.2)]=2; return t

def sample(f,T):
    p=rng.uniform((-1.8,-1.9,-1.4),(1.8,2.1,1.4),(2600000,3)); p=p[np.abs(f(p))<.09]
    e=.004
    for _ in range(6):
        d=f(p); g=np.stack([f(p+A(v)*e)-d for v in np.eye(3)],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-9
        p=p-np.clip(d,-.06,.06)[:,None]*g*.9
    p=p[np.abs(f(p))<.006]; p=p[rng.permutation(len(p))][:150000]
    tr=cKDTree(p)
    def pick(r):
        nb=tr.query_ball_point(p,r,return_sorted=False); dead=np.zeros(len(p),bool); k=[]
        for i in range(len(p)):
            if not dead[i]: k.append(i); dead[nb[i]]=True
        return k
    lo,hi=.012,.13
    for _ in range(9):
        r=(lo+hi)/2; k=pick(r)
        if len(k)>N: lo=r
        else: hi=r
    k=pick(hi); print(f.__name__,len(p),len(k),round(hi,4))
    q=p[k]; s=np.full(len(q),hi*.8)*rng.uniform(.9,1.08,len(q)); t=T(q)
    ex=N-len(q); j=rng.integers(0,len(q),ex); q=np.vstack([q,q[j]*.97]); s=np.r_[s,np.full(ex,hi*.4)]; t=np.r_[t,t[j]]
    o=np.argsort(q[:,1]+rng.normal(0,.12,N)); return q[o],s[o],t[o]
out=[]
for f,T in((teddy,teddyT),(feet,feetT),(heart,heartT),(lungs,lungsT),(giraffe,giraffeT),(steth,stethT)):
    q,s,t=sample(f,T); q=q-A((0,(q[:,1].max()+q[:,1].min())/2,0))
    out.append(np.c_[q*12000,s*200000,t*10000].round().astype('<i2'))
b=base64.b64encode(np.stack(out).tobytes()).decode()
open('src/shapes.js','w').write(f"// Generated by tools/make_shapes.py. x,y,z,size,tone per bead, 6 shapes.\nexport const COUNT={N}\nexport const DATA='{b}'\n")
