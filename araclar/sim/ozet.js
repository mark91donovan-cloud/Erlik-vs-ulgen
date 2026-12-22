// yolculuk.js çıktısını özetler: node ozet.js <dosya…>
const fs=require('fs');for(const f of process.argv.slice(2)){const H={};for(const l of fs.readFileSync(f,'utf8').split('\n'))if(l){const o=JSON.parse(l);(H[o.hero]=H[o.hero]||[]).push(o)}
 console.log(f);for(const h in H){const L=H[h],t=L.map(o=>o.deneme).sort((a,b)=>a-b),m=t.reduce((a,b)=>a+b,0)/t.length,s=Math.sqrt(t.reduce((a,b)=>a+(b-m)**2,0)/Math.max(1,t.length-1)/t.length);
  const K=Array(9).fill(0).map((_,i)=>{const n=L.reduce((a,o)=>a+o.K[i][0],0);return n?Math.round(100*L.reduce((a,o)=>a+o.K[i][1],0)/n):'-'});
  console.log(h.padEnd(8),'n',t.length,'ort',m.toFixed(1),'±',(1.96*s).toFixed(1),'orta',t[t.length>>1],'%90',t[Math.floor(t.length*.9)],'bitmeyen',L.filter(o=>!o.bitti).length,'maç',(L.reduce((a,o)=>a+o.mac,0)/L.length).toFixed(0),'kat%',K.join(' '))}}
