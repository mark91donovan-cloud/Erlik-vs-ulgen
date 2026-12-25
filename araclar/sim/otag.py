# Otağ puanı denemesi: boyun puanı aylar içinde nereye gider?
# python3 araclar/sim/otag.py <gün=150> <koşu=4> <kendi boyu 0|1> <otağ seviyesi 0-5> <etkin oyuncu hasarı, 0 = oynamıyor>
# python3 araclar/sim/otag.py kat <deneme> <sezon günü…>   sezon ortasında katılınca kaç şehir gelir
import os,subprocess,sys,tempfile
D=os.path.dirname(os.path.abspath(__file__))
s=open(D+'/../../template.html',encoding='utf-8').read();i=s.index('<script>');j=s.rindex('</script>')
js=s[i+8:j].replace('/*ART*/','new Proxy({},{get:()=>""})')
js=js.replace("function otVer(b,d,x,t){const e=b.p;","function otVer(b,d,x,t){const e=b.p;if(!BZF&&d){const k=/kuşat/.test(x)?'ku':/Efendi/.test(x)?'ef':/akını: ş|akını: a/.test(x)?'ak':'sv',q=ST[k]=ST[k]||[0,0,0];q[0]++;q[1]+=d;q[2]+=/zafer|alındı|tutuldu|düştü$/.test(x)&&!/şehir düştü/.test(x)?1:0}",1)
js=js.replace("const pu=c=>c===0?b.p","{const h=a.c+'>'+a.o;if(!BZF&&a.c&&a.o!==0){const q=RT[a.o<0?'nob'+bzP(a.h):'boy']=RT[a.o<0?'nob'+bzP(a.h):'boy']||[0,0];q[0]++;q[1]+=w>l?1:0}}const pu=c=>c===0?b.p",1)
js+="""
var RT={},ST={};global.__ot=(G,N,OWN,LV,EK)=>{const M={};lsGet=(k,d)=>k in M?JSON.parse(M[k]):d;lsSet=(k,v)=>{M[k]=JSON.stringify(v)};boyArka=()=>{};const yol=[],et=efTik;let rk=[0,0,0,0];
for(let n=0;n<N;n++){for(const k in M)delete M[k];BOY_KAY=0;const b=boyUret(Math.random,LV,1300,0,OTAG[LV].u-1,'Deneme');Object.assign(b,{own:!!OWN,kur:bSimdi(),t:bSimdi(),kt:bSimdi(),gir:bSimdi(),hz:0,bag:0,mac:null,bv:[],alp:b.uye.slice(0,4).map(u=>u.s)});const E=boyE();E.b=b;otTmm(b);boyKay(E);const y=[];
 for(let g=0;g<=G;g+=.25){BOY_KAY=g*864e5;const E=boyTik(),q=E.b;otTik(bSimdi());if(g%30===0)y.push(q.p);
  if(EK){/* etkin oyuncu: günde 4 maç */if(q.ef&&q.ef.hp>0&&EK>0)efVur(q.ef,'me',EK*8,bSimdi());if(q.ku&&q.ku.K&&!q.ku.son)for(let i=0;i<1;i++){const yy=[0,1,2].find(y=>kuAcik(q.ku.K[0],y)>=0);if(yy!=null)kuVur(q.ku,0,yy,kuAcik(q.ku.K[0],yy),'me',EK,bSimdi());if(q.ku.bit)kuBitir(E,q)}
   if(q.bz)for(const a of q.bz.A)if(a.c===0&&a.D){const i=bzBos(a);for(let v=0,j;v<4&&(j=bzBos(a))>=0;v++){a.D[j].rk='me';a.D[j].r=Math.random()<.65?1:0}}boyKay(E)}}
 const q=boyE().b,S=otSira(q);yol.push(y.join(' ')+' | sıra '+S.n+' lv'+q.lv+' 50.='+S.L[49].p+' 1.='+S.L[0].p)}
return [OWN,LV,EK].join()+'\\n'+yol.join('\\n')+'\\n'+Object.entries(ST).map(([k,q])=>k+': '+(q[0]/N).toFixed(0)+' adet, kazanma %'+(100*q[2]/q[0]).toFixed(0)+', ort '+(q[1]/q[0]).toFixed(2)+', toplam '+(q[1]/N).toFixed(0)).join('\\n')+'\\nöteki boyların akını '+JSON.stringify(RT)};
"""
js+="""
global.__kat=(N,gun)=>{const M={};lsGet=(k,d)=>k in M?JSON.parse(M[k]):d;lsSet=(k,v)=>{M[k]=JSON.stringify(v)};boyArka=()=>{};const o=[];for(const g of gun){const C={},P=[],Q=[];let hata=0;for(let n=0;n<N;n++){for(const k in M)delete M[k];BOY_KAY=0;const s=bzBas(Date.now())+40*864e5,t0=bzBas(s);BOY_KAY=t0+g*864e5+136e5*3-Date.now();const b=boyUret(Math.random,3+n%3,1300,0,24,'Deneme'+n);Object.assign(b,{own:false,kur:bSimdi(),t:bSimdi(),kt:bSimdi(),gir:bSimdi(),hz:0,bag:0,mac:null,bv:[]});const E=boyE();E.b=b;otTmm(b);const p=b.p;boyKay(E);const q=boyTik().b,z=q.bz,S=BZ_AD.filter(n=>z.S[n].o===0);C[S.length]=(C[S.length]||0)+1;P.push(z.K[0].p);Q.push(bzSira(z).findIndex(x=>x.c===0)+1);if(!S.length||q.pl.length||z.haber||z.S[S[0]].o!==0)hata++}
 o.push('gün '+g+' şehir '+JSON.stringify(C)+' puan ort '+(P.reduce((a,b)=>a+b,0)/N).toFixed(1)+' sıra ort '+(Q.reduce((a,b)=>a+b,0)/N).toFixed(1)+' hata '+hata)}return o.join('\\n')};
"""
V=sys.argv[1:]
if V[:1]==['kat']:C=f"global.__kat({V[1]},[{','.join(V[2:])}])"
else:C=f"global.__ot({','.join(map(str,[int(x) for x in V]+[150,4,0,3,0][len(V):]))})"
with tempfile.TemporaryDirectory() as T:
    open(T+'/o.js','w',encoding='utf-8').write(f"require('{D}/stub.js');\n"+js+f"\nconsole.log({C});process.exit(0)")
    subprocess.run(['node',T+'/o.js'])
