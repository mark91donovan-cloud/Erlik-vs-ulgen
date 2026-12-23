// hızlı planDef eskisiyle aynı mı: gerçek maçlarda her çağrıyı ikisiyle de hesaplar; ardından aynı tohumla iki motorun maç sonucunu karşılaştırır
process.env.EVU_YAVAS='';require('./game.js');const {simulate}=global.__api,H=global.__hizli;
let n=0,f=0;global.__kars=(st,sw)=>{const a=H.eski(st,sw),b=H.yeni(st,sw);n++;if(!a!==!b||(a&&(Math.abs(a.cost-b.cost)>1e-9||a.dmg!==b.dmg||a.broke!==b.broke||a.first.sword!==b.first.sword||a.first.mode!==b.first.mode))){if(f++<3)console.log('FARK',JSON.stringify([st,sw,a,b]))}return a};
global.__setPlan(global.__kars);
const ev=global.__evDene();
(async()=>{const R=['erlik','temir','yabas','badis','komur','kistey','singay','matir','karas'],B=['ulgen','pura','karsit','karakus','katay','ayata','gunana','mergen','kizagan'];
 for(let i=0;i<9;i++)for(let j=0;j<9;j++)await simulate(+process.argv[2]||3,{mode:'asym',events:false,abFor:{red:true,blue:true},chars:{red:R[i],blue:B[j]},diff:{red:'hard',blue:'hard'}});
 await simulate(4,{mode:'asym',events:true,abFor:{red:true,blue:true},chars:{red:'erlik',blue:'ulgen'},diff:{red:'legend',blue:'legend'}});console.log('planDef',n,'fark',f,'evalPlay',ev());f+=ev()[1];process.exit(f?1:0)})();
