require('./game.js');const A=global.__api;
const heroes=process.argv[2].split(','),N=+process.argv[3],N9=+process.argv[4],out=process.argv[5];
const T=process.env.TUNE?JSON.parse(process.env.TUNE):{};
for(const k of ['FLOOR_RED','FLOOR_DIFF','SCN_OPP_HP'])if(T[k])for(const p of ['sky','under'])if(T[k][p])A[k][p].splice(0,9,...T[k][p]);
if(T.HERO){for(const k in A.SCN_HERO_HP)delete A.SCN_HERO_HP[k];Object.assign(A.SCN_HERO_HP,T.HERO)}
(async()=>{const res={};for(const h of heroes){A.RUN={};const row=[];
 for(let f=(process.env.ONLY9?8:0);f<9;f++){const cfg=A.scnCfg(h,f);cfg.human=null;cfg.kind='sim';const n=f===8?N9:N;const r=await A.simulate(n,cfg);const sd=A.CHARS[h].side;row.push((r[sd]+r.draw/2)/n)}if(process.env.ONLY9)row.unshift(...Array(8).fill(null));
 res[h]=row;console.log(h,row.map(x=>Math.round(x*100)).join(' '));require('fs').writeFileSync(out,JSON.stringify(res))}process.exit(0)})();
