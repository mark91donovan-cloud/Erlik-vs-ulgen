// node cikar.js <js> : butun birimler + satir + tur
const fs=require('fs'),{acorn,gez,bol,aday,temiz,birim}=require('./ortak.js');
const s=fs.readFileSync(process.argv[2],'utf8');const A=acorn.parse(s,{ecmaVersion:'latest',locations:true,sourceType:'script'});
const M=new Map();const S=s,ek=(u,n,tur,ust)=>{let r=M.get(u);if(!r)M.set(u,r={u,n:0,l:[],tur:new Set});r.n++;if(r.l.length<4)r.l.push(n.loc.start.line);r.tur.add(tur)};
gez(A,(n,ust)=>{
  if(n.type==='VariableDeclarator'&&n.id.name==='CHANGELOG')return false;
  if(n.type==='Literal'&&typeof n.value==='string'){const t=ust&&ust.type==='Property'&&ust.key===n?'anahtar':ust&&ust.type==='MemberExpression'?'uye':ust&&ust.type==='BinaryExpression'&&/==/.test(ust.operator)?'esit':'duz';for(const p of bol(n.value))if(p.u&&aday(p.t))ek(p.t,n,t)}
  if(n.type==='TemplateLiteral'){let t='';n.quasis.forEach((q,i)=>{t+=q.value.cooked+(i<n.expressions.length?`{${i}}`:'')});
    // her birim kendi icinde 0'dan numaralanir
    for(const p of bol(t))if(p.u&&aday(p.t)){const X=[],k=birim(p.t,n,X);ek(k,n,'sablon');const r=M.get(k);r.x=r.x||X.map(e=>s.slice(e.start,e.end).slice(0,26))}}
});
process.stdout.write(JSON.stringify([...M.values()].map(r=>({...r,tur:[...r.tur]}))));
