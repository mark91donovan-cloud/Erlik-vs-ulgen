// Ölünen katı kolaylaştırma kuralı: sayaç, karışım oranı, sıfırlama ve bitirince +1 zorluk doğru mu? (node araclar/sim/kolaylasma.js)
const {A,setHero}=require('./guide.js'),as=require('assert');
setHero('ulgen');A.RUN={};const R=()=>A.runOf('ulgen'),oyna=async(kat,kazan)=>{R().floor=kat;const c=A.scnCfg('ulgen',kat);c.human=null;c.kind='sim';c.diff.blue='legend';c.hp={blue:kazan?300:1,red:kazan?1:300};await A.simulate(1,c);const w=A.G.result==='blue';as.equal(w,kazan);A.setFast(true);A.scenarioProgress(w);A.setFast(false)};
(async()=>{as.equal(A.scnCfg('ulgen',4).mix,undefined);
 await oyna(4,false);as.deepEqual(A.scnCfg('ulgen',4).mix.red,{lo:'myth',hi:'hard',q:.2,her:1});as.equal(A.scnCfg('ulgen',5).mix,undefined);
 await oyna(4,false);as.equal(A.scnCfg('ulgen',4).mix.red.q,.4);
 await oyna(2,false);as.equal(A.scnCfg('ulgen',2).mix.red.hi,'hard');as.equal(A.scnCfg('ulgen',4).mix.red.q,.4);
 await oyna(0,false);as.equal(A.scnCfg('ulgen',0).mix.red.hi,'normal');
 for(let i=0;i<5;i++)await oyna(4,false);as.equal(A.scnCfg('ulgen',4).mix.red.q,1);
 await oyna(4,true);as.equal(A.scnCfg('ulgen',4).mix,undefined);as.equal(A.scnCfg('ulgen',2).mix.red.q,.2);
 R().win=1;as.equal(A.scnCfg('ulgen',0).diff.red,'legend');as.equal(A.scnCfg('ulgen',2).diff.red,'myth');as.equal(A.scnCfg('ulgen',8).diff.red,'myth');
 R().floor=8;const c=A.scnCfg('ulgen',8);c.human=null;c.kind='sim';c.diff.blue='legend';c.hp={blue:300,red:1};await A.simulate(1,c);as.equal(A.G.result,'blue');A.setFast(true);A.scenarioProgress(true);A.setFast(false);as.equal(R().win,2);as.equal(R().tries,1);
 as(A.canAddSp(['sword',5,null,1,null])&&!A.canAddSp(['shield',5,null,1,null]));console.log('tamam');process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
