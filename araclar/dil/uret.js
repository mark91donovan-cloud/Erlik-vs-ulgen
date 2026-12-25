// Ingilizce yamalari uretir.  node uret.js <ana.js> <sozluk.json> <cikti.json> [govde.html]
// cikti: {y:[atla,sil,"yaz",…], h:{html metni:cevirisi}}. Yama, Turkce kaynagin UTF-16 konumlarina gore yazilir (satir sonu \n olmali).
// Sozlukte olmayan Turkce metinler ekrana yazilir: yeni metin eklenince dil/en.json'a cevirisi (ayni kalacaksa null) eklenir.
const fs=require('fs'),{acorn,gez,bol,aday,birim}=require('./ortak.js');
const [,,JS,SOZ,CIK,HTML]=process.argv;const s=fs.readFileSync(JS,'utf8'),E=JSON.parse(fs.readFileSync(SOZ,'utf8'));
const A=acorn.parse(s,{ecmaVersion:'latest',sourceType:'script'});const P=[],EKSIK=new Map();const TR=/[çğışöüÇĞİŞÖÜ]/;
const bak=k=>{if(Object.prototype.hasOwnProperty.call(E,k))return E[k]==null?k:E[k];if(TR.test(k))EKSIK.set(k,(EKSIK.get(k)||0)+1);return k};
const hamT=t=>t.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${').replace(/\r/g,'\\r').replace(/<\/script/gi,'<\\/script');
const hamL=(t,q)=>t.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\r/g,'\\r').replace(new RegExp(q,'g'),'\\'+q).replace(/<\/script/gi,'<\\/script');
// onek ve sonek ayni kalan yerler yamaya girmez
function yama(P,a,b,yeni){const eski=s.slice(a,b);if(eski===yeni)return;let i=0,j=0;while(i<eski.length&&i<yeni.length&&eski[i]===yeni[i])i++;while(j<eski.length-i&&j<yeni.length-i&&eski[eski.length-1-j]===yeni[yeni.length-1-j])j++;P.push([a+i,eski.length-i-j,yeni.slice(i,yeni.length-j)])}
const uygula=(a,b,P)=>{P.sort((x,y)=>x[0]-y[0]);let o='',k=a;for(const[p,d,t]of P){o+=s.slice(k,p)+t;k=p+d}return o+s.slice(k,b)};
const kaynak=n=>{const Q=[];cevir(n,null,Q);return uygula(n.start,n.end,Q)};
function cevir(kok,ust,P){gez(kok,(n,u)=>{
  if(n.type==='VariableDeclarator'&&n.id.name==='CHANGELOG'){const e=n.init.elements[0];if(e)cevir(e,n.init,P);return false} // eski surum notlari cevrilmez
  if(n.type==='Property'&&!n.computed){cevir(n.value,n,P);return false}
  if(n.type==='Literal'&&typeof n.value==='string'){if(u&&u.type==='MemberExpression')return;
    const y=bol(n.value).map(p=>p.u&&aday(p.t)?bak(p.t):p.t).join('');if(y!==n.value){const q=s[n.start];yama(P,n.start,n.end,q+hamL(y,q)+q)}return}
  if(n.type==='TemplateLiteral'){let t='';n.quasis.forEach((q,i)=>{t+=q.value.cooked+(i<n.expressions.length?`{${i}}`:'')});
    let y='';for(const p of bol(t)){if(!p.u||!aday(p.t)){y+=p.t;continue}
      const N=[];p.t.replace(/\{(\d+)\}/g,(_,i)=>N[N.length]=+i);const X=[],k=birim(p.t,n,X),c=bak(k);
      y+=c===k?p.t:c.replace(/\{(\d+)(?::\w+)?\}/g,(_,i)=>`{${N[+i]}}`)}
    if(y===t){n.expressions.forEach(e=>cevir(e,n,P));return false}
    // yer tutucu sirasi degismediyse yalniz aradaki metinler yamalanir
    const S=y.split(/\{(\d+)\}/),ic=S.filter((_,i)=>i%2).map(Number);
    if(ic.length===n.expressions.length&&ic.every((x,i)=>x===i)){n.quasis.forEach((q,i)=>{if(S[2*i]!==q.value.cooked)yama(P,q.start,q.end,hamT(S[2*i]))});n.expressions.forEach(e=>cevir(e,n,P))}
    else yama(P,n.start,n.end,'`'+S.map((x,i)=>i%2?'${'+kaynak(n.expressions[+x])+'}':hamT(x)).join('')+'`');
    return false}
},ust)}
cevir(A,null,P);P.sort((a,b)=>a[0]-b[0]);const y=[];let k=0;for(const[p,d,t]of P){if(p<k)throw new Error('ust uste yama '+p);y.push(p-k,d,t);k=p+d}
const en=uygula(0,s.length,P);acorn.parse(en,{ecmaVersion:'latest',sourceType:'script'}); // bozuk cikarsa burada durur
const h={};if(HTML){const g=fs.readFileSync(HTML,'utf8').replace(/<svg[\s\S]*?<\/svg>/g,'');const ekle=t=>{t=t.trim();if(!t||!/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t))return;const c=bak(t);if(c!==t)h[t]=c};
  g.replace(/>([^<]+)</g,(_,t)=>ekle(t));g.replace(/\b(?:title|placeholder|alt)="([^"]+)"/g,(_,t)=>ekle(t))}
fs.writeFileSync(CIK,JSON.stringify({y,h}));if(process.env.DIL_EN)fs.writeFileSync(process.env.DIL_EN,en);
console.log('Ingilizce:',P.length,'yama,',Object.keys(h).length,'html metni'+(EKSIK.size?`, CEVIRISI EKSIK ${EKSIK.size}:\n  `+[...EKSIK.keys()].slice(0,+process.env.DIL_COK||40).map(x=>x.slice(0,160)).join('\n  '):''));
