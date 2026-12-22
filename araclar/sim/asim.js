// Asimetrik mod, yetenekler açık: bütün Yeraltı × Gök çiftleri. Kullanım: node asim.js <maç/çift> <red listesi> <çıktı.jsonl> [zorluk=legend]
// HP='{"erlik":29}' ile başlangıç sağlığı denenebilir (yalnız bu koşuda).
require('./game.js');const A=global.__api,fs=require('fs');
if(process.env.HP)Object.assign(A.ASYM_HP,JSON.parse(process.env.HP));
const N=+process.argv[2],R=process.argv[3].split(','),out=process.argv[4],D=process.argv[5]||'legend';
const B=(process.env.BLUES||'ulgen,pura,karsit,karakus,katay,ayata,gunana,mergen,kizagan').split(','),P=+process.env.PARCA||20;
// yarıda kalan koşu sürer: çıktıda yeterince maçı olan çift atlanır
const V={};if(fs.existsSync(out))for(const l of fs.readFileSync(out,'utf8').split('\n'))if(l){const o=JSON.parse(l);V[o.r+o.b]=(V[o.r+o.b]||0)+o.n}
(async()=>{for(let i=0;i<N;i+=P)for(const r of R)for(const b of B){if((V[r+b]||0)>i)continue;const x=await A.simulate(P,{mode:'asym',events:false,abFor:{red:true,blue:true},chars:{red:r,blue:b},diff:{red:D,blue:D}});
 fs.appendFileSync(out,JSON.stringify({r,b,n:P,w:x.red,l:x.blue,d:x.draw,t:x.turns})+'\n')}process.exit(0)})();
