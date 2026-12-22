require('./game.js');
const {simulate}=global.__api;
const N=+process.argv[2],D=process.argv[3]||'hard',reds=process.argv[4].split(','),out=process.argv[5];
const blues=['ulgen','pura','karsit','karakus','katay','ayata','gunana','mergen','kizagan'];
(async()=>{const M={};const t0=Date.now();
 for(const r of reds)for(const b of blues){const x=await simulate(N,{mode:'asym',events:false,abFor:{red:true,blue:true},chars:{red:r,blue:b},diff:{red:D,blue:D}});M[r+'|'+b]={red:x.red,blue:x.blue,draw:x.draw,turns:x.turns};
  require('fs').writeFileSync(out,JSON.stringify(M));console.log(r,b,x.red,x.blue,x.draw,((Date.now()-t0)/1000).toFixed(0)+'s')}
process.exit(0)})().catch(e=>{console.log('ERR',e.stack);process.exit(1)});
