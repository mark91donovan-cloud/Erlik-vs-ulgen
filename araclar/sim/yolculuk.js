// Senaryo yolculuğu: kahraman 9 katı kaç denemede bitirir? Kahramanı ZEKA (varsayılan legend = Zor) oynar, Satıg alışverişini ALIS stratejisi yapar.
// Kullanım: node yolculuk.js <kahraman,…> <yolculuk> <çıktı.jsonl>
// Ortam: ZEKA=legend|hard, HIZLI=1 (bütün katlar Normal; strateji karşılaştırması), ALIS=rehber|deger, DENGE='{"SCN_HERO_HP":{…},…}' (yalnız bu koşuda), MAXT, BITMIS=1 (yolu bitirmiş kahraman: rakipler bir üst zorlukta), CEK=100 (yola çıkarken kasadan alınan Yarmak)
const {A,shop:rehber,autoEv,TPRI,setHero}=require('./guide.js'),fs=require('fs');
const [,,hs,ns,out]=process.argv,N=+ns,ZEKA=process.env.ZEKA||'legend',HIZ=!!process.env.HIZLI,ALIS=process.env.ALIS||'deger',MAXT=+process.env.MAXT||40,CEK=+(process.env.CEK??100);
if(process.env.DENGE)for(const [k,v] of Object.entries(JSON.parse(process.env.DENGE)))for(const [a,b] of Object.entries(v))if(typeof b==='object'&&A[k][a]&&!Array.isArray(b))Object.assign(A[k][a],b);else A[k][a]=b;
if(HIZ)for(const k in A.FLOOR_DIFF)A.FLOOR_DIFF[k]=Array(9).fill('hard');
/* Ağırlıklar 1.16.0'da 6'şar seçenek × 280 yolculukla seçildi (Kalkan ve Şifa ucuz, özellik ve tanrı kartı pahalı kalıyor).
   kilic / cekic: destede kalması gereken en az Kılıç payı ve Çekiç sayısı (yoksa bütün Kılıçlar satılıp deste kilitleniyordu).
   kart değeri (Kılıç değeri cinsinden); alışveriş her adımda "destenin ortalamasına katkı / fiyat" oranı en yüksek işi yapar */
const W=JSON.parse(process.env.AGIRLIK||'{}'),w0={fast:.5,pierce:.5,repeat:.5,lethal:1,sh:1.4,plus:.5,heal:1.3,god:.5,ham:3.5,yet:9,kilic:.42,cekic:3,...W};
const deg=(t,v,sp,u)=>(t==='sword'?v+(w0[sp]||0):t==='shield'?v*w0.sh+(sp==='plus'?w0.plus:0):t==='heal'?v*w0.heal:t==='hammer'?w0.ham+v*.3:0)+(u?w0.god:0);
function deger(h){const r=A.runOf(h);let g=0;while(g++<150){const n=A.runDeckSize(r),say=t=>r.deck.reduce((x,e)=>x+(e[0]===t?e[3]:0),0),avg=r.deck.reduce((a,e)=>a+e[3]*deg(e[0],e[1],e[2],e[4]),0)/n;let b=null;
  const ek=(kazanc,fiyat,f)=>{if(kazanc<=0||fiyat<=0)return;if(w0.bekle===0&&fiyat>r.pts)return;const o=kazanc/fiyat;if(!b||o>b.o)b={o,fiyat,f}};
  const D=A.TUNE_SHOP,T=A.TALS[r.tal],ds=T&&T.disc?1-T.disc:1;
  r.deck.forEach((e,k)=>{const v=deg(e[0],e[1],e[2],e[4]);
   if(n>36&&!(e[0]==='sword'&&(say('sword')-1)/(n-1)<w0.kilic)&&!(e[0]==='hammer'&&say('hammer')<=w0.cekic))ek((avg-v)/(n-1)*n,Math.round(D.remove*ds),()=>A.shopBuy(h,'remove',k));
   if(A.canUpVal(e))ek(deg(e[0],e[1]+1,e[2],e[4])-v,A.upValPrice(h,e),()=>A.shopBuy(h,'upval',{k}));
   if(A.canAddSp(e))for(const sp of A.spChoices(e))ek(deg(e[0],e[1],sp,e[4])-v,A.upSpPrice(h,e,sp),()=>A.shopBuy(h,'upsp',{k,sp}))});
  for(const c of [...A.shopCards(h),...A.shopGods(h)])if(c.t==='sword'||say('sword')/(n+1)>=w0.kilic)ek((deg(c.t,c.v,c.sp,c.u)-avg)*n/(n+1),c.price,()=>A.shopBuy(h,'card',c));
  if(r.floor===8){const ab=A.shopAbs(h).filter(x=>A.runAbl(h).keys.includes(x.key)).sort((a,c)=>a.price-c.price)[0];if(ab&&w0.yet)ek(w0.yet,ab.price,()=>A.shopBuy(h,'ab',ab))}
  if(!b||b.fiyat>r.pts)return; // en verimli iş için para birikene kadar bekle
  if(!b.f())return}}
const shop=ALIS==='rehber'?rehber:deger;
const deste=h=>{const o={};A.runOf(h).deck.forEach(e=>{const k=e[4]||e[0];o[k]=(o[k]||'')+(' '+e[1]).repeat(e[3])});return o};
(async()=>{for(let i=0;i<N;i++)for(const hero of hs.split(',')){setHero(hero);A.RUN={};const P=A.PROG();P.sky.done=0;P.under.done=0;if(process.env.BITMIS)A.runOf(hero).win=1;A.runOf(hero).pts=CEK;shop(hero);const K=Array.from({length:9},()=>[0,0]);const ol=[];let mac=0,sinir=0,gun=0,bitti=0,deneme=0;const t0=Date.now();
 while(true){const r=A.runOf(hero),f=r.floor,sd=A.CHARS[hero].side,c=A.scnCfg(hero,f);c.human=null;c.kind='sim';c.diff[sd]=ZEKA;await A.simulate(1,c);mac++;
  const won=A.G.result===sd;gun+=A.G.turn;if(A.G.st&&A.G.st.gunWin>=0)sinir++;if(!won)ol.push(f+1);K[f][0]++;if(won)K[f][1]++;deneme=r.tries;A.setFast(true);let q;try{q=A.scenarioProgress(won)}finally{A.setFast(false)}
  if(q.completed){bitti=1;break}
  const r2=A.runOf(hero);if(!won&&r2.tries>MAXT)break;
  if(r2.talOffer){r2.tal=TPRI.find(t=>r2.talOffer.includes(t))||r2.talOffer[0];r2.talOffer=null}
  if(r2.pendEv)autoEv(hero);shop(hero)}
 fs.appendFileSync(out,JSON.stringify({hero,ol,deneme,bitti,mac,gun,sinir,K,deste:deste(hero),sn:Math.round((Date.now()-t0)/1000)})+'\n')}process.exit(0)})();
