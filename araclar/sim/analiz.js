/* Maç analizi robotunun sınaması. Kullanım:
   node analiz.js kalibre [maç]          puanın kazanma şansına çevrilmesi (ANC.tau)
   node analiz.js not <kolay|normal|rastgele> [maç]   o seviyede oynayan "oyuncunun" doğruluğu, not dağılımı, süre */
require('./game.js');
const e=global.__e,mod=process.argv[2],kim=process.argv[3],N=+(mod==='not'?process.argv[4]:kim)||6;
e(`global.KAYIT=[];global.KIM='normal';global.YAZ=true;
{const kay=(k,p)=>{const d={k,t:G.turn,i:0,base:JSON.stringify(legClone()),ok:1};G.an.push(d);return d};
 const aT=aiTurn;aiTurn=async p=>{if(!YAZ||!G.an||p.idx!==0)return aT(p);
  for(let i=0;i<drawN(p);i++)await aiDrawOne(p);let d=kay('man',p);const L=[...p.hand],R=KIM==='rastgele';d.dis=[];d.res=[];
  if(R){d.dis=shuffle(L).slice(0,Math.random()*3|0).map(c=>c.id)}else if(KIM!=='kolay')d.dis=L.filter(c=>aiScore(p,c)<1.2&&L.length>4).slice(0,MAX_SWAP).map(c=>c.id);
  await anDuz(p,d);d=kay('play',p);const s=R?shuffle([...p.hand]).slice(0,playMax(p)):KIM==='kolay'?easyPlay(p):hardPlay(p);d.ids=s.map(c=>c.id);d.arm=null;p.armed=null;s.forEach(c=>{removeFrom(p.hand,c);p.played.push(c)})};
 const dF=defend;defend=async(def,att,sw)=>{if(!YAZ||!G.an||def.idx!==0)return dF(def,att,sw);const d=kay('def',def);d.sw=sw.map(c=>c.id);d.ord=[];const aH=applyHit;const rem=[...sw];
  while(rem.length){const pool=rem.some(s=>UQ(s)!=='agir')?rem.filter(s=>UQ(s)!=='agir'):rem,el=pool.some(s=>SP(s)==='pierce')?pool.filter(s=>SP(s)==='pierce'):pool;let c;
   if(KIM==='rastgele'){const s=el[Math.random()*el.length|0];c={sword:s,mode:hitPreview(def,s).canShield&&Math.random()<.5?'shield':'health'}}else c=KIM==='kolay'?easyDef(def,el):hardDef(def,rem);
   d.ord.push([c.sword.id,c.mode==='shield'?1:0]);removeFrom(rem,c.sword);removeFrom(att.played,c.sword);await applyHit(def,att,c.sword,c.mode)}};
 const nG=newG;newG=function(...a){const r=nG(...a);if(YAZ){G.an=[];KAYIT.push(G)}return r}}`);
(async()=>{const cfg={mode:'asym',events:true,abFor:{red:true,blue:true},chars:{red:'erlik',blue:'ulgen'},diff:{red:'hard',blue:'hard'}};
 if(mod==='kalibre'){ // aynı kazanan için puan → sonuç: lojistik tau (en küçük günlük kayıp)
  e(`KIM='normal'`);await e('simulate')(N,cfg);const X=[];e('YAZ=false');
  for(const g of e('KAYIT')){if(!['red','blue'].includes(g.result))continue;const w=g.result===g.players[0].side?1:0;for(const d of g.an)if(d.k==='play'&&d.t>3){const b=JSON.parse(d.base),[m,o]=b.players,sv=p=>p.shield?p.shield.cards.reduce((a,c)=>a+c.v+(c.dv||0),0):0;X.push([m.hp-o.hp+.35*(sv(m)-sv(o))+.3*(m.hand.length-o.hand.length),w])}}
  for(const t of [4,5,6,7,8,9,10,12,14,17,20])console.log('tau',t,(X.reduce((a,[s,w])=>{const p=Math.min(.99,Math.max(.01,1/(1+Math.exp(-s/t))));return a-Math.log(w?p:1-p)},0)/X.length).toFixed(4));console.log(X.length,'gün');process.exit(0)}
 e(`KIM='${kim}'`);await e('simulate')(N,cfg);e('YAZ=false;RP={}');const K={},Z=[];let t=0,n=0,D={},R=e('KAYIT');
 for(const g of R){global.GG=g;for(const d of g.an){const t0=performance.now();let a=await e('anBir')(d,0,async()=>{});if(a.sv){const o=[...g.an.slice(0,g.an.indexOf(d))].reverse().find(x=>x.g&&x.g.p!=null);e('anSavNot')(a,o?o.g.p:.5)}d.g=a;t+=performance.now()-t0;n++;
   if(!a.n)continue;(K[d.k]=K[d.k]||{})[a.n]=(K[d.k][a.n]||0)+1;Z.push(Math.max(0,103.17*Math.exp(-7*a.f)-3.17));global.DD=d;const y=e('(global.DD.g.n,anYaz(DD))');const q=e('anDers(DD)');if(q)D[q]=(D[q]||0)+1;if(process.env.YAZ&&'hbp'.includes(a.n)&&Math.random()<.15)console.log(d.k,d.t+'. gün',a.n,'%'+Math.round(a.f*100),'|',y.b,'|',y.e,'|',y.n)}}
 console.log(kim,'doğruluk %'+(Z.reduce((a,b)=>a+b,0)/Z.length).toFixed(1),JSON.stringify(K),'dersler',JSON.stringify(D),'karar/maç',(n/R.length).toFixed(0),'ms/karar',(t/n).toFixed(0));process.exit(0)})().catch(x=>{console.log(x);process.exit(1)});
