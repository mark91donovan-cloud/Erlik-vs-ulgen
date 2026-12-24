# Yontma araci: isaretli uzaklik alani -> az ucgen + elle boyanmis gibi doku
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.spatial.transform import Rotation as R
from skimage.measure import marching_cubes
import fast_simplification as fs, xatlas
F=np.float32
rng=np.random.default_rng(7);G=rng.random((32,32,32)).astype(F)
def ns(p,s=1.,o=0.):
    q=(p*np.asarray(s,F)+o).T;return map_coordinates(G,q,order=1,mode='grid-wrap',prefilter=False)
def fbm(p,s,n=3):
    a=0;w=.5;t=0
    for i in range(n):a=a+w*ns(p,np.asarray(s)*2**i,i*7.3);t+=w;w*=.5
    return a/t
def rot(p,c,e):
    q=p-np.asarray(c,F)
    if e is None:return q
    return q@R.from_euler('xyz',e,degrees=True).as_matrix().astype(F)
L=lambda q:np.sqrt((q*q).sum(1))
def ell(c,r,e=None):
    r=np.asarray(r,F)
    def f(p):
        q=rot(p,c,e);a=L(q/r);b=L(q/(r*r));return a*(a-1)/np.maximum(b,1e-6)
    return f
def cap(a,b,ra,rb=None):
    a=np.asarray(a,F);b=np.asarray(b,F);rb=ra if rb is None else rb
    def f(p):
        pa=p-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1);return L(pa-h[:,None]*ba)-(ra+(rb-ra)*h)
    return f
def box(c,h,e=None,r=.02):
    h=np.asarray(h,F)-r
    def f(p):
        q=np.abs(rot(p,c,e))-h;return L(np.maximum(q,0))+np.minimum(q.max(1),0)-r
    return f
def sil(c,r,h,e=None,rd=.01,rx=1.,r2=None):  # silindir (y ekseni), r2 = ust yaricap
    def f(p):
        q=rot(p,c,e);R0=r if r2 is None else r+(r2-r)*np.clip((q[:,1]+h)/(2*h),0,1)
        d=np.stack([np.hypot(q[:,0]/rx,q[:,2])-R0+rd,np.abs(q[:,1])-h+rd],1)
        return L(np.maximum(d,0))+np.minimum(d.max(1),0)-rd
    return f
def tor(c,RR,r,e=None,sx=1.,sz=1.,yas=1.):
    def f(p):
        q=rot(p,c,e);return np.hypot(np.hypot(q[:,0]/sx,q[:,2]/sz)-RR,q[:,1]/yas)*min(1,yas)-r
    return f
def etek(y0,y1,r0,r1,ax,az,kal=.022,kiv=.02,n=9,yarik=0,c=(0,0)):  # etek/pelerin: y0 ust, y1 alt
    def f(p):
        x=(p[:,0]-c[0])/ax;z=(p[:,2]-c[1])/az;t=np.clip((y0-p[:,1])/(y0-y1),0,1);a=np.arctan2(x,z)
        rr=r0+(r1-r0)*t**.85+np.sin(a*n+1)*kiv*t+np.sin(a*(n*2-1))*kiv*.35*t
        d=np.abs(np.hypot(x,z)-rr)-kal;d=np.maximum(d,np.maximum(p[:,1]-y0,y1+np.sin(a*5)*.02-p[:,1]))
        if yarik:d=np.maximum(d,(yarik*t-np.abs(a))*rr)
        return d*.72
    return f
def kes(f,n,o):  # duzlemle kes: n.p<o kalir
    n=np.asarray(n,F);n=n/np.linalg.norm(n);return lambda p:np.maximum(f(p),p@n-o)
def eksi(f,g):return lambda p:np.maximum(f(p),-g(p))
def kab(f,dis):return lambda p:f(p)-dis(p)
def ayna(f):
    def g(p):q=p.copy();q[:,0]=np.abs(q[:,0]);return f(q)
    return g
def tuy(a=.02,s=(38,9,38)):return lambda p:(ns(p,s)*.7+ns(p,np.asarray(s)*2.1,3)*.3-.35)*a*2
def kum(p,ys,c,kx,ky):  # lamel zirh: (kabartma, kenar)
    ang=np.arctan2(p[:,0]-c[0],p[:,2]-c[1]);v=p[:,1]*ky;i=np.floor(v);u=ang*kx+.5*(i%2);fu=u-np.floor(u)-.5;fv=v-i
    e=np.maximum(np.abs(fu)*2,np.abs(fv-.5)*1.5);return (1-fv)*.6+(1-np.clip((np.abs(fu)*2-.72)/.2,0,1))*.4,np.clip((np.abs(fu)*2-.74)/.16,0,1),fv,fu
def lam(c=(0,0),kx=5,ky=13,a=.016):return lambda p:kum(p,None,c,kx,ky)[0]*a
# parca = [(kume_k,[(f,mat),...]),...]
def deger(P,p):
    D=None;M=None
    for k,g in P:
        d=None;m=None;bd=None
        for f,mt in g:
            x=f(p)
            if d is None:d=x;bd=x;m=np.full(len(p),mt,np.int16)
            else:
                m=np.where(x<bd,mt,m);bd=np.minimum(bd,x)
                if k>0:h=np.maximum(k-np.abs(d-x),0)/k;d=np.minimum(d,x)-h*h*k*.25
                else:d=np.minimum(d,x)
        if D is None:D=d;M=m
        else:M=np.where(d<D,m,M);D=np.minimum(D,d)
    return D,M
def nrm(P,p,e=.006):
    k=np.array([[1,-1,-1],[-1,-1,1],[-1,1,-1],[1,1,1]],F);n=sum(v*deger(P,p+v*e)[0][:,None] for v in k);return n/np.maximum(L(n),1e-9)[:,None]
def orgu(P,lo,hi,h,hedef):
    lo=np.asarray(lo,F);hi=np.asarray(hi,F);n=np.ceil((hi-lo)/h).astype(int)+1;v=np.empty(n,F)
    yz=np.stack(np.meshgrid(np.arange(n[1]),np.arange(n[2]),indexing='ij'),-1).reshape(-1,2)
    B=8
    for i in range(0,n[0],B):
        xs=np.arange(i,min(n[0],i+B));q=np.empty((len(xs)*len(yz),3),F);q[:,0]=np.repeat(xs,len(yz));q[:,1:]=np.tile(yz,(len(xs),1))
        v[i:i+B]=deger(P,q*h+lo)[0].reshape(len(xs),n[1],n[2])
    v[[0,-1]]=np.maximum(v[[0,-1]],h);v[:,[0,-1]]=np.maximum(v[:,[0,-1]],h);v[:,:,[0,-1]]=np.maximum(v[:,:,[0,-1]],h)
    V,T,_,_=marching_cubes(v,0,spacing=(h,)*3);V=V.astype(F)+lo;T=T.copy()
    if len(T)>hedef:V,T=fs.simplify(V,T.astype(np.uint32),target_count=hedef,agg=6)
    V=V.astype(F)
    d=deger(P,V)[0];V=V-nrm(P,V)*np.clip(d,-h,h)[:,None]
    a=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);T=T[L(a)>1e-9]
    return V,T.astype(np.uint32)
