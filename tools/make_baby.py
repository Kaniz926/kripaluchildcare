"""Smooth 3D baby, one mesh per moving part, each with its joint at the origin."""
import numpy as np, base64, json
from skimage.measure import marching_cubes
import fast_simplification as fs
A=np.array
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def cap(p,a,b,ra,rb):
    a,b=A(a,float),A(b,float); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
def ell(p,c,r):
    q=(p-A(c))/A(r); k=np.linalg.norm(q,axis=1); g=np.linalg.norm(q/A(r),axis=1)+1e-9; return k*(k-1)/g
def sph(p,c,r): return np.linalg.norm(p-A(c),axis=1)-r
def ab(p): q=p.copy(); q[:,0]=np.abs(q[:,0]); return q
hexc=lambda h: A([int(h[i:i+2],16) for i in(1,3,5)],float)
SKIN,BLUSH,LIP,MOUTH,HAIR,CLOTH=map(hexc,('#dfa075','#ea7a66','#cf5f55','#8c1f35','#3a2219','#ffffff'))
def head0(p):
    q=ab(p); d=smin(ell(p,(0,.88,-.05),(.79,.75,.78)),ell(p,(0,.5,.13),(.66,.47,.58)),.22)
    d=smin(d,ell(q,(.37,.44,.37),(.27,.235,.25)),.13); d=smin(d,ell(p,(0,.17,.42),(.19,.12,.17)),.12)
    e=smax(ell(q,(.8,.64,-.06),(.115,.2,.15)),-ell(q,(.9,.65,.03),(.075,.12,.09)),.03); d=smin(d,e,.05)
    d=smin(d,ell(p,(0,.565,.745),(.1,.078,.085)),.06); d=smin(d,ell(q,(.065,.55,.71),(.05,.045,.05)),.04)
    return smax(d,-ell(q,(.3,.72,.83),(.17,.15,.12)),.1)
def smile(p):
    x,y=p[:,0],p[:,1]; return np.maximum(y-(.372+.75*x*x),(.225+2.6*x*x)-y)
def head(p):
    h=head0(p); c=np.maximum(np.maximum(smile(p),-(h+.15)),.3-p[:,2]); return smax(h,-c,.018)
def headC(p):
    q=ab(p); h=head0(p); s=smile(p); c=np.repeat(SKIN[None],len(p),0)
    def mix(col,w): nonlocal c; w=np.clip(w,0,1)[:,None]; c=c*(1-w)+col*w
    f=p[:,2]>.2
    mix(BLUSH,f*.75*np.exp(-((q[:,0]-.43)/.17)**2-((p[:,1]-.44)/.13)**2)); mix(BLUSH,f*.35*np.exp(-(p[:,0]/.12)**2-((p[:,1]-.56)/.09)**2)); mix(BLUSH,.45*np.clip((q[:,0]-.76)/.1,0,1))
    mix(LIP,(p[:,2]>.4)*np.exp(-(np.maximum(s,0)/.028)**2)*.85); mix(MOUTH,(p[:,2]>.3)*np.clip(-(h+.025)/.03,0,1))
    line=1.22+.05*np.cos(p[:,0]*7)-.75*np.clip(.1-p[:,2],0,.75); mix(HAIR,np.clip((p[:,1]-line)/.12+.3,0,1)*.93*(q[:,0]<.84)); return c
def torso(p):
    d=smin(ell(p,(0,-.08,0),(.5,.6,.43)),ell(p,(0,-.24,.07),(.53,.45,.46)),.12); d=smin(d,cap(ab(p),(0,.3,0),(.33,.3,0),.2,.19),.14)
    q=ab(p); d=smin(d,cap(q,(.1,-.45,.05),(.3,-.45,.16),.27,.25),.1); f=.012*np.sin(p[:,1]*17+3*np.abs(p[:,0]))*np.clip(np.abs(p[:,0])*2.4-.3,0,1); return d+f
def upper(p): return smin(cap(p,(0,.02,0),(0,-.33,0),.2,.165),ell(p,(0,-.35,0),(.185,.05,.185)),.02)
def fore(p):   # palm faces +z
    d=smin(cap(p,(0,.06,0),(0,-.24,0),.128,.1),ell(p,(0,-.12,0),(.135,.14,.135)),.06); d=smin(d,ell(p,(0,-.4,0),(.125,.14,.085)),.05)
    for x,l in((-.085,.1),(-.03,.13),(.028,.125),(.08,.095)): d=smin(d,cap(p,(x*.85,-.47,.0),(x*1.3,-.5-l*.75,.035),.041,.037),.016)
    return smin(d,cap(p,(.09,-.36,.03),(.175,-.44,.07),.048,.041),.025)
def foreC(p): 
    c=np.repeat(SKIN[None],len(p),0); w=(np.clip((-p[:,1]-.5)/.12,0,1)*.4)[:,None]; return c*(1-w)+BLUSH*w
def thigh(p): return smin(cap(p,(0,0,-.02),(0,0,.42),.255,.2),ell(p,(0,0,.44),(.215,.215,.05)),.02)
def shin(p):
    d=smin(cap(p,(0,0,-.04),(0,-.03,.3),.165,.115),ell(p,(0,0,.14),(.165,.165,.15)),.06); d=smin(d,ell(p,(0,-.03,.42),(.115,.12,.12)),.06); d=smin(d,ell(p,(0,.13,.45),(.135,.22,.1)),.07)
    for x,y,r in((-.082,.345,.062),(-.018,.365,.05),(.036,.355,.045),(.083,.33,.042),(.12,.295,.037)): d=smin(d,sph(p,(x,y,.46),r),.02)
    return d
def shinC(p):
    c=np.repeat(SKIN[None],len(p),0); w=((p[:,2]>.5)*.5*np.exp(-(p[:,0]/.09)**2)*np.maximum(np.exp(-((p[:,1]-.24)/.07)**2),np.exp(-((p[:,1]+.02)/.07)**2))+.35*(p[:,1]>.31))[:,None]; w=np.clip(w,0,1); return c*(1-w)+BLUSH*w
def tuft(p): return smin(cap(p,(0,0,0),(.03,.17,.05),.075,.05),cap(p,(.03,.17,.05),(.12,.23,.12),.05,.018),.04)
def heart(p):
    x,y=p[:,0]/.15,p[:,1]/.15+.12; s=(x*x+y*y-1); f=s**3-x*x*y**3; r=np.cbrt(f); return np.maximum(r*.06,np.abs(p[:,2])-.03)+.0
P={'head':(head,headC,.016,(-1,-.15,-.95),(1,1.75,1),.42),'torso':(torso,None,.024,(-.75,-.85,-.65),(.75,.65,.7),.35),'upper':(upper,None,.02,(-.3,-.5,-.3),(.3,.3,.3),.35),'fore':(fore,foreC,.0125,(-.25,-.72,-.2),(.28,.25,.2),.4),'thigh':(thigh,None,.022,(-.35,-.35,-.35),(.35,.35,.6),.35),'shin':(shin,shinC,.0145,(-.25,-.25,-.28),(.25,.48,.65),.4)}
out={}
for n,(f,c,h,lo,hi,keep) in P.items():
    ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); v,t,_,_=marching_cubes(f(G.reshape(-1,3).astype(float)).reshape(G.shape[:3]),0); v=v*h+A(lo)
    t=t[:,::-1]; v,t=fs.simplify(v.astype('f4'),t.astype('i4'),1-keep); v=v.astype(float)
    e=.004; N=np.stack([f(v+A(k)*e)-f(v-A(k)*e) for k in np.eye(3)],1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    tri=v[t]; fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); 
    if (fn*N[t[:,0]]).sum()<0: t=t[:,::-1]
    col=(c(v) if c else np.repeat(CLOTH[None],len(v),0)); assert len(v)<65536
    b=lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    out[n]=dict(p=b((v*16000).round().astype('<i2')),n=b((N*127).round().astype('i1')),c=b(col.round().astype('u1')),i=b(t.astype('<u2'))); print(n,len(v),len(t))
# short baby hair: root, direction, length
rng=np.random.default_rng(4); u=rng.normal(size=(110000,3)); u/=np.linalg.norm(u,axis=1)[:,None]; r=np.zeros(len(u)); c0=A((0,.85,-.05))
for _ in range(40): r+=np.clip(-head0(c0+u*r[:,None]),-.2,.2)*.9
v=c0+u*r[:,None]; line=1.24+.05*np.cos(v[:,0]*7)-.75*np.clip(.1-v[:,2],0,.75); v=v[(v[:,1]>line+rng.uniform(-.02,.05,len(v)))&(np.abs(v[:,0])<.8)][:9000]
e=.004; N=np.stack([head0(v+A(k)*e)-head0(v-A(k)*e) for k in np.eye(3)],1); N/=np.linalg.norm(N,axis=1)[:,None]
cr=A((.12,1.62,-.18)); d=v-cr; d-=(d*N).sum(1)[:,None]*N; d/=np.linalg.norm(d,axis=1)[:,None]+1e-6; sw=np.cross(N,d); D=d+.45*sw+.2*N+rng.normal(0,.07,d.shape); D/=np.linalg.norm(D,axis=1)[:,None]
out['hair']=base64.b64encode(np.c_[v,D,rng.uniform(.07,.15,len(v))].__mul__(16000).round().astype('<i2').tobytes()).decode(); print('hair',len(v))
open('src/babyMesh.js','w').write('// Generated by tools/make_baby.py\nexport default '+json.dumps(out,separators=(',',':'))+'\n')
