require('./game.js');
const A=global.__api,{simulate}=A;const N=+process.argv[2],side=process.argv[3],dA=process.argv[4],dB=process.argv[5],mode=process.argv[6]||'asym';
(async()=>{const o=side==='red'?'blue':'red';const t0=Date.now();
 const x=await simulate(N,{mode,events:false,abFor:{red:true,blue:true},chars:{red:'erlik',blue:'ulgen'},diff:{[side]:dA,[o]:dB}});
 console.log(JSON.stringify({side,dA,dB,mode,win:+((x[side]+x.draw/2)/N*100).toFixed(1),x,ms:Math.round((Date.now()-t0)/N)}));process.exit(0)})();
