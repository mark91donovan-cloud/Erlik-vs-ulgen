// Ceviri araci: JS kaynagindaki metin parcalarini bulur / Ingilizcesini yerine koyar.
// Birim: duz metinde dizenin tamami, HTML'de etiketler arasi parca (b,i,em,br,u birimin icinde kalir). {0},{1}… = ${ifade}
const acorn=require('./acorn.js');
const IC=/^<\/?(?:b|i|em|br|u)\s*\/?>$/;
const ATR=/\b(title|placeholder|alt|data-tip|aria-label|label)=("|')((?:(?!\2).)*)\2/g;
const HARF=/[A-Za-zÇĞİÖŞÜçğıöşüâîû]/;
function gez(n,f,ust){if(!n||typeof n.type!=='string')return;if(f(n,ust)===false)return;for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&typeof x.type==='string'&&gez(x,f,n));else if(v&&typeof v.type==='string')gez(v,f,n)}}
// metni birimlere ayir: [{t,u}] (u=ceviri birimi mi). {n} yer tutucular iceride; etiket icindeki tirnaklara bakmadan < > ile kesilir
function bol(s){const P=[];let son=0;const re=/<\/?[a-zA-Z][^<>]*>/g;let m;const at=(t,u)=>{if(t)P.push({t,u})};
  while(m=re.exec(s)){if(IC.test(m[0]))continue;at(s.slice(son,m.index),1);
    // etiketin icindeki cevrilebilir ozellikler
    let g=m[0],k=0,a;ATR.lastIndex=0;while(a=ATR.exec(g)){const i=a.index+a[0].length-1-a[3].length;at(g.slice(k,i),0);at(a[3],1);k=i+a[3].length}
    at(g.slice(k),0);son=m.index+m[0].length}
  at(s.slice(son),1);
  // yarim kalan etiketler (baska dizede tamamlanan): "...>" ya da "<div class=..." 
  const Q=[];for(const p of P){if(!p.u){Q.push(p);continue}let t=p.t;const a=t.lastIndexOf('<');if(a>=0&&/^<\/?[a-zA-Z]/.test(t.slice(a))&&!IC.test(t.slice(a).match(/^<[^>]*>?/)[0])){if(a)Q.push({t:t.slice(0,a),u:1});Q.push({t:t.slice(a),u:0})}else Q.push(p)}
  // bastaki/sondaki bosluk ve ic etiketi ayir
  const R=[];for(const p of Q){if(!p.u){R.push(p);continue}const m=p.t.match(/^(\s*)([\s\S]*?)(\s*)$/);if(m[1])R.push({t:m[1],u:0});if(m[2])R.push({t:m[2],u:1});if(m[3])R.push({t:m[3],u:0})}
  return R}
// cevrilecek gibi duruyor mu
const temiz=t=>t.replace(/\{\d+\}/g,' ').replace(/<[^>]*>/g,' ').replace(/&[a-z#0-9]+;/g,' ');
const aday=t=>/%\s*(<b>)?\{\d+\}|%\d/.test(t)||HARF.test(temiz(t));
// sablon parcasini sozluk anahtarina cevir: yer tutucular 0'dan, Turkce ek turu {0:in} diye yazilir. X'e ifadeler dolar
function birim(t,n,X){return t.replace(/\{(\d+)\}/g,(_,i)=>{const e=n.expressions[i],k=X.push(e)-1,a=e&&e.type==='CallExpression'&&e.callee.name==='ek'&&e.arguments[1];return `{${k}${a&&a.type==='Literal'?':'+a.value:''}}`})}
module.exports={birim,acorn,gez,bol,temiz,aday,HARF};
