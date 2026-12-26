// Başlangıç canı matrisinin sınaması: node canlar.js — her eşleşme iki yönde aynı mı, 25–39 içinde mi, fark korunuyor mu
require('./game.js');const A=global.__api,G=Object.keys(A.ASYM_HP);let n=0,s=0,h=0,ex=[];
for(const xm of [undefined,'kurultay'])for(const a of G)for(const b of G){if(a===b)continue;const cf={mode:'asym',kind:'1p',xm,chars:{red:a,blue:b}},x=A.asymHp(cf,a),y=A.asymHp(cf,b),[p,q]=A.canHam(a,b,xm);n++;
 const z=A.asymHp({...cf,chars:{red:b,blue:a}},a);if(x!==z||x<25||x>39||y<25||y>39||!(x>0)){h++;console.log('HATA',xm,a,b,x,y,z)}
 if(x-y!==p-q){if(Math.abs(p-q)<=14){h++;console.log('FARK',a,b)}else{s++;if(a<b)ex.push(`${xm?'K ':''}${a}-${b} ${p}-${q} → ${x}-${y}`)}}}
const bh=(r,b)=>{const c={mode:'asym',kind:'1p',boy:{},chars:{red:r,blue:b}};return[A.asymHp(c,r),A.asymHp(c,b)]},M={mode:'asym',kind:'1p',chars:{red:'erlik',blue:'ulgen_m'}};
for(const a of G.slice(0,9))for(const b of G.slice(9)){const x=bh(a,b),c={mode:'asym',chars:{red:a,blue:b}};if(x[0]!==A.asymHp(c,a)||x[1]!==A.asymHp(c,b)){h++;console.log('BOY',a,b,x)}}
// Ulu Ateş: 3. seviye, Katay (39) → 42 başlar, 42'ye iyileşir; kuşatma katının ortak canı değişmez
const at=(E,ch,me,op,bas)=>{const c={mode:'asym',kind:'sim',events:false,abFor:{red:true,blue:true},boy:{},chars:ch,human:null};if(bas){c.hp={[op]:bas};c.hpTav={[op]:{m:bas,t:300}}}A.boyAtes(c,me,ch[me],E);A.newG(c);return A.G.players.map(p=>p.hp+'/'+p.maxHp+'/'+p.hpTop).join(' ')};
const E3={b:{lv:6},es:{ates:3}};console.log('ateş3 bozkır',at(E3,{red:'erlik',blue:'katay'},'blue','red'),'| ateş3 kuşatma',at(E3,{red:'erlik',blue:'katay'},'blue','red',180),'| ateşsiz',at({b:{lv:6},es:{}},{red:'erlik',blue:'katay'},'blue','red',180));
console.log({eslesme:n,sigmayan:s/2,hata:h,boyEfendi:[bh('erlik','ulgen_m'),bh('erlik_m','katay')],efendi:[A.asymHp(M,'erlik'),A.asymHp(M,'ulgen_m')],scn:A.asymHp({...M,kind:'scn'},'erlik'),std:A.asymHp({...M,mode:'std'},'erlik')});
console.log(ex.join('\n'));const f=(a,b,x)=>{const c={mode:'asym',xm:x,chars:{red:a,blue:b}};return A.asymHp(c,a)+'-'+A.asymHp(c,b)};
if(process.argv[2])for(const x of [undefined,'kurultay'])for(const a of G.slice(0,9))console.log(a.padEnd(8),G.slice(9).map(b=>f(a,b,x)).join(' '));process.exit(h?1:0)
