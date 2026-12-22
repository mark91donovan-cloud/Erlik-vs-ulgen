require('./game.js');
const A=global.__api,{simulate}=A;const N=+process.argv[2],side=process.argv[3],cfg=JSON.parse(process.argv[4]||'{}');
Object.assign(A.MYTH,cfg);
(async()=>{const o=side==='red'?'blue':'red';const t0=Date.now();
 const x=await simulate(N,{mode:'asym',events:false,abFor:{red:true,blue:true},chars:{red:'erlik',blue:'ulgen'},diff:{[side]:'myth',[o]:'legend'}});
 console.log(JSON.stringify({side,cfg,win:+((x[side]+x.draw/2)/N*100).toFixed(1),x,ms:Math.round((Date.now()-t0)/N)}));process.exit(0)})();
