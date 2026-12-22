// Senaryo katlarının kazanma oranını, yolculuğun ortasındaki (3.–6. deneme) gerçekçi destelerle ölçer.
// Kullanım: node araclar/sim/denge.js <kahraman> <kat 1-9> <maç> [rakip sağlığı farkları: -4,-8]
const {A,shop,autoEv,TPRI,setHero}=require('./guide.js');
const hero=process.argv[2],F=+process.argv[3]-1,N=+process.argv[4],DH=(process.argv[5]||'0').split(',').map(Number);setHero(hero);
const path=A.CHARS[hero].side==='red'?'sky':'under';
(async()=>{const real=[...A.FLOOR_DIFF[path]];
 async function snap(){ // desteyi hızlı maçlarla geliştir; sonuçlar %82 galibiyetle rastgele
  A.RUN={};const want=3+(Math.random()*4|0);shop(hero);
  for(let g=0;g<200;g++){const r=A.runOf(hero);if(r.tries>=want&&r.floor===F)return JSON.stringify(A.RUN);
   for(let i=0;i<9;i++)A.FLOOR_DIFF[path][i]='normal';
   const c=A.scnCfg(hero,r.floor);c.human=null;c.kind='sim';await A.simulate(1,c);
   const won=r.floor===8?false:Math.random()<(r.tries<want?.82:.97);A.setFast(true);try{A.scenarioProgress(won)}finally{A.setFast(false)}
   const q=A.runOf(hero);if(q.talOffer){q.tal=TPRI.find(t=>q.talOffer.includes(t))||q.talOffer[0];q.talOffer=null}if(q.pendEv)autoEv(hero);shop(hero)}
  return JSON.stringify(A.RUN)}
 const S=[];while(S.length<8)S.push(await snap());real.forEach((d,i)=>A.FLOOR_DIFF[path][i]=d);
 for(const d of DH){let w=0;const t0=Date.now();for(let n=0;n<N;n++){A.RUN=JSON.parse(S[n%S.length]);A.runOf(hero).floor=F;const c=A.scnCfg(hero,F);c.human=null;c.kind='sim';if(process.env.KAHRAMAN)c.diff[A.CHARS[hero].side]=process.env.KAHRAMAN;const sd=A.CHARS[hero].side,op=sd==='red'?'blue':'red';c.hp[op]=(c.hp[op]||30)+d;
   const r=await A.simulate(1,c);w+=r[sd]+r.draw/2}
  console.log(JSON.stringify({hero,kat:F+1,fark:d,oran:Math.round(100*w/N),mac:N,sn:Math.round((Date.now()-t0)/1000)}))}
 process.exit(0)})();
