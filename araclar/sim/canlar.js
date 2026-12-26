// Başlangıç canı matrisinin sınaması: node canlar.js — her eşleşme iki yönde aynı mı, 25–39 içinde mi, fark korunuyor mu
require('./game.js');const A=global.__api,G=Object.keys(A.ASYM_HP);let n=0,s=0,h=0,ex=[];
for(const xm of [undefined,'kurultay'])for(const a of G)for(const b of G){if(a===b)continue;const cf={mode:'asym',kind:'1p',xm,chars:{red:a,blue:b}},x=A.asymHp(cf,a),y=A.asymHp(cf,b),[p,q]=A.canHam(a,b,xm);n++;
 const z=A.asymHp({...cf,chars:{red:b,blue:a}},a);if(x!==z||x<25||x>39||y<25||y>39||!(x>0)){h++;console.log('HATA',xm,a,b,x,y,z)}
 if(x-y!==p-q){if(Math.abs(p-q)<=14){h++;console.log('FARK',a,b)}else{s++;if(a<b)ex.push(`${xm?'K ':''}${a}-${b} ${p}-${q} → ${x}-${y}`)}}}
const B={mode:'asym',kind:'1p',boy:{},chars:{red:'erlik',blue:'ulgen'}},M={mode:'asym',kind:'1p',chars:{red:'erlik',blue:'ulgen_m'}};
console.log({eslesme:n,sigmayan:s/2,hata:h,boy:[A.asymHp(B,'erlik'),A.asymHp(B,'ulgen')],efendi:[A.asymHp(M,'erlik'),A.asymHp(M,'ulgen_m')],scn:A.asymHp({...M,kind:'scn'},'erlik'),std:A.asymHp({...M,mode:'std'},'erlik')});
console.log(ex.join('\n'));const f=(a,b,x)=>{const c={mode:'asym',xm:x,chars:{red:a,blue:b}};return A.asymHp(c,a)+'-'+A.asymHp(c,b)};
if(process.argv[2])for(const x of [undefined,'kurultay'])for(const a of G.slice(0,9))console.log(a.padEnd(8),G.slice(9).map(b=>f(a,b,x)).join(' '));process.exit(h?1:0)
