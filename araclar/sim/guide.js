require('./game.js');const A=global.__api;const {simulate}=A;
if(process.env.HERO){for(const k in A.SCN_HERO_HP)delete A.SCN_HERO_HP[k];Object.assign(A.SCN_HERO_HP,JSON.parse(process.env.HERO))}
const RUNS=+process.argv[3]||40,MAXT=+process.env.MAXT||60;let hero;
const MIN=36;
const plainSmall=e=>e[0]==='sword'&&!e[2]&&!e[4]&&e[1]>=1&&e[1]<=4;
const smallHeal=e=>e[0]==='heal'&&!e[4]&&e[1]<=4;
const size=r=>A.runDeckSize(r);
function rmTarget(r){let i=r.deck.findIndex(e=>e[0]==='heal'&&e[1]===0);if(i>=0)return i;
 let bi=-1,bv=99;r.deck.forEach((e,k)=>{if((plainSmall(e)||smallHeal(e))&&e[1]<bv){bv=e[1];bi=k}});return bi}
function bestSword(r,f){let bi=-1,bv=-1;r.deck.forEach((e,k)=>{if(e[0]==='sword'&&f(e)&&e[1]>bv){bv=e[1];bi=k}});return bi}
function shop(h){const r=A.runOf(h);let g=0;
 while(g++<120){let ok=false;
  // 1) desteyi incelt
  if(size(r)>MIN){const k=rmTarget(r);if(k>=0&&A.shopBuy(h,'remove',k)){ok=true;continue}}
  // 4) Efendi öncesi yetenek hakkı ve tanrı kartı
  if(r.floor===8){const ab=A.shopAbs(h).filter(x=>A.runAbl(h).keys.includes(x.key)).sort((a,b)=>a.price-b.price)[0];if(ab&&r.pts>=ab.price&&A.shopBuy(h,'ab',ab)){ok=true;continue}}
  // 2) 6-9 değerli kılıçlara +1
  {const k=bestSword(r,e=>e[1]>=6&&e[1]<=9&&A.canUpVal(e));if(k>=0&&A.shopBuy(h,'upval',{k})){ok=true;continue}}
  // 3) özelliksiz kılıca özellik: küçüğe kalkan delen, büyüğe hızlı
  {let k=-1;r.deck.forEach((e,i)=>{if(k<0&&e[0]==='sword'&&A.canAddSp(e))k=i});if(k>=0){const e=r.deck[k],ch=A.spChoices(e),sp=e[1]<=5?(ch.includes('pierce')?'pierce':ch[0]):(ch.includes('fast')?'fast':ch[0]);if(A.shopBuy(h,'upsp',{k,sp})){ok=true;continue}}}
  if(r.floor===8){const gc=A.shopGods(h).filter(c=>c.t==='sword').sort((a,b)=>b.v-a.v).find(c=>r.pts>=c.price);if(gc&&A.shopBuy(h,'card',gc)){ok=true;continue}}
  if(!ok)return}}
function autoEv(h){const r=A.runOf(h),key=r.pendEv,E=A.REV[key];if(!E){r.pendEv=null;return}
 const opt=k=>E.opts.find(o=>o.k===k&&A.evOptOk(r,o));const ap=(o,pick,sp)=>{if(o)A.evApply(h,o,pick,sp)};const nf=r.floor,sky=A.CHARS[h].side==='red';
 let o=null;
 if(key==='pinar')o=nf===8?opt('ab'):opt('pts');
 else if(key==='kurgan')o=opt('pts');
 else if(key==='albasti')o=size(r)>=38?opt('trade'):null;
 else if(key==='sinav')o=opt('trial');
 else if(key==='lanet')o=opt('curse');
 else if(key==='bozkurt')o=opt('wolf');
 else if(key==='kervan')o=(sky&&nf===3)?opt('caravan'):null;
 else if(key==='davul')o=size(r)>MIN+1?opt('rm'):opt('mod');
 else if(key==='ocak')o=size(r)>MIN?opt('rm'):opt('val');
 else if(key==='ors')o=opt('sp')||opt('val');
 else if(key==='umay')o=opt('mod');
 else o=null; // tüccar, kurban: geç
 if(o){if(o.k==='rm'){for(let i=0;i<(o.n||1);i++){const k=rmTarget(r);if(k<0)break;A.evApply(h,o,k)}}
  else if(o.k==='val')ap(o,bestSword(r,A.canUpVal));
  else if(o.k==='sp'){let k=-1;r.deck.forEach((e,i)=>{if(k<0&&A.canAddSp(e)&&e[0]==='sword')k=i});if(k<0)r.deck.forEach((e,i)=>{if(k<0&&A.canAddSp(e))k=i});if(k>=0)ap(o,k,A.spChoices(r.deck[k])[0])}
  else if(o.k==='ab')ap(o,A.runAbl(h).keys[0]);
  else ap(o)}
 r.pendEv=null}
const TPRI=['bereket','karaok','tuccar','kan','aktuy','cingirak'];
async function one(){let totT=0,done=0,first=0;const hist=[],deathF=Array(9).fill(0);
 for(let run=0;run<RUNS;run++){A.RUN={};const P=A.PROG();P.sky.done=0;P.under.done=0;let fin=false,tries=1;
  shop(hero);
  while(true){const r=A.runOf(hero);const f=r.floor;const cfg=A.scnCfg(hero,f);cfg.human=null;cfg.kind='sim';
   await simulate(1,cfg);const G=A.G;const hp=G.players.find(p=>p.charId===hero);const won=G.result===hp.side;if(!won)deathF[f]++;
   const tr0=r.tries;A.setFast(true);let res;try{res=A.scenarioProgress(won)}finally{A.setFast(false)}
   tries=tr0;if(res.completed){fin=true;break}
   const r2=A.runOf(hero);
   if(!won){if(r2.tries>MAXT)break;if(r2.talOffer){const k=TPRI.find(t=>r2.talOffer.includes(t))||r2.talOffer[0];r2.tal=k;r2.talOffer=null}}
   if(r2.pendEv)autoEv(hero);
   shop(hero)}
  if(fin){done++;totT+=tries;hist.push(tries);if(tries===1)first++}}
 hist.sort((a,b)=>a-b);
 const o={hero,done,runs:RUNS,avg:+(totT/Math.max(1,done)).toFixed(1),med:hist[hist.length>>1],first,p90:hist[Math.floor(hist.length*.9)],deathF};
 console.log(JSON.stringify(o));}
module.exports={A,shop,autoEv,TPRI,setHero:h=>{hero=h}};
if(require.main===module)(async()=>{for(const h of process.argv[2].split(',')){hero=h;try{await one()}catch(e){console.log(hero,'HATA',e.stack.split('\n').slice(0,3).join(' | '))}}process.exit(0)})();
