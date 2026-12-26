"""Eşleşme matrisi: python3 matris_oku.py <maks can farkı kaydırması> <matris.jsonl> [asim.jsonl:can_json ...]
Her eşleşmeye ayrı güç (rastgele etki) + ortak can eğimi olan lojistik model; önerilen can %50'ye en yakın tam sayı farktır."""
import sys,json,math,re,collections as C
R='erlik temir yabas badis komur kistey singay matir karas'.split();B='ulgen pura karsit karakus katay ayata gunana mergen kizagan'.split()
s=open(__file__.rsplit('/',1)[0]+'/game.js',encoding='utf-8').read();H={k:int(v) for k,v in re.findall(r'(\w+):(\d+)',re.search(r'ASYM_HP=\{([^}]*)\}',s)[1])}
sinir=int(sys.argv[1]);D=C.defaultdict(lambda:C.defaultdict(lambda:[0,0]))
def ek(a,b,ha,hb,w,n):c=D[(a,b)][(ha-H[a])-(hb-H[b])];c[0]+=w;c[1]+=n
for y in sys.argv[2:]:
    f,_,c=y.partition(':');c={**H,**json.loads(c)} if c else H
    for l in open(f):
        o=json.loads(l)
        if 'a' in o:ek(o['a'],o['b'],o['ha'],o['hb'],o['w'],o['n'])
        else:ek(o['r'],o['b'],c[o['r']],c[o['b']],o['w']+o['d']/2,o['n'])
g=lambda x:1/(1+math.exp(-x));P=list(D);t={p:0. for p in P};k=.09;v=.04
for _ in range(200): # EM benzeri: güçler, eğim, yayılım
    V={}
    for p in P:
        for _ in range(4):
            G=-t[p]/v;I=1/v
            for d,(w,n) in D[p].items():q=g(t[p]+k*d);G+=w-n*q;I+=n*q*(1-q)
            t[p]+=G/I
        V[p]=1/I
    v=max(1e-4,sum(t[p]**2+V[p] for p in P)/len(P));G=I=0
    for p in P:
        for d,(w,n) in D[p].items():q=g(t[p]+k*d);G+=d*(w-n*q);I+=d*d*n*q*(1-q)
    if I:k+=G/I
print(f"eşleşme {len(P)}, maç {sum(n for p in P for w,n in D[p].values())}, 1 can = {k*25:.2f} (±{49/math.sqrt(I):.2f}) puan, gerçek yayılım ±{math.sqrt(v)*25:.1f} puan, eşleşme hatası ±{49*math.sqrt(max(V.values())):.1f} puan")
on={p:max(-sinir,min(sinir,round(-t[p]/k))) for p in P};A=lambda p:(H[p[0]]+math.ceil(on[p]/2),H[p[1]]-math.floor(on[p]/2))
def tablo(ad,X,Y,f):
    print('\n'+ad+'\n'+' '*8+''.join(y[:7].rjust(8) for y in Y))
    for x in X:print(x.ljust(8)+''.join((f((x,y)) if (x,y) in D else '-').rjust(8) for y in Y))
for X,Y in((R,B),(R,R),(B,B)):
    if not any((x,y) in D for x in X for y in Y):continue
    tablo('şimdiki kazanma % (satır)',X,Y,lambda p:f'{100*g(t[p]):.0f}');tablo('önerilen can satır-sütun',X,Y,lambda p:'%d-%d'%A(p));tablo('beklenen %',X,Y,lambda p:f'{100*g(t[p]+k*on[p]):.0f}')
json.dump({f'{a} {b}':[*A((a,b)),on[(a,b)]] for a,b in P},open('/tmp/matris_oneri.json','w'))
