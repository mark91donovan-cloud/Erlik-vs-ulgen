/* Sandık oranları (yüzde) */
const TNR=[['pura','Pura','b'],['karsit','Karşıt','b'],['karakus','Karakuş','b'],['katay','Katay','b'],['ayata','Ay Ata','b'],['gunana','Gün Ana','b'],['mergen','Mergen','b'],['kizagan','Kızagan','b'],['temir','Temir','r'],['yabas','Yabaş','r'],['badis','Badiş','r'],['komur','Kömür','r'],['kistey','Kiştey','r'],['singay','Şıngay','r'],['matir','Matır','r'],['karas','Karaş','r']].map(([id,ad,s],i)=>{const r=i%8;return{id,ad,s,kat:r+1,kr:600+300*r,yt:100+25*r,st:405+255*r}});
const SIRA=['siradan','ender','destansi','efsanevi'],SANS=[66,23,9,2];
const O_YARMAK=[[20,40],[35,25],[60,10],[100,4],[150,1]],O_TAMGA_S=[[5,10],[10,6],[15,3],[25,1]],O_TAMGA_E=[[20,45],[30,25],[45,12],[70,6]],O_ARKA_E=8,O_ARKA_D=26,O_MKT_D=10,O_MKT_F=.15,MKT_K=[400,400,450,500,550,600,500,550].flatMap((b,i)=>[0,1,2,3].map(j=>({i:i*4+j,p:b+100*j}))),O_YET_D=16,O_PARCA_D=42,O_SET_D=6,PARCA_KAT=14;
const sec=(L,R)=>{let t=0;for(const e of L)t+=e[1];let x=R()*t;for(const e of L)if((x-=e[1])<0)return e[0];return L[0][0]};
/* D: {arka:Set, set:Set, kar:Set, parca:{id:[..]}, yet:Set}  */
function sandikIci(tier,D,R=Math.random){const ters=k=>sec(TNR.map(g=>[g,1/g[k]]),R);
 const Y=v=>({k:'yarmak',n:v}),T=(v,not)=>({k:'tamga',n:v,not}),yS=()=>Y(sec(O_YARMAK.slice(0,3),R)),tE=()=>T(sec(O_TAMGA_E.slice(0,3),R));
 const arka=()=>{const a=R()*24|0;if(D.arka.has(a))return T(250,'Bu kart arkası sende var');D.arka.add(a);return{k:'arka',a}};
 const set=()=>{const g=ters('st');if(D.set.has(g.id))return T(Math.round(g.st/2),`${g.ad} kart seti sende var`);D.set.add(g.id);return{k:'set',g}};
 const yet=()=>{const g=ters('yt'),i=g.id+(R()*2|0);if(D.yet.has(i))return T(Math.round(g.yt/2),'Bu yetenek sende hazır');D.yet.add(i);return{k:'yetenek',g,i}};
 const parca=()=>{const g=sec(TNR.map(g=>{const L=D.parca[g.id];return[g,(L&&L.length&&!D.kar.has(g.id)?PARCA_KAT:1)/g.kr]}),R),n=R()*4|0,L=D.parca[g.id]=D.parca[g.id]||[];if(D.kar.has(g.id)||L.includes(n))return T(Math.round(g.kr/8),D.kar.has(g.id)?`${g.ad} zaten açık`:`Bu ${g.ad} parçası sende var`);const v=[...L];L.push(n);const tam=L.length===4;if(tam)D.kar.add(g.id);return{k:'parca',g,n,var:v,tam}};
 const mkt=()=>{const c=sec(MKT_K.map(c=>[c,1/c.p]),R),M=D.mkt=D.mkt||new Set();if(M.has(c.i))return T(Math.round(c.p/2),'Bu market kartı sende var');M.add(c.i);return{k:'mkt',c}};
 if(tier==='siradan')return[R()<.8?Y(sec(O_YARMAK,R)):T(sec(O_TAMGA_S,R))];
 if(tier==='ender')return[yS(),R()*100<O_ARKA_E?arka():T(sec(O_TAMGA_E,R))];
 if(tier==='destansi')return[yS(),tE(),sec([[arka,O_ARKA_D],[mkt,O_MKT_D],[yet,O_YET_D],[parca,O_PARCA_D],[set,O_SET_D]],R)()];
 return[sec([[()=>Y(100),35],[()=>Y(150),20],[()=>T(15),27],[()=>T(25),18]],R)(),R()<O_MKT_F?mkt():arka(),sec([[parca,55],[yet,20],[set,25]],R)()]}
/* 14 günlük seri: hep eksik bir parça verir (oyundaki seriParca ile aynı ağırlık) */
function seriParca(D,R=Math.random){const L=TNR.filter(g=>!D.kar.has(g.id));if(!L.length)return;const g=sec(L.map(g=>[g,((D.parca[g.id]||[]).length?PARCA_KAT:1)/g.kr]),R),A=D.parca[g.id]=D.parca[g.id]||[],B=[0,1,2,3].filter(n=>!A.includes(n));A.push(B[R()*B.length|0]);if(A.length===4)D.kar.add(g.id)}
