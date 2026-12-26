"""İki katmanlı model: tanrı gücü (toplanır) + eşleşme payı (küçültülür) + ortak can eğimi.
python3 matris_model.py <maks fark> <oneri.json> <kazanma.jsonl ...>   (matris.js çıktısı; Kurultay ya da aynı taraf gibi yayılımı büyük kümeler için)"""
import sys,json,math,re,collections as C,numpy as np
s=open(__file__.rsplit('/',1)[0]+'/game.js',encoding='utf-8').read();H={k:int(v) for k,v in re.findall(r'(\w+):(\d+)',re.search(r'ASYM_HP=\{([^}]*)\}',s)[1])}
SN=int(sys.argv[1]);D=C.defaultdict(lambda:[0,0])
for f in sys.argv[3:]:
    for l in open(f):o=json.loads(l);c=D[o['a'],o['b'],(o['ha']-H[o['a']])-(o['hb']-H[o['b']])];c[0]+=o['w'];c[1]+=o['n']
P=sorted({k[:2] for k in D},key=lambda p:(list(H).index(p[0]),list(H).index(p[1])));T=list(H);nT,nP=len(T),len(P);L=list(D.items())
X=np.zeros((len(L),nT+nP+1))
for i,((a,b,d),_) in enumerate(L):X[i,T.index(a)]=1;X[i,T.index(b)]=-1;X[i,nT+P.index((a,b))]=1;X[i,-1]=d
w=np.array([c[0] for _,c in L]);n=np.array([c[1] for _,c in L]);b=np.zeros(nT+nP+1);b[-1]=.09;vs,vr=.3,.04
for _ in range(300):
    pr=np.r_[np.full(nT,1/vs),np.full(nP,1/vr),1e-6]
    for _ in range(3):
        q=1/(1+np.exp(-X@b));A=(X*(n*q*(1-q))[:,None]).T@X+np.diag(pr);b+=np.linalg.solve(A,X.T@(w-n*q)-pr*b)
    V=np.linalg.inv(A);d=np.diag(V);vs=max(1e-4,np.mean(b[:nT]**2+d[:nT]));vr=max(1e-4,np.mean(b[nT:-1]**2+d[nT:-1]))
k=b[-1];g=lambda x:1/(1+math.exp(-x));on={};t={};h=[]
for i,(x,y) in enumerate(P):
    u=np.zeros(len(b));u[T.index(x)]=1;u[T.index(y)]=-1;u[nT+i]=1;t[x,y]=u@b;h.append(math.sqrt(u@V@u));on[x,y]=max(-SN,min(SN,round(-t[x,y]/k)))
print(f"eşleşme {nP}, maç {int(n.sum())}, 1 can={k*25:.2f} (±{49*math.sqrt(d[-1]):.2f}) puan, eşleşme payı ±{25*math.sqrt(vr):.1f}, eşleşme hatası ±{49*np.mean(h):.1f} puan")
A2=lambda p:(H[p[0]]+math.ceil(on[p]/2),H[p[1]]-math.floor(on[p]/2))
S=lambda q:sorted({p[q] for p in P},key=T.index)
for ad,f in(('şimdiki %',lambda p:f'{100*g(t[p]):.0f}'),('öneri',lambda p:'%d-%d'%A2(p)),('beklenen %',lambda p:f'{100*g(t[p]+k*on[p]):.0f}')):
    print('\n'+ad+'\n'+' '*8+''.join(y[:7].rjust(8) for y in S(1)))
    for x in S(0):print(x.ljust(8)+''.join((f((x,y)) if (x,y) in on else '-').rjust(8) for y in S(1)))
json.dump({f'{x} {y}':[*A2((x,y)),on[x,y]] for x,y in P},open(sys.argv[2],'w'))
