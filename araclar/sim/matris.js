// Eşleşme başına can ölçümü: node matris.js <a> <b> <fark> <maç> <çıktı.jsonl> [xm] — a'nın canı +fark/2, b'ninki −fark/2 (ASYM_HP üstüne).
// CANLAR=dosya.json ({tanrı:can}) verilirse fark yerine o canlarla oynar.
// Aynı taraftan iki tanrı (Büyük Toy) maçların yarısında koltuk değiştirir. xm=kurultay o modun kurallarıyla oynar.
require('./game.js');const A=global.__api,fs=require('fs'),[,,a,b,d,n,out,xm]=process.argv,D=process.env.ZORLUK||'legend';
const K=process.env.CANLAR&&JSON.parse(fs.readFileSync(process.env.CANLAR)),ha=K?K[a]:A.ASYM_HP[a]+Math.ceil(d/2),hb=K?K[b]:A.ASYM_HP[b]-Math.floor(d/2),sa=A.CHARS[a].side,sb=A.CHARS[b].side;
(async()=>{let w=0,l=0,t=0;for(const ters of sa===sb?[0,1]:[0]){const m=sa===sb?n/2:+n,ka=ters?(sa==='red'?'blue':'red'):sa,kb=ka==='red'?'blue':'red',fac={};if(sa!==ka)fac[ka]=sa;if(sb!==kb)fac[kb]=sb;
 const x=await A.simulate(m,{mode:'asym',events:false,...(xm?{xm}:{}),fac,abFor:{red:true,blue:true},chars:{[ka]:a,[kb]:b},hp:{[ka]:ha,[kb]:hb},diff:{red:D,blue:D}});w+=x[ka]+x.draw/2;l+=x[kb]+x.draw/2;t+=x.turns*m}
 fs.appendFileSync(out,JSON.stringify({a,b,ha,hb,n:+n,w,t:Math.round(t),...(xm?{xm}:{})})+'\n');process.exit(0)})();
