# Kart tarzı sancak, direk ve arma çizimi: maske + pah + ışık + boya fırçası (Kuwahara). hazirla.py kullanır.
import numpy as np,json
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
W,H=1100,680
def kuw(a,r=4):
  a=a.astype(np.float32);k=r+1;m=[];v=[]
  o=[(-(r//2),-(r//2)),(-(r//2),r//2),(r//2,-(r//2)),(r//2,r//2)]
  M=np.stack([N.uniform_filter(a[...,c],k) for c in range(3)],-1);S=sum(N.uniform_filter(a[...,c]**2,k)-M[...,c]**2 for c in range(3))
  L=[(np.roll(M,q,(0,1)),np.roll(S,q,(0,1))) for q in o];V=np.stack([x[1] for x in L]);i=V.argmin(0);return np.take_along_axis(np.stack([x[0] for x in L]),i[None,...,None],0)[0]
def gur(s,h,w,o=5,seed=3):
  R=np.random.default_rng(seed);a=np.zeros((h,w));t=0
  for i in range(o):
    n=N.zoom(R.random((3*2**i+2,4*2**i+2)),(h/(3*2**i+2)+.01,w/(4*2**i+2)+.01),order=3)[:h,:w];a+=n*.55**i;t+=.55**i
  return a/t
G=gur(0,H,W);G2=gur(0,H,W,6,9)
hx=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)/255
def pah(m,b,sert=1.):
  d=N.distance_transform_edt(m>.5);h=np.clip(d/b,0,1)*b;h=N.gaussian_filter(h,1.6)+G2*3.5;gy,gx=np.gradient(h);n=np.stack([-gx,-gy,np.full_like(gx,.9/sert)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);L=np.array([-.55,-.62,.56]);return (n@L),d
def malz(c,m,b,sert=1.,parlak=.5):
  l,d=pah(m,b,sert);c=hx(c);k=np.clip(l,0,1)[...,None];go=c*.3+np.array([.05,.012,.045]);ac=c*.86+np.array([.13,.11,.07]);r=go+(ac-go)*np.clip(k*1.25,0,1);r+=np.clip((l-.8)/.2,0,1)[...,None]**1.5*parlak*np.array([1,.94,.78]);r*=(.74+.5*G)[...,None];return r,d
def kat(alt,ust,m):
  a=np.clip(N.gaussian_filter(m.astype(float),.8),0,1)[...,None];return alt*(1-a)+ust*a
def golge(alt,m,r=9,k=.62,dy=7,dx=4):
  s=np.roll(N.gaussian_filter(m.astype(float),r),(dy,dx),(0,1))[...,None];return alt*(1-s*k)
def sancak(s,sim,duz=False,ham=False):
  X0,X1,Y0,Y1=20,W-20,20,H-20;V=int(X0+(X1-X0)*.74)
  im=Image.new('L',(W,H),0);ImageDraw.Draw(im).polygon([(X0,Y0),(X1,Y0),(V,H//2),(X1,Y1),(X0,Y1)],fill=255);dis=np.array(im)>127
  d=N.distance_transform_edt(dis);ic=d>60;cer=dis&~ic
  yy,xx=np.mgrid[0:H,0:W];c=hx(s['z']);kum=np.zeros((H,W,3));iss=.62+.5*G-.32*np.hypot((xx-W*.38)/W*1.3,(yy-H*.45)/H)*1.4
  kum+=c*(iss*1.25)[...,None]+np.array([.05,.03,.0])*G2[...,None]
  # kumasta soluk rakam deseni: buyuk baklava orgusu
  p=((np.abs(((xx+yy)%92)-46)<1.8)|(np.abs(((xx-yy)%92)-46)<1.8));kum*=1-.16*N.gaussian_filter(p.astype(float),.9)[...,None]
  out=np.zeros((H,W,3));out=kat(out,kum,dis)
  out=golge(out,cer,12,.7);f,_=malz(s['c'],cer,17,1.0,.42);out=kat(out,f,cer)
  ol=dis&((np.abs(d-60)<3.2)|(d<4));out=kat(out,np.full_like(out,.07)*np.array([1.3,.8,.6]),ol)
  # cercevede kazima cizgi ve baklava civiler
  ci=dis&(np.abs(d-31)<2.2);out=kat(out,f*.45,ci)
  civ=Image.new('L',(W,H),0);dr=ImageDraw.Draw(civ)
  def bak(x,y,r):dr.polygon([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],fill=255)
  for x in(X0+31,X0+31+300,X0+31+600):bak(x,Y0+31,27);bak(x,Y1-31,27)
  bak(X0+31,H//2,30);bak(V-44,H//2,32)
  cv=np.array(civ)>127;out=golge(out,cv,5,.7,4,2);b1,dd=malz(s['c'],cv,8,1.3,.9);out=kat(out,b1,cv);out=kat(out,out*.2,cv&(dd<2.6));t=cv&(dd>9);tc,_=malz(s['z'],t,8,1.4,1.0);out=kat(out,tc*1.25,t)
  ns=dis&(np.abs(d-80)<2.4);nk=Image.new('L',(W,H),0);kc=Image.open('simge/koc.png').convert('L').resize((92,92))
  for x,y,a in((Y0+78,Y0+78,45),(Y0+78,Y1-78-92,135),(X1-330,Y0+78,-45),(X1-330,Y1-78-92,-135)):
    t=kc.rotate(a);nk.paste(255,(int(x),int(y)),t)
  nm=(np.array(nk)>127)|ns;out=golge(out,nm,3,.5,3,2);n1,_=malz(s['c'],nm,5,.9,.3);out=kat(out,n1*.82,nm)
  # yipranma: kucuk centik ve cizikler
  R=np.random.default_rng(5);cz=Image.new('L',(W,H),0);q=ImageDraw.Draw(cz);cy,cx=np.nonzero(cer&(d>8)&(d<52))
  for i in R.integers(0,len(cy),26):
    x,y=cx[i],cy[i];a=R.random()*6.28;P=[(x,y)]
    for _ in range(3):a+=R.normal()*.7;L=R.integers(6,16);x+=np.cos(a)*L;y+=np.sin(a)*L;P.append((x,y))
    q.line(P,fill=255,width=int(R.integers(2,5)))
  c1=(np.array(cz)>127)&cer;out=kat(out,out*.38,c1);c2=np.roll(c1,(3,2),(0,1))&cer&~c1;out=kat(out,np.clip(out*1.3+.1,0,1),c2)
  # simge
  S=int(H*.6);m0=Image.new('L',(W,H),0);m0.paste(sim.resize((S,S),Image.LANCZOS),(int(W*.385-S/2),int(H/2-S/2)));m=np.array(m0)>127
  dl=N.binary_dilation(m,iterations=5);out=golge(out,dl,12,.85,9,6);out=kat(out,np.ones_like(out)*np.array([.10,.045,.03]),dl);b,_=malz(s['r'],m,15,1.15,.55);out=kat(out,b,m)
  if ham:return out,dis
  out=np.clip(out,0,1)
  if duz:
    k=np.clip(kuw(out*255,6),0,255);return Image.fromarray(np.dstack([k,dis*255.]).astype('uint8'),'RGBA')
  # dalga
  o2=np.zeros((H+110,W,4));al=dis.astype(float)
  for x in range(W):
    t=x/W;dy=np.sin(t*6.6+.5)*34*t**.8+t*t*18+45;sh=np.cos(t*6.6+.5+.5)*t**.6;col=out[:,x]*(1+(.26 if sh>0 else .5)*sh)
    i0=int(dy);f=dy-i0
    for q,w in((i0,1-f),(i0+1,f)):o2[q:q+H,x,:3]+=col*w*al[:,x:x+1];o2[q:q+H,x,3]+=al[:,x]*w
  a=np.clip(o2[...,3],0,1);rgb=o2[...,:3]/np.maximum(a,1e-3)[...,None]
  k=np.clip(kuw(rgb*255,6),0,255);g=k.mean(-1,keepdims=True);k=np.clip(g+(k-g)*1.06,0,255);return Image.fromarray(np.dstack([k,a*255]).astype('uint8'),'RGBA')
def direk(h,s):
  w=130;g=Image.new('L',(w,h),0);d=ImageDraw.Draw(g);
  global G,G2
  a,b=G,G2;G=np.resize(np.tile(a,(3,1))[:h,:w],(h,w));G2=np.resize(np.tile(b,(3,1))[:h,:w],(h,w))
  out=np.zeros((h,w,3));al=np.zeros((h,w))
  def ek(poly,c,bv,pr=.5):
    nonlocal out,al
    q=Image.new('L',(w,h),0);[ImageDraw.Draw(q).polygon(p,fill=255) for p in poly];m=np.array(q)>127;o=N.binary_dilation(m,iterations=4);out=kat(out,np.zeros_like(out)+.05,o);r,_=malz(c,m,bv,1.1,pr);out=kat(out,r,m);al=np.maximum(al,o)
  R=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
  ek([R(52,120,78,h-8)],'#7a4722',13,.15)
  for y in(128,h//2+60,h-60):ek([[(44,y),(86,y),(90,y+16),(86,y+34),(44,y+34),(40,y+16)]],'#e3a02c',9,.8)
  ek([[(65,6),(88,62),(74,84),(82,112),(48,112),(56,84),(42,62)]],'#e8a62f',13,.9);ek([[(65,42),(74,62),(65,80),(56,62)]],'#1ab4c0',7,1.)
  G,G2=a,b;k=np.clip(kuw(np.clip(out,0,1)*255,5),0,255);return Image.fromarray(np.dstack([k,al*255]).astype('uint8'),'RGBA')
def arma(s,sim,ham=False):
  global G,G2
  a,b=G,G2;n=600;G=gur(0,n,n);G2=gur(0,n,n,6,9);yy,xx=np.mgrid[0:n,0:n];rr=np.hypot(xx-300,yy-300);t=np.arctan2(yy-300,xx-300)
  al=rr<288;out=np.zeros((n,n,3))+.05;ha=(rr<282)&(rr>208);f,_=malz(s['c'],ha,20,1.,.6);c=hx(s['z']);ku=c*(1.15-.75*(rr/300)**2+.35*(G-.5))[...,None]
  out=kat(out,ku,rr<204);out=golge(out,ha,12,.7);out=kat(out,f,ha);out=kat(out,out*.4,np.abs(rr-245)<2.5)
  dd=np.abs(((t/(np.pi/4))+.5)%1-.5)*(np.pi/4)*245+np.abs(rr-245);cv=dd<27;out=golge(out,cv,5,.7,4,2);b1,_=malz(s['c'],cv,8,1.3,.9);out=kat(out,b1,cv);tt=dd<16;t1,_=malz(s['z'],tt,8,1.4,1.);out=kat(out,t1*1.2,tt)
  S=330;m0=Image.new('L',(n,n),0);m0.paste(sim.resize((S,S),Image.LANCZOS),(135,135));m=np.array(m0)>127;dl=N.binary_dilation(m,iterations=5);out=golge(out,dl,10,.8,8,5);out=kat(out,np.zeros_like(out)+.06,dl);q,_=malz(s['r'],m,13,1.15,.55);out=kat(out,q,m)
  G,G2=a,b
  if ham:return out,rr<289
  k=np.clip(kuw(np.clip(out,0,1)*255,6),0,255);A=np.clip((289-rr),0,1)*255;return Image.fromarray(np.dstack([k,A]).astype('uint8'),'RGBA')
