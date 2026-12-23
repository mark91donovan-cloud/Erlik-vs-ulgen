require('./stub.js');

const ART=new Proxy({},{get:()=>""});
// Gömülü resimler uzun metin yerine kısa blob adresiyle kullanılır: her çizimde megabaytlarca metin işlenmez. Önce tek resimle denenir (izin yoksa eski hali sürer).
const ARTIM=[];
(function artBlob(){if(typeof URL==='undefined'||!URL.createObjectURL||typeof Image==='undefined'||typeof document==='undefined')return;
 const cev=v=>{const b=atob(v.slice(v.indexOf(',')+1)),n=b.length,a=new Uint8Array(n);for(let k=0;k<n;k++)a[k]=b.charCodeAt(k);return URL.createObjectURL(new Blob([a],{type:v.slice(5,v.indexOf(';'))}))};
 const kart=k=>/^((red|blue)_|sp_|uq_|arka_)/.test(k),L=Object.keys(ART).filter(k=>/^data:image\/[a-z]+;base64,/.test(ART[k])).sort((a,b)=>kart(b)-kart(a));if(!L.length)return;
 const yukle=(k,ok,no)=>{let u;try{u=cev(ART[k])}catch(e){return no()}const m=new Image();m.onload=()=>ok(u,m);m.onerror=no;m.src=u};
 yukle(L[0],(u,m)=>{try{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(m,0,0,1,1);x.getImageData(0,0,1,1)}catch(e){return}
  let i=0;const git=()=>{if(i>=L.length)return;const k=L[i++];yukle(k,(u,m)=>{ART[k]=u;if(kart(k)){ARTIM.push(m);if(m.decode)m.decode().catch(()=>{})}setTimeout(git,0)},()=>setTimeout(git,0))};git();git()},()=>{})})();
/* ================= PROFİLLER: her profilin kayıtları ayrı ================= */
const PROF_G=new Set(['evu_profiles','evu_opt']);
const _LS=(()=>{try{return window.localStorage}catch(e){return null}})();
const _SG=Storage.prototype.getItem,_SS=Storage.prototype.setItem,_SR=Storage.prototype.removeItem;
let PROFS=(()=>{try{return JSON.parse(_SG.call(_LS,'evu_profiles')||'null')}catch(e){return null}})();
const curProf=()=>PROFS&&PROFS.list.find(x=>x.id===PROFS.cur)||null;
const PNS=()=>{const p=curProf();return p?p.ns:''};
const pk=k=>(typeof k==='string'&&k.startsWith('evu_')&&!PROF_G.has(k)&&PNS())?'evu_'+PNS()+k.slice(4):k;
if(_LS){Storage.prototype.getItem=function(k){return _SG.call(this,this===_LS?pk(k):k)};Storage.prototype.setItem=function(k,v){return _SS.call(this,this===_LS?pk(k):k,v)};Storage.prototype.removeItem=function(k){return _SR.call(this,this===_LS?pk(k):k)}}
const saveProfs=()=>{try{_SS.call(_LS,'evu_profiles',JSON.stringify(PROFS))}catch(e){}};
// profilin mantıksal anahtarları (dışa/içe aktarma ve silme için)
function profRawKeys(ns){const out=[];if(!_LS)return out;for(let i=0;i<_LS.length;i++){const k=_LS.key(i);if(!k||!k.startsWith('evu_')||PROF_G.has(k))continue;
  if(ns){if(k.startsWith('evu_'+ns))out.push(k)}else if(!/^evu_P\d+~/.test(k))out.push(k)}return out}
const profName=()=>{const p=curProf();return p?p.name:'Oyuncu'};

/* ================== AYARLAR (kolayca değiştirilebilir) ================== */
// Gerçek kart listesi (her renk 48 kart). [tür, değer, özellik, adet]
// tür: sword(Kılıç) shield(Kalkan) heal(Sağlık) hammer(Çekiç)
// özellik: fast(Hızlı saldırı) pierce(Kalkan delen) repeat(Tekrar saldırı) lethal(Ölümcül darbe) plus(+ birleşebilir kalkan)
const DECK=[
 ['hammer',1,null,2],['hammer',2,null,1],['hammer',3,null,1],
 ['shield',2,'plus',1],['shield',3,'plus',1],['shield',4,null,1],['shield',5,null,1],['shield',6,null,1],['shield',7,null,1],['shield',8,null,1],['shield',9,null,1],['shield',10,null,1],
 ['heal',2,null,1],['heal',3,null,1],['heal',4,null,1],['heal',5,null,1],['heal',6,null,1],['heal',7,null,1],['heal',8,null,1],['heal',9,null,1],['heal',10,null,1],
 ['sword',2,'fast',1],['sword',2,'repeat',2],['sword',3,'fast',1],['sword',3,'repeat',2],
 ['sword',4,null,2],['sword',4,'pierce',1],['sword',4,'fast',1],
 ['sword',5,null,2],['sword',5,'pierce',1],['sword',5,'fast',1],
 ['sword',6,null,2],['sword',6,'pierce',1],['sword',7,null,2],['sword',7,'pierce',1],
 ['sword',8,null,2],['sword',9,'lethal',2],['sword',10,'lethal',2],
];
const START_HP=30, MAX_HP=39, HAND_DRAW=3, MAX_SWAP=3, MAX_RESERVE=3, MAX_PLAY=3, SHIELD_MAX=10;
const STRICT_ORDER=true; // true: eşit değerli kılıç da sıralamayı bozar (kalkan kırılır)
const KEEP_STACK_ON_REPLACE=true; // kalkan değişince kalan kılıçlar yeni kalkanın üstünde kalır
// Asimetrik mod desteleri (her biri 48 kart). Erlik saldırgan, Ülgen savunmacı.
const DECK_ASYM={
 red:[
  ['hammer',1,null,2],['hammer',2,null,1],['hammer',3,null,1],
  ['shield',3,'plus',1],['shield',4,null,1],['shield',5,null,2],['shield',6,null,1],['shield',7,null,1],['shield',8,null,1],
  ['heal',3,null,1],['heal',4,null,1],['heal',5,null,1],['heal',6,null,1],['heal',8,null,1],
  ['sword',2,'fast',1],['sword',2,'repeat',1],['sword',3,'fast',1],['sword',3,'repeat',2],
  ['sword',4,null,2],['sword',4,'pierce',1],['sword',4,'fast',1],
  ['sword',5,null,2],['sword',5,'pierce',1],['sword',5,'fast',1],['sword',5,'repeat',1],
  ['sword',6,null,3],['sword',6,'pierce',1],['sword',6,'repeat',1],
  ['sword',7,null,2],['sword',7,'pierce',1],['sword',7,'fast',1],['sword',7,'repeat',1],
  ['sword',8,null,2],['sword',8,'repeat',1],['sword',9,'lethal',2],['sword',9,'fast',1],['sword',10,'lethal',2],
 ],
 blue:[
  ['hammer',1,null,2],['hammer',2,null,2],['hammer',3,null,1],
  ['shield',2,'plus',2],['shield',3,'plus',2],['shield',4,null,1],['shield',5,null,1],['shield',6,null,1],['shield',7,null,1],['shield',8,null,1],['shield',9,null,1],['shield',10,null,1],
  ['heal',2,null,1],['heal',3,null,1],['heal',4,null,2],['heal',5,null,1],['heal',6,null,2],['heal',7,null,1],['heal',8,null,1],['heal',9,null,1],['heal',10,null,1],
  ['sword',2,'fast',1],['sword',2,'repeat',1],['sword',3,'fast',1],['sword',3,'repeat',1],
  ['sword',4,null,2],['sword',4,'pierce',1],['sword',4,'fast',1],
  ['sword',5,null,2],['sword',5,'pierce',1],['sword',6,null,2],['sword',6,'pierce',1],
  ['sword',7,null,2],['sword',7,'pierce',1],['sword',8,null,2],['sword',9,'lethal',1],['sword',10,'lethal',1],
 ]};
// Karakter yetenekleri
const ABIL={
 red:[{key:'harvest',name:'Ruh Hasadı',uses:2,kind:'reveal',desc:'Bugün kılıçlarınla rakibe verdiğin hasarın %60\'ı kadar (asimetrik modda %75\'i) iyileşirsin (yukarı yuvarlanır, en fazla 39).'},
      {key:'pact',name:'Kara Pazarlık',uses:2,kind:'instant',desc:'2 sağlık ödersin ve 3 kart çekersin.'}],
 blue:[{key:'veil',name:'Gök Perdesi',uses:1,kind:'reveal',desc:'Bugün rakibin oynadığı en yüksek değerli kılıç etkisiz kalır ve sahibinin ıskartasına gider.'},
      {key:'moon',name:'Ay Işığı',uses:1,kind:'instant',desc:'Kalkanının üstündeki en üst 2 rakip kılıcı oyun dışına atarsın ve 2 sağlık kazanırsın.'}]};
// Tanrı yetenekleri: anahtar: [tanrı, ad, kullanım, tür, açıklama]
const GAB={
 yolu:['pura','Yıldız Yolu',1,'instant','Destenin üstündeki 3 karta bakarsın; birini eline alırsın, kalanlar desteye geri döner.'],
 isik:['pura','Işık Perdesi',1,'reveal','Bugün rakibin oynadığı en küçük kılıç etkisiz kalır ve ıskartaya gider.'],
 ters:['karsit','Ters Esinti',1,'reveal','Bugün rakibin kılıçlarının tüm özellikleri (hızlı, kalkan delen, tekrar, ölümcül ve tanrı kartı etkileri) geçersiz olur.'],
 savur:['karsit','Geri Savurma',2,'instant','Kalkanındaki en üst rakip kılıcı rakibin eline geri gönderirsin.'],
 kgoz:['karakus','Kartal Gözü',2,'instant','2 kart çekersin, ardından elinden 1 kartı ıskartaya atarsın.'],
 dalis:['karakus','Dalış',1,'reveal','Bugün yalnızca 1 kılıç oynadıysan o kılıç +4 hasar verir.'],
 dag:['katay','Dağ Gibi',1,'reveal','Bugün kalkanın kırılmaz.'],
 kut:['katay','Kut Pınarı',1,'instant','3 sağlık kazanırsın; sağlığın 15 veya altındaysa 6 kazanırsın.'],
 dolunay:['ayata','Dolunay',1,'instant','Hemen 2 sağlık kazanırsın; sonraki 2 gün başında da 2\'şer sağlık kazanırsın.'],
 tutulma:['ayata','Ay Tutulması',1,'reveal','Bugün rakibin Sağlık kartları etkisiz kalır.'],
 gunisigi:['gunana','Gün Işığı',1,'reveal','Bugün oynadığın tüm kılıçlar +2 hasar verir.'],
 safak:['gunana','Şafak',1,'instant','3 sağlık kazanırsın ve 1 kart çekersin.'],
 kusursuz:['mergen','Kusursuz Atış',1,'reveal','Bugün oynadığın en büyük kılıç kalkanla karşılanamaz ve +2 hasar verir.'],
 sadak:['mergen','Sadak',1,'instant','Iskartandaki bir kılıcı eline alırsın.'],
 nara:['kizagan','Savaş Narası',1,'instant','Bugün 1 fazla kart oynayabilirsin.'],
 duvar:['kizagan','Kalkan Duvarı',1,'reveal','Bugün oynadığın her kılıç için kalkanın +1 olur (en fazla 10).'],
 doven:['temir','Demir Döven',1,'instant','Elindeki bir kılıcın değeri bu oyun boyunca +2 olur (en fazla 10).'],
 ors:['temir','Örs',1,'instant','Kalkanın yoksa Kalkan 4 kurarsın; varsa kalkanın +2 olur (en fazla 10).'],
 zehir:['yabas','Zehir',1,'reveal','Bugün rakibin sağlığına kılıçla hasar verdiysen, rakip sonraki 3 gün başında 1\'er hasar alır.'],
 deri:['yabas','Deri Değiştirme',1,'instant','Kalkanındaki tüm rakip kılıçlar sahibinin ıskartasına gider.'],
 kemgoz:['badis','Kem Göz',1,'instant','Rakibin elinden rastgele 1 kart ıskartaya gider.'],
 ugur:['badis','Uğursuzluk',1,'reveal','Rakip bugün kalkan oynarsa o kalkan 2 eksik değerle girer (en az 1).'],
 karaalev:['komur','Kara Alev',1,'reveal','Bugün rakibin kalkanı, senin kılıçlarına karşı değerinin yarısıyla sayılır.'],
 kul:['komur','Kül Fırtınası',1,'instant','Rakip 4 hasar alır; kalkanın yoksa sen de 2 hasar alırsın.'],
 kanemme:['kistey','Kan Emme',1,'reveal','Bugün rakibin Sağlık kartları yarı etkili olur.'],
 yarasa:['kistey','Yarasa Sürüsü',2,'instant','Rakibe doğrudan 2 hasar verirsin.'],
 kemik:['singay','Kemik Kırma',1,'instant','Rakibin kalkanını hemen kırarsın.'],
 kzirh:['singay','Kemik Zırh',1,'reveal','Bugün aldığın toplam kılıç hasarı 3 azalır.'],
 kahir:['matir','Kahır',1,'reveal','Bugün en büyük kılıcının kalkandan sonra kalan hasarı 1,5 katına çıkar (aşağı yuvarlanır).'],
 solen:['matir','Kanlı Şölen',1,'instant','3 sağlık kazanırsın; bugün kılıçların +1 hasar verir.'],
 ordu:['karas','Karanlık Ordu',1,'instant','2 kart çekersin ve bugün 1 fazla kart oynayabilirsin.'],
 harac:['karas','Haraç',1,'reveal','Bugün rakibin oynadığı en küçük değerli kart etkisiz kalır ve oyun dışına çıkar.'],
};
// Tanrı özel kartları: her biri 4 değer × 2 adet, yalnızca asimetrik mod ve senaryoda
const UNQ={
 kayan:{god:'pura',name:'Kayan Yıldız',type:'sword',vals:[1,2,3,4],sp:'fast',desc:'Hızlı saldırı. Doğrudan sağlığa isabet ederse 1 kart çekip elinden 1 kartı ıskartaya atarsın.'},
 ruzgar:{god:'karsit',name:'Rüzgâr Kalkanı',type:'shield',vals:[3,5,7,9],desc:'Hızlı saldırılar da bu kalkana çarpar (kalkanla karşılanabilir).'},
 pence:{god:'karakus',name:'Kartal Pençesi',type:'sword',vals:[3,4,7,9],desc:'Sağlığa isabet ederse rakibin elinden rastgele 1 kart ıskartaya gider.'},
 kaya:{god:'katay',name:'Kaya Kalkanı',type:'shield',vals:[3,4,7,8],desc:'Birleştirilemez. Sıra bozulunca kırılmak yerine değeri 3 düşer; 3\'ün altına inerse kırılır.'},
 aysuyu:{god:'ayata',name:'Ay Suyu',type:'heal',vals:[2,3,4,5],desc:'İyileştirir ve kalkanındaki en üst rakip kılıcı sahibinin ıskartasına gönderir.'},
 mizrak:{god:'gunana',name:'Güneş Mızrağı',type:'sword',vals:[2,3,6,7],desc:'Kalkana çarparsa o kalkanın değeri kalıcı olarak 1 düşer.'},
 delici:{god:'mergen',name:'Delici Ok',type:'sword',vals:[2,3,5,6],desc:'Kalkana çarparsa kalkan değerinin yarısını yok sayar (aşağı yuvarlanır).'},
 balta:{god:'kizagan',name:'Savaş Baltası',type:'sword',vals:[6,7,9,10],sp:'lethal',desc:'Ölümcül darbe ve tekrar saldırı özelliklerine birlikte sahiptir.'},
 demir:{god:'temir',name:'Demir Kalkan',type:'shield',vals:[2,4,6,8],desc:'Kırılınca yerinde Kalkan 2 kalır.'},
 dis:{god:'yabas',name:'Zehirli Diş',type:'sword',vals:[1,2,4,5],sp:'fast',desc:'Hızlı saldırı. İsabet ederse rakip sonraki gün başında 1 hasar daha alır.'},
 bakis:{god:'badis',name:'Kem Bakış',type:'sword',vals:[1,2,5,6],desc:'Sağlığa isabet ederse rakip sonraki gün 1 eksik kart çeker.'},
 kor:{god:'komur',name:'Kor Kılıç',type:'sword',vals:[4,5,7,9],desc:'Kalkan hasarın tamamını durdursa bile rakibe en az 2 hasar verir.'},
 gece:{god:'kistey',name:'Gece Pençesi',type:'sword',vals:[2,3,6,7],desc:'Sağlığa isabet ederse verdiği hasarın yarısı kadar iyileşirsin.'},
 parca:{god:'singay',name:'Parçalayıcı',type:'sword',vals:[2,3,5,6],desc:'Kalkana çarparsa, hasar hesaplandıktan sonra o kalkanı sıradan bağımsız kırar.'},
 agir:{god:'matir',name:'Ağır Balta',type:'sword',vals:[3,4,8,9],desc:'Her zaman en son çözülür. Rakibin kalkanı 5 veya daha düşükse kalkanla karşılanamaz.'},
 asker:{god:'karas',name:'Kara Asker',type:'sword',vals:[4,5,6,7],desc:'Aynı gün oynadığın her başka kılıç için +1 hasar verir.'},
};
// Market'e özel kartlar: iki taraf da alabilir, değer değer satılır. Yalnız çevrimiçi destede. Özel kart sayılır.
// UNQ içinde numaralandırılmazlar: Object.entries(UNQ) yalnız tanrı kartlarını verir, UNQ[k] ikisini de bulur.
const MUQ={
 kurt:{name:'Kurt Dişi',type:'sword',vals:[2,3,5,6],pr:400,ic:'🐺',desc:'Sağlığın rakibinkinden azsa +3 hasar verir.'},
 turna:{name:'Turna Tüyü',type:'heal',vals:[1,2,3,4],pr:400,ic:'🪶',desc:'İyileştirir. Sağlığın rakibinden azsa sana 1 kart çektirir.'},
 bengu:{name:'Bengü Taş',type:'shield',vals:[2,3,5,6],pr:450,ic:'🗿',desc:'Günü kırılmadan bitirirse ertesi gün değeri 1 artar (en fazla +3).'},
 ayna:{name:'Ayna Kalkan',type:'shield',vals:[3,4,6,7],pr:500,ic:'🪞',desc:'Karşıladığı ilk kılıç, sahibine 1 hasar yansıtır.'},
 yada:{name:'Yada Taşı',type:'sword',vals:[1,3,5,7],pr:550,ic:'⛈',desc:'Oynandığı gün rakibin sağlık kartları yarı etkili olur.'},
 kunay:{name:'Kün-Ay Kılıcı',type:'sword',vals:[3,4,6,8],pr:600,ic:'🌗',desc:'Tek günlerde hızlı saldırı, çift günlerde tekrar saldırı yapar.'},
};
for(const [k,v] of Object.entries(MUQ)){v.mk=1;Object.defineProperty(UNQ,k,{value:v,enumerable:false})}
const MUQ_EMB={kurt:'<path d="M14 12 L34 30 Q50 22 66 30 L86 12 L82 52 Q74 78 50 92 Q26 78 18 52 Z M32 46 L44 54 L34 58 Z M68 46 L56 54 L66 58 Z M42 72 L50 80 L58 72 Z" fill-rule="evenodd" stroke="none"/>',
 turna:'<path d="M22 90 Q26 54 48 32 Q64 14 84 10 Q84 36 66 56 Q50 72 34 76 L28 92 Z M34 70 Q50 52 70 26 Q48 44 34 70 Z" fill-rule="evenodd" stroke="none"/>',
 bengu:'<path d="M32 92 L26 30 Q50 -4 74 30 L68 92 Z M40 36 h20 v7 h-20 Z M40 52 h20 v7 h-20 Z M40 68 h20 v7 h-20 Z" fill-rule="evenodd" stroke="none"/>',
 ayna:'<path d="M50 6 L86 18 Q88 66 50 94 Q12 66 14 18 Z M50 18 L25 27 Q26 60 50 79 Q74 60 75 27 Z M36 34 L52 28 L38 58 Z" fill-rule="evenodd" stroke="none"/>',
 yada:'<path d="M58 4 L20 56 H44 L34 96 L80 40 H54 Z" stroke="none"/>',
 kunay:'<path d="M50 14 A36 36 0 1 0 50 86 Z M56 14 A36 36 0 0 1 56 86 Q74 66 74 50 Q74 34 56 14 Z M4 47 h7 v6 h-7 Z" fill-rule="evenodd" stroke="none"/>'};
const uqEmb=k=>UNQ[k].mk?MUQ_EMB[k]:EMB[CHARS[UNQ[k].god].emb];
const mcOwn=(k,v)=>(tmgGet().mc||[]).includes(k+v),mcPrice=(k,v)=>UNQ[k].pr+100*UNQ[k].vals.indexOf(v);
const TUNE={kayanDraw:2,korMin:2};
const GODAB={};
setTimeout(()=>{for(const [k,v] of Object.entries(GAB)){const e=EMB[CHARS[v[0]].emb];const second=GODAB[v[0]][1]===k;
 AB_SVG[k]=second?`<svg viewBox="0 0 100 100" fill="currentColor" stroke="currentColor"><circle cx="50" cy="50" r="46" fill="none" stroke-width="6"/><g transform="translate(17 17) scale(.66)">${e}</g></svg>`:`<svg viewBox="0 0 100 100" fill="currentColor" stroke="currentColor">${e}</svg>`}},0);for(const [k,v] of Object.entries(GAB))(GODAB[v[0]]=GODAB[v[0]]||[]).push(k);
const GODUQ={};for(const [k,v] of Object.entries(UNQ))GODUQ[v.god]=k;
const ABALL=[...ABIL.red,...ABIL.blue,...Object.entries(GAB).map(([key,[god,name,uses,kind,desc]])=>({key,god,name,uses,kind,desc}))];
const abKind=a=>a.kind==='reveal'?'Gizli':'Kart oynama';
const abKindTip=a=>a.kind==='reveal'?'Gizlice hazırlanır, kartlar açılınca etkisini gösterir.':'Kart oynama sırasında hemen etkisini gösterir.';
const abKeys=id=>GODAB[id]||ABIL[CHARS[id].side].map(a=>a.key);
// tanrı destesi: asimetrik desteden aynı türdeki en yakın değerli 8 kart çıkar, 8 özel kart girer
function godDeck(side,id){
 const base=DECK_ASYM[side].map(e=>[...e]);const k=GODUQ[id];if(!k) return base;const U=UNQ[k];
 for(const v of U.vals){for(let n=0;n<2;n++){
  const c=base.filter(e=>e[0]===U.type&&e[3]>0&&!e[4]).sort((a,b)=>Math.abs(a[1]-v)-Math.abs(b[1]-v)||(a[2]?1:0)-(b[2]?1:0))[0];if(c)c[3]--}}
 const out=base.filter(e=>e[3]>0);for(const v of U.vals) out.push([U.type,v,U.sp||null,2,k]);return out;
}
const abList=p=>p.abl?p.abl.map(k=>ABALL.find(a=>a.key===k)).filter(Boolean):ABIL[p.fac||p.side];
let FAST=false;
const AB_CFG={pactCost:2,pactDraw:3,moonHeal:2,moonRemove:2,harvestFrac:.6,harvestFracAsym:.75}; // simülasyonla dengelendi (asimetrikte Erlik–Ülgen dengesi için %75)
/* ---------------- karakterler ---------------- */
// Gök tanrıları (Erlik'in yükselişinde aşağıdan yukarı) ve yeraltı tanrıları (Ülgen'in inişinde yukarıdan aşağı)
const CHARS={
 erlik:{name:'Erlik',side:'red',title:'Yeraltının Efendisi',emb:'horns'},
 ulgen:{name:'Ülgen',side:'blue',title:'Göğün Efendisi',emb:'wings'},
 pura:{name:'Pura',side:'blue',title:'Göğün 1. katı',emb:'star'},
 karsit:{name:'Karşıt',side:'blue',title:'Göğün 2. katı',emb:'wind'},
 karakus:{name:'Karakuş',side:'blue',title:'Göğün 3. katı',emb:'bird'},
 katay:{name:'Katay',side:'blue',title:'Göğün 4. katı',emb:'mountain'},
 ayata:{name:'Ay Ata',side:'blue',title:'Göğün 5. katı',emb:'moon'},
 gunana:{name:'Gün Ana',side:'blue',title:'Göğün 6. katı',emb:'sun'},
 mergen:{name:'Mergen',side:'blue',title:'Göğün 7. katı',emb:'bow'},
 kizagan:{name:'Kızagan',side:'blue',title:'Göğün 8. katı',emb:'swords'},
 temir:{name:'Temir',side:'red',title:'Yeraltının -1. katı',emb:'anvil'},
 yabas:{name:'Yabaş',side:'red',title:'Yeraltının -2. katı',emb:'snake'},
 badis:{name:'Badiş',side:'red',title:'Yeraltının -3. katı',emb:'eye'},
 komur:{name:'Kömür',side:'red',title:'Yeraltının -4. katı',emb:'flame'},
 kistey:{name:'Kiştey',side:'red',title:'Yeraltının -5. katı',emb:'bat'},
 singay:{name:'Şıngay',side:'red',title:'Yeraltının -6. katı',emb:'claw'},
 matir:{name:'Matır',side:'red',title:'Yeraltının -7. katı',emb:'axe'},
 karas:{name:'Karaş',side:'red',title:'Yeraltının -8. katı',emb:'crown'},
 erlik_m:{name:'Efendi Erlik',side:'red',title:'Yeraltının Mutlak Efendisi',emb:'horns',master:true},
 ulgen_m:{name:'Efendi Ülgen',side:'blue',title:'Göğün Mutlak Efendisi',emb:'wings',master:true},
};
const EMB={
 horns:'<path d="M42 54C22 54 6 40 8 8c6 16 16 28 36 32z"/><path d="M58 54c20 0 36-14 34-46-6 16-16 28-36 32z"/><path d="M50 30l16 22-16 42-16-42z"/><path d="M50 48l6 8-6 18-6-18z" fill="#7a0f0a" stroke="none"/>',
 wings:'<path d="M50 30c-8-14-26-22-46-18 10 6 14 12 14 18-8-2-14 0-18 4 10 2 16 6 20 12-6 0-10 2-12 6 12 0 22 4 30 10 2-12 8-24 12-32z"/><path d="M50 30c8-14 26-22 46-18-10 6-14 12-14 18 8-2 14 0 18 4-10 2-16 6-20 12 6 0 10 2 12 6-12 0-22 4-30 10-2-12-8-24-12-32z"/><path d="M50 40l12 18-12 34-12-34z"/><path d="M50 52l5 7-5 14-5-14z" fill="#0a2a6a" stroke="none"/>',
 star:'<path d="M50 8l9 27 28-6-19 21 19 21-28-6-9 27-9-27-28 6 19-21-19-21 28 6z"/>',
 wind:'<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M14 38h46a12 12 0 1 0-12-12"/><path d="M10 54h66a12 12 0 1 1-12 12"/><path d="M20 70h26"/></g>',
 bird:'<path d="M50 62c-6-14-22-26-42-26 14 6 22 14 26 24-8-2-14 0-18 4 12 0 22 4 34 14 12-10 22-14 34-14-4-4-10-6-18-4 4-10 12-18 26-24-20 0-36 12-42 26z"/><circle cx="50" cy="44" r="7"/>',
 mountain:'<path d="M6 82l28-48 12 18 14-26 34 56z"/><path d="M60 26l7 12-7-3-7 3z" fill="#fff6dc"/>',
 moon:'<path d="M66 12a40 40 0 1 0 24 60A32 32 0 0 1 66 12z"/>',
 sun:'<circle cx="50" cy="50" r="20"/><g stroke-width="6" stroke-linecap="round"><path d="M50 8v14M50 78v14M8 50h14M78 50h14M20 20l10 10M70 70l10 10M20 80l10-10M70 30l10-10"/></g>',
 bow:'<path d="M28 10c34 10 34 70 0 80" fill="none" stroke-width="7"/><path d="M28 10v80" stroke-width="2.5"/><path d="M22 50h56" stroke-width="5"/><path d="M90 50l-14-8v16z"/>',
 swords:'<g stroke-width="7" stroke-linecap="round"><path d="M18 18l60 60M82 18L22 78"/></g><path d="M12 72l16 16M72 88l16-16" stroke-width="9" stroke-linecap="round"/>',
 anvil:'<path d="M10 30h58c0 10 10 16 24 16-6 6-16 8-26 8l-6 12h10v12H26V66h10l-6-12C18 54 10 44 10 30z"/>',
 snake:'<path d="M70 18c-22 0-30 14-20 24s22 12 12 26-34 8-40 0" fill="none" stroke-width="10" stroke-linecap="round"/><circle cx="72" cy="18" r="9"/>',
 eye:'<path d="M6 50c20-26 68-26 88 0-20 26-68 26-88 0z"/><circle cx="50" cy="50" r="15" fill="#3a0a0a"/><circle cx="50" cy="50" r="6"/>',
 flame:'<path d="M50 6c6 18 28 28 28 52a28 28 0 0 1-56 0c0-14 8-20 12-30 2 10 8 14 12 14-4-14 0-26 4-36z"/><path d="M50 52c4 8 12 10 12 20a12 12 0 0 1-24 0c0-6 6-10 12-20z" fill="#3a0a0a"/>',
 bat:'<path d="M50 40l6-8 2 10c10-8 24-10 38-4-8 4-10 12-8 20-8-6-16-4-20 2-4-6-10-6-14 0-2-8-2-10-4-12-2 2-2 4-4 12-4-6-10-6-14 0-4-6-12-8-20-2 2-8 0-16-8-20 14-6 28-4 38 4l2-10z"/>',
 claw:'<g stroke-width="8" stroke-linecap="round"><path d="M26 14c10 24 10 50 0 74"/><path d="M50 10c10 26 10 54 0 80"/><path d="M74 14c10 24 10 50 0 74"/></g>',
 axe:'<path d="M46 8h8v86h-8z"/><path d="M54 14c22 0 34 12 36 30-14-6-24-4-36 4z"/><path d="M46 14c-22 0-34 12-36 30 14-6 24-4 36 4z"/>',
 crown:'<path d="M12 74l-4-46 22 18 20-30 20 30 22-18-4 46z"/><path d="M12 80h76v10H12z"/><path d="M8 28c-6-8-4-18 4-22M92 28c6-8 4-18-4-22" fill="none" stroke-width="5"/>',
};
const PICCACHE={};
function charPic(id,frame=false){
 if(id==='erlik') return frame?ART.frame_erlik:ART.erlik;
 if(id==='ulgen') return frame?ART.frame_ulgen:ART.ulgen;
 if(ART['p_'+id]) return frame?(ART['pf_'+id]||ART['p_'+id]):ART['p_'+id]; // ileride eklenecek portreler
 return medalPic(id,frame);
}
const embPic=id=>CHARS[id].emb?medalPic(id):charPic(id); // haritada her zaman simge
function medalPic(id,frame=false){
 const k=id+(frame?'F':''); if(PICCACHE[k]) return PICCACHE[k];
 const c=CHARS[id],blue=c.side==='blue';
 const g1=blue?'#5ea8ff':'#ff5a4a',g2=blue?'#163a86':'#8a0f16',g3=blue?'#060f2a':'#1c0306',glow=blue?'#9fd4ff':'#ffb070';
 const W=frame?430:300,H=frame?573:300,cx=W/2,cy=frame?250:150,R=frame?150:128;
 const runes='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
 let ring='';for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=cx+Math.cos(a)*(R-14),y=cy+Math.sin(a)*(R-14);ring+=`<text x="${x}" y="${y}" font-size="${frame?17:14}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${a*180/Math.PI+90} ${x} ${y})">${runes[(i*7+id.length)%runes.length]}</text>`}
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>
 <radialGradient id="b" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="${g1}"/><stop offset=".45" stop-color="${g2}"/><stop offset="1" stop-color="${g3}"/></radialGradient>
 <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e0b250"/><stop offset="1" stop-color="#8a5a16"/></linearGradient>
 <filter id="f"><feGaussianBlur stdDeviation="6"/></filter></defs>
 <rect width="${W}" height="${H}" fill="url(#b)"/>
 ${frame?`<rect x="10" y="10" width="${W-20}" height="${H-20}" rx="10" fill="none" stroke="url(#g)" stroke-width="12"/><rect x="26" y="26" width="${W-52}" height="${H-52}" rx="6" fill="none" stroke="#e0b250" stroke-opacity=".5" stroke-width="2"/>`:''}
 <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#g)" stroke-width="4" stroke-opacity=".8"/>
 <circle cx="${cx}" cy="${cy}" r="${R-28}" fill="none" stroke="url(#g)" stroke-width="2" stroke-opacity=".6"/>
 <g fill="#f3d58a" fill-opacity=".75" font-family="serif">${ring}</g>
 <circle cx="${cx}" cy="${cy}" r="${R*.55}" fill="${glow}" fill-opacity=".35" filter="url(#f)"/>
 <g transform="translate(${cx-R*.55} ${cy-R*.55}) scale(${R*1.1/100})" fill="url(#g)" stroke="url(#g)">${EMB[c.emb]}</g>
 ${frame?`<text x="${cx}" y="${H-70}" text-anchor="middle" font-family="Palatino Linotype,Georgia,serif" font-weight="bold" font-size="40" fill="url(#g)" letter-spacing="2">${c.name.toUpperCase()}</text>`:''}
 </svg>`;
 return PICCACHE[k]='data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}
const PATHS={
 sky:{hero:'erlik',name:'Göğün 9 Katı',verb:'yükseliş',foes:['pura','karsit','karakus','katay','ayata','gunana','mergen','kizagan','ulgen_m']},
 under:{hero:'ulgen',name:'Yeraltının 9 Katı',verb:'iniş',foes:['temir','yabas','badis','komur','kistey','singay','matir','karas','erlik_m']},
};
// kat adı: yeraltının katları -1, -2, … diye anılır
const KAT=(path,i)=>path==='under'?`-${i+1}.`:`${i+1}.`;
// Kurtarma: Erlik'in yükselişi Göğe hapsedilmiş yeraltı tanrılarını, Ülgen'in inişi Yeraltında esir gök tanrılarını kurtarır
const RESCUE={sky:PATHS.under.foes.slice(0,8),under:PATHS.sky.foes.slice(0,8)};
const EFENDI_OF={sky:'erlik_m',under:'ulgen_m'};
// Kat kuralları: opp = rakibe, both = iki tarafa uygulanır
const FLOORS={
 sky:[
  {rule:'Bulut Perdesi',desc:'Pura savaşa Kalkan 3 ile başlar.',opp:{startShield:3}},
  {rule:'Ters Rüzgâr',desc:'Karşıt\'ın kalkan değeri her zaman +1.',opp:{shieldBonus:1}},
  {rule:'Kara Kanatlar',desc:'Karakuş her gün 1 fazla kart çeker.',opp:{drawBonus:1}},
  {rule:'Kut Bereketi',desc:'Katay fazladan sağlıkla başlar.',opp:{hp:35}},
  {rule:'Ay Işığı Şifası',desc:'Ay Ata her gün başında 1 sağlık kazanır.',opp:{regen:1}},
  {rule:'Kavurucu Güneş',desc:'Tüm kılıçlar (iki taraf) +1 hasar verir; Gün Ana\'nın kalkanı +1.',both:{swordBonus:1},opp:{shieldBonus:1}},
  {rule:'Keskin Göz',desc:'Mergen\'in kılıçları +1 hasar verir.',opp:{swordBonus:1}},
  {rule:'Savaş Tanrısı',desc:'Kızagan iki günde bir (çift günlerde) 4 kart oynayabilir.',opp:{altPlay:1}},
  {rule:'Göğün Efendisi',desc:'Efendi Ülgen kendi kurduğu destesi ve seçtiği iki yetenekle Efsanevi seviyede bekliyor: her hamlesini ileriyi hesaplayarak yapar. Ama Erlik\'in yükselişi onu hazırlıksız yakaladı.',opp:{hp:30}},
 ],
 under:[
  {rule:'Demir Deri',desc:'Temir savaşa Kalkan 3 ile başlar.',opp:{startShield:3}},
  {rule:'Sinsi Pusu',desc:'Yabaş\'ın Hızlı saldırıları +1 hasar verir.',opp:{fastBonus:1}},
  {rule:'Yeraltı Dumanı',desc:'Sağlık kartları (iki taraf) yarısı kadar iyileştirir.',both:{healMult:.5}},
  {rule:'Kömür Ateşi',desc:'Her gün sonunda iki taraf da 1 hasar alır.',both:{burn:1}},
  {rule:'Karanlık Ana',desc:'Kiştey fazladan sağlıkla başlar.',opp:{hp:35}},
  {rule:'Kemik Kıran',desc:'Şıngay her gün 1 fazla kart çeker ve çekiçleri +1 kılıç söker.',opp:{drawBonus:1,hammerBonus:1}},
  {rule:'Yıkıcı Güç',desc:'Matır\'ın kılıçları +1 hasar verir.',opp:{swordBonus:1}},
  {rule:'Kara Ordu',desc:'Karaş iki günde bir (çift günlerde) 4 kart oynayabilir.',opp:{altPlay:1}},
  {rule:'Yeraltının Efendisi',desc:'Efendi Erlik kendi kurduğu destesi ve seçtiği iki yetenekle Efsanevi seviyede bekliyor: her hamlesini ileriyi hesaplayarak yapar. Ama Ülgen\'in inişi onu yıprattı.',opp:{hp:25}},
 ]};
const FLOOR_DIFF={sky:['hard','hard','legend','legend','myth','myth','myth','myth','myth'],under:['hard','hard','legend','legend','myth','myth','myth','myth','myth']}; // 1.18.0: 1–2 Normal, 3–4 Zor, 5–9 Efsanevi
const FLOOR_RED={sky:[0,0,1,0,0,0,0,-1,-1],under:[0,0,0,0,0,0,0,0,0]}; // kart değerleri bu kadar düşük; eksi = daha güçlü (son rakibe de uygulanır)
const SCN_OPP_HP={sky:[-6,-1,8,15,5,20,9,19,12],under:[-3,-2,-11,-2,3,0,8,15,20]}; // katlara göre rakibe ek sağlık (senaryo dengesi)
function scaledDeck(spec,r){return spec.map(([t,v,sp,n,u])=>[t,Math.min(t==='hammer'?4:10,Math.max(1,v-r)),(sp==='lethal'&&r>=2&&!u)?null:sp,n,u])}
// Gün olayları (her 3 günde bir, o gün boyunca iki tarafı etkiler)
const EVENTS=[
 {key:'cloud',name:'Kara Bulut',desc:'Bugün sağlık kartları yarısı kadar iyileştirir.',mod:{healMult:.5},col:'#6a7a96'},
 {key:'eclipse',name:'Güneş Tutulması',desc:'Bugün Hızlı saldırılar +1 hasar verir.',mod:{fastBonus:1},col:'#d9a441'},
 {key:'bloodmoon',name:'Kan Ayı',desc:'Bugün tüm kılıçlar +1 hasar verir.',mod:{swordBonus:1},col:'#c0392b'},
 {key:'dome',name:'Gök Kubbe',desc:'Bugün tüm kalkanlar +1 değer kazanır.',mod:{shieldBonus:1},col:'#3f7fd6'},
 {key:'forge',name:'Demirci Ateşi',desc:'Bugün çekiçler 1 kılıç fazla söker.',mod:{hammerBonus:1},col:'#e67e22'},
 {key:'kut',name:'Kut Rüzgârı',desc:'Bugün herkes 1 kart fazla çeker.',mod:{drawBonus:1},col:'#7dcfb6'},
 {key:'rain',name:'Bereket Yağmuru',desc:'Herkes hemen 3 sağlık kazanır.',now:'rain',col:'#4fc36a'},
 {key:'quake',name:'Yer Sarsıntısı',desc:'Her iki kalkanın üstündeki en üst kılıç düşer (oyun dışı).',now:'quake',col:'#8a6a3a'},
 {key:'boran',name:'Boran',desc:'Bugün herkes en fazla 2 kart oynayabilir.',mod:{playDelta:-1},col:'#9fb6c8'},
 {key:'toy',name:'Toy',desc:'Bugün herkes 4 kart oynayabilir.',mod:{playDelta:1},col:'#d97a3a'},
 {key:'terazi',name:'Tengri\'nin Terazisi',desc:'Bugün sağlığı az olan taraf 1 kart fazla çeker.',col:'#c9b26a'},
 {key:'albasti',name:'Albastı\'nın Fısıltısı',desc:'İki taraf da rakibinin elinden rastgele 2 kartı görür.',now:'albasti',col:'#7a4a8a'},
];
const EV_NEW=['boran','toy','terazi','albasti'];
const AGES=[
 {key:'kara',name:'Kara Çağ',col:'#9a6ac0',desc:'Erlik\'in gölgesi yeryüzüne çöker. Olayların çoğu zarar verir, yavaşlatır ya da gizliyi açığa çıkarır.',ev:['cloud','boran','albasti','quake','eclipse']},
 {key:'demir',name:'Demir Çağı',col:'#e07a3a',desc:'Ocaklar yanar, savaş kızışır. Olaylar saldırıyı güçlendirir; maçlar hızlı ve kanlı geçer.',ev:['bloodmoon','forge','eclipse','toy','quake']},
 {key:'ak',name:'Ak Çağ',col:'#e8d27a',desc:'Ülgen\'in ışığı yeryüzünü kollar. Olaylar korur, iyileştirir ve kart kazandırır.',ev:['rain','dome','kut','terazi','toy']},
 {key:'goc',name:'Göç Çağı',col:'#7dbfc8',desc:'Obalar yola düşer; bozkır sınar, talih yön verir. İyi ve kötü olaylar karışık gelir.',ev:['boran','kut','terazi','albasti','rain']},
 {key:'free',name:'Serbest',col:'#bfa676',desc:'Çağ yok: oynanacak olayları kendin seçersin. Maça girmeden önce olay listesi açılır.',ev:null}];
const ageOf=k=>AGES.find(a=>a.key===k)||AGES[AGES.length-1];
const EV_LD={
 cloud:'Gökyüzünü kara bulutlar kaplar. Bugün oynanan tüm sağlık kartları, değerlerinin yarısı kadar (yukarı yuvarlanır) iyileştirir. Sağlık 4 kartı 2, Sağlık 5 kartı 3 sağlık verir.',
 eclipse:'Güneş kararır ve gölgeler hızlanır. Bugün Hızlı saldırı sembollü kılıçlar 1 fazla hasar verir. Hızlı saldırılar zaten kalkanla durdurulamadığı için doğrudan sağlıktan düşer.',
 bloodmoon:'Gökte kızıl bir ay doğar. Bugün iki tarafın da tüm kılıçları 1 fazla hasar verir (kalkanla karşılansa da, doğrudan vursa da). Sıralama kuralı kılıcın kendi değerine göre işler.',
 dome:'Gök kubbe yeryüzünü korur. Bugün iki tarafın da kalkan değeri 1 artar; böylece gelen her kılıçtan 1 daha az hasar alınır. Birleştirme sınırı (10) kartların kendi değerine göre hesaplanır.',
 forge:'Demircilerin ocağı alevlenir. Bugün oynanan çekiçler, değerlerinden 1 fazla kılıç söker. Çekiç 1, kalkanın üstünden 2 kılıç kaldırır.',
 kut:'Kut rüzgârı eser, talih herkese güler. Bu günün başında iki taraf da 3 yerine 4 kart çeker.',
 rain:'Bereket yağmuru yağar. Olay başladığı anda iki taraf da 3 sağlık kazanır (en fazla 39).',
 boran:'Bozkırda kar fırtınası kopar, savaşçılar zor ilerler. Bugün iki taraf da en fazla 2 kart oynayabilir (normalde 3). Kat kuralları ve yeteneklerden gelen ek oynama hakları yine eklenir.',
 toy:'Obada büyük bir toy kurulur, coşku savaşa taşar. Bugün iki taraf da 4 kart oynayabilir (normalde 3).',
 terazi:'Tengri teraziyi kurar, zayıfa güç verir. Bugün sağlığı daha az olan taraf 1 kart fazla çeker. Sağlıklar eşitse olay kimseyi etkilemez.',
 albasti:'Karanlıkta bir Albastı fısıldar. Olay başladığı anda iki tarafın da elinden rastgele 2 kart rakibe görünür; bu kartlar gün boyunca açık kalır.',
 quake:'Yer sarsılır. Olay başladığı anda iki tarafın da kalkanının üstündeki en üst kılıç düşer ve oyun dışına çıkar. Kalkanlar kırılmaz; sıralama rahatlar.'};
const EV_SVG='<svg viewBox="0 0 24 24"><path d="M12 2l2.6 6.9L22 9.3l-5.8 4.6 2 7.1L12 17l-6.2 4 2-7.1L2 9.3l7.4-.4z"/></svg>';


// gün olayı simgesi: art/olay_<anahtar>.webp varsa o, yoksa eski yıldız
const evIc=e=>ART['olay_'+e.key]?`<img class="evim" src="${ART['olay_'+e.key]}" alt="">`:EV_SVG;

const TNAME={sword:'Kılıç',shield:'Kalkan',heal:'Sağlık',hammer:'Çekiç'};
const SPNAME={fast:'Hızlı saldırı',pierce:'Kalkan delen',repeat:'Tekrar saldırı',lethal:'Ölümcül darbe',plus:'(+) Birleşebilir'};
const SP_SVG={
 fast:'<svg viewBox="0 0 24 24"><path d="M14 1.5L4.5 13.5h6L8.5 22.5 19.5 9.5h-6.2z"/></svg>',
 pierce:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9.5-8 11-4.5-1.5-8-6-8-11V5z"/><path d="M13.5 3.2l-3 6.3 3.2 2-3.4 6.8" fill="none" stroke="#9b1d14" stroke-width="2.2" stroke-linejoin="round"/></svg>',
 repeat:'<svg viewBox="0 0 24 24"><path d="M5.2 10.5A7 7 0 0 1 18 7.6" fill="none" stroke="#fff1cf" stroke-width="2.8" stroke-linecap="round"/><path d="M21 3.5v6.5h-6.5z"/><path d="M18.8 13.5A7 7 0 0 1 6 16.4" fill="none" stroke="#fff1cf" stroke-width="2.8" stroke-linecap="round"/><path d="M3 20.5V14h6.5z"/></svg>',
 lethal:'<svg viewBox="0 0 24 24"><path d="M12 2C7 2 3.5 5.6 3.5 10.2c0 2.8 1.3 4.8 3.3 6v3.3c0 .6.4 1 1 1h1.4v-2.3h1.6v2.3h2.4v-2.3h1.6v2.3h1.4c.6 0 1-.4 1-1v-3.3c2-1.2 3.3-3.2 3.3-6C20.5 5.6 17 2 12 2z"/><circle cx="8.7" cy="11" r="2.3" fill="#7a0f0a"/><circle cx="15.3" cy="11" r="2.3" fill="#7a0f0a"/><path d="M12 13.4l-1.4 2.4h2.8z" fill="#7a0f0a"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z"/></svg>'};
const AB_SVG={
 harvest:'<svg viewBox="0 0 24 24"><path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13z"/></svg>',
 pact:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="10" height="14" rx="2" transform="rotate(-14 8.5 12)"/><rect x="10.5" y="5" width="10" height="14" rx="2" transform="rotate(14 15.5 12)"/></svg>',
 veil:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><g stroke="#fff1cf" stroke-width="2.2" stroke-linecap="round"><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/></g></svg>',
 moon:'<svg viewBox="0 0 24 24"><path d="M20.5 14.8A8.8 8.8 0 1 1 9.2 3.5a7.2 7.2 0 0 0 11.3 11.3z"/></svg>'};
const ICON={
 sword:'<svg class="ti" viewBox="0 0 24 24"><path d="M20 2l-2 .5L8.5 12l-2-1.5L5 12l2.2 2.2L3 18.5 5.5 21l4.3-4.2L12 19l1.5-1.5-1.5-2L21.5 6 22 4z"/></svg>',
 shield:'<svg class="ti" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9.5-8 11-4.5-1.5-8-6-8-11V5z"/></svg>',
 heal:'<svg class="ti" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/></svg>',
 hammer:'<svg class="ti" viewBox="0 0 24 24"><path d="M3 6l6-4 4 4-2 2 9 9-3 3-9-9-2 2-4-4z"/></svg>'};

/* ---------------- ses ---------------- */
const VERSION='1.18.0-beta';
const OPT_DEF={music:.3,sfx:.8,speed:'normal',bgAnim:true,hand:'row',fsStart:true,talk:true,voice:.9,fit:'contain',tab:'genel',defDiff:'ask',defEv:'ask',evFix:null,confirmPlay:false,autoDef:'ask',vol:1,vfx:true,fsz:'normal',logShow:true,shake:true,vib:true,graph:true,subs:true,lang:'tr'};
let OPT=Object.assign(JSON.parse(JSON.stringify(OPT_DEF)),(()=>{try{return JSON.parse(localStorage.getItem('evu_opt')||'{}')}catch(e){return{}}})());
if(OPT.defDiff==='easy')OPT.defDiff='normal';
let OPT_SNAP=null; // ayarlar açılınca alınan kopya: Vazgeç buna döner
const saveOpt=()=>{try{localStorage.setItem('evu_opt',JSON.stringify(OPT))}catch(e){}};
const SPD=()=>OPT.speed==='normal'?1:.55;
const ANK=()=>OPT.speed==='off'; // ayar: animasyonlar kapalı (kart, yetenek ve vuruş efektleri oynamaz)
let AC=null, master=null, soundOn=true, musGain=null;
function audioInit(){ if(AC) return; try{AC=new (window.AudioContext||window.webkitAudioContext)(); ALLG=AC.createGain();ALLG.gain.value=OPT.vol;ALLG.connect(AC.destination); master=AC.createGain(); master.gain.value=OPT.sfx; master.connect(ALLG);
 musGain=AC.createGain();musGain.gain.value=OPT.music*.6;musGain.connect(ALLG);
 if(PENDMUS){const t=PENDMUS;PENDMUS=null;setMusic(t)} }catch(e){} }
let ALLG=null;
function applyLook(){document.body.classList.toggle('anoff',ANK());document.body.classList.remove('fs-small','fs-large');if(OPT.fsz!=='normal')document.body.classList.add('fs-'+OPT.fsz);const sd=$('#side');if(sd)sd.classList.toggle('nolog',!OPT.logShow)}
function applyVol(){if(!AC)return;if(ALLG)ALLG.gain.setTargetAtTime(OPT.vol,AC.currentTime,.05);master.gain.setTargetAtTime(OPT.sfx,AC.currentTime,.05);musGain.gain.setTargetAtTime(HUSH?0:OPT.music*.6*DUCK,AC.currentTime,.1);if(MUS.audio&&!HUSH)MUS.audio.volume=musVol()}
function nbuf(d){const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return b}
function noise(d,type,f0,f1,vol,t0=0,q=1){ if(!AC||!soundOn)return; const t=AC.currentTime+t0,s=AC.createBufferSource();s.buffer=nbuf(d);const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+d)}
function tone(freq,d,type,vol,t0=0,f1){ if(!AC||!soundOn)return; const t=AC.currentTime+t0,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+d);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)}
const sfx={
 card(){noise(.09,'highpass',3000,6000,.25)},
 flip(){noise(.06,'bandpass',2500,4000,.35,0,2);noise(.06,'bandpass',3000,5000,.3,.07,2)},
 click(){tone(1318,.45,'sine',.07);tone(2637,.3,'sine',.025,.005);tone(3951,.18,'sine',.012,.01)},
 whet(){noise(.32,'bandpass',2600,6200,.16,0,6);noise(.22,'bandpass',3400,7000,.12,.17,6);tone(4200,.5,'sine',.018,.12);tone(5600,.4,'sine',.01,.14)},
 slash(){noise(.28,'bandpass',4500,700,.55,0,3);tone(300,.2,'sawtooth',.05,0,90)},
 zincir(){for(let i=0;i<9;i++){const t=i*.05+Math.random()*.02;tone(1500+Math.random()*1500,.12,'triangle',.05,t);tone(3300+Math.random()*1800,.08,'sine',.03,t);noise(.03,'highpass',3800,6000,.10,t)}},
 hit(){tone(140,.3,'sine',.7,0,40);noise(.2,'lowpass',900,200,.5)},
 clang(){[523,1336,2219,3170,4100].forEach((f,i)=>tone(f,.7-i*.1,'sine',.18/(i+1)));noise(.05,'highpass',5000,8000,.35)},
 block(){[392,987,1650].forEach((f,i)=>tone(f,.4,'triangle',.15/(i+1)));noise(.08,'bandpass',1800,900,.35,0,2)},
 heal(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.5,'triangle',.18,i*.08))},
 hammer(){tone(110,.35,'sine',.8,0,45);noise(.15,'lowpass',1200,300,.6);[740,1870].forEach((f,i)=>tone(f,.45,'sine',.12,.02))},
 heart(){tone(62,.13,'sine',.55,0,42);tone(58,.15,'sine',.45,.2,38)},
 shatter(){noise(.6,'highpass',2500,9000,.6);for(let i=0;i<8;i++)tone(2000+Math.random()*3000,.25,'sine',.07,Math.random()*.3);tone(90,.4,'sine',.6,0,40)},
 shuffle(){for(let i=0;i<9;i++)noise(.05,'highpass',2500,5000,.2,i*.045)},
 win(){[[523,0],[659,.15],[784,.3],[1047,.45],[784,.7],[1047,.85]].forEach(([f,t])=>{tone(f,.5,'sawtooth',.12,t);tone(f/2,.5,'triangle',.15,t)})},
 lose(){[[392,0],[370,.3],[349,.6],[262,.9]].forEach(([f,t])=>tone(f,.6,'sawtooth',.12,t))},
 // altın kesesi: voice/ses_kese.mp3 varsa o çalar, yoksa aynı şıngırtı burada üretilir
 purse(){if(hasVoice('ses_kese')){voicePlay('ses_kese');return}
  noise(.16,'lowpass',900,260,.3,0,1);noise(.12,'bandpass',1500,700,.16,.05,1);
  for(let i=0;i<17;i++){const t=.05+i*.052+Math.random()*.035,f=3300+Math.random()*2700,v=.055*(1-i/24)*(.6+Math.random()*.6);tone(f,.16+Math.random()*.14,'sine',v,t);tone(f*1.52,.1,'sine',v*.55,t);noise(.012,'highpass',5200,8200,v*1.4,t)}
  [4186,5274].forEach((f,i)=>tone(f,.55,'sine',.03,1.02+i*.07));noise(.12,'lowpass',700,200,.22,.98,1)},
 reveal(){tone(220,.6,'sawtooth',.08,0,440);noise(.5,'bandpass',300,2000,.2,0,1)},
 emSword(){noise(.35,'highpass',1800,9000,.45,0,1.5);[3150,4730,6200].forEach((f,i)=>tone(f,.9-i*.2,'sine',.09/(i+1),.05))},
 emShield(){tone(150,.9,'sine',.5,0,120);tone(410,.8,'triangle',.18);tone(970,.6,'sine',.07,.01);noise(.12,'lowpass',700,150,.5)},
 emHeal(){tone(62,.16,'sine',.8,0,45);tone(58,.18,'sine',.65,.2,42);[880,1320,1760].forEach((f,i)=>tone(f,.7,'sine',.09,.42+i*.07))},
 emHammer(){tone(85,.45,'sine',.9,0,38);noise(.06,'bandpass',3000,2000,.6,0,2);[1250,2730,3910].forEach((f,i)=>tone(f,.55-i*.1,'sine',.16/(i+1),.01))},
 poison(){for(let i=0;i<7;i++){const f=180+Math.random()*260;tone(f,.18,'sine',.09,i*.07+Math.random()*.03,f*1.8)}noise(.7,'lowpass',900,200,.12,0,4)},
 bat(){for(let i=0;i<10;i++)noise(.05,'bandpass',900+Math.random()*700,500,.22,i*.055,3);for(let i=0;i<4;i++)tone(5200+Math.random()*1800,.07,'sine',.05,.1+i*.12,3800)},
 bone(){noise(.05,'highpass',1800,5000,.7,0,1);noise(.09,'bandpass',900,400,.5,.03,6);tone(180,.12,'square',.08,0,70);noise(.04,'highpass',2500,6000,.4,.11,1)},
 eagle(){tone(2400,.9,'sawtooth',.05,0,1250);tone(2600,.9,'sine',.07,0,1400);tone(2200,.5,'sine',.04,.55,1500);noise(.9,'bandpass',3000,1800,.05,0,8)},
 arrow(){noise(.35,'bandpass',2200,5200,.25,0,2);noise(.05,'lowpass',800,200,.6,.34,1);tone(160,.15,'triangle',.25,.34,90)},
 wolf(){if(!AC||!soundOn)return;const t=AC.currentTime,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.type='sawtooth';
  o.frequency.setValueAtTime(320,t);o.frequency.linearRampToValueAtTime(560,t+.5);o.frequency.setValueAtTime(560,t+1.4);o.frequency.linearRampToValueAtTime(380,t+2.2);
  l.frequency.value=5.5;lg.gain.value=9;l.connect(lg).connect(o.frequency);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.25);g.gain.setValueAtTime(.09,t+1.6);g.gain.exponentialRampToValueAtTime(.0001,t+2.3);
  o.connect(f).connect(g).connect(master);o.start(t);l.start(t);o.stop(t+2.35);l.stop(t+2.35)},
 abRed(){[110,116.5,82.4].forEach(f=>tone(f,1.3,'sawtooth',.12,0,f*.6));noise(1,'lowpass',600,80,.4)},
 abBlue(){[523,659,784,988,1319].forEach((f,i)=>tone(f,1.4,'sine',.1,i*.09));noise(.8,'highpass',4000,9000,.12)},
 shieldUp(){tone(330,.25,'triangle',.2,0,660);[880,1320].forEach(f=>tone(f,.5,'sine',.08,.1))},
 clash(t=0){X.shieldHit(t,1)},
 intro(){X.swish(.45,.55,-.9,-.1,.5);X.swish(.62,.55,.9,.1,.5);X.shieldHit(1.25,1.2);X.drum(1.5,.9);X.metal(1.52,660,.12,3,0,.5);
  X.whet(2.15,-.2);X.whet(2.6,.2);X.metal(3.05,1480,.08,2.4,0,.6)},
 logo(){X.drum(.3,.55);X.metal(.32,880,.07,1.6,0,.4);X.unsheath(.85,1.0,0);X.swish(1.7,.5,-.5,.5,.35);X.metal(2.6,1760,.09,2.6,0,.55)},
 start(){X.unsheath(0,.45,0);X.metal(.42,1320,.1,2.2,0,.5);X.drum(.5,.7)},
};

/* tematik ses yardımcıları: metal, kılıç savurma, kınından çekme, bileme, kalkana vuruş, savaş davulu */
let REVB=null;
function revb(){if(REVB)return REVB;const len=AC.sampleRate*2.6,b=AC.createBuffer(2,len,AC.sampleRate);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
 const cv=AC.createConvolver();cv.buffer=b;const g=AC.createGain();g.gain.value=.55;cv.connect(g).connect(master);REVB=cv;return cv}
function xbus(pan=0,wet=.3){const p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();if(p.pan)p.pan.value=pan;p.connect(master);const w=AC.createGain();w.gain.value=wet;p.connect(w);w.connect(revb());return p}
const X={
 metal(t,f,vol,dec,pan=0,wet=.4){if(!AC||!soundOn)return;const T=AC.currentTime+t,o=xbus(pan,wet);
  [[1,1],[2.41,.6],[3.93,.42],[5.68,.3],[7.42,.2],[9.1,.12]].forEach(([r,a],i)=>{[0,1.7].forEach(dt=>{const os=AC.createOscillator();os.type='sine';os.frequency.value=f*r+dt*(i+1);
   const g=AC.createGain();g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(vol*a*.6,T+.004);g.gain.exponentialRampToValueAtTime(.0001,T+dec/(1+i*.55));os.connect(g).connect(o);os.start(T);os.stop(T+dec+.1)})});
  const n=AC.createBufferSource();n.buffer=nbuf(.05);const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=3500;const g=AC.createGain();g.gain.setValueAtTime(vol*2.2,T);g.gain.exponentialRampToValueAtTime(.001,T+.05);n.connect(hp).connect(g).connect(o);n.start(T)},
 swish(t,d,p0=0,p1=0,vol=.4){if(!AC||!soundOn)return;const T=AC.currentTime+t,o=xbus(p0,.25);if(o.pan)o.pan.linearRampToValueAtTime(p1,T+d);
  const n=AC.createBufferSource();n.buffer=nbuf(d+.05);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.6;bp.frequency.setValueAtTime(350,T);bp.frequency.exponentialRampToValueAtTime(2600,T+d*.55);bp.frequency.exponentialRampToValueAtTime(500,T+d);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(vol,T+d*.55);g.gain.exponentialRampToValueAtTime(.0001,T+d);n.connect(bp).connect(g).connect(o);n.start(T);n.stop(T+d+.05)},
 unsheath(t,d,pan=0){if(!AC||!soundOn)return;const T=AC.currentTime+t,o=xbus(pan,.35);
  const n=AC.createBufferSource();n.buffer=nbuf(d+.1);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.Q.value=9;bp.frequency.setValueAtTime(1800,T);bp.frequency.exponentialRampToValueAtTime(5200,T+d);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(.55,T+.06);g.gain.setValueAtTime(.55,T+d*.85);g.gain.exponentialRampToValueAtTime(.0001,T+d);n.connect(bp).connect(g).connect(o);n.start(T);n.stop(T+d+.1);
  [2900,4300].forEach((f,i)=>{const os=AC.createOscillator();os.frequency.setValueAtTime(f*.9,T);os.frequency.linearRampToValueAtTime(f,T+d);const gg=AC.createGain();gg.gain.setValueAtTime(.0001,T);gg.gain.exponentialRampToValueAtTime(.025/(i+1),T+d*.8);gg.gain.exponentialRampToValueAtTime(.0001,T+d+.5);os.connect(gg).connect(o);os.start(T);os.stop(T+d+.6)})},
 whet(t,pan=0){if(!AC||!soundOn)return;const T=AC.currentTime+t,d=.42,o=xbus(pan,.3);
  const n=AC.createBufferSource();n.buffer=nbuf(d);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.Q.value=5;bp.frequency.setValueAtTime(2600,T);bp.frequency.linearRampToValueAtTime(5800,T+d);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(.42,T+.05);g.gain.exponentialRampToValueAtTime(.0001,T+d);
  const am=AC.createGain();am.gain.value=.6;const lfo=AC.createOscillator();lfo.frequency.value=38;const lg=AC.createGain();lg.gain.value=.4;lfo.connect(lg).connect(am.gain);
  n.connect(bp).connect(am).connect(g).connect(o);n.start(T);lfo.start(T);lfo.stop(T+d);
  const os=AC.createOscillator();os.frequency.value=4200;const og=AC.createGain();og.gain.setValueAtTime(.0001,T);og.gain.exponentialRampToValueAtTime(.02,T+d*.7);og.gain.exponentialRampToValueAtTime(.0001,T+d+.6);os.connect(og).connect(o);os.start(T);os.stop(T+d+.7)},
 shieldHit(t,vol=1){if(!AC||!soundOn)return;const T=AC.currentTime+t,o=xbus(0,.55);
  const os=AC.createOscillator();os.frequency.setValueAtTime(130,T);os.frequency.exponentialRampToValueAtTime(48,T+.35);const g=AC.createGain();g.gain.setValueAtTime(vol*.9,T);g.gain.exponentialRampToValueAtTime(.001,T+.5);os.connect(g).connect(o);os.start(T);os.stop(T+.55);
  const n=AC.createBufferSource();n.buffer=nbuf(.4);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(2400,T);lp.frequency.exponentialRampToValueAtTime(200,T+.3);const ng=AC.createGain();ng.gain.setValueAtTime(vol*.8,T);ng.gain.exponentialRampToValueAtTime(.001,T+.4);n.connect(lp).connect(ng).connect(o);n.start(T);
  X.metal(t,410,.22*vol,2.8,0,.55);X.metal(t+.003,1190,.12*vol,2.2,0,.55)},
 drum(t,vol=.8){if(!AC||!soundOn)return;const T=AC.currentTime+t,o=xbus(0,.45);
  const os=AC.createOscillator();os.frequency.setValueAtTime(95,T);os.frequency.exponentialRampToValueAtTime(38,T+.6);const g=AC.createGain();g.gain.setValueAtTime(vol,T);g.gain.exponentialRampToValueAtTime(.001,T+1.1);os.connect(g).connect(o);os.start(T);os.stop(T+1.2);
  const n=AC.createBufferSource();n.buffer=nbuf(.25);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;const ng=AC.createGain();ng.gain.setValueAtTime(vol*.6,T);ng.gain.exponentialRampToValueAtTime(.001,T+.25);n.connect(lp).connect(ng).connect(o);n.start(T)},
};
/* müzik: menü, savaş, gök, yeraltı temaları (anlık sentez) */
let MUS={theme:null,bus:null,nodes:[],timer:null,step:0,next:0},PENDMUS=null;
function mnote(f,d,type,vol,t,bus,att=.02,flt=0){const o=AC.createOscillator();o.type=type;o.frequency.value=f;const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 if(flt){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=flt;o.connect(l).connect(g)}else o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.05)}
function mdrum(t,bus,f=90,v=.5){const o=AC.createOscillator();o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+.25);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(g).connect(bus);o.start(t);o.stop(t+.4)}
const THEMES={
 menu:{bpm:60,drone:[[110,'sawtooth'],[164.8,'sawtooth']],lp:420,step(t,i,b){const sc=[440,523.3,587.3,659.3,784,880];if(i%2===0)mnote(sc[(i*7+3)%6]*(i%8<4?1:.5),2.6,'sine',.06,t,b,.05)}},
 battle:{bpm:104,drone:[[73.4,'sawtooth'],[110,'sawtooth']],lp:520,step(t,i,b){const p=[1,0,1,1,1,0,1,0];if(p[i%8])mdrum(t,b,i%4===0?70:95,i%4===0?.55:.3);if(i%16===0)mnote([293.7,349.2,329.6,261.6][(i/16|0)%4],1.6,'sawtooth',.05,t,b,.08,900)}},
 sky:{bpm:72,drone:[[130.8,'triangle'],[196,'triangle']],lp:1800,step(t,i,b){const sc=[523.3,587.3,659.3,784,880,1046.5];mnote(sc[(i*5+i%3)%6],1.8,'sine',.055,t,b,.03);if(i%4===0)mnote(sc[(i/4|0)%6]/2,3,'triangle',.04,t,b,.3)}},
 skyFight:{bpm:100,drone:[[130.8,'sawtooth'],[196,'sawtooth']],lp:1500,step(t,i,b){const p=[1,0,0,1,1,0,1,0];if(p[i%8])mdrum(t,b,i%4===0?75:110,i%4===0?.5:.28);const sc=[523.3,587.3,659.3,784,880];if(i%4===2)mnote(sc[(i/4|0)%5],1.1,'sawtooth',.045,t,b,.04,2200);if(i%16===0)mnote([261.6,293.7,329.6,392][(i/16|0)%4],2.2,'triangle',.06,t,b,.1)}},
 underFight:{bpm:84,drone:[[55,'sawtooth'],[58.3,'sawtooth']],lp:420,step(t,i,b){if(i%4===0)mdrum(t,b,55,.65);if(i%4===2)mdrum(t,b,62,.4);if(i%8===7)mdrum(t,b,50,.35);if(i%16===0)mnote([110,103.8,98,92.5][(i/16|0)%4],2,'sawtooth',.07,t,b,.2,650)}},
 efendi:{bpm:120,drone:[[73.4,'sawtooth'],[77.8,'sawtooth'],[110,'sawtooth']],lp:650,step(t,i,b){const p=[1,0,1,1,1,0,1,1];if(p[i%8])mdrum(t,b,i%4===0?65:90,i%4===0?.6:.32);if(i%8===0)mnote([293.7,311.1,349.2,277.2][(i/8|0)%4],1.2,'sawtooth',.055,t,b,.05,1100)}},
 under:{bpm:54,drone:[[55,'sawtooth'],[58.3,'sawtooth'],[82.4,'sawtooth']],lp:300,step(t,i,b){if(i%4===0){mdrum(t,b,55,.6);mdrum(t+.22,b,50,.4)}if(i%8===6)mnote([110,103.8,98][(i/8|0)%3],2.4,'sawtooth',.06,t,b,.4,500)}},
};
THEMES.ozel=THEMES.battle;THEMES.satig=THEMES.menu;['kara','demir','ak','goc'].forEach(k=>THEMES['cag_'+k]=THEMES.battle);
const MUSFILE={menu:'muzik_menu',battle:'muzik_savas',sky:'muzik_gok',under:'muzik_yeralti',skyFight:'muzik_gok_savas',underFight:'muzik_yeralti_savas',efendi:'muzik_efendi',ozel:'muzik_ozel',satig:'muzik_satig',cag_kara:'muzik_cag_kara',cag_demir:'muzik_cag_demir',cag_ak:'muzik_cag_ak',cag_goc:'muzik_cag_goc'},MUSMISS={};
let DUCK=1,DUCKT=0,HUSH=false; // konuşma sırasında müzik seçili seviyenin yarısına iner
const musVol=()=>Math.max(0,Math.min(1,OPT.vol*OPT.music*.6*DUCK));
function rampA(a,to,ms=350){const from=a.volume,t0=performance.now();clearInterval(a._rq);a._rq=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1)clearInterval(a._rq)},30)}
function duckSet(v){if(DUCK===v)return;DUCK=v;if(HUSH)return;try{if(MUS&&MUS.audio&&!MUS.audio.paused)rampA(MUS.audio,musVol());if(musGain&&AC)musGain.gain.setTargetAtTime(OPT.music*.6*DUCK,AC.currentTime,.12)}catch(e){}}
function duckFor(sec){clearTimeout(DUCKT);duckSet(.5);DUCKT=setTimeout(()=>duckSet(1),(sec||0)*1000+400)}
function fadeA(a,to,stop){const from=a.volume,t0=performance.now();const iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/1500);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(iv);if(stop){a.pause();a.removeAttribute('src')}}},50)}
const DESKTOP=location.protocol==='file:'||window.EVU_APP===true; // müzik/video yalnızca masaüstünde: klasör sürümü ya da tek dosyalık exe
function tryMusFile(theme,M){const f=MUSFILE[theme];if(!f||MUSMISS[f]||!DESKTOP)return;const a=new Audio('muzik/'+f+'.mp3');a.loop=true;a.volume=0;a.onerror=()=>{MUSMISS[f]=1};
 a.addEventListener('playing',()=>{if(MUS!==M){a.pause();return}M.audio=a;clearInterval(M.timer);M.bus.gain.setTargetAtTime(0,AC.currentTime,.4);fadeA(a,musVol())},{once:true});a.play().catch(()=>{})}
function playSting(f){if(FAST||!f||MUSMISS[f]||!DESKTOP)return;const a=new Audio('muzik/'+f+'.mp3');a.volume=Math.min(1,musVol()*1.6+.15);a.onerror=()=>{MUSMISS[f]=1};
 a.addEventListener('playing',()=>{const M=MUS;if(M.audio)fadeA(M.audio,musVol()*.15);if(M.bus&&AC)M.bus.gain.setTargetAtTime(.15,AC.currentTime,.2);
  a.addEventListener('ended',()=>{if(MUS===M){if(M.audio)fadeA(M.audio,musVol());else if(M.bus&&AC)M.bus.gain.setTargetAtTime(1,AC.currentTime,.8)}},{once:true})},{once:true});a.play().catch(()=>{})}
const capTR=t=>t.charAt(0).toLocaleUpperCase('tr')+t.slice(1);
async function katGecis(){if(FAST||CINE_ON||CUR_SCR!=='map')return;const h=MS.scnHero;if(!h)return;const R=runOf(h);if(!R)return;const f=R.floor||0,gk=(R.tries||1)+':'+f;if(R.gec===gk)return;
 R.gec=gk;saveAll();const path=pathOf(h);await playClip(path==='sky'?'gecis_gok':'gecis_yeralti',null,null,(path==='sky'?'Göğün ':'Yeraltının ')+capTR(sira(f+1))+' Katı')}
function battleTheme(cfg){if(cfg.kind!=='scn'&&cfg.age&&THEMES['cag_'+cfg.age])return 'cag_'+cfg.age;if(cfg.kind==='scn')return cfg.scn.floor>=8?'efendi':cfg.scn.path+'Fight';return cfg.xm?'ozel':'battle'}
function setMusic(theme){
 if(!AC){PENDMUS=theme;return}
 if(!THEMES[theme])theme='menu';
 if(MUS.theme===theme) return;
 if(MUS.audio)fadeA(MUS.audio,0,true);
 if(MUS.bus){const old=MUS;old.bus.gain.setTargetAtTime(0,AC.currentTime,.6);clearInterval(old.timer);setTimeout(()=>{old.nodes.forEach(n=>{try{n.stop()}catch(e){}});try{old.bus.disconnect()}catch(e){}},2500)}
 const T=THEMES[theme],bus=AC.createGain();bus.gain.value=0;bus.connect(musGain);bus.gain.setTargetAtTime(1,AC.currentTime,1.2);
 const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=T.lp;lp.Q.value=3;lp.connect(bus);
 const lfo=AC.createOscillator();lfo.frequency.value=.08;const lg=AC.createGain();lg.gain.value=T.lp*.45;lfo.connect(lg).connect(lp.frequency);lfo.start();
 const nodes=[lfo];T.drone.forEach(([f,ty])=>{const o=AC.createOscillator();o.type=ty;o.frequency.value=f;const g=AC.createGain();g.gain.value=.12;o.connect(g).connect(lp);o.start();nodes.push(o)});
 const M={theme,bus,nodes,step:0,next:AC.currentTime+.2};
 M.timer=setInterval(()=>{const dt=60/T.bpm/2;while(M.next<AC.currentTime+.4){T.step(M.next,M.step++,bus);M.next+=dt}},120);
 MUS=M;tryMusFile(theme,M);
}

/* ---------------- yardımcılar ---------------- */
const $=s=>document.querySelector(s);
class Abort extends Error{}
let ABORT=false,RUNNING=false;
const rawSleep=ms=>new Promise(r=>setTimeout(r,ms));
const sleep=ms=>FAST?Promise.resolve():rawSleep(ms*SPD()).then(()=>{if(ABORT)throw new Abort()});
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
let CID=0;
const facOf=side=>(G&&G.cfg&&G.cfg.fac&&G.cfg.fac[side])||side;
function buildDeck(side){const d=[],fac=facOf(side);G.deckSpec[side].forEach(([t,v,sp,n,u])=>{for(let i=0;i<n;i++)d.push({id:side[0]+(CID++),side,fac,type:t,v,sp:sp==='plus'?null:sp,plus:sp==='plus',u:u||null})});return shuffle(d)}
/* yetenek düğmeleri: 4 ve daha fazla yetenek varsa portrenin yanında 2 tanesi + "Tümü" düğmesi */
const AB_MAX_SHOW=2,abMany=L=>L.length>=(MOBIL?3:4);
function abUsable(p,a){return UI.mode==='play'&&UI.player===p&&p.ab[a.key]>0&&(a.kind!=='instant'||abReady(p,a.key))}
function abBtn(p,a,big){const use=abUsable(p,a);return `<div class="ab ${p.fac||p.side} ${p.ab[a.key]?'':'used'} ${p.armed===a.key&&(isViewer(p)||G.revealed)?'armed':''} ${use?'usable':''}" ${use?`data-act="ab-${a.key}"`:''} data-ab="${p.side}:${a.key}">${AB_SVG[a.key]}<span class="n">${p.ab[a.key]}</span></div>`}
function abShown(p){const L=abList(p);if(!abMany(L))return L;
 const arm=(isViewer(p)||G.revealed)&&p.armed?L.find(a=>a.key===p.armed):null;let S=L.slice(0,AB_MAX_SHOW);
 if(arm&&!S.includes(arm))S=[S[0],arm]; // hazırlanan yetenek her zaman görünür kalsın
 return S}
function ablOpen(pi){const p=G&&G.players[pi];if(!p)return;hideTip();let z=$('#abl');if(!z){$('#stage').insertAdjacentHTML('beforeend','<div id="abl"></div>');z=$('#abl');
  z.addEventListener('click',e=>{if(e.target.closest('.ab'))return;if(e.target===z||e.target.closest('[data-ablx]')){z.classList.remove('on');z.innerHTML='';sfx.click()}})}
 const mine=UI.player===p&&UI.mode==='play'&&!TUT,L=abList(p);
 z.dataset.p=pi;z.innerHTML=`<div class="ablw ${p.fac||p.side}"><h2 class="gold">${p.name} · Yetenekler</h2>${mine?`<div class="ablh">Kullanmak istediğin yeteneğin simgesine <b>basılı tut</b>; çember dolunca uygulanır.</div>`:''}
  <div class="abll">${L.map(a=>{const use=abUsable(p,a),arm=p.armed===a.key&&(isViewer(p)||G.revealed);return `<div class="ablr ${p.ab[a.key]?'':'used'} ${use?'use':''} ${arm?'arm':''}">${abBtn(p,a)}<div class="t"><b>${a.name}</b> <i>• ${abKind(a)} · kalan ${p.ab[a.key]}/${a.uses}</i>${arm?' <em>HAZIR</em>':''}<div>${a.desc}</div></div></div>`}).join('')}</div>
  <div class="ablb"><button class="btn ghost" data-ablx="1">Kapat</button></div></div>`;
 z.classList.add('on');sfx.click()}
function ablRefresh(){const z=$('#abl');if(z&&z.classList.contains('on'))ablOpen(+z.dataset.p)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-abl]');if(!b)return;e.stopPropagation();ablOpen(+b.dataset.abl)},true);
function mk(side,charId,o={}){const ab={};const hasAb=!!o.abil;const abl=o.abl||GODAB[charId]||null;if(hasAb)(abl?abl.map(k=>ABALL.find(a=>a.key===k)):ABIL[facOf(side)]).forEach(a=>ab[a.key]=o.abUses&&o.abUses[a.key]!=null?o.abUses[a.key]:a.uses);
 const mod=Object.assign({swordBonus:0,fastBonus:0,shieldBonus:0,hammerBonus:0,drawBonus:0,healMult:1,playMax:MAX_PLAY,regen:0,burn:0,startShield:0},o.mod||{});
 const hp=o.hp||START_HP;
 return{side,fac:facOf(side),idx:side==='red'?0:1,charId,abl,name:CHARS[charId].name,hp,maxHp:MAX_HP,hpTop:Math.max(MAX_HP,hp),deck:buildDeck(side),discard:[],out:[],hand:[],reserve:[],shield:null,played:[],ctrl:'ai',diff:o.diff==='legend'||o.diff==='myth'?'hard':o.diff==='easy'?'normal':(o.diff||'normal'),myth:o.diff==='myth',legend:o.diff==='legend'||o.diff==='myth',mix:o.mix||null,ab,hasAb,armed:null,mod}}
function M(p,k){const e=G.ev&&G.ev.mod?G.ev.mod[k]:undefined;if(k==='healMult')return p.mod.healMult*(e||1);return (p.mod[k]||0)+(e||0)}
const drawN=p=>Math.max(1,HAND_DRAW+M(p,'drawBonus')+(G&&G.ev&&G.ev.key==='terazi'&&p.hp<other(p).hp?1:0)-(p.drawPen||0)+(p.mod.firstDraw&&G.turn<=1?p.mod.firstDraw:0));
const resMax=p=>MAX_RESERVE+(p.mod.resBonus||0);
const playMax=p=>Math.max(1,p.mod.playMax+(p.extraPlay||0)+(p.mod.altPlay&&G&&G.turn%2===0?p.mod.altPlay:0)+(G&&G.ev&&G.ev.mod&&G.ev.mod.playDelta||0));
let G=null;
const other=p=>G.players[1-p.idx];
const owner=c=>G.players[c.side==='red'?0:1];
const cv=c=>c.v+(c.dv||0);
const shieldRaw=p=>p.shield?p.shield.cards.reduce((s,c)=>s+cv(c),0):0;
const SP=s=>G&&G.nosp&&G.nosp[s.side==='red'?0:1]?null:s.sp;
// Kün-Ay Kılıcı: tek gün hızlı, çift gün tekrar (her gün başında bütün bölgelerde güncellenir)
function kunaySync(){for(const p of G.players)for(const z of [p.hand,p.reserve,p.played,p.deck,p.discard,p.out,p.shield?p.shield.swords:[]])for(const c of z)if(c.u==='kunay')c.sp=G.turn%2?'fast':'repeat'}
const UQ=s=>G&&G.nosp&&G.nosp[s.side==='red'?0:1]?null:s.u;
const isFast=s=>SP(s)==='fast'||!!s.tFast;
const REP_DMG=2; // tekrar saldırı: kılıç doğrudan sağlığa isabet ederse ek hasar
const isRep=s=>SP(s)==='repeat'||UQ(s)==='balta';
const hasU=(p,k)=>!!(p.shield&&p.shield.cards.some(c=>c.u===k));
const fl=p=>p.fl||(p.fl={});
function canShieldS(def,s){return !!def.shield&&(!isFast(s)||hasU(def,'ruzgar'))&&!(UQ(s)==='agir'&&shieldVal(def)<=5)}
function swordBonus(att,s){const b=M(att,'swordBonus')+(SP(s)==='fast'?M(att,'fastBonus'):0)+(att.tBonus||0)+(s.tb||0)+(UQ(s)==='kurt'&&att.hp<other(att).hp?3:0);return b+(att.mod.redBone&&att.hp<10&&s.v+b<10?1:0)}
function effSv(def,s,sv){if(sv==null)sv=shieldVal(def);if(UQ(s)==='delici')sv=Math.floor(sv/2);if(fl(owner(s)).karaalev)sv=Math.floor(sv/2);return sv}
const canComb2=(a,b)=>a.u!=='kaya'&&b.u!=='kaya'&&(a.plus||b.plus);
const shieldVal=p=>p.shield?shieldRaw(p)+M(p,'shieldBonus'):0;
const topSword=p=>p.shield&&p.shield.swords.length?p.shield.swords[p.shield.swords.length-1]:null;
const pname=p=>`<b class="${(p.fac||p.side)[0]}">${p.name}</b>`;
function cdesc(c){return c.u?`${UNQ[c.u].name} ${c.v}`:`${TNAME[c.type]} ${c.v}${c.plus?' (+)':''}${c.sp?' ['+SPNAME[c.sp]+']':''}`}
function log(h){if(FAST)return;G.log.unshift(h);if(G.log.length>60)G.log.pop();renderLog()}
function removeFrom(arr,c){const i=arr.indexOf(c);if(i>=0)arr.splice(i,1)}

/* ---------------- çizim ---------------- */
let UI={};
function cardHTML(c,{face=true,size='hand',cls='',tags=''}={}){
 if(!face){const ch=G&&G.players?CHARS[G.players[c.side==='red'?0:1].charId]:null;
  const F=c.fac||c.side;const bs=G?sideBack(c.side):null;
  return `<div class="card back s-${size} ${F} ${cls}" data-cid="${c.id}" data-face="0"><div class="ci"><img decoding="sync" class="art" src="${bkArt(F,bs)}">${lvHTML(F,bs)}${ch?bkEmb(F,bs,G.players[c.side==='red'?0:1].charId):''}</div>${tags}</div>`;}
 if(c.u)cls+=' rare';else if(c.sp)cls+=' sg-'+c.sp; // tanrı kartı: parlama + soluk alan altın çerçeve; özellikli kart: renkli sabit çerçeve ışığı
 const sp=c.sp?`<div class="spb">${SP_SVG[c.sp]}</div>`:'';
 const pl=c.plus?`<div class="spb">${SP_SVG.plus}</div>`:'';
 const F=c.fac||c.side,mk=c.u&&UNQ[c.u].mk,ak=kartAd(c);
  const ub=c.u?`<div class="ub"><svg viewBox="0 0 100 100" fill="#3a2208" stroke="#3a2208">${uqEmb(c.u)}</svg></div>`:'';if(c.u)cls+=' uq';
 return `<div class="card s-${size} ${c.fac||c.side} ${cls}" data-cid="${c.id}" data-face="1"><div class="ci"><img decoding="sync" class="art" src="${ART[ak]}">${mk?pkHTML(c.u+'_'+F):''}
 <div class="val">${c.v}</div>${ICON[c.type]}${sp}${pl}${ub}<lv-f${c.u?'':' class="pl"'}></lv-f></div>${tags}</div>`;
}
const isViewer=p=>G.viewer===p.idx;
function render(){setTimeout(lowCheck,0);if(MOBIL)setTimeout(defZoomSync,0);
 if(!G||FAST) return;recFrame();
 const bot=G.players[G.me], top=other(bot);
 $('#ptop').innerHTML=playerHTML(top,'top'); $('#pbot').innerHTML=playerHTML(bot,'bot');
 const rt=$('#rtop'),rb=$('#rbot'); rt.className='area row '+(top.fac||top.side); rb.className='area row '+(bot.fac||bot.side);
 rt.innerHTML=rowHTML(top); rb.innerHTML=rowHTML(bot);
 renderPanel();
 if(TUT&&TUT.target) document.querySelectorAll(TUT.target).forEach(e=>e.classList.add('tut-hl'));
 hpTick();
}
// oynanırsa hiçbir işe yaramayacak kart: kalkanında rakip kılıcı yokken çekiç, sağlık tamken şifa
function cardWaste(p,c){if(c.type==='hammer')return !(p.shield&&p.shield.swords.length);if(c.type==='heal')return p.hp>=p.maxHp;return false}
function playerHTML(p,pos){
 const size=pos==='top'?'small':'hand', vis=isViewer(p);
 const hc=(vis&&UI.mode==='play'&&UI.player===p)?p.hand.filter(c=>!UI.playSel.includes(c.id)):p.hand;
 const fan=pos==='bot'&&OPT.hand==='fan';
 const cw=pos==='top'?76:112,n=hc.length,avail=p.hasAb?490:560;
 const ml=n>1?Math.min(fan?-44:-10,((fan?avail-70:avail)-n*cw)/(n-1)):0;
 const hand=hc.map((c,i)=>{
   let cls='',tags='';
   if(vis&&UI.mode==='manage'){cls='clickable';const m=UI.marks[c.id];if(m){cls+=' marked';tags=`<div class="tag ${m==='discard'?'disc':'res'}">${m==='discard'?'ISKARTA':'REZERVE'}</div>`}}
   if(vis&&UI.mode==='pickhand'){if(UI.ids.includes(c.id))cls='clickable pickable';else cls='dim'}
   if(vis&&UI.mode==='play'){cls='clickable';const k=UI.playSel.indexOf(c.id);if(k>=0){cls+=' picked';tags=`<div class="tag ord">${k+1}</div>`}else if(cardWaste(p,c))cls+=' waste'}
   const k=n>1?i/(n-1)-.5:0;
   const wh=!vis&&!!G.whisp&&G.whisp.includes(c.id);if(wh){cls+=' whisp';tags+='<div class="tag wh">👁</div>'}
   return `<div class="fw" style="margin-left:${i?ml:0}px;--rot:${(k*Math.min(30,n*4)).toFixed(1)}deg;--dy:${(Math.abs(k)**2*40).toFixed(0)}px">${cardHTML(c,{face:vis||wh,size,cls,tags})}</div>`}).join('');
 const dtop=p.deck[p.deck.length-1], disc=p.discard[p.discard.length-1], out=p.out[p.out.length-1];
 const deckClick=UI.mode==='draw'&&UI.player===p&&p.deck.length+p.discard.length>0?' clickable':'';
 const res=p.reserve.map(c=>{const el=UI.mode==='draw'&&UI.player===p&&c.resTurn<G.turn;return cardHTML(c,{face:vis,size:'res',cls:el?'elig':'',tags:vis&&c.resTurn>=G.turn?'<div class="tag new">bugün</div>':''})}).join('');
 const OPF=G.cfg.online&&G.cfg.online.pp?G.cfg.online.pp[p.side]:null,NL=p.name.length;
 return `<div class="portrait ${OPF?'olf ':''}${OPF&&OPF.fr?'hf ':''}${p.fac||p.side} ${dispHp(p)<10&&dispHp(p)>0?'low':''}" data-pidx="${p.idx}"><div class="pic" style="background-image:url(&quot;${charPic(p.charId)}&quot;)"></div>${OPF&&OPF.fr?`<div class="pfrm">${frameSVG(OPF.fr.t,OPF.fr.c,true)}</div>`:''}${OPF?medCol(OPF.sb):''}
  <div class="nm gold${NL>9?' ln2':NL>7?' ln':''}">${p.name}</div><div class="hpx ${HPOPEN[p.idx]>Date.now()?'open':''}" id="hpx${p.idx}"><div class="hpt"><i style="width:${Math.max(0,dispHp(p))/(p.hpTop||p.maxHp)*100}%"></i></div><span>${dispHp(p)} / ${p.hpTop||p.maxHp}</span></div><div class="hp" id="hp${p.idx}" title="Sağlık çubuğunu göster">${dispHp(p)}</div>
  <div class="pnick" style="font-size:12px;opacity:.75">${G.cfg.nick&&G.cfg.nick[p.side]?esc(G.cfg.nick[p.side]):p.ctrl==='ai'?'Bilgisayar':(G.mode==='hot'?'Oyuncu':esc(profName()))}${G.cfg.online&&G.cfg.online.elo&&G.cfg.online.elo[p.side]!=null?` · <b class="pelo">${G.cfg.online.elo[p.side]}</b>`:''}</div>${OPF&&OPF.ttl?`<div class="bttl">${esc(achName(OPF.ttl))}</div>`:''}</div>
  ${p.hasAb?`<div class="abil ${abMany(abList(p))?'more':''}">${abShown(p).map(a=>abBtn(p,a)).join('')}${abMany(abList(p))?`<button class="abmore ${abList(p).some(a=>abUsable(p,a))?'usable':''}" data-abl="${p.idx}" title="Tüm yetenekler"><b>${abList(p).length}</b><span>Tümü</span></button>`:''}</div>`:''}
  <div class="hand ${fan?'fan':''}">${hand||'<span style="opacity:.4">El boş</span>'}</div>
  <div class="piles">
   <div class="pile deck${deckClick}" data-act="deck-${p.idx}"><div class="slot ${p.deck.length>1?'under':''} ${p.deck.length>3?'dk'+Math.min(9,Math.ceil(p.deck.length/4)):''}">${dtop?cardHTML(dtop,{face:false,size:'small'}):''}</div><div>Deste <span class="cnt">${p.deck.length}</span></div></div>
   <div class="pile disc"><div class="slot ${p.discard.length>1?'under':''} ${p.discard.length>3?'dk'+Math.min(9,Math.ceil(p.discard.length/4)):''}">${disc?cardHTML(disc,{size:'small'}):''}</div><div>Iskarta <span class="cnt">${p.discard.length}</span></div></div>
   <div class="pile out"><div class="slot">${out?cardHTML(out,{size:'small'}):''}</div><div>Oyun dışı <span class="cnt">${p.out.length}</span></div></div>
   <div class="pile reserve"><div class="slot">${res}</div><div>Rezerve <span class="cnt">${p.reserve.length}/${resMax(p)}</span></div></div>
  </div>`;
}
const CRACK_SVG='<div class="crk"><svg viewBox="0 0 100 140" preserveAspectRatio="none"><g class="s1"><path class="d" d="M58 0L54 18L61 30L55 46"/><path class="l" d="M59 1L55 18L62 30L56 46"/></g><g class="s2"><path class="d" d="M55 46L44 58L47 74L36 88M61 30L76 38L84 52"/><path class="l" d="M56 47L45 58L48 74M62 31L77 38"/></g><g class="s3"><path class="d" d="M47 74L60 92L56 110L66 128M36 88L18 96L10 112M84 52L98 60M44 58L26 50L14 56"/><path class="l" d="M48 75L61 92L57 110M37 89L19 97"/></g><g class="s4"><path class="d" d="M60 92L80 100L92 118M56 110L40 120L34 140M18 96L4 92M26 50L22 34L8 28M76 38L88 22L100 18"/><path class="l" d="M61 93L81 100M57 111L41 120"/></g></svg></div>';
function rowHTML(p){
 let sh='';
 if(p.shield){
  const cards=p.shield.cards.map(c=>cardHTML(c,{size:'board'})).join('');
  const sw=p.shield.swords.map(c=>cardHTML(c,{size:'stack'})).join('');
  const t=topSword(p);
  const cs=!t?0:t.v>=7?1:t.v>=4?2:t.v>=2?3:4;
  sh=`<div class="shieldcards ${p.fl&&p.fl.dag?'dagglow':''}${cs?' cs'+cs:''}">${cards}${cs?CRACK_SVG:''}</div><div class="stack">${sw}</div><div class="shieldval">🛡 Kalkan: <b>${shieldVal(p)}</b>${t?` · sıradaki kılıç ${STRICT_ORDER?'&lt;':'≤'} <b>${t.v}</b>`:''}</div>`;
 } else sh=`<div class="shieldslot">Kalkan yok</div>`;
 const pre=(UI.mode==='play'&&UI.player===p&&isViewer(p))?UI.playSel.map((id,k)=>{const c=p.hand.find(x=>x.id===id);return c?cardHTML(c,{size:'board',cls:'clickable picked',tags:`<div class="tag ord">${k+1}</div>`}):''}).join(''):'';
 const pl=pre+p.played.map(c=>{
   const face=G.revealed||isViewer(p);
   let cls='';
   if(UI.mode==='defend'&&UI.elig&&UI.elig.includes(c)) cls=UI.sel===c?'sel':'elig';
   if(G.kgz&&G.kgz.has(c.id)) cls+=' kgiz';
   return cardHTML(c,{face,size:'board',cls});
 }).join('');
 return `<div class="zlabel" style="left:14px">${p.name} · Kalkan bölgesi</div><div class="zlabel" style="left:600px">Oynanan kartlar</div>
  <div class="shieldzone">${sh}</div><div class="playzone">${pl||'<span class="empty">—</span>'}</div>`;
}
let PANEL={title:'',text:'',btns:[]};
// Android (APK) sürümü: kopru_mobil.js window.EVU_MOBIL'i açar. Masaüstü ve web bu bloklardan etkilenmez
const MOBIL=window.EVU_MOBIL===true;window.__ARTKEEP=[];let STW=1600;/* sahne genişliği: telefonda ekrana göre değişir */if(MOBIL)document.documentElement.classList.add('mob');
const MTXT=s=>MOBIL&&typeof s==='string'?s.replace(/tıklayarak/g,'dokunarak').replace(/Tıkla(?![a-zçğıöşü])/g,'Dokun').replace(/tıkla(?![a-zçğıöşü])/g,'dokun'):s;
const TK=(pc,mob)=>MOBIL?mob:pc;
function setPanel(title,text='',btns=[]){text=MTXT(text);const ch=title!==PANEL.title;PANEL={title,text,btns};if(!FAST){renderPanel();if(ch)phaseFx(title)}}
// senaryoda kat kuralı, gün olayı gibi kart olarak sağ panelde
function floorCard(){const {path,floor}=G.cfg.scn,F=FLOORS[path][floor],foe=PATHS[path].foes[floor],red=CHARS[foe].side==='red';
 return `<div class="evcard flcard" data-fltip="1" style="background:linear-gradient(135deg,${red?'#8a2318':'#1f4f9a'},rgba(20,14,10,.95))"><div class="flic" style="background-image:url(&quot;${embPic(foe)}&quot;)"></div><div><small>KAT KURALI · ${KAT(path,floor)} kat</small><b>${F.rule}</b></div></div>`}
function renderPanel(){
 {const ph=$('#phase');ph.textContent=(PANEL.title||'').toLocaleUpperCase('tr');ph.style.fontSize='';for(let i=0;i<3&&ph.clientWidth>0&&ph.scrollWidth>ph.clientWidth;i++)ph.style.fontSize=Math.max(12,parseFloat(getComputedStyle(ph).fontSize)*ph.clientWidth/ph.scrollWidth*.97)+'px'} // uzun başlık panele sığsın
 $('#turnno').textContent=G&&G.turn>0?`${G.turn}. Gün`:'';
 const evk=!G?'':(G.ev?'ev:'+G.ev.key:'')+(G.cfg.scn?'scn'+G.cfg.scn.path+G.cfg.scn.floor:'');const eb=$('#evbar');
 if(eb.dataset.k!==evk){eb.dataset.k=evk;eb.innerHTML=!G?'':G.ev?`<div class="evcard" data-evtip="${G.ev.key}" style="background:linear-gradient(135deg,${G.ev.col},rgba(20,14,10,.95))"><div class="ab" style="width:42px;height:42px;background:${G.ev.col}">${evIc(G.ev)}</div><div><small>GÜN OLAYI · bugün</small><b>${G.ev.name}</b></div></div>`:'';if(G&&G.cfg.scn)eb.innerHTML+=floorCard();}
 $('#info').innerHTML=PANEL.text;emoSync();
 $('#actbar').innerHTML=PANEL.btns.map(b=>b.note?`<div class="defnote">${b.note}</div>`:`<button class="btn ${b.cls||''}" data-act="${b.act}" ${b.dis?'disabled':''}>${b.label}</button>`).join('');
 if(TUT&&TUT.target) document.querySelectorAll('#actbar '+TUT.target).forEach(e=>e.classList.add('tut-hl'));
 if(TUT) fixCoach();
}
function renderLog(){$('#log').innerHTML=G.log.map(l=>`<div>${l}</div>`).join('')}

/* FLIP animasyonu */
let ORIGIN={},ANIU=0;
function stageScale(){return $('#stage').getBoundingClientRect().width/STW}
function stageScaleY(){return $('#stage').getBoundingClientRect().height/900}
async function update(dur=420){
 if(FAST) return;
 if(ANK()&&!RP){render();if(window.__mzNow)try{__mzNow()}catch(e){}ORIGIN={};await rawSleep(Math.min(180,dur*.4));if(ABORT)throw new Abort();return}
 dur*=SPD();if(!RP)ANIU=performance.now()+dur; // kartlar kayarken arka plan daha seyrek çizilir
 // yalnızca savaş alanındaki kartlar: kart penceresi (#cmod) ve rezerve büyütme (#rsvz) kopyaları ile görünmeyen kartlar sayılmaz (yoksa son animasyonlar tekrar oynuyordu)
 const flipEls=()=>[...document.querySelectorAll('#stage [data-cid]')].filter(e=>!e.closest('#cmod,#rsvz,#menu,#rules,#end')&&e.getClientRects().length);
 const before={};flipEls().forEach(e=>{before[e.dataset.cid]={r:e.getBoundingClientRect(),f:e.dataset.face,s:e.dataset.face==='0'?e.querySelector('.ci'):null,d:!!e.closest('.pile.deck'),h:!!e.closest('.hand')}});const dkR={};for(const q of ['ptop','pbot']){const s=document.querySelector('#'+q+' .pile.deck .slot .card');if(s)dkR[q]=s.getBoundingClientRect()}
 render();if(window.__mzNow)try{__mzNow()}catch(e){} // telefonda el büyütmesi ölçümden önce uygulansın; yoksa kartlar her güncellemede yeniden kayıyordu
 const S=stageScale(),SR=$('#stage').getBoundingClientRect();
 flipEls().forEach(e=>{
  const id=e.dataset.cid,a=e.getBoundingClientRect(),hz=!!e.closest('.hand');let b=before[id];
  if(!b&&hz&&!ORIGIN[id]){const q=e.closest('#ptop')?'ptop':'pbot';if(dkR[q])b={r:dkR[q],f:'0',d:true}} // yeni çekilen kart desteden uçar
  const dr=b&&b.d&&hz,pl=b&&b.h&&!hz&&!!e.closest('.playzone');
  const r=b?b.r:ORIGIN[id];
  if(r){const dx=(r.left-a.left)/S,dy=(r.top-a.top)/stageScaleY(),sx=r.width/a.width,sy=r.height/a.height;
   if(Math.abs(dx)+Math.abs(dy)>2||Math.abs(sx-1)>.03){const K=[{transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`,zIndex:60},{transform:'none',zIndex:60}];if(dr)K.splice(1,0,{transform:`translate(${dx*.45}px,${dy*.45-60}px) rotate(-11deg) scale(${(1+sx)/2})`,zIndex:60,offset:.45});e.animate(K,{duration:dur,easing:dr?'ease-in-out':'cubic-bezier(.25,.8,.25,1)'});if(!RP&&(dr||pl)&&Math.abs(dx)+Math.abs(dy)>60){const w=a.width/S,h=a.height/stageScaleY(),x0=(a.left-SR.left)/S,y0=(a.top-SR.top)/stageScaleY();trailFx(e,dur,dr?'gold':e.classList.contains('blue')?'blue':'red',k=>{const u=dr?.5-.5*Math.cos(Math.PI*k):1-Math.pow(1-k,3.2),t=1-u;return{x:x0+dx*t,y:y0+dy*t-(dr?60*(u<.45?u/.45:(1-u)/.55):0),w,h}})}}
  } else e.animate([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],{duration:dur*.8,easing:'ease-out'});
  if(b&&b.f!==e.dataset.face){const ci=e.querySelector('.ci');if(b.s&&e.dataset.face==='1'&&OPT.vfx!==false&&!RP)cevir3(ci,b.s,Math.max(620*SPD(),dur));else ci.animate([{transform:'perspective(600px) rotateY(90deg)'},{transform:'perspective(600px) rotateY(0)'}],{duration:Math.max(300,dur*.8),easing:'ease-out'})}
 });
 ORIGIN={};
 await rawSleep(dur);if(ABORT)throw new Abort();
}
// kart havaya kalkar, kalınlığı görünerek döner, yüzünde ışık kayar
function cevir3(ci,src,ms){const ek=[];for(let i=1;i<6;i++){const d=document.createElement('i');d.className='fe';d.style.transform=`translateZ(${-i}px)`;ek.push(d)}const b=document.createElement('div');b.className='fb';b.append(...src.childNodes);const g=document.createElement('i');g.className='fg';ek.push(b);ci.prepend(...ek);ci.append(g);ek.push(g);ci.classList.add('flp');
 g.animate([{backgroundPosition:'130% 0'},{backgroundPosition:'130% 0',offset:.45},{backgroundPosition:'-40% 0'}],{duration:ms,fill:'both'});
 ci.animate([{transform:'perspective(900px) translateZ(0) rotateX(0) rotateY(180deg)'},{transform:'perspective(900px) translateZ(150px) rotateX(16deg) rotateY(96deg)',offset:.42},{transform:'perspective(900px) translateZ(110px) rotateX(6deg) rotateY(-14deg)',offset:.74},{transform:'perspective(900px) translateZ(0) rotateX(0) rotateY(0)'}],{duration:ms,easing:'ease-in-out'}).finished.catch(()=>{}).then(()=>{ci.classList.remove('flp');ek.forEach(e=>e.remove())})}
function rectOf(el){const S=stageScale(),SY=stageScaleY(),sr=$('#stage').getBoundingClientRect(),r=el.getBoundingClientRect();return{x:(r.left-sr.left)/S,y:(r.top-sr.top)/SY,w:r.width/S,h:r.height/SY}}
function floatText(el,txt,cls){if(!el||FAST)return;const r=rectOf(el),d=document.createElement('div');d.className='float '+cls;d.textContent=txt;d.style.left=Math.max(140,r.x+r.w/2)+'px';d.style.top=(r.y+r.h*.2)+'px';$('#fx').appendChild(d);setTimeout(()=>d.remove(),1400)}
function burst(el,kind='spark',n=18){if(!el||FAST||ANK())return;const r=rectOf(el),cx=r.x+r.w/2,cy=r.y+r.h/2;
 for(let i=0;i<n;i++){const d=document.createElement('div');d.className=kind;d.style.left=cx+'px';d.style.top=cy+'px';$('#fx').appendChild(d);
  const a=Math.random()*Math.PI*2,s=60+Math.random()*(kind==='shard'?160:90);
  d.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*s-7}px,${Math.sin(a)*s+(kind==='shard'?60:0)}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:700+Math.random()*400,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>d.remove()}}
function slashFx(el){if(!el||FAST||ANK())return;const r=rectOf(el);const d=document.createElement('div');d.className='slashfx';d.style.left=(r.x-30)+'px';d.style.top=(r.y+r.h/2)+'px';d.style.width=(r.w+60)+'px';$('#fx').appendChild(d);
 d.animate([{transform:'rotate(-30deg) scaleX(0)',opacity:1},{transform:'rotate(-30deg) scaleX(1)',opacity:1},{transform:'rotate(-30deg) scaleX(1)',opacity:0}],{duration:380}).onfinish=()=>d.remove()}
function ringFx(el){if(!el||FAST||ANK())return;const r=rectOf(el);const d=document.createElement('div');d.className='ring';const s=Math.max(r.w,r.h);d.style.left=(r.x+r.w/2-s/2)+'px';d.style.top=(r.y+r.h/2-s/2)+'px';d.style.width=d.style.height=s+'px';$('#fx').appendChild(d);
 d.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:800}).onfinish=()=>d.remove()}
// desen: '55' ya da '70,50,110' (ms); başta g = güçlü, h = hafif titreşim
function vib(p){if(!MOBIL||OPT.vib===false)return;try{if(window.EVUAndroid&&EVUAndroid.titre)EVUAndroid.titre(String(p));else if(navigator.vibrate)navigator.vibrate(String(p).replace(/^[gh]/,'').split(',').map(Number))}catch(e){}}
// telefonda dokunulabilir her şeye basınca hafif titreşim
if(MOBIL)document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('[data-act],button,.card[data-cid],.ab,.evt,.cgc,.rtab-i,.rcorner,.seg button,.sw,input');if(el&&!el.disabled)vib('h16')},true);
function shake(big){if(MOBIL){if(!FAST)vib(big?'70,50,110':'55');return}if(FAST||ANK()||!OPT.shake)return;const s=$('#stage');s.classList.remove('shake','shake2');void s.offsetWidth;s.classList.add(big?'shake2':'shake')}
function hitFlash(){if(MOBIL||FAST||!OPT.shake)return;const d=document.createElement('div');d.className='hitflash';$('#fx').appendChild(d);setTimeout(()=>d.remove(),500)}
const hpEl=p=>document.getElementById('hp'+p.idx);
const HPOPEN={0:0,1:0};
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.hp[id^="hp"]');if(!h||!G)return;e.stopPropagation();e.preventDefault();
 const i=+h.id.slice(2),x=document.getElementById('hpx'+i);if(!x)return;HPOPEN[i]=Date.now()+2600;sfx.click();x.classList.add('open');
 clearTimeout(HPOPEN['t'+i]);HPOPEN['t'+i]=setTimeout(()=>{HPOPEN[i]=0;const y=document.getElementById('hpx'+i);if(y)y.classList.remove('open')},2600)},true);
const portraitEl=p=>hpEl(p)&&hpEl(p).parentElement.querySelector('.pic');
const shieldEl=p=>{const row=(p.idx===G.me?$('#rbot'):$('#rtop'));return row.querySelector('.shieldcards')||row.querySelector('.shieldslot')};

/* ---------------- girdi ---------------- */
let waiter=null;
async function waitAct(){const r=await new Promise(r=>waiter=r);if(ABORT||r.abort)throw new Abort();return r}
function wake(){if(waiter){const w=waiter;waiter=null;w({abort:true})}}
document.addEventListener('click',e=>{
 audioInit();splashGesture();
 if(NOCLICK) return;
 if(e.target.id==='rules'){$('#rules').classList.add('hidden');return}
 const a=e.target.closest('[data-act]');
 if(a&&!a.disabled){
  const act=a.dataset.act;
  if(act.startsWith('ab-')&&!TUT&&a.classList.contains('ab')){if(ABH.done){ABH.done=false;return}if(!a.closest('#abl'))abTipShow(a);sfx.click();return} // yetenek: basılı tutarak oynanır
  if(act==='rules'){showRules();return}
  if(act==='opts'){showOpts();return}
  if(act==='logtog'){OPT.logShow=!OPT.logShow;saveOpt();applyLook();sfx.click();return}
  if(act.startsWith('o-')){optAct(act);return}
  if(act.startsWith('x-')){exitAct(act);return}
  if(act.startsWith('s-')){saveAct(act,a);return}
  if(act==='close-rules'){$('#rules').classList.add('hidden');$('#rulesbody').classList.remove('rbook');return}
  if(act==='rb-prev'||act==='rb-next'){sfx.click();showRules((RB.sp||0)+(act==='rb-next'?1:-1));return}
  if(act.startsWith('rb-sec-')){sfx.click();showRules(+act.slice(7));return}
  if(act==='imp-yes'){importApply();return}
  if(act==='quit-yes'){saveAll();try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}window.close();setTimeout(()=>{rbody().innerHTML=`<div style="text-align:center;max-width:560px;margin:auto"><h2 class="gold">Pencere kapatılamadı</h2><p style="font-size:17px">Tarayıcı bu pencereyi oyunun kapatmasına izin vermedi. Kapatmak için <b>Alt + F4</b> tuşlarına basabilir ya da sekmeyi kapatabilirsin.</p><button class="btn" data-act="close-rules">Tamam</button></div>`},400);return}
  if(act.startsWith('m-')){menuAct(act);return}
  if(act==='sp-start'){splashEnd();return}
  if(act==='rs-ach'||act==='rs-prog'){resetAsk(act.slice(3));return}
  if(act==='rsy-ach'||act==='rsy-prog'){resetDo(act.slice(4));return}
  if(act==='rs-no'){resetBack();return}
  if(act==='welcome-tut'){$('#welcome').classList.add('hidden');startGame('tut');return}
  if(act==='welcome-skip'){$('#welcome').classList.add('hidden');setTutDone();return}
  if(act==='menu'){if(RP)return rpClose();sfx.click();if(RUNNING&&G&&!TUT&&$('#end').classList.contains('hidden')){showExit();return}toMenu();return}
  if(act==='again'||act==='e-menu'){sfx.click();toMenu();return}
  if(act==='e-replay'){sfx.click();startGame(LASTCFG);return}
  if(act==='e-rematch'){rematchAsk();return}
  if(act==='e-online'){sfx.click();if(!netOk()){toMenu('online');return netErr()}MS.onRanked=!!(G&&G.cfg.online&&G.cfg.online.ranked);toMenu('online');MSTACK=['main','online'];onFind();return}
  if(act==='e-onmenu'){sfx.click();toMenu('online');return}
  if(act==='e-xm'){sfx.click();const k=G&&G.cfg.xm;const scr={daily:'daily',tower:'tower',cup:'cup',camp:'camp'}[k];if(scr){toMenu(scr);MSTACK=['main','newgame','mode','xmodes',scr]}else toMenu();return}
  if(act==='e-map'){sfx.click();toMenu('map');MSTACK=['main','newgame','mode','scnpick','map'];return}
  if(act==='e-next'){sfx.click();const h=G.cfg.scn.hero;if(runOf(h).pendEv){MS.scnHero=h;MS.path=pathOf(h);MS.evSt=null;toMenu('event');return}scnFight(h,runOf(h).floor);return}
  if(act.startsWith('e-tal-')){ENDV++;voiceStop();const h=G.cfg.scn.hero,R=runOf(h),k=act.slice(6);if(!R.talOffer||!R.talOffer.includes(k))return;R.tal=k;R.talOffer=null;if(statAdd('talSeen',k)>=Object.keys(TALS).length)grant('talall');saveAll();sfx.chime?sfx.chime():sfx.click();
   document.querySelectorAll('.tpo').forEach(e=>{e.classList.toggle('on',e.dataset.act===act);e.classList.add('done')});$('.tph').innerHTML=`<b>${TALS[k].name}</b> artık ${ek(CHARS[h].name,'in')}. Sonraki yolculuğunda seninle olacak.`;$('#endbtns').innerHTML=END_BTNS;return}
  if(act==='e-detay'||act==='e-geri'){sfx.click();endView(act==='e-geri');return}
  if(act==='e-watch'){sfx.click();rpOpen();return}
  if(act==='e-shop'){sfx.click();MS.scnHero=G&&G.cfg.scn?G.cfg.scn.hero:MS.scnHero;toMenu('shop');MSTACK=['main','newgame','mode','scnpick','map','shop'];return}
  if(act==='tut-skip'){setTutDone();toMenu();return}
  if(act==='tut-play'){setTutDone();startGame({kind:'1p',mode:'std',events:false,chars:{red:'erlik',blue:'ulgen'},human:'red',diff:{blue:'easy'}});return}
  sfx.click();
  if(waiter){const w=waiter;waiter=null;w({act});}
  return;
 }
 const c=e.target.closest('[data-cid]');
 if(c&&waiter){const w=waiter;waiter=null;w({cid:c.dataset.cid});}
});
function findCard(p,id){for(const z of [p.hand,p.reserve,p.played,p.deck])for(const c of z)if(c.id===id)return c;return null}

/* ---------------- oyun akışı ---------------- */
function setTutDone(){try{localStorage.setItem('evu_tut_done','1')}catch(e){}}
function tutDone(){try{return localStorage.getItem('evu_tut_done')==='1'}catch(e){return true}}
let LASTCFG=null;
async function startGame(cfg){{const kb=document.querySelector('.kbub');if(kb)kb.remove()}['#shz','#rsvz','#cmod','#abl'].forEach(q=>{const z=document.querySelector(q);if(z){z.classList.remove('on');z.innerHTML=''}});
 audioInit();
 if(RUNNING){ABORT=true;wake();while(RUNNING) await rawSleep(30)}
 ABORT=false;RUNNING=true;
 try{ await runGame(cfg) }
 catch(e){ if(!(e instanceof Abort)) console.error(e);
  else if(G&&G.flag&&!G.endShown){ABORT=false;try{G.flag.hp=Math.min(0,G.flag.hp);render();await endGame([G.flag])}catch(e2){if(!(e2 instanceof Abort))console.error(e2)}} }
 finally{ RUNNING=false;ABORT=false }
}
// cfg: {kind:'1p'|'2p'|'scn'|'tut'|'sim', mode:'std'|'asym', events, chars:{red,blue}, human:'red'|'blue'|'both'|null,
//       abFor:{red,blue}, diff:{red,blue}, mods:{red,blue}, hp:{red,blue}, decks:{red,blue}, scn:{path,floor}}
// Asimetrik mod başlangıç sağlıkları (dengeleme için; senaryo ve Efendiler hariç). Sağlık yine en fazla MAX_HP'ye kadar çıkar.
const ASYM_HP={erlik:23,temir:34,yabas:33,badis:35,komur:32,kistey:35,singay:33,matir:29,karas:30,ulgen:29,pura:30,karsit:23,karakus:27,katay:36,ayata:33,gunana:29,mergen:29,kizagan:33}; // 1.18.0: Zor–Zor, yetenekler açık 8.100 maçta herkes %45–54 kazanıyor
const asymHp=(cfg,id)=>cfg.mode==='asym'&&cfg.kind!=='scn'&&id&&CHARS[id]&&!CHARS[id].master&&ASYM_HP[id]?ASYM_HP[id]:undefined;
function newG(cfg){
 G={turn:0,cfg,mode:cfg.human==='both'?'hot':cfg.kind,players:[],viewer:null,revealed:false,log:[],me:cfg.human==='blue'?1:0,
   asym:cfg.mode==='asym',lastDmg:[0,0],tdmg:[0,0],ev:null,st:newStats()};
 const fc=sd=>(cfg.fac&&cfg.fac[sd])||sd;
 G.deckSpec={red:(cfg.decks&&cfg.decks.red)||(G.asym?godDeck(fc('red'),cfg.chars.red):DECK),blue:(cfg.decks&&cfg.decks.blue)||(G.asym?godDeck(fc('blue'),cfg.chars.blue):DECK)};
 G.hist=null;
 {const ck=document.getElementById('clocks');if(ck)ck.remove()}
 G.clk=cfg.clock?{t:[cfg.clock*1000,cfg.clock*1000],max:cfg.clock*1000,act:null,last:0}:null;G.flag=null;
 G.scaleL=0;if(!cfg._base)cfg._base={mods:cfg.mods,hp:cfg.hp,mix:cfg.mix};cfg.mods=cfg._base.mods;cfg.hp=cfg._base.hp;cfg.mix=cfg._base.mix;
 if(cfg.kind==='1p'&&!cfg.online&&!cfg.xm&&cfg.human&&cfg.human!=='both'){const S=scaleState();
  if(S.lvl&&S.heavy===cfg.human){const o=cfg.human==='red'?'blue':'red';G.scaleL=S.lvl;
   const od=(cfg.diff&&cfg.diff[o])||'normal';
   if(SCALE_MIX[od]){const [lo,hi,q]=SCALE_MIX[od][S.lvl-1];cfg.mix=Object.assign({},cfg.mix,{[o]:{lo,hi,q}})}
   else{const H=SCALE_HARD[o];cfg.mods=Object.assign({red:{},blue:{}},cfg.mods);cfg.mods[o]=Object.assign({},cfg.mods[o]);cfg.mods[o].startShield=Math.max(cfg.mods[o].startShield||0,H.ss[S.lvl-1]);
    cfg.hp=Object.assign({},cfg.hp);cfg.hp[o]=(cfg.hp[o]||START_HP)+H.hp[S.lvl-1];}}}
 G.players=['red','blue'].map(sd=>mk(sd,cfg.chars[sd],{abil:cfg.abFor&&cfg.abFor[sd],abl:cfg.abl&&cfg.abl[sd],abUses:cfg.abUses&&cfg.abUses[sd],diff:cfg.diff&&cfg.diff[sd],mix:cfg.mix&&cfg.mix[sd],mod:cfg.mods&&cfg.mods[sd],hp:(cfg.hp&&cfg.hp[sd])||asymHp(cfg,cfg.chars[sd])}));
 for(const p of G.players){
  p.ctrl=(cfg.human===p.side||cfg.human==='both')?'human':'ai';
  if(p.mod.startShield) p.shield={cards:[{id:p.side[0]+'v'+(CID++),side:p.side,fac:p.fac,type:'shield',v:p.mod.startShield,sp:null,plus:false,virtual:true}],swords:[]};
 }
 if(G.mode!=='hot') G.viewer=cfg.human?G.me:null;
 if(!FAST)setTimeout(()=>{try{b3Isit()}catch(e){}},900);
}
function newStats(){return{dealt:[0,0],taken:[0,0],healed:[0,0],maxHit:[0,0],maxTurn:[0,0],broke:[0,0],brokenOwn:[0,0],zeroBlocks:[0,0],hammer3:[false,false],abUsed:[{},{}],lastKill:null,harvestMax:[0,0],veilMax:[0,0],
 cb:[false,false],tieWin:-1,rep:[0,0],zeroPlay:[false,false],abTurn:[{},{}],hamTurn:[{t:0,n:0,c:0},{t:0,n:0,c:0}]}}
let BOSS_DECK='normal';
/* ================= ROGUELITE SENARYO: koşu, Yarmak, Satıg ================= */
const CUR='Yarmak',SHOP='Satıg';
const PTS_CAP=30+DECK.filter(e=>e[0]==='heal').reduce((a,e)=>a+e[1]*e[3],0); // tek maçta en fazla kazanılabilecek Yarmak
const pathOf=h=>CHARS[h].side==='red'?'sky':'under';
const scnHeroes=()=>['erlik','ulgen',...unlockedChars().filter(id=>!['erlik','ulgen'].includes(id)&&!CHARS[id].master)];
// senaryoya özel lütuf: simülasyonda zor kalan tanrıların kendi yeteneklerine her maç fazladan hak (1v1 dengesini bozmaz)
const TAL_EVERY=3; // ölünce tılsım teklifi her 3. ölümde gelir
// senaryoda çok hızlı biten kahramanlara rakip ek sağlığı (simülasyonla)
const SCN_HERO_HP={erlik:18,temir:-2,yabas:-2,badis:3,komur:6,kistey:3,singay:1,matir:13,karas:15,ulgen:3,pura:4,karsit:22,karakus:3,katay:8,ayata:6,gunana:4,mergen:3,kizagan:0}; // 1.18.0: rakibe ek sağlık; Zor yapay zekânın oynadığı yolculuklarla her kahraman ortalama 6–7 denemede bitirecek biçimde ayarlandı
const SCN_LUTUF={pura:{yolu:1},karsit:{savur:3,ters:2},kizagan:{nara:2,duvar:1},ayata:{dolunay:1},karas:{harac:1},matir:{solen:1},badis:{kemgoz:1},komur:{kul:1},karakus:{dalis:1},kistey:{kanemme:1}};
const baseUses=(h,k)=>{const a=ABALL.find(x=>x.key===k);return abKeys(h).includes(k)?a.uses+((SCN_LUTUF[h]||{})[k]||0):0};
// Türkçe ek: isimden sonra ünlü uyumuna göre 'in (ilgi), 'i (belirtme), 'e (yönelme) ekleri
function ek(n,t){const raw=String(n),txt=raw.replace(/<[^>]*>/g,'').trim(),low=txt.toLocaleLowerCase('tr');const vs=low.match(/[aeıioöuü]/g)||['e'];const v=vs[vs.length-1],endV=/[aeıioöuü]$/.test(low);
 const k={in:{a:'ın',ı:'ın',e:'in',i:'in',o:'un',u:'un',ö:'ün',ü:'ün'},i:{a:'ı',ı:'ı',e:'i',i:'i',o:'u',u:'u',ö:'ü',ü:'ü'},e:{a:'a',ı:'a',o:'a',u:'a',e:'e',i:'e',ö:'e',ü:'e'}}[t][v];
 return raw+"'"+(endV?(t==='in'?'n':'y'):'')+k}
function newRun(h){return{floor:0,deck:godDeck(CHARS[h].side,h).map(e=>[...e]),ab:{},pts:0,tries:1,best:0,earned:0}}
// marketten alınan kalıcı yetenek hakları: her yolculuğun başında en az 1 ek hak
/* ---------- tılsımlar: ölünce 2 tılsımdan biri seçilir, o kahramanın sonraki yolculuklarında etkili olur ---------- */
const TALS={
 demir:{name:'Demir Tılsım',desc:'Her maça Kalkan 2 ile başlarsın.',mod:{startShield:2},ic:'<path d="M12 3l7 2.5v5.5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V5.5z"/>'},
 kan:{name:'Kan Andı',desc:'Her maça 33 sağlıkla başlarsın.',hp:33,ic:'<path d="M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11z"/>'},
 kurt:{name:'Bozkurt Dişi',desc:'Hızlı saldırıların +1 hasar verir.',mod:{fastBonus:1},ic:'<path d="M5 4c1 7 3 12 7 16 4-4 6-9 7-16-2 2-4.5 3-7 3S7 6 5 4z"/>'},
 gok:{name:'Gök Taşı',desc:'Kalkanların +1 değerle girer.',mod:{shieldBonus:1},ic:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'},
 ay:{name:'Ay Muskası',desc:'Sağlığın 20\'nin altındayken her gün başında 1 sağlık kazanırsın.',mod:{regen:1,regenMax:20},rare:1,ic:'<path d="M15 3a8 8 0 1 0 6 13A7 7 0 1 1 15 3z"/>'},
 ocak:{name:'Ocak Közü',desc:'Çekiçlerin 1 kılıç fazla söker.',mod:{hammerBonus:1},ic:'<path d="M4 9h11v5H4zM15 10.5h5M9 14v7"/>'},
 umay:{name:'Umay Bezi',desc:'Sağlık kartların %25 fazla iyileştirir (yukarı yuvarlanır).',mod:{healMult:1.25},ic:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'},
 bereket:{name:'Bereket Düğümü',desc:'Her maçtan 12 Yarmak fazla kazanırsın.',pts:12,ic:'<circle cx="12" cy="12" r="7.5"/><rect x="10" y="10" width="4" height="4"/>'},
 kartal:{name:'Kartal Gözü',desc:'Her maçın ilk gününde 1 fazla kart çekersin.',mod:{firstDraw:1},ic:'<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z"/><path d="M12 9l2 3-2 3-2-3z"/>'},
 kayin:{name:'Kayın Dalı',desc:'Rezervin 3 yerine 4 kart alır.',mod:{resBonus:1},ic:'<path d="M12 21V4M12 9l-4-3M12 13l4-3M12 17l-4-3"/>'},
 kurtpost:{name:'Kurt Postu',desc:'Kalkanın maç başına ilk kırılışında oyun dışına gitmez, Kalkan 2 olarak kalır.',mod:{pelt:1},rare:1,ic:'<path d="M5 5l3 3h8l3-3v7c0 4-3 7-7 9-4-2-7-5-7-9z"/><path d="M9 12h.01M15 12h.01"/>'},
 kizil:{name:'Kızıl Kemik',desc:'Sağlığın 10\'un altındayken kılıçların +1 hasar verir (kılıç değeri en fazla 10 sayılır).',mod:{redBone:1},rare:1,ic:'<path d="M7 4a2 2 0 1 0-2 3l10 10a2 2 0 1 0 3 2 2 2 0 1 0-2-3L6 6"/>'},
 aktuy:{name:'Ak Tüy',desc:'Sağlığın 0\'a indiğinde maç başına bir kez 5 sağlıkla ayağa kalkarsın.',mod:{feather:1},rare:1,ic:'<path d="M20 4C11 5 6 11 5 20M20 4c-1 6-5 11-11 12M9 11h6"/>'},
 cingirak:{name:'Kam Çıngırağı',desc:'Her kat geçişinde destenden rastgele bir kartın değeri +1 artar (en fazla 10).',bell:1,rare:1,ic:'<path d="M6 16h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v4zM10 19a2 2 0 0 0 4 0M12 3v2"/>'},
 karaok:{name:'Kara Ok',desc:'Rakip her maça 2 eksik sağlıkla başlar.',oppHp:-2,rare:1,ic:'<path d="M4 20L18 6M18 6h-5M18 6v5M4 20l2-5M4 20l5-2"/>'},
 tuccar:{name:'Tüccar Mührü',desc:'Satıg\'da her şey %20 ucuz.',disc:.2,ic:'<path d="M12 4v16M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5zM8 20h8"/>'},
};
const talSvg=(k,sz=18)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#ffd56a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${TALS[k].ic}</svg>`;
 const talBadge=(k,sz=30)=>k&&TALS[k]?`<div class="talb${TALS[k].rare?' rare':''}" data-taltip="${k}" style="width:${sz}px;height:${sz}px">${talSvg(k,Math.round(sz*.6))}</div>`:'';
const talRareChance=floor=>Math.min(.75,.1+.08*(floor||0)); // 1. katta %10, son katta %74
function talOffer(r,floor){const out=[];for(let n=0;n<2;n++){const rare=Math.random()<talRareChance(floor);let L=Object.keys(TALS).filter(k=>k!==r.tal&&!out.includes(k)&&!!TALS[k].rare===rare);
  if(!L.length)L=Object.keys(TALS).filter(k=>k!==r.tal&&!out.includes(k));out.push(L[Math.random()*L.length|0])}return out}
const talDisc=h=>{const t=TALS[runOf(h).tal];return t&&t.disc?1-t.disc:1};
/* ---------- kat arası yol olayları (3. ve 6. kattan sonra, Efendi'den önce) ---------- */
const EV_FLOORS=[2,5,7];
const EV_MAX_PER_STOP=2; // bir yol durağındaki olay aynı kahramanla en fazla 2 kez yaşanır
const REV={
 ocak:{name:'Şaman Ocağı',ic:'fire',text:'Yol kenarında yaşlı bir kam ocağın başında dua ediyor. Ateşe uzattığın kart kutsanır ya da küle döner.',opts:[{t:'Bir kartının değerini +1 artır',k:'val'},{t:'Bir kartı ateşe at (desteden çıkar)',k:'rm',n:1}]},
 pinar:{name:'Kut Pınarı',ic:'drop',text:'Kayaların arasından kut dolu, ışıl ışıl bir pınar akıyor.',opts:[{t:'Bir yeteneğine +1 hak (yolculuk boyunca)',k:'ab'},{t:'Suyu matarana doldur: +20 Yarmak',k:'pts',n:20}]},
 davul:{name:'Kam Davulu',ic:'drum',text:'Uzaktan bir kam davulu duyuluyor; ritmi zihnini arındırıyor.',opts:[{t:'Destenden 2 kart çıkar',k:'rm',n:2},{t:'Sonraki maça Kalkan 3 ile başla',k:'mod',mod:{startShield:3}}]},
 ors:{name:'Demirci Örsü',ic:'anvil',text:'Terk edilmiş bir demirhanede örs hâlâ sıcak; çekiç seni bekliyor.',opts:[{t:'Özelliksiz bir kılıca özellik ekle',k:'sp'},{t:'Bir kartının değerini +1 artır',k:'val'}]},
 kurgan:{name:'Unutulmuş Kurgan',ic:'chest',text:'Eski bir kurganın taşları arasında parıltılar görüyorsun.',opts:[{t:'Hazineyi al: +30 Yarmak',k:'pts',n:30},{t:'Kurgandaki tanrı armağanı: tarafından rastgele bir tanrı kartı',k:'god'}]},
 albasti:{name:'Albastı\'nın Pazarlığı',ic:'eye',text:'Karanlıkta bir Albastı fısıldıyor: "Bana iki kartını ver, sana servet vereyim…"',opts:[{t:'Rastgele 2 kartını ver, 50 Yarmak al',k:'trade',n:2,pts:50}]},
 tuccar:{name:'Gezgin Tüccar',ic:'chest',text:'Develeriyle uzak diyarlardan gelen bir tüccar, Satıg\'da bulunmayan kartlarını yarı fiyatına açıyor.',opts:[{t:'Tüccarın tezgâhına bak',k:'shop3'}]},
 sinav:{name:'Tengri\'nin Sınavı',ic:'sun',text:'Gök kubbeden bir ses yankılanıyor: "Gücünü kanıtla, ödülünü al."',opts:[{t:'Sınavı kabul et: sonraki maçı 8 gün içinde kazanırsan +60 Yarmak',k:'trial'}]},
 lanet:{name:'Kara Kam\'ın Laneti',ic:'eye',text:'Kara giysili bir kam sana güçlü bir tanrı kartı uzatıyor; ama bedeli destene sinecek bir lanet.',opts:[{t:'Kabul et: güçlü bir tanrı kartı al, destene işe yaramaz bir Lanet kartı eklensin',k:'curse'}]},
 bozkurt:{name:'Bozkurt\'un İzi',ic:'tree',text:'Karların üstünde bir bozkurt izi. Onu izlersen yol sana daha çok şey gösterecek.',opts:[{t:'İzi takip et: sonraki 2 maçta her gün 1 fazla kart çek',k:'wolf'}]},
 kurban:{name:'Kurban Taşı',ic:'fire',text:'Kanla kararmış eski bir kurban taşı. Ne sunarsan, karşılığını alırsın.',opts:[{t:'Satın aldığın bir yetenek hakkını sun, bir kartın değeri +2 artsın',k:'sac'},{t:'Kanını sun: sonraki maça 5 eksik sağlıkla başla, bir kartın değeri +1 artsın',k:'valhp'}]},
 kervan:{name:'Kayıp Kervan',ic:'chest',text:'Yolunu kaybetmiş bir kervan yardım istiyor. Peşlerinde bir düşman ordusu var.',opts:[{t:'Kervanı koru: sonraki maça Kalkan 2 ile başla, rakip 3 fazla sağlıkla gelir; kazanırsan +15 Yarmak',k:'caravan'}]},
 umay:{name:'Umay Ana\'nın Ağacı',ic:'tree',text:'Ak kayın ağacının dallarında Umay Ana\'nın bezleri dalgalanıyor.',opts:[{t:'Sonraki maça 36 sağlıkla başla',k:'mod',hp:36},{t:'Destene bir Sağlık 6 ekle',k:'add',card:['heal',6,null]}]},
};
const REV_SVG={fire:'<path d="M12 21c-4 0-6-2.6-6-6 0-3.5 3-5 3.5-9 2 1.5 2.5 3.5 2.5 5 1-1 1.5-2.5 1.5-4 3 2 4.5 5 4.5 8 0 3.4-2 6-6 6z"/>',drop:'<path d="M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
 drum:'<ellipse cx="12" cy="12" rx="8" ry="8"/><path d="M12 4v16M4 12h16M7 7l10 10M17 7 7 17"/>',anvil:'<path d="M3 8h14c0 2.5-2 4-4.5 4H11v3h3v3H7v-3h3v-3H8C5 12 3 10.5 3 8zM17 8l4-1"/>',
 chest:'<rect x="4" y="9" width="16" height="10" rx="1.5"/><path d="M4 9c0-3 3.5-4.5 8-4.5S20 6 20 9M11 12h2v3h-2z"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 tree:'<path d="M12 21V9M12 13l-4-3M12 11l4-3M12 16l-5-2M12 15l5-2"/><path d="M12 3c-4 0-7 3-7 6s3 4 7 4 7-1 7-4-3-6-7-6z" opacity=".5"/>'};
const revSvg=(ic,sz=24)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#ffd56a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${REV_SVG[ic]}</svg>`;
function runFx(R){const L=[];const m=R.nextMod||{};
 if(m.hp)L.push(`Sonraki maç ${m.hp} sağlık`);if(m.startShield)L.push(`Sonraki maç Kalkan ${m.startShield}`);if(m.hpAdd)L.push(`Sonraki maç ${m.hpAdd} sağlık`);
 if(R.trial)L.push(`Sınav: ${R.trial.t} günde kazan, +${R.trial.p}`);if(R.wolf>0)L.push(`Bozkurt: ${R.wolf} maç +1 kart`);if(R.caravan)L.push('Kervan: Kalkan 2, rakip +3 sağlık');
 return L.map(t=>`<div class="rtal" style="opacity:.85;font-size:13px">⏳ ${t}</div>`).join('')}
function evShopOffer(r,side){const have=new Set([...DECK,...DECK_ASYM[side]].map(e=>e[0]+e[1]+e[2]));const L=[];
 for(let v=4;v<=8;v++){for(const sp of ['fast','pierce','repeat'])if(!have.has('sword'+v+sp))L.push(['sword',v,sp]);if(!have.has('shield'+v+'plus'))L.push(['shield',v,'plus'])}
 for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
 return L.slice(0,3).map(([t,v,sp])=>({t,v,sp,price:Math.round(PRICE.special(v)/2)}))}
const VAL_CAP=e=>e[0]==='hammer'?4:10;
const canUpVal=e=>e[1]<VAL_CAP(e);
const DOWN_PRICE=8,downPrice=h=>Math.round(DOWN_PRICE*talDisc(h));
const canDownVal=e=>e[0]==='sword'&&e[2]==='pierce'&&!e[4]&&e[1]>1; // kalkan delen: küçük değer kalkan sırasını korur
const canUnSp=e=>e[2]==='lethal'&&!e[4];
const unSpPrice=(h,e)=>Math.round(3*e[1]*talDisc(h)); // fiyat kartın değeriyle orantılı
const canAddSp=e=>!e[2]&&!e[4]&&e[0]==='sword'; // kalkana (+) eklemek para tuzağıydı, 1.18.0'da kalktı
const spChoices=()=>['fast','pierce','repeat'];
function runTake(r,k){const e=r.deck[k];if(!e)return null;e[3]--;const one=[e[0],e[1],e[2],1,e[4]||null];if(e[3]<=0)r.deck.splice(k,1);return one}
function runPut(r,c){const f=r.deck.find(e=>e[0]===c[0]&&e[1]===c[1]&&e[2]===c[2]&&(e[4]||null)===(c[4]||null));if(f)f[3]++;else r.deck.push([c[0],c[1],c[2],1,c[4]||null])}
function runUpVal(r,k){const c=runTake(r,k);if(!c)return;c[1]=Math.min(VAL_CAP(c),c[1]+1);runPut(r,c);if(c[1]===10&&typeof grant==='function')grant('blessed')}
function runDownVal(r,k){const c=runTake(r,k);if(!c)return;c[1]=Math.max(1,c[1]-1);runPut(r,c)}
function runUnSp(r,k){const c=runTake(r,k);if(!c)return;c[2]=null;runPut(r,c)}
function runAddSp(r,k,sp){const c=runTake(r,k);if(!c)return;c[2]=sp;runPut(r,c)}
function randEv(r){const L=Object.keys(REV).filter(k=>k!==r.lastEv);const k=L[Math.random()*L.length|0];r.lastEv=k;if(!FAST&&typeof statAdd==='function'&&statAdd('evSeen',k)>=Object.keys(REV).length)grant('allev');return k}
const evOptOk=(r,o)=>o.k==='sac'?Object.values(r.ab).some(n=>n>0)&&r.deck.some(canUpVal):o.k==='valhp'?r.deck.some(canUpVal):o.k==='rm'?runDeckSize(r)-o.n>=RUN_MIN_DECK:o.k==='trade'?runDeckSize(r)-o.n>=RUN_MIN_DECK:o.k==='val'?r.deck.some(canUpVal):o.k==='sp'?r.deck.some(canAddSp):true;
// olay seçeneğini uygula (kart/yetenek seçimi gerekenlerde pick verilir); sonuç metni döner
function evApply(h,o,pick,sp){const r=runOf(h),side=CHARS[h].side;
 if(o.k==='pts'){r.pts+=o.n;return `+${o.n} ${CUR} kazandın.`}
 if(o.k==='mod'){r.nextMod=Object.assign({},o.mod||{},o.hp?{hp:o.hp}:{});return o.hp?`Sonraki maça ${o.hp} sağlıkla başlayacaksın.`:`Sonraki maça Kalkan ${o.mod.startShield} ile başlayacaksın.`}
 if(o.k==='add'){runPut(r,[...o.card,1,null]);return `Destene ${TNAME[o.card[0]]} ${o.card[1]} eklendi.`}
 if(o.k==='god'){const L=Object.entries(UNQ).filter(([k,u])=>CHARS[u.god].side===side);const [uk,u]=L[Math.random()*L.length|0];const v=u.vals[Math.random()*2|0];runPut(r,[u.type,v,u.sp||null,1,uk]);return `Destene ${ek(CHARS[u.god].name,'in')} kartı ${u.name} ${v} eklendi.`}
 if(o.k==='trade'){const lost=[];for(let i=0;i<o.n;i++){const L=[];r.deck.forEach((e,k)=>{for(let j=0;j<e[3];j++)L.push(k)});const k=L[Math.random()*L.length|0];const e=r.deck[k];lost.push(`${TNAME[e[0]]} ${e[1]}`);runTake(r,k)}r.pts+=o.pts;return `Albastı ${lost.join(' ve ')} kartlarını aldı; +${o.pts} ${CUR}.`}
 if(o.k==='val'){const e=r.deck[pick];const t=`${TNAME[e[0]]} ${e[1]}`;runUpVal(r,pick);return `${t} → ${Math.min(VAL_CAP(e),e[1]+1)} oldu.`}
 if(o.k==='rm'){const e=r.deck[pick];const t=`${TNAME[e[0]]} ${e[1]}`;runTake(r,pick);return `${t} desteden çıkarıldı.`}
 if(o.k==='sp'){const e=r.deck[pick];const t=`${TNAME[e[0]]} ${e[1]}`;runAddSp(r,pick,sp);return `${t} artık ${SPNAME[sp]} özelliğine sahip.`}
 if(o.k==='ab'){r.ab[pick]=(r.ab[pick]||0)+1;return `${ABALL.find(a=>a.key===pick).name} +1 hak kazandı.`}
 if(o.k==='trial'){r.trial={t:8,p:60};return `Sınav kabul edildi: sonraki maçı 8 gün içinde kazanırsan +60 ${CUR}.`}
 if(o.k==='wolf'){r.wolf=2;return 'Bozkurt seni yönlendiriyor: sonraki 2 maçta her gün 1 fazla kart çekeceksin.'}
 if(o.k==='caravan'){r.caravan=1;return `Kervanı korumaya söz verdin. Sonraki maça Kalkan 2 ile başlayacaksın; rakip 3 fazla sağlıkla gelecek. Kazanırsan +15 ${CUR}.`}
 if(o.k==='curse'){const L=Object.entries(UNQ).filter(([k,u])=>CHARS[u.god].side===side);const [uk,u]=L[Math.random()*L.length|0];const v=u.vals[2+(Math.random()*2|0)];runPut(r,[u.type,v,u.sp||null,1,uk]);runPut(r,['heal',0,null,1,null]);
  return `Destene ${ek(CHARS[u.god].name,'in')} kartı ${u.name} ${v} eklendi… ve bir Lanet kartı (Sağlık 0). Laneti Satıg'dan çıkarabilirsin.`}
 if(o.k==='valhp'){const e=r.deck[pick];const t=`${TNAME[e[0]]} ${e[1]}`;runUpVal(r,pick);r.nextMod=Object.assign(r.nextMod||{},{hpAdd:-5});return `${t} → ${Math.min(VAL_CAP(e),e[1]+1)} oldu. Sonraki maça 5 eksik sağlıkla başlayacaksın.`}
 if(o.k==='sac'){const {ab,k}=pick;r.ab[ab]=Math.max(0,(r.ab[ab]||0)-1);const e=r.deck[k];const t=`${TNAME[e[0]]} ${e[1]}`;runUpVal(r,k);const e2=r.deck.find(x=>x[0]===e[0]&&x[2]===e[2]&&(x[4]||null)===(e[4]||null)&&x[1]===Math.min(VAL_CAP(e),e[1]+1));const k2=r.deck.indexOf(e2);if(k2>=0&&canUpVal(e2))runUpVal(r,k2);
  return `${ABALL.find(a=>a.key===ab).name} hakkını sundun; ${t} → ${Math.min(VAL_CAP(e),e[1]+2)} oldu.`}
 return 'Yoluna devam ettin.'}

function runOf(h){if(!RUN[h])RUN[h]=newRun(h);return RUN[h]}
const runDeckSize=r=>r.deck.reduce((a,e)=>a+e[3],0);
function runAbl(h){const r=runOf(h),keys=[...abKeys(h)];for(const [k,n] of Object.entries(r.ab))if(n>0&&!keys.includes(k))keys.push(k);
 const uses={};keys.forEach(k=>uses[k]=baseUses(h,k)+(r.ab[k]||0));return{keys,uses}}
// Satıg fiyatları (Yarmak)
const TUNE_SHOP={plainK:1,plainB:3,spAdd:6,godB:20,godK:2,ab:60,abBase:80,grow:.5,remove:8};
const PRICE={plain:v=>Math.round(TUNE_SHOP.plainB+v*v*TUNE_SHOP.plainK),special:v=>Math.round(TUNE_SHOP.plainB+TUNE_SHOP.spAdd+v*v*TUNE_SHOP.plainK),hammer:v=>Math.round(TUNE_SHOP.plainB+TUNE_SHOP.spAdd+v*2),
 god:v=>Math.round(TUNE_SHOP.godB+v*v*TUNE_SHOP.godK),ab:k=>ABIL.red.concat(ABIL.blue).some(a=>a.key===k)?TUNE_SHOP.abBase:TUNE_SHOP.ab,get remove(){return TUNE_SHOP.remove}};
const itemKey=(kind,it)=>kind==='ab'?'ab:'+it.key:[it.t,it.v,it.sp,it.u].join(':');
// aynı şeyi tekrar aldıkça fiyatı artar (her alımda temel fiyatın %50si kadar)
const growP=(h,kind,it)=>Math.round(it.price*(1+TUNE_SHOP.grow*((runOf(h).bought||{})[itemKey(kind,it)]||0))*talDisc(h));
// kart güçlendirme: +1 değer ya da özelliksiz kılıca özellik; her güçlendirmede fiyatlar %20 artar
const upMul=h=>(1+.2*((runOf(h).bought||{}).up||0))*talDisc(h);
const upValPrice=(h,e)=>Math.round(((e[4]?2:1)*(2*e[1]+1)+4)*upMul(h));
// özellik ekleme fiyatı: türüne ve kartın değerine göre (hızlı saldırı büyük kılıçta, kalkan delen küçük kılıçta pahalı)
const SP_COST={fast:v=>8+2.6*v,pierce:v=>9+1.7*(11-v),repeat:v=>11+1.1*v,plus:v=>9+v};
const upSpPrice=(h,e,sp)=>{const L=sp?[sp]:spChoices(e);return Math.min(...L.map(k=>Math.round((SP_COST[k]||(v=>14+v))(e[1])*upMul(h))))};
const RUN_MIN_DECK=36;
function shopCards(h){const side=CHARS[h].side,seen={},out=[];const fin=L=>L.map(c=>({...c,price:growP(h,'card',c)}));
 for(const e of [...DECK,...DECK_ASYM[side]]){const k=e[0]+e[1]+e[2];if(seen[k])continue;seen[k]=1;
  const pr=e[0]==='hammer'?PRICE.hammer(e[1]):e[2]?PRICE.special(e[1]):PRICE.plain(e[1]);out.push({t:e[0],v:e[1],sp:e[2],u:null,price:pr})}
 const ord={sword:0,shield:1,heal:2,hammer:3};return fin(out.sort((a,b)=>ord[a.t]-ord[b.t]||a.v-b.v||String(a.sp).localeCompare(String(b.sp))))}
function shopGods(h){const side=CHARS[h].side,out=[];for(const [k,u] of Object.entries(UNQ)) if(CHARS[u.god].side===side) u.vals.forEach(v=>out.push({t:u.type,v,sp:u.sp||null,u:k,price:PRICE.god(v)}));return out.map(c=>({...c,price:growP(h,'card',c)}))}
// Satıg filtreleri
const AB_CAT={saldiri:['gunisigi','kusursuz','dalis','kahir','solen','karaalev','kul','yarasa','kemik','zehir','doven','ugur'],
 savunma:['veil','moon','isik','savur','dag','duvar','ors','deri','kzirh','ters','harvest','kut','dolunay','safak']};
const AB_CATN=[['all','Hepsi'],['saldiri','Saldırı'],['savunma','Savunma'],['diger','Diğer']];
const abCatOf=k=>{for(const [c,L] of Object.entries(AB_CAT))if(L.includes(k))return c;return 'diger'};
const SH_TYPES=[['all','Hepsi'],['sword','Kılıç'],['shield','Kalkan'],['heal','Şifa'],['hammer','Çekiç']];
const SH_SWSP=[['all','Hepsi'],['fast','Hızlı saldırı'],['repeat','Tekrar saldırı']];
function shFilt(t,sp){const f=MS.shF||'all',g=MS.shSp||'all';if(f!=='all'&&t!==f)return false;if(f==='sword'&&g!=='all'&&sp!==g)return false;return true}
function shFbar(items){// items: [type,sp]
 const cnt=k=>k==='all'?items.length:items.filter(x=>x[0]===k).length,f=MS.shF||'all',g=MS.shSp||'all';
 let h=`<div class="sfil">${SH_TYPES.map(([k,l])=>`<button class="${f===k?'on':''}" data-act="m-shf-${k}">${l} <em>${cnt(k)}</em></button>`).join('')}</div>`;
 if(f==='sword'){const sw=items.filter(x=>x[0]==='sword'),c2=k=>k==='all'?sw.length:sw.filter(x=>x[1]===k).length;
  h+=`<div class="sfil sub"><span class="sfl">Kılıç özelliği:</span>${SH_SWSP.map(([k,l])=>`<button class="${g===k?'on':''}" data-act="m-shsp-${k}">${l} <em>${c2(k)}</em></button>`).join('')}</div>`}
 return h}
function shopAbs(h){return abPool(CHARS[h].side).map(a=>({key:a.key,price:growP(h,'ab',{key:a.key,price:PRICE.ab(a.key)})}))}
function runAddCard(r,c){const f=r.deck.find(e=>e[0]===c.t&&e[1]===c.v&&e[2]===c.sp&&(e[4]||null)===(c.u||null));if(f)f[3]++;else r.deck.push([c.t,c.v,c.sp,1,c.u||null])}
function shopBuy(h,kind,item){const r=runOf(h);
 if(kind==='upval'||kind==='upsp'){const e=r.deck[item.k];if(!e)return false;const pr=kind==='upval'?upValPrice(h,e):upSpPrice(h,e,item.sp);if(r.pts<pr)return false;
  if(kind==='upval'){if(!canUpVal(e))return false;r.pts-=pr;runUpVal(r,item.k)}else{if(!canAddSp(e)||!spChoices(e).includes(item.sp))return false;r.pts-=pr;runAddSp(r,item.k,item.sp)}
  r.bought=r.bought||{};r.bought.up=(r.bought.up||0)+1;r.spent=1;return true}
 if(kind==='downval'||kind==='unsp'){const e=r.deck[item.k];if(!e||!(kind==='downval'?canDownVal:canUnSp)(e))return false;const pr=kind==='downval'?downPrice(h):unSpPrice(h,e);if(r.pts<pr)return false;r.pts-=pr;(kind==='downval'?runDownVal:runUnSp)(r,item.k);r.spent=1;return true}
 if(kind==='remove'){const rp=Math.round(PRICE.remove*talDisc(h));if(r.pts<rp||runDeckSize(r)<=RUN_MIN_DECK)return false;r.pts-=rp-PRICE.remove;r.spent=1;const e=r.deck[item];if(!e)return false;r.pts-=PRICE.remove;e[3]--;if(e[3]<=0)r.deck.splice(item,1);return true}
 if(r.pts<item.price)return false;r.pts-=item.price;r.spent=1;r.bought=r.bought||{};const ik=itemKey(kind,item);r.bought[ik]=(r.bought[ik]||0)+1;
 if(kind==='ab') r.ab[item.key]=(r.ab[item.key]||0)+1; else runAddCard(r,item);
 return true}
// Ölünen kat kolaylaşır: o katta her ölüm, rakibin kararlarının %20'sini daha düşük seviyeye indirir; kat geçilince sıfırlanır (R.kol).
// Efsanevi doğrudan Normal'e iner: senaryoda Efsanevi ile Zor eşit güçte ölçüldü, Zor'a inmek hiç kolaylaştırmıyordu.
const SCN_KOL=.2,SCN_ALT={myth:'hard',legend:'hard',hard:'normal'};
// Kahraman yolu bir kez bitirdiyse (R.win) bütün rakipler bir üst zorlukta oynar; Efsanevi olan öyle kalır
const katZor=(h,f)=>{const d=FLOOR_DIFF[pathOf(h)][f];return runOf(h).win?{normal:'hard',hard:'legend',legend:'myth'}[d]||d:d};
function scnCfg(hero,floor){
 const path=pathOf(hero),P=PATHS[path],F=FLOORS[path][floor],heroSide=CHARS[hero].side,oppSide=heroSide==='red'?'blue':'red',foe=P.foes[floor],ra=runAbl(hero);
 const mods={red:{},blue:{}};Object.assign(mods[oppSide],F.opp||{});
 if(F.both){for(const sd of ['red','blue'])for(const [k,v] of Object.entries(F.both))mods[sd][k]=k==='healMult'?v:(mods[sd][k]||0)+v}
 const hp={};if(mods[oppSide].hp){hp[oppSide]=mods[oppSide].hp;delete mods[oppSide].hp}
 const R0=runOf(hero),T=TALS[R0.tal];
 const addMod=m=>{for(const [k,v] of Object.entries(m||{})){if(k==='hp'){hp[heroSide]=Math.max(hp[heroSide]||START_HP,v);continue}mods[heroSide][k]=k==='healMult'?(mods[heroSide][k]||1)*v:(mods[heroSide][k]||0)+v}};
 if(T){addMod(T.mod);if(T.hp)addMod({hp:T.hp});if(T.oppHp)hp[oppSide]=(hp[oppSide]||START_HP)+T.oppHp}
 if(SCN_OPP_HP[path][floor])hp[oppSide]=(hp[oppSide]||START_HP)+SCN_OPP_HP[path][floor];
 if(SCN_HERO_HP[hero])hp[oppSide]=(hp[oppSide]||START_HP)+SCN_HERO_HP[hero];
 if(hp[oppSide])hp[oppSide]=Math.max(16,hp[oppSide]); // rakip çok düşük sağlıkla başlamasın
 const nm=Object.assign({},R0.nextMod||{});const hpAdd=nm.hpAdd||0;delete nm.hpAdd;addMod(nm);
 if(hpAdd)hp[heroSide]=(hp[heroSide]||START_HP)+hpAdd;
 if(R0.wolf>0)addMod({drawBonus:1});
 if(R0.caravan){addMod({startShield:2});hp[oppSide]=(hp[oppSide]||START_HP)+3}
 const fd=katZor(hero,floor),kq=Math.min(1,SCN_KOL*((R0.kol||{})[floor]||0));
 return{kind:'scn',mode:'asym',events:false,chars:{[heroSide]:hero,[oppSide]:foe},human:heroSide,...(kq?{mix:{[oppSide]:{lo:fd,hi:SCN_ALT[fd],q:kq,her:1}}}:{}),
  abFor:{[heroSide]:true,[oppSide]:true},diff:{[oppSide]:fd,[heroSide]:'normal'},mods,hp,
  decks:{[heroSide]:runOf(hero).deck.map(e=>[...e]),[oppSide]:scaledDeck(CHARS[foe].master?aiMasterDeck(oppSide,BOSS_DECK):godDeck(oppSide,foe),FLOOR_RED[path][floor])},
  abl:{[heroSide]:ra.keys,...(CHARS[foe].master?{[oppSide]:aiMasterAb(oppSide,BOSS_DECK)}:{})},abUses:{[heroSide]:ra.uses},scn:{path,floor,hero}};
}
async function simulate(n,cfg){
 FAST=true;const r={red:0,blue:0,draw:0,turns:0};
 try{for(let i=0;i<n;i++){
  CID=0;newG(Object.assign({kind:'sim',chars:{red:'erlik',blue:'ulgen'},human:null},cfg));
  for(let k=0;k<3;k++) for(const p of G.players) await drawOne(p);
  await loop();
  r[G.result]++;r.turns+=G.turn;
 }}finally{FAST=false}
 r.turns=+(r.turns/n).toFixed(1);return r;
}
const LINES={"erlik": {"b": "Yeryüzü bir gün benim olacak. Bugün başlıyoruz.", "k": "Karanlık her zaman kazanır. Işığınız yalnızca bir aldanıştı.", "y": "Bu son değil… Yeraltı sabırlıdır."}, "erlik_m": {"b": "Dokuz katın bütün gücü benimle. Diz çök.", "k": "Karanlığın ordusu tek bir yürek gibi atar.", "y": "Zincirler beni bir kez tuttu… ikinci kez tutamaz."}, "temir": {"b": "Örsüm hâlâ sıcak. Kalkanım kırılmaz!", "k": "Demir döver, demir kazanır.", "y": "Kıvılcım söndü… ama ocak hâlâ yanıyor."}, "yabas": {"b": "Sessizce gelirim… fark ettiğinde çok geç olur.", "k": "Zehir yavaş işler ama hiç şaşmaz.", "y": "Bu sefer kaçtın… gölgeler seni hatırlayacak."}, "badis": {"b": "Gözlerimin içine bak… şansın şimdiden döndü.", "k": "Uğursuzluk peşini bırakmaz. Söylemiştim.", "y": "Kem göz kör olmaz… yalnızca bekler."}, "komur": {"b": "Közüm hiç sönmez. Yanmaya hazır ol!", "k": "Geriye yalnızca kül kaldı.", "y": "Dumanım dağılsa da korum hâlâ sıcak."}, "kistey": {"b": "Gece çöktü… çocuklarım aç.", "k": "Gücün artık benim damarlarımda akıyor.", "y": "Şafak söktü… ama gece yine gelecek."}, "singay": {"b": "Kemiklerin kırılma sesini duymak istiyorum.", "k": "Ne kalkan kaldı ne kemik.", "y": "Pençem kırıldı… ama dişlerim hâlâ keskin."}, "matir": {"b": "Dağları devirdim, sen de devrileceksin.", "k": "Ha! Yıkım tamamlandı.", "y": "Bu öfke… dinmeyecek."}, "karas": {"b": "Saflar sıklaşsın! Kara ordu ilerliyor.", "k": "Ordum yan yana durdukça yenilmez.", "y": "Geri çekilin… bu savaşın sonu değil."}, "ulgen": {"b": "Işık yolumu aydınlatıyor; karanlık bana yaklaşamaz.", "k": "Gök kubbe bir kez daha korundu.", "y": "Işık söner gibi olur… ama hiç ölmez."}, "ulgen_m": {"b": "Göğün bütün kutu bende toplandı. Karşımda duramazsın.", "k": "On altı kat gök şahidimdir: ışık galip geldi.", "y": "Bir yıldız düştü… ama gökyüzü sonsuz."}, "pura": {"b": "Yıldızlar yolumu aydınlatıyor!", "k": "Bir yıldız daha kaydı… ve sen de onunla düştün.", "y": "Işığım soldu… ama yarın gece yine parlayacak."}, "karsit": {"b": "Rüzgâr benden yana eser.", "k": "Esinti döndü, sen de savruldun.", "y": "Rüzgâr dindi… ama fırtına geri dönecek."}, "karakus": {"b": "Yukarıdan her şeyi görüyorum.", "k": "Pençem avını hiç kaçırmaz.", "y": "Kanatlarım yoruldu… ama gökyüzü hâlâ benim."}, "katay": {"b": "Dağlar acele etmez. Ben de etmem.", "k": "Kaya yerinden kıpırdamadı.", "y": "Dağ bile aşınır… ama yıkılmaz."}, "ayata": {"b": "Gece benimdir; yaraları ay ışığı sarar.", "k": "Ay doğdu, karanlık çekildi.", "y": "Ay da batar… yarın yine doğar."}, "gunana": {"b": "Güneşim doğdu; gölgede saklanacak yer yok.", "k": "Gün ışığı karanlığı yine yaktı.", "y": "Güneş batıyor… ama sabah yine benim."}, "mergen": {"b": "Nefes al… nişan al… bırak.", "k": "Okum hedefini hiç şaşırmaz.", "y": "Bu sefer ıskaladım… bir dahakine değil."}, "kizagan": {"b": "Savaş borusunu çalın! Kan ve şan için!", "k": "Zafer naram göklerde yankılansın!", "y": "Savaşçı düşer… ama savaş bitmez."}};
// konuşma balonu: k = 'b' başlangıç, 'k' kazanma, 'y' kaybetme. Ses dosyası varsa (VOICE[charId+'_'+...]) ileride çalınır.

/* ---------------- seslendirme ---------------- */
const VOICE=/*VOICE*/{};
// [tür, yankı oranı, yankı süresi sn, koro katmanları (hız)]
const VFX={erlik:[.3,1.8],erlik_m:[.42,2.6,[.985,.97]],temir:[.14,.9],yabas:[.2,1.2],badis:[.2,1.2],komur:[.12,.8],kistey:[.3,2],singay:[.15,1],matir:[.26,1.8],karas:[.2,1.4],
 ulgen:[.25,2.2],ulgen_m:[.36,2.8,[1.01,.99]],pura:[.14,1],karsit:[.14,1],karakus:[.14,1.2],katay:[.22,1.8],ayata:[.2,1.8],gunana:[.16,1.2],mergen:[.12,.9],kizagan:[.24,1.8],korkut:[.12,1]};
const VBUF={},IRC={};let VSRC=[],VOUT=null;
function irBuf(d){if(IRC[d])return IRC[d];const n=AC.sampleRate*d|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const x=b.getChannelData(c);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}return IRC[d]=b}
// Kut Bitig okumaları ve tanrı replikleri web sürümüne gömülmez; masaüstünde oyun/ses klasöründen okunur
const EXTV=new Set(/*EXTV*/[]),VFALL={};
const isExtV=k=>DESKTOP&&EXTV.has(k)&&!Object.prototype.hasOwnProperty.call(VOICE,k);
const hasVoice=k=>Object.prototype.hasOwnProperty.call(VOICE,k)||isExtV(k);
// file:// altında (klasör sürümü, Android) fetch çalışmaz; XHR ile okunur
function getAB(u){if(location.protocol!=='file:')return fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
 return new Promise((res,rej)=>{const x=new XMLHttpRequest();x.open('GET',u);x.responseType='arraybuffer';x.onload=()=>x.response&&x.response.byteLength?res(x.response):rej(0);x.onerror=()=>rej(0);x.send()})}
async function vBuf(k){
 if(!AC||!hasVoice(k))return null;if(k in VBUF)return VBUF[k];
 if(isExtV(k)){try{VBUF[k]=await AC.decodeAudioData(await getAB('ses/'+k+'.mp3'))}catch(e){VBUF[k]=null;VFALL[k]=1}return VBUF[k]}
 try{const s=atob(VOICE[k].split(',')[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);VBUF[k]=await AC.decodeAudioData(a.buffer)}catch(e){VBUF[k]=null}
 return VBUF[k];
}
function voiceStop(){VBUSY=0;clearTimeout(DUCKT);DUCKT=setTimeout(()=>duckSet(1),300);VSRC.forEach(x=>{try{x.stop()}catch(e){}});VSRC=[];if(VOUT){const o=VOUT;VOUT=null;setTimeout(()=>{try{o.disconnect()}catch(e){}},3000)}}
let VTOK=0;
let VBUSY=0,VBUSYK=''; // o an konuşan sesin bitiş zamanı
async function voicePlay(k,fx){const d=await voicePlay0(k,fx);if(d){VBUSY=Date.now()+d*1000;VBUSYK=k}return d}
async function voicePlay0(k,fx){if(FAST)return 0; // sesin süresini (sn) döndürür; ses yoksa 0
 audioInit();if(!AC||!(OPT.voice>0)||!hasVoice(k))return 0;
 const tok=++VTOK;const b=await vBuf(k);
 if(!b&&VFALL[k]&&tok===VTOK){ // dosya okunamadıysa (tarayıcı izni yoksa) efektsiz düz çal
  voiceStop();const a=new Audio('ses/'+k+'.mp3');a.volume=Math.min(1,OPT.voice);VSRC.push({stop(){a.pause()}});
  const d=await new Promise(r=>{a.onloadedmetadata=()=>r(a.duration||0);a.onerror=()=>r(0);setTimeout(()=>r(0),3000)});if(!d||tok!==VTOK)return 0;a.play().catch(()=>{});duckFor(d);return d}
 if(!b||tok!==VTOK)return 0;
 voiceStop();
 let [wet,dur,ch]=VFX[fx]||[.12,.9];if(!OPT.vfx){wet=0;ch=null}
 const out=AC.createGain(),lim=AC.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.15;out.gain.value=OPT.voice;out.connect(lim);lim.connect(ALLG||AC.destination);VOUT=out;
 const dry=AC.createGain();dry.gain.value=1-wet*.4;dry.connect(out);
 const cv=AC.createConvolver();cv.buffer=irBuf(dur);const wg=AC.createGain();wg.gain.value=wet;cv.connect(wg);wg.connect(out);
 const t0=AC.currentTime+.02;
 const mk=(rate,g,dl)=>{const x=AC.createBufferSource();x.buffer=b;x.playbackRate.value=rate;const gg=AC.createGain();gg.gain.value=g;x.connect(gg);gg.connect(dry);gg.connect(cv);x.start(t0+dl);VSRC.push(x)};
 mk(1,1,0);if(ch)ch.forEach((r,i)=>mk(r,.26,.018+i*.014));duckFor(b.duration);
 return b.duration;
}
const VSUF={b:'baslangic',k:'kazanma',y:'kaybetme'};
// öğretici metninden ses dosyası anahtarı
const TUTV=[['Gel otur yanıma','tut_giris'],['Her gün başında destenden','tut_t1_cek'],['Şimdi elini düzene sok','tut_t1_iskarta'],['Aferin! Iskartaya','tut_t1_rezerve'],['İyi ettin. Şimdi ortada','tut_t1_onayla'],['Çıkardığın kadar yeniden','tut_t1_yenicek'],
 ["Önce <b>Kalkan 5</b>'e tıkla",'tut_t1_kalkan5'],['Şimdi saldırı vakti','tut_t1_kilic8'],['Bir kılıç daha kuşan','tut_t1_kilic6'],['Hazırsın, oğul','tut_t1_oyna'],['Kartlar <b>aynı anda</b>','tut_t1_acilis'],['Önce kalkanlar','tut_t1_kalkanlar'],
 ["Şimdi Ülgen'in 3 kılıcı",'tut_t1_savunma'],["Ülgen'in kalkanı yok",'tut_t1_saldiri'],['dizilir, oğul','tut_t1_kilic7sec'],['Kalkanla karşılarsan 7','tut_t1_kilic7'],["Şimdi <b>Kılıç 4</b>'ü seç",'tut_t1_kilic4sec'],['Gelen 4 ondan küçük','tut_t1_kilic4'],
 ['Hızlı saldırı</b> demek','tut_t1_hizli'],['Bir gün böyle geçti','tut_t1_son'],['Yeni gün doğdu','tut_t2_rezerve'],['Kalan kartları <b>desteden</b>','tut_t2_cek'],['Bugün elin iyi','tut_t2_degisiklikyok'],['sıranı daraltıyor','tut_t2_cekic'],
 ["Sakladığın <b>Sağlık 4</b>'ü de oyna",'tut_t2_saglik'],['Son olarak <b>Kılıç 9</b>','tut_t2_kilic9'],['Şimdi <b>3 kartı kapalı oyna</b>.','tut_t2_oyna'],['Ülgen bu kez','tut_t2_acilis'],['Ülgen <b>Kalkan 6</b> kurdu','tut_t2_kalkan6'],
 ['Sağlık kartın sağlığını 4','tut_t2_saglikfaz'],['Çekiç 2, kalkanındaki 4 ile 7','tut_t2_cekicfaz'],['İki kılıç geliyor','tut_t2_savunma'],['Ülgen kılıcını kalkanıyla','tut_t2_saldiri'],['Önce <b>Kalkan delen Kılıç 5</b>','tut_t2_kilic5'],['Şimdi <b>Kılıç 8</b>.','tut_t2_kilic8']];
TUTV.push(["Önce <b>Kalkan 5</b>'e iki kez",'tut_t1_kalkan5']);
// APK'da metni değişen öğretici sözleri: telefonda <ad>_tel sesi çalınır (yoksa sessiz geçer)
const TTEL=new Set(['tut_t1_cek','tut_t1_iskarta','tut_t1_rezerve','tut_t1_yenicek','tut_t1_kalkan5','tut_t1_kilic7sec','tut_t2_rezerve','tut_t2_kilic9']);
const tutVKey=t=>{const m=TUTV.find(([x])=>t.includes(x));if(!m)return null;return MOBIL&&TTEL.has(m[1])?m[1]+'_tel':m[1]};
const QLINES={"erlik": {"v": "Hissettin mi? Bu daha başlangıç.", "kl": "Kalkanın mı? Kâğıttan bir perdeydi.", "d": "Henüz bitmedi… karanlık dibe düşünce güçlenir.", "n": "Yeraltının gücü, uyan!"}, "erlik_m": {"v": "Dokuz katın ağırlığı üstüne çöktü!", "kl": "Kalkanlar bile bana diz çöker.", "d": "Zincirlerden kurtuldum… senden de kurtulurum.", "n": "Dokuz kat, sesime kulak verin!"}, "temir": {"v": "Çekiç gibi indi, değil mi!", "kl": "Kırıldı! Demir demiri döver!", "d": "Örs çatladı… ama çekiç hâlâ elimde!", "n": "Ocağın ateşi, kollarıma gel!"}, "yabas": {"v": "Zehir damarlarında… hissediyor musun?", "kl": "Kalkanın çatladı… sessizce.", "d": "Yaralı yılan… en tehlikelisidir.", "n": "Gölgeler, sarın onu!"}, "badis": {"v": "Uğursuzluk can yakar, değil mi?", "kl": "Kalkanın bile şanssızmış.", "d": "Şans döner… elbet bana da döner.", "n": "Kem gözüm üstünde!"}, "komur": {"v": "Yan! Yan da kül ol!", "kl": "Kalkanın kül oldu!", "d": "Közüm sönüyor… ama son kıvılcım en yakıcısıdır!", "n": "Ateş, uyan!"}, "kistey": {"v": "Kanının tadı… ne güzel.", "kl": "Kalkanın bir perde gibi yırtıldı.", "d": "Gece daha bitmedi… ve ben hâlâ açım.", "n": "Çocuklarım, uçun!"}, "singay": {"v": "Kemikler kırıldı!", "kl": "Kalkanını çiğneyip tükürdüm!", "d": "Yaralı canavar… daha çok ısırır!", "n": "Pençe ve diş!"}, "matir": {"v": "Ha! Dağ gibi indi!", "kl": "Yıktım! Hep yıkarım!", "d": "Beni devirmek mi? Dağları devirmek kadar zor!", "n": "Yıkım geliyor!"}, "karas": {"v": "Hücum! Safları delin!", "kl": "Hat yarıldı. İlerle!", "d": "Kayıp verdik… ama ordu geri çekilmez!", "n": "Kara ordu, saldır!"}, "ulgen": {"v": "Işık, karanlığın en derin yerine işler.", "kl": "Karanlıktan örülen kalkan ışığa dayanamaz.", "d": "Işığım zayıfladı… ama sönmedi.", "n": "Gök kubbe, bana güç ver!"}, "ulgen_m": {"v": "Göğün gazabı!", "kl": "Kalkanın gök gürültüsüne dayanamadı.", "d": "On altı kat gök hâlâ arkamda.", "n": "Göğün kutu, bende toplan!"}, "pura": {"v": "Yıldız gibi düştü!", "kl": "Kalkanın yıldız tozuna döndü!", "d": "Işığım titriyor… ama sönmeyecek!", "n": "Yıldızlar, parlayın!"}, "karsit": {"v": "Rüzgâr sert eser.", "kl": "Kalkanını rüzgâr alıp götürdü.", "d": "Rüzgâr döner… hep döner!", "n": "Fırtına, kop!"}, "karakus": {"v": "Pençe! Tam isabet.", "kl": "Kalkan parçalandı.", "d": "Kanadım yaralı… ama hâlâ uçarım.", "n": "Gökten iniyorum!"}, "katay": {"v": "Kaya düştü.", "kl": "Dağ yürüdü, kalkan ezildi.", "d": "Dağ sarsıldı… ama yerinde.", "n": "Dağlar, kalkın."}, "ayata": {"v": "Ay ışığı da keser, evlat.", "kl": "Kalkanın ay ışığında eridi.", "d": "Ay hilal oldu… ama yeniden dolacak.", "n": "Ay ışığı, sar beni."}, "gunana": {"v": "Güneş yakar!", "kl": "Kalkanın güneşte eridi.", "d": "Güneş batmadan bitmez bu savaş!", "n": "Güneş, doğ!"}, "mergen": {"v": "Tam on ikiden.", "kl": "Bir ok yetti.", "d": "Nefes… nişan… daha bitmedi.", "n": "Yay gerildi!"}, "kizagan": {"v": "Balta indi!", "kl": "Kalkan paramparça! İleri!", "d": "Kan akıyor… savaş yeni başlıyor!", "n": "Naram göğü yarsın!"}};
// maç içi kısa konuşmalar: v büyük vuruş, kl kalkan kırma, d düşük sağlık, n yetenek narası
const QL2={"erlik": {"y1": "Ruhunu bana ver... her yaran beni besler.", "y2": "Pazarlık mı istiyorsun? Kanımla öderim... sen canınla ödersin.", "s": "Karanlık yaramı sarıyor... daha bitmedi."}, "ulgen": {"y1": "Göğün perdesi iniyor... en keskin kılıcın bile bana ulaşamaz.", "y2": "Ay ışığı kalkanımı arındırsın... yaralarım kapansın.", "s": "Göğün nefesi yaralarımı sarıyor."}, "pura": {"k": "Zincirler... kırıldı! Ülgen Han, atım da kılıcım da artık senin yolunda.", "y1": "Yıldızlar yolumu gösteriyor... hangi kartı alacağımı biliyorum.", "y2": "Işık perdesi! En zayıf kılıcın burada söner.", "oz": "Kayan yıldız gibi... düş üstüne!", "s": "Gök rüzgârı yaralarımı serinletti... devam!"}, "karsit": {"k": "Karanlık zindan bitti... Ülgen Han, babam, sarı atım yeniden senin için koşacak.", "y1": "Rüzgâr tersine eser... silahlarının sırrı dağıldı.", "y2": "Geri al kılıcını... rüzgâr onu sana iade ediyor.", "oz": "Rüzgâr kalkanım ayakta... hızın da seni kurtarmaz.", "s": "Dualar yükseliyor... gücüm yerine geliyor."}, "karakus": {"k": "Kanatlarım yeniden göğü tutuyor! Ülgen Han, gözüm de pençem de senin için.", "y1": "Kartal gözü hiçbir şeyi kaçırmaz... işe yaramayanı atarım.", "y2": "Yükseklerden... DALIŞ!", "oz": "Pençem senin elini parçalasın!", "s": "Gökte süzülür gibi... yaralarım hafifliyor."}, "katay": {"k": "Kırk boynuzlu boğam toprağı yardı... zincirler parça parça! Ülgen Han, örsüm ve çekicim seninle.", "y1": "Dağ gibi dururum... kalkanım bugün kırılmaz.", "y2": "Kut pınarından içiyorum... güç damarlarıma doluyor.", "oz": "Kaya kalkan aşınır ama... kırılmaz!", "s": "Demir gibi kapandı yaram."}, "ayata": {"k": "Gümüş ışığım geri döndü... Ülgen Han, gecelerin bekçisi yeniden senin yanında.", "y1": "Dolunay doğuyor... ışığı beni gece boyu iyileştirecek.", "y2": "Ay tutuldu... bugün şifan sana gelmeyecek.", "oz": "Ay suyu... hem yaramı sarar hem kalkanımı arındırır.", "s": "Ay ışığı yaralarımı örtüyor."}, "gunana": {"k": "Güneşim yeniden doğdu! Ülgen Han, ışığım bundan sonra da senin göğünü aydınlatacak.", "y1": "Gün ışığı kılıçlarıma işlesin... yansın her şey!", "y2": "Şafak söküyor... yeni bir gün, yeni bir güç.", "oz": "Güneş mızrağım kalkanını eritecek!", "s": "Işığım beni sarıyor... korkma."}, "mergen": {"k": "Her zincirin bir zayıf halkası vardır... Ülgen Han, aklım da okum da senin hizmetinde.", "y1": "Nefes al... nişan al... kusursuz atış.", "y2": "Sadağımda daha ok var... hiçbir ok boşa gitmez.", "oz": "Delici ok... kalkanın yarısı da yetmez.", "s": "Sabırlı olan iyileşir."}, "kizagan": {"k": "Zincir mi?! Kızagan'ı zincir tutmaz! Ülgen Han, kılıcım yeniden senin ordunun önünde.", "y1": "Savaş narası! bir kılıç daha!", "y2": "Kalkanlar birleşsin... duvar olun!", "oz": "Savaş baltası iner... bir daha iner!", "s": "Yara mı? Savaşçıyı durdurmaz!"}, "temir": {"k": "Demir zincir demiri tutamaz! Erlik Han, kara demirim yeniden senin ordunun önünde.", "y1": "Döverim, döverim... kılıcım artık daha keskin.", "y2": "Örsün üstünde kalkan doğar... kır bakalım!", "oz": "Demir kalkan kırılsa da... yerinde demir kalır.", "s": "Demir soğur, yara kapanır."}, "yabas": {"k": "Zincir mi? Ben gölgeden sızarım... Erlik Han, karanlık yolların yine senin için açık.", "y1": "Zehrim kanına karıştı... üç gün sürecek.", "y2": "Derimi değiştiriyorum... kılıçların eski derimde kaldı.", "oz": "Zehirli diş... acısı yarın da sürer.", "s": "Yaram kapanıyor... sen fark etmeden."}, "badis": {"k": "Zincirler bir beyi tutamaz. Erlik Han, ruhlar yeniden benim sesimle senin buyruğuna girecek.", "y1": "Kem gözüm üstünde... elinden bir şey eksildi.", "y2": "Uğursuzluk çöktü... kalkanın zayıf doğacak.", "oz": "Kem bakış... yarın bir eksik çekeceksin.", "s": "Ruhlar bana güç veriyor."}, "komur": {"k": "Zincirlerim küle döndü... Erlik Han, ateşim yeniden senin için yanıyor.", "y1": "Kara alev... kalkanını yarıya eritir.", "y2": "Kül fırtınası! yanarsam da yanarım!", "oz": "Kor kılıç... kalkan da onu söndüremez.", "s": "Küllerin içinden yeniden doğarım."}, "kistey": {"k": "Sekiz gözüm yeniden açıldı... Erlik Han, karanlıkta yine senin için gözetleyeceğim.", "y1": "Kanını emerim... şifan sana yarım gelir.", "y2": "Uçun yarasalarım... uçun!", "oz": "Gece pençesi... kanın bana şifa.", "s": "Karanlık beni besliyor."}, "singay": {"k": "Kemik de kırılır, zincir de! Erlik Han, ordun yeniden disiplinle yürüyecek.", "y1": "Kemik kırma! kalkanın paramparça!", "y2": "Kemik zırhım üstümde... vur bakalım.", "oz": "Parçalayıcı... kalkanın burada biter!", "s": "Disiplinli beden çabuk toparlanır."}, "matir": {"k": "Taş bileklerim zinciri ezdi! Erlik Han, Pay Matır yeniden senin savaşçın.", "y1": "Kahır! en büyük darbem bir buçuk katı!", "y2": "Kanlı şölen başlıyor! doyunca daha sert vururum!", "oz": "Ağır balta en son iner... ama en sert o iner.", "s": "Taş beden yarayı umursamaz!"}, "karas": {"k": "Yılanlarım zinciri çürüttü... Erlik Han, zehrim de gölgem de senin.", "y1": "Karanlık ordu, ileri! daha çok kart, daha çok kılıç.", "y2": "Haraç vaktidir... en küçük kartın benim.", "oz": "Kara asker yalnız yürümez... yanındaki her kılıçla güçlenir.", "s": "Zehir beni öldürmez... iyileştirir."}};
for(const [c,o] of Object.entries(QL2))QLINES[c]=Object.assign(QLINES[c]||{},o);
const QSUF={v:'vurus',kl:'kalkan',d:'dusuk',n:'nara',y1:'yetenek1',y2:'yetenek2',oz:'ozel',s:'sifa'},QPRI={v:1,kl:2,n:2,d:3,y1:2,y2:2,oz:2,s:1},QMAX={v:2,kl:2,n:2,d:1,y1:2,y2:2,oz:2,s:2};
function abIdx(c,key){if(c==='erlik')return {harvest:1,pact:2}[key]||0;if(c==='ulgen')return {veil:1,moon:2}[key]||0;return GODAB[c]?GODAB[c].indexOf(key)+1:0}
function abQuip(p,key){const i=abIdx(p.charId,key),L=QLINES[p.charId];if(i&&L&&L['y'+i]&&Math.random()>=.3)return quip(p,'y'+i);return quip(p,'n')}
let QCUR=null;
function quipClear(){if(QCUR){const q=QCUR;QCUR=null;clearTimeout(q.t);q.b.classList.remove('on');setTimeout(()=>q.b.remove(),300)}}
async function quip(p,k){if(FAST)return;
 if(FAST||!G||!p||ABORT||G.cfg.kind==='tut'||G.cfg.kind==='sim'||!OPT.talk)return;
 const L=QLINES[p.charId];if(!L||!L[k])return;
 const qk=p.charId+'_'+QSUF[k];if(G.qLast===qk)return; // aynı söz üst üste iki kez çalmaz
 if(QCUR&&QCUR.pri>=QPRI[k])return;
 G.qLast=qk;quipClear();
 const pic=document.querySelector(`#stage .portrait[data-pidx="${p.idx}"] .pic`),st=$('#stage');if(!pic||!st)return;
 const S=stageScale(),sr=st.getBoundingClientRect(),r=pic.getBoundingClientRect();
 const b=document.createElement('div');b.className='talk '+p.side;b.textContent=L[k];
 b.style.left=(r.right-sr.left)/S+14+'px';b.style.top=(r.top-sr.top+r.height/2)/stageScaleY()+'px';
 st.appendChild(b);requestAnimationFrame(()=>b.classList.add('on'));
 const q={b,pri:QPRI[k],t:0};QCUR=q;
 const vd=await voicePlay(p.charId+'_'+QSUF[k],p.charId);
 if(QCUR!==q)return;
 q.t=setTimeout(()=>{if(QCUR===q)quipClear()},vd?vd*1000+400:1500+L[k].length*40);
}
// ---- Çevrimiçi ifadeler: 5 sabit ifade; her tanrı kendi tarzında söyler (ses: <karakter>_ifade_<anahtar>) ----
const EMOS=[['bolsans','Bol şans'],['iyihamle','İyi hamle'],['hayaksi','Hay aksi!'],['iyioyun','İyi oyundu'],['sagol','Sağ ol!']];
const EMOTXT={"erlik": {"bolsans": "Şans mı? Sana gerekecek.", "iyihamle": "Hmm… fena değil, ölümlü.", "hayaksi": "Lanet olsun!", "iyioyun": "İyi dövüştün… ama karanlık hep kazanır.", "sagol": "Sağ ol… şimdilik."}, "ulgen": {"bolsans": "Gök yolunu aydınlatsın.", "iyihamle": "Akıllıca bir hamle.", "hayaksi": "Hay aksi… bu beklenmedikti.", "iyioyun": "Onurlu bir savaştı.", "sagol": "Sağ ol, yiğit."}, "pura": {"bolsans": "Bol şans! Atın tökezlemesin!", "iyihamle": "Vay, iyi hamle!", "hayaksi": "Hay aksi! Dizginleri kaçırdım.", "iyioyun": "İyi yarıştık, iyi oyundu!", "sagol": "Sağ ol, kardeş!"}, "karsit": {"bolsans": "Rüzgâr senden yana essin.", "iyihamle": "Rüzgârı iyi okudun.", "hayaksi": "Hay aksi… rüzgâr döndü.", "iyioyun": "Güzel bir savaştı, iyi oyundu.", "sagol": "Sağ ol, dost."}, "karakus": {"bolsans": "Gözün keskin olsun!", "iyihamle": "Kartal gibi daldın!", "hayaksi": "Hay aksi! Avımı kaçırdım.", "iyioyun": "Yüksekten uçtun, iyi oyundu.", "sagol": "Sağ ol!"}, "katay": {"bolsans": "Bol şans… sağlam dur.", "iyihamle": "Hah! Sağlam vuruş.", "hayaksi": "Hay aksi! Örsüm çatladı.", "iyioyun": "Demir gibi dövüştün, iyi oyundu.", "sagol": "Sağ ol, usta."}, "ayata": {"bolsans": "Ay ışığı yolunu göstersin.", "iyihamle": "Gece kadar sessiz bir hamle… güzel.", "hayaksi": "Hay aksi… bulut ayımı örttü.", "iyioyun": "Güzel bir geceydi, iyi oyundu.", "sagol": "Sağ ol, yolcu."}, "gunana": {"bolsans": "Güneşin hep üstünde olsun, bol şans!", "iyihamle": "Ne parlak bir hamle!", "hayaksi": "Hay aksi! Gölgede kaldım.", "iyioyun": "Işıl ışıl bir savaştı, iyi oyundu.", "sagol": "Sağ ol, evladım."}, "mergen": {"bolsans": "Okun hedefi bulsun.", "iyihamle": "Tam on ikiden! İyi hamle.", "hayaksi": "Hay aksi… ok saptı.", "iyioyun": "Usta işiydi, iyi oyundu.", "sagol": "Sağ ol, nişancı."}, "kizagan": {"bolsans": "Bol şans! Kılıcın kınında kalmasın!", "iyihamle": "İşte savaş budur! İyi hamle!", "hayaksi": "Hay aksi! Kalkanım düştü!", "iyioyun": "Yiğitçe dövüştün, iyi oyundu!", "sagol": "Sağ ol, savaşçı!"}, "temir": {"bolsans": "Bol şans… demirim seni bekliyor.", "iyihamle": "Hıh. Sağlam bir darbe.", "hayaksi": "Hay aksi! Demir eğildi.", "iyioyun": "Demir gibi direndin, iyi oyundu.", "sagol": "Sağ ol."}, "yabas": {"bolsans": "Bol şans… sss… gerekecek.", "iyihamle": "Sinsice… beğendim.", "hayaksi": "Hay aksi… zehrim boşa aktı.", "iyioyun": "İyi oyundu… sss… yine görüşürüz.", "sagol": "Sağ ol… sss…"}, "badis": {"bolsans": "Bol şans… kem gözüm üstünde.", "iyihamle": "İlginç bir hamle.", "hayaksi": "Hay aksi! Uğursuzluk bana döndü.", "iyioyun": "Soylu bir savaştı, iyi oyundu.", "sagol": "Sağ ol."}, "komur": {"bolsans": "Bol şans! Yanmamaya bak!", "iyihamle": "Harlı bir hamle!", "hayaksi": "Hay aksi! Ateşim söndü.", "iyioyun": "Közün sıcakmış, iyi oyundu!", "sagol": "Sağ ol, ateşli dostum!"}, "kistey": {"bolsans": "Bol şans… karanlıkta görüşürüz.", "iyihamle": "Ağıma bile takılmadın… iyi hamle.", "hayaksi": "Hay aksi… avım kaçtı.", "iyioyun": "İyi oyundu… gece uzun.", "sagol": "Sağ ol…"}, "singay": {"bolsans": "Bol şans. Düzenini bozma.", "iyihamle": "Disiplinli bir hamle.", "hayaksi": "Hay aksi! Saflarım bozuldu.", "iyioyun": "Düzgün dövüştün, iyi oyundu.", "sagol": "Sağ ol, asker."}, "matir": {"bolsans": "Bol şans! Ezilmeden dayan!", "iyihamle": "Ha! Sert vurdun!", "hayaksi": "Hay aksi! Baltam kaydı!", "iyioyun": "Güçlüydün! İyi oyundu!", "sagol": "Sağ ol, ufaklık!"}, "karas": {"bolsans": "Bol şans… ordum hazır.", "iyihamle": "Hesaplı bir hamle.", "hayaksi": "Hay aksi… haraç kaçtı.", "iyioyun": "Karanlık bile takdir eder, iyi oyundu.", "sagol": "Sağ ol."}, "erlik_m": {"bolsans": "Şans… yeraltında işlemez.", "iyihamle": "Efendine karşı cesur bir hamle.", "hayaksi": "Hay aksi… bu sayılmaz.", "iyioyun": "Bana diz çöktürmedin… ama iyi oyundu.", "sagol": "Teşekkürünü kabul ediyorum."}, "ulgen_m": {"bolsans": "Kayra'nın ışığı seninle olsun.", "iyihamle": "Göğün bile takdir ettiği bir hamle.", "hayaksi": "Hay aksi… gök bile yanılır.", "iyioyun": "Destanlara yazılacak bir savaştı.", "sagol": "Sağ ol, kahraman."}};
const EMOREPLY={bolsans:'bolsans',iyioyun:'sagol',iyihamle:'sagol',hayaksi:'iyihamle'};
const emoOn=()=>!!(G&&G.cfg&&G.cfg.online&&!G.endShown&&G.players);
async function emote(p,k){if(!emoOn()||FAST||!p)return;const lab=(EMOS.find(e=>e[0]===k)||[])[1],txt=(EMOTXT[p.charId]||{})[k]||lab;if(!txt)return;
 quipClear();const pic=document.querySelector(`#stage .portrait[data-pidx="${p.idx}"] .pic`),st=$('#stage');if(!pic||!st)return;
 const S=stageScale(),sr=st.getBoundingClientRect(),r=pic.getBoundingClientRect();
 const b=document.createElement('div');b.className='talk emo '+p.side;b.innerHTML=`<small>${lab}</small>${esc(txt)}`;
 b.style.left=(r.right-sr.left)/S+14+'px';b.style.top=(r.top-sr.top+r.height/2)/stageScaleY()+'px';st.appendChild(b);requestAnimationFrame(()=>b.classList.add('on'));
 const q={b,pri:9,t:0};QCUR=q;log(`💬 ${pname(p)}: ${txt}`);const vd=await voicePlay(p.charId+'_ifade_'+k,p.charId);if(QCUR!==q)return;
 q.t=setTimeout(()=>{if(QCUR===q)quipClear()},vd?vd*1000+500:2000+txt.length*45)}
function emoAI(k,ms){if(!emoOn())return;const ai=G.players.find(x=>x.ctrl!=='human');if(!ai)return;setTimeout(()=>{if(emoOn())emote(ai,k)},ms||1400)}
let EMO_T=0;
function emoSync(){const bar=$('#emobar');if(!bar)return;const on=emoOn();bar.classList.toggle('hidden',!on);if(!on)bar.classList.remove('open')}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#emobar [data-emo],#emobar .emot');if(!t)return;e.preventDefault();e.stopImmediatePropagation();
 const bar=$('#emobar');if(t.classList.contains('emot')){bar.classList.toggle('open');return}
 const k=t.dataset.emo;bar.classList.remove('open');if(Date.now()-EMO_T<3000||!emoOn())return;EMO_T=Date.now();
 const me=G.players.find(x=>x.ctrl==='human');emote(me,k);const r=Math.random();
 // Bol şans: %40 Bol şans, %30 Sağ ol; diğerleri %30
 const rep=k==='bolsans'?(r<.4?'bolsans':r<.7?'sagol':null):(r<.3?EMOREPLY[k]:null);if(rep)emoAI(rep,1800+Math.random()*900)},true);
// Dede Korkut: başarım (birden çok başarım gelse de tek replik) ve tılsım
let ACHV_T=0,EVV=null,ENDV=0;
function achVoice(){if(FAST||Date.now()-ACHV_T<20000)return 0;ACHV_T=Date.now();const k='korkut_basarim_'+(1+(Math.random()*3|0));
 // başka biri konuşuyorsa (ör. kurtarılan tanrı) Dede Korkut sözünü bitirmesini bekler
 const w=VBUSY-Date.now();if(w>0&&!/^korkut_/.test(VBUSYK)){const t=++ACHW;setTimeout(()=>{if(t===ACHW)voicePlay(k,'korkut')},w+600);return Promise.resolve(0)}
 return voicePlay(k,'korkut')}
let ACHW=0;
async function endVoice(ach,tal,resc){const tok=++ENDV;
 {const w=VBUSY-Date.now();if(w>0&&!/^korkut_/.test(VBUSYK)){await new Promise(r=>setTimeout(r,w+600));if(tok!==ENDV)return}} // önce süren konuşma (ör. kurtarılan tanrı) bitsin
 if(resc){const d=await voicePlay(resc+'_kurtulus',resc);if(d){await new Promise(r=>setTimeout(r,d*1000+400));if(tok!==ENDV)return}}
 if(ach){const d=await achVoice();if(d){await new Promise(r=>setTimeout(r,d*1000+300));if(tok!==ENDV)return}}
 if(tal&&tok===ENDV)voicePlay('korkut_tilsim_'+(1+(Math.random()*2|0)),'korkut');}

/* ---------------- sinematikler (intro, efendi uyanışı) ---------------- */
const CINE={
 sky:['acilis','y1','y2','y3','y4','y5','y6','kapanis'].map((k,i)=>({v:'intro_'+k,a:'korkut_intro_'+k,tr:'fade'})),
 under:['acilis','g1','g2','g3','g4','g5','g6','kapanis'].map((k,i)=>({v:'intro_'+k,a:'korkut_intro_'+k,tr:'fade'})),
 efendi_erlik:[1,2,3].map((n,i)=>({v:'efendi_erlik_'+n,a:'korkut_efendi_erlik_'+n,tr:'fade'})),
 efendi_ulgen:[1,2,3].map((n,i)=>({v:'efendi_ulgen_'+n,a:'korkut_efendi_ulgen_'+n,tr:'fade'})),
};
const CSUB={"korkut_intro_acilis": "Gel otur yanıma, oğul… Ateş yanarken sana gök ile yeraltının kadim savaşını anlatayım.", "korkut_intro_y1": "Evvel zaman içinde Kayra Han iki kardeş yarattı: Ülgen'i ve Erlik'i. Erlik kendini üstün sandı… ve gökten kovuldu.", "korkut_intro_y2": "Erlik yeraltının dokuz katına indi. Demirden bir saray kurdu; oğullarını ve kara beylerini yanına topladı.", "korkut_intro_y3": "Ama gök tanrıları yeraltına baskın yaptı. Erlik'in yoldaşlarını zincire vurup göğün zindanlarına götürdüler.", "korkut_intro_y4": "Erlik demir tahtından kalktı ve yemin etti: Göğün dokuz katını tek tek aşacak, zincirleri kıracaktı.", "korkut_intro_y5": "Her katta bir gök tanrısı bekliyor; her katın kendi töresi var. En tepede ise… göğün efendisi.", "korkut_intro_y6": "Şimdi kara ordu yürüyor. Yol uzun, düşman güçlü… ama yeraltı sabırlıdır.", "korkut_intro_g1": "Evvel zaman içinde Kayra Han iki kardeş yarattı: Ülgen'i ve Erlik'i. Ülgen ışığı seçti; göğün on altıncı katında altın tahtına oturdu.", "korkut_intro_g2": "Yeryüzüne kut ve bereket dağıttı. Oğulları ve gök tanrıları, göğün katlarını korudu.", "korkut_intro_g3": "Ama bir gece Erlik'in kara ordusu göğe sızdı. Gök tanrılarından bazılarını zincire vurup yeraltının zindanlarına sürükledi.", "korkut_intro_g4": "Ülgen altın tahtından kalktı. Yeraltının dokuz katına inecek, esir düşen kardeşlerini kurtaracaktı.", "korkut_intro_g5": "Her katta bir yeraltı beyi bekliyor; her katın kendi töresi var. En dipte ise… yeraltının efendisi.", "korkut_intro_g6": "Şimdi ışık karanlığa iniyor. Yol karanlık, düşman sinsi… ama ışık hiç sönmez.", "korkut_intro_kapanis": "Bu destanı nasıl yazacağın sana kalmış, oğul. Haydi… yol seni bekliyor.", "korkut_efendi_erlik_1": "Zincirler bir bir kırıldı… Yeraltının bütün beyleri demir sarayda yeniden toplandı.", "korkut_efendi_erlik_2": "Her biri gücünü efendisine sundu. Karanlık, Erlik'in damarlarında bir ırmak gibi aktı.", "korkut_efendi_erlik_3": "Ve Efendi Erlik uyandı. Yeraltının dokuz katı onun sesiyle titredi.", "korkut_efendi_ulgen_1": "Zindanlar boşaldı… Göğün bütün tanrıları altın sarayda yeniden buluştu.", "korkut_efendi_ulgen_2": "Her biri kutunu efendisine sundu. Işık, Ülgen'in yüreğinde bir güneş gibi doğdu.", "korkut_efendi_ulgen_3": "Ve Efendi Ülgen uyandı. Göğün on altı katı onun ışığıyla parladı."};
const VIDURL=n=>'video/'+n+'.mp4';
// kendi ses kaydı olan videolar (build.py doldurur): bunlar oynarken fon müziği susar, videonun sesi duyulur
const VIDAUDIO=new Set(/*VIDAUDIO*/[]);
function musHush(on){HUSH=!!on;try{const M=MUS;if(on){if(M&&M.audio)fadeA(M.audio,0);if(musGain&&AC)musGain.gain.setTargetAtTime(0,AC.currentTime,.3)}
 else{if(M&&M.audio)fadeA(M.audio,musVol());if(musGain&&AC)musGain.gain.setTargetAtTime(OPT.music*.6*DUCK,AC.currentTime,.6)}}catch(e){}}
const vidVol=()=>Math.max(0,Math.min(1,OPT.vol*Math.max(OPT.music,OPT.sfx)));
// senaryoda "Savaşa Başla": kahramanın 8 saniyelik konuşmasız savaş videosu (video/savas_<kahraman>.mp4 varsa)
async function scnFight(h,floor){const foe=PATHS[pathOf(h)].foes[floor]; // karşıdaki rakibin videosu (9. katta Efendi)
 if(foe)await playClip('savas_'+foe,null,null,CHARS[foe].name);return startGame(scnCfg(h,floor))}
async function playClip(n,vk,vch,title){if(CINE_ON||FAST||!OPT.cine&&OPT.cine!==undefined)return;if(!(await vidOK(n)))return;
 audioInit();CINE_ON=true;hideTip();const el=$('#cine'),[A,B]=[...el.querySelectorAll('.cv')],fx=el.querySelector('.cfx');let skip=false,wk=null;
 const wait=ms=>new Promise(r=>{if(skip)return r();const t=setTimeout(r,ms);wk=()=>{clearTimeout(t);r()}});
 const doSkip=()=>{if(skip)return;skip=true;if(wk)wk()};const onKey=e=>{if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();doSkip()}};
 document.addEventListener('keydown',onKey,true);el.querySelector('#cineskip').onclick=doSkip;el.querySelector('#csub').classList.remove('on');
 [A,B].forEach(v=>{v.style.opacity=0;v.style.transform='';v.getAnimations().forEach(a=>a.cancel())});fx.style.opacity=0;B.removeAttribute('src');
 const snd=VIDAUDIO.has(n);A.src=VIDURL(n);A.muted=!snd;A.volume=snd?vidVol()*(vk?.55:1):0;if(snd)musHush(true);A.load();el.classList.remove('hidden');
 await new Promise(r=>{if(A.readyState>=3)return r();A.addEventListener('canplay',r,{once:true});setTimeout(r,2500)});
 A.currentTime=0;A.play().catch(()=>{});sfx.reveal&&sfx.reveal();
 if(vk)setTimeout(()=>{if(CINE_ON&&!skip)voicePlay(vk,vch)},1200);
 {const o=el.querySelector('#ctitle'),ct=o.cloneNode(false);ct.className='';ct.textContent=title||'';o.replaceWith(ct);if(title)setTimeout(()=>{if(CINE_ON&&!skip&&ct.isConnected)requestAnimationFrame(()=>requestAnimationFrame(()=>ct.classList.add('on')))},700)}
 A.animate([{opacity:0},{opacity:1}],{duration:700,fill:'forwards'});A.animate([{transform:'scale(1)'},{transform:'scale(1.06)'}],{duration:8200,fill:'forwards',easing:'linear'});
 await wait(Math.max(2000,((A.duration&&isFinite(A.duration))?A.duration*1000:8000)-700));
 A.animate([{opacity:1},{opacity:0}],{duration:600,fill:'forwards'});await rawSleep(600);
 A.pause();A.removeAttribute('src');A.muted=true;el.classList.add('hidden');document.removeEventListener('keydown',onKey,true);CINE_ON=false;if(snd)musHush(false);el.querySelector('#ctitle').classList.remove('on');if(vk&&skip)voiceStop();return true}
function vidOK(n){if(!DESKTOP)return Promise.resolve(false);return new Promise(res=>{const v=document.createElement('video');let done=false;const f=ok=>{if(!done){done=true;v.removeAttribute('src');res(ok)}};v.muted=true;v.preload='metadata';v.onloadedmetadata=()=>f(true);v.onerror=()=>f(false);setTimeout(()=>f(false),4000);v.src=VIDURL(n)})}
let CINE_ON=false;
// sahne videodan uzunsa video durmasın: ağır çekime geçer (en yavaş %30)
function cineRate(v,ms){const d=(v.duration&&isFinite(v.duration)?v.duration:8)*1000;return Math.max(.3,Math.min(1,d/ms))}
async function playCine(ck){
 const seq=CINE[ck];if(!seq||CINE_ON||FAST)return false;
 if(!(await vidOK(seq[0].v)))return false;
 audioInit();CINE_ON=true;hideTip();
 const el=$('#cine'),[A,B]=[...el.querySelectorAll('.cv')],fx=el.querySelector('.cfx');
 let skip=false,wake=null;
 const wait=ms=>new Promise(r=>{if(skip)return r();const t=setTimeout(r,ms);wake=()=>{clearTimeout(t);r()}});
 const doSkip=()=>{if(skip)return;skip=true;voiceStop();if(wake)wake()};
 const onKey=e=>{if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();doSkip()}};
 document.addEventListener('keydown',onKey,true);el.querySelector('#cineskip').onclick=doSkip;
 const mg=musGain?musGain.gain.value:0;if(musGain)musGain.gain.setTargetAtTime(mg*.25,AC.currentTime,.4);const cHush=seq.some(s=>VIDAUDIO.has(s.v));if(cHush)musHush(true);
 [A,B].forEach(v=>{v.style.opacity=0;v.style.transform='';v.style.filter='';v.style.clipPath='';v.style.zIndex=1;v.getAnimations().forEach(a=>a.cancel())});
 fx.style.opacity=0;el.classList.remove('hidden');
 const TR=1400;let cur=A,nxt=B;
 const ready=v=>new Promise(r=>{if(v.readyState>=3)return r();const f=()=>{v.removeEventListener('canplay',f);r()};v.addEventListener('canplay',f);setTimeout(r,2500)});
 cur.src=VIDURL(seq[0].v);cur.load();
 for(let i=0;i<seq.length&&!skip;i++){
  const s=seq[i],b=await vBuf(s.a),ad=b?b.duration*1000:6000,scene=Math.max(4200,ad+450);if(i===0&&VIDAUDIO.has(s.v)){cur.muted=false;cur.volume=vidVol()*.5}
  if(i===0){await ready(cur);cur.playbackRate=cineRate(cur,scene+TR+TR);cur.currentTime=0;cur.play().catch(()=>{});
   cur.animate([{opacity:0},{opacity:1}],{duration:TR,fill:'forwards'});await wait(TR*.7)}
  if(skip)break;
  cur.animate([{transform:'scale(1)'},{transform:'scale(1.16)'}],{duration:scene+TR*2,fill:'forwards',easing:'ease-out'}); // ağır çekimde yakınlaşma
  voicePlay(s.a,'korkut');
  {const cs=el.querySelector('#csub');cs.textContent=OPT.subs&&CSUB[s.a]||'';cs.classList.toggle('on',!!cs.textContent)}
  if(i+1<seq.length){nxt.src=VIDURL(seq[i+1].v);nxt.load()}
  await wait(scene);if(skip)break;
  if(i+1>=seq.length)break;
  // geçiş
  el.querySelector('#csub').classList.remove('on');
  const n=seq[i+1],nb=await vBuf(n.a),nsc=Math.max(4200,(nb?nb.duration*1000:6000)+450);
  await ready(nxt);nxt.playbackRate=cineRate(nxt,nsc+TR+TR);nxt.muted=!VIDAUDIO.has(n.v);if(!nxt.muted)nxt.volume=vidVol()*.5;cur.muted=true;nxt.currentTime=0;nxt.play().catch(()=>{});
  nxt.style.zIndex=2;cur.style.zIndex=1;
  const D={duration:TR,fill:'forwards',easing:'ease-in-out'};
  if(n.tr==='flash'){fx.style.background='radial-gradient(circle,#fffbe8,#ffd98a 60%,#e8b04a)';fx.animate([{opacity:0},{opacity:1}],{duration:TR*.45,fill:'forwards'});await wait(TR*.45);nxt.style.opacity=1;fx.animate([{opacity:1},{opacity:0}],{duration:TR*.8,fill:'forwards'})}
  else if(n.tr==='smoke'){const m=document.createElement('div');m.className='smk';el.insertBefore(m,fx);m.animate([{left:'-70%'},{left:'100%'}],{duration:TR*1.6,easing:'ease-in-out',fill:'forwards'});
   nxt.style.opacity=1;nxt.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:TR*1.3,fill:'forwards',easing:'ease-in-out',delay:TR*.2});await wait(TR*.6);setTimeout(()=>m.remove(),TR*1.4)}
  else if(n.tr==='burn'){cur.animate([{filter:'none'},{filter:'sepia(1) saturate(4) hue-rotate(-25deg) brightness(1.35)'}],D);nxt.style.opacity=1;
   nxt.animate([{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(80% at 50% 50%)'}],{duration:TR*1.2,fill:'forwards',easing:'ease-in'})}
  else if(n.tr==='fire'||n.tr==='firein'){const zin=n.tr==='fire';fx.style.background='radial-gradient(circle at 50% 70%,#ffcf6a,#ff7a1a 45%,#7a1a05)';
   cur.animate([{transform:'scale(1.05)'},{transform:zin?'scale(1.7)':'scale(.8)'}],{duration:TR,fill:'forwards',easing:'ease-in'});
   fx.animate([{opacity:0},{opacity:.95}],{duration:TR*.6,fill:'forwards'});await wait(TR*.6);nxt.style.opacity=1;fx.animate([{opacity:.95},{opacity:0}],{duration:TR,fill:'forwards'})}
  else{nxt.animate([{opacity:0},{opacity:1}],D);cur.animate([{opacity:1},{opacity:0}],D)}
  await wait(TR);
  const old=cur;setTimeout(()=>{old.pause();old.getAnimations().forEach(a=>a.cancel());old.style.opacity=0;old.style.transform='';old.style.filter='';old.style.clipPath=''},400);
  nxt.style.opacity=1;cur=nxt;nxt=old;
 }
 voiceStop();el.querySelector('#csub').classList.remove('on');
 await el.animate([{opacity:1},{opacity:0}],{duration:600,fill:'forwards'}).finished.catch(()=>{});
 el.classList.add('hidden');el.getAnimations().forEach(a=>a.cancel());[A,B].forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
 document.removeEventListener('keydown',onKey,true);
 if(musGain)musGain.gain.setTargetAtTime(OPT.music*.6,AC.currentTime,.6);if(cHush)musHush(false);[A,B].forEach(v=>{v.muted=true});
 CINE_ON=false;return true;
}
let TALKSKIP=null;
async function talk(p,k){
 quipClear();if(FAST||!OPT.talk||!p||ABORT)return;const g0=G;const L=LINES[p.charId];if(!L||!L[k])return;
 const pic=document.querySelector(`#stage .portrait[data-pidx="${p.idx}"] .pic`);
 const st=$('#stage');if(!pic||!st)return;
 const S=stageScale(),sr=st.getBoundingClientRect(),r=pic.getBoundingClientRect();
 const b=document.createElement('div');b.className='talk '+p.side;b.textContent=L[k];
 b.style.left=(r.right-sr.left)/S+14+'px';b.style.top=(r.top-sr.top+r.height/2)/stageScaleY()+'px';
 st.appendChild(b);document.body.classList.add('talking');requestAnimationFrame(()=>b.classList.add('on'));
 const vd=await voicePlay(p.charId+'_'+VSUF[k],p.charId);if(G!==g0||ABORT){b.remove();document.body.classList.remove('talking');return}
 const ms=vd?vd*1000+550:(1700+L[k].length*45)*SPD();
 await new Promise(res=>{const t=setTimeout(res,ms);TALKSKIP=()=>{clearTimeout(t);voiceStop();res()}});TALKSKIP=null;
 b.classList.remove('on');document.body.classList.remove('talking');setTimeout(()=>b.remove(),300);if(G!==g0||ABORT)return;await sleep(250);
}
document.addEventListener('pointerdown',()=>{if(TALKSKIP)TALKSKIP()},true);
function talkClear(){ENDV++;quipClear();voiceStop();if(TALKSKIP)TALKSKIP();document.querySelectorAll('.talk').forEach(e=>e.remove());document.body.classList.remove('talking')}
async function runGame(cfg){
 CID=0;talkClear();
 if(cfg&&cfg.resume){ // kayıttan devam
  const sv=cfg.resume;G=sv.G;CID=sv.CID;LASTCFG=G.cfg;UI={};TUT=null;coachOff();
  for(const k in DISP)delete DISP[k];
  G.revealed=false;G.ev=null;G.rec=[];G.viewer=G.mode==='hot'?null:G.me;
  hideMenus();stopEmbers();setMusic(battleTheme(G.cfg));renderBg();
  PANEL.title='';render();renderLog();log('<b>Kayıtlı oyun yüklendi.</b>');
  setPanel('Devam',`Kaldığın yerden devam: Gün ${G.turn+1}.`);await sleep(900);
  await loop();return;
 }
 const tut=cfg==='tut';
 if(tut) cfg={kind:'tut',mode:'std',events:false,chars:{red:'erlik',blue:'ulgen'},human:'red',diff:{blue:'normal'}};
 delete cfg.dunya;LASTCFG=cfg;
 if(cfg.seed){const R0=Math.random;Math.random=rng32(cfg.seed);try{newG(cfg)}finally{Math.random=R0}}else newG(cfg);
 UI={}; TUT=tut?{target:null}:null; coachOff();G.rec=tut?null:[];
 if(tut) tutRig();
 hideMenus();stopEmbers();
 for(const k in DISP)delete DISP[k];
 setMusic(battleTheme(cfg));renderBg();
 PANEL.title='';
 render(); renderLog();
 const desc=cfg.kind==='scn'?`${PATHS[cfg.scn.path].name} · ${KAT(cfg.scn.path,cfg.scn.floor)} kat — ${FLOORS[cfg.scn.path][cfg.scn.floor].rule}: ${FLOORS[cfg.scn.path][cfg.scn.floor].desc}`
  :`${G.asym?'Asimetrik':'Standart'} mod${G.players.some(p=>p.hasAb)?', yetenekler açık':''}${cfg.events?', gün olayları açık':''}${cfg.kind==='1p'?', zorluk: '+DIFFNAME[G.players[1-G.me].diff]:''}`;
 log(tut?'Öğretici başladı.':`Oyun başladı: ${desc}.`);
 if(G.scaleL)log(`⚖ <b>Terazi baskısı ${G.scaleL}/5</b>: terazi senin tarafına ağır basıyor, rakibin daha zorlu.`);
 setPanel('Kurulum','Desteler karıştırıldı. Herkes 3 kart çekiyor.');
 if(tut) await tutSay('intro');
 if(cfg.kind==='scn') await floorIntro(cfg);
 if(!tut){const pr=G.players.find(x=>x.side==='red'),pb=G.players.find(x=>x.side==='blue');await talk(pr,'b');await talk(pb,'b')}
 sfx.shuffle(); await sleep(500);
 for(let i=0;i<3;i++) for(const p of G.players){ await drawOne(p); await update(220); }
 await loop();
}
const HAND_MAX=12;
function handFull(p){if(FAST||!p||p.ctrl!=='human')return;log(`${pname(p)}: elde en fazla ${HAND_MAX} kart olabilir.`);const st=$('#stage');let m=$('#hfull');if(!m){st.insertAdjacentHTML('beforeend','<div id="hfull"></div>');m=$('#hfull')}
 m.textContent=`Elinde ${HAND_MAX} kart var, daha fazla kart çekemezsin.`;m.classList.remove('on');void m.offsetWidth;m.classList.add('on');sfx.click&&sfx.click();try{vib('55')}catch(e){}}
async function drawOne(p){
 if(p.hand.length>=HAND_MAX){handFull(p);return false}
 if(!p.deck.length){
  if(!p.discard.length){log(`${pname(p)} çekecek kart bulamadı.`);return false}
  p.deck=shuffle(p.discard.splice(0));log(`${pname(p)} ıskarta destesini karıştırıp yeni çekme destesi yaptı.`);sfx.shuffle();await update(500);
 }
 const c=p.deck.pop();p.hand.push(c);sfx.card();return true;
}
async function passTo(p){
 if(G.mode!=='hot') return;
 G.viewer=null; render();
 $('#passpic').style.backgroundImage=`url("${charPic(p.charId)}")`;
 $('#passtitle').textContent=`Sıra ${p.name}'de`;
 $('#passtext').textContent=`${p.name} oyuncusu bilgisayarın başına geçsin. ${other(p).name} ekrana bakmasın!`;
 $('#pass').classList.remove('hidden');
 while(true){const r=await waitAct();if(r.act==='pass-ok')break}
 $('#pass').classList.add('hidden'); if(G.me!==p.idx){G.me=p.idx;renderBg()} G.viewer=p.idx; render();
}
async function loop(){
 while(true){
  if(G.cut&&G.turn>=G.cut){G.result='cut';return}
  checkpoint();
  (G.hist=G.hist||[]).push([G.players[0].hp,G.players[1].hp]);
  dayPhase('safak');G.turn++;kunaySync(); G.revealed=false; G.ev=null; G.whisp=null;G.hs=G.players.map(q=>q.hand.length+q.reserve.length);
  log(`<span style="color:#ffd56a">— Gün ${G.turn} —</span>`);
  if(G.cfg.events&&G.turn%3===0){const pool=Array.isArray(G.cfg.events)?EVENTS.filter(e=>G.cfg.events.includes(e.key)):EVENTS;const sq=G.cfg.evSeq;if(sq&&sq.length)await startEvent(EVENTS.find(e=>e.key===sq[(G.turn/3-1)%sq.length]));else if(pool.length)await startEvent(pool[Math.random()*pool.length|0])}
  for(const p of G.players) if(p.mod.regen&&p.hp<(p.mod.regenMax||p.maxHp)){const b=p.hp;p.hp=canEk(p,p.mod.regen);G.st.healed[p.idx]+=p.hp-b;log(`${pname(p)} ${p.hp-b} sağlık yeniledi (kat kuralı).`);if(!FAST){render();floatText(hpEl(p),'+'+(p.hp-b),'heal')}}
  for(const p of G.players){
   if(p.pzOnce){damage(p,p.pzOnce);G.st.taken[p.idx]+=p.pzOnce;log(`🐍 ${pname(p)} ${p.pzOnce} zehir hasarı aldı.`);p.pzOnce=0;if(!FAST)await poisonFx(p)}
   if(p.pz>0){p.pz--;damage(p,1);G.st.taken[p.idx]++;log(`🐍 ${pname(p)} 1 zehir hasarı aldı.`);if(!FAST)await poisonFx(p)}
   if(p.dl>0){p.dl--;const b=p.hp;p.hp=canEk(p,2);G.st.healed[p.idx]+=p.hp-b;log(`🌕 Dolunay: ${pname(p)} ${p.hp-b} sağlık kazandı.`)}
  }
  if(G.cfg.online&&!FAST)await onlineHiccup();
  if(G.clk&&G.cfg.clockInc&&G.turn>1){G.clk.t=G.clk.t.map(t=>t+G.cfg.clockInc*1000);clkDraw()}
  const order=[...G.players].sort((a,b)=>(a.ctrl==='ai'?0:1)-(b.ctrl==='ai'?0:1));
  const hum=order.filter(p=>p.ctrl!=='ai'),ais=order.filter(p=>p.ctrl==='ai');
  if(!TUT&&!FAST&&hum.length===1&&ais.length===1){await parTurn(hum[0],ais[0])}
  else for(const p of order){
   if(p.ctrl==='ai'){clkOn(p);await (TUT?tutAI(p):aiTurn(p));clkOn(null)}
   else { await passTo(p); clkOn(p); await humanTurn(p); clkOn(null); if(G.mode==='hot'){G.viewer=null;render()} }
  }
  G.players.forEach(p=>p.drawPen=0);
  await resolveTurn();
  if(G.cfg.online&&!FAST)onlineLeaveCheck();
  for(const p of G.players){const bn=M(p,'burn');if(bn>0){damage(p,bn);G.st.taken[p.idx]+=bn;log(`${pname(p)} ${bn} yanma hasarı aldı (kat kuralı).`);if(!FAST)await sleep(300)}}
  G.ev=null;
  if(TUT){ await tutSay('turn-end'); if(G.turn>=2){ await tutFinish(); return } continue }
  for(const p of G.players)if(p.hp<=0&&p.mod.feather&&!p.featherUsed){p.featherUsed=1;p.hp=5;log(`🪶 Ak Tüy: ${pname(p)} 5 sağlıkla ayağa kalktı!`);if(!FAST){render();floatText(hpEl(p),'+5','heal');ringFx(portraitEl(p))}}
  let dead=G.players.filter(p=>p.hp<=0);
  if(dead.length===2&&dead[0].hp!==dead[1].hp){const lose=dead[0].hp<dead[1].hp?dead[0]:dead[1];G.st.tieWin=other(lose).idx;log(`⚖ İki taraf da düştü; ${other(lose).name} daha az eksiye indiği için kazandı (${other(lose).hp} / ${lose.hp}).`);dead=[lose]}
  if(FAST&&(dead.length||G.turn>=80)){G.result=dead.length===1?other(dead[0]).side:'draw';return}
  if(!dead.length&&G.turn>=80){await endGame(G.players);return}
  if(dead.length){await endGame(dead);return}
 }
}

async function startEvent(e){
 G.ev=e;if(!FAST&&CAG&&(!OPT.bgAnim||CAG.still))cagGo();
 log(`🌀 Gün olayı: <b>${e.name}</b> — ${e.desc}`);
 if(e.now==='rain') for(const p of G.players){const b=p.hp;p.hp=canEk(p,3);G.st.healed[p.idx]+=p.hp-b}
 // Albastı: önce olay duyurulur, kartlar ondan sonra görünür
 const albasti=async()=>{G.whisp=[];for(const p of G.players){const H=shuffle([...p.hand]).slice(0,2);G.whisp.push(...H.map(c=>c.id));if(H.length)log(`👁 Albastı fısıldıyor: ${pname(p)} elindeki ${H.map(c=>cdesc(c)).join(' ve ')} rakibe göründü.`)}
  if(!FAST&&G.mode!=='hot'&&G.players.some(x=>x.ctrl==='human'))await whisperShow(other(G.players[G.me]))};
 if(FAST&&e.now==='albasti')await albasti();
 if(e.now==='quake') for(const p of G.players){const t=topSword(p);if(t){p.shield.swords.pop();sendAway(t,true)}}
 if(FAST) return;
 setPanel('Gün Olayı',`<b>${e.name}</b>: ${e.desc}`);
 sfx.reveal();if(!TUT)voicePlay('korkut_tur_'+e.key,'korkut');
 $('#banner').innerHTML=`<div class="bx ev" style="background:linear-gradient(90deg,rgba(20,14,10,.95),${e.col}ee,rgba(20,14,10,.95))"><div class="ab" style="width:84px;height:84px;background:${e.col}">${evIc(e)}</div><div><div style="font-size:14px;letter-spacing:2px;opacity:.85">GÜN OLAYI</div><h2 class="gold">${e.name}</h2><p>${e.desc}</p></div></div>`;
 const bx=$('#banner .bx');bx.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.05)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:450,easing:'ease-out'});
 await sleep(1800);
 await bx.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished.catch(()=>{});
 $('#banner').innerHTML='';if(e.now==='albasti')await albasti();await update(300);
}
/* ---- insan ---- */
// öğretici izin denetimi: izin yoksa false döner ve uyarır
function tutOK(kind,arg){
 if(!TUT||!TUT.cur) return true;
 const ok=TUT.cur.allow?TUT.cur.allow(kind,arg):false;
 if(!ok){sfx.click();const c=$('#coach');c.classList.remove('nope');void c.offsetWidth;c.classList.add('nope')}
 return ok;
}
function tutShow(ph,ctx){ if(TUT) showGuide(tutGuide(ph,ctx)) }
async function humanTurn(p){setTint(p.side);
 await humanDraw(p,drawN(p),'Kart Çek');
 const n=await humanManage(p);
 if(n>0) await humanDraw(p,n,'Yerine Kart Çek');
 await humanPlay(p);
}
async function humanDraw(p,n,title){
 let left=n;
 while(left>0){
  if(p.hand.length>=HAND_MAX){handFull(p);break}
  const elig=p.reserve.filter(c=>c.resTurn<G.turn);
  if(!p.deck.length&&!p.discard.length&&!elig.length) break;
  if(!elig.length&&!TUT){
   setPanel(title,`${pname(p)} desteden ${left} kart çekiyor…`);
   await drawOne(p); await update(280); left--; continue;
  }
  UI={mode:'draw',player:p};
  tutShow('draw',{p,left,title,elig});
  setPanel(title,`${pname(p)}: <b>${left}</b> kart daha al.<br>Parlayan <b>desteye</b> tıklayarak çek${elig.length?' ya da önceki günlerde <b>rezerve</b> ettiğin bir kartı (parlayan) eline al':''}.`,[{act:'auto-draw',label:`Hepsini desteden çek (${left})`}]);
  render();
  const r=await waitAct();
  if(r.act==='auto-draw'){if(!tutOK('auto'))continue;UI={};for(;left>0;left--){if(!await drawOne(p))break;await update(250)}break}
  if(r.act===`deck-${p.idx}`){if(!tutOK('deck'))continue;UI={};await drawOne(p);await update(280);left--;continue}
  if(r.cid){const c=elig.find(x=>x.id===r.cid);if(c){if(!tutOK('res',c))continue;removeFrom(p.reserve,c);c.fromRes=G.turn;p.hand.push(c);UI={};sfx.card();log(`${pname(p)} rezervden 1 kart aldı.`);await update(320);left--}}
 }
 UI={};render();
}
async function humanManage(p){
 UI={mode:'manage',player:p,marks:{}};
 const room=resMax(p)-p.reserve.length;
 while(true){
  for(const id in UI.marks)if(!p.hand.some(c=>c.id===id))delete UI.marks[id];
  const ms=Object.values(UI.marks),nd=ms.filter(m=>m==='discard').length,nr=ms.filter(m=>m==='reserve').length;
  tutShow('manage',{p,marks:UI.marks});
  setPanel('Elini Düzenle',TK(`<span style="color:#ccc"><b>Sol tık</b> Iskarta</span> · <span style="color:#c9a0ff"><b>Sağ tık</b> Rezerve</span>. Aynı tuşla tekrar tıklarsan iptal, öbür tuşla tıklarsan diğerine geçer.`,`<span style="color:#ccc"><b>İki kez dokun</b> Iskarta</span> · <span style="color:#c9a0ff"><b>Basılı tut</b> Rezerve</span>. Aynı hareketi tekrarlarsan iptal, öbürünü yaparsan diğerine geçer. <b>Bir kez dokunursan</b> kartın ne yaptığı görünür.`)+` Kartları <b>Iskarta</b> ya da <b>Rezerve</b> alanına sürükleyebilirsin de.<br>Bugün en fazla <b>${MAX_SWAP}</b> kart çıkarabilirsin (seçili: ${nd+nr}). Rezervede ${room} boş yer var.<br><span class="prev">Çıkardığın kadar yeniden çekeceksin.</span>`,
   [{act:'manage-ok',label:nd+nr?`Onayla (${nd} ıskarta, ${nr} rezerve)`:'Değişiklik yok, devam'}]);
  render();
  const r=await waitAct();
  if(r.act==='manage-ok'){if(!tutOK('manage-ok'))continue;break}
  if(r.drop&&p.hand.some(c=>c.id===r.cid)){
   const cur=UI.marks[r.cid],tot=ms.length-(cur?1:0),to=r.drop;
   if(tot>=MAX_SWAP||(to==='reserve'&&nr-(cur==='reserve'?1:0)>=room)){sfx.click();continue}
   if(!tutOK('mark',{id:r.cid,to}))continue;
   UI.marks[r.cid]=to;sfx.card();continue}
  if(r.cid&&p.hand.some(c=>c.id===r.cid)){
   const cur=UI.marks[r.cid],tot=ms.length-(cur?1:0),want=r.btn==='r'?'reserve':'discard';
   const to=cur===want?undefined:want; // aynı tuşla tekrar tıklama: iptal; diğer tuşla: o işleme geç
   if(to&&(tot>=MAX_SWAP||(to==='reserve'&&nr-(cur==='reserve'?1:0)>=room))){sfx.click();continue}
   if(!tutOK('mark',{id:r.cid,to})) continue;
   if(to) UI.marks[r.cid]=to; else delete UI.marks[r.cid];
   sfx.card();
  }
 }
 const marks=UI.marks;UI={};
 let n=0;
 for(const [id,m] of Object.entries(marks)){const c=p.hand.find(x=>x.id===id);removeFrom(p.hand,c);n++;
  if(m==='discard') p.discard.push(c); else {c.resTurn=G.turn;p.reserve.push(c);} }
 if(n){const d=Object.values(marks).filter(m=>m==='discard').length;log(`${pname(p)} ${d} kart ıskarta etti, ${n-d} kart rezerve etti.`);sfx.card();await update(420)}
 return n;
}
// + kalkan birleştirilemeyecekse oyuncuyu uyar
function shieldWarn(p,sel){
 let cards=p.shield?p.shield.cards.slice():null;
 for(const id of sel){const c=p.hand.find(x=>x.id===id);if(!c||c.type!=='shield')continue;
  if(!cards){cards=[c];continue}
  const raw=cards.reduce((a,x)=>a+cv(x),0),plus=(c.plus||cards.some(x=>x.plus))&&c.u!=='kaya'&&!cards.some(x=>x.u==='kaya');
  if(cards.length===1&&plus&&raw+c.v<=SHIELD_MAX){cards.push(c);continue}
  if(plus){
   if(cards.length>=2) return `Kalkanın zaten iki kalkanın birleşiminden oluşuyor (${cards.map(x=>x.v).join(' + ')}). En fazla 2 kalkan birleştirilebilir.`;
   return `Kalkan ${raw} ile Kalkan ${c.v} birleştirilemez: toplam ${raw+c.v} olur, ama birleşik kalkan en fazla ${SHIELD_MAX} olabilir.`;
  }
  cards=[c];
 }
 return null;
}
async function humanPlay(p){
 dayPhase('ogle');UI={mode:'play',player:p,playSel:[]};
 while(true){
  UI.playSel=UI.playSel.filter(id=>p.hand.some(c=>c.id===id)); // yetenek seçili kartı elden çıkarmış olabilir
  const k=UI.playSel.length;
  tutShow('play',{p,sel:UI.playSel});
  const hasAb=p.hasAb&&abList(p).some(a=>p.ab[a.key]>0);
  setPanel('Kart Oyna',`${TK('Oynamak istediğin kartlara tıkla','Oynamak istediğin kartlara <b>iki kez dokun</b> (bir kez dokunursan ne yaptığı görünür)')} ya da kartları <b>oynama alanına sürükle</b> (en fazla <b>${playMax(p)}</b>). Kartlar <b>kapalı</b> yerleştirilir ve rakiple aynı anda açılır.<br><span class="prev">Çözümleme sırası: Kalkan → Sağlık → Çekiç → Kılıç.${hasAb?' Yetenek kullanmak için portrenin yanındaki parlayan simgeye basılı tut; çember dolunca yetenek uygulanır.':''}</span>`,
   [{act:'play-ok',label:UI.cfm===UI.playSel.join(',')?'Emin misin? Onaylamak için tekrar bas':k?`${k} kartı kapalı oyna`:'Kart oynamadan geç',cls:UI.cfm===UI.playSel.join(',')?'red':''}]);
  render();
  const r=await waitAct();
  if(r.act==='play-ok'){if(!tutOK('play-ok'))continue;
   if(OPT.confirmPlay&&!TUT&&UI.cfm!==UI.playSel.join(',')){UI.cfm=UI.playSel.join(',');sfx.click();continue}
   const warn=shieldWarn(p,UI.playSel);
   if(warn&&!TUT){
    rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;max-width:620px;margin:auto">
     <h2 class="gold">Kalkan birleştirilemez</h2><p style="font-size:17px">${warn}</p>
     <p style="font-size:16px;opacity:.9">Bu kartı oynarsan mevcut kalkanın <b>değiştirilecek</b>: eski kalkan ıskartaya gider ve üstündeki en üst rakip kılıç kaldırılır. Emin misin?</p>
     <div class="vbtns"><button class="btn red" data-act="pc-yes">Evet, kalkanı değiştir</button><button class="btn ghost" data-act="pc-no">Vazgeç, seçimime dön</button></div></div>`;
    $('#rules').classList.remove('hidden');
    const rr=await waitAct();$('#rules').classList.add('hidden');
    if(rr.act!=='pc-yes') continue;
   }
   break}
  if(r.act&&r.act.startsWith('ab-')){const key=r.act.slice(3),a=abList(p).find(x=>x.key===key);
   if(!a||!p.ab[key])continue;
   if(a.kind==='instant') await useInstant(p,key); else {p.armed=p.armed===key?null:key;sfx.click()}
   continue}
  if(r.drop==='play'&&p.hand.some(c=>c.id===r.cid)&&!UI.playSel.includes(r.cid)&&k<playMax(p)){
   if(!tutOK('play-sel',r.cid))continue;UI.playSel.push(r.cid);sfx.card();await update(220);continue}
  if(r.cid&&p.hand.some(c=>c.id===r.cid)){
   if(!tutOK('play-sel',r.cid))continue;
   const i=UI.playSel.indexOf(r.cid);if(i>=0)UI.playSel.splice(i,1);else if(k<playMax(p))UI.playSel.push(r.cid);sfx.card();await update(220)}
 }
 const sel=UI.playSel;UI={};
 for(const id of sel){const c=p.hand.find(x=>x.id===id);removeFrom(p.hand,c);p.played.push(c)}
 if(!TUT&&!FAST){if(!sel.length)G.st.zeroPlay[p.idx]=true;
  if(p.played.filter(c=>c.fromRes===G.turn).length>=3)grant('res3');
  for(const c of p.played)if(c.u&&!UNQ[c.u].mk&&statAdd('unqPlayed',c.u)>=Object.keys(UNQ).length)grant('allunq')}
 log(`${pname(p)} ${sel.length} kartı kapalı olarak oynadı.`);
 if(TUT) showGuide(null);
 sfx.card(); await update(420);
}

/* ---- yapay zeka ---- */
function aiScore(p,c){
 const sv=shieldVal(p),st=p.shield?p.shield.swords.length:0;
 if(c.type==='sword') return c.v+(c.sp||c.u?1.5:0);
 if(c.type==='shield') return !p.shield?c.v*1.3:(c.plus&&p.shield.cards.length===1&&shieldRaw(p)+c.v<=SHIELD_MAX?c.v+3:Math.max(.5,c.v-sv+(st>2?2:0)));
 if(c.type==='heal') return p.hp<=24?c.v*1.4:(p.maxHp-p.hp>=c.v?c.v*.6:.3);
 if(c.type==='hammer') return st?3+Math.min(c.v,st):.4;
 return 1;
}
// senaryoda ölünen kat: rakip her kararını q olasılıkla daha düşük bir seviyeyle verir (scnCfg, mix.her)
const zar=p=>{if(!p.mix||!p.mix.her)return;const k=Math.random()<p.mix.q?p.mix.hi:p.mix.lo;p.myth=k==='myth';p.legend=p.myth||k==='legend';p.diff=p.legend?'hard':k};
async function aiTurn(p){
 // terazi baskısı (akıl): bu günün kararları bir üst seviyenin aklıyla verilebilir
 if(p.mix){if(p.mix.her)zar(p);else p.diff=Math.random()<p.mix.q?p.mix.hi:p.mix.lo}
 if(!G.par)setPanel('Rakip düşünüyor…',`${pname(p)} kartlarını seçiyor.`);
 // çek
 for(let i=0;i<drawN(p);i++){await aiDrawOne(p);await update(200)}
 // düzenle
 const room=resMax(p)-p.reserve.length;let res=0,dis=0;
 if(p.legend){const pl=legendManage(p);
  for(const id of pl.res){const c=p.hand.find(x=>x.id===id);if(c&&res<room){removeFrom(p.hand,c);c.resTurn=G.turn;p.reserve.push(c);res++}}
  for(const id of pl.dis){const c=p.hand.find(x=>x.id===id);if(c){removeFrom(p.hand,c);p.discard.push(c);dis++}}
  if(res+dis){log(`${pname(p)} ${dis} kart ıskarta etti, ${res} kart rezerve etti.`);sfx.card();await update(350);
   for(let i=0;i<res+dis;i++){await aiDrawOne(p);await update(200)}}
 }
 else if(p.diff!=='easy'){
 const sorted=[...p.hand].sort((a,b)=>aiScore(p,a)-aiScore(p,b));
 for(const c of sorted){
  if(res+dis>=MAX_SWAP) break;
  if(c.type==='heal'&&p.hp>=34&&res<room){removeFrom(p.hand,c);c.resTurn=G.turn;p.reserve.push(c);res++;continue}
  if(aiScore(p,c)<1.2&&p.hand.length>4){removeFrom(p.hand,c);p.discard.push(c);dis++;continue}
 }
 if(res+dis){log(`${pname(p)} ${dis} kart ıskarta etti, ${res} kart rezerve etti.`);sfx.card();await update(350);
  for(let i=0;i<res+dis;i++){await aiDrawOne(p);await update(200)}}
 }
 if(G.par){const th=G.cfg.think;if(th&&!FAST){const ms=th[0]+Math.random()*(th[1]-th[0]);await thinkWait(p,ms)}}
 // yetenekler (anında)
 zar(p);if(p.hasAb&&p.legend) await legendInstants(p);
 else if(p.hasAb&&(p.diff!=='easy'||Math.random()<.3)){
  if(p.ab.pact&&p.hp>=10+AB_CFG.pactCost&&p.hand.filter(c=>c.type==='sword').length<2) await useInstant(p,'pact');
  if(p.ab.moon&&topSword(p)&&(p.shield.swords.length>=2||topSword(p).v<=4)) await useInstant(p,'moon');
  await aiInstants(p);
 }
 // oyna
 zar(p);const play=p.legend?await legendPlay(p):p.diff==='easy'?easyPlay(p):p.diff==='hard'?hardPlay(p):aiChoosePlay(p);
 if(p.hasAb&&p.legend) p.armed=p._arm&&p.ab[p._arm]>0?p._arm:null;
 else if(p.hasAb&&(p.diff!=='easy'||Math.random()<.3)){
  const o=other(p),sw=play.filter(c=>c.type==='sword'),sum=sw.reduce((a,c)=>a+c.v,0);
  if(p.ab.harvest&&((sum>=13&&shieldVal(o)<=5)||(p.hp<=14&&sum>=8))) p.armed='harvest';
  if(p.ab.veil&&(p.hp<=18||G.lastDmg[o.idx]>=10)) p.armed='veil';
  if(!p.armed) p.armed=aiArm(p,play);
 }
 for(const c of play){removeFrom(p.hand,c);p.played.push(c)}
 log(`${pname(p)} ${play.length} kartı kapalı olarak oynadı.`);
 sfx.card(); await update(380);
}
async function aiInstants(p){
 const o=other(p),sw=p.hand.filter(c=>c.type==='sword'),ts=topSword(p),st=p.shield?p.shield.swords.length:0;
 const want={
  yolu:G.turn>=2,savur:ts&&(st>=2||ts.v<=5),kgoz:p.hand.some(c=>aiScore(p,c)<2),kut:p.hp<=16,dolunay:p.hp<=24,safak:p.hp<=25,
  sadak:p.discard.some(c=>c.type==='sword'&&c.v>=7),nara:p.hand.length>=4&&sw.length>=2,ordu:G.turn>=2&&p.hand.length<=4,
  doven:sw.length>0&&G.turn>=2,ors:!p.shield||shieldVal(p)<=4,deri:st>=2,kemgoz:G.turn>=2&&o.hand.length>=2,
  kul:!!p.shield||o.hp<=3,yarasa:G.turn>=3||o.hp<=2,kemik:o.shield&&shieldVal(o)>=5,solen:p.hp<=28&&sw.length>0};
 for(const a of abList(p)){if(a.kind!=='instant'||!p.ab[a.key]||!want[a.key]||!abReady(p,a.key))continue;await useInstant(p,a.key)}
}
function aiArm(p,play){
 const o=other(p),sw=play.filter(c=>c.type==='sword'),sum=sw.reduce((a,c)=>a+c.v,0),big=Math.max(0,...sw.map(c=>c.v));
 const danger=p.hp<=18||G.lastDmg[o.idx]>=9;
 const want={isik:danger,ters:danger,dalis:sw.length===1&&big>=5,dag:!!p.shield&&p.shield.swords.length>=1&&danger,tutulma:o.hp<=20,
  gunisigi:sw.length>=2,kusursuz:big>=5&&shieldVal(o)>=4,duvar:sw.length>=2&&(!!p.shield||play.some(c=>c.type==='shield')),
  zehir:sw.length>=1&&(shieldVal(o)<=3||sw.some(c=>c.sp==='fast')),ugur:!o.shield||shieldVal(o)<=3,karaalev:sw.length>=1&&shieldVal(o)>=5,
  kanemme:o.hp<=20,kzirh:danger,kahir:big>=6,harac:G.turn>=3};
 for(const a of abList(p)) if(a.kind==='reveal'&&p.ab[a.key]&&want[a.key]) return a.key;
 return null;
}
async function aiDrawOne(p){
 const elig=p.reserve.filter(c=>c.resTurn<G.turn).sort((a,b)=>aiScore(p,b)-aiScore(p,a));
 if(p.hand.length>=HAND_MAX)return false;
 if(elig.length&&aiScore(p,elig[0])>=4){removeFrom(p.reserve,elig[0]);p.hand.push(elig[0]);sfx.card();return true}
 return drawOne(p);
}
function aiChoosePlay(p){
 const h=[...p.hand],pick=[];const sv=shieldVal(p),st=p.shield?p.shield.swords:[],top=st[st.length-1];
 const take=c=>{pick.push(c);removeFrom(h,c)};
 const shields=h.filter(c=>c.type==='shield').sort((a,b)=>b.v-a.v);
 if(!p.shield&&shields.length) take(shields[0]);
 else if(p.shield){
  const comb=shields.find(c=>p.shield.cards.length===1&&canComb2(c,p.shield.cards[0])&&shieldRaw(p)+c.v<=SHIELD_MAX);
  const better=shields.find(c=>c.v>=sv+2||(top&&top.v<=3&&c.v>=sv-1));
  if(comb) take(comb); else if(better) take(better);
 }
 const heals=h.filter(c=>c.type==='heal').sort((a,b)=>b.v-a.v);
 if(heals.length&&p.hp<=26&&pick.length<playMax(p)) take(heals[0]);
 const hams=h.filter(c=>c.type==='hammer').sort((a,b)=>b.v-a.v);
 if(hams.length&&st.length&&(top.v<=4||st.length>=3)&&pick.length<playMax(p)&&!pick.some(c=>c.type==='shield')) take(hams[0]);
 const swords=h.filter(c=>c.type==='sword').sort((a,b)=>aiScore(p,b)-aiScore(p,a));
 while(pick.length<playMax(p)&&swords.length) take(swords.shift());
 if(pick.length<playMax(p)&&heals.length>1&&p.hp+heals[1].v<=p.maxHp) {const c=heals.find(x=>!pick.includes(x));if(c)take(c)}
 return pick;
}
function aiDefChoice(def,elig,rem){
 zar(def);
 if(def.diff==='hard') return hardDef(def,rem||elig);
 if(def.diff==='easy') return easyDef(def,elig);
 const s=[...elig].sort((a,b)=>b.v-a.v)[0];
 if(!canShieldS(def,s)) return {sword:s,mode:'health'};
 const {brk,dmgS,dmgH}=hitPreview(def,s);
 if(!brk) return {sword:s,mode:'shield'};
 if(dmgH-dmgS>=3||def.hp-dmgH<=0) return {sword:s,mode:'shield'};
 return {sword:s,mode:'health'};
}

/* ---- zorluk seviyeleri ---- */
const DIFFNAME={easy:'Kolay',normal:'Kolay',hard:'Normal',legend:'Zor',myth:'Efsanevi'}; // 1.7: eski Kolay kalktı; iç anahtarlar aynı, adlar bir basamak kaydı
const DIFFS=['normal','hard','legend','myth'];
const diffKey=p=>p.myth?'myth':p.legend?'legend':p.diff;
function easyPlay(p){
 let pick=aiChoosePlay(p);
 if(Math.random()<.3){const rest=p.hand.filter(c=>!pick.includes(c));if(rest.length){if(pick.length)pick.splice(Math.random()*pick.length|0,1);pick.push(rest[Math.random()*rest.length|0])}}
 return pick;
}
function easyDef(def,elig){
 const s=Math.random()<.6?[...elig].sort((a,b)=>b.v-a.v)[0]:elig[Math.random()*elig.length|0];
 const pv=hitPreview(def,s),can=pv.canShield;
 return {sword:s,mode:can&&(!pv.brk?Math.random()<.85:Math.random()<.4)?'shield':'health'};
}
// savunma planlayıcı: tüm sıralama ve seçimleri dener (kalkan delenler önce)
function perms(a){if(a.length<=1)return [a];const r=[];a.forEach((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).forEach(q=>r.push([x,...q])));return r}
let SHV=1.1;
function planDef(st,swords){
 const sw=swords.filter(s=>UQ(s)!=='agir'),ag=swords.filter(s=>UQ(s)==='agir');
 const pi=sw.filter(s=>SP(s)==='pierce'),ot=sw.filter(s=>SP(s)!=='pierce');
 const orders=[];perms(pi).forEach(a=>perms(ot).forEach(b=>perms(ag).forEach(c=>orders.push(a.concat(b,c)))));
 let best=null;
 for(const ord of orders){
  const n=ord.length;
  for(let m=0;m<(1<<n);m++){
   let hp=st.hp,ex=st.ex,sv=st.sv,raw=st.raw,top=st.top,dmg=0,broke=false,ok=true,red=st.red||0;
   for(let i=0;i<n;i++){
    const s=ord[i],useS=(m>>i)&1,att=owner(s),bonus=swordBonus(att,s),u=UQ(s);
    let d;
    if(useS){ if(!ex||(isFast(s)&&!st.ruz)||(u==='agir'&&sv<=5)){ok=false;break}
     let e=sv;if(u==='delici')e=Math.floor(e/2);if(fl(att).karaalev)e=Math.floor(e/2);
     d=Math.max(0,s.v+bonus-e);if(u==='kor')d=Math.max(TUNE.korMin,d);if(s.dbl)d=Math.floor(d*1.5);
     const ob=top!=null&&(STRICT_ORDER?s.v>=top:s.v>top);
     if(u==='mizrak'&&raw>1){raw--;sv--}
     if((ob||u==='parca')&&!st.dag){
      if(ob&&u!=='parca'&&st.kaya&&raw-3>=3){raw-=3;sv-=3;top=s.v}
      else{ex=false;sv=0;raw=0;top=null;broke=true}
     } else top=s.v;
    } else {d=s.v+bonus+(isRep(s)?REP_DMG:0);if(s.dbl)d=Math.floor(d*1.5)}
    const r=Math.min(red,d);red-=r;dmg+=d-r;
   }
   if(!ok) continue;
   const fv=ex?raw*SHV*(top==null?1:Math.max(0,top-1)/9):0;
   let cost=dmg-fv+(hp-dmg<=0?100:0);
   if(!best||cost<best.cost) best={cost,dmg,broke,first:{sword:ord[0],mode:(m&1)?'shield':'health'}};
  }
 }
 return best;
}
function defState(p){const t=topSword(p);return{hp:p.hp,ex:!!p.shield,sv:shieldVal(p),raw:shieldRaw(p),top:t?t.v:null,ruz:hasU(p,'ruzgar'),kaya:hasU(p,'kaya'),dag:!!fl(p).dag,red:p.redLeft||0}}
function hardDef(def,rem){return planDef(defState(def),rem).first}
function subsets(a,k){const r=[[]];for(const x of a){const L=r.length;for(let i=0;i<L;i++)if(r[i].length<k)r.push(r[i].concat([x]))}return r}
function evalPlay(p,set){
 const o=other(p);let sc=0;
 let ex=!!p.shield,sv=shieldVal(p),raw=shieldRaw(p),stack=p.shield?p.shield.swords.map(c=>c.v):[];const sb=M(p,'shieldBonus');
 const danger=p.hp<=12?1.5:p.hp<=20?1.2:1;
 const sh=set.filter(c=>c.type==='shield');
 for(const c of sh){
  if(!ex){sc+=c.v*1.6*danger;ex=true;sv=c.v+sb;raw=c.v}
  else if(raw+c.v<=SHIELD_MAX&&(c.plus||(p.shield&&p.shield.cards.length===1&&p.shield.cards[0].plus))&&raw===shieldRaw(p)){sc+=c.v*1.4*danger;sv+=c.v;raw+=c.v}
  else{sc+=((c.v+sb)-sv)*1.4*danger+(stack.length?2.5:0)-1;sv=c.v+sb;raw=c.v;stack.pop()}
 }
 for(const c of set.filter(c=>c.type==='heal')){const g=Math.max(0,Math.min(Math.ceil(c.v*M(p,'healMult')),p.maxHp-p.hp));sc+=g*(p.hp<=12?1.5:p.hp<=22?1:.45)-(g<c.v*.5?1.5:0)}
 for(const c of set.filter(c=>c.type==='hammer')){const n=Math.min(c.v+M(p,'hammerBonus'),stack.length);sc+=n?n*2.2+(stack.length&&stack[stack.length-1]<=4?1.5:0):-2;stack.splice(stack.length-n,n)}
 const sw=set.filter(c=>c.type==='sword');
 if(sw.length){const pl=planDef(defState(o),sw);sc+=pl.dmg+(pl.broke?4:0);if(pl.dmg>=o.hp)sc+=60;}
 return sc-set.length*.15;
}

/* ---- Efsanevi yapay zekâ: Monte Carlo ileri bakış ----
   Zor seviyenin en iyi K adayını alır; her aday için oyunu birkaç gün ileri (rakibin gizli kartları tahmin edilerek)
   defalarca oynatır ve ortalama sonucu en iyi olan hamleyi seçer. Gerçek oyun durumuna dokunmaz. */
const LEG={K:6,depth:3,minR:4,budget:()=>MOBIL?1100:700,simR:10,mS:12,iR:6,arms:3,iB:()=>MOBIL?700:400};
const MYTH={K:10,depth:4,minR:6,budget:()=>MOBIL?2200:1500,simR:16,mS:24,iR:10,arms:4,iB:()=>MOBIL?1300:800}; // ölçüm: Zor'a karşı Yeraltı'da %75 (taban %58), Gök'te %50 (taban %42)
const legP=p=>p.myth?MYTH:LEG;
function legClone(){const c=JSON.parse(JSON.stringify(G,(k,v)=>k==='par'||k==='rec'||k==='log'||k==='clk'||k==='hist'?undefined:v));c.log=[];c.par=null;c.rec=null;c.hist=null;c.clk=null;return c}
// ortak ileri oynatma: prep(me,op) bu günün hamlesini kurar; dönen puan bizim açımızdan
async function legRun(base,meIdx,seed,prep,depth){const real=G,realF=FAST,R0=Math.random,P0=PANEL,S0=soundOn,U0=UI;let sc=0;
 try{G=JSON.parse(base);FAST=true;soundOn=false;Math.random=rng32(seed);G.players.forEach(q=>{q.ctrl='ai';q.mix=null;q.legend=false;q.myth=false;if(q.diff==='easy'||q.diff==='normal')q.diff='hard'});
  const me=G.players[meIdx],op=G.players[1-meIdx];
  // gizli bilgiyi tahmin et: rakibin eli + destesi karıştırılıp yeniden dağıtılır, kendi destemiz karıştırılır
  if(op.played&&op.played.length){op.hand.push(...op.played);op.played=[]}
  const need=G.hs&&(op.hand.length+op.reserve.length)<=G.hs[op.idx]?drawN(op):0;
  const pool=shuffle([...op.hand,...op.deck]),hn=Math.min(pool.length,op.hand.length+need);op.hand=pool.slice(0,hn);op.deck=pool.slice(hn);shuffle(me.deck);
  if(me.played&&me.played.length){me.hand.push(...me.played);me.played=[]}
  await prep(me,op);
  if(!op.played.length){op.played=hardPlay(op);op.played.forEach(c=>removeFrom(op.hand,c))}
  G.cut=G.turn+depth;
  await resolveTurn();
  for(const q of G.players)if(q.hp<=0&&q.mod.feather&&!q.featherUsed){q.featherUsed=1;q.hp=5}
  if(me.hp>0&&op.hp>0)await loop();
  if(me.hp<=0&&op.hp<=0)sc=me.hp>op.hp?40:me.hp<op.hp?-40:0;else if(op.hp<=0)sc=60+me.hp*.5;else if(me.hp<=0)sc=-60-op.hp*.5;
  else sc=(me.hp-op.hp)+.35*(shieldVal(me)-shieldVal(op))+.3*(me.hand.length-op.hand.length);
 }catch(e){sc=0}finally{G=real;FAST=realF;Math.random=R0;PANEL=P0;soundOn=S0;UI=U0}
 return sc}
function legRoll(base,meIdx,cand,seed,P){return legRun(base,meIdx,seed,async(me)=>{
  me.played=cand.ids.map(id=>{const c=me.hand.find(x=>x.id===id);if(c)removeFrom(me.hand,c);return c}).filter(Boolean);me.armed=cand.arm||null},P.depth)}
/* Zor/Efsanevi: kart üçlüsü + hazırlanacak yetenek birlikte seçilir */
async function legendPlay(p){const P=legP(p);p._arm=null;
 const sets=subsets(p.hand,playMax(p)).map(set=>({set,v:evalPlay(p,set)})).sort((a,b)=>b.v-a.v);
 const C=[];const seen=new Set();for(const x of sets){const k=x.set.map(c=>c.id).sort().join(',');if(seen.has(k))continue;seen.add(k);C.push({set:x.set,ids:x.set.map(c=>c.id),arm:null,s:0,n:0});if(C.length>=P.K)break}
 const arms=p.hasAb?abList(p).filter(a=>a.kind==='reveal'&&p.ab[a.key]>0).map(a=>a.key):[];
 if(arms.length)C.slice(0,P.arms).forEach(c=>arms.forEach(k=>C.push({set:c.set,ids:c.ids,arm:k,s:0,n:0})));
 if(C.length<=1)return C.length?C[0].set:[];
 const base=JSON.stringify(legClone()),t0=performance.now(),FA=FAST;let round=0,act=C;
 const sd0=(Math.random()*1e9)|0;
 while(true){for(const c of act){c.s+=await legRoll(base,p.idx,c,sd0+round*7919,P);c.n++}round++;
  // ardışık eleme: zayıf adaylar erkenden bırakılır, kalan süre iyilere harcanır
  if(round===P.minR&&act.length>6){act=[...act].sort((a,b)=>b.s/b.n-a.s/a.n).slice(0,Math.max(6,Math.ceil(act.length/2)))}
  if(FA){if(round>=P.simR)break}else{const el=performance.now()-t0;if((round>=P.minR&&el>P.budget())||(round>=2&&el>P.budget()*2.5))break;await rawSleep(0)}
  if(round>=40)break}
 act.forEach(c=>{c.f=c.s/c.n+.05*evalPlay(p,c.set)});act.sort((a,b)=>b.f-a.f);p._arm=act[0].arm;return act[0].set}
/* Zor/Efsanevi: anlık yetenek — "şimdi kullan" ile "kullanma" ileri oynatılarak karşılaştırılır */
async function legendInstants(p){const P=legP(p);
 for(let guard=0;guard<4;guard++){
  const ready=abList(p).filter(a=>a.kind==='instant'&&p.ab[a.key]>0&&abReady(p,a.key)).map(a=>a.key);if(!ready.length)return;
  const base=JSON.stringify(legClone()),sd0=(Math.random()*1e9)|0,res={none:0},t0=performance.now();let n=P.iR;ready.forEach(k=>res[k]=0);
  for(let r=0;r<P.iR;r++){const sd=sd0+r*104729;
   res.none+=await legRun(base,p.idx,sd,async me=>{me.played=hardPlay(me);me.played.forEach(c=>removeFrom(me.hand,c))},P.depth);
   for(const k of ready)res[k]+=await legRun(base,p.idx,sd,async me=>{await useInstant(me,k);me.played=hardPlay(me);me.played.forEach(c=>removeFrom(me.hand,c))},P.depth);
   if(!FAST){await rawSleep(0);if(r>=1&&performance.now()-t0>P.iB()){n=r+1;break}}}
  let bk=null,bv=res.none/n+.8; // kullanmanın belirgin bir getirisi olmalı (hak boşa gitmesin)
  for(const k of ready){const v=res[k]/n;if(v>bv){bv=v;bk=k}}
  if(!bk)return;
  await useInstant(p,bk);await update(250)}}
/* Zor/Efsanevi: eli düzenleme — birkaç ıskarta/rezerve planı, desteden gelebilecek kartlar rastgele çekilerek denenir */
function legendManage(p){const P=legP(p),room=resMax(p)-p.reserve.length,H=[...p.hand];
 const score=c=>aiScore(p,c),srt=[...H].sort((a,b)=>score(a)-score(b));
 const plans=[{dis:[],res:[]}],key=pl=>pl.dis.slice().sort()+'|'+pl.res.slice().sort(),seen=new Set([key(plans[0])]);
 const add=(dis,res)=>{if(dis.length+res.length>MAX_SWAP||res.length>room)return;const pl={dis:dis.map(c=>c.id),res:res.map(c=>c.id)};const k=key(pl);if(!seen.has(k)){seen.add(k);plans.push(pl)}};
 for(let k=1;k<=Math.min(MAX_SWAP,srt.length);k++)add(srt.slice(0,k),[]);
 srt.slice(0,5).forEach(c=>add([c],[]));
 for(let a=0;a<Math.min(5,srt.length);a++)for(let b=a+1;b<Math.min(5,srt.length);b++)add([srt[a],srt[b]],[]);
 const keepers=H.filter(c=>c.type==='heal'||(c.type==='shield'&&p.shield&&c.v<=shieldVal(p))||(c.type==='hammer'&&!(p.shield&&p.shield.swords.length)));
 keepers.forEach(c=>{add([],[c]);srt.slice(0,2).filter(x=>x!==c).forEach(x=>add([x],[c]))});
 if(plans.length===1)return plans[0];
 const pool=[...p.deck];const rng=Math.random;
 const val=hand=>{let b=-1e9,bs=null;for(const set of subsets(hand,playMax(p))){const v=evalPlay(p,set);if(v>b){b=v;bs=set}}
  const left=hand.filter(c=>!bs.includes(c));return b+.3*left.reduce((a,c)=>a+score(c),0)};
 let best=plans[0],bv=-1e9;
 for(const pl of plans){let tot=0;const n=pl.dis.length+pl.res.length,keep=H.filter(c=>!pl.dis.includes(c.id)&&!pl.res.includes(c.id));
  const resV=pl.res.reduce((a,id)=>{const c=H.find(x=>x.id===id);return a+.55*score(c)},0);
  for(let r=0;r<P.mS;r++){const dr=[];if(n){const q=pool.slice();for(let i=0;i<n&&q.length;i++)dr.push(q.splice(rng()*q.length|0,1)[0])}tot+=val(keep.concat(dr))}
  const v=tot/P.mS+resV-n*.05;if(v>bv){bv=v;best=pl}}
 return best}
function hardPlay(p){
 let best=[],bs=-1e9;
 for(const set of subsets(p.hand,playMax(p))){const v=evalPlay(p,set);if(v>bs){bs=v;best=set}}
 return best;
}
/* ---- yetenekler ---- */
async function banner(p,key){
 const a=ABALL.find(x=>x.key===key);
 log(`✨ ${pname(p)} <b>${a.name}</b> yeteneğini kullandı.`);G.st.abUsed[p.idx][key]=true;abQuip(p,key);
 {const at=G.st.abTurn[p.idx];if(at.t!==G.turn){at.t=G.turn;at.k={}}at.k[key]=1;if(p.ctrl==='human'&&Object.keys(at.k).length>=3)grant('abstorm')}
 if(FAST) return;
 (p.fac||p.side)==='red'?sfx.abRed():sfx.abBlue();
 {const k=AB_SND[key];if(k&&sfx[k])setTimeout(()=>sfx[k](),250)}
 abFx(p,key);$('#banner').style.top=OPT.vfx===false||ANK()?'':p.idx===G.me?'718px':'36px'; // ortası efekte kalsın
 $('#banner').innerHTML=`<div class="bx ${p.fac||p.side}"><div class="pic" style="background-image:url(&quot;${charPic(p.charId)}&quot;)"></div><div class="ab ${p.fac||p.side}" style="width:84px;height:84px">${AB_SVG[key]}</div><div><h2 class="gold">${a.name}</h2><p>${a.desc}</p></div></div>`;
 const bx=$('#banner .bx');bx.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.05)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:450,easing:'ease-out'});
 await sleep(1500);
 await bx.animate([{opacity:1},{opacity:0,transform:'scale(.95)'}],{duration:300,fill:'forwards'}).finished.catch(()=>{});
 $('#banner').innerHTML='';$('#banner').style.top='';
}
function abReady(p,key){const o=other(p);
 switch(key){case 'pact':return p.hp>AB_CFG.pactCost;case 'moon':case 'savur':return !!topSword(p);case 'deri':return !!topSword(p);
  case 'kemik':return !!o.shield;case 'sadak':return p.discard.some(c=>c.type==='sword');case 'doven':return p.hand.some(c=>c.type==='sword'&&c.v<10);
  case 'kemgoz':return o.hand.length>0;case 'yolu':return p.deck.length+p.discard.length>0;default:return true}}
async function chooseCard(p,cards,title,aiPick){
 if(!cards.length) return null;
 if(p.ctrl!=='human'||FAST) return aiPick(cards);
 setPanel(title,'Bir kart seç:',cards.map((c,i)=>({act:'pick-'+i,label:cdesc(c)})));render();
 while(true){const r=await waitAct();if(r.act&&r.act.startsWith('pick-'))return cards[+r.act.slice(5)]}
}
// iyileşme en fazla maxHp'ye (39) çıkarır; 39'dan yüksek canla başlayan senaryo rakibinin canını düşürmez
const canEk=(p,n)=>Math.max(p.hp,Math.min(p.maxHp,p.hp+n));
function healP(p,n){const b=p.hp;p.hp=canEk(p,n);const g=p.hp-b;G.st.healed[p.idx]+=g;if(!FAST&&g>0){floatText(hpEl(p),'+'+g,'heal');sfx.heal();if(g>=3)quip(p,'s')}return g}
function applyReveal(p,key){const o=other(p),mine=p.played.filter(c=>c.type==='sword');
 const big=[...mine].sort((a,b)=>b.v-a.v)[0];
 switch(key){
  case 'isik':{const sw=o.played.filter(c=>c.type==='sword').sort((a,b)=>a.v-b.v)[0];if(sw){if(p.ctrl==='human'&&sw.v>=7)grant('harac7');removeFrom(o.played,sw);o.discard.push(sw);log(`✨ Işık Perdesi ${ek(o.name,'in')} ${sw.v} kılıcını etkisiz kıldı.`)}break}
  case 'harac':{const c=[...o.played].sort((a,b)=>a.v-b.v)[0];if(c){if(p.ctrl==='human'&&c.v>=7)grant('harac7');removeFrom(o.played,c);o.out.push(c);log(`👑 Haraç ${ek(o.name,'in')} ${cdesc(c)} kartını oyun dışına çıkardı.`)}break}
  case 'ters':G.nosp[o.idx]=true;log(`🌬 Ters Esinti: ${ek(o.name,'in')} kılıç özellikleri bugün geçersiz.`);break;
  case 'dalis':if(mine.length===1){mine[0].tb=(mine[0].tb||0)+4;log(`🦅 Dalış: tek kılıç +4.`)}break;
  case 'dag':fl(p).dag=true;break;
  case 'tutulma':fl(o).noHeal=true;break;
  case 'kanemme':fl(o).halfHeal=true;break;
  case 'gunisigi':p.tBonus=(p.tBonus||0)+2;break;
  case 'kusursuz':if(big){big.tFast=true;big.tb=(big.tb||0)+2;log(`🏹 Kusursuz Atış: ${big.v} kılıcı kalkanla karşılanamaz.`)}break;
  case 'duvar':fl(p).duvar=mine.length;break;
  case 'zehir':fl(p).zehir=true;break;
  case 'ugur':fl(o).ugur=true;break;
  case 'karaalev':fl(p).karaalev=true;break;
  case 'kzirh':p.redLeft=3;break;
  case 'kahir':if(big){big.dbl=true;log(`🪓 Kahır: ${big.v} kılıcının hasarı 1,5 katına çıkacak.`)}break;
 }
}
async function useInstant(p,key){
 abSpend(p,key);
 await banner(p,key);
 const o=other(p);
 switch(key){
  case 'yolu':{const top=[];for(let i=0;i<3;i++){if(!p.deck.length){if(!p.discard.length)break;p.deck=shuffle(p.discard.splice(0))}top.push(p.deck.pop())}
   const c=await chooseCard(p,top,'Yıldız Yolu',cs=>[...cs].sort((a,b)=>aiScore(p,b)-aiScore(p,a))[0]);
   if(c){removeFrom(top,c);p.hand.push(c)}top.reverse().forEach(x=>p.deck.push(x));p.deck=shuffle(p.deck);log(`✨ Yıldız Yolu: kalan kartlar desteye döndü ve deste karıştırıldı.`);if(!FAST){sfx.shuffle();await update(400)}break}
  case 'savur':{const t=topSword(p);if(t){p.shield.swords.pop();owner(t).hand.push(t);log(`🌬 ${t.v} kılıcı ${ek(owner(t).name,'in')} eline geri savruldu.`)}break}
  case 'kgoz':{await drawOne(p);await drawOne(p);await update(250);const c=await chooseCard(p,[...p.hand],'Kartal Gözü: ıskartaya atılacak kart',cs=>[...cs].sort((a,b)=>aiScore(p,a)-aiScore(p,b))[0]);if(c){removeFrom(p.hand,c);p.discard.push(c)}break}
  case 'kut':healP(p,p.hp<=15?6:3);break;
  case 'dolunay':healP(p,2);p.dl=2;break;
  case 'safak':healP(p,3);await drawOne(p);break;
  case 'sadak':{const c=await chooseCard(p,p.discard.filter(c=>c.type==='sword'),'Sadak: eline alınacak kılıç',cs=>[...cs].sort((a,b)=>b.v-a.v)[0]);if(c){removeFrom(p.discard,c);p.hand.push(c)}break}
  case 'nara':p.extraPlay=(p.extraPlay||0)+1;break;
  case 'ordu':p.extraPlay=(p.extraPlay||0)+1;await drawOne(p);await drawOne(p);break;
  case 'doven':{const c=await chooseHand(p,p.hand.filter(c=>c.type==='sword'&&c.v<10),'Demir Döven','Bir kılıç kartı seç: elindeki parlayan kılıçlardan birine tıkla. Değeri bu oyun boyunca +2 olur.',cs=>[...cs].sort((a,b)=>b.v-a.v)[0]);if(c){c.v=Math.min(10,c.v+2);log(`⚒ Demir Döven: kılıç ${c.v} oldu.`)}break}
  case 'ors':if(!p.shield){p.shield={cards:[{id:p.side[0]+'v'+(CID++),side:p.side,fac:p.fac,type:'shield',v:4,sp:null,plus:false,virtual:true}],swords:[]}}else{const n=Math.min(2,SHIELD_MAX-shieldRaw(p));p.shield.cards[0].dv=(p.shield.cards[0].dv||0)+n}log(`⚒ Örs: ${ek(pname(p),'in')} kalkanı ${shieldVal(p)}.`);break;
  case 'deri':{const sw=p.shield?p.shield.swords.splice(0):[];sw.forEach(x=>sendAway(x,false));log(`🐍 Deri Değiştirme: ${sw.length} kılıç kalkandan döküldü.`);break}
  case 'kemgoz':{const busy=new Set(o.ctrl==='human'&&UI.player===o?[...(UI.playSel||[]),...Object.keys(UI.marks||{})]:[]),L=o.hand.filter(x=>!busy.has(x.id)),c=L[Math.random()*L.length|0];if(c){removeFrom(o.hand,c);o.discard.push(c);log(`👁 Kem Göz ${ek(o.name,'in')} ${cdesc(c)} kartını ıskartaya yolladı.`)}break}
  case 'kul':damage(o,4);G.st.taken[o.idx]+=4;damage(p,p.shield?0:2);if(!p.shield)G.st.taken[p.idx]+=2;log(`🔥 Kül Fırtınası!`);break;
  case 'yarasa':damage(o,2);G.st.dealt[p.idx]+=2;G.st.taken[o.idx]+=2;if(!FAST)clawFx(o);break;
  case 'kemik':if(o.shield){breakShield(o);log(`🦴 Kemik Kırma: ${ek(o.name,'in')} kalkanı kırıldı!`)}break;
  case 'solen':healP(p,3);p.tBonus=(p.tBonus||0)+1;break;
 }
 if(!FAST){render();await update(350)}
 if(key==='pact'){
  p.hp-=AB_CFG.pactCost; if(!FAST){render();floatText(hpEl(p),'-'+AB_CFG.pactCost,'dmg')}
  for(let i=0;i<AB_CFG.pactDraw;i++){await drawOne(p);await update(250)}
 }
 if(key==='moon'){
  const b=p.hp;p.hp=canEk(p,AB_CFG.moonHeal);
  for(let i=0;i<AB_CFG.moonRemove;i++){const t=topSword(p);if(t){p.shield.swords.pop();sendAway(t,true);log(`${pname(p)} kalkanından ${t.v} kılıcını kaldırdı.`)}}
  await update(450); if(!FAST){floatText(hpEl(p),'+'+(p.hp-b),'heal');ringFx(portraitEl(p))}
 }
}

const AB_SND={kgoz:'eagle',dolunay:'wolf',kusursuz:'arrow',kemik:'bone',yarasa:'bat'};
async function abConfirm(p,a){if(p.ctrl!=='human'||FAST)return true;
 const d=document.createElement('div');d.className='abconf';
 d.innerHTML=`<div class="box panelbox"><div class="ab ${p.fac||p.side}" style="width:86px;height:86px">${AB_SVG[a.key]}</div><h2 class="gold">${a.name}</h2><div class="abk">• ${abKind(a)}</div>
  <p>${a.desc}</p><div class="abu">${abKindTip(a)} Kalan hak: ${p.ab[a.key]}/${a.uses}</div><div class="q">Bu yeteneği kullanmak istiyor musun?</div>
  <div class="bt"><button class="btn red" data-act="abc-yes">Evet, kullan</button><button class="btn ghost" data-act="abc-no">Hayır</button></div></div>`;
 $('#stage').appendChild(d);sfx.reveal&&sfx.reveal();
 try{while(true){const r=await waitAct();if(r.act==='abc-yes')return true;if(r.act==='abc-no')return false}}finally{d.remove()}}
async function chooseHand(p,cards,title,msg,aiPick){if(!cards.length)return null;if(p.ctrl!=='human'||FAST)return aiPick(cards);
 const prev=UI;UI={mode:'pickhand',ids:cards.map(c=>c.id),player:p};setPanel(title,msg);render();
 try{while(true){const r=await waitAct();if(r.cid&&UI.ids.includes(r.cid))return cards.find(c=>c.id===r.cid)}}finally{UI=prev.mode==='play'?prev:{};UI=prev;render()}}
async function whisperShow(opp){const ids=(G.whisp||[]).filter(id=>opp.hand.some(c=>c.id===id));if(!ids.length)return;if(PHFX){PHFX.remove();PHFX=null} // büyük başlık kartların ardında kalmasın
 const cs=ids.map(id=>opp.hand.find(c=>c.id===id));const d=document.createElement('div');d.className='whispop';
 d.innerHTML=`<div class="wh">Albastı fısıldıyor: <b>${opp.name}</b> elinde bunları tutuyor</div><div class="wcs">${cs.map((c,i)=>`<div class="wc" style="animation-delay:${i*.18}s">${cardHTML(c,{face:true})}</div>`).join('')}</div><button class="btn" data-act="whisp-ok">Tamam</button>`;
 $('#stage').appendChild(d);
 try{while(true){const r=await waitAct();if(r.act==='whisp-ok')break}}finally{d.classList.add('back');await rawSleep(600);d.remove()}}
async function poisonFx(p){const el=portraitEl(p);if(!el)return;sfx.poison&&sfx.poison();el.classList.add('poisoned');floatText(hpEl(p),'-1','dmg');await sleep(900);el.classList.remove('poisoned')}
function clawFx(p){const el=portraitEl(p);if(!el)return;sfx.bat&&sfx.bat();const r=rectOf(el);const c=document.createElement('div');c.className='clawfx';c.style.left=r.x+'px';c.style.top=r.y+'px';c.style.width=r.w+'px';c.style.height=r.h+'px';
 c.innerHTML='<svg viewBox="0 0 100 100"><path d="M22 14 Q40 50 30 88"/><path d="M42 10 Q58 50 50 90"/><path d="M62 12 Q76 50 70 86"/></svg>';$('#stage').appendChild(c);setTimeout(()=>c.remove(),1400)}

/* ---- 1.3.0: düşük sağlık nabzı, taraf ışığı, düşünme çemberi ---- */
let LOWT=null,LOWN=0;
function lowCheck(){const st=$('#stage');if(!st)return;let o=$('#lowhp');if(!o){o=document.createElement('div');o.id='lowhp';st.appendChild(o)}
 const me=G&&G.players?G.players.find(p=>p.ctrl==='human'&&isViewer(p)):null;
 const hv=me?(DISP[me.idx]!=null?DISP[me.idx]:me.hp):99;
 const on=!!(me&&!G.endShown&&!FAST&&hv>0&&hv<=8&&$('#menu').classList.contains('hidden')&&!(G.cfg&&G.cfg.kind==='tut'));
 if(on===o.classList.contains('on'))return;o.classList.toggle('on',on);
 if(on){LOWN=0;vib('g60');sfx.heart&&sfx.heart();clearInterval(LOWT);LOWT=setInterval(()=>{if(!$('#lowhp')||!$('#lowhp').classList.contains('on')){clearInterval(LOWT);LOWT=null;return}sfx.heart&&sfx.heart();if(++LOWN%4===0)vib('30')},1100)}
 else{clearInterval(LOWT);LOWT=null}}
function setTint(side){const st=$('#stage');if(!st)return;let t=$('#tintfx');if(!t||t.parentElement!==st){if(t)t.remove();t=document.createElement('div');t.id='tintfx';st.appendChild(t)}
 t.className=(side&&!FAST&&OPT.vfx!==false)?side:''}
let RINGS={};
function ringSVG(){let t='';const N=29;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,x=380+Math.cos(a)*330,y=380+Math.sin(a)*330;t+=`<image href="${ART['rn'+String(i).padStart(2,'0')]}" x="${x-24}" y="${y-24}" width="48" height="48" transform="rotate(${a*180/Math.PI+90} ${x} ${y})"/>`}
 return `<svg viewBox="0 0 760 760"><defs><linearGradient id="thg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a3a"/><stop offset=".5" stop-color="#f3d58a"/><stop offset="1" stop-color="#5aa8ff"/></linearGradient></defs><circle cx="380" cy="380" r="372" fill="none" stroke="url(#thg)" stroke-width="10"/><circle cx="380" cy="380" r="290" fill="none" stroke="url(#thg)" stroke-width="5" stroke-opacity=".7"/><g>${t}</g></svg>`}
function thinkRing(p,on){if(!p)return;const k=p.idx;let r=RINGS[k];
 if(!on||FAST){if(r){r.el.classList.remove('on');clearInterval(r.iv);const el=r.el;setTimeout(()=>el.remove(),450);delete RINGS[k]}return}
 if(r)return;const el=document.createElement('div');el.className='thring';el.innerHTML=ringSVG();$('#stage').appendChild(el);
 const place=()=>{const pe=portraitEl(p);if(!pe){el.style.display='none';return}el.style.display='';const q=rectOf(pe),d=q.w*1.5;el.style.left=(q.x+q.w/2)+'px';el.style.top=(q.y+q.h/2)+'px';el.style.width=d+'px';el.style.height=d+'px'};
 place();requestAnimationFrame(()=>el.classList.add('on'));RINGS[k]={el,iv:setInterval(place,400)}}
function thinkRingsOff(){Object.keys(RINGS).forEach(k=>{const r=RINGS[k];clearInterval(r.iv);r.el.remove();delete RINGS[k]})}
/* ---- eşzamanlı oynama: bilgisayar kartlarını çekip düzenlerken oyuncu da hamlesini yapar ---- */
async function parTurn(hu,ai){let hDone;G.par={done:false,hp:new Promise(r=>hDone=r),thinking:false};let aiErr=null;
 clkSet(ai,true);const aiP=(async()=>{try{await aiTurn(ai)}catch(e){aiErr=e}finally{clkSet(ai,false);G.par&&(G.par.aiDone=true);aiBadge(ai,false)}})();
 try{clkSet(hu,true);await humanTurn(hu)}finally{clkSet(hu,false);G.par.done=true;hDone()}
 if(!G.par.aiDone){setPanel('Rakip düşünüyor…',`${pname(ai)} hamlesini düşünüyor. Kartları birazdan açılacak.`);setTint(ai.side);thinkRing(ai,true)}
 try{await aiP}finally{thinkRing(ai,false)}G.par=null;if(aiErr)throw aiErr}
async function thinkWait(p,ms){aiBadge(p,true);const t0=performance.now();while(performance.now()-t0<ms){await sleep(250);if(G.par&&G.par.done){const el=$('#thinkb');if(el)el.textContent='düşünüyor…'}}aiBadge(p,false)}
function aiBadge(p,on){thinkRing(p,on);let el=$('#thinkb');if(!on){if(el)el.remove();return}if(!el){el=document.createElement('div');el.id='thinkb';el.textContent='düşünüyor…';const pe=portraitEl(p);if(!pe)return;const r=rectOf(pe);el.style.left=(r.x+r.w/2)+'px';el.style.top=(pe.closest&&pe.closest('.olf')?r.y+r.h*.7:r.y+r.h+2)+'px';$('#stage').appendChild(el)}}
/* ---- çevrimiçi aksilikler: bağlantı kopması, maçı terk ---- */
function onlineLeaveCheck(){const me=G.players[G.me],op=other(me);if(G.leftChk||op.hp>=8||op.hp<=0||me.hp<=0)return;G.leftChk=true;
 if(Math.random()<.10){G.flag=op;G.flagMsg=`${G.cfg.nick&&G.cfg.nick[op.side]||op.name} maçı terk etti.`;log(`🚪 ${G.flagMsg}`);throw new Abort()}}
async function onlineHiccup(){if(G.dcTurn==null)G.dcTurn=Math.random()<.05?2+(Math.random()*7|0):-1;if(G.turn!==G.dcTurn)return;
 const op=other(G.players[G.me]),nk=G.cfg.nick&&G.cfg.nick[op.side]||op.name,back=Math.random()<.75,at=1+(Math.random()*9|0);
 const d=document.createElement('div');d.className='dcbox';d.innerHTML=`<div class="box panelbox"><div class="dci">⚠</div><h2 class="gold">Rakibin bağlantısı koptu</h2><p><b>${esc(nk)}</b> yeniden bağlanmaya çalışıyor…</p><div class="dcn" id="dcn">10</div><div class="dct">Süre dolarsa maçı sen kazanırsın.</div></div>`;
 $('#stage').appendChild(d);sfx.lose&&sfx.lose();
 try{for(let n=10;n>0;n--){$('#dcn').textContent=n;await rawSleep(1000);if(ABORT)throw new Abort();
   if(back&&10-n+1>=at){d.querySelector('h2').textContent='Rakip yeniden bağlandı';d.querySelector('p').innerHTML=`<b>${esc(nk)}</b> oyuna geri döndü. Maç devam ediyor.`;d.querySelector('.dct').textContent='';$('#dcn').textContent='✓';sfx.reveal&&sfx.reveal();await rawSleep(1400);return}}
 }finally{d.remove()}
 G.flag=op;G.flagMsg=`${nk} ile bağlantı koptu.`;log(`📡 ${G.flagMsg}`);throw new Abort()}
/* ---- çözümleme ---- */
async function resolveTurn(){
 if(G.mode==='hot'){G.viewer=null}
 setPanel('Kartlar Açılıyor!','Her iki tarafın kartları aynı anda açılıyor…');setTint(null);thinkRingsOff();dayPhase('aksam');
 G.revealed=true; for(const p of G.players)if(p.played.some(c=>UQ(c)==='yada')){fl(other(p)).yada=true;log(`⛈ Yada Taşı: ${pname(other(p))} bugün yarı iyileşir.`)} sfx.reveal(); await update(700);if(!FAST&&foilShow())await sleep(850);
 if(G.turn===1&&!G.emoHi){G.emoHi=true;if(Math.random()<.5)emoAI('bolsans',900)}
 for(const p of G.players)if(p.played.some(c=>c.u&&UNQ[c.u]&&UNQ[c.u].god===p.charId)){quip(p,'oz');break}
 await sleep(400);
 await tutSay('reveal');
 G.tdmg=[0,0];
 for(const p of G.players) for(const c of p.played){delete c.tb;delete c.tFast;delete c.dbl}
 G.nosp=[false,false];G.hpHit=[false,false];
 for(const p of G.players) if(p.armed){abSpend(p,p.armed);await banner(p,p.armed);applyReveal(p,p.armed);render()}
 const KU=G.cfg.xm==='kurultay';
 for(const [type,title] of KU?[]:[['shield','Kalkanlar'],['heal','Sağlık'],['hammer','Çekiçler']]){
  if(G.players.some(p=>p.played.some(x=>x.type===type))) await tutSay('phase-'+type);
  for(const p of G.players){
   for(const c of p.played.filter(x=>x.type===type)){
    await emblem(c);
    setPanel(title,`${pname(p)}: ${cdesc(c)}`);
    if(type==='shield') await resolveShield(p,c);
    if(type==='heal') await resolveHeal(p,c);
    if(type==='hammer') await resolveHammer(p,c);
    await sleep(250);
   }
  }
 }
 for(const p of G.players) if(fl(p).duvar&&p.shield){const n=Math.min(fl(p).duvar,SHIELD_MAX-shieldRaw(p));if(n>0){p.shield.cards[0].dv=(p.shield.cards[0].dv||0)+n;log(`🛡 ${ek(pname(p),'in')} Kalkan Duvarı: kalkan +${n} → ${shieldVal(p)}.`);await update(400)}}
 for(const p of G.players) if(p.armed==='veil'){
  const o=other(p),sw=o.played.filter(x=>x.type==='sword').sort((a,b)=>b.v-a.v)[0];
  if(sw){ if(!FAST){const el=document.querySelector(`#stage [data-cid="${sw.id}"]`);burst(el,'spark',24);sfx.abBlue()}
   G.st.veilMax[p.idx]=Math.max(G.st.veilMax[p.idx],sw.v);removeFrom(o.played,sw);o.discard.push(sw);log(`${ek(pname(p),'in')} Gök Perdesi ${ek(o.name,'in')} ${sw.v} kılıcını etkisiz kıldı.`);await update(600)}
 }
 dayPhase('gece');
 if(KU) await resolveKurultay();
 else for(const def of G.players){
  const att=other(def);const sw=att.played.filter(x=>x.type==='sword');
  if(sw.length){ await tutSay('def-start',{def}); await defend(def,att,sw); }
 }
 for(const p of G.players) if(fl(p).zehir&&G.hpHit&&G.hpHit[p.idx]){const o=other(p);o.pz=(o.pz||0)+3;log(`🐍 ${pname(o)} zehirlendi: sonraki 3 gün başında 1'er hasar.`)}
 for(const p of G.players) if(p.armed==='harvest'){
  const g=Math.ceil(G.tdmg[p.idx]*(G.cfg&&G.cfg.mode==='asym'?AB_CFG.harvestFracAsym:AB_CFG.harvestFrac)),b=p.hp;p.hp=canEk(p,g);
  G.st.healed[p.idx]+=p.hp-b;G.st.harvestMax[p.idx]=Math.max(G.st.harvestMax[p.idx],p.hp-b);
  log(`${pname(p)} Ruh Hasadı ile ${p.hp-b} sağlık kazandı.`);
  if(!FAST){sfx.heal();render();floatText(hpEl(p),'+'+(p.hp-b),'heal');ringFx(portraitEl(p));await sleep(700)}
 }
 for(const p of G.players)if(p.shield)for(const c of p.shield.cards)if(c.u==='bengu'&&(c.gr||0)<3&&shieldRaw(p)<SHIELD_MAX){c.gr=(c.gr||0)+1;c.dv=(c.dv||0)+1;log(`🗿 Bengü Taş güçlendi: ${ek(pname(p),'in')} kalkanı ${shieldVal(p)}.`)}
 G.lastDmg=[...G.tdmg];G.tdmg.forEach((d,i)=>G.st.maxTurn[i]=Math.max(G.st.maxTurn[i],d));
 G.players.forEach(p=>{p.armed=null;p.fl={};p.tBonus=0;p.extraPlay=0;p.redLeft=0});G.nosp=[false,false];
 G.revealed=false; if(G.mode!=='hot') G.viewer=G.me; UI={}; render();
}
async function resolveShield(p,c){
 removeFrom(p.played,c);
 c.dv=0;c.gr=0;c.refl=false;if(fl(p).ugur){c.dv=-Math.min(2,c.v-1);log(`👁 Uğursuzluk: ${ek(pname(p),'in')} kalkanı ${cv(c)} değerle giriyor.`)}
 if(!p.shield){p.shield={cards:[c],swords:[]};log(`${pname(p)} ${c.v} değerinde kalkan kurdu.`);await kartFx(p,c,'kur');sfx.shieldUp();await update(500);burst(shieldEl(p));return}
 const sv=shieldVal(p);
 const canComb=p.shield.cards.length===1&&canComb2(c,p.shield.cards[0])&&shieldRaw(p)+cv(c)<=SHIELD_MAX;
 let choice='replace';
 if(canComb){
  if(p.ctrl==='ai') choice='combine';
  else{
   if(G.mode==='hot') G.viewer=null;
   setPanel('Kalkan Kararı',`${pname(p)}: Yeni kalkan (${cdesc(c)}) mevcut kalkanla (<b>${sv}</b>) birleştirilebilir.<br>Birleştir: toplam <b>${sv+c.v}</b>, üstteki kılıçlar kalır.<br>Değiştir: kalkan <b>${c.v}</b> olur, eski kalkan ıskartaya gider ve en üstteki rakip kılıç kaldırılır.`,
    [{act:'combine',label:`🔗 Birleştir (${sv+c.v})`},{act:'replace',label:`🔁 Değiştir (${c.v})`}]);
   p.played.push(c);render();
   while(true){const r=await waitAct();if(r.act==='combine'||r.act==='replace'){choice=r.act;break}}
   removeFrom(p.played,c);
  }
 }
 if(choice==='combine'){p.shield.cards.push(c);if(p.ctrl==='human'&&shieldRaw(p)>=10)grant('shield10');log(`${pname(p)} kalkanlarını birleştirdi → ${shieldVal(p)}.`);await kartFx(p,c,'zincirle');sfx.shieldUp();await update(500);burst(shieldEl(p));return}
 // değiştir
 const old=p.shield.cards, sw=p.shield.swords;
 old.forEach(o=>{o.dv=0;(o.virtual?p.out:p.discard).push(o)});
 const top=sw.pop();
 let msg=`${pname(p)} kalkanını ${c.v} değerindeki kalkanla değiştirdi (eski kalkan ıskartaya).`;
 if(top){sendAway(top,false);msg+=` Üstteki ${top.v} kılıcı kaldırıldı.`}
 p.shield={cards:[c],swords:KEEP_STACK_ON_REPLACE?sw:[]};
 if(!KEEP_STACK_ON_REPLACE) sw.forEach(s=>sendAway(s,false));
 log(msg);await kartFx(p,c,'kur');sfx.shieldUp();await update(550);burst(shieldEl(p));
}
function sendAway(s,hammered){ // kılıcı sahibine geri gönder
 const o=owner(s);
 if(hammered||SP(s)==='lethal') o.out.push(s); else o.discard.push(s);
}
async function resolveHeal(p,c){
 removeFrom(p.played,c);p.out.push(c);
 const hm=fl(p).noHeal?0:fl(p).yada?.5:fl(p).halfHeal?.5:1;
 const before=p.hp;p.hp=canEk(p,Math.ceil(c.v*M(p,'healMult')*hm));const g=p.hp-before;
 if(hm<1) log(`${ek(pname(p),'in')} sağlık kartı ${hm?'yarı etkili':'etkisiz'} kaldı.`);
 if(c.u==='aysuyu'){const t=topSword(p);if(t){p.shield.swords.pop();sendAway(t,false);log(`🌙 Ay Suyu ${ek(pname(p),'in')} kalkanından ${t.v} kılıcını kaldırdı.`)}}
 G.st.healed[p.idx]+=g;
 log(`${pname(p)} ${g} sağlık kazandı (${before} → ${p.hp}).`);
 if(g>0)await kartFx(p,c,'sifa');sfx.heal();await update(450);floatText(hpEl(p),'+'+g,'heal');ringFx(portraitEl(p));
 if(c.u==='turna'&&p.hp<G.players[1-p.idx].hp){const n=p.hand.length;await drawOne(p);if(p.hand.length>n)log(`🪶 Turna Tüyü: ${pname(p)} 1 kart çekti.`)}
}
async function resolveHammer(p,c){
 removeFrom(p.played,c);p.out.push(c);
 const st=p.shield?p.shield.swords:[];const rem=[];
 const hn=c.v+M(p,'hammerBonus');for(let i=0;i<hn&&st.length;i++){const s=st.pop();rem.push(s);sendAway(s,true)}
 if(rem.length>=3) G.st.hammer3[p.idx]=true;
 {const h=G.st.hamTurn[p.idx];if(h.t!==G.turn){h.t=G.turn;h.n=0;h.c=0}h.c++;h.n+=rem.length;if(p.ctrl==='human'&&h.c>=2&&h.n>=4)grant('dhammer')}
 if(rem.length) log(`${pname(p)} çekiçle kalkanından ${rem.length} kılıç kaldırdı (${rem.map(s=>s.v).join(', ')}) — oyun dışı.`);
 else log(`${pname(p)} çekiç kullandı ama kalkanında kılıç yoktu.`);
 await kartFx(p,c,'cekic',rem.length);sfx.hammer();shake();await update(500);if(rem.length)burst(shieldEl(p),'spark',14);
}
async function defend(def,att,swords){
 let rem=[...swords],auto=def.ctrl==='ai';
 for(const s of swords) if(UQ(s)==='asker') s.tb=(s.tb||0)+swords.length-1;
 while(rem.length){
  const pool=rem.some(s=>UQ(s)!=='agir')?rem.filter(s=>UQ(s)!=='agir'):rem;
  const elig=pool.some(s=>SP(s)==='pierce')?pool.filter(s=>SP(s)==='pierce'):pool;
  let ch;
  if(auto) {ch=aiDefChoice(def,elig,rem); setPanel('Kılıçlar',`${pname(def)} savunuyor…`); await sleep(350);}
  else{ch=await humanDefend(def,att,elig); if(ch.auto){auto=true;continue}}
  await emblem(ch.sword);
  removeFrom(rem,ch.sword);removeFrom(att.played,ch.sword);
  await applyHit(def,att,ch.sword,ch.mode);
 }
 UI={};
}
function hitPreview(def,s){
 const att=owner(s),bonus=swordBonus(att,s);
 const sv=effSv(def,s),t=topSword(def);
 const ob=!!(t&&(STRICT_ORDER?s.v>=t.v:s.v>t.v));
 let brk=(ob||UQ(s)==='parca')&&!!def.shield&&!fl(def).dag;
 if(brk&&ob&&UQ(s)!=='parca'&&hasU(def,'kaya')&&shieldRaw(def)-3>=3) brk=false;
 let dmgS=Math.max(0,s.v+bonus-sv);if(UQ(s)==='kor')dmgS=Math.max(TUNE.korMin,dmgS);
 let dmgH=s.v+bonus+(isRep(s)?REP_DMG:0);if(s.dbl){dmgS=Math.floor(dmgS*1.5);dmgH=Math.floor(dmgH*1.5)}
 return{canShield:canShieldS(def,s),dmgS,brk,ob,dmgH};
}
function breakShield(def,why){
 const dem=hasU(def,'demir'),pelt=!dem&&def.mod.pelt&&!def.peltUsed,wasDemir=dem||pelt;if(pelt)def.peltUsed=1;
 def.shield.cards.forEach(c=>{c.dv=0;def.out.push(c)});def.shield.swords.forEach(x=>sendAway(x,false));def.shield=null;
 if(wasDemir){def.shield={cards:[{id:def.side[0]+'v'+(CID++),side:def.side,fac:def.fac,type:'shield',v:2,sp:null,plus:false,virtual:true}],swords:[]};log(pelt?`🐺 Kurt Postu: kalkan kırılmadı, geriye Kalkan 2 kaldı.`:`⚒ Demir Kalkan'dan geriye Kalkan 2 kaldı.`)}
}
function redDmg(def,d){const r=Math.min(def.redLeft||0,d);if(r>0){def.redLeft-=r;log(`🦴 Kemik Zırh ${r} hasarı emdi.`)}return d-r}
async function humanDefend(def,att,elig){
 if(OPT.autoDef==='auto'&&!TUT)return{auto:true};
 UI={mode:'defend',elig,sel:elig.length===1?elig[0]:null};
 while(true){
  const s=UI.sel;let txt=`${pname(def)}, ${pname(att)} sana saldırıyor! `;
  tutShow('defend',{def,att,elig,sel:s});
  if(elig.some(x=>x.sp==='pierce')) txt+=`<br><b>Kalkan delen</b> kılıçlar önce çözülür. `;
  let btns=[];
  if(!s) txt+='<br>Parlayan kılıçlardan birini seç (sırayı sen belirlersin).';
  else{
   const pv=hitPreview(def,s);
   txt+=`<br>Seçili: <b>${cdesc(s)}</b>`;
   if(s.sp==='fast') txt+='<br>⚡ Hızlı saldırı kalkanla durdurulamaz.';
   if(s.sp==='lethal') txt+='<br>💀 Sağlığına gelirse ya da kalkanla birlikte düşerse oyun dışı kalır.';
   btns.push({act:'d-shield',label:`🛡 Kalkanla karşıla → ${pv.dmgS} hasar${pv.brk?' · KIRILIR!':''}`,dis:!pv.canShield,cls:pv.brk?'red':''});
   btns.push({act:'d-health',label:`❤ Sağlıktan düş → ${pv.dmgH} hasar`});
   if(def.shield&&!pv.canShield&&s.sp!=='fast') {}
  }
  const man=OPT.autoDef==='manual'&&!TUT;
  if(!s) btns.push({note:`<b>⚔ Önce gelen kılıçlardan birine tıkla.</b><br>Her kılıcı kalkanla mı, sağlıkla mı karşılayacağını ve sırasını sen seçersin.${man?'':' Otomatik savun bu kararları senin yerine verir.'}`});
  if(!man)btns.push({act:'d-auto',label:'🤖 Otomatik savun',cls:'ghost'});
  setPanel('Kılıçlar',txt,btns);render();
  const r=await waitAct();
  if(r.act==='d-auto'){if(!tutOK('d-auto'))continue;UI={};return{auto:true}}
  if(r.cid){const c=elig.find(x=>x.id===r.cid);if(c){if(!tutOK('def-sel',c))continue;UI.sel=c;sfx.card()}continue}
  if(s&&r.act==='d-shield'&&hitPreview(def,s).canShield){if(!tutOK('d-shield'))continue;UI={};showGuide(null);return{sword:s,mode:'shield'}}
  if(s&&r.act==='d-health'){if(!tutOK('d-health'))continue;UI={};showGuide(null);return{sword:s,mode:'health'}}
 }
}
// son vuruş: kılıç ağır çekimde uçar, kamera düşen tarafın portresine yaklaşır
let YAV=1,SONA=null;
function sonVurus(def,d){if(FAST||ANK()||RP||TUT||OPT.vfx===false||def.hp<=0||def.hp-Math.max(0,d-(def.redLeft||0))>0)return false;
 const st=$('#stage'),pe=portraitEl(def);if(!pe)return false;const a=st.getBoundingClientRect(),b=pe.getBoundingClientRect(),Z=1.42,x=(1-Z)*(b.left+b.width/2-a.left-a.width/2),y=(1-Z)*(b.top+b.height/2-a.top-a.height/2);
 YAV=2.1;let v=$('#sonv');if(!v){v=document.createElement('div');v.id='sonv';st.appendChild(v)}void v.offsetWidth;v.classList.add('on');sfx.heart&&sfx.heart();
 SONA=st.animate([{translate:'0px 0px',scale:'1'},{translate:`${x.toFixed(1)}px ${y.toFixed(1)}px`,scale:String(Z)}],{duration:1500,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'});return true}
function sonBitir(){YAV=1;const v=$('#sonv');if(v)v.classList.remove('on');const a=SONA;SONA=null;if(!a)return;try{a.updatePlaybackRate(-2.6);a.finished.then(()=>a.cancel()).catch(()=>{})}catch(e){a.cancel()}}
async function applyHit(def,att,s,mode){
 const son=sonVurus(def,(p=>mode==='shield'?p.dmgS:p.dmgH)(hitPreview(def,s)));
 try{await applyHit0(def,att,s,mode);if(son)await sleep(700)}finally{if(son)sonBitir()}}
async function applyHit0(def,att,s,mode){
 const pv=hitPreview(def,s);
 if(mode==='shield'){
  await flySword(s,shieldEl(def),'shield');
  def.shield.swords.push(s);
  if(def.ctrl==='human'&&!pv.brk&&def.shield.swords.length>=4)grant('stack4');
  await update(380);
  const sh=shieldEl(def);
  const dS=redDmg(def,pv.dmgS);hitFx(sh,{dmg:dS,shield:true,up:def.idx===G.me});
  G.tdmg[att.idx]+=dS;trackHit(att,def,s,dS);
  if(dS===0) G.st.zeroBlocks[def.idx]++;
  if(dS>0){sfx.hit();if(dS>=8&&!pv.brk)quip(att,'v');damage(def,dS)}else{sfx.block();floatText(sh,'ENGELLENDİ','info');burst(sh,'spark',12)}
  {const ay=def.shield.cards.find(c=>c.u==='ayna'&&!c.refl);if(ay){ay.refl=true;log(`🪞 Ayna Kalkan ${pname(att)} üzerine 1 hasar yansıttı.`);damage(att,1);G.st.taken[att.idx]+=1;G.st.dealt[def.idx]+=1}}
  if(UQ(s)==='mizrak'&&shieldRaw(def)>1){const c0=def.shield.cards[0];c0.dv=(c0.dv||0)-1;log(`☀ Güneş Mızrağı kalkanı aşındırdı → ${shieldVal(def)}.`)}
  if(pv.ob&&!pv.brk&&def.shield&&!fl(def).dag&&hasU(def,'kaya')&&UQ(s)!=='parca'){const k=def.shield.cards.find(c=>c.u==='kaya');k.dv=(k.dv||0)-3;log(`⛰ Kaya Kalkanı kırılmadı ama aşındı → ${shieldVal(def)}.`)}
  else if(pv.ob&&fl(def).dag) log(`⛰ Dağ Gibi: kalkan kırılmadı.`);
  sfx.clang();
  log(`${ek(pname(att),'in')} ${s.v} kılıcı ${ek(pname(def),'in')} kalkanına çarptı → ${pv.dmgS} hasar.`);
  await sleep(650);
  if(pv.brk){
   G.st.broke[att.idx]++;G.st.brokenOwn[def.idx]++;quip(att,'kl');
   await shatterShield(def);
   document.querySelectorAll(`#${def.idx===G.me?'rbot':'rtop'} .shieldcards .card`).forEach(e=>e.remove());
 breakShield(def);
   log(`💥 ${ek(pname(def),'in')} kalkanı KIRILDI!${UQ(s)==='parca'?' (Parçalayıcı)':' (sıralama bozuldu)'} Kalkan oyun dışı, kılıçlar sahiplerinin ıskartasına.`);
   await update(600);
  } else render();
 } else {
  await flySword(s,portraitEl(def),'health');
  sendAway(s,false);
  await update(380);
  const dH=redDmg(def,pv.dmgH);
  G.tdmg[att.idx]+=dH;trackHit(att,def,s,dH);
  hitFx(portraitEl(def),{dmg:dH,up:def.idx===G.me});sfx.hit();if(dH>=8)quip(att,'v');damage(def,dH,true);
  if(dH>0){G.hpHit[att.idx]=true;const u=UQ(s);
   if(u==='kayan'&&TUNE.kayanDraw===2){await drawOne(att);const c=await chooseCard(att,[...att.hand],'Kayan Yıldız: ıskartaya atılacak kart',cs=>[...cs].sort((a,b)=>aiScore(att,a)-aiScore(att,b))[0]);if(c){removeFrom(att.hand,c);att.discard.push(c)}}
   if(u==='kayan'&&TUNE.kayanDraw===1){await drawOne(att);log(`⭐ Kayan Yıldız: ${pname(att)} 1 kart çekti.`)}
   if(u==='pence'&&def.hand.length){const c=def.hand[Math.random()*def.hand.length|0];removeFrom(def.hand,c);def.discard.push(c);log(`🦅 Kartal Pençesi ${ek(pname(def),'in')} elinden 1 kart düşürdü.`)}
   if(u==='dis'){def.pzOnce=(def.pzOnce||0)+1;log(`🐍 Zehirli Diş: ${pname(def)} sonraki gün 1 hasar daha alacak.`)}
   if(u==='bakis'){def.drawPen=1;log(`👁 Kem Bakış: ${pname(def)} sonraki gün 1 eksik kart çekecek.`)}
   if(u==='gece'){const g=Math.floor(dH/2),b=att.hp;att.hp=canEk(att,g);if(att.hp>b){G.st.healed[att.idx]+=att.hp-b;log(`🦇 Gece Pençesi: ${pname(att)} ${att.hp-b} sağlık emdi.`)}}
  }
  log(`${ek(pname(att),'in')} ${s.v} kılıcı doğrudan isabet etti → ${pv.dmgH} hasar${isRep(s)?` (+${REP_DMG} tekrar saldırı)`:''}${s.sp==='lethal'?' · ölümcül darbe kartı oyun dışı':''}.`);
  await sleep(650);
 }
}
function trackHit(att,def,s,d){
 const t=G.st;t.dealt[att.idx]+=d;t.taken[def.idx]+=d;t.maxHit[att.idx]=Math.max(t.maxHit[att.idx],d);
 if(d>0&&(!t.bigHit||d>t.bigHit.d))t.bigHit={att:att.idx,v:s.v,d,turn:G.turn};
 if(s.sp==='repeat')t.rep[att.idx]+=d;
 if(d>0&&def.hp-d<=0&&def.hp>0) t.lastKill={att:att.idx,sp:s.sp,v:s.v,d,turn:G.turn,u:s.u||null};
}
function damage(p,d,big){
 if(d<=0) return;
 const h0=p.hp;p.hp=p.hp-d;
 if(h0>=10&&p.hp<10&&p.hp>0)quip(p,'d');
 if(G.cfg&&G.cfg.online&&p.ctrl!=='human'&&d>0){if(!G.emoD||G.emoD.t!==G.turn)G.emoD={t:G.turn,v:0,said:false};const w=G.emoD.v;G.emoD.v+=d;if(G.emoD.v>=10)G.qHit=true;if(w<10&&G.emoD.v>=10&&!G.emoD.said){G.emoD.said=true;if(Math.random()<.25)emoAI('iyihamle',1500)}} // oyuncu tek günde sağlığa 10+ vurdu
 if(h0>5&&p.hp<=5&&p.hp>0&&!G.emoLow&&G.cfg&&G.cfg.online){G.emoLow=true;if(Math.random()<.5)emoAI('iyioyun',1600)}
 if(G.st&&p.hp>0&&p.hp<10&&other(p).hp>25)G.st.cb[p.idx]=true;
 if(FAST) return;
 render();
 if(!big)floatText(hpEl(p),'-'+d,'dmg');if(MOBIL)vib(p.idx===G.me?(d>=7?'g140,70,220':'g130'):'55');else shake(d>=7); // telefonda: sağlığa doğrudan darbe = güçlü titreşim
 if(d>=7){const pe=portraitEl(p);burst(pe,'spark',26);if(p.idx===G.me)hitFlash()}
 const pic=portraitEl(p);if(!pic)return;pic.animate([{filter:'brightness(2) saturate(0) sepia(1) hue-rotate(-50deg)'},{filter:'none'}],{duration:500});
 if(OPT.shake!==false&&!ANK()){const g=3+Math.min(d,10)*.8,K=[{transform:'none'}];for(let i=1;i<9;i++){const a=g*(1-i/9),y=i%2?-1:1;K.push({transform:`translate(${(a*y).toFixed(1)}px,${(a*.45*(i%3-1)).toFixed(1)}px) rotate(${(a*y*.28).toFixed(2)}deg)`})}K.push({transform:'none'});pic.animate(K,{duration:(260+Math.min(d,10)*26)*YAV})} // portre titrer, hasar arttıkça sertleşir
}
let RESCUED=null,END_BTNS='',POST_VID=null;
// kırılan zincirler (kurtarma sahnesi): iki çapraz zincir ikişer parçaya ayrılır, kilit düşer
function brokenChains(n){const link=(x,y,k,rot)=>`<ellipse cx="${x}" cy="${y}" rx="${n/22}" ry="${k%2?n/70:n/40}" transform="rotate(${rot} ${x} ${y})" fill="none" stroke="url(#chg2)" stroke-width="${n/55}"/>`;
 const half=(a,b,flip)=>{let L='';for(let i=a;i<b;i++){const t=n*.08+i*(n*.84)/9;L+=flip?link(n-t,t,i,-45):link(t,t,i,45)}return L};const c=n/2,u=n/100;
 return `<svg class="rchain" viewBox="0 0 ${n} ${n}" width="${n}" height="${n}"><defs><linearGradient id="chg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#8b939c"/><stop offset="1" stop-color="#4a5058"/></linearGradient></defs>
  <g class="p1">${half(0,5,0)}</g><g class="p2">${half(5,10,0)}</g><g class="p3">${half(0,5,1)}</g><g class="p4">${half(5,10,1)}</g>
  <g class="p5"><path d="M${c-9*u} ${c-2*u} v-${7*u} a${9*u} ${9*u} 0 0 1 ${18*u} 0 v${7*u}" fill="none" stroke="#8b939c" stroke-width="${4*u}"/><rect x="${c-14*u}" y="${c-3*u}" width="${28*u}" height="${22*u}" rx="${4*u}" fill="#5a5f66" stroke="#2a2d31" stroke-width="${2*u}"/></g></svg>`}
// maç sonu: gün gün sağlık grafiği ve maçı belirleyen hamle
function hpGraph(){if(!OPT.graph)return '';const H=G.hist;if(!H||H.length<2)return '';const W=480,Hh=150,P=30,mx=Math.max(39,...H.flat()),mn=Math.min(-2,...H.flat());
 const X=i=>P+i*(W-2*P)/(H.length-1),Y=v=>18+(mx-v)*(Hh-44)/(mx-mn);
 const line=(j,col)=>`<polyline points="${H.map((h,i)=>X(i).toFixed(1)+','+Y(h[j]).toFixed(1)).join(' ')}" stroke="${col}" stroke-width="3.2"/>`;
 const k=G.st.lastKill,b=G.st.bigHit;let dec='',seal='';
 if(k&&k.v!=null){dec=`<b>Belirleyici hamle:</b> ${k.turn}. günde ${ek(G.players[k.att].name,'in')} ${TNAME.sword} ${k.v}${k.sp?` (${SPNAME[k.sp]})`:''} darbesi ${k.d} hasarla son vuruşu yaptı.`;
  const ti=Math.min(H.length-1,k.turn),def=1-k.att;const red=G.players[k.att].side==='red';seal=`<g transform="translate(${X(ti).toFixed(1)} ${Math.max(16,Y(H[ti][def])-16).toFixed(1)})"><circle r="12" fill="${red?'#9a1c10':'#1c4a9a'}" stroke="${red?'#5a0a06':'#0a2050'}" stroke-width="2"/><circle r="8" fill="none" stroke="${red?'#e8a080':'#9fc8ff'}" stroke-width="1" opacity=".7"/><path d="M0 -5 L1.5 -1.5 5 0 1.5 1.5 0 5 -1.5 1.5 -5 0 -1.5 -1.5Z" fill="#ffd56a"/></g>`}
 else if(b)dec=`<b>En sert vuruş:</b> ${b.turn}. günde ${ek(G.players[b.att].name,'in')} ${TNAME.sword} ${b.v} darbesi, ${b.d} hasar.`;
 const step=Math.ceil(H.length/12);
 return `<div class="hpg"><svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}"><defs><filter id="hpink"><feTurbulence baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5"/></filter>
  <radialGradient id="hppa" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#f3e3bf"/><stop offset="1" stop-color="#c9a86a"/></radialGradient></defs>
  <rect x="2" y="2" width="${W-4}" height="${Hh-4}" rx="8" fill="url(#hppa)" stroke="#5a3a18" stroke-width="3"/><rect x="8" y="8" width="${W-16}" height="${Hh-16}" rx="5" fill="none" stroke="#8a6a3a" stroke-width="1" opacity=".5"/>
  <line x1="${P}" x2="${W-P}" y1="${Y(0)}" y2="${Y(0)}" stroke="#7a5a30" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>
  <text x="16" y="24" font-size="12" font-style="italic" fill="#5a3a18">Savaş kaydı</text>
  ${H.map((h,i)=>i%step===0||i===H.length-1?`<text x="${X(i)}" y="${Hh-10}" font-size="11" font-style="italic" fill="#6a3e12" text-anchor="middle">${i}</text>`:'').join('')}
  <g filter="url(#hpink)" fill="none" stroke-linecap="round" stroke-linejoin="round">${line(0,'#8a1a0c')}${line(1,'#123a7a')}</g>${seal}</svg>
  <div class="hpl"><span style="color:#ff8a6a">● ${G.players[0].name}</span><span style="color:#7ab8ff">● ${G.players[1].name}</span><span style="opacity:.7">gün başına sağlık</span></div>${dec?`<div class="hpd">${dec}</div>`:''}</div>`}
async function endGame(dead){
 await sleep(600);
 if(G.cfg.kind!=='tut'&&G.cfg.kind!=='sim'){if(dead.length===2){for(const s of ['red','blue'])await talk(G.players.find(x=>x.side===s),'y')}else{await talk(other(dead[0]),'k');await talk(dead[0],'y')}}
 if(!G.cfg.online){try{localStorage.removeItem('evu_auto')}catch(e){}}CHECK=null;
 NEWACH=[];
 const res=recordGame(dead)||{};
 const cfg=G.cfg,draw=dead.length===2,w=draw?null:other(dead[0]);
 let title,text,pic,good=true,btns='',olum=null;
 if(cfg.kind==='scn'){
  const hero=G.players[G.me],won=w===hero,sp=scenarioProgress(won),{path,floor}=cfg.scn,foe=PATHS[path].foes[floor];
  good=won;olum=sp.yol;pic=charPic(won?hero.charId:foe);
  const yk=` +${sp.gain}\u0001`;
  if(won&&sp.completed){title=`${PATHS[path].name} Tamamlandı!`;text=`${hero.name}, ${ek(CHARS[foe].name,'i')} yendi ve ${PATHS[path].name}'nı fethetti!${yk}. Yolculuk tamamlandı; ${hero.name} bir sonraki yolculuğa yeniden asimetrik destesiyle başlayacak ve rakipler bir üst zorlukta olacak.`;
   if(sp.unlocked){RESCUED=sp.unlocked;const u=CHARS[sp.unlocked];title=`${u.name} Kurtarıldı!`;text+=u.master?` ${u.name} uyandı! Artık destesini ve yeteneklerini kendin kurabileceğin bu güçlü haliyle Tek Oyuncu ve 2 Oyuncu modlarında oynayabilirsin.`:` ${u.name} ${path==='sky'?'Göğün':'Yeraltının'} zindanlarındaki zincirlerinden kurtuldu ve sana katıldı! Onu Senaryoda kahraman olarak, Tek Oyuncu ve 2 Oyuncu modlarında da seçebilirsin.`;if(u.master)title=`${u.name} Uyandı!`;pic=charPic(sp.unlocked)}
   btns='<button class="btn" data-act="e-map">Haritaya dön</button><button class="btn ghost" data-act="e-menu">Ana menü</button>'}
  else if(won){title=`${KAT(path,floor)} Kat Geçildi!${yk}`;text=`${CHARS[foe].name} yenildi. Sıradaki: ${KAT(path,floor+1)} kat — ${CHARS[PATHS[path].foes[floor+1]].name}. Kasanda ${runOf(hero.charId).pts} ${CUR} var; ${SHOP}'tan güçlenebilirsin.`;
   if(runOf(hero.charId).pendEv)text+=` Yolda bir şey seni bekliyor…`;
   btns=`<button class="btn red" data-act="e-next">${runOf(hero.charId).pendEv?'Yola devam':'Sıradaki kata geç'}</button><button class="btn ghost shopbtn" data-act="e-shop">${SHOP_SVG}${SHOP}</button><button class="btn ghost" data-act="e-map">Haritaya dön</button>`}
  else{title=(draw?'Berabere — yolculuk bitti':'Yolculuk Bitti')+yk;text=`${CHARS[foe].name} ${KAT(path,floor)} katta yolunu kesti. Tekrar deneme yok: yolculuk ${KAT(path,0)} kattan yeniden başlayacak. Satın aldığın kartlar, kalan yetenek hakların ve ${CUR}'ların seninle kalıyor.`;
   btns=`<button class="btn shopbtn" data-act="e-shop">${SHOP_SVG}${SHOP}</button><button class="btn ghost" data-act="e-map">Haritaya dön</button>`}
 } else {
  if(draw){title='Berabere!';text='İki taraf da aynı anda düştü. Gök ve yeraltı dengede kaldı… bu sefer.';pic=charPic(G.players[0].charId)}
  else{title=`${w.name} Kazandı!`;
   text=w.side==='red'?`Yeraltının gücü galip geldi. Yeryüzüne 100 yıl boyunca kötülük hükmedecek…`:`Göğün gücü galip geldi. Yeryüzüne 100 yıl boyunca iyilik hükmedecek!`;
   pic=charPic(w.charId);good=G.mode==='hot'||w.ctrl==='human'}
  btns='<button class="btn" data-act="e-replay">Tekrar oyna</button><button class="btn ghost" data-act="e-menu">Ana menü</button>';
  if(res.xmr){text+=' '+res.xmr.msg;if(res.xmr.btns)btns=res.xmr.btns;if(res.xmr.gain)title+=` +${res.xmr.gain}\u0001`}
  if(!draw&&G.st&&G.st.tieWin>=0&&cfg.kind!=='tut')text+=' (İki taraf da düştü; daha az eksiye inen kazandı. Bu maç istatistiklere yarım galibiyet, yarım beraberlik olarak yazıldı.)';
  if(cfg.online&&G.flagMsg)text=G.flagMsg+' '+text;
  if(cfg.online){G.endWon=!!res.won;btns='<button class="btn red" data-act="e-rematch">⟲ Rövanş</button><button class="btn" data-act="e-online">Yeni rakip bul</button><button class="btn ghost" data-act="e-onmenu">Çevrimiçi menü</button><button class="btn ghost" data-act="e-menu">Ana menü</button>';if(res.rank)text+=' '+res.rank.msg}
 }
 const resc=RESCUED;let rescV=null;if(cfg.kind==='scn'&&RESCUED&&!CHARS[RESCUED].master&&!FAST){const ok=await playClip('kurtulus_'+RESCUED,RESCUED+'_kurtulus',RESCUED,CHARS[RESCUED].name+' kurtarıldı');if(!ok)rescV=RESCUED}
 if(POST_VID){const pv=POST_VID;POST_VID=null;if(!FAST)await playClip(pv.v,null,null,pv.t)}
 if(RESCUED&&CHARS[RESCUED].master&&!FAST)await playCine(CHARS[RESCUED].side==='red'?'efendi_erlik':'efendi_ulgen');
 {const tl=title.replace('\u0001',' '+CUR);setPanel('Oyun Bitti',tl);log(`<b>${tl}</b>`)}
 if(!FAST&&cfg.kind!=='tut'){const k=draw?'draw':good?'win':'lose';playSting(k==='win'?'muzik_zafer':k==='lose'?'muzik_yenilgi':null);if(draw)sfx.reveal()}else good?sfx.win():sfx.lose();
 const me=G.mode==='hot'?(w||G.players[0]):G.players[G.me],i=me.idx,st=G.st;
 $('#endpic').style.backgroundImage=`url("${pic}")`;{const et=$('#endtitle');if(title.includes('\u0001')){et.innerHTML=esc(title).replace('\u0001',`<span class="etcoin">${coin(46)}</span>`)}else et.textContent=title}$('#endtext').textContent=text.replace(/\u0001/g,' '+CUR);
 if(cfg.kind==='scn'){const R=runOf(cfg.scn.hero);if(R.evMsg){text+=' '+R.evMsg;$('#endtext').textContent=text.replace(/\u0001/g,' '+CUR);R.evMsg=null;saveAll()}}
 const EP=$('#endpic');EP.className='pic';EP.innerHTML='';$('#end .box').classList.remove('compact');
 if(cfg.kind==='scn'&&RESCUED&&!CHARS[RESCUED].master){EP.classList.add('rescue');EP.innerHTML=brokenChains(220);if(!FAST)setTimeout(()=>{sfx.shatter();burst(EP,'shard',26);burst(EP,'spark',20)},950)}
 RESCUED=null;
 let talH='';
 if(cfg.kind==='scn'){const R=runOf(G.cfg.scn.hero);if(R.talOffer){talH=`<div class="talpick"><div class="tph">Yolun sonunda iki tılsım parlıyor. <b>Birini seç</b>; ${CHARS[G.cfg.scn.hero].name} sonraki yolculuğuna onunla başlayacak.${R.tal?` (Şu anki tılsımın ${TALS[R.tal].name} bunun yerine geçer.)`:''}</div><div class="tpr">${R.talOffer.map(k=>`<div class="tpo${TALS[k].rare?' rare':''}" data-act="e-tal-${k}">${talBadge(k,54)}<b>${TALS[k].name}</b><i class="tr">${TALS[k].rare?'Nadir tılsım':'Sıradan tılsım'}</i><span>${TALS[k].desc}</span></div>`).join('')}</div></div>`;
   btns=`<div class="tpwait">Devam etmek için bir tılsım seç</div>`;$('#end .box').classList.add('compact');END_BTNS=`<button class="btn shopbtn" data-act="e-shop">${SHOP_SVG}${SHOP}</button><button class="btn ghost" data-act="e-map">Haritaya dön</button>`}}
 (G.hist=G.hist||[]).push([G.players[0].hp,G.players[1].hp]);
 $('#endsum').innerHTML=talH+`<div style="font-size:14px;opacity:.75;margin-bottom:6px;text-align:center">${me.name} için oyun özeti</div><div class="sumgrid">
  <div><b>${G.turn}</b>Gün</div><div><b>${st.dealt[i]}</b>Verilen hasar</div><div><b>${st.taken[i]}</b>Alınan hasar</div>
  <div><b>${st.maxHit[i]}</b>En büyük vuruş</div><div><b>${st.broke[i]}</b>Kırılan rakip kalkanı</div><div><b>${st.healed[i]}</b>İyileşme</div></div>${hpGraph()}
  ${NEWACH.length?`<div style="margin-top:10px;text-align:center;font-size:14px;opacity:.85">Bu oyunda kazanılan başarımlar</div><div class="newach">${NEWACH.map(id=>`<span>${ACH.find(a=>a.id===id).name}</span>`).join('')}</div>`:''}`;
 if(G.rec&&G.rec.length>1&&!btns.includes('tpwait'))btns+=`<button class="btn ghost rpbtn" data-act="e-watch">${RP_PLAY} Maçı izle</button>`;
 $('#endbtns').innerHTML=btns;
 if(FAST||cfg.kind==='tut')endView(false);
 else{const hid=resc||(w?w.charId:G.players[0].charId),wn=w?w.name:'',g=(/\+(\d+)\u0001/.exec(title+text)||[])[1],ttl=title.replace(/\s*\+\d+\u0001/,'');
  endHero({yol:olum,id:hid,resc:!!(resc&&!CHARS[resc].master),kind:draw?'draw':good?'win':'lose',word:draw?'Berabere':good?'Zafer':'Mağlubiyet',gain:g?+g:0,
   sub:cfg.kind==='scn'?ttl:draw?'Gök ve yeraltı dengede kaldı':w.side==='red'?`${wn} göğü yere indirdi`:`${wn} yeraltını susturdu`,
   small:[cfg.online&&G.flagMsg,res.xmr&&res.xmr.msg,cfg.online&&res.rank&&res.rank.msg].filter(Boolean).map(esc).concat(NEWACH.length?[`🏆 ${NEWACH.length} yeni başarım`]:[]).join('<br>'),
   stats:[[G.turn,'gün'],[st.dealt[i],'hasar'],[st.maxHit[i],'en büyük vuruş']]})}
 $('#end').classList.remove('hidden');
 G.endShown=true;setTint(null);thinkRingsOff();lowCheck();if(!FAST&&cfg.kind!=='tut'){const tk=ENDV,na=NEWACH.length>0;setTimeout(()=>{if(tk===ENDV&&!$('#end').classList.contains('hidden'))endVoice(na,!!talH,rescV)},2600)}
 if(res.rank&&!FAST){const k=res.rank,snd=()=>{if(k.sandik)sandikAc(k.sandik)};if(k.up!=null)setTimeout(()=>rankUpFx(k.up,k.from,snd),700);else if(k.sandik)setTimeout(()=>{if(G&&G.endShown||!$('#menu').classList.contains('hidden'))snd()},2600)}
}

/* ---------------- emblem (kart oynanınca ortadaki simge) ---------------- */
const EMSND={sword:'emSword',shield:'emShield',heal:'emHeal',hammer:'emHammer'};
const HEART_SVG='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 110"><defs><radialGradient id="h" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ff9a9a"/><stop offset=".35" stop-color="#e0283a"/><stop offset="1" stop-color="#6a0612"/></radialGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e0b250"/><stop offset="1" stop-color="#8a5a16"/></linearGradient></defs><path d="M60 104C24 80 6 60 6 36 6 18 20 6 36 6c11 0 19 6 24 15C65 12 73 6 84 6c16 0 30 12 30 30 0 24-18 44-54 68z" fill="url(#h)" stroke="url(#g)" stroke-width="6" stroke-linejoin="round"/><ellipse cx="38" cy="32" rx="14" ry="9" fill="#fff" opacity=".45" transform="rotate(-25 38 32)"/></svg>');
async function emblem(c){if(!ANK()&&c.type!=='sword'&&b3Ok()&&!(c.type==='heal'&&owner(c).hp>=owner(c).maxHp)){await sleep(200);return} // 3B nesne karttan çıkar, düz amblem gerekmez
 
 if(FAST) return;if(ANK()){sfx[EMSND[c.type]]();return}
 const el=document.querySelector(`#stage [data-cid="${c.id}"]`);
 const r=el?rectOf(el):{x:620,y:330,w:0,h:0};
 const d=document.createElement('div');d.className='emblem '+(c.fac||c.side);
 d.innerHTML=`<img src="${ART['em_'+(c.fac||c.side)+'_'+(c.type==='heal'?'heart':c.type)]}">`;
 d.style.left=(r.x+r.w/2)+'px';d.style.top=(r.y+r.h/2)+'px';
 $('#fx').appendChild(d);
 sfx[EMSND[c.type]]();
 if(el) el.animate([{filter:'brightness(1.8)'},{filter:'none'}],{duration:600});
 d.animate([
  {transform:'translate(-50%,-50%) scale(2.1)',opacity:1},
  {transform:'translate(-50%,-50%) scale(1.6)',opacity:1,offset:.25},
  {transform:'translate(-50%,-50%) scale(.35)',opacity:0}],{duration:1050,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=()=>d.remove();
 await sleep(700);
}

/* ---------------- kart açıklaması (hover) ---------------- */
const TDESC={sword:'Rakibe hasar verir. Kalkanla karşılanırsa hasar = kılıç − kalkan (eksiye düşmez).',
 shield:'Gelen kılıç hasarını değeri kadar azaltır. Üstüne konan kılıçlar büyükten küçüğe dizilmeli; sıra bozulursa kalkan kırılır.',
 heal:'Sağlığını değeri kadar artırır (en fazla 39). Kullanılınca oyun dışı kalır.',
 hammer:'Kalkanının üstünden değeri kadar rakip kılıcını söker. Çekiç ve sökülen kılıçlar oyun dışı kalır.'};
const SPDESC={fast:'Kalkanla durdurulamaz. Hasar doğrudan sağlıktan düşer.',
 pierce:'Aynı günde açılan başka kılıçlar varsa onlardan önce çözülür. Birden fazlaysa sırayı savunan oyuncu seçer.',
 repeat:'Cana isabet ederse +2 hasar verir.',
 lethal:'Doğrudan sağlığa vurursa ya da kalkan kırılınca/değiştirilince kaldırılırsa ıskartaya değil, oyun dışına gider.',
 plus:'Başka bir kalkanla birleştirilebilir. En fazla 2 kalkan birleşir ve toplam değer 10\'u geçemez.'};
function findAny(id){
 if(DKV[id]&&(!$('#rules').classList.contains('hidden')||(!G||$('#menu')&&!$('#menu').classList.contains('hidden')))) return DKV[id];
 for(const p of G?G.players:[]){
  const zs=[p.hand,p.reserve,p.played,p.deck,p.discard,p.out];
  if(p.shield) zs.push(p.shield.cards,p.shield.swords);
  for(const z of zs) for(const c of z) if(c.id===id) return c;
 }
 return null;
}
function hideTip(){$('#tip').classList.remove('on')}
function tipHTML(c){
 let h=`<div class="th">${ICON[c.type].replace('class="ti"','')}<span class="gold">${TNAME[c.type]} ${c.v}</span></div><div class="d">${TDESC[c.type]}</div>`;
 if(c.sp) h+=`<div class="spx"><div class="spbig">${SP_SVG[c.sp]}</div><div><b>${SPNAME[c.sp]}</b><div class="d">${SPDESC[c.sp]}</div></div></div>`;
 if(c.plus) h+=`<div class="spx"><div class="spbig">${SP_SVG.plus}</div><div><b>Birleşebilir kalkan</b><div class="d">${SPDESC.plus}</div></div></div>`;
 if(c.u){const U=UNQ[c.u];h+=`<div class="spx"><div class="spbig" style="background:radial-gradient(circle at 40% 35%,#fff1b8,#d9a440 60%,#8a5a14)"><svg viewBox="0 0 100 100" fill="#3a2208" stroke="#3a2208">${uqEmb(c.u)}</svg></div><div><b>${U.name}</b> <span style="opacity:.7">(${U.mk?'Market':CHARS[U.god].name} kartı)</span><div class="d">${U.desc}</div>${c.dv?`<div class="d" style="color:#ffb070">Şu anki değeri: ${cv(c)}</div>`:''}</div></div>`}
 return h}
function showTip(c,el){
 const t=$('#tip');t.innerHTML=tipHTML(c);
 const r=rectOf(el);
 const tw=t.offsetWidth||300;let x=r.x+r.w+14; if(x+tw>STW-10) x=r.x-tw-14;
 let y=Math.max(10,Math.min(r.y-10,900-t.offsetHeight-10));
 t.style.left=x+'px';t.style.top=y+'px';t.classList.add('on');
}
function abTipShow(ab){const [side,key]=ab.dataset.ab.split(':');const a=ABALL.find(x=>x.key===key);const inMenu=!$('#menu').classList.contains('hidden');const p=G&&!inMenu?G.players[side==='red'?0:1]:null;
  const hold=!inMenu&&ab.dataset.act&&ab.dataset.act.startsWith('ab-')&&!TUT;
  const t=$('#tip');t.innerHTML=`<div class="spx" style="margin:0;padding:0;border:0"><div class="ab ${side}" style="width:62px;height:62px">${AB_SVG[key]}</div><div><b>${a.name}</b> <span class="abk" title="${abKindTip(a)}">• ${abKind(a)}</span><div class="d">${a.desc}</div><div class="abu">(${p?`${p.name} · kalan ${p.ab[key]}/${a.uses}`:`${side==='red'?'Yeraltı':'Gök'} tarafı · oyunda ${a.uses} kez`})</div>${inMenu&&!MS.abil?'<div style="color:#ff9a8a;margin-top:4px">Şu an kapalı.</div>':''}</div></div>${hold?`<div class="abhold"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="40 17"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/></svg>${p&&p.armed===key?'Vazgeçmek için basılı tut':'Oynamak için basılı tut'}</div>`:''}`;
  const r=rectOf(ab);t.classList.add('on');const tw=t.offsetWidth;let tx=r.x+r.w+14;if(tx+tw>1590)tx=Math.max(10,r.x-tw-14);t.style.left=tx+'px';t.style.top=Math.max(10,Math.min(r.y-20,900-t.offsetHeight-10))+'px'}
/* yetenek: basılı tutunca düğmenin çevresinde çember dolar, dolunca yetenek uygulanır */
const ABH={t:0,el:null,ring:null,done:false,MS:750};
function abHoldStop(){clearTimeout(ABH.t);ABH.t=0;if(ABH.ring)ABH.ring.remove();ABH.ring=null;ABH.el=null}
document.addEventListener('pointerdown',e=>{const ab=e.target.closest&&e.target.closest('#stage .ab[data-act^="ab-"]');if(!ab||TUT||NOCLICK||e.button>0)return;
 abHoldStop();ABH.done=false;ABH.el=ab;ABH.inL=!!ab.closest('#abl');if(!ab.closest('#abl'))abTipShow(ab);const r=rectOf(ab),d=Math.max(r.w,r.h)+16;
 const g=document.createElement('div');g.className='abring';g.style.cssText=`left:${r.x+r.w/2-d/2}px;top:${r.y+r.h/2-d/2}px;width:${d}px;height:${d}px;--hold:${ABH.MS}ms`;
 g.innerHTML='<svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="45"/><circle class="fg" cx="50" cy="50" r="45" pathLength="100"/></svg>';$('#stage').appendChild(g);ABH.ring=g;
 ABH.t=setTimeout(()=>{const act=ABH.el&&ABH.el.dataset.act;const rg=ABH.ring;ABH.ring=null;abHoldStop();if(rg){rg.classList.add('full');setTimeout(()=>rg.remove(),380)}
  ABH.done=true;setTimeout(()=>ABH.done=false,600);if(navigator.vibrate)try{navigator.vibrate(25)}catch(_){}
  hideTip();{const z=$('#abl');if(z&&ABH.inL){z.classList.remove('on');z.innerHTML=''}}if(act&&waiter){const w=waiter;waiter=null;w({act})}},ABH.MS)},true);
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>{if(ABH.t)abHoldStop()},true));
document.addEventListener('pointermove',e=>{if(!ABH.t||!ABH.el)return;const b=ABH.el.getBoundingClientRect(),m=14;if(e.clientX<b.left-m||e.clientX>b.right+m||e.clientY<b.top-m||e.clientY>b.bottom+m)abHoldStop()},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#stage .ab'))e.preventDefault()});
document.addEventListener('mouseover',e=>{
 const ab=e.target.closest&&e.target.closest('#stage [data-ab]');
 if(ab){if(!ab.closest('#abl'))abTipShow(ab);return}
 const el=e.target.closest&&e.target.closest('#stage [data-cid]');
 if(e.target.closest&&e.target.closest('[data-chtip],[data-taltip],[data-evm],[data-fltip],[data-evtip]')) return;
 if(!el||el.dataset.face!=='1'||(!G&&!DKV[el.dataset.cid])||(MOBIL&&G&&$('#menu').classList.contains('hidden'))){hideTip();return} // telefonda savaştaki kartlar büyük pencerede
 const c=findAny(el.dataset.cid); if(c) showTip(c,el); else hideTip();
});

/* ---------------- öğretici ---------------- */
let TUT=null;
const TID=x=>`#stage [data-cid="${x}"]`;
function coachOff(){voiceStop();$('#coach').classList.remove('on');if(TUT){TUT.target=null;TUT.cur=null}document.querySelectorAll('.tut-hl').forEach(e=>e.classList.remove('tut-hl'))}
function showGuide(g,next=false){
 if(!TUT) return;
 TUT.cur=g; TUT.target=g?g.target||null:null;
 document.querySelectorAll('.tut-hl').forEach(e=>e.classList.remove('tut-hl'));
 const c=$('#coach');
 if(!g){c.classList.remove('on');TUT.lastText=null;voiceStop();return}
 const pos=g.pos||(next?{left:330,bottom:14}:{left:790,top:236});
 c.style.left=pos.left+'px';c.style.top=pos.top!=null?pos.top+'px':'auto';c.style.bottom=pos.bottom!=null?pos.bottom+'px':'auto';
 $('#coachav').style.backgroundImage=`url(${ART.korkut})`;
 $('#coachst').textContent=G.turn?`Gün ${G.turn} / 2`:'';
 $('#coachtx').innerHTML=g.text;
 $('#coachnext').innerHTML=next?`<button class="btn" data-act="tut-next">${g.btn||'Devam ▸'}</button>`:'';
 if(!c.classList.contains('on')||TUT.lastText!==g.text){c.classList.remove('on');void c.offsetWidth;c.classList.add('on');const vk=tutVKey(g.text);if(!TUT||vk!==TUT.lastV){voiceStop();if(TUT)TUT.lastV=vk;if(vk)voicePlay(vk,'korkut')}}
 TUT.lastText=g.text;
 if(TUT.target) document.querySelectorAll(TUT.target).forEach(e=>e.classList.add('tut-hl'));
 TUT.pos=pos;fixCoach();
}
// koç kutusu eylem düğmelerinin üzerine binerse kutuyu düğmelerin üstüne taşı
function fixCoach(){
 const c=$('#coach'),bar=$('#actbar');if(!TUT||!c.classList.contains('on'))return;
 const p=TUT.pos||{};c.style.top=p.top!=null?p.top+'px':'auto';c.style.bottom=p.bottom!=null?p.bottom+'px':'auto';
 if(!bar.children.length)return;
 const ct=c.offsetTop,ch=c.offsetHeight,bt=bar.offsetTop,bh=bar.offsetHeight,cl=c.offsetLeft,cw=c.offsetWidth,bl=bar.offsetLeft,bw=bar.offsetWidth;
 if(ct<bt+bh&&ct+ch>bt&&cl<bl+bw&&cl+cw>bl){c.style.bottom='auto';c.style.top=Math.max(8,bt-ch-12)+'px'}
}
async function tutSay(ev,ctx={}){
 if(!TUT) return;
 const g=tutGuide(ev,ctx); if(!g) return;
 g.allow=()=>false;
 showGuide(g,true);
 while(true){const r=await waitAct(); if(r.act==='tut-next') break}
 showGuide(null);
}
function tutRig(){
 const plan={red:[['sword',6,null,'rs6'],['shield',5,null,'rsh5'],['hammer',1,null,'rh1'],['heal',4,null,'rhe4'],['sword',4,null,'rs4'],['sword',5,null,'rs5'],['sword',8,null,'rs8'],['hammer',2,null,'rh2'],['sword',9,'lethal','rs9'],['sword',3,'fast','rs3']],
  blue:[['sword',7,null,'bs7'],['sword',4,null,'bs4'],['sword',2,'fast','bs2'],['shield',6,null,'bsh6'],['sword',8,null,'bs8'],['sword',5,'pierce','bs5'],['heal',3,null,'bhe3'],['hammer',1,null,'bh1'],['sword',6,null,'bs6']]};
 for(const p of G.players){
  const picked=[];
  for(const [t,v,sp,id] of plan[p.side]){
   const c=p.deck.find(x=>x.type===t&&x.v===v&&(x.sp||null)===sp&&!x.plus&&!picked.includes(x));
   c.id=id; picked.push(c); removeFrom(p.deck,c);
  }
  p.deck=shuffle(p.deck).concat(picked.reverse());
 }
}
async function tutAI(p){
 setPanel('Rakip düşünüyor…',`${pname(p)} kartlarını seçiyor.`);
 for(let i=0;i<HAND_DRAW;i++){await drawOne(p);await update(200)}
 const ids=G.turn===1?['bs7','bs4','bs2']:['bsh6','bs8','bs5'];
 for(const id of ids){const c=p.hand.find(x=>x.id===id);removeFrom(p.hand,c);p.played.push(c)}
 log(`${pname(p)} ${ids.length} kartı kapalı olarak oynadı.`);sfx.card();await update(380);
}
function tutGuide(ev,ctx){
 const t=G.turn, P=G.players[0];
 const hl=x=>TID(x);
 if(ev==='intro') return {text:`Gel otur yanıma, oğul. Ben Dede Korkut'um; sana gök ile yeraltının kadim savaşını anlatayım. Bu hikâyede sen <b>Erlik</b>'sin, karşında <b>Ülgen</b> durur. İkinizin de <b>30 sağlığı</b> var (portredeki kırmızı sayı). Kim ötekinin sağlığını 0'a indirirse savaşı o kazanır.<br>Bu savaşta sıra beklenmez: iki taraf kartlarını kapalı seçer, sonra aynı anda açar.`,target:'#pbot .hp, #ptop .hp',pos:{left:330,top:470}};
 if(t===1){
  if(ev==='draw'&&ctx.title==='Kart Çek') return {text:`Her gün başında destenden <b>3 kart</b> çekersin, oğul. Elinin sağında parlayan <b>desteye</b> ${TK('tıkla','dokun')}. (Kalan: <b>${ctx.left}</b>)`,target:'#pbot .pile.deck',allow:k=>k==='deck'};
  if(ev==='manage'){
   const m=ctx.marks;
   if(m.rh1!=='discard') return {text:`Şimdi elini düzene sok. Her gün en fazla <b>3 kart</b> çıkarıp yerine yenisini çekebilirsin.<br>Kalkanının üstünde henüz düşman kılıcı yok; <b>Çekiç</b> şimdilik boşa durur. Çekiç kartına ${TK('<b>sol tıkla</b>','<b>iki kez dokun</b>')}, <b>ISKARTA</b>ya gitsin.`,target:hl('rh1'),allow:(k,a)=>k==='mark'&&a.id==='rh1'&&a.to==='discard'};
   if(m.rhe4!=='reserve') return {text:`Aferin! Iskartaya atılan kart herkesin gözü önünde açık durur.<br>Sağlığın şimdilik tam. <b>Sağlık 4</b>'ü kara gün için sakla: ${TK('ona <b>sağ tıkla</b>','parmağını üstünde <b>basılı tut</b>')}, <b>REZERVE</b>ye gitsin. Rezervedeki kartlar kapalı bekler (en fazla 3), sonraki günlerde geri alınır.`,target:hl('rhe4'),allow:(k,a)=>k==='mark'&&a.id==='rhe4'};
   return {text:`İyi ettin. Şimdi ortada beliren <b>Onayla</b> düğmesine bas; çıkardığın 2 kartın yerine 2 yenisini çekeceksin.`,target:'[data-act=manage-ok]',allow:k=>k==='manage-ok'};
  }
  if(ev==='draw') return {text:`Çıkardığın kadar yeniden çek: <b>desteye</b> ${TK('tıkla','dokun')}. (Kalan: <b>${ctx.left}</b>)`,target:'#pbot .pile.deck',allow:k=>k==='deck'};
  if(ev==='play'){
   const s=ctx.sel, need=['rsh5','rs8','rs6'], nx=need.find(x=>!s.includes(x));
   const txt={rsh5:`Şimdi oynayacağın kartları seç, en fazla <b>3</b> tane. Önce <b>Kalkan 5</b>'e ${TK('tıkla','iki kez dokun')}: kalkan, sana gelen her kılıcın hasarını 5 azaltır.`,
    rs8:`Şimdi saldırı vakti! <b>Kılıç 8</b>'i seç.`,rs6:`Bir kılıç daha kuşan: <b>Kılıç 6</b>.`};
   if(nx) return {text:txt[nx]+`<br><span class="prev">${TK('Bir kartın ne işe yaradığını merak edersen fareyle üzerine gel.','Bir kartın ne işe yaradığını merak edersen ona bir kez dokun. Oynamak için iki kez dokunursun. Kartlar küçük gelirse <b>Kartları Yaklaştır</b> düğmesine bas: elin büyür, seçtiklerini <b>Tamam</b> ile onaylarsın.')}</span>`,target:hl(nx),allow:(k,a)=>k==='play-sel'&&a===nx};
   return {text:`Hazırsın, oğul. Kartlar <b>kapalı</b> konur ki düşman görmesin. <b>3 kartı kapalı oyna</b> düğmesine bas.`,target:'[data-act=play-ok]',allow:k=>k==='play-ok'};
  }
  if(ev==='reveal') return {text:`Kartlar <b>aynı anda</b> açıldı! Çözülme sırası hiç değişmez:<br><b>1. Kalkan → 2. Sağlık → 3. Çekiç → 4. Kılıç</b><br>Her kart çözülürken ortasında simgesi belirir.`};
  if(ev==='phase-shield') return {text:`Önce kalkanlar: <b>Kalkan 5</b>'in sol alttaki kalkan bölgene yerleşiyor.`};
  if(ev==='def-start'&&ctx.def===P) return {text:`Şimdi Ülgen'in 3 kılıcı üstüne geliyor. Her kılıcı <b>kalkanla</b> mı karşılayacaksın, yoksa <b>sağlığından</b> mı düşeceksin, buna sen karar verirsin. Sırayı da sen seçersin.`};
  if(ev==='def-start') return {text:`Ülgen'in kalkanı yok! Senin kılıçların doğrudan sağlığına iner: 8 + 6 = <b>14 hasar</b>.`};
  if(ev==='defend'){
   const has=id=>ctx.elig.some(x=>x.id===id), sel=ctx.sel&&ctx.sel.id;
   if(has('bs7')){
    if(sel!=='bs7') return {text:`Kalkana konan kılıçlar <b>büyükten küçüğe</b> dizilir, oğul. O yüzden en büyüğünden başla: üstteki <b>Kılıç 7</b>'ye ${TK('tıkla','dokun')}.`,target:hl('bs7'),allow:(k,a)=>k==='def-sel'&&a.id==='bs7',pos:{left:330,bottom:14}};
    return {text:`Kalkanla karşılarsan 7 − 5 = <b>2 hasar</b> alırsın; sağlığınla karşılarsan 7. Ortadaki <b>Kalkanla karşıla</b> düğmesine bas.`,target:'[data-act=d-shield]',allow:k=>k==='d-shield'||(k==='def-sel'),pos:{left:330,bottom:14}};
   }
   if(has('bs4')){
    if(sel!=='bs4') return {text:`Şimdi <b>Kılıç 4</b>'ü seç.`,target:hl('bs4'),allow:(k,a)=>k==='def-sel'&&a.id==='bs4',pos:{left:330,bottom:14}};
    return {text:`Kalkanının üstündeki son kılıç 7. Gelen 4 ondan küçük, sıra bozulmaz. Kalkanla karşıla: 4 − 5 → <b>0 hasar</b>!`,target:'[data-act=d-shield]',allow:k=>k==='d-shield'||k==='def-sel',pos:{left:330,bottom:14}};
   }
   return {text:`Bu kılıcın solunda parlayan ⚡ simgesi <b>Hızlı saldırı</b> demek: kalkan onu durduramaz. <b>Sağlıktan düş</b>'e bas: 2 hasar.`,target:'[data-act=d-health]',allow:k=>k==='d-health'||k==='def-sel',pos:{left:330,bottom:14}};
  }
  if(ev==='turn-end') return {text:`Bir gün böyle geçti. Sen 4 hasar aldın (30 → ${P.hp}), Ülgen 14 hasar aldı (→ ${G.players[1].hp}).<br>Kalkanının üstünde 7 ile 4 duruyor. Sıradaki kılıç <b>4'ten küçük</b> olmalı; yoksa sıra bozulur, kalkan kırılır.`,target:'#rbot .stack'};
 }
 if(t===2){
  if(ev==='draw'){
   if(P.reserve.some(c=>c.id==='rhe4')) return {text:`Yeni gün doğdu! Kart çekerken desteye ek olarak <b>rezervedeki</b> kartlarını da alabilirsin. ${TK(`Önce sakladığın <b>Sağlık 4</b>'e tıkla.`,`Rezerve kartları küçük görünür: <b>rezerve alanına basılı tut</b>, kartlar büyüyerek önüne gelsin. Sonra sakladığın <b>Sağlık 4</b>'e dokun.`)}`,target:MOBIL?'#pbot .pile.reserve':hl('rhe4'),allow:(k,a)=>k==='res'&&a.id==='rhe4'};
   return {text:`Kalan kartları <b>desteden</b> çek. (Kalan: <b>${ctx.left}</b>)`,target:'#pbot .pile.deck',allow:k=>k==='deck'};
  }
  if(ev==='manage') return {text:`Bugün elin iyi, değiştirmeye gerek yok. <b>Değişiklik yok, devam</b>'a bas.`,target:'[data-act=manage-ok]',allow:k=>k==='manage-ok'};
  if(ev==='play'){
   const s=ctx.sel, need=['rh2','rhe4','rs9'], nx=need.find(x=>!s.includes(x));
   const txt={rh2:`Kalkanındaki kılıçlar sıranı daraltıyor. <b>Çekiç 2</b>, kalkanının üstündeki en üst <b>2 kılıcı</b> söker. Çekiç 2'yi seç.`,
    rhe4:`Sağlığın ${P.hp}. Sakladığın <b>Sağlık 4</b>'ü de oyna.`,
    rs9:`Son olarak <b>Kılıç 9</b>'u seç. ${TK('Üzerine gel de bak','Önce bir kez dokunup bak')}: solundaki 💀 simgesi <b>Ölümcül darbe</b>.`};
   if(nx) return {text:txt[nx],target:hl(nx),allow:(k,a)=>k==='play-sel'&&a===nx};
   return {text:`Şimdi <b>3 kartı kapalı oyna</b>.`,target:'[data-act=play-ok]',allow:k=>k==='play-ok'};
  }
  if(ev==='reveal') return {text:`Ülgen bu kez bir <b>kalkan</b> ile iki kılıç oynadı. Sırayla çözülüyor…`};
  if(ev==='phase-shield') return {text:`Ülgen <b>Kalkan 6</b> kurdu. Kalkanın varken yeni kalkan oynarsan eskisinin <b>yerine geçer</b>: eski kalkan ıskartaya gider, üstündeki en üst düşman kılıcı da kalkar. Sol kenarında <b>+</b> olan kalkanlar ise başka bir kalkanla <b>birleşebilir</b> (toplam en fazla 10).`};
  if(ev==='phase-heal') return {text:`Sağlık kartın sağlığını 4 artıracak. Sağlık en fazla 39 olur; kullanılan sağlık kartı oyun dışına çıkar.`};
  if(ev==='phase-hammer') return {text:`Çekiç 2, kalkanındaki 4 ile 7'yi söküp atacak. Çekiç de sökülen kılıçlar da <b>oyun dışına</b> çıkar.`};
  if(ev==='def-start'&&ctx.def===P) return {text:`İki kılıç geliyor. Solunda çatlak kalkan simgesi olan <b>Kalkan delen</b> kılıç, ötekilerden <b>önce</b> çözülür.`};
  if(ev==='def-start') return {text:`Ülgen kılıcını kalkanıyla karşılayacak: 9 − 6 = <b>3 hasar</b>. Ölümcül darbe kalkanda kaldığı için şimdilik oyunda.`};
  if(ev==='defend'){
   if(ctx.elig.some(x=>x.id==='bs5')) return {text:`Önce <b>Kalkan delen Kılıç 5</b>. Kalkanla karşıla: 5 − 5 → <b>0 hasar</b>.`,target:'[data-act=d-shield]',allow:k=>k==='d-shield'||k==='def-sel',pos:{left:330,bottom:14}};
   return {text:`Şimdi <b>Kılıç 8</b>. Kalkanının üstünde 5 var ve 8, 5'ten büyük: sıra <b>bozuluyor</b>!<br>• Kalkanla alırsan 8 − 5 = 3 hasar, ama kalkanın <b>kırılır</b> (oyun dışı).<br>• Sağlıktan alırsan 8 hasar, ama kalkanın kalır.<br><b>Karar senin, oğul!</b>`,target:'[data-act=d-shield], [data-act=d-health]',allow:k=>k==='d-shield'||k==='d-health'||k==='def-sel',pos:{left:330,bottom:14}};
  }
  if(ev==='turn-end') return null;
 }
 return null;
}
async function tutFinish(){
 setTutDone(); showGuide(null); grant('tut');
 sfx.win();endView(false);if($('#endback'))$('#endback').classList.add('hidden');
 $('#endsum').innerHTML='';
 $('#endpic').style.backgroundImage=`url(${ART.korkut})`;
 $('#endtitle').textContent='Öğretici tamamlandı!';voicePlay(TK('tut_bitis','tut_bitis_tel'),'korkut');
 $('#endtext').innerHTML=`Temel kuralları öğrendin, oğul. Şunu da unutma: 🔁 <b>Tekrar saldırı</b> cana isabet ederse +2 hasar verir; deste bitince ıskarta karıştırılır, yeni deste olur. ${TK('Bir kartın üzerine gelirsen ne yaptığını her zaman görürsün.','Bir karta bir kez dokunursan ne yaptığını her zaman görürsün.')} Gerçek savaşlarda her tanrının <b>özel yetenekleri</b> de var (portrenin yanındaki simgeler); ana menüden <b>Asimetrik</b> modu da dene. Ben boy boyladım, soy soyladım; gerisi senin destanın.`;
 $('#endbtns').innerHTML='<button class="btn red" data-act="tut-play">Gerçek oyuna başla</button><button class="btn ghost" data-act="again">Ana menü</button>';
 $('#end').classList.remove('hidden');
}

/* ---------------- açılış: kıvılcımlar ---------------- */
let EMBR=null;
function startEmbers(){
 if(EMBR) return; const cv=$('#embers'),ctx=cv.getContext('2d');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const ps=[];
 function spawn(){const left=Math.random()<.5;ps.push({x:left?200+Math.random()*500:900+Math.random()*500,y:920,vx:(Math.random()-.5)*.6,vy:-(0.6+Math.random()*1.4),r:1+Math.random()*2.6,life:1,red:left})}
 function f(){ctx.clearRect(0,0,STW,900);if(ps.length<120)spawn(),spawn();
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.x+=p.vx+Math.sin(p.y/60)*.3;p.y+=p.vy;p.life-=.0035;if(p.life<=0||p.y<-10){ps.splice(i,1);continue}
   ctx.globalAlpha=p.life;ctx.fillStyle=p.red?'#ff7a3a':'#8fd0ff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}
  EMBR=requestAnimationFrame(f)}
 f();
}
function stopEmbers(){if(EMBR)cancelAnimationFrame(EMBR);EMBR=null}

/* ================= KALICI VERİ ================= */
function lsGet(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
const EV_OLD8=['cloud','eclipse','bloodmoon','dome','forge','kut','rain','quake'];
let MS=Object.assign({age:'free',mdeck:{red:null,blue:null},mab:{red:['harvest','pact'],blue:['veil','moon']},kind:'1p',mode:'std',events:false,evSel:['cloud','eclipse','bloodmoon','dome','forge','kut','rain','quake'],diff:'normal',abil:true,side:'red',chars:{red:'erlik',blue:'ulgen'},path:'sky'},lsGet('evu_menu',{}));
if(MS.diff==='easy')MS.diff='normal'; // 1.7: eski Kolay kaldırıldı
if(Array.isArray(MS.evSel)&&EV_OLD8.every(k=>MS.evSel.includes(k)))EV_NEW.forEach(k=>{if(!MS.evSel.includes(k))MS.evSel.push(k)});
let PROG=Object.assign({sky:{floor:0,done:0},under:{floor:0,done:0}},lsGet('evu_prog',{}));
if(/*FULLSCN*/false&&!lsGet('evu_fullscn',0)){PROG={sky:{floor:0,done:9},under:{floor:0,done:9}};lsSet('evu_prog',PROG);lsSet('evu_fullscn',1)}
let STATS=Object.assign({bestBroke:0,bestWall:0,bestHeal:0,ageW:{},ageH:{},games:0,wins:0,losses:0,draws:0,streak:0,bestStreak:0,byChar:{},hardWins:0,evWins:0,asymWin:{red:0,blue:0},
 dealt:0,maxHit:0,maxTurn:0,broke:0,healed:0,twoP:0,scnBest:{sky:0,under:0},newCharWin:0,scnDeaths:0,evSeen:[],talSeen:[],bitigSeen:[],unqPlayed:[],oneHp:0},lsGet('evu_stats',{}));
['evSeen','talSeen','bitigSeen','unqPlayed'].forEach(k=>{if(!Array.isArray(STATS[k]))STATS[k]=[]});
if(!STATS.scale){const sw=sd=>Object.entries(STATS.byChar||{}).filter(([id])=>CHARS[id]&&CHARS[id].side===sd).reduce((a,[,v])=>a+v.w,0);STATS.scale={red:sw('red'),blue:sw('blue')}}
// ---- terazi: yalnızca oyuncunun bilgisayara karşı (tek oyunculu ve senaryo) galibiyetleri ----
const SCALE_ON=30; // terazi bu kadar toplam galibiyetten sonra uyanır
const scaleOrbs=(w,tot)=>!tot?1:Math.max(1,Math.min(6,Math.round(w/tot*6)));
function scaleState(){const r=STATS.scale.red,b=STATS.scale.blue,tot=r+b,or=scaleOrbs(r,tot),ob=scaleOrbs(b,tot);
 const lvl=tot>=SCALE_ON?Math.abs(or-ob):0;return{r,b,tot,or,ob,lvl,heavy:or>ob?'red':ob>or?'blue':null}}
// baskı: Kolay/Normal rakip daha akıllı oynar (kararlarının bir kısmını üst seviyenin aklıyla verir);
// Zor rakip (daha üst akıl yok) taraflara göre farklı bonus alır. Simülasyonla dengelendi.
const SCALE_MIX={easy:[['easy','normal',.35],['easy','normal',.7],['normal','hard',0],['normal','hard',.3],['normal','hard',.6]],
 normal:[['normal','hard',.2],['normal','hard',.4],['normal','hard',.6],['normal','hard',.8],['normal','hard',1]]};
const SCALE_HARD={blue:{hp:[3,6,9,12,15],ss:[0,0,0,0,0]},red:{hp:[3,6,8,10,12],ss:[0,0,2,3,4]}}; // rakibin tarafına göre
function scaleCard(){const S=scaleState(),nm=sd=>sd==='red'?'<b style="color:#ff8a6a">Yeraltı</b>':'<b style="color:#7ab8ff">Gök</b>';
 const rows=`<div class="tlv">${[1,2,3,4,5].map(l=>`<i class="${l<=S.lvl?'on':''}"></i>`).join('')}<span>Baskı ${S.lvl}/5</span></div>`;
 const now=S.tot<SCALE_ON?`Terazi henüz uykuda: <b>${S.tot}/${SCALE_ON}</b> galibiyet. ${SCALE_ON} galibiyete ulaşınca uyanır.`
  :!S.lvl?`Terazi uyanık ve <b>dengede</b>: baskı yok.`
  :`Terazi ${nm(S.heavy)} tarafına ağır basıyor (${Math.max(S.or,S.ob)} top − ${Math.min(S.or,S.ob)} top). ${nm(S.heavy)} ile oynadığın tek oyunculu maçlarda rakiplerin daha zorlu: <b>Baskı ${S.lvl}/5</b>.`;
 return `<div class="tcard"><h4>Denge Terazisi</h4><p>Bilgisayara karşı kazandığın her maç, oynadığın tarafın kefesine bir ağırlık koyar. Kaybetmek ve 2 oyunculu maçlar teraziyi etkilemez.</p><p>${now}</p><p>Terazi uyanınca iki kefedeki top farkı baskı seviyesini belirler. Baskı arttıkça, ağır taraf ile oynadığın tek oyunculu maçlarda rakiplerin daha zorlu olur. Senaryo etkilenmez. Teraziyi dengede tut!</p>${rows}</div>`}
const statAdd=(k,v)=>{if(!STATS[k].includes(v)){STATS[k].push(v);saveAll()}return STATS[k].length};
let ACHS=lsGet('evu_ach',{});
let RUN=lsGet('evu_run',{});
const saveAll=()=>{lsSet('evu_menu',MS);lsSet('evu_prog',PROG);lsSet('evu_stats',STATS);lsSet('evu_ach',ACHS);lsSet('evu_run',RUN)};
const ALLUNLOCK=/*UNLOCK*/false;
/* ---------- Tamga ve Market ---------- */
// gc: kartı satın alınan tanrılar, ch: satın alınan karakterler, ab: karakter → çevrimiçi maçta 1 kullanımlık ek yetenekler, bk: kart arkaları, selR/selB: kullanılan kart arkaları
const tmgGet=()=>Object.assign({n:0,ch:[],gc:[],mc:[],pr:{},ab:{},bk:[],selR:null,selB:null},lsGet('evu_tamga',{}));
const tmgAdd=n=>{const t=tmgGet();t.n+=n;lsSet('evu_tamga',t)};
const tmgIc=(sz=18)=>`<svg class="tmgi" width="${sz}" height="${sz}" viewBox="0 0 32 32"><path d="M16 1.5 28.5 8.7v14.6L16 30.5 3.5 23.3V8.7z" fill="#12665f" stroke="#7ff0dc" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 4.6 25.8 10.3 16 16z" fill="#2fae9f" opacity=".55"/><path d="M16 4.6 6.2 10.3 16 16z" fill="#1d8b80" opacity=".6"/><path d="M10 11.5a6 6 0 0 0 12 0M16 8v16M11.5 24h9" fill="none" stroke="#e9fff9" stroke-width="2.3" stroke-linecap="round"/></svg>`;
// fiyatlar: açmanın zorluğuna göre (kurtarılma sırası ilerledikçe pahalı)
const godRank=g=>{for(const k of ['sky','under']){const i=RESCUE[k].indexOf(g);if(i>=0)return i}return 8};
// kart seti = karakter fiyatı - iki yeteneğinin toplamı + kat x 5
// karakter parçaları: açılanlar parlak, kalanlar soluk (t.pr[tanrı]=[0..3])
const prcHTML=g=>{const L=tmgGet().pr[g]||[];return CHARS[g].master?'':`<i class="prc ${L.length?'':'z'}">${[0,1,2,3].map(i=>`<u class="q${i} ${L.includes(i)?'on':''}" style="background-image:url(&quot;${charPic(g)}&quot;)"></u>`).join('')}</i>`};
const mkZoom=()=>{const k=MS.mkZ,u=UNQ[k],v=MS.mkV&&MS.mkV[k]||u.vals[3],c={id:'mkz',side:MS.mkSd||'red',type:u.type,v,sp:null,u:k};return `<div class="spmodal" data-act="m-mk-zx"><div class="spw" data-act="m-noop"><div class="spl"><div class="spcard">${cardHTML(c,{size:'hand'})}</div><div class="spx">Kartı parmağınla sağa sola yatır</div></div><div class="sppick panelbox mdz">${tipHTML(c)}<div class="mkzv">${u.vals.map(x=>`<button class="${x===v?'on':''}" data-act="m-mk-zv-${x}">${x}</button>`).join('')}</div><div class="spr"><button class="btn ghost" data-act="m-mk-zx">Kapat</button></div></div></div></div>`};
const MKT={ch:g=>CHARS[g].master?6000:600+godRank(g)*300,gc:g=>MKT.ch(g)-ABALL.filter(a=>a.god===g).reduce((n,a)=>n+MKT.ab(a),0)+(godRank(g)+1)*5,ab:a=>a.god?100+godRank(a.god)*25:250,bk:()=>500,mc:id=>mcPrice(id.slice(0,-1),+id.slice(-1))};
const godCardOwn=g=>rescuedChars().includes(g)||tmgGet().ch.includes(g)||tmgGet().gc.includes(g);
// kart arkaları: art/arka_<ad>_<red|blue>.jpg; aylar sezon ödülü (Market'te de satılır), platin/elmas/efsanevi yalnızca derece ödülü
const BK_M=['ocak','subat','mart','nisan','mayis','haziran','temmuz','agustos','eylul','ekim','kasim','aralik'],BK_T=[null,null,null,'platin','elmas','efsanevi'];
const BKN={ocak:['Ocak','Kızıl Kırağı','Ayaz Ata\'nın Diyarı'],subat:['Şubat','Ateş Kanatları','Göksel Kanatlar'],mart:['Mart','Demirci Ocağı','Demir Dağ'],nisan:['Nisan','Kızıl Bahar','Gök Bahçesi'],mayis:['Mayıs','Yaratılışın Kökleri','Sonsuz Gök Ağacı'],haziran:['Haziran','Derinliklerin Canavarı','Suların Sarayı'],temmuz:['Temmuz','Kızıl Güneş','Göksel Işık'],agustos:['Ağustos','Göksel Kale','Ülgen\'in Sarayı'],eylul:['Eylül','Hasat Ateşi','Bereket Bahçesi'],ekim:['Ekim','Erlik\'in Tahtı','Yeraltı Geçidi'],kasim:['Kasım','Bozkurtun Çağrısı','Geyik Ana'],aralik:['Aralık','Kızıl Yıldız','Kutup Yıldızı'],platin:['Platin derece','Platin','Platin'],elmas:['Elmas derece','Elmas','Elmas'],efsanevi:['Efsanevi derece','Efsanevi','Efsanevi']};
const BKSZ={agustos_red:29,elmas_red:25,elmas_blue:29,platin_red:30,platin_blue:27,efsanevi_red:25,efsanevi_blue:34}; // simge genişliği (%), yazılmayan: 36
const bkKey=(m,side)=>'arka_'+m+'_'+side,bkM=k=>k.split('_')[1],bkSd=k=>k.split('_')[2];
const bkName=k=>k?BKN[bkM(k)][bkSd(k)==='red'?1:2]:'Standart',bkSub=k=>k?BKN[bkM(k)][0]:'';
const bkArt=(side,k)=>ART[k&&ART[k]?k:side+'_back'];
const EMC={erlik:[0,1],ulgen:[0,1.5],karsit:[-1,-4],karakus:[0,7],katay:[0,4],ayata:[3.1,.8],mergen:[6,0],kizagan:[0,3],temir:[1,4],yabas:[1.5,-7.3],komur:[0,-4],kistey:[0,-4],singay:[3.8,0],matir:[0,1],karas:[0,-2],erlik_m:[0,1],ulgen_m:[0,1.5]}; // simge çiziminin merkezden kayması
const bkEmb=(side,k,ch)=>{const c=CHARS[ch];if(!c||!c.emb)return '';const m=k&&ART[k]?k.slice(5):'';return `<div class="bkem ${side} ${m}" style="width:${BKSZ[m]||36}%${m==='elmas_red'?';top:48.3%':''}"><svg viewBox="${(EMC[ch]||[0,0]).join(' ')} 100 100" style="overflow:visible" fill="#f3d58a" stroke="#f3d58a">${EMB[c.emb]}</svg></div>`};
const bkFace=(side,k,ch,cls='')=>`<div class="bkf ${cls}"><img src="${bkArt(side,k)}" alt="">${lvHTML(side,k)}${bkEmb(side,k,ch||(side==='red'?'erlik':'ulgen'))}</div>`;
// kullanılan kart arkası: Yeraltı ve Gök için ayrı ayrı seçilir (evu_tamga: selR, selB); null = standart
let BACK_SEL=null;const bkReset=()=>{BACK_SEL=null};
const backSel=side=>{if(!BACK_SEL){const t=tmgGet(),ok=(k,sd)=>k&&ART[k]&&t.bk.includes(k)&&bkSd(k)===sd?k:null;BACK_SEL={red:ok(t.selR,'red'),blue:ok(t.selB,'blue')}}return BACK_SEL[side]};
const backUse=(side,k)=>{const t=tmgGet();t[side==='red'?'selR':'selB']=k&&t.bk.includes(k)?k:null;lsSet('evu_tamga',t);bkReset()};
const backAdd=L=>{const t=tmgGet(),n=L.filter(k=>ART[k]&&!t.bk.includes(k));if(n.length){t.bk.push(...n);lsSet('evu_tamga',t);bkReset()}return n};
const sideBack=side=>{if(!G||!G.players||G.mode==='hot'||FAST)return null;const i=G.players.findIndex(p=>p.side===side),p=G.players[i];if(!p)return null;const F=p.fac||p.side;
 if(i===G.me)return G.cfg.kind==='tut'?null:backSel(F);
 const o=G.cfg.online&&G.cfg.online.pp&&G.cfg.online.pp[side];return o&&o.bk?bkKey(o.bk,F):null};
// ---- çevrimiçi ek yetenekler: maç öncesi seçilir (en fazla 5 farklı), maçta kendi hakkı kadar kullanılır; ilk kullanımda satın alınan biter ----
const oxGet=h=>tmgGet().ab[h]||[];
function oxApply(cfg,side,h){const o=cfg.online;if(cfg.abl)delete cfg.abl[side];if(cfg.abUses)delete cfg.abUses[side];o.ox=oxSel(h);if(!o.ox.length)return;
 const keys=[...abKeys(h),...o.ox],u={};keys.forEach(k=>u[k]=ABALL.find(a=>a.key===k).uses);
 (cfg.abl=cfg.abl||{})[side]=keys;(cfg.abUses=cfg.abUses||{})[side]=u}
function abSpend(p,key){p.ab[key]--;const o=G.cfg&&G.cfg.online;if(FAST||!o||p!==G.players[G.me]||!(o.ox||[]).includes(key))return;
 o.ox=o.ox.filter(k=>k!==key);const t=tmgGet();t.ab[p.charId]=(t.ab[p.charId]||[]).filter(k=>k!==key);lsSet('evu_tamga',t)}
function rescuedChars(){
 if(ALLUNLOCK) return Object.keys(CHARS);
 const u=['erlik','ulgen'];
 RESCUE.sky.slice(0,Math.min(8,PROG.sky.done)).forEach(x=>u.push(x));
 RESCUE.under.slice(0,Math.min(8,PROG.under.done)).forEach(x=>u.push(x));
 if(PROG.sky.done>=9)u.push('erlik_m');if(PROG.under.done>=9)u.push('ulgen_m');
 return u;
}
function unlockedChars(){const u=rescuedChars();for(const g of tmgGet().ch)if(CHARS[g]&&!u.includes(g))u.push(g);return u}
const isUnlocked=id=>unlockedChars().includes(id);
function unlockHint(id){
 if(id==='erlik_m') return "Erlik ile Göğün 9 Katı'nı 9. kez bitirince açılır.";
 if(id==='ulgen_m') return "Ülgen ile Yeraltının 9 Katı'nı 9. kez bitirince açılır.";
 for(const [k,P] of Object.entries(PATHS)){const i=RESCUE[k].indexOf(id);if(i>=0)return `${P.name} ${i+1}. kez bitirilince esaretten kurtarılır (${k==='sky'?'Erlik ya da kurtarılmış bir yeraltı tanrısıyla':'Ülgen ya da kurtarılmış bir gök tanrısıyla'}).`}
 return '';
}
function fixPicks(){for(const sd of ['red','blue'])if(!canPick(sd,MS.chars[sd]))MS.chars[sd]=sd==='red'?'erlik':'ulgen'}
const canPick=(side,id)=>isUnlocked(id)||(MS.kind==='1p'&&side!==MS.side);
function rosterOf(side){return side==='red'?['erlik',...PATHS.under.foes.slice(0,8),'erlik_m']:['ulgen',...PATHS.sky.foes.slice(0,8),'ulgen_m']}

/* ================= MENÜ EKRANLARI ================= */
const DIFF_ICON={normal:'easy',hard:'normal',legend:'hard',myth:'legend'};
const MKT_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="#f3d58a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8.5h14l1 11.5H4z"/><path d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4"/></svg>';
const MI={ // menü simgeleri
 daily:'<svg viewBox="0 0 24 24"><path d="M4 5h16v16H4zM4 9h16v1.6H4zM8 2.5h1.8V7H8zM14.2 2.5H16V7h-1.8z"/><path d="M12 12.2l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z"/></svg>',
 duel:'<svg viewBox="0 0 24 24"><path d="M6 2h12v2h-1.5c0 4-2.5 6-4 8 1.5 2 4 4 4 8H18v2H6v-2h1.5c0-4 2.5-6 4-8-1.5-2-4-4-4-8H6zm3.6 2c.2 2.8 1.6 4.4 2.4 5.4.8-1 2.2-2.6 2.4-5.4zM12 15c-1 1.2-2.4 2.6-2.4 5h4.8c0-2.4-1.4-3.8-2.4-5z"/></svg>',
 kurul:'<svg viewBox="0 0 24 24"><path d="M9 3h6v8H9zM3.5 9.5l5.2-3 3 5.2-5.2 3zM20.5 9.5l-5.2-3-3 5.2 5.2 3zM7 14h10v7H7z" opacity=".95"/></svg>',
 tower:'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="none" stroke="#e8c26a" stroke-width="2.4"/><g transform="translate(32 34) scale(1.12) translate(-32 -34)"><g fill="none" stroke="#e8c26a" stroke-linecap="round" stroke-linejoin="round"><path d="M28.8 45L30.5 42.5L33.4 40.0L34.6 37.5L33.2 35.0L30.9 32.5L30.0 30.0M35.2 45L33.5 42.5L30.6 40.0L29.4 37.5L30.8 35.0L33.1 32.5L34.0 30.0" stroke-width="2.2"/><path d="M32.0 30.0Q28.6 28.4 24.9 27.6M32.0 30.0Q29.8 27.0 27.6 23.9M32.0 30.0Q31.8 26.2 32.0 22.5M32.0 30.0Q34.4 27.1 36.4 23.9M32.0 30.0Q35.5 28.7 39.1 27.6" stroke-width="1.9"/><path d="M32.0 45.0Q34.5 45.2 36.8 46.3M32.0 45.0Q34.0 46.6 35.0 49.0M32.0 45.0Q33.0 47.5 32.0 50.0M32.0 45.0Q30.6 47.1 29.0 49.0M32.0 45.0Q29.7 45.9 27.2 46.3" stroke-width="1.6"/><path d="M24.9 27.6Q22.1 27.0 19.5 27.9M24.9 27.6Q22.5 26.2 21.2 23.7M27.6 23.9Q25.2 22.7 22.9 21.3M27.6 23.9Q28.2 21.1 26.9 18.5M32.0 22.5Q29.8 20.6 29.7 17.6M32.0 22.5Q32.6 19.8 33.8 17.4M36.4 23.9Q36.8 21.2 36.9 18.5M36.4 23.9Q38.3 21.9 41.1 21.4M39.1 27.6Q41.3 26.0 43.0 23.9M39.1 27.6Q41.7 29.2 44.5 28.2" stroke-width="1.3"/><path d="M36.8 46.3Q38.6 46.2 40.4 46.1M36.8 46.3Q38.5 47.2 39.6 48.6M35.0 49.0Q36.2 50.4 38.0 51.0M35.0 49.0Q35.3 50.8 36.0 52.4M32.0 50.0Q33.0 51.6 33.3 53.4M32.0 50.0Q31.5 51.7 30.6 53.3M29.0 49.0Q27.8 50.5 27.9 52.4M29.0 49.0Q27.2 49.5 25.8 50.7M27.2 46.3Q26.0 47.8 24.3 48.4M27.2 46.3Q25.4 46.1 23.6 45.7" stroke-width="1.1"/><path d="M19.5 27.9Q17.5 28.2 15.9 29.4M19.5 27.9Q17.3 28.1 15.9 26.5M21.2 23.7Q19.7 22.2 17.5 22.4M21.2 23.7Q20.2 22.0 19.8 20.1M22.9 21.3Q20.9 22.0 19.0 20.9M22.9 21.3Q22.3 19.3 20.3 18.4M26.9 18.5Q26.4 16.5 24.5 15.5M26.9 18.5Q26.6 16.5 27.6 14.7M29.7 17.6Q27.7 16.8 27.0 14.8M29.7 17.6Q29.4 15.6 29.9 13.7M33.8 17.4Q34.8 15.5 34.0 13.5M33.8 17.4Q35.5 16.3 36.7 14.7M36.9 18.5Q36.5 16.6 35.5 14.9M36.9 18.5Q38.3 17.1 39.1 15.3M41.1 21.4Q42.5 20.0 43.7 18.5M41.1 21.4Q43.1 21.5 45.0 20.9M43.0 23.9Q43.3 21.9 44.5 20.3M43.0 23.9Q44.8 23.2 46.6 22.3M44.5 28.2Q46.4 28.0 48.3 27.4M44.5 28.2Q46.4 28.7 47.9 30.2" stroke-width="0.9"/><path d="M40.4 46.1Q41.5 45.5 42.7 44.9M40.4 46.1Q41.6 46.7 42.9 46.9M39.6 48.6Q40.7 49.4 42.1 49.4M39.6 48.6Q40.3 49.7 41.0 50.8M38.0 51.0Q39.3 50.8 40.6 51.3M38.0 51.0Q38.3 52.4 39.6 53.1M36.0 52.4Q36.7 53.6 37.7 54.4M36.0 52.4Q35.5 53.7 35.6 55.0M33.3 53.4Q34.4 54.1 35.1 55.2M33.3 53.4Q33.2 54.7 33.3 56.0M30.6 53.3Q30.4 54.6 30.4 55.9M30.6 53.3Q29.9 54.5 28.8 55.2M27.9 52.4Q28.6 53.6 28.1 55.0M27.9 52.4Q27.0 53.4 26.0 54.2M25.8 50.7Q25.0 51.7 24.1 52.7M25.8 50.7Q24.5 50.8 23.2 50.6M24.3 48.4Q23.3 49.4 23.0 50.7M24.3 48.4Q22.9 48.4 21.8 49.2M23.6 45.7Q22.3 45.7 21.2 46.4M23.6 45.7Q22.4 45.2 21.6 44.0" stroke-width="0.7"/><path d="M15.9 29.4Q15.3 30.8 13.8 31.2M15.9 29.4Q14.4 29.7 13.1 29.0M15.9 26.5Q14.5 26.9 13.1 26.7M15.9 26.5Q14.6 25.7 14.1 24.3M17.5 22.4Q16.1 22.7 14.7 22.4M17.5 22.4Q16.8 21.0 15.4 20.6M19.8 20.1Q18.4 19.6 17.6 18.3M19.8 20.1Q19.9 18.7 19.6 17.3M19.0 20.9Q17.8 21.8 16.3 21.5M19.0 20.9Q17.8 20.3 16.7 19.3M20.3 18.4Q19.1 17.6 17.7 17.4M20.3 18.4Q19.9 17.1 19.4 15.8M24.5 15.5Q23.2 15.1 22.0 14.3M24.5 15.5Q24.4 14.1 24.1 12.7M27.6 14.7Q28.1 13.2 27.1 12.0M27.6 14.7Q28.3 13.5 29.3 12.5M27.0 14.8Q25.9 13.9 24.4 13.8M27.0 14.8Q26.9 13.4 26.1 12.2M29.9 13.7Q30.1 12.2 28.9 11.1M29.9 13.7Q30.8 12.6 31.2 11.2M34.0 13.5Q33.4 12.2 32.9 10.9M34.0 13.5Q35.1 12.6 35.3 11.1M36.7 14.7Q37.1 13.4 37.9 12.2M36.7 14.7Q38.1 14.6 39.3 13.9M35.5 14.9Q34.8 13.6 33.5 12.9M35.5 14.9Q36.0 13.5 35.7 12.1M39.1 15.3Q40.1 14.1 39.8 12.6M39.1 15.3Q40.6 15.2 41.6 14.0M43.7 18.5Q44.1 17.1 44.6 15.8M43.7 18.5Q44.8 17.3 46.3 17.4M45.0 20.9Q45.9 19.7 47.4 19.5M45.0 20.9Q46.4 21.0 47.7 21.5M44.5 20.3Q43.9 18.9 44.7 17.5M44.5 20.3Q45.8 19.6 46.4 18.3M46.6 22.3Q47.5 21.3 48.3 20.1M46.6 22.3Q47.9 22.6 49.3 22.4M48.3 27.4Q49.7 27.0 50.5 25.7M48.3 27.4Q49.8 27.2 51.0 28.0M47.9 30.2Q49.2 30.9 50.7 30.3M47.9 30.2Q48.9 31.1 49.5 32.5" stroke-width="0.6"/></g><g stroke="none"><ellipse cx="12.7" cy="32.3" rx="1.9" ry="1" transform="rotate(-226 12.7 32.3)"/><ellipse cx="12.3" cy="30.7" rx="1.9" ry="1" transform="rotate(-160 12.3 30.7)"/><ellipse cx="12.3" cy="31.8" rx="1.9" ry="1" transform="rotate(-201 12.3 31.8)"/><ellipse cx="11.5" cy="29.0" rx="1.9" ry="1" transform="rotate(-178 11.5 29.0)"/><ellipse cx="11.7" cy="29.8" rx="1.9" ry="1" transform="rotate(-208 11.7 29.8)"/><ellipse cx="11.5" cy="28.7" rx="1.9" ry="1" transform="rotate(-167 11.5 28.7)"/><ellipse cx="12.1" cy="25.5" rx="1.9" ry="1" transform="rotate(-128 12.1 25.5)"/><ellipse cx="11.7" cy="25.9" rx="1.9" ry="1" transform="rotate(-149 11.7 25.9)"/><ellipse cx="12.1" cy="28.0" rx="1.9" ry="1" transform="rotate(-232 12.1 28.0)"/><ellipse cx="13.4" cy="22.9" rx="1.9" ry="1" transform="rotate(-114 13.4 22.9)"/><ellipse cx="12.5" cy="24.4" rx="1.9" ry="1" transform="rotate(-182 12.5 24.4)"/><ellipse cx="12.6" cy="24.8" rx="1.9" ry="1" transform="rotate(-199 12.6 24.8)"/><ellipse cx="14.0" cy="21.0" rx="1.9" ry="1" transform="rotate(-117 14.0 21.0)"/><ellipse cx="13.1" cy="22.3" rx="1.9" ry="1" transform="rotate(-175 13.1 22.3)"/><ellipse cx="13.3" cy="21.8" rx="1.9" ry="1" transform="rotate(-156 13.3 21.8)"/><ellipse cx="14.7" cy="19.1" rx="1.9" ry="1" transform="rotate(-114 14.7 19.1)"/><ellipse cx="15.8" cy="19.1" rx="1.9" ry="1" transform="rotate(-76 15.8 19.1)"/><ellipse cx="15.5" cy="19.0" rx="1.9" ry="1" transform="rotate(-86 15.5 19.0)"/><ellipse cx="16.1" cy="18.8" rx="1.9" ry="1" transform="rotate(-199 16.1 18.8)"/><ellipse cx="16.1" cy="17.9" rx="1.9" ry="1" transform="rotate(-167 16.1 17.9)"/><ellipse cx="16.7" cy="17.0" rx="1.9" ry="1" transform="rotate(-125 16.7 17.0)"/><ellipse cx="18.9" cy="15.8" rx="1.9" ry="1" transform="rotate(-115 18.9 15.8)"/><ellipse cx="18.8" cy="15.9" rx="1.9" ry="1" transform="rotate(-119 18.8 15.9)"/><ellipse cx="20.6" cy="16.1" rx="1.9" ry="1" transform="rotate(-49 20.6 16.1)"/><ellipse cx="14.8" cy="20.9" rx="1.9" ry="1" transform="rotate(-158 14.8 20.9)"/><ellipse cx="15.0" cy="20.5" rx="1.9" ry="1" transform="rotate(-145 15.0 20.5)"/><ellipse cx="16.0" cy="23.0" rx="1.9" ry="1" transform="rotate(-258 16.0 23.0)"/><ellipse cx="15.6" cy="18.2" rx="1.9" ry="1" transform="rotate(-135 15.6 18.2)"/><ellipse cx="15.4" cy="20.2" rx="1.9" ry="1" transform="rotate(-214 15.4 20.2)"/><ellipse cx="15.3" cy="20.1" rx="1.9" ry="1" transform="rotate(-208 15.3 20.1)"/><ellipse cx="17.4" cy="15.8" rx="1.9" ry="1" transform="rotate(-100 17.4 15.8)"/><ellipse cx="17.5" cy="15.8" rx="1.9" ry="1" transform="rotate(-98 17.5 15.8)"/><ellipse cx="16.1" cy="17.4" rx="1.9" ry="1" transform="rotate(-180 16.1 17.4)"/><ellipse cx="19.9" cy="14.3" rx="1.9" ry="1" transform="rotate(-71 19.9 14.3)"/><ellipse cx="17.9" cy="15.3" rx="1.9" ry="1" transform="rotate(-163 17.9 15.3)"/><ellipse cx="19.8" cy="14.2" rx="1.9" ry="1" transform="rotate(-75 19.8 14.2)"/><ellipse cx="20.7" cy="13.3" rx="1.9" ry="1" transform="rotate(-141 20.7 13.3)"/><ellipse cx="21.7" cy="12.7" rx="1.9" ry="1" transform="rotate(-99 21.7 12.7)"/><ellipse cx="20.4" cy="14.3" rx="1.9" ry="1" transform="rotate(-178 20.4 14.3)"/><ellipse cx="23.2" cy="11.4" rx="1.9" ry="1" transform="rotate(-124 23.2 11.4)"/><ellipse cx="23.2" cy="11.4" rx="1.9" ry="1" transform="rotate(-124 23.2 11.4)"/><ellipse cx="22.8" cy="11.7" rx="1.9" ry="1" transform="rotate(-143 22.8 11.7)"/><ellipse cx="25.8" cy="11.1" rx="1.9" ry="1" transform="rotate(-147 25.8 11.1)"/><ellipse cx="25.6" cy="11.5" rx="1.9" ry="1" transform="rotate(-163 25.6 11.5)"/><ellipse cx="28.4" cy="11.1" rx="1.9" ry="1" transform="rotate(-34 28.4 11.1)"/><ellipse cx="29.3" cy="10.9" rx="1.9" ry="1" transform="rotate(-90 29.3 10.9)"/><ellipse cx="30.5" cy="11.4" rx="1.9" ry="1" transform="rotate(-41 30.5 11.4)"/><ellipse cx="30.8" cy="12.2" rx="1.9" ry="1" transform="rotate(-10 30.8 12.2)"/><ellipse cx="23.0" cy="14.6" rx="1.9" ry="1" transform="rotate(-209 23.0 14.6)"/><ellipse cx="23.5" cy="12.5" rx="1.9" ry="1" transform="rotate(-127 23.5 12.5)"/><ellipse cx="24.2" cy="12.2" rx="1.9" ry="1" transform="rotate(-97 24.2 12.2)"/><ellipse cx="24.6" cy="11.7" rx="1.9" ry="1" transform="rotate(-163 24.6 11.7)"/><ellipse cx="25.4" cy="10.8" rx="1.9" ry="1" transform="rotate(-118 25.4 10.8)"/><ellipse cx="24.6" cy="11.5" rx="1.9" ry="1" transform="rotate(-157 24.6 11.5)"/><ellipse cx="29.6" cy="9.7" rx="1.9" ry="1" transform="rotate(-63 29.6 9.7)"/><ellipse cx="30.0" cy="10.0" rx="1.9" ry="1" transform="rotate(-46 30.0 10.0)"/><ellipse cx="28.2" cy="9.7" rx="1.9" ry="1" transform="rotate(-118 28.2 9.7)"/><ellipse cx="31.9" cy="9.8" rx="1.9" ry="1" transform="rotate(-66 31.9 9.8)"/><ellipse cx="31.1" cy="9.6" rx="1.9" ry="1" transform="rotate(-92 31.1 9.6)"/><ellipse cx="31.6" cy="9.7" rx="1.9" ry="1" transform="rotate(-76 31.6 9.7)"/><ellipse cx="31.9" cy="9.8" rx="1.9" ry="1" transform="rotate(-133 31.9 9.8)"/><ellipse cx="31.4" cy="10.6" rx="1.9" ry="1" transform="rotate(-168 31.4 10.6)"/><ellipse cx="31.7" cy="10.0" rx="1.9" ry="1" transform="rotate(-142 31.7 10.0)"/><ellipse cx="35.6" cy="9.5" rx="1.9" ry="1" transform="rotate(-80 35.6 9.5)"/><ellipse cx="36.8" cy="10.5" rx="1.9" ry="1" transform="rotate(-22 36.8 10.5)"/><ellipse cx="36.8" cy="10.5" rx="1.9" ry="1" transform="rotate(-23 36.8 10.5)"/><ellipse cx="39.1" cy="11.3" rx="1.9" ry="1" transform="rotate(-37 39.1 11.3)"/><ellipse cx="37.7" cy="10.6" rx="1.9" ry="1" transform="rotate(-95 37.7 10.6)"/><ellipse cx="38.5" cy="10.7" rx="1.9" ry="1" transform="rotate(-67 38.5 10.7)"/><ellipse cx="40.5" cy="12.8" rx="1.9" ry="1" transform="rotate(-45 40.5 12.8)"/><ellipse cx="40.5" cy="15.1" rx="1.9" ry="1" transform="rotate(45 40.5 15.1)"/><ellipse cx="40.9" cy="14.1" rx="1.9" ry="1" transform="rotate(4 40.9 14.1)"/><ellipse cx="32.8" cy="11.5" rx="1.9" ry="1" transform="rotate(-115 32.8 11.5)"/><ellipse cx="33.4" cy="11.3" rx="1.9" ry="1" transform="rotate(-95 33.4 11.3)"/><ellipse cx="32.0" cy="12.3" rx="1.9" ry="1" transform="rotate(-156 32.0 12.3)"/><ellipse cx="37.0" cy="11.1" rx="1.9" ry="1" transform="rotate(-40 37.0 11.1)"/><ellipse cx="35.3" cy="10.6" rx="1.9" ry="1" transform="rotate(-106 35.3 10.6)"/><ellipse cx="37.0" cy="11.1" rx="1.9" ry="1" transform="rotate(-38 37.0 11.1)"/><ellipse cx="40.3" cy="11.1" rx="1.9" ry="1" transform="rotate(-72 40.3 11.1)"/><ellipse cx="40.4" cy="11.1" rx="1.9" ry="1" transform="rotate(-70 40.4 11.1)"/><ellipse cx="39.0" cy="11.2" rx="1.9" ry="1" transform="rotate(-120 39.0 11.2)"/><ellipse cx="42.9" cy="13.2" rx="1.9" ry="1" transform="rotate(-31 42.9 13.2)"/><ellipse cx="43.2" cy="14.0" rx="1.9" ry="1" transform="rotate(-2 43.2 14.0)"/><ellipse cx="43.2" cy="14.1" rx="1.9" ry="1" transform="rotate(2 43.2 14.1)"/><ellipse cx="45.6" cy="14.5" rx="1.9" ry="1" transform="rotate(-54 45.6 14.5)"/><ellipse cx="46.0" cy="14.9" rx="1.9" ry="1" transform="rotate(-33 46.0 14.9)"/><ellipse cx="45.6" cy="14.6" rx="1.9" ry="1" transform="rotate(-52 45.6 14.6)"/><ellipse cx="46.9" cy="15.9" rx="1.9" ry="1" transform="rotate(-69 46.9 15.9)"/><ellipse cx="47.7" cy="16.6" rx="1.9" ry="1" transform="rotate(-30 47.7 16.6)"/><ellipse cx="47.9" cy="17.4" rx="1.9" ry="1" transform="rotate(-1 47.9 17.4)"/><ellipse cx="48.8" cy="18.7" rx="1.9" ry="1" transform="rotate(-33 48.8 18.7)"/><ellipse cx="48.1" cy="18.1" rx="1.9" ry="1" transform="rotate(-67 48.1 18.1)"/><ellipse cx="47.4" cy="17.9" rx="1.9" ry="1" transform="rotate(-91 47.4 17.9)"/><ellipse cx="49.1" cy="20.7" rx="1.9" ry="1" transform="rotate(-31 49.1 20.7)"/><ellipse cx="49.1" cy="20.8" rx="1.9" ry="1" transform="rotate(-29 49.1 20.8)"/><ellipse cx="48.7" cy="20.3" rx="1.9" ry="1" transform="rotate(-51 48.7 20.3)"/><ellipse cx="44.5" cy="15.9" rx="1.9" ry="1" transform="rotate(-99 44.5 15.9)"/><ellipse cx="44.0" cy="16.1" rx="1.9" ry="1" transform="rotate(-117 44.0 16.1)"/><ellipse cx="44.5" cy="15.9" rx="1.9" ry="1" transform="rotate(-99 44.5 15.9)"/><ellipse cx="47.1" cy="16.8" rx="1.9" ry="1" transform="rotate(-65 47.1 16.8)"/><ellipse cx="45.9" cy="16.8" rx="1.9" ry="1" transform="rotate(-111 45.9 16.8)"/><ellipse cx="47.8" cy="17.4" rx="1.9" ry="1" transform="rotate(-32 47.8 17.4)"/><ellipse cx="49.9" cy="20.5" rx="1.9" ry="1" transform="rotate(13 49.9 20.5)"/><ellipse cx="49.9" cy="20.0" rx="1.9" ry="1" transform="rotate(-6 49.9 20.0)"/><ellipse cx="49.1" cy="18.7" rx="1.9" ry="1" transform="rotate(-61 49.1 18.7)"/><ellipse cx="50.9" cy="22.0" rx="1.9" ry="1" transform="rotate(-15 50.9 22.0)"/><ellipse cx="50.5" cy="21.3" rx="1.9" ry="1" transform="rotate(-46 50.5 21.3)"/><ellipse cx="50.9" cy="22.9" rx="1.9" ry="1" transform="rotate(16 50.9 22.9)"/><ellipse cx="50.0" cy="24.2" rx="1.9" ry="1" transform="rotate(-107 50.0 24.2)"/><ellipse cx="50.4" cy="24.1" rx="1.9" ry="1" transform="rotate(-92 50.4 24.1)"/><ellipse cx="51.9" cy="24.9" rx="1.9" ry="1" transform="rotate(-29 51.9 24.9)"/><ellipse cx="52.4" cy="28.9" rx="1.9" ry="1" transform="rotate(31 52.4 28.9)"/><ellipse cx="51.6" cy="29.5" rx="1.9" ry="1" transform="rotate(67 51.6 29.5)"/><ellipse cx="52.6" cy="27.9" rx="1.9" ry="1" transform="rotate(-4 52.6 27.9)"/><ellipse cx="52.2" cy="30.0" rx="1.9" ry="1" transform="rotate(-13 52.2 30.0)"/><ellipse cx="51.3" cy="31.8" rx="1.9" ry="1" transform="rotate(67 51.3 31.8)"/><ellipse cx="51.5" cy="31.7" rx="1.9" ry="1" transform="rotate(60 51.5 31.7)"/><ellipse cx="48.6" cy="33.8" rx="1.9" ry="1" transform="rotate(121 48.6 33.8)"/><ellipse cx="50.4" cy="33.8" rx="1.9" ry="1" transform="rotate(54 50.4 33.8)"/><ellipse cx="50.6" cy="33.5" rx="1.9" ry="1" transform="rotate(43 50.6 33.5)"/></g></g></svg>',
 cup:'<svg viewBox="0 0 24 24"><path d="M2 3h4v2H4v4h4v2H4v4h2v2H2zM22 3h-4v2h2v4h-4v2h4v4h-2v2h4zM8 9h3v6H8v-1.6h1.4v-2.8H8zM16 9h-3v6h3v-1.6h-1.4v-2.8H16zM10 20h4v2h-4z"/></svg>',
 camp:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2v8l6.9 4A8 8 0 0 1 12 20zM12 4a8 8 0 0 0-6.9 12L12 12z"/></svg>',
 net:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 4.4 6.2 4.4 9.5S15 18.5 12 21.5M12 2.5C9 5.5 7.6 8.7 7.6 12S9 18.5 12 21.5"/></svg>',
 one:'<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.5"/><path d="M3.5 21c0-5 4-8 8.5-8s8.5 3 8.5 8z"/></svg>',
 two:'<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3.6"/><circle cx="16.5" cy="8" r="3.6"/><path d="M1 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5zM14 20c0-2-.6-3.8-1.7-5.2 1.2-.8 2.6-1.3 4.2-1.3 3.8 0 6.5 2.5 6.5 6.5z"/></svg>',
 scn:'<svg viewBox="0 0 24 24"><path d="M3 21h4v-4h4v-4h4V9h4V5h2v2h-0v0h-2v4h-4v4h-4v4H7v4H3z"/></svg>',
 tut:'<svg viewBox="0 0 24 24"><path d="M12 3L1 9l11 6 9-4.9V17h2V9zM5 13.2V17l7 4 7-4v-3.8l-7 3.8z"/></svg>',
 stat:'<svg viewBox="0 0 24 24"><path d="M7 4h10v3a5 5 0 0 1-10 0zM5 5h2v2a2 2 0 0 1-2-2zm12 0h2a2 2 0 0 1-2 2zM10 12h4v4h3v4H7v-4h3z"/></svg>',
 rules:'<svg viewBox="0 0 24 24"><path d="M5 3h11l3 3v15H5zM8 8h8v1.6H8zm0 4h8v1.6H8zm0 4h5v1.6H8z"/></svg>',
 std:'<svg viewBox="0 0 24 24"><path d="M4 5h7v14H4zM13 5h7v14h-7z"/></svg>',
 asym:'<svg viewBox="0 0 24 24"><path d="M3 4h9v16H3zM14 8h7v12h-7z"/></svg>',
 events:EV_SVG,
 easy:'<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/></svg>',
 normal:'<svg viewBox="0 0 24 24"><path d="M20 2l-2 .5L8.5 12l-2-1.5L5 12l2.2 2.2L3 18.5 5.5 21l4.3-4.2L12 19l1.5-1.5-1.5-2L21.5 6 22 4z"/></svg>',
 legend:'<svg viewBox="0 0 24 24"><path d="M3 18h18l-1.6-10-4.9 4.2L12 4.5l-2.5 7.7L4.6 8z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="1"/><rect x="3" y="19.2" width="18" height="2.3" rx="1" fill="currentColor"/><circle cx="12" cy="3" r="1.4" fill="currentColor"/><circle cx="3.5" cy="7" r="1.2" fill="currentColor"/><circle cx="20.5" cy="7" r="1.2" fill="currentColor"/></svg>',
 hard:'<svg viewBox="0 0 24 24"><path d="M12 2C7 2 3.5 5.6 3.5 10.2c0 2.8 1.3 4.8 3.3 6v3.3c0 .6.4 1 1 1h1.4v-2.3h1.6v2.3h2.4v-2.3h1.6v2.3h1.4c.6 0 1-.4 1-1v-3.3c2-1.2 3.3-3.2 3.3-6C20.5 5.6 17 2 12 2z"/></svg>',
};
const MODEDESC={std:'İki taraf da aynı 48 kartlık desteyle oynar. Saf strateji: kazanan, kartlarını daha iyi kullanan olur.',
 asym:'Taraflar farklı destelerle oynar: Erlik tarafı saldırı, Ülgen tarafı savunma odaklıdır. İstersen karakterlerin özel yeteneklerini açabilirsin. Her tanrı dengeye göre farklı bir sağlıkla (28–34) başlar; sağlık yine en fazla 39 olabilir.'};
const DIFFDESC={easy:'Rakip mantıklı ama basit kurallarla oynar: kalkan kurar, gerektiğinde iyileşir. Kuralları öğrenmek için ideal.',
 normal:'Rakip mantıklı ama basit kurallarla oynar: kalkan kurar, gerektiğinde iyileşir. Kuralları öğrenmek için ideal.',
 hard:'Rakip her olası kart üçlüsünü ve savunma sırasını hesaplar; hata affetmez.',
 legend:'Rakip her kararını olasılıkla verir: hangi kartı atacağını, hangi yeteneği ne zaman kullanacağını ve ne oynayacağını oyunu birkaç gün ileri oynayarak dener.',
 myth:'Ustaların ustası. Zor\'un yaptığı her şeyi daha çok seçenekle, daha çok denemeyle ve oyunu bir gün daha ileri oynatarak yapar; düşünmeye iki kat zaman ayırır. En zorlu rakip.'};
const SIDEFOCUS={red:'<b>Saldırı odaklı:</b> Daha çok ve daha güçlü kılıç, daha çok Ölümcül darbe ve Hızlı saldırı; ama daha az kalkan ve sağlık.',
 blue:'<b>Savunma odaklı:</b> Daha çok kalkan, (+) birleşebilir kalkan, sağlık ve çekiç; ama daha az kılıç.'};
let MSTACK=[];
// ilk kez açılan senaryo ekranlarında adım adım rehber
// Kut Bitig: oyunun dünyasındaki tanrı hikâyeleri (Altay ve Türk mitolojisinden esinlenmiştir)
const LORE={
 erlik:'Yeraltının, ölümün ve karanlığın hükümdarıdır. Kara sarayında hüküm sürer ve ölülerin ruhlarını kendi diyarına kabul eder. Hastalıkların, felaketlerin ve karanlık ruhların efendisidir. Kara sakalı, korkutucu bakışları ve yılanlardan yapılmış kamçısıyla tasvir edilir. İnsanların korkularını ve zaaflarını bilir, onların ruhlarını kendi egemenliği altına almak ister. Ölümün ve yaşamın karşıtlığını temsil eder.',
 ulgen:'Göğün, aydınlığın, yaratılışın ve iyiliğin hükümdarıdır. Altın sarayında oturur ve göklerin en yüce kudretlerinden biri olarak kabul edilir. İnsanlara yaşam, bereket ve düzen bahşeder; doğanın döngüsünü ve evrenin dengesini gözetir. Yıldırım, gök gürültüsü ve yağmur onun kudretinin işaretleridir. Erlik\'in karanlık hükümdarlığına karşı göksel düzenin koruyucusudur.',
 pura:'Ülgen\'in göksel oğullarından biridir. Asil ve kudretli bir savaşçı olarak tanınır. Gökyüzünün enginliğini, özgürlüğü ve göksel orduların gücünü temsil eder. Fırtınalı göklerde ilerleyen kutsal atıyla gök diyarlarını dolaşır. Cesareti ve sarsılmaz iradesiyle göksel düzenin muhafızlarından biridir.',
 karsit:'Ülgen\'in en büyük ve en sevgili oğludur. Bilgeliği, merhameti ve koruyucu kudretiyle tanınır. Sarı atı, sarı dizginleri ve elindeki sarı kamış asasıyla tasvir edilir. İnsanların dualarını dinler, ihtiyaç sahiplerine yardım eder ve göksel iradeyi yeryüzüne taşır. Gök halkının en saygın hükümdarlarından biridir.',
 karakus:'Kartalın kudretini ve gökyüzünün hâkimiyetini temsil eden göksel varlıktır. Keskin gözleriyle dünyayı yükseklerden gözetler ve gökle yer arasındaki kutsal yolculuklarda rehberlik eder. Kanatlarının gölgesi geniş bozkırları kaplayacak kadar büyüktür. Özgürlüğün, keskin görüşün ve göksel koruyuculuğun simgesidir.',
 katay:'Demirciliğin ve depremin kudretli tanrısıdır. Demiri ateşte şekillendirir, cevherlere biçim verir ve demircilerin koruyuculuğunu üstlenir. Kırk boynuzlu kutsal bir boğaya sahiptir; boğanın yere vuruşları yeryüzünü sarsar, boynuzlarını toprağa geçirmesi ise büyük depremlere neden olur. Yaratıcılığın ve yıkımın aynı kudrette birleştiği tanrıdır.',
 ayata:'Ayın, gecenin ve zamanın döngüsünün koruyucusudur. Gecenin karanlığını gümüş ışığıyla aydınlatır ve gökyüzündeki değişimleri gözetir. İnsanların rüyaları, sezgileri ve gizli bilgileriyle ilişkilendirilir. Ayın evreleri onun kudretinin değişimini simgeler. Sessizliğin, bilgeliğin ve gecenin sırlarının sahibidir.',
 gunana:'Güneşin, yaşamın ve aydınlığın kutsal anasıdır. Işınlarıyla yeryüzünü ısıtır, bitkilere can verir ve canlıların yaşamını sürdürmesini sağlar. Şefkatin, bereketin, doğurganlığın ve umudun temsilcisidir. Her sabah doğuşuyla karanlığı uzaklaştırır ve dünyaya yeniden yaşam bahşeder. Göklerin anaç ve koruyucu kudretidir.',
 mergen:'Bilgeliğin, aklın, ilmin ve öngörünün tanrısıdır. Her şeyi bilen ve gören keskin zekâsıyla göksel düzenin sırlarını kavrar. Bilgiye ulaşmak isteyenlere yol gösterir, hakikati arayanları korur. Yayını ve okunu kullanan usta bir avcı olarak da tasvir edilir. Gücünü kaslarından değil, aklından ve bilgisinden alır.',
 kizagan:'Savaşın, cesaretin, zaferin ve mücadele ruhunun tanrısıdır. Savaşçıların koruyucusu olarak düşman karşısında korkusuzca duranlara kudret verir. Kızıl renkli zırhı, ateş gibi parlayan silahları ve savaş meydanlarındaki sarsılmaz iradesiyle tanınır. Yiğitliğin, kararlılığın ve savaşçı onurunun göksel temsilcisidir.',
 temir:'Erlik\'in oğullarından ve yeraltının kudretli hükümdarlarından biridir. Demir gibi sert iradesi ve sarsılmaz gücüyle tanınır. Kara demirden zırhı ve ağır silahlarıyla yeraltı ordularının muhafızlığını üstlenir. Dayanıklılığın, sertliğin ve amansız gücün temsilcisidir. Karşısına çıkan düşmanları iradesiyle ve kuvvetiyle ezip geçer.',
 yabas:'Erlik\'in oğullarından ve karanlık diyarın hükümdarlarından biridir. Sessizliği, sinsi hareketleri ve hesapçı doğasıyla tanınır. Yeraltının karanlık geçitlerini ve gizli yollarını gözetir. Düşmanlarını doğrudan karşısına almak yerine onları tuzaklarla ve aldatmacalarla alt etmeyi tercih eder. Gizliliğin ve karanlık stratejilerin efendisidir.',
 badis:'Erlik\'in oğullarından ve yeraltının kudretli beylerinden biridir. Hükümdarlık otoritesi, acımasızlığı ve karanlık iradesiyle tanınır. Yeraltı diyarındaki ruhlar üzerinde söz sahibidir ve babasının emirlerini yerine getiren güçlü bir yöneticidir. Korku salan varlığıyla karanlık sarayların ve yeraltı ordularının düzenini korur.',
 komur:'Erlik\'in oğullarından ve karanlığın derinliklerinde hüküm süren yeraltı tanrılarından biridir. İsmini aldığı kömür gibi simsiyah bir görünüşe sahiptir. Ateşin, küllerin ve boğucu dumanların efendisi olarak tasvir edilir. Bulunduğu yeri karanlığa ve dumana boğabilir. Yıkımın, küllerin ve sönmeyen karanlık ateşlerin temsilcisidir.',
 kistey:'Erlik\'in kızlarından ve yeraltının korkutucu dişil varlıklarından biridir. Sekiz gözüyle karanlığın her köşesini gözetler ve yeraltına giren yabancı ruhları takip eder. Şamanların ruhsal yolculuklarında karşılarına çıkarak yollarını şaşırtır ve onları karanlık diyarın derinliklerine çekmeye çalışır. Aldatmanın, gözetlemenin ve ruhları sınamanın efendisidir.',
 singay:'Erlik\'in oğullarından ve yeraltının güçlü hükümdarlarından biridir. Karanlık diyarın düzenini ve yeraltı ordularının disiplinini gözetir. Sert mizacı ve buyurgan karakteriyle tanınır. Emrindeki karanlık ruhları bir arada tutar ve Erlik\'in iradesinin yerine getirilmesini sağlar. Otoritenin, disiplinin ve acımasız hükümranlığın temsilcisidir.',
 matir:'Erlik\'in oğullarından ve yeraltının en güçlü savaşçılarından biridir. Taş bilekli Pay Matır olarak da anılır. Olağanüstü fiziksel gücü, taş gibi sert bedeni ve savaş meydanındaki korkusuzluğuyla tanınır. Ağır silahları kolaylıkla kullanır ve karşısına çıkan düşmanları ezip geçer. Ham kuvvetin, dayanıklılığın ve savaşçı kudretinin temsilcisidir.',
 karas:'Erlik\'in oğullarından ve yeraltının karanlık hükümdarlarından biridir. Yılanlarla ve zehirli yaratıklarla ilişkilendirilir. Karanlık geçitlerin, zehirlerin ve korkunun efendisi olarak tasvir edilir. Sessizce hareket eder, düşmanlarını sinsice takip eder ve zehrini bir silah gibi kullanır. Karanlığın, tehlikenin ve ölümcül sinsiliğin temsilcisidir.',
 erlik_m:'Efendi Erlik, yeraltının mutlak efendisidir. Göğün zindanlarına düşmüş bütün oğullarını ve kızlarını tek tek zincirlerinden kurtardığında Erlik Han gücünün doruğuna ulaştı. Artık Temir\'in demiri, Yabaş\'ın sinsiliği, Kömür\'ün ateşi ve Karaş\'ın zehri, hepsi onun elindedir. Kendi ordusunu kendisi seçer, karanlığın her silahını kuşanır. Kara sarayının kapıları ardına kadar açıldı ve yeraltının bütün ruhları onun adını fısıldıyor. Gök ile yer arasındaki denge artık onun karanlık iradesine bağlıdır.',
 ulgen_m:'Efendi Ülgen, göğün mutlak efendisidir. Yeraltının karanlık zindanlarına düşmüş bütün göksel tanrıları tek tek kurtardığında Ülgen Han uyandı. Artık Pura\'nın atı, Karakuş\'un kanatları, Gün Ana\'nın ışığı ve Mergen\'in okları, hepsi onun yanındadır. Göğün bütün armağanlarını kendisi seçer; yıldırım da yağmur da onun buyruğuyla iner. Altın sarayında ışık hiç bu kadar parlak olmamıştı. Gök ile yer arasındaki denge artık onun göksel düzeniyle korunur.',
};
const GUIDES={
 scnpick:[
  {v:'rh_secim_giris',t:()=>`<b>Hoş geldin, oğul.</b> Şimdi sana büyük bir yolculuğun hikâyesini anlatacağım. Bir kahraman seçer, 9 katlık bir yola çıkarsın: Göğe yükselirken katlar 1'den 9'a çıkar, Yeraltına inerken -1'den -9'a iner. Her katta başka bir tanrı ve kendi kuralı seni bekler; son katta ise Efendi.<br>Düşersen yol baştan başlar, ama kazandıkların seninle kalır.`},
  {sel:'.hctal',v:'rh_secim_tilsim',t:()=>`<b>Tılsım.</b> Bir yolculuk bittiğinde yolun sonunda iki tılsım parlar. Seçtiğini kahramanın boynuna asarsın; sonraki yolculuklarında ona güç verir. Üzerine gelirsen ne yaptığını görürsün.`},
  {sel:'.heropick',v:'rh_secim_kahraman',t:()=>`<b>Kahramanını seç.</b> Erlik Göğe yükselir, Ülgen Yeraltına iner. Kartın altında hangi katta olduğun, ${coin()} ${CUR} birikimin ve deste büyüklüğün yazar.<br>Zincirlerinden kurtardığın tanrılar da buraya katılır, onlarla da yola çıkabilirsin.`},
 ],
 map:[
  {sel:'.fl.cur',v:()=>gSky()?'rh_harita_kat_gok':'rh_harita_kat_yeralti',t:()=>gSky()?`<b>Bulunduğun kat.</b> Göğe yükseliş 9 kat sürer, oğul: 1. kattan 9. kata. Geçtiğin katlar işaretlenir; her zaferde bir <b>üst</b> kata çıkarsın.`:`<b>Bulunduğun kat.</b> Yeraltına iniş 9 kat sürer, oğul: -1. kattan -9. kata. Geçtiğin katlar işaretlenir; her zaferde bir <b>alt</b> kata inersin.`},
  {sel:'.scnside .rulebox',v:()=>gSky()?'rh_harita_kural_gok':'rh_harita_kural_yeralti',t:()=>`<b>Sıradaki rakip ve kat kuralı.</b> Her katın kendi töresi vardır; savaşa girmeden önce iyice oku. ${gSky()?'Alt':'Üst'} katların rakipleri zayıflatılmış destelerle başlar, ${gSky()?'yükseldikçe':'derinleştikçe'} güçlenirler.`},
  {sel:'.mapbadges',v:'rh_harita_kese',t:()=>`<b>Kesen ve desten.</b> ${coin()} ${CUR} birikimin ve destendeki kart sayısı burada durur; birine dokunursan ${SHOP} açılır. Yetenek hakların sağdaki kutudadır. Kahramanının kendi yetenekleri her maçta yenilenir; ${SHOP}'tan aldığın haklar ise bütün yol boyunca azalarak kullanılır, idareli harca.`},
  {sel:'.captive',v:'rh_harita_esir',t:()=>`<b>Esir tanrı.</b> Karşı taraf senin tanrılarından birini zindanında zincirle tutuyor. 9 katı bitirirsen zinciri kırılır; sana katılır, artık onu da kahraman olarak seçebilirsin.`},
  {sel:'.evmark',v:()=>gSky()?'rh_harita_olay_gok':'rh_harita_olay_yeralti',t:()=>`<b>Yol olayları.</b> ${gSky()?'3. ve 6.':'-3. ve -6.'} kattan sonra ve Efendi'den önce yolda bir şey seni bekler: bir kam ocağı, bir kut pınarı, belki bir Albastı'nın pazarlığı… Hangisinin çıkacağını kimse bilmez.`},
  {sel:'.shopbtn',v:'rh_harita_satig',t:()=>`<b>${SHOP}</b> eski Türkçede alışveriş demek. Her galibiyette katına göre ${CUR} kazanırsın (1. katta 30, her katta +5; 9. katta 70), üstüne kalan sağlığının yarısı kadar bonus (en fazla 15). Kaybedersen 10 ${CUR} teselli alırsın. Onları burada kart ve yeteneğe çevirirsin.`},
  {sel:'[data-act=m-fight]',v:()=>gSky()?'rh_harita_savas_gok':'rh_harita_savas_yeralti',t:()=>`Hazır olunca <b>Savaşa Başla</b>, oğul. Unutma: ikinci bir deneme yok. Düşersen ${gSky()?'1.':'-1.'} kattan başlarsın; ama aldığın kartlar, kalan hakların ve ${CUR}'ların seninle kalır.`},
 ],
 shop:[
  {sel:'.wallet',v:'rh_satig_giris',t:()=>`<b>${SHOP}'a hoş geldin, oğul!</b> Kesendeki ${coin()} ${CUR} burada görünür. Aldıkların yolculuk bitene kadar destende kalır; 9 katı bitirince kahraman ilk destesine döner.`},
  {sel:'.seg',v:'rh_satig_bolumler',t:()=>`Bu pazarın dört köşesi var:<br>• <b>Tanrı kartları:</b> kendi tarafındaki tanrıların özel kartları<br>• <b>Yetenekler:</b> kendi tarafının özel yetenekleri; tekrar aldıkça hakkı artar<br>• <b>Kartlar:</b> standart ve özellikli kartlar<br>• <b>Destem:</b> desteni gör, istemediğin kartları çıkar`},
  {sel:'.shopgrid .btn.buy',v:'rh_satig_fiyat',t:()=>`<b>Fiyat</b> kartın değeriyle hızla artar: zayıf kartlar ucuzdur, güçlüler pahalı. Aynı şeyi her yeniden alışında fiyatı ilk fiyatının yarısı kadar artar.<br>Bir kartın ne yaptığını merak edersen üzerine gel.`},
  {sel:'[data-act=m-stab-deck]',v:'rh_satig_guclendir',t:()=>`<b>Destem ve Güçlendir</b> bölümünde kartlarını demirci gibi döversin: değerini +1 artırabilir (en fazla 10), özelliksiz kılıçlara özellik ekleyebilir ya da ${coin()} ${PRICE.remove} ödeyerek zayıf kartları atabilirsin. Yalnız deste ${RUN_MIN_DECK} kartın altına inemez.`},
 ]};
let GD=null;
const gSky=()=>pathOf(MS.scnHero||'erlik')==='sky';
const gdSeen=k=>{try{return localStorage.getItem('evu_gd3_'+k)==='1'}catch(e){return true}};
function startGuide(k){
 if(gdSeen(k)||$('#menu').classList.contains('hidden'))return;
 const steps=GUIDES[k].filter(st=>!st.sel||document.querySelector('#mscreen '+st.sel));
 if(!steps.length)return;
 try{localStorage.setItem('evu_gd3_'+k,'1')}catch(e){}
 GD={k,steps,i:0};$('#mguide .gav').style.backgroundImage=`url(${ART.korkut})`;
 $('#mguide').classList.remove('hidden');showGuideStep();
}
function showGuideStep(){
 const g=$('#mguide'),st=GD.steps[GD.i],box=g.querySelector('.gbox'),spot=g.querySelector('.gspot');
 g.querySelector('.gtx').innerHTML=st.t();voiceStop();{const vk=typeof st.v==='function'?st.v():st.v;if(vk)voicePlay(vk,'korkut')}g.querySelector('.gst').textContent=`${GD.i+1} / ${GD.steps.length}`;
 $('#gnext').textContent=GD.i===GD.steps.length-1?'Anladım':'İleri ▸';
 box.style.animation='none';void box.offsetWidth;box.style.animation='';
 const el=st.sel&&document.querySelector('#mscreen '+st.sel);
 if(!el){g.classList.remove('sp');box.style.left=(800-230)+'px';box.style.top=(450-box.offsetHeight/2)+'px';return}
 const S=$('#stage').getBoundingClientRect(),k=S.width/STW,r=el.getBoundingClientRect();
 const x=(r.left-S.left)/k-8,y=(r.top-S.top)/k-8,w=r.width/k+16,h=r.height/k+16;
 Object.assign(spot.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});g.classList.add('sp');
 const bw=460,bh=box.offsetHeight,cl=v=>Math.max(14,Math.min(STW-bw-14,v));let bx,by;
 if(y+h+bh+18<900){bx=cl(x+w/2-bw/2);by=y+h+14}
 else if(y-bh-18>0){bx=cl(x+w/2-bw/2);by=y-bh-14}
 else if(x-bw-18>0){bx=x-bw-14;by=Math.max(14,Math.min(900-bh-14,y+h/2-bh/2))}
 else {bx=cl(x+w+14);by=Math.max(14,Math.min(900-bh-14,y+h/2-bh/2))}
 box.style.left=bx+'px';box.style.top=by+'px';
}
function endGuide(){voiceStop();GD=null;$('#mguide').classList.add('hidden')}
function guideNext(){if(!GD)return;sfx.click();if(++GD.i>=GD.steps.length)endGuide();else showGuideStep()}
function bindGuide(){
 $('#gnext').addEventListener('click',e=>{e.stopPropagation();guideNext()});
 $('#gskip').addEventListener('click',e=>{e.stopPropagation();sfx.click();endGuide()});
 $('#mguide').addEventListener('click',e=>e.stopPropagation());
 document.addEventListener('keydown',e=>{if(!GD)return;if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();guideNext()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();endGuide()}},true);
}
function showMenu(scr,push=true){
 if(scr!=='mdeck'&&(REFD||MDALLOW)){setRef(null);MDALLOW=null}
 if(push&&AC) sfx.whet();
 if(push&&MSTACK[MSTACK.length-1]!==scr) MSTACK.push(scr);
 const m=$('#menu');m.classList.remove('hidden','sky','under');
 setMusic(scr==='map'?MS.path:(scr==='shop'||scr==='event'||scr==='market')?'satig':'menu');
 hideTip();if(TW3)tw3Stop();
 if(scr!=='settings')OPT_SNAP=null;
 if(scr!=='mm'&&typeof mmStop==='function')mmStop();
 {const kb=document.querySelector('.kbub');if(kb&&['main','newgame','mode','xmodes','mp','online','stats','saves'].includes(scr)){voiceStop();kb.remove()}}
 if((scr!=='bitig'||MS.dtab==='prof')&&BIT_LAST){voiceStop();BIT_LAST=null}
 const H=MENU[scr]();CUR_SCR=scr;if(scr==='map')setTimeout(katGecis,250);if(scr==='cup')setTimeout(cupAnnounce,0);
 $('#mscreen').innerHTML=H;if(MOBIL)mobText($('#mscreen'));yaziOlc($('#mscreen'));if(scr==='map')zorUyar();if(MOBIL&&scr==='main')mcarInit();
 if(MOBIL&&(scr==='mode'||scr==='events')){const vb=document.querySelector('#mscreen .scr>.vbtns');if(vb){const c=document.createElement('div');c.className='mcorn';const bk=vb.querySelector('[data-act=m-back]'),nx=vb.querySelector('[data-act=m-next]');if(bk){bk.classList.add('cl');c.appendChild(bk)}if(nx){nx.className='btn cr';c.appendChild(nx)}vb.remove();$('#mscreen').appendChild(c)}}
 if(MOBIL){ // telefonda "Geri" düğmeleri yerine sol üstte ok
  const bs=[...document.querySelectorAll('#mscreen [data-act=m-back]')].filter(b=>/^\s*Geri\s*$/.test(b.textContent));
  if(bs.length){bs.forEach(b=>{const p=b.parentElement;b.remove();if(p&&(p.classList.contains('vbtns')||p.classList.contains('mcorn'))&&!p.children.length)p.remove()});
   $('#mscreen').insertAdjacentHTML('beforeend','<button class="mbk" data-act="m-back" aria-label="Geri"><svg viewBox="0 0 24 24"><path d="M14.5 5 7.5 12l7 7"/></svg></button>')}
  if(scr==='chars'){const ds=document.querySelector('#mscreen .cmid .diffsel');if(ds){const dd=ds.nextElementSibling;if(dd&&dd.classList.contains('dsd'))dd.remove()}
   const sn=document.querySelector('#mscreen .cmid .stdnote');if(sn){sn.classList.add('mnote');$('#mscreen').appendChild(sn)}
   const st=document.querySelector('#mscreen [data-act=m-start]');if(st)st.innerHTML='Savaşa<br>Başla'}
  if(scr==='map')scnFit();
  {const cg=document.querySelector('#mscreen .scr .cgrid');if(cg)$('#mscreen').appendChild(cg)}
 }
 if(scr==='mm')mmStart();
 if(scr==='tower'&&TWA){const f=TWA;TWA=null;setTimeout(f,450)}
 if(scr==='map'){m.classList.add(MS.path);buildMapFx();const tk=$('#htok');{MS.mapPrev=MS.mapPrev||{};const fl=runOf(MS.scnHero).floor,pv=MS.mapPrev[MS.scnHero],moved=pv!=null&&pv!==fl;MS.mapPrev[MS.scnHero]=fl;
   mapCamInit(moved?pv:fl,fl,tk)}stopEmbers();const cv=$('#embers');cv.getContext('2d').clearRect(0,0,STW,900)} else startEmbers();
 if(scr!=='map') m.classList.remove('sky','under');
 syncVer();
 if(GD&&GD.k!==scr)endGuide();
 if(GUIDES[scr]&&!gdSeen(scr))setTimeout(()=>startGuide(scr),scr==='map'?700:450);
}
let CUR_SCR='',BIT_LAST=null;
function syncVer(){const sp=$('#splash');const onMain=!$('#menu').classList.contains('hidden')&&CUR_SCR==='main'&&(!sp||sp.classList.contains('out'));$('#ver').style.display=onMain?'':'none'}
function menuBack(){MSTACK.pop();const s=MSTACK[MSTACK.length-1]||'main';MSTACK.pop();showMenu(s);sfx.click()}
function hideMenus(){['#menu','#end','#pass','#rules','#welcome'].forEach(x=>$(x).classList.add('hidden'));stopEmbers();syncVer();if(TW3)tw3Stop()}
function toMenu(scr='main'){if(RP)rpClose();talkClear();{const e=$('#clocks');if(e)e.remove()}
 MAINANIM=true;
 if(RUNNING){ABORT=true;wake()}
 TUT=null;coachOff();hideTip();$('#banner').innerHTML='';$('#banner').style.top='';stopBoardFx();
 ['#end','#pass','#rules'].forEach(x=>$(x).classList.add('hidden'));
 MSTACK=[];if(scr!=='main')MSTACK.push('main');
 showMenu(scr);
}
function steps(){
 const ev=MS.events&&OPT.defEv==='ask'&&!ageOf(MS.age).ev?['Olaylar']:[];
 const s=MS.kind==='2p'?['Mod',...ev,'Karakter']:(MS.kind==='scn'||MS.modeScn)?['Mod','Kahraman','Harita']:['Mod',...ev,'Karakter'];
 const cur=MSTACK[MSTACK.length-1];const map={mode:'Mod',diff:'Zorluk',events:'Olaylar',chars:'Karakter',scnpick:'Kahraman',map:'Harita',shop:SHOP};
 return `<div class="stepdots">${s.map(x=>`<i class="${map[cur]===x?'on':''}">${x}</i>`).join('')}</div>`;
}
let SCN_STYLE='hero'; // 'hero': öne çıkan senaryo düğmesi, 'top': en üstte
const cbtn=(act,icon,title,desc,cls='')=>`<button class="cbtn ${cls}" data-act="${act}" data-desc="${desc.replace(/"/g,'&quot;')}"><span class="ci">${icon}</span><b>${title}</b></button>`;
const descBox=()=>`<div class="cdesc" id="cdesc">Seçeneklerin üzerine gelince açıklaması burada görünür.</div>`;
const opt=(act,icon,title,desc,on)=>`<div class="opt ${on?'on':''}" data-act="${act}"><div class="oi">${icon}</div><div><b>${title}</b><span>${desc}</span></div><div class="chk">✔</div></div>`;
const MENU={
 main:()=>{const au=saveInfo(readSave('evu_auto'));const sl=MAINANIM?' slide':'';MAINANIM=false;return `<div class="mface e${sl}"><img src="${ART.full_erlik}"></div><div class="mface u${sl}"><img src="${ART.full_ulgen}"></div><div class="profbtn" data-act="m-prof"><span class="pav">${MI.one}</span><b>${esc(profName())}</b></div><div class="mktbtn" data-act="m-market" title="Market">${MKT_SVG}<span>Market</span><i>${tmgIc(22)}<b>${tmgGet().n}</b></i></div><div class="scr"><h1 class="gold runik">ERLİK <small>vs</small> ÜLGEN</h1>
  <div class="lead" style="max-width:520px">İyilik ile kötülüğün kadim savaşı</div>
  ${MOBIL?'<div class="mcarw"><i class="mcp l"></i><i class="mcp r"></i><i class="mch u">▲</i><i class="mch d">▼</i>':''}<div class="vbtns${MOBIL?' mcar':''}" style="margin-top:10px">
   ${au?`<button class="btn red" data-act="m-continue">Devam Et<div style="font-size:12.5px;font-weight:normal;opacity:.9">${au.kind} · Gün ${au.turn}</div></button>`:''}
   <button class="btn" data-act="m-new">Yeni Oyun</button>
   <button class="btn" data-act="m-saves">Kayıtlı Oyunlar</button>
   <button class="btn ghost" data-act="m-tut">Öğretici</button>
   <button class="btn ghost" data-act="m-bitig">Destan</button>
   <button class="btn ghost" data-act="m-stats">İstatistikler ve Başarımlar</button>
   <button class="btn ghost" data-act="m-settings">Ayarlar</button>
   <button class="btn ghost" data-act="rules">Kurallar</button>
   <button class="btn ghost" data-act="m-quit">Çıkış</button>
  </div>${MOBIL?'</div>':''}
  </div><img class="mlogo" src="${ART.logo}" alt="">`},
 market:()=>{oxRefund();const t=tmgGet(),tab=MS.mkTab||'ch',heroes=['red','blue'];
  const buy=(kind,id,pr,own,lbl='Açık')=>own?`<div class="mkown">✓ ${lbl}</div>`:`<button class="btn buy ${t.n>=pr?'':'no'}" data-act="m-mk-ask-${kind}-${id}">${tmgIc(20)} ${pr}</button>`;
  let body='';
  if(tab==='ch')body=heroes.map(sd=>{const L=[...RESCUE[sd==='red'?'sky':'under'],EFENDI_OF[sd==='red'?'sky':'under']];return `<div class="mkh ${sd}">${sd==='red'?'Yeraltı':'Gök'} tanrıları</div>`+L.map(g=>{const own=isUnlocked(g);return `<div class="mkc ${own?'own':''}" data-chtip="${g}"><div class="mkp ${sd}" style="background-image:url(&quot;${charPic(g)}&quot;)">${own?'':prcHTML(g)}</div><b>${CHARS[g].name}</b>${own||CHARS[g].master?'':`<span class="prn">${(t.pr[g]||[]).length} / 4 parça</span>`}${buy('ch',g,MKT.ch(g),own)}</div>`}).join('')}).join('');
  if(tab==='gc'){DKV={};body=heroes.map(sd=>`<div class="mkh ${sd}">${sd==='red'?'Yeraltı':'Gök'} kartları <small>Aldığın kartın dört değeri de çevrimiçi destende kullanılabilir.</small></div>`+RESCUE[sd==='red'?'sky':'under'].map(g=>{const uk=GODUQ[g],u=UNQ[uk],id='mg'+uk,c={id,side:sd,type:u.type,v:u.vals[3],sp:u.sp||null,u:uk};DKV[id]=c;return `<div class="mkc ${godCardOwn(g)?'own':''}">${cardHTML(c,{size:'small'})}<b>${u.name}</b><span>${CHARS[g].name} · ${u.vals.join(' · ')}</span>${buy('gc',g,MKT.gc(g),godCardOwn(g))}</div>`}).join('')).join('')}
  if(tab==='mc'){DKV={};const sd=MS.mkSd=MS.mkSd||'red';body=`<div class="mkh ${sd}">Market'e özel kartlar <span class="mksd">${['red','blue'].map(s=>`<button class="${s} ${s===sd?'on':''}" data-act="m-mk-sd-${s}">${s==='red'?'Yeraltı':'Gök'} yüzü</button>`).join('')}</span><small>Aldığın değer iki tarafın da çevrimiçi destesinde kullanılır. Özel kart sayılır.</small></div>`+Object.entries(MUQ).map(([k,u])=>{const v=MS.mkV&&MS.mkV[k]||u.vals[3],c={id:'mk'+k,side:sd,type:u.type,v,sp:null,u:k};DKV[c.id]=c;return `<div class="mkx"><div class="mkxc" data-act="m-mk-z-${k}">${cardHTML(c,{size:'small'})}</div><div class="mkxt"><b>${u.name}</b><em>${TNAME[u.type]}</em><p>${u.desc}</p><div class="mkxv">${u.vals.map(v=>`<div><i>${v}</i>${buy('mc',k+v,mcPrice(k,v),t.mc.includes(k+v),'Var')}</div>`).join('')}</div></div></div>`}).join('')}
  if(tab==='ab'){const HL=heroList();if(!HL.includes(MS.mkHero))MS.mkHero=HL.includes(MS.onChar)?MS.onChar:HL[0];const h=MS.mkHero,sd=CHARS[h].side,own=t.ab[h]||[];
   body=`<div class="mkheroes">${HL.map(g=>`<div class="mkhp ${CHARS[g].side} ${g===h?'on':''}" data-act="m-mk-h-${g}" title="${CHARS[g].name}" style="background-image:url(&quot;${charPic(g)}&quot;)"></div>`).join('')}</div><div class="mkh ${sd}">${CHARS[h].name} <small>Çevrimiçi maçlarda ${CHARS[h].name} ile hazır olur; maç öncesi seçersin (en fazla 5 yetenek). Maçta kullanınca biter, kullanmazsan sana kalır.</small></div>`+abPool(sd).map(a=>`<div class="sab"><div class="ab ${sd}" style="width:46px;height:46px;flex:none" data-ab="${sd}:${a.key}">${AB_SVG[a.key]}</div><div class="t"><b>${a.name}</b> <span class="o">${a.god?CHARS[a.god].name:(sd==='red'?'Erlik':'Ülgen')} · ${a.kind==='instant'?'Anlık':'Gizli'}</span><div>${a.desc}</div></div>${abKeys(h).includes(a.key)?'<div class="mkown">Kendi yeteneği</div>':buy('ab',a.key,MKT.ab(a),own.includes(a.key),'Hazır')}</div>`).join('')}
  if(tab==='bk')body=heroes.map(sd=>`<div class="mkh ${sd}">${sd==='red'?'Yeraltı':'Gök'} kart arkaları <small>Ortadaki simge, oynadığın tanrıya göre değişir. Çevrimiçi › Profil'den de seçebilirsin.</small></div>`+[null,...BK_M.map(m=>bkKey(m,sd))].map(k=>{const own=!k||t.bk.includes(k),on=backSel(sd)===k;
   return `<div class="mkc ${own?'own':''}"><div data-act="m-mk-3-${k||'arka_x_'+sd}">${bkFace(sd,k,null,'mk')}</div><b>${bkName(k)}</b><span>${k?bkSub(k)+' sezonu':'&nbsp;'}</span>${!own?buy('bk',k,MKT.bk(),false):on?'<div class="mkown">✓ Kullanılıyor</div>':`<button class="btn buy" data-act="m-mk-use-${sd}-${k||0}">Kullan</button>`}</div>`}).join('')).join('');
  const T=(k,l)=>`<button class="${tab===k?'on':''}" data-act="m-mk-tab-${k}">${l}</button>`;
  const A=MS.mkAsk;let ask='';
  if(A){const nm=A.kind==='ch'?CHARS[A.id].name:A.kind==='gc'?UNQ[GODUQ[A.id]].name:A.kind==='mc'?UNQ[A.id.slice(0,-1)].name+' '+A.id.slice(-1):A.kind==='ab'?ABALL.find(z=>z.key===A.id).name:bkName(A.id),ok=t.n>=A.pr;
   ask=`<div class="spmodal" data-act="m-mk-no"><div class="sppick panelbox" data-act="m-noop"><b style="font-size:1.25em">${nm}</b>${A.kind==='ab'?`<span class="o">${CHARS[MS.mkHero].name} ile 1 çevrimiçi maç · o maçta ${ABALL.find(z=>z.key===A.id).uses} kez kullanılır</span>`:''}<div>Fiyatı ${tmgIc(24)} <b>${A.pr}</b> · Sende ${tmgIc(24)} <b>${t.n}</b></div>${ok?'':`<div class="mkneed">${A.pr-t.n} Tamga daha gerekiyor. Günlük Kısmet'ten her gün Tamga kazanırsın.</div>`}<div class="spr">${ok?'<button class="btn red" data-act="m-mk-ok">Satın al</button>':''}<button class="btn ghost" data-act="m-mk-no">${ok?'Vazgeç':'Tamam'}</button></div></div></div>`}
  return `<div class="scr" style="gap:10px"><div class="shophead">${MKT_SVG.replace('<svg','<svg class="shopico"')}<div><h2 class="gold" style="margin:0">Market</h2><div class="o">${tab==='ab'?'Tamga ile çevrimiçi maçlara güç al':'Tamga ile kalıcı olarak aç'}</div></div><div class="wallet tmgw"><span data-act="m-mk-3-tamga">${tmgIc(32)}</span> <b>${t.n}</b> Tamga<button class="btn buy" disabled title="Yakında">+ Yakında</button></div></div>
   <div class="seg">${T('ch','Karakterler')}${T('gc','Tanrı kartları')}${T('mc','Market kartları')}${T('ab','Yetenekler')}${T('bk','Kart arkaları')}</div>
   <div class="mkgrid k-${tab}">${body}</div><div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-back">Geri</button></div></div>${ask}${MS.mkZ&&tab==='mc'?mkZoom():''}${MS.mk3?(setTimeout(mk3Kur,30),mk3HTML(MS.mk3)):''}`},
 newgame:()=>`<div class="scr"><h2 class="gold">Yeni Oyun</h2>
  <div class="pcards">
   <div class="pcard" data-act="m-1p"><div class="pi">${MI.one}</div><b>Tek Oyuncu</b><span>Bilgisayara karşı oyna ya da Senaryo Modu'nda dokuz kata yolculuğa çık.</span></div>
   <div class="pcard" data-act="m-mp"><div class="pi">${MI.two}</div><b>Çok Oyunculu</b><span>Aynı bilgisayarda bir arkadaşınla oyna ya da çevrimiçi rakiplerle karşılaş.</span></div>
  </div>
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`,
 daily:()=>{const D=dailyOf(),st=lsGet('evu_daily',{})[D.key],c1=CHARS[D.me],c2=CHARS[D.opp];
  const left=(()=>{const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),t=(m-n)/1000|0;return `${t/3600|0} sa ${(t%3600)/60|0} dk`})();
  return `${dailyCal()}<div class="scr"><h2 class="gold">Tengri'nin Günü</h2><div class="lead">${D.label} · Bugün herkese aynı savaş düşer: aynı karakterler, aynı deste sırası, aynı olaylar. <b>Tek deneme hakkın var.</b></div>
  <div class="dlyvs"><div class="mmp" style="--d:0s"><div class="cp ${c1.side}" style="background-image:url(&quot;${charPic(D.me,true)}&quot;)"></div><b>${c1.name}</b><span>Sen · ${c1.side==='red'?'Yeraltı':'Gök'}</span></div>
   <div class="mmvs gold">VS</div><div class="mmp" style="--d:.15s"><div class="cp ${c2.side}" style="background-image:url(&quot;${charPic(D.opp,true)}&quot;)"></div><b>${c2.name}</b><span>Rakip · ${DIFFNAME[D.diff]}</span></div></div>
  <div class="aev row">${D.ev.map(k=>{const e=EVENTS.find(x=>x.key===k);return `<span>${ART['olay_'+e.key]?evIc(e):`<i style="background:${e.col}"></i>`}${e.name}</span>`}).join('')}</div>
  ${st?`<div class="dlyres ${st.won?'ok':''}">${st.won?`✓ Bugünkü sınavı <b>${st.turns} günde</b> kazandın!`:st.fin?'Bugünkü sınavı kaybettin.':'Bugünkü denemeni kullandın.'} Yeni sınava ${left} kaldı.</div>`:''}
  <div class="vbtns">${st?'':'<button class="btn red" data-act="m-dly-go">Sınava Başla</button>'}<button class="btn ghost" data-act="m-back">Geri</button></div>
  <div style="font-size:13px;opacity:.7">Kazanılan Tengri'nin Günü: ${STATS.dailyWins||0}</div></div>`},
 tower:()=>{const T=towerData(),run=T.run;
  if(!run){const L=heroList();if(!L.includes(MS.twHero))MS.twHero=L[0];return `<div class="scr"><h2 class="gold">Ak Kayın</h2><div class="lead">Kahramanını seç ve göğe uzanan Ak Kayın'a tırman. Sağlığın daldan dala taşınır (her daldan sonra +5). Her 10. dalda bir efendi bekler. Her dal Yarmak biriktirir: "Tırmanışı bırak" dersen kahramanının senaryo kesesine geçer, kaybedersen yanar.</div>${(g=>{if(!g)return '';MS.twGot=null;return `<div class="twgot">${coin(30)} +${g.y} ${CUR} ${ek(CHARS[g.h].name,'in')} senaryo kesesine kondu.</div>`})(MS.twGot)}
   <div class="onpick"><div class="opbig ${CHARS[MS.twHero].side}" style="background-image:url(&quot;${charPic(MS.twHero,true)}&quot;)"><b class="gold">${CHARS[MS.twHero].name}</b><span>${CHARS[MS.twHero].title}</span></div>
   <div class="roster wide">${L.map(r=>`<div class="rc ${r===MS.twHero?'on':''}" data-act="m-tw-h-${r}" data-chtip="${r}" style="background-image:url(&quot;${charPic(r)}&quot;)"></div>`).join('')}</div></div>
   <div style="font-size:15px">En yüksek dal: <b style="color:#ffd56a">${T.best}</b></div>
   <div class="vbtns"><button class="btn red" data-act="m-tw-start">Tırmanışa Başla</button><button class="btn ghost" data-act="m-back">Geri</button></div></div>`}
  const V=towerView(run),d3=V.includes('id="tw3"'),nf=run.floor+1;
  return `${d3?V:''}<div class="scr ${d3?'tw3s':''}" style="gap:10px"><h2 class="gold">Ak Kayın</h2>${d3?'':V}
   <div class="twinfo"><b>${CHARS[run.hero].name}</b> · Sağlık <b style="color:#ff8a8a">${run.hp}</b> <i>·</i> <span>Sıradaki: <b>${nf}. dal</b>, ${towerFoeTxt(nf)}</span> <i>·</i> <span>En yüksek: ${T.best}. dal</span>${run.floor?` <i>·</i> <span class="twpot">Biriken: <b>${twPot(run.floor)}</b> ${coin(24)}</span>`:''}</div>
   <div class="vbtns" style="flex-direction:row"><button class="btn red" data-act="m-tw-fight">${nf}. Dala Çık</button><button class="btn ghost" data-act="m-tw-quit">Tırmanışı bırak${run.floor?` · ${twPot(run.floor)} ${coin(24)} al`:''}</button><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 cup:()=>{const C=lsGet('evu_cup',null);
  if(!C||C.done&&MS.cupNew){const two=MS.kind==='2p',L=heroList(),pk=MS.cupPick||[];const need=two?2:1,cur=pk.length;
   return `<div class="scr"><h2 class="gold">Boy Savaşı</h2><div class="lead">Sekiz boyun yiğidi eleme usulü karşılaşır. ${two?'İki oyuncu ayrı ayrı yiğit seçer; karşılaşırlarsa sıra değişirken ekran kararır.':'Kahramanını seç ve finale kadar çık.'} Boy Savaşı'nda aynı taraftan iki yiğit de karşılaşabilir: ikisi de kendi destesiyle dövüşür.${two?'':` Her galibiyet, yiğidinin senaryo kesesine ${CUR} koyar (${CUP_PAY.join(' · ')}).`}</div>
   <div class="lead" style="font-size:18px;color:#ffd56a">${cur<need?(two?`${cur+1}. Oyuncu yiğidini seçsin`:'Yiğidini seç'):'Hazır!'}</div>
   <div class="roster wide">${L.map(r=>`<div class="rc ${pk.includes(r)?'on':''}" data-act="m-cup-h-${r}" data-chtip="${r}" style="background-image:url(&quot;${charPic(r)}&quot;)">${pk.indexOf(r)>=0&&two?`<em class="pnum">${pk.indexOf(r)+1}</em>`:''}</div>`).join('')}</div>
   <div class="vbtns" style="flex-direction:row">${cur>=need?'<button class="btn red" data-act="m-cup-start">Turnuvayı Başlat</button>':''}${cur?'<button class="btn ghost" data-act="m-cup-clear">Seçimi temizle</button>':''}<button class="btn ghost" data-act="m-back">Geri</button></div></div>`}
  return `<div class="scr" style="gap:10px"><h2 class="gold">Boy Savaşı</h2>${cupView(C)}<div class="twinfo">${cupInfo(C)}</div>
   <div class="vbtns" style="flex-direction:row">${C.done?'<button class="btn red" data-act="m-cup-new">Yeni turnuva</button>':`<button class="btn red" data-act="m-cup-next">${cupNextLabel(C)}</button><button class="btn ghost" data-act="m-cup-quit">Turnuvadan çekil</button>`}<button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 camp:()=>{const P=campData();return `<div class="scr"><h2 class="gold">Çağlar Seferi</h2><div class="lead">Her çağda Kolay, Normal ve Zor rakipleri sırayla yen. Üçünü de geçtiğin çağ, Gün Olayları'nda seçilebilir olur. Savaş alanı her çağda başka bir havaya bürünür.</div>
  <div class="campgrid">${AGES.filter(a=>a.ev).map(A=>{const n=P[A.key]||0;return `<div class="campcard ${n>=3?'done':''}" style="--c:${A.col}" ${n<3?`data-act="m-camp-${A.key}"`:''}><div class="cgr" style="background-image:url(&quot;${ART['cag_'+A.key]}&quot;)"></div>
   <b>${A.name}</b><span>${A.desc}</span><div class="aev">${A.ev.map(k=>{const e=EVENTS.find(x=>x.key===k);return `<span>${ART['olay_'+e.key]?evIc(e):`<i style="background:${e.col}"></i>`}${e.name}</span>`}).join('')}</div>
   <div class="cpips">${['normal','hard','legend'].map((d,i)=>`<em class="${i<n?'on':i===n?'nx':''}">${DIFFNAME[d]}</em>`).join('')}</div>
   <div class="cst">${n>=3?'✓ Çağ açıldı':`Sıradaki: ${DIFFNAME[['normal','hard','legend'][n]]} rakip`}</div></div>`}).join('')}</div>
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 xmodes:()=>{const L=MS.kind==='2p'?XM_2P:XM_1P;return `<div class="scr"><h2 class="gold">Özel Modlar</h2>
  <div class="xmgrid ${L.length<4?'few':''}">${L.map(k=>`<div class="xmcard" data-act="m-xm-${k}"><div class="pi">${MI[XM[k].ic]}</div><b>${XM[k].name}</b><span>${XM[k].desc}</span></div>`).join('')}</div>
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 mp:()=>`<div class="scr"><h2 class="gold">Çok Oyunculu</h2>
  <div class="pcards">
   <div class="pcard" data-act="m-2p"><div class="pi">${MI.two}</div><b>Aynı Bilgisayar</b><span>Bir arkadaşınla sırayla oyna. Sıra değişirken ekran kapanır.</span></div>
   <div class="pcard" data-act="m-online"><div class="pi">${MI.net}</div><b>Çevrimiçi</b><span>Dünyanın dört bir yanındaki savaşçılarla karşılaş: hızlı maç ya da dereceli.</span></div>
  </div>
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`,
 online:()=>{seasonCheck();const RK=rkGet(),d=divOf(RK.elo),P=myProf(),Q=questData(),qn=L=>L.filter(q=>q.v>=qDef(q.id).n).length;setTimeout(pendRun,700);
  return `<div class="onhead2" data-act="m-on-prof">${fpic(P.pic,P.fr,118)}<div class="ohx"><b>${esc(P.nick)}</b>${ttlHTML(P.ttl)}${sbRow(P.sb,3)}<span style="color:${divCol(d)}">${divName(d)}${d>=RANK_MAXDIV?` #${champRank(RK.elo).r}`:''}</span><small>ELO ${RK.elo} · Dereceli ${fmtH(RK.w)}G ${fmtH(RK.g-RK.w)}M</small></div></div>
  <div class="onsz"><small>${seasonName(seasonId())}</small><b>${seasonLeft()}</b></div>
  <div class="scr onmain"><h2 class="gold">Çevrimiçi</h2><div class="onstat"><i></i>${(1800+Math.floor(Math.random()*900)).toLocaleString('tr-TR')} batur çevrimiçi</div>
  <div class="pcards">
   <div class="pcard" data-act="m-on-casual"><div class="pi">${SWORDS_IC}</div><b>Hızlı Maç</b><span>Derecen etkilenmez. Rastgele bir rakiple asimetrik destelerle hemen savaşa gir.</span></div>
   <div class="pcard rk" data-act="m-on-ranked"><div class="pi">${rankBadge(d,130,true)}</div><b>Dereceli</b><span>Kazandıkça ELO puanın artar, derece atlarsın. Günün ilk galibiyeti +10 ELO, galibiyet serisi bonusu.</span>${sndKutu()}</div>
  </div>
  <div class="ranklad">${RANK_TIERS.map((t,i)=>`<div class="${divOf(RK.elo)>=i*3?'on':''}" title="${t.n}">${rankBadge(i===5?15:i*3+2,46,'lig')}<span>${t.n}</span></div>`).join('')}</div>
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>
  <div class="onhub">${[['prof','Profil','Portre · çerçeve · unvan'],['rank','Sıralama','İlk 50 batur'],['hist','Maç Geçmişi','Son 10 maç'],['quest','Görevler',`${qn(Q.d)}/3 günlük · ${qn(Q.w)}/3 haftalık`]].map(([k,b,t])=>`<div class="ohb" data-act="m-on-${k}">${hubIc(k)}<div><b>${b}</b><span>${t}</span></div></div>`).join('')}</div>`},
 onpick:()=>{const L=Object.keys(CHARS).filter(id=>isUnlocked(id)&&!CHARS[id].master);if(!L.includes(MS.onChar))MS.onChar=L[0];
  return `<div class="scr"><h2 class="gold">${MS.onRanked?'Dereceli':'Hızlı Maç'} · Karakterini Seç</h2>
  <div class="onpick"><div class="opbig ${CHARS[MS.onChar].side}" style="background-image:url(&quot;${charPic(MS.onChar,true)}&quot;)"><b class="gold">${CHARS[MS.onChar].name}</b><span>${CHARS[MS.onChar].side==='red'?'Yeraltı':'Gök'} · ${CHARS[MS.onChar].title}</span></div>
  <div class="roster wide">${L.map(r=>`<div class="rc ${r===MS.onChar?'on':''}" data-act="m-on-ch-${r}" data-chtip="${r}" style="background-image:url(&quot;${charPic(r)}&quot;)"></div>`).join('')}</div></div>
  <div class="lead" style="font-size:14px">Asimetrik desteler · yetenekler açık · rakibin karşı taraftan rastgele seçilir${(L=>L.length?`<br><span class="oxl">Ek yetenek hazır: <b>${L.map(k=>ABALL.find(a=>a.key===k).name).join(', ')}</b> · Rakip Bul'a basınca seçersin</span>`:'')(oxOwn(MS.onChar))}</div>
  <div class="vbtns"><button class="btn red" data-act="m-on-find">Rakip Bul</button><button class="btn ghost" data-act="m-odeck">Desteyi Düzenle${onDeck(MS.onChar)?' ✓':''}</button><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 mm:()=>`<div class="scr mmscr"><h2 class="gold">${MS.onRanked?'Dereceli':'Hızlı Maç'}</h2>
  <div class="mmbox" id="mmbox"><div class="mmradar"><div class="r1"></div><div class="r2"></div><div class="r3"></div><div class="sweep"></div><div class="mmme" style="background-image:url(&quot;${charPic(MS.onChar)}&quot;)"></div></div>
   <div class="mmtxt"><b id="mmt">Rakip aranıyor…</b><span id="mmc">0:00</span></div></div>
  <div class="vbtns"><button class="btn ghost" data-act="m-on-cancel">Vazgeç</button></div></div>`,
 saves:()=>`<div class="scr"><h2 class="gold">Kayıtlı Oyunlar</h2>
  ${slotHTML('evu_auto','Son oyun (otomatik kayıt)','load')}
  ${SLOTS.map((k,i)=>slotHTML(k,`Yuva ${i+1}`,'load')).join('')}
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`,
 mdeck:()=>{if(MS.mdGod&&!REFD&&MDU&&MDU.keep){MDALLOW=onAllow(MS.mdGod);setRef(godDeck(MS.mdSide,MS.mdGod));MDK=specToCounts(MS.mdSide,MDU.keep);MDU.keep=null} // Market'ten dönüş
  const sd=MS.mdSide,P=masterPool(sd),A=masterPool(sd,null),god=MS.mdGod||(sd==='red'?'erlik_m':'ulgen_m'),U=MDU=MDU||mdNew(),sw=U.sw,tot=mdkTotal(),ok=mdkOk(),rq=mdReq();DKV={};
  const key=e=>e.join('|'),ix={};P.forEach((e,i)=>ix[key(e)]=i);
  const pass=e=>(!U.v||e[1]===U.v)&&(U.t==='all'||e[0]===U.t)&&(U.s==='all'||mdSp(e)===U.s);
  const btn=(act,l,dis,c='')=>`<button class="${c}" data-act="m-mdk-${act}" ${dis?'disabled':''}>${l}</button>`;
  // sol: tüm kartlar
  const pool=A.map((e,j)=>{const i=ix[key(e)];if(!pass(e))return '';if(sw&&(sw.from==='pool'?i!==sw.i:i==null||!mdSwapOk(sw.i,i)))return '';
   const lock=i==null,n=lock?0:MDK[i],full=!lock&&n>=mdCap(e);
   return `<div class="t ${n?'on':''} ${lock?'lock':''}"><div class="tc" data-act="m-mdk-z-p-${j}">${cardHTML(mdCard(e,'mp'+j),{size:'small'})}${lock?`<i class="lk">${KLOCK}</i>`:n?`<i class="n">×${n}</i>`:''}</div>${lock?'<span class="lt">Kilitli</span>':sw&&sw.from==='deck'?btn('do-'+i,'Bunu koy'):sw?'<span class="lt">Eklenecek</span>':btn('inc-'+i,full?'En fazla':'Ekle',full)}</div>`}).join('');
  // sağ: destedeki kartlar
  const deck=MD_G.map(([k,nm,f])=>{const L=P.map((e,i)=>[e,i]).filter(([e,i])=>MDK[i]>0&&f(e)),n=L.reduce((a,[,i])=>a+MDK[i],0),g=mdGoal(k),mn=k==='ps',bad=mn?n<g:n>g;
   const S=L.filter(([,i])=>!sw||(sw.from==='deck'?i===sw.i:mdSwapOk(i,sw.i)));if(sw&&!S.length)return '';
   return `<div class="gh ${bad?'bad':'ok'}"><b>${nm}</b><span>${n} kart <em>· ${mn?'en az':'en fazla'} ${g}</em></span></div>${S.map(([e,i])=>`<div class="t on"><div class="tc" data-act="m-mdk-z-d-${i}">${cardHTML(mdCard(e,'md'+i),{size:'small'})}${MDK[i]>1?`<i class="n">×${MDK[i]}</i>`:''}</div>${sw&&sw.from==='pool'?btn('do-'+i,'Bunu çıkar','','out'):sw?'<span class="lt">Çıkacak</span>':btn('dec-'+i,'Çıkar','','out')}</div>`).join('')||'<div class="ge">Kart yok</div>'}`}).join('');
  const vals=Object.keys(VREQ).map(Number).sort((a,b)=>a-b),I=mdIssues();
  const fil=`<div class="mdf"><div><u>Değer</u><button class="${U.v?'':'on'}" data-act="m-mdk-v-0">Hepsi</button>${vals.map(v=>{const n=mdkVal(v),q=VREQ[v];return `<button class="${U.v===v?'on':''} ${n!==q?'bad':''}" data-act="m-mdk-v-${v}">${v}<em>${n}/${q}</em></button>`}).join('')}</div>
   <div><u>Tür</u>${MD_T.map(([k,l])=>`<button class="${U.t===k?'on':''}" data-act="m-mdk-t-${k}">${l}</button>`).join('')}</div>
   <div><u>Özellik</u>${MD_S.map(([k,l])=>`<button class="${U.s===k?'on':''}" data-act="m-mdk-s-${k}">${l}</button>`).join('')}</div></div>`;
  const seen=sw?mdName(P[sw.i]):'';
  const note=sw?`<div class="mdn swp"><div><b>${seen}</b> ${sw.from==='deck'?'yerine koyabileceğin kartlar aşağıda.':'için desteden çıkarabileceğin kartlar sağda.'}</div>${btn('swx','Vazgeç')}</div>`
   :`<div class="mdn ${ok?'ok':''}">${ok?'<div><b>Deste hazır.</b> Kaydedebilirsin.</div>':`<ul>${I.map(i=>`<li ${i[2]?`data-act="m-mdk-${i[2]}"`:''}>${i[1]}</li>`).join('')}</ul>`}</div>`;
  let zoom='';
  if(U.z){const [w,q]=U.z,e=w==='p'?A[q]:P[q],i=w==='p'?ix[key(e)]:q,lock=i==null,mk=e[3]&&UNQ[e[3]].mk,g=mk?'mc':e[3]&&UNQ[e[3]].god,c=mdCard(e,'mz');
   zoom=`<div class="spmodal" data-act="m-mdk-zx"><div class="spw" data-act="m-noop"><div class="spl"><div class="spcard ${lock?'lockd':''}">${cardHTML(c,{size:'hand'})}</div><div class="spx">Kapatmak için boşluğa dokun</div></div><div class="sppick panelbox mdz">${tipHTML(c)}<div class="o">${lock?mk?`Market'ten ${mcPrice(e[3],e[1])} Tamga'ya alınca açılır.`:`${CHARS[g].name} kurtarılınca ya da Market'ten alınca açılır.`:`Destede ${MDK[i]} tane var · en fazla ${mdCap(e)}`}</div>
    <div class="spr">${lock?`<button class="btn" data-act="m-mdk-mk-${g}">${tmgIc(24)} Market'te gör</button>`:w==='p'?`<button class="btn" data-act="m-mdk-inc-${i}" ${MDK[i]>=mdCap(e)?'disabled':''}>Ekle</button><button class="btn ghost" data-act="m-mdk-sw-p-${i}" ${MDK[i]>=mdCap(e)?'disabled':''}>Değiştir</button>`:`<button class="btn red" data-act="m-mdk-dec-${i}">Çıkar</button><button class="btn" data-act="m-mdk-sw-d-${i}">Değiştir</button>`}</div></div></div></div>`}
  return `<div class="scr mdscr"><div class="mdl"><div class="mdt"><h2 class="gold">Tüm Kartlar</h2></div>${fil}${note}<div class="mdk pool">${pool||`<div class="ge">${sw?`Bu kartın yerine koyabileceğin başka kart yok: aynı değerdeki öbür kartların türü destede en fazla sayısına ulaşmış.<br>Önce o türden bir kart çıkarırsan seçenekler açılır.`:'Bu süzgeçte kart yok.'}</div>`}</div></div>
   <div class="mdr"><div class="mdp ${sd}"><div class="pp" style="background-image:url(&quot;${charPic(god,true)}&quot;)"></div><div class="pi"><h2 class="gold">${CHARS[god].name}</h2><div class="pt ${tot===rq?'ok':'bad'}"><b>${tot}</b> / ${rq} kart</div>
     <div class="pb"><button class="btn" data-act="m-mdk-save" ${ok?'':'disabled'}>Kaydet</button><button class="btn ghost" data-act="m-mdk-asym">${MS.mdGod?'Asıl desteyi yükle':'Asimetrik deste'}</button>${MS.mdGod?'':'<button class="btn ghost" data-act="m-mdk-std">Standart deste</button>'}<button class="btn ghost" data-act="m-back">${MOBIL?'Geri':'Vazgeç'}</button></div></div></div>
    <div class="mdk deck">${deck||'<div class="ge">Bu kart için desteden çıkarılabilecek uygun kart yok.</div>'}</div></div></div>${zoom}`},
 settings:()=>{if(!OPT_SNAP)OPT_SNAP=JSON.parse(JSON.stringify(OPT));return `<div class="scr" style="gap:10px">${optsHTML()}${optBtns()}</div>`},
 mode:()=>{const one=MS.kind!=='2p',fx=OPT.defEv!=='ask',evOn=fx?OPT.defEv==='on':MS.events;
  const SCN=one?cbtn('m-mode-scn',MI.scn,'Senaryo Modu','Erlik ile Göğün 9 Katı\'na yüksel ya da Ülgen ile Yeraltının 9 Katı\'na in; yol boyunca tanrıları zincirlerinden kurtar ve yeni karakterlerin kilidini aç.',SCN_STYLE==='hero'?'hero':''):'';
  return `<div class="scr">${steps()}<h2 class="gold">Mod Seçimi</h2>
  <div class="cbtns">${SCN_STYLE==='top'?SCN:''}
  <div class="mrow"><div class="cbtns">${cbtn('m-mode-std',MI.std,'Standart Mod',MODEDESC.std)}
  ${cbtn('m-mode-asym',MI.asym,'Asimetrik Mod',MODEDESC.asym)}
  ${cbtn('m-xmodes',MI.cup,'Özel Modlar',one?'Tengri\'nin Günü, Yalın Kılıç, Kurultay, Ak Kayın, Boy Savaşı ve Çağlar Seferi.':'Yalın Kılıç, Kurultay ve Boy Savaşı.')}</div>
  <div class="evcol ${evOn&&!fx?'on':''}"><div class="evtog side ${fx?'fixed':''}" ${fx?'':'data-act="m-events"'}><span class="ei">${MI.events}</span><b>Gün Olayları</b><span class="sw ${evOn?'on':''}"><i></i></span>
   <div class="evpop"><b>Gün Olayları · <span class="evst">${evOn?'Açık':'Kapalı'}</span></b>Standart ve Asimetrik maçlarda her 3 günde bir rastgele bir olay yaşanır. Senaryo modunu etkilemez.${fx?'<i>Ayarlar\'da sabitlendi · Ayarlar › Genel</i>':''}</div></div>
  ${fx?'':(()=>{if(!ageOpen(MS.age))MS.age='free';const A=ageOf(MS.age);return `<div class="agewrap"><div class="evtog side age" data-act="m-age-next"><button class="aar" data-act="m-age-prev">‹</button><span class="adot" style="background:${A.col};color:${A.col}"></span><b>${A.name}</b><button class="aar" data-act="m-age-next">›</button>
   <div class="evpop"><b style="color:${A.col}">Çağ · ${A.name}</b>${A.desc}${A.key==='free'&&agesAvail().length<2?'<i class="alock">Çağlar, Tek Oyuncu › Çağlar Seferi\'nde her çağın üç sınavını geçince açılır.</i>':''}${A.ev?`<div class="aev">${A.ev.map(k=>{const e=EVENTS.find(x=>x.key===k);return `<span>${ART['olay_'+e.key]?evIc(e):`<i style="background:${e.col}"></i>`}${e.name}</span>`}).join('')}</div>`:''}</div></div></div>`})()}</div></div>
  ${SCN_STYLE==='hero'&&one?'<div class="cor">ya da</div>'+SCN:''}</div>
  ${descBox()}
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 events:()=>`<div class="scr">${steps()}<h2 class="gold">Gün Olayları</h2><div class="lead">Oyunda yaşanabilecek olayları seç. Her 3 günde bir, seçtiklerinden biri rastgele gerçekleşir.</div>
  ${MOBIL?'<div class="evpgw"><div class="evar l" data-act="m-evpg-p">‹</div>':''}<div class="evsel tiles">${(MOBIL?EVENTS.slice((MS.evPg||0)*4,(MS.evPg||0)*4+4):EVENTS).map(e=>`<div class="evt ${MS.evSel.includes(e.key)?'on':''}" style="--c:${e.col}" data-act="m-ev-${e.key}" data-evtip="${e.key}"><div class="oi">${evIc(e)}</div><b>${e.name}</b><span>${e.desc}</span></div>`).join('')}</div>${MOBIL?`<div class="evar r" data-act="m-evpg-n">›</div></div><div class="evdots">${Array.from({length:Math.ceil(EVENTS.length/4)},(_,i)=>`<i class="${i===(MS.evPg||0)?'on':''}"></i>`).join('')}</div>`:''}
  <div style="display:flex;gap:10px"><button class="btn ghost" data-act="m-ev-all">Tümünü seç</button><button class="btn ghost" data-act="m-ev-none">Hiçbirini seçme</button></div>
  ${MS.evSel.length?'':'<div style="color:#ff9a8a">Hiç olay seçilmedi: oyunda gün olayı yaşanmayacak.</div>'}
  <div class="vbtns"><button class="btn" data-act="m-next">Devam</button><button class="btn ghost" data-act="m-back">Geri</button></div></div>`,
 diff:()=>`<div class="scr">${steps()}<h2 class="gold">Zorluk Seçimi</h2>
  <div class="cbtns">${DIFFS.map(d=>cbtn('m-diff-'+d,MI[DIFF_ICON[d]],DIFFNAME[d],DIFFDESC[d],d==='myth'?'legend':'')).join('')}</div>
  ${descBox()}
  <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`,
 chars:()=>{fixPicks();
  const asym=MS.mode==='asym',two=MS.kind==='2p';
  const panel=side=>{const id=MS.chars[side],c=CHARS[id];
   const who=two?(side==='red'?'1. OYUNCU':'2. OYUNCU'):(MS.side===side?'SEN':'RAKİP');
   return `<div class="cside ${side}"><div class="who ${!two&&MS.side!==side?'opp':''}">${who}</div>
    ${MOBIL?`<div class="charr l" data-act="m-chn-${side}-p">‹</div><div class="charr r" data-act="m-chn-${side}-n">›</div>`:''}<div class="cport ${two?'':'pick'}${MOBIL&&(two||MS.side===side)?' mine':''}" ${two?'':`data-act="m-side-${side}"`} title="${two?'':'Bu tarafı seç'}" style="background-image:url(&quot;${charPic(id,true)}&quot;)"></div>
    <div class="deckbtn" ${c.master&&!two&&MS.side!==side?'style="display:none"':''} data-act="m-deck-${side}" style="left:392px;background-image:url(&quot;${bkArt(side,two?null:backSel(side))}&quot;)">${bkEmb(side,two?null:backSel(side),MS.chars[side])}<span>Desteyi gör</span></div>
    <div class="cname gold">${c.name}</div><div class="ctitle">${side==='red'?'Yeraltı tarafı':'Gök tarafı'} · ${c.title}</div>${MS.mode==='asym'&&ASYM_HP[id]?`<div class="chp" title="Asimetrik modda başlangıç sağlığı (en fazla ${MAX_HP}'a kadar iyileşir)">❤ Başlangıç sağlığı <b>${ASYM_HP[id]}</b></div>`:''}
    ${c.master&&!two&&MS.side!==side?`<div class="mbox"><div class="cfocus">Efendi: bilgisayar destesini ve 2 yeteneğini zorluğa göre kendisi seçer.</div></div>`:c.master?`<div class="mbox"><div class="cfocus">Efendi: destesini ve 2 yeteneğini kendisi seçer.</div><div class="mrow"><div class="cabs ${MS.abil?'':'off'}" style="margin:0">${fixMab(side).map(k=>ABALL.find(a=>a.key===k)).filter(Boolean).map(a=>`<div class="ab ${side} sel" data-ab="${side}:${a.key}">${AB_SVG[a.key]}<span class="n">${a.uses}</span></div>`).join('')}</div><div class="mbtns"><button class="mbtn" data-act="m-abp-${side}">Yetenek seç</button><button class="mbtn" data-act="m-mdeck-${side}">Desteyi düzenle <i>${masterTotal(side)} kart</i></button></div></div></div>`:asym?`<div class="cfocus">${SIDEFOCUS[side]}</div><div class="cabs ${MS.abil?'':'off'}">${abKeys(id).map(k=>ABALL.find(a=>a.key===k)).map(a=>`<div class="ab ${side}" data-ab="${side}:${a.key}">${AB_SVG[a.key]}<span class="n">${a.uses}</span></div>`).join('')}</div>`:`<div class="cfocus">Standart deste: tüm kart türleri dengeli.</div>`}
    ${MOBIL?`<button class="btn ghost rosbtn" data-act="m-ros-${side}">Tüm karakterler · ${rosterOf(side).filter(r=>canPick(side,r)).length}/${rosterOf(side).length}</button>`:''}<div class="roster">${rosterOf(side).map(r=>`<div class="rc ${canPick(side,r)?'':'lock'} ${!isUnlocked(r)&&canPick(side,r)?'oppl':''} ${r===id?'on':''} ${CHARS[r].master?'mst':''}" data-act="m-ch-${side}-${r}" data-chtip="${r}" data-chside="${side}" style="background-image:url(&quot;${charPic(r)}&quot;)">${canPick(side,r)?'':'<i></i>'}</div>`).join('')}</div></div>`};
  return `<div class="scr">${steps()}<h2 class="gold">Karakter Seçimi</h2>
   <div class="csel">${panel('red')}
    <div class="cmid"><div class="vsx gold">VS</div>
     ${two?'':`<div><label>Senin tarafın</label><div class="seg"><button class="${MS.side==='red'?'on':''}" data-act="m-side-red">Yeraltı</button><button class="${MS.side==='blue'?'on':''}" data-act="m-side-blue">Gök</button></div></div>`}
     ${asym||CHARS[MS.chars.red].master||CHARS[MS.chars.blue].master?`<div><label>Karakter yetenekleri</label><div class="seg"><button class="${MS.abil?'on':''}" data-act="m-ab-on">Açık</button><button class="${MS.abil?'':'on'}" data-act="m-ab-off">Kapalı</button></div></div>`:''}
     <div class="vbtns" style="width:240px"><button class="btn red" data-act="m-start">Savaşa Başla</button><button class="btn ghost" data-act="m-back">Geri</button></div>
     ${asym?'':`<div class="stdnote">ⓘ Standart modda karakter seçimi yalnızca görünümü değiştirir${CHARS[MS.chars.red].master||CHARS[MS.chars.blue].master?' (efendiler hariç)':''}: iki taraf da aynı desteyle oynar. Farklı bir deneyim için <b>Asimetrik modu</b> seç.</div>`}
     <div style="font-size:13px;opacity:.75;text-align:center">${MS.xm&&XM[MS.xm]?`<b style="color:#ffd56a">${XM[MS.xm].name}${MS.xm==='camp'?' · '+ageOf(MS.campAge).name:''}</b> · `:''}${MS.mode==='asym'?'Asimetrik':'Standart'} mod${(OPT.defEv==='ask'?MS.events:OPT.defEv==='on')?' · gün olayları':''}</div>
     ${MS.kind==='1p'?(MS.xm==='camp'?`<div class="diffsel fixed"><label>Zorluk</label><div class="dsr"><b>${DIFFNAME[MS.diff]}</b></div></div><div class="dsd out">Çağ sınavı: zorluk sırayla Kolay, Normal, Zor.</div>`:`<div class="diffsel"><label>Zorluk</label><div class="dsr"><button class="aar" data-act="m-dfs-prev">‹</button><b>${DIFFNAME[MS.diff]}</b><button class="aar" data-act="m-dfs-next">›</button></div></div><div class="dsd out">${DIFFDESC[MS.diff]}</div>`):''}
    </div>${panel('blue')}</div>${MOBIL&&MS.rosOpen?(()=>{const s=MS.rosOpen;return `<div class="cgrid ${s}"><div class="cgin"><div class="cgh gold">${s==='red'?'Yeraltı':'Gök'} karakterleri</div><div class="cgl">${rosterOf(s).map(r=>`<div class="cgc ${canPick(s,r)?'':'lock'} ${r===MS.chars[s]?'on':''}" data-act="m-ch-${s}-${r}"><div class="cgp" style="background-image:url(&quot;${charPic(r,true)}&quot;)">${canPick(s,r)?'':'<i></i>'}</div><b>${CHARS[r].name}</b></div>`).join('')}</div><button class="btn ghost cgx" data-act="m-ros-x">Kapat</button></div></div>`})():''}</div>`;
 },
 scnpick:()=>{eskiBitirenler();
  const card=h=>{const c=CHARS[h],r=runOf(h),path=pathOf(h),pr=PROG[path];
   return `<div class="herocard ${c.side}" data-act="m-hero-${h}">${r.tal?`<div class="hctal">${talBadge(r.tal,40)}</div>`:''}<div class="cport" style="background-image:url(&quot;${charPic(h,true)}&quot;)"></div>
    <h3 class="gold">${c.name}</h3><div class="hp2">${PATHS[path].name}</div>
    <div class="prog">${Array.from({length:9},(_,i)=>`<i class="${i<r.floor?'d':''}"></i>`).join('')}</div>
    <div class="hstat">${KAT(path,r.floor)} kat · ${coin()} ${r.pts} · deste ${runDeckSize(r)}${r.tries>1?` · ${r.tries}. deneme`:''}</div>${r.win?`<div class="zorb">★ ${r.win>1?r.win+' kez bitirdi':'Bitirdi'} · Zorluk +1</div>`:''}</div>`};
  return `<div class="scr">${steps()}<h2 class="gold">Senaryo Modu</h2>
   <div class="lead" style="max-width:1100px">Bir kahraman seç ve katları geç. Her galibiyette katına göre <b>${CUR}</b> kazanırsın (1. katta 30, her katta +5), kalan sağlığının yarısı kadar da bonus (en fazla 15); kaybedersen 10 teselli. ${CUR}'larınla <b>${SHOP}</b>'tan kart ve yetenek alırsın. Kaybedersen yolculuk ilk kattan yeniden başlar ama aldıkların seninle kalır. 9 katı bitirince esir bir tanrıyı kurtarırsın; kahraman da yeni yolculuğa ilk asimetrik destesiyle ve sıfır ${CUR}'la başlar.</div>
   <div class="heropick">${scnHeroes().map(card).join('')}</div>
   <div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`;
 },
 shop:()=>{
  const h=MS.scnHero,r=runOf(h),side=CHARS[h].side,tab=MS.shopTab||'gods';DKV={};let i=0;
  const tile=(c,kind,idx)=>{const id='sh'+(i++),cc={id,side,type:c.t,v:c.v,sp:c.sp==='plus'?null:c.sp,plus:c.sp==='plus',u:c.u};DKV[id]=cc;
   return `<div class="st ${r.pts>=c.price?'':'no'}">${cardHTML(cc,{size:'small'})}<button class="btn buy" data-lb="Satın al" data-pr="${c.price}" data-act="m-buy-${kind}-${idx}" ${r.pts>=c.price?'':'disabled'}>${coin(20)} ${c.price}</button></div>`};
  let body='';
  if(tab==='gods'){const L=shopGods(h);const by={};L.forEach((c,k)=>(by[UNQ[c.u].god]=by[UNQ[c.u].god]||[]).push([c,k]));
   body=Object.entries(by).map(([g,arr])=>`<div class="sgh"><b>${CHARS[g].name}</b> · ${UNQ[arr[0][0].u].name}: <span>${UNQ[arr[0][0].u].desc}</span></div>`+arr.map(([c,k])=>tile(c,'god',k)).join('')).join('')}
  let fbar='',fl=0;
  if(tab==='cards'){const L=shopCards(h);fbar=shFbar(L.map(c=>[c.t,c.sp]));fl=(MS.shF==='sword')?2:1;
   body=L.map((c,k)=>shFilt(c.t,c.sp)?tile(c,'card',k):'').join('')||'<div class="sempty">Bu filtrede kart yok.</div>'}
  if(tab==='abs'){const AL=shopAbs(h),af=AB_CATN.some(x=>x[0]===MS.abF)?MS.abF:'all';fl=1;
   fbar=`<div class="sfil">${AB_CATN.map(([k,l])=>{const n=k==='all'?AL.length:AL.filter(x=>abCatOf(x.key)===k).length;return n||k==='all'?`<button class="${af===k?'on':''}" data-act="m-abf-${k}">${l} <em>${n}</em></button>`:''}).join('')}</div>`;
   body=AL.map((x,k)=>{if(af!=='all'&&abCatOf(x.key)!==af)return '';const a=ABALL.find(y=>y.key===x.key),own=r.ab[x.key]||0,base=baseUses(h,x.key);
   return `<div class="sab"><div class="ab ${side}" style="width:46px;height:46px;flex:none" data-ab="${side}:${a.key}">${AB_SVG[a.key]}</div><div class="t"><b>${a.name}</b> <span class="o">${a.god?CHARS[a.god].name:(side==='red'?'Erlik':'Ülgen')} · ${a.kind==='instant'?'Anlık':'Gizli'}</span><div>${a.desc}</div>
    <div class="o">${base?`Her maç ${base} temel hak · `:''}Senaryo boyunca satın alınmış hak: <b>${own}</b></div></div><button class="btn buy" data-act="m-buy-ab-${k}" ${r.pts>=x.price?'':'disabled'}>${coin()} ${x.price}</button></div>`}).join('')||'<div class="sempty">Bu filtrede yetenek yok.</div>'}
  if(tab==='deck'){const rp=Math.round(PRICE.remove*talDisc(h)),can=r.pts>=rp&&runDeckSize(r)>RUN_MIN_DECK;
   const bigC=(e,k)=>{const cc={id:'zz'+k,side,type:e[0],v:e[1],sp:e[2]==='plus'?null:e[2],plus:e[2]==='plus',u:e[4]||null};return `<div class="spcard">${cardHTML(cc,{size:'hand'})}</div>`};
   const spPick=MS.upSp!=null&&r.deck[MS.upSp]?(()=>{const e=r.deck[MS.upSp];return `<div class="spmodal" data-act="m-upx"><div class="spw" data-act="m-noop"><div class="spl">${bigC(e,MS.upSp)}<div class="spx">Kapatmak için boşluğa dokun</div></div><div class="sppick panelbox"><b>${TNAME[e[0]]} ${e[1]}</b> kartına hangi özellik eklensin?<div class="o">Kesende ${coin(22)} ${r.pts} ${CUR}</div><div class="spr">${spChoices(e).map(sp=>{const pr=upSpPrice(h,e,sp);return `<button class="btn" data-act="m-ups-${MS.upSp}-${sp}" ${r.pts>=pr?'':'disabled'}><span class="spi">${SP_SVG[sp]}</span>${SPNAME[sp]}<em>${coin(22)} ${pr}</em></button>`}).join('')}</div></div></div></div>`})():
    MS.rmAsk!=null&&r.deck[MS.rmAsk]?(()=>{const e=r.deck[MS.rmAsk],rp2=Math.round(PRICE.remove*talDisc(h));return `<div class="spmodal" data-act="m-upx"><div class="spw" data-act="m-noop"><div class="spl">${bigC(e,MS.rmAsk)}<div class="spx">Kapatmak için boşluğa dokun</div></div><div class="sppick panelbox"><b>${TNAME[e[0]]} ${e[1]}</b> desteden çıkarılacak. Emin misin?<div class="o">Destede bu karttan ${e[3]} tane var · deste ${runDeckSize(r)} → ${runDeckSize(r)-1} kart</div><div class="spr"><button class="btn red" data-act="m-rmok-${MS.rmAsk}" ${r.pts>=rp2&&runDeckSize(r)>RUN_MIN_DECK?'':'disabled'}>Evet, çıkar<em>${coin(22)} ${rp2}</em></button></div></div></div></div>`})():'';
   body=spPick+`<div class="sgh"><b>+1</b>: kartın değerini artırır (en fazla 10, çekiçte 4). <b>Özellik</b>: özelliksiz kılıca özellik ekler. Her güçlendirmede güçlendirme fiyatları %20 artar. <b>−1</b>: Kalkan delen kartın değerini düşürür. <b>Ölümcülü sil</b>: Ölümcül darbeyi kaldırır, kart özelliksiz olur. <b>Çıkar</b>: ${coin()} ${rp}, deste en az ${RUN_MIN_DECK} kart (şu an ${runDeckSize(r)}).</div>`+
    (()=>{fbar=shFbar(r.deck.flatMap(e=>Array(e[3]).fill([e[0],e[2]])));fl=(MS.shF==='sword')?2:1;return ''})()+
    (r.deck.map((e,k)=>[e,k]).filter(([e])=>shFilt(e[0],e[2])).sort((a,b)=>a[0][1]-b[0][1]).map(([e,k])=>{const id='sd'+k,cc={id,side,type:e[0],v:e[1],sp:e[2]==='plus'?null:e[2],plus:e[2]==='plus',u:e[4]||null};DKV[id]=cc;
    const uv=upValPrice(h,e),us=upSpPrice(h,e);
    return `<div class="st up">${cardHTML(cc,{size:'small'})}<div class="cnt">×${e[3]}</div>
     <button class="btn buy" data-lb="${canUpVal(e)?'+1 değer':'En yüksek'}" data-pr="${canUpVal(e)?uv:''}" data-act="m-upv-${k}" ${canUpVal(e)&&r.pts>=uv?'':'disabled'}>${canUpVal(e)?`+1 · ${coin(20)} ${uv}`:'En yüksek'}</button>
     ${canAddSp(e)?`<button class="btn buy" data-lb="Özellik" data-pr="${us}${spChoices(e).length>1?'+':''}" data-act="m-ups-${k}" ${r.pts>=us?'':'disabled'}>Özellik · ${coin(20)} ${us}${spChoices(e).length>1?'+':''}</button>`:''}
     ${canDownVal(e)?`<button class="btn buy" data-lb="−1 değer" data-pr="${downPrice(h)}" data-act="m-dnv-${k}" ${r.pts>=downPrice(h)?'':'disabled'}>−1 · ${coin(20)} ${downPrice(h)}</button>`:''}
     ${canUnSp(e)?`<button class="btn buy" data-lb="Ölümcülü kaldır" data-pr="${unSpPrice(h,e)}" data-act="m-uns-${k}" ${r.pts>=unSpPrice(h,e)?'':'disabled'}>Ölümcülü sil · ${coin(20)} ${unSpPrice(h,e)}</button>`:''}
     <button class="btn buy ghost" data-lb="Çıkar" data-pr="${rp}" data-act="m-buy-remove-${k}" ${can?'':'disabled'}>Çıkar · ${coin(20)} ${rp}</button></div>`}).join('')||'<div class="sempty">Destende bu filtrede kart yok.</div>')}
  const T=(k,l)=>`<button class="${tab===k?'on':''}" data-act="m-stab-${k}">${l}</button>`;
  return `<div class="scr" style="gap:10px"><div class="shophead">${SHOP_SVG}<div><h2 class="gold" style="margin:0">${SHOP}</h2><div class="o">Eski Türkçede alışveriş, ticaret · ${CHARS[h].name} için</div></div><button class="btn onb" data-act="m-oner">✦ Kart öner</button><div class="wallet">${coin(28)} <b>${r.pts}</b> ${CUR}</div></div>
   <div class="seg">${T('gods','Tanrı kartları')}${T('abs','Yetenekler')}${T('cards','Kartlar')}${T('deck','Destem ve Güçlendir ('+runDeckSize(r)+')')}</div>
   ${fbar}<div class="shopgrid ${tab}${fl?' f'+fl:''}">${body}</div>
   <div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`;
 },
 event:()=>{
  const h=MS.scnHero,R=runOf(h),st=MS.evSt,side=CHARS[h].side;
  if(st){if(EVV){EVV=null;voiceStop()}}else if(R.pendEv&&EVV!==R.pendEv){EVV=R.pendEv;voicePlay('korkut_yol_'+R.pendEv,'korkut')}
  if(st&&st.done) return `<div class="scr"><div class="evbox"><div class="evic">${revSvg('fire',54)}</div><h2 class="gold">Yol devam ediyor</h2><div class="lead">${st.done}</div>
   <div class="o">${coin()} ${R.pts} ${CUR} · Deste ${runDeckSize(R)} kart</div><div class="vbtns" style="width:260px"><button class="btn red" data-act="m-evdone">Haritaya dön</button></div></div></div>`;
  const E=REV[R.pendEv];if(!E) return `<div class="scr"><div class="vbtns"><button class="btn" data-act="m-evdone">Haritaya dön</button></div></div>`;
  if(st&&st.o){const o=st.o;DKV={};
   let body='';
   if(o.k==='shop3'){body=`<div class="sgh">Tüccarın tezgâhı · kesende ${coin()} ${R.pts} ${CUR}</div><div class="evshop">${(R.evOffer||[]).map((c,i)=>{const id='eo'+i,cc={id,side,type:c.t,v:c.v,sp:c.sp==='plus'?null:c.sp,plus:c.sp==='plus'};DKV[id]=cc;
     return `<div class="st">${cardHTML(cc,{size:'hand'})}<div class="o" style="font-size:13px">${SPNAME[c.sp]}</div><button class="btn buy" data-act="m-evb-${i}" ${R.pts>=c.price?'':'disabled'}>${coin()} ${c.price}</button></div>`}).join('')}</div><div class="o">Bir kart alabilirsin. Almak istemezsen Geri'ye basıp yoluna devam et.</div>`}
   else if(o.k==='sac'&&!st.sacAb){body=`<div class="sgh">Hangi yetenek hakkını sunacaksın?</div><div class="evab">${Object.entries(R.ab).filter(([k,n])=>n>0).map(([k,n])=>{const a=ABALL.find(x=>x.key===k);return `<div class="sab"><div class="ab ${side}" style="width:46px;height:46px;flex:none" data-ab="${side}:${k}">${AB_SVG[k]}</div><div class="t"><b>${a.name}</b> <span class="o">· satın alınmış ${n} hak</span><div>${a.desc}</div></div><button class="btn buy" data-act="m-evp-${k}">Sun</button></div>`}).join('')}</div>`}
   else if(o.k==='ab'){body=`<div class="evab">${runAbl(h).keys.map(k=>{const a=ABALL.find(x=>x.key===k);return `<div class="sab"><div class="ab ${side}" style="width:46px;height:46px;flex:none" data-ab="${side}:${k}">${AB_SVG[k]}</div><div class="t"><b>${a.name}</b><div>${a.desc}</div></div><button class="btn buy" data-act="m-evp-${k}">Seç</button></div>`}).join('')}</div>`}
   else if(o.k==='sp'&&st.spk!=null){const e=R.deck[st.spk];body=`<div class="sppick"><b>${TNAME[e[0]]} ${e[1]}</b> kartına hangi özellik eklensin?<div class="spr">${spChoices(e).map(sp=>`<button class="btn" data-act="m-evp-${st.spk}-${sp}"><span class="spi">${SP_SVG[sp]}</span>${SPNAME[sp]}</button>`).join('')}</div></div>`}
   else{const ok=e=>['val','valhp','sac'].includes(o.k)?canUpVal(e):o.k==='sp'?canAddSp(e):true;
    body=`<div class="shopgrid deck">${R.deck.map((e,k)=>[e,k]).filter(([e])=>ok(e)).sort((a,b)=>a[0][1]-b[0][1]).map(([e,k])=>{const id='ev'+k,cc={id,side,type:e[0],v:e[1],sp:e[2]==='plus'?null:e[2],plus:e[2]==='plus',u:e[4]||null};DKV[id]=cc;
     return `<div class="st">${cardHTML(cc,{size:'small'})}<div class="cnt">×${e[3]}</div><button class="btn buy" data-act="m-evp-${k}">${o.k==='rm'?'Çıkar':o.k==='val'||o.k==='valhp'?'+1':o.k==='sac'?'+2':'Seç'}</button></div>`}).join('')}</div>`}
   return `<div class="scr" style="gap:10px"><div class="evhead">${revSvg(E.ic,40)}<div><h2 class="gold" style="margin:0">${E.name}</h2><div class="o">${o.t}${o.k==='rm'&&st.left>1?` · ${st.left} kart kaldı`:''}</div></div></div>${body}
    <div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-evback">Geri</button></div></div>`}
  return `<div class="scr"><div class="evbox"><div class="evic">${revSvg(E.ic,64)}</div><div class="o" style="letter-spacing:2px">YOL OLAYI</div><h2 class="gold" style="margin:4px 0">${E.name}</h2><div class="lead">${E.text}</div>
   <div class="evopts">${E.opts.map((o,i)=>`<button class="btn evo" data-act="m-evo-${i}" ${evOptOk(R,o)?'':'disabled'}>${o.t}</button>`).join('')}<button class="btn ghost evo" data-act="m-evskip">Hiçbirini seçme, yoluna devam et</button></div>
   <div class="o">${coin()} ${R.pts} ${CUR} · Deste ${runDeckSize(R)} kart</div></div></div>`;
 },
 bitig:()=>{
  if(MS.dtab==='prof')return destanHTML();
  const under=['erlik',...PATHS.under.foes.slice(0,8),'erlik_m'],sky=['ulgen',...PATHS.sky.foes.slice(0,8),'ulgen_m'],all=[...under,...sky];
  const pn=(()=>{const L=BITIG_ORDER(),i=L.indexOf(MS.bitig||'erlik');return `${i+1} / ${L.length}`})();
  const sel=MS.bitig||'erlik',open=isUnlocked(sel),c=CHARS[sel],side=c.side;
  if(open){statAdd('bitigSeen',sel);setTimeout(()=>tierCheck(),300)}
  if(sel!==BIT_LAST){BIT_LAST=sel;voiceStop();if(open)setTimeout(()=>{if(BIT_LAST===sel&&CUR_SCR==='bitig'&&MS.dtab!=='prof')voicePlay('bitig_'+sel,'korkut')},350)}
  const tab=(id,k)=>{const u=isUnlocked(id);return `<div class="btab ${CHARS[id].side} ${id===sel?'on':''} ${u?'':'lock'}" style="top:${16+k*66}px" data-act="m-bitig-${id}" title="${u?CHARS[id].name:'Kilitli'}"><div class="bm" style="background-image:url(&quot;${embPic(id)}&quot;)"></div>${u?'':'<span>?</span>'}</div>`};
  let L='',R='';
  if(!open){L=`<div class="bpg-c"><div class="sketch lock"><div class="skimg" style="background-image:url(&quot;${charPic(sel)}&quot;)"></div></div><h2 class="bname">? ? ?</h2><div class="btitle">${side==='red'?'Yeraltı':'Gök'} tanrısı</div></div>`;
   R=`<div class="bpg-c"><div class="bink">Bu sayfa henüz boş.</div><p class="blore">Bu tanrının hikâyesi yazılmayı bekliyor. ${unlockHint(sel)}</p></div>`}
  else{DKV={};const u=Object.entries(UNQ).find(([k,x])=>x.god===sel);const abs=abKeys(sel).map(k=>ABALL.find(a=>a.key===k)).filter(Boolean);
   L=`<div class="bpg-c"><div class="sketch"><div class="skimg" style="background-image:url(&quot;${charPic(sel)}&quot;)"></div></div>
     <h2 class="bname">${c.name}</h2><div class="btitle">${side==='red'?'Yeraltı':'Gök'} · ${c.title||''}</div><p class="blore">${LORE[sel]||''}</p></div>`;
   R=`<div class="bpg-c">
     ${c.master?`<div class="bh">Efendi hali</div><p class="btxt">Kendi tarafının bütün kartları arasından 48 kartlık destesini ve iki yeteneğini kendisi seçer. Her değerden standart destedeki kadar kart koyabilir, aynı karttan en fazla üç tane alır.</p>`:''}
     ${abs.length&&!c.master?`<div class="bh">Yetenekler</div>${abs.map(a=>`<div class="bab"><div class="ab ${side}" data-ab="${side}:${a.key}">${AB_SVG[a.key]}</div><div><b>${a.name}</b> <i>• ${abKind(a)} · maç başına ${a.uses}</i><div class="btxt">${a.desc}</div></div></div>`).join('')}`:''}
     ${u?`<div class="bh">Tanrı kartı · ${u[1].name}</div><p class="btxt">${u[1].desc}</p><div class="bcards">${u[1].vals.map((v,i)=>{const id='bt'+i,cc={id,side,type:u[1].type,v,sp:u[1].sp||null,plus:false,u:u[0]};DKV[id]=cc;return cardHTML(cc,{size:'small'})}).join('')}</div>`:''}
     ${!u&&!c.master?`<div class="bh">Deste</div><p class="btxt">Kendine has kartı yoktur; ${side==='red'?'yeraltının':'göğün'} asimetrik destesiyle savaşır.</p>`:''}
     <div class="bfoot">${all.filter(isUnlocked).length} / ${all.length} tanrı kaydedildi · sayfa ${pn}</div></div>`}
  return `<div class="scr" style="gap:8px">${dtabsHTML()}<div class="book"><div class="btabs l">${under.map(tab).join('')}</div><div class="btabs r">${sky.map(tab).join('')}</div>
    <div class="bpages" key="${sel}"><div class="bpg left">${L}</div><div class="bpg right">${R}</div><div class="bspine"></div><div class="bhead runik">KUT BİTİG</div>
     <div class="rcorner l" data-act="m-bitig-prev" title="Önceki tanrı">‹</div><div class="rcorner r" data-act="m-bitig-next" title="Sonraki tanrı">›</div></div></div>
   <div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`;
 },
 map:()=>{
  const hero=MS.scnHero||'erlik',path=pathOf(hero),P=PATHS[path],pr={floor:runOf(hero).floor,done:PROG[path].done},sky=path==='sky',R=runOf(hero),RA=runAbl(hero);
  const mdx=MOBIL?Math.round((STW-1600)*.45):0;const pos=i=>sky?{x:mdx+120+i*104,y:820-i*86}:{x:mdx+120+i*104,y:MOBIL?178+i*78:80+i*86};
  let stairs='';for(let i=0;i<9;i++){const a=pos(i);stairs+=`<rect x="${a.x-62}" y="${a.y+64}" width="124" height="16" rx="6" fill="${sky?'rgba(230,240,255,.55)':'rgba(120,30,20,.75)'}" stroke="${sky?'#fff':'#ff8a5a'}" stroke-opacity=".5"/>`;if(i<8){const b=pos(i+1);stairs+=`<path d="M${a.x+40} ${a.y+70} L${b.x-40} ${b.y+70}" stroke="${sky?'rgba(255,255,255,.4)':'rgba(255,120,80,.4)'}" stroke-width="4" stroke-dasharray="8 8"/>`}}
  let evm='';EV_FLOORS.forEach(i=>{const a=pos(i),b=pos(i+1),x=(a.x+b.x)/2,y=(a.y+b.y)/2+70,past=pr.floor>i+1||(pr.floor===i+1&&!R.pendEv),now=pr.floor===i+1&&R.pendEv;
   evm+=`<div class="evmark ${past?'past':''} ${now?'now':''}" style="left:${x}px;top:${y}px" data-evm="1">${revSvg(now?REV[R.pendEv].ic:'fire',22)}</div>`});
  const tp=MS.mapPrev&&MS.mapPrev[hero]!=null&&MS.mapPrev[hero]!==pr.floor?MS.mapPrev[hero]:pr.floor,ta=pos(tp),tb=pos(pr.floor);
  const oy=sky?-46:46;const tok=`<div class="htok" id="htok" data-to="${tb.x-64},${tb.y+oy}" style="left:${ta.x-64}px;top:${ta.y+oy}px;background-image:url(&quot;${charPic(hero)}&quot;)"></div>`;
  const nodes=P.foes.map((f,i)=>{const a=pos(i),st=i<pr.floor?'done':i===pr.floor?'cur':'fut',d=i-pr.floor;
   return `<div class="fl ${st}" data-fi="${i}" ${st==='cur'?'data-act="m-flask"':''} style="left:${a.x}px;top:${a.y}px;--b:${Math.max(.18,.7-d*.1)};--bl:${Math.min(3,d*.4)}px"><div class="fp" style="background-image:url(&quot;${embPic(f)}&quot;)"></div><div class="fbust" style="background-image:url(&quot;${charPic(f)}&quot;)"><i></i></div><div class="fn">${CHARS[f].name}</div><div class="fk">${KAT(path,i)} KAT</div></div>`}).join('');
  const mpos=JSON.stringify(Array.from({length:9},(_,i)=>{const a=pos(i);return [a.x,a.y]}));
  const f=pr.floor,foe=P.foes[f],F=FLOORS[path][f];
  return `<div id="scnmap" class="${b3Ok()?'u3':''}"><div id="mapfx"></div>${b3Ok()?'<canvas id="map3"></canvas>':''}<div id="mcam"><div id="mcin" data-pos='${mpos}'><svg style="position:absolute;left:0;top:0" width="${STW}" height="900">${stairs}</svg>${evm}${nodes}${tok}</div></div>
   ${(()=>{const bd=`<div class="mapbadges"><div class="mbadge" data-act="m-shopgo-gods" title="${SHOP}: Tanrı kartları">${coin(28)} <b>${R.pts}</b> ${CUR}</div><div class="mbadge" data-act="m-shopgo-deck" title="${SHOP}: Destem">${DECK_SVG} <b>${runDeckSize(R)}</b> kart</div></div>`;
    return `<div style="position:absolute;left:${MOBIL&&sky?122:40}px;${sky?'top:30px':'bottom:24px'}">${sky?'':bd}<div class="maptitle"><h2 class="gold" style="font-size:44px">${P.name}</h2></div><div class="mapsub">${ek(CHARS[hero].name,'in')} ${P.verb}i · ${R.tries}. deneme · Yol tamamlama: ${pr.done}${R.win?' · Zorluk +1':''}</div>${sky?bd:''}</div>`})()}
   <div class="scnside"><div style="letter-spacing:2px;font-size:13px;opacity:.8">SIRADAKİ RAKİP · ${KAT(path,f)} KAT</div>
    <div class="cport" style="background-image:url(&quot;${charPic(foe,true)}&quot;)"></div>
    <div class="cname gold">${CHARS[foe].name}</div>
    <div class="rulebox"><b>Kat kuralı: ${F.rule}</b><br>${F.desc}</div>
    <div class="runbox">${R.tal?`<div class="rtal">${talBadge(R.tal,26)}<span>${TALS[R.tal].name}</span></div>`:''}${runFx(R)}
     <div class="rab">${RA.keys.map(k=>`<div class="ab ${CHARS[hero].side}" data-ab="${CHARS[hero].side}:${k}">${AB_SVG[k]}<span class="n">${RA.uses[k]}</span></div>`).join('')}</div></div>
    ${MOBIL?`<div class="mqb"><button class="btn ghost shopbtn qb" data-act="m-shop">${SHOP_SVG}<span>${SHOP}</span></button><button class="btn red qb" data-act="m-fight">${R.pendEv?EV_SVG.replace('<svg','<svg class="qev"'):FIGHT_SVG}<span>${R.pendEv?'Yol Olayı':'Savaşa Başla'}</span></button></div><div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div>`:`<div class="vbtns" style="width:100%"><button class="btn red" data-act="m-fight">${R.pendEv?'Yol olayına git':'Savaşa Başla'}</button><button class="btn ghost shopbtn" data-act="m-shop">${SHOP_SVG}<span>${SHOP}</span></button><button class="btn ghost" data-act="m-back">Geri</button></div>`}
   </div>${captiveBox(path,pr.done,sky)}</div>`;
 },
 stats:()=>{
  const S=STATS,rate=S.games?Math.round(100*S.wins/S.games):0;
  const cells=[['Oynanan oyun',S.games],['Galibiyet',fmtH(S.wins)],['Mağlubiyet',fmtH(S.losses)],['Beraberlik',fmtH(S.draws)],['Kazanma oranı','%'+rate],['En uzun seri',S.bestStreak],
   ['En büyük tek vuruş',S.maxHit],['Bir günde en çok hasar',S.maxTurn],['Toplam verilen hasar',S.dealt],['Kırılan rakip kalkanı',S.broke],['Toplam iyileşme',S.healed],['Zor seviyede galibiyet',S.hardWins],
   ['Göğün katları',`${PROG.sky.done?'9':PROG.sky.floor}/9 · ${PROG.sky.done} tamamlama`],['Yeraltının katları',`${PROG.under.done?'9':PROG.under.floor}/9 · ${PROG.under.done} tamamlama`]];
  const bc=Object.entries(S.byChar).sort((a,b)=>b[1].w-a[1].w).map(([id,v])=>`<tr><td style="text-align:left">${CHARS[id]?CHARS[id].name:id}</td><td>${v.g}</td><td>${v.w}</td></tr>`).join('');
  const n=ACH.filter(a=>ACHS[a.id]).length;
  const sw=side=>Object.entries(S.byChar).filter(([id])=>CHARS[id]&&CHARS[id].side===side).reduce((a,[,v])=>a+v.w,0);
  const wr=STATS.scale.red,wb=STATS.scale.blue,tot=wr+wb,tilt=tot?Math.max(-16,Math.min(16,(wr-wb)/tot*22)):0;
  const verdict=!tot?'Henüz terazi boş: ilk zaferini bekliyor.':wr===wb?'Güç dengede: ne Gök ne Yeraltı üstün.':wr>wb?'Gücün dengesi <b style="color:#ff8a6a">Yeraltı</b> tarafında.':'Gücün dengesi <b style="color:#7ab8ff">Gök</b> tarafında.';
  const orbN=w=>scaleOrbs(w,tot);
  const ORB_POS={1:[[0,-10]],2:[[-10,-10],[10,-10]],3:[[-20,-10],[0,-10],[20,-10]],4:[[-20,-10],[0,-10],[20,-10],[0,-27]],5:[[-20,-10],[0,-10],[20,-10],[-10,-27],[10,-27]],6:[[-20,-10],[0,-10],[20,-10],[-10,-27],[10,-27],[0,-44]]};
  const orbs=(side,n)=>ORB_POS[n].map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="10" fill="url(#orb${side})" stroke="${side==='red'?'#5a0c06':'#0a2050'}" stroke-width="1"><animate attributeName="opacity" values="1;.82;1" dur="${2.2+k*.3}s" repeatCount="indefinite"/></circle><circle cx="${x-3}" cy="${y-4}" r="3" fill="#fff" opacity=".6"/>`).join('');
  const pan=(x,y,side,w)=>`<g transform="translate(${x} ${y})"><path d="M-62 0 Q0 46 62 0Z" fill="url(#tg)" stroke="#5a3a0a" stroke-width="2"/><g style="filter:drop-shadow(0 0 5px ${side==='red'?'rgba(255,80,40,.6)':'rgba(80,160,255,.6)'})">${orbs(side,orbN(w))}</g><text y="34" text-anchor="middle" font-size="18" font-weight="bold" fill="${side==='red'?'#ff8a6a':'#7ab8ff'}">${w}</text></g>`;
  const L=[-130,0],R=[130,0],rad=tilt*Math.PI/180,ly=-Math.sin(rad)*130*-1,ry=-ly;
  const scale=`<div class="terazi"><svg viewBox="-220 -40 440 210" width="440" height="210"><defs><radialGradient id="orbred" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffb08a"/><stop offset=".45" stop-color="#e0321c"/><stop offset="1" stop-color="#5a0806"/></radialGradient><radialGradient id="orbblue" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#cfe8ff"/><stop offset=".45" stop-color="#2f7ae0"/><stop offset="1" stop-color="#0a1e5a"/></radialGradient><radialGradient id="tfg"><stop offset="0" stop-color="#ff7a2a"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient><linearGradient id="tfo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c0200c"/><stop offset=".6" stop-color="#ff6a1a"/><stop offset="1" stop-color="#ffb347"/></linearGradient><linearGradient id="tfi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd56a"/><stop offset="1" stop-color="#fff6d0"/></linearGradient><radialGradient id="tlg"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#9fd2ff" stop-opacity=".9"/><stop offset="1" stop-color="#2f86e0" stop-opacity="0"/></radialGradient><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#7a5414"/></linearGradient></defs>
    <path d="M-60 168 h120 l-20 -18 h-80z" fill="url(#tg)" stroke="#5a3a0a" stroke-width="2"/><rect x="-6" y="0" width="12" height="152" fill="url(#tg)" stroke="#5a3a0a" stroke-width="1.5"/>
    <g transform="rotate(${-tilt})"><rect x="-140" y="-5" width="280" height="10" rx="5" fill="url(#tg)" stroke="#5a3a0a" stroke-width="1.5"/></g><circle cx="0" cy="0" r="12" fill="url(#tg)" stroke="#5a3a0a" stroke-width="2"/>
    <line x1="${-130*Math.cos(rad)}" y1="${130*Math.sin(rad)}" x2="${-130*Math.cos(rad)-40}" y2="${130*Math.sin(rad)+62}" stroke="#c9953a" stroke-width="2"/><line x1="${-130*Math.cos(rad)}" y1="${130*Math.sin(rad)}" x2="${-130*Math.cos(rad)+40}" y2="${130*Math.sin(rad)+62}" stroke="#c9953a" stroke-width="2"/>
    <line x1="${130*Math.cos(rad)}" y1="${-130*Math.sin(rad)}" x2="${130*Math.cos(rad)-40}" y2="${-130*Math.sin(rad)+62}" stroke="#c9953a" stroke-width="2"/><line x1="${130*Math.cos(rad)}" y1="${-130*Math.sin(rad)}" x2="${130*Math.cos(rad)+40}" y2="${-130*Math.sin(rad)+62}" stroke="#c9953a" stroke-width="2"/>
    ${pan(-130*Math.cos(rad),130*Math.sin(rad)+62,'red',wr)}${pan(130*Math.cos(rad),-130*Math.sin(rad)+62,'blue',wb)}</svg>
    <div class="tv">${verdict}</div><div class="o" style="font-size:12px">Bilgisayara karşı kazandığın maçlar · üzerine gel</div>${scaleCard()}</div>`;
  const cats=ACH_CATS.map(([k,t])=>{const L=ACH.filter(a=>a.cat===k),m=L.filter(a=>ACHS[a.id]).length;return `<div class="achcat"><div class="ach-h"><b>${t}</b><span>${m}/${L.length}</span><div class="apbar"><i style="width:${100*m/L.length}%"></i></div></div>
    <div class="achgrid">${L.filter(a=>!TIER_OF[a.id]||TIER_OF[a.id].i===0).map(achTile).join('')}</div></div>`}).join('');
  const stT=MS.stTab||'ist';
  return `<div class="scr"><h2 class="gold">İstatistikler ve Başarımlar</h2>${MOBIL?`<div class="dtabs sttabs"><button class="dtab ${stT==='ist'?'on':''}" data-act="m-sttab-ist">İstatistikler</button><button class="dtab ${stT==='bas'?'on':''}" data-act="m-sttab-bas">Başarımlar ${n}/${ACH.length}</button></div>`:''}<div class="stwrap ${MOBIL?'one '+stT:''}">
   <div class="stbox panelbox sti">${scale}<div class="stgrid">${cells.map(([a,b])=>`<div class="stc"><b>${b}</b><span>${a}</span></div>`).join('')}</div>
    ${bc?`<h3 style="margin:14px 0 6px;color:#ffd56a">Karakterlere göre</h3><table class="bct"><tr><th>Karakter</th><th>Oyun</th><th>Galibiyet</th></tr>${bc}</table>`:''}</div>
   <div class="stbox panelbox stb"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:20px;color:#ffd56a">Başarımlar ${n}/${ACH.length}</b><div class="apbar big"><i style="width:${100*n/ACH.length}%"></i></div></div>
    ${cats}</div>
  </div><div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`;
 },
};
function buildMapFx(){
 const fx=$('#mapfx');if(!fx)return;let h='';
 if(MS.path==='sky') for(let i=0;i<9;i++) h+=`<div class="cloud" style="top:${Math.random()*800}px;width:${200+Math.random()*260}px;height:${60+Math.random()*60}px;animation-duration:${40+Math.random()*50}s;animation-delay:-${Math.random()*60}s"></div>`;
 else for(let i=0;i<30;i++) h+=`<div class="lava" style="left:${Math.random()*STW}px;top:${900+Math.random()*100}px;animation-duration:${6+Math.random()*8}s;animation-delay:-${Math.random()*10}s"></div>`;
 fx.innerHTML=h;
}
function menuAct(act){
 sfx.click();
 const a=act.slice(2);
 if(a==='back') return menuBack();
 if(a==='continue'){const sv=readSave('evu_auto');if(sv)startGame({resume:sv});return}
 if(a==='new') return showMenu('newgame');
 if(a==='saves') return showMenu('saves');
 if(a==='settings') return showMenu('settings');
 if(a==='mp') return showMenu('mp');
 if(a.startsWith('xm-')) return xmAct(a.slice(3));
 if(a==='xmodes'){MS.xm=null;return showMenu('xmodes')}
 if(a==='dly-go') return dailyStart();
 if(a.startsWith('tw-h-')){MS.twHero=a.slice(5);voicePlay(MS.twHero+'_secim',MS.twHero);return showMenu('tower',false)}
 if(a==='tw-start'){const T=towerData();T.run={hero:MS.twHero,floor:0,hp:START_HP,b0:T.best};lsSet('evu_tower',T);return showMenu('tower',false)}
 if(a==='tw-fight') return towerFight();
 if(a==='tw-quit'){const T=towerData();if(T.run){const y=twPot(T.run.floor);if(y){runOf(T.run.hero).pts+=y;MS.twGot={h:T.run.hero,y};saveAll();sfx.purse()}towerDestan(T.run);T.best=Math.max(T.best,T.run.floor);T.runs++;T.run=null;lsSet('evu_tower',T)}return showMenu('tower',false)}
 if(a.startsWith('cup-')) return cupAct(a.slice(4));
 if(a.startsWith('camp-')){MS.xm='camp';MS.campAge=a.slice(5);MS.diff=['normal','hard','legend'][campData()[MS.campAge]||0];MS.mode='asym';MS.kind='1p';saveAll();return showMenu('chars')}
 if(a==='online'){if(!netOk())return netErr();return showMenu('online')}
 if(a.startsWith('on-')) return onlineAct(a.slice(3));
 if(a==='sandik') return sandikBilgi();
 if(a==='prof') return profModal();
 if(a.startsWith('pf-')) return profAct(a.slice(3));
 if(a==='1p'||a==='2p'){MS.kind=a;MS.events=!MS.evOff;if(OPT.defDiff!=='ask')MS.diff=OPT.defDiff;if(a==='2p')MS.modeScn=false;saveAll();return showMenu('mode')}
 if(a==='scn'){MS.kind='scn';return showMenu('scnpick')}
 if(a==='tut'){hideMenus();return startGame('tut')}
 if(a==='market'){MS.mkAsk=null;return showMenu('market')}
 if(a.startsWith('mk-')){const p=a.slice(3),re=()=>{const g=$('.mkgrid'),sc=g?g.scrollTop:0;showMenu('market',false);if($('.mkgrid'))$('.mkgrid').scrollTop=sc};
  if(p.startsWith('tab-')){MS.mk3=MS.mkZ=null;MS.mkTab=p.slice(4);MS.mkAsk=null;sfx.click();return showMenu('market',false)}
  if(p.startsWith('h-')){MS.mkHero=p.slice(2);sfx.click();return re()}
  if(p.startsWith('use-')){const m=/^use-(red|blue)-(.+)$/.exec(p);if(m)backUse(m[1],m[2]);sfx.flip();return re()}
  if(p.startsWith('ask-')){const m=/^ask-([a-z]+)-(.+)$/.exec(p),kind=m[1],id=m[2];MS.mkAsk={kind,id,pr:kind==='ab'?MKT.ab(ABALL.find(z=>z.key===id)):MKT[kind](id)};sfx.click();return re()}
  if(p==='no'){MS.mkAsk=null;return re()}
  if(p.startsWith('sd-')){MS.mkSd=p.slice(3);sfx.flip();return re()}
  if(p.startsWith('z-')){MS.mkZ=p.slice(2);sfx.flip();return re()}if(p==='zx'){MS.mkZ=null;return re()}
  if(p==='3x'){MS.mk3=null;return re()}if(p.startsWith('3-')){const k=p.slice(2);if(k.startsWith('arka_x'))return;MS.mk3=k;sfx.flip();return re()}
  if(p.startsWith('zv-')){(MS.mkV=MS.mkV||{})[MS.mkZ]=+p.slice(3);sfx.click();return re()}
  if(p==='ok'){const A=MS.mkAsk,t=tmgGet();MS.mkAsk=null;if(!A||t.n<A.pr)return re();
   if(A.kind==='ab'){const h=MS.mkHero,L=t.ab[h]=t.ab[h]||[];if(L.includes(A.id))return re();L.push(A.id)}
   else{const L=t[A.kind];if(L.includes(A.id)||A.kind==='bk'&&!BK_M.includes(bkM(A.id)))return re();L.push(A.id)}
   t.n-=A.pr;lsSet('evu_tamga',t);bkReset();saveAll();sfx.purse();if(A.kind==='ch')voicePlay(A.id+'_secim',A.id);return re()}
  return}
 if(a==='stats') return showMenu('stats');
 if(a==='mode-scn'){MS.xm=null;MS.modeScn=true;MS.kind='scn';saveAll();return showMenu('scnpick')}
 if(a.startsWith('mode-')){MS.mode=a.slice(5);MS.modeScn=false;MS.xm=null;if(MS.kind==='scn')MS.kind='1p';saveAll();return menuAct('m-next')}
 if(a==='events'){MS.events=!MS.events;MS.evOff=!MS.events;saveAll();const c=$('#mscreen .evcol');if(c){c.classList.toggle('on',MS.events);c.querySelector('.sw').classList.toggle('on',MS.events);const st=c.querySelector('.evst');if(st)st.textContent=MS.events?'Açık':'Kapalı';const sd=$('#mscreen .stepdots');if(sd)sd.outerHTML=steps();return}return showMenu('mode',false)}
 if(a==='age-next'||a==='age-prev'){const AV=agesAvail(),i=AV.findIndex(x=>x.key===MS.age),n=AV.length;MS.age=AV[((i<0?n-1:i)+(a==='age-next'?1:-1)+n)%n].key;const A=ageOf(MS.age);if(A.ev)MS.evSel=[...A.ev];saveAll();voiceStop();if(A.ev)voicePlay('korkut_cag_'+A.key,'korkut');return showMenu('mode',false)}
 if(a==='dfs-prev'||a==='dfs-next'){const L=DIFFS,i=Math.max(0,L.indexOf(MS.diff));MS.diff=L[(i+(a==='dfs-next'?1:L.length-1))%L.length];saveAll();return showMenu('chars',false)}
 if(a.startsWith('diff-')){MS.diff=a.slice(5);saveAll();return menuAct('m-next')}
 if(a==='next'){const cur=MSTACK[MSTACK.length-1];
  if(cur==='mode'&&MS.kind!=='2p'&&MS.modeScn){MS.kind='scn';saveAll();return showMenu('scnpick')}
  if(cur==='mode'&&MS.kind==='scn')MS.kind='1p';
  if(OPT.defEv!=='ask')MS.events=OPT.defEv==='on';
  if(!ageOpen(MS.age))MS.age='free';
  if(MS.events&&OPT.defEv==='ask'&&ageOf(MS.age).ev)MS.evSel=[...ageOf(MS.age).ev];
  if(MS.xm==='duel'||MS.xm==='camp') return showMenu('chars');
  if((cur==='mode'||cur==='diff')&&MS.events&&OPT.defEv==='ask'&&!ageOf(MS.age).ev) return showMenu('events');
  return showMenu('chars')}
 if(a.startsWith('sttab-')){MS.stTab=a.slice(6);return showMenu('stats',false)}
 if(a.startsWith('ros-')){MS.rosOpen=a.slice(4)==='x'?null:a.slice(4);return showMenu('chars',false)}
 if(a.startsWith('ch-'))MS.rosOpen=null;
 if(a.startsWith('evpg-')){const n=Math.ceil(EVENTS.length/4);MS.evPg=((MS.evPg||0)+(a==='evpg-n'?1:-1)+n)%n;return showMenu('events',false)}
 if(a.startsWith('ev-')){const k=a.slice(3);if(k==='all')MS.evSel=EVENTS.map(e=>e.key);else if(k==='none')MS.evSel=[];else{const i=MS.evSel.indexOf(k);i>=0?MS.evSel.splice(i,1):MS.evSel.push(k)}saveAll();return showMenu('events',false)}
 if(a.startsWith('deck-')) return showDeck(a.slice(5));
 if(a.startsWith('mdeck-')){MS.mdSide=a.slice(6);MS.mdGod=null;MDALLOW=null;setRef(null);MDK=specToCounts(MS.mdSide,masterDeck(MS.mdSide));MDU=mdNew();return showMenu('mdeck')}
 if(a==='odeck'){const id=MS.onChar;MS.mdSide=CHARS[id].side;MS.mdGod=id;MDALLOW=onAllow(id);setRef(godDeck(MS.mdSide,id));MDK=specToCounts(MS.mdSide,onDeck(id)||godDeck(MS.mdSide,id));MDU=mdNew();return showMenu('mdeck')}
 if(a.startsWith('abp-')){const sd=a.slice(4);return showAbPick(sd)}
 if(a.startsWith('mab-')){const [,sd,k]=a.split('-');const L=MS.mab[sd];const i=L.indexOf(k);if(i>=0){if(L.length>1)L.splice(i,1)}else{L.push(k);if(L.length>2)L.shift()}saveAll();if(!$('#rules').classList.contains('hidden'))return showAbPick(sd);return showMenu('chars',false)}
 if(a.startsWith('mdk-')){const sd=MS.mdSide,P=masterPool(sd),[,op,ix,iy]=a.split('-'),U=MDU=MDU||mdNew();
  const sc=['.mdk.pool','.mdk.deck'].map(q=>$(q)?$(q).scrollTop:0);let top=false;
  if(op==='inc'&&MDK[ix]<mdCap(P[ix])){MDK[ix]++;U.z=null;sfx.card()}
  if(op==='dec'&&MDK[ix]>0){MDK[ix]--;U.z=null;sfx.card()}
  if(op==='v'){U.v=+ix;top=true}if(op==='t'){U.t=ix;if(ix!=='all'&&ix!=='sword'&&['fast','pierce','repeat','lethal'].includes(U.s))U.s='all';top=true}if(op==='s'){U.s=ix;top=true}
  if(op==='z'){U.z=[ix,+iy];sfx.flip()}if(op==='zx')U.z=null;
  if(op==='sw'){U.sw={from:ix==='d'?'deck':'pool',i:+iy};U.z=null;U.v=0;U.t=U.s='all';top=true;sfx.flip()}
  if(op==='swx'){U.sw=null;top=true}
  if(op==='do'&&U.sw){const out=U.sw.from==='deck'?U.sw.i:+ix,inn=U.sw.from==='deck'?+ix:U.sw.i;if(mdSwapOk(out,inn)){MDK[out]--;MDK[inn]++;sfx.card()}U.sw=null;top=true}
  if(op==='mk'){MS.mkTab=ix==='mc'?'mc':'gc';MS.mkAsk=null;U.z=null;U.keep=mdkDeck();return showMenu('market')}
  if(op==='std')MDK=specToCounts(sd,DECK);if(op==='asym')MDK=specToCounts(sd,MS.mdGod?godDeck(sd,MS.mdGod):DECK_ASYM[sd]);
  if(op==='std'||op==='asym')U.sw=null;
  if(op==='save'&&mdkOk()){const d=P.map((e,i)=>[e[0],e[1],e[2],MDK[i],e[3]]).filter(e=>e[3]>0);if(MS.mdGod){MS.odeck=MS.odeck||{};MS.odeck[MS.mdGod]=d}else MS.mdeck[sd]=d;saveAll();return menuBack()}
  showMenu('mdeck',false);['.mdk.pool','.mdk.deck'].forEach((q,k)=>{if($(q))$(q).scrollTop=top?0:sc[k]});return}
 if(a.startsWith('side-')){MS.side=a.slice(5);fixPicks();saveAll();return showMenu('chars',false)}
 if(a.startsWith('ab-')){MS.abil=a==='ab-on';saveAll();return showMenu('chars',false)}
 if(a.startsWith('chn-')){const [,side,d]=a.split('-'),L=rosterOf(side).filter(r=>canPick(side,r));if(L.length<2)return;const i=L.indexOf(MS.chars[side]),j=(i+(d==='n'?1:-1)+L.length)%L.length;return menuAct('m-ch-'+side+'-'+L[j])}
 if(a.startsWith('ch-')){const [,side,id]=a.split('-');if(!canPick(side,id))return;if(MS.chars[side]!==id)voicePlay(id+'_secim',id);MS.chars[side]=id;saveAll();return showMenu('chars',false)}
 if(a.startsWith('path-')){MS.path=a.slice(5);saveAll();return showMenu('map')}
 if(a.startsWith('hero-')){MS.scnHero=a.slice(5);MS.path=pathOf(MS.scnHero);const R=runOf(MS.scnHero);saveAll();
  // bir kahraman yola ilk kez çıkarken Dede Korkut'un introsu oynar (kaybedip 1. kata dönmüş kahramanlarda oynamaz)
  let seen={};try{seen=JSON.parse(localStorage.getItem('evu_introh')||'{}')}catch(e){}const h=MS.scnHero;
  if(R.floor===0&&!seen[h]&&(R.tries||1)<=1){return (async()=>{if(await playCine(pathOf(h))){seen[h]=1;try{localStorage.setItem('evu_introh',JSON.stringify(seen))}catch(e){}}showMenu('map')})()}
  return showMenu('map')}
 if(a==='cine-sky'||a==='cine-under'){playCine(a.slice(5));return}
 if(a==='shop'){MS.shopTab=MS.shopTab||'gods';return showMenu('shop')}
 if(a==='shopgo-gods'||a==='shopgo-deck'){MS.shopTab=a==='shopgo-gods'?'gods':'deck';MS.upSp=null;MS.rmAsk=null;return showMenu('shop')}
 if(a.startsWith('stab-')){MS.shopTab=a.slice(5);return showMenu('shop',false)}
 if(a.startsWith('shf-')){MS.shF=a.slice(4);if(MS.shF!=='sword')MS.shSp='all';sfx.click();return showMenu('shop',false)}
 if(a.startsWith('shsp-')){MS.shSp=a.slice(5);sfx.click();return showMenu('shop',false)}
 if(a.startsWith('abf-')){MS.abF=a.slice(4);sfx.click();return showMenu('shop',false)}
 if(a.startsWith('buy-')){const [,kind,ix,cf]=a.split('-'),h=MS.scnHero;let ok=false;
  if(kind==='remove'&&cf!=='ok'){MS.rmAsk=+ix;MS.upSp=null;sfx.click();const sc=$('.shopgrid')?$('.shopgrid').scrollTop:0;showMenu('shop',false);if($('.shopgrid'))$('.shopgrid').scrollTop=sc;return} // önce onay
  if(kind==='god')ok=shopBuy(h,'card',shopGods(h)[+ix]);if(kind==='card')ok=shopBuy(h,'card',shopCards(h)[+ix]);
  if(kind==='ab')ok=shopBuy(h,'ab',shopAbs(h)[+ix]);if(kind==='remove')ok=shopBuy(h,'remove',+ix);
  if(ok){sfx.chime?sfx.chime():sfx.click();saveAll()}const sc=$('.shopgrid')?$('.shopgrid').scrollTop:0;showMenu('shop',false);if($('.shopgrid'))$('.shopgrid').scrollTop=sc;return}
 if(a==='flask')return flAsk();
 if(a==='oner')return kartOner();
 if(a==='fight'){const R=runOf(MS.scnHero);if(R.pendEv){MS.evSt=null;return showMenu('event')}
  return scnFight(MS.scnHero,R.floor)}
 if(a.startsWith('evo-')){const h=MS.scnHero,R=runOf(h),E=REV[R.pendEv],o=E.opts[+a.slice(4)];if(!o||!evOptOk(R,o))return;
  if(['val','rm','sp','ab','sac','valhp','shop3'].includes(o.k)){if(o.k==='shop3'&&!R.evOffer)R.evOffer=evShopOffer(R,CHARS[h].side);MS.evSt={o,left:o.n||1,res:[]};return showMenu('event',false)}
  MS.evSt={done:evApply(h,o)};R.pendEv=null;saveAll();sfx.chime?sfx.chime():sfx.click();return showMenu('event',false)}
 if(a.startsWith('evb-')){const h=MS.scnHero,R=runOf(h),c=(R.evOffer||[])[+a.slice(4)];if(!c||R.pts<c.price)return;R.pts-=c.price;R.spent=1;runPut(R,[c.t,c.v,c.sp,1,null]);R.evOffer=null;R.pendEv=null;
  MS.evSt={done:`Tüccardan ${TNAME[c.t]} ${c.v} (${SPNAME[c.sp]}) aldın: -${c.price} ${CUR}.`};saveAll();sfx.chime?sfx.chime():sfx.click();return showMenu('event',false)}
 if(a==='evskip'){const R=runOf(MS.scnHero);if(R.pendEv==='albasti')grant('noalbasti');R.pendEv=null;R.evOffer=null;MS.evSt={done:'Hiçbir şeye dokunmadan yoluna devam ettin.'};saveAll();return showMenu('event',false)}
 if(a==='evback'){MS.evSt=null;return showMenu('event',false)}
 if(a.startsWith('evp-')){const h=MS.scnHero,R=runOf(h),st=MS.evSt;if(!st||!st.o)return;const [,ix,sp]=a.split('-');
  if(st.o.k==='sp'&&!sp){MS.evSt.spk=+ix;return showMenu('event',false)}
  if(st.o.k==='sac'&&!st.sacAb){st.sacAb=ix;return showMenu('event',false)}
  if(st.o.k==='sac'){st.res.push(evApply(h,st.o,{ab:st.sacAb,k:+ix}));R.pendEv=null;MS.evSt={done:st.res.join(' ')};saveAll();sfx.chime?sfx.chime():sfx.click();return showMenu('event',false)}
  const pick=st.o.k==='ab'?ix:+ix;st.res.push(evApply(h,st.o,pick,sp));st.left--;sfx.chime?sfx.chime():sfx.click();
  if(st.left<=0||(st.o.k==='rm'&&runDeckSize(R)<=RUN_MIN_DECK)){R.pendEv=null;MS.evSt={done:st.res.join(' ')}}else MS.evSt.spk=null;saveAll();return showMenu('event',false)}
 if(a==='evdone'){MS.evSt=null;EVV=null;voiceStop();if(MSTACK[MSTACK.length-1]==='event')MSTACK.pop();return showMenu('map')}
 if(a.startsWith('upv-')){const h=MS.scnHero;if(shopBuy(h,'upval',{k:+a.slice(4)})){sfx.chime?sfx.chime():sfx.click();saveAll()}MS.upSp=null;const sc=$('.shopgrid')?$('.shopgrid').scrollTop:0;showMenu('shop',false);if($('.shopgrid'))$('.shopgrid').scrollTop=sc;return}
 if(a.startsWith('dnv-')||a.startsWith('uns-')){const h=MS.scnHero;if(shopBuy(h,a.startsWith('dnv-')?'downval':'unsp',{k:+a.slice(4)})){sfx.chime?sfx.chime():sfx.click();saveAll()}MS.upSp=null;const sc=$('.shopgrid')?$('.shopgrid').scrollTop:0;showMenu('shop',false);if($('.shopgrid'))$('.shopgrid').scrollTop=sc;return}
 if(a.startsWith('ups-')){const [,k,sp]=a.split('-'),h=MS.scnHero;if(!sp){MS.upSp=+k;MS.rmAsk=null}else{if(shopBuy(h,'upsp',{k:+k,sp})){sfx.chime?sfx.chime():sfx.click();saveAll()}MS.upSp=null}const sc=$('.shopgrid')?$('.shopgrid').scrollTop:0;showMenu('shop',false);if($('.shopgrid'))$('.shopgrid').scrollTop=sc;return}
 if(a==='upx'){MS.upSp=null;MS.rmAsk=null;const sc=$('.shopgrid')?$('.shopgrid').scrollTop:0;showMenu('shop',false);if($('.shopgrid'))$('.shopgrid').scrollTop=sc;return}
 if(a==='noop')return;
 if(a.startsWith('rmok-')){MS.rmAsk=null;return menuAct('m-buy-remove-'+a.slice(5)+'-ok')}
 if(a==='bitig-prev'||a==='bitig-next'){const L=BITIG_ORDER(),i=L.indexOf(MS.bitig||'erlik');MS.bitig=L[(i+(a==='bitig-next'?1:L.length-1))%L.length];return showMenu('bitig',false)}
 if(a==='dtab-kut'||a==='dtab-prof'){MS.dtab=a.slice(5);return showMenu('bitig',false)}
 if(a==='dst-prev'||a==='dst-next'){MS.dpage=Math.max(0,(MS.dpage||0)+(a==='dst-next'?1:-1));return showMenu('bitig',false)}
 if(a.startsWith('bitig-')){MS.bitig=a.slice(6);return showMenu('bitig',false)}
 if(a==='bitig'){MS.bitig=MS.bitig||'erlik';return showMenu('bitig')}
 if(a==='export'){exportSave();return}
 if(a==='quit'){rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;max-width:560px;margin:auto"><h2 class="gold">Oyundan çık</h2><p style="font-size:17px">Erlik vs Ülgen kapatılsın mı? İlerlemen kayıtlı.</p><div class="vbtns" style="width:300px"><button class="btn red" data-act="quit-yes">Evet, çık</button><button class="btn ghost" data-act="close-rules">Vazgeç</button></div></div>`;$('#rules').classList.remove('hidden');return}
 if(a==='import'){$('#impfile').click();return}
 if(a==='start'){fixPicks();
  const asym=MS.mode==='asym',two=MS.kind==='2p',me=MS.side,opp=me==='red'?'blue':'red';
  const evOn=OPT.defEv==='ask'?MS.events:OPT.defEv==='on',evList=OPT.defEv==='on'?(OPT.evFix||EVENTS.map(e=>e.key)):MS.evSel;
  const cfg={age:evOn&&OPT.defEv==='ask'&&ageOf(MS.age).ev&&ageOpen(MS.age)?MS.age:null,kind:MS.kind,mode:MS.mode,events:evOn&&evList.length?[...evList]:false,chars:{...MS.chars},human:two?'both':me,
   abFor:{red:asym&&MS.abil,blue:asym&&MS.abil},diff:two?{}:{[opp]:MS.diff,[me]:'normal'}};
  for(const sd of ['red','blue']) if(CHARS[MS.chars[sd]].master){const ai=!two&&sd!==me;
   cfg.decks=cfg.decks||{};cfg.decks[sd]=ai?aiMasterDeck(sd,MS.diff):masterDeck(sd);cfg.abl=cfg.abl||{};cfg.abl[sd]=ai?aiMasterAb(sd,MS.diff):[...fixMab(sd)];cfg.abFor[sd]=!!MS.abil;}
  if(MS.xm)xmCfg(cfg);
  return startGame(cfg);
 }
}
// karakter ipucu (kilit koşulu)
document.addEventListener('mouseover',e=>{
 const r=e.target.closest&&e.target.closest('[data-chtip]');if(!r)return;
 const id=r.dataset.chtip,c=CHARS[id],t=$('#tip');
 t.innerHTML=`<div class="th"><span class="gold cn">${c.name}</span></div><div class="d">${c.title}${isUnlocked(id)?'':(r.dataset.chside&&canPick(r.dataset.chside,id)?'<br><b style="color:#ffcf7a">Kilitli ama rakip olarak seçilebilir.</b> Kendin oynamak için: ':'<br><b style="color:#ff9a8a">Kilitli.</b> ')+unlockHint(id)}${c.master?'<br><span style="opacity:.8">48 kartlık destesini ve 2 yeteneğini kendi tarafının kart ve yeteneklerinden (tanrı kartları dahil) kendisi seçer.</span>':GODUQ[id]?`<br><span style="opacity:.85">Özel kartı: <b>${UNQ[GODUQ[id]].name}</b> (yalnızca asimetrik mod)<br>Yetenekleri: ${GODAB[id].map(k=>GAB[k][1]).join(', ')}</span>`:''}</div>`;
 const rr=rectOf(r);t.style.left=Math.min(1280,rr.x+rr.w+10)+'px';t.style.top=Math.max(10,rr.y-30)+'px';t.classList.add('on');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!$('#menu').classList.contains('hidden')&&$('#rules').classList.contains('hidden')&&CUR_SCR!=='settings'&&MSTACK.length>1){e.preventDefault();menuBack()}});

let DKV={};
const MASTER_MAX=3;
const coin=(sz=16)=>`<svg class="coin" width="${sz}" height="${sz}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#e3b04b" stroke="#7a5414" stroke-width="1.6"/><circle cx="12" cy="12" r="7.6" fill="none" stroke="#fff1b8" stroke-opacity=".6" stroke-width="1"/><rect x="9" y="9" width="6" height="6" fill="#3a2608" stroke="#7a5414"/></svg>`;
function chainSVG(n){ // n px kare; çapraz iki zincir ve ortada asma kilit
 let L='';const link=(x,y,k)=>L+=`<ellipse cx="${x}" cy="${y}" rx="8.5" ry="${k%2?2.6:5}" transform="rotate(${45} ${x} ${y})" fill="none" stroke="url(#chg)" stroke-width="3.2"/>`;
 for(let i=0;i<10;i++){const t=10+i*(n-20)/9;link(t,t,i);link(n-t,t,i+1)}
 const c=n/2;
 return `<svg class="chain" viewBox="0 0 ${n} ${n}" width="${n}" height="${n}"><defs><linearGradient id="chg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3e7ec"/><stop offset=".5" stop-color="#8b939c"/><stop offset="1" stop-color="#4a5058"/></linearGradient></defs>${L}
  <path d="M${c-9} ${c-2} v-7 a9 9 0 0 1 18 0 v7" fill="none" stroke="#8b939c" stroke-width="4"/><rect x="${c-14}" y="${c-3}" width="28" height="22" rx="4" fill="#5a5f66" stroke="#2a2d31" stroke-width="2"/><circle cx="${c}" cy="${c+6}" r="3" fill="#1a1c1f"/><rect x="${c-1.3}" y="${c+7}" width="2.6" height="7" fill="#1a1c1f"/></svg>`}
function captiveBox(path,done,sky){
 if(done>=9) return '';
 const pos=`left:${MOBIL?560+Math.round((STW-1600)*.45):790}px;${sky?(MOBIL?'bottom:22px':'top:700px'):'top:36px'}`;
 if(done===8){const id=EFENDI_OF[path];return `<div class="captive ef" style="${pos}"><div class="capw"><div class="capimg" style="background-image:url(&quot;${embPic(id)}&quot;)"></div></div><div><div class="ct">UYANIŞ</div><div class="cn gold">${CHARS[id].name}</div><div class="cd">Tüm tanrılar kurtarıldı. Bu yolu bir kez daha bitirirsen ${CHARS[id].name} uyanır.</div></div></div>`}
 const id=RESCUE[path][done];
 return `<div class="captive" style="${pos}"><div class="capw"><div class="capimg" style="background-image:url(&quot;${embPic(id)}&quot;)"></div>${chainSVG(124)}</div><div><div class="ct">ESİR · KURTARILACAK</div><div class="cn gold">${CHARS[id].name}</div><div class="cd">${sky?'Göğün':'Yeraltının'} zindanlarında zincire vurulmuş. 9 katı bitirirsen kurtulur ve sana katılır.</div></div></div>`}
const DECK_SVG=`<svg class="deckico" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#e8c26a" stroke-width="1.6"><rect x="7" y="3" width="12" height="16" rx="2" fill="#3a2410"/><rect x="4.5" y="5" width="12" height="16" rx="2" fill="#5a3a18"/><path d="M10.5 9.5l2 3-2 3-2-3z" fill="#e8c26a" stroke="none"/></svg>`;
// telefonda harita düğmesi: çapraz iki kılıç (minimalist, altın)
const FIGHT_SVG='<svg class="fightico" viewBox="0 0 48 48" fill="none" stroke="#f3d58a" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7L31.6 28.4 28.4 31.6ZM41 7L19.6 31.6 16.4 28.4Z" fill="#f3d58a" stroke-width="1.2"/><path d="M25 35l10-10M13 25l10 10" stroke-width="3"/><path d="M32 32l6 6M16 32l-6 6" stroke-width="3.6"/><circle cx="39.5" cy="39.5" r="2.3" fill="#f3d58a"/><circle cx="8.5" cy="39.5" r="2.3" fill="#f3d58a"/></svg>';
const SHOP_SVG=`<svg class="shopico" viewBox="0 0 24 24" fill="none" stroke="#e9c47a" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14l2 5H3z" stroke-width="1.8"/><path d="M3 9q1.5 2.6 3 0q1.5 2.6 3 0q1.5 2.6 3 0q1.5 2.6 3 0q1.5 2.6 3 0q1.5 2.6 3 0" stroke-width="1.6"/><path d="M5 11.5V20M19 11.5V20M3.5 20h17" stroke-width="1.8"/><path d="M9 20v-4.5h6V20" stroke-width="1.6"/></svg>`;
const abPool=side=>ABALL.filter(a=>a.god?CHARS[a.god].side===side:ABIL[side].includes(a));
function fixMab(side){const ok=abPool(side).map(a=>a.key);let L=(MS.mab[side]||[]).filter(k=>ok.includes(k));for(const d of ABIL[side])if(L.length<2&&!L.includes(d.key))L.push(d.key);MS.mab[side]=L.slice(0,2);return MS.mab[side]}
function showAbPick(side){
 const L=fixMab(side);
 rbody().innerHTML=`<h2 class="gold">Efendi yetenekleri</h2><div style="opacity:.85;margin-bottom:10px">Kendi tarafından 2 yetenek seç (seçili: ${L.length}/2). Üçüncüyü seçersen ilk seçtiğin bırakılır.</div>
  <div class="abpick">${abPool(side).map(a=>`<div class="o ${L.includes(a.key)?'on':''}" data-act="m-mab-${side}-${a.key}"><div class="ab ${side}" style="width:46px;height:46px;flex:none">${AB_SVG[a.key]}</div><div><b>${a.name} <span style="opacity:.6;font-weight:normal">· ${a.god?CHARS[a.god].name:(ABIL.red.includes(a)?'Erlik':'Ülgen')} · ${a.kind==='instant'?'Anlık':'Gizli'} · ${a.uses} kez</span></b><span>${a.desc}</span></div></div>`).join('')}</div>
  <div style="text-align:center;margin-top:14px"><button class="btn" data-act="close-rules">Tamam</button></div>`;
 $('#rules').classList.remove('hidden');
}let MDK=[],MDALLOW=null; // MDALLOW: çevrimiçi destede kartı kullanılabilecek tanrılar (null = tarafın tüm tanrıları)
function masterPool(side,allow=MDALLOW){const seen={},out=[];
 const add=e=>{const k=e[0]+e[1]+e[2]+(e[4]||'');if(!seen[k]){seen[k]=1;out.push([e[0],e[1],e[2],e[4]||null])}};
 [...DECK,...DECK_ASYM[side]].forEach(add);
 for(const [k,u] of Object.entries(UNQ)) if(CHARS[u.god].side===side&&(!allow||allow.has(u.god))) u.vals.forEach(v=>add([u.type,v,u.sp||null,0,k]));
 if(allow?allow.mc:MDALLOW&&MDALLOW.mc)for(const [k,u] of Object.entries(MUQ))u.vals.forEach(v=>{if(!allow||mcOwn(k,v))add([u.type,v,null,0,k])});
 const ord={sword:0,shield:1,heal:2,hammer:3};return out.sort((a,b)=>a[1]-b[1]||ord[a[0]]-ord[b[0]]||(a[3]?1:0)-(b[3]?1:0)||String(a[2]).localeCompare(String(b[2]))||String(a[3]).localeCompare(String(b[3])))}
// standart destede her değerden kaç kart varsa özel destede de o kadar olmalı
const VREQ0=(()=>{const r={};DECK.forEach(e=>r[e[1]]=(r[e[1]]||0)+e[3]);return r})();
// tür sınırları: kalkan, sağlık ve çekiç standart destedekinden fazla olamaz; özellikli kılıç sayısı da standart destedekini geçemez
const isSpS=e=>e[0]==='sword'&&((e[2]&&e[2]!=='plus')||!!e[4]);
const TLIM0=(()=>{const r={shield:0,heal:0,hammer:0,sp:0};DECK.forEach(e=>{if(r[e[0]]!=null)r[e[0]]+=e[3];if(isSpS(e))r.sp+=e[3]});return r})();
// deste sınırları bir "referans" desteye göre: Efendiler için standart deste, çevrimiçi tanrılar için kendi asimetrik destesi
let VREQ=VREQ0,TLIM=TLIM0,REFD=null;
function setRef(ref){REFD=ref||null;if(!ref){VREQ=VREQ0;TLIM=TLIM0;return}const v={},l={shield:0,heal:0,hammer:0,sp:0};ref.forEach(e=>{v[e[1]]=(v[e[1]]||0)+e[3];if(l[e[0]]!=null)l[e[0]]+=e[3];if(isSpS(e))l.sp+=e[3]});VREQ=v;TLIM=l}
// aynı karttan en fazla MASTER_MAX; referans destede daha fazlası varsa o kadar
function capOf(type,v,sp,uq){if(!REFD)return MASTER_MAX;const f=REFD.find(x=>x[0]===type&&x[1]===v&&(x[2]||null)===(sp||null)&&(x[4]||null)===(uq||null));return Math.max(MASTER_MAX,f?f[3]:0)}
function deckValidRef(d,ref){const s=REFD;setRef(ref);const r=deckValid(d);setRef(s);return r}
function deckTypes(d){const r={sword:0,shield:0,heal:0,hammer:0,sp:0};d.forEach(e=>{r[e[0]]+=e[3];if(isSpS(e))r.sp+=e[3]});return r}
const typesOk=t=>t.shield<=TLIM.shield&&t.heal<=TLIM.heal&&t.hammer<=TLIM.hammer&&t.sp<=TLIM.sp;
const sameE=(x,e)=>x[0]===e[0]&&x[1]===e[1]&&x[2]===e[2]&&(x[4]||null)===(e[3]||null);
function deckValid(d){if(!d)return false;const c={};for(const e of d){if(e[3]>capOf(e[0],e[1],e[2],e[4]))return false;c[e[1]]=(c[e[1]]||0)+e[3]}
 return Object.keys({...c,...VREQ}).every(v=>(c[v]||0)===(VREQ[v]||0))&&typesOk(deckTypes(d))}
function masterDeck(side){const d=MS.mdeck&&MS.mdeck[side];return deckValid(d)&&d.every(e=>!e[4]||!UNQ[e[4]].mk&&CHARS[UNQ[e[4]].god].side===side)?d:DECK}
function masterTotal(side){return masterDeck(side).reduce((a,e)=>a+e[3],0)}
function specToCounts(side,spec,allow=MDALLOW){return masterPool(side,allow).map(e=>{const f=spec.find(x=>sameE(x,e));return f?Math.min(capOf(e[0],e[1],e[2],e[3]),f[3]):0})}
const mdkVal=v=>masterPool(MS.mdSide).reduce((a,e,i)=>a+(e[1]===v?MDK[i]:0),0);
const mdkDeck=()=>masterPool(MS.mdSide).map((e,i)=>[e[0],e[1],e[2],MDK[i],e[3]]).filter(e=>e[3]>0);
const mdkOk=()=>Object.keys(VREQ).every(v=>mdkVal(+v)===VREQ[v])&&masterPool(MS.mdSide).every((e,i)=>VREQ[e[1]]||!MDK[i])&&typesOk(deckTypes(mdkDeck()));
// ---- deste düzenleyici durumu: süzgeçler, büyütülen kart, değiştirme ----
let MDU=null;
const mdNew=()=>({v:0,t:'all',s:'all',z:null,sw:null,base:JSON.stringify(MDK)});
const MD_T=[['all','Hepsi'],['sword','Kılıç'],['shield','Kalkan'],['heal','Sağlık'],['hammer','Çekiç']];
const MD_S=[['all','Hepsi'],['none','Özelliksiz'],['fast','Hızlı'],['pierce','Kalkan delen'],['repeat','Tekrar'],['lethal','Ölümcül'],['plus','Birleşebilir'],['god','Tanrı kartı'],['mkt','Market kartı']];
const mdSp=e=>e[3]?(UNQ[e[3]].mk?'mkt':'god'):e[2]||'none';
const mdSpS=e=>isSpS([e[0],e[1],e[2],1,e[3]]);
// destedeki bölümler
const MD_G=[['ps','Özelliksiz kılıç',e=>e[0]==='sword'&&!mdSpS(e)],['ss','Özellikli kılıç',mdSpS],['sh','Kalkan',e=>e[0]==='shield'],['he','Sağlık',e=>e[0]==='heal'],['ha','Çekiç',e=>e[0]==='hammer']];
const mdReq=()=>Object.values(VREQ).reduce((a,b)=>a+b,0);
// bölümün hedefi: sınırlı türlerde en fazla, özelliksiz kılıçta en az
const mdGoal=k=>k==='ss'?TLIM.sp:k==='sh'?TLIM.shield:k==='he'?TLIM.heal:k==='ha'?TLIM.hammer:mdReq()-TLIM.sp-TLIM.shield-TLIM.heal-TLIM.hammer;
const mdCap=e=>capOf(e[0],e[1],e[2],e[3]);
// destenin hazır olmama nedenleri (boşsa deste geçerli)
function mdIssues(){const P=masterPool(MS.mdSide),out=[],tot=mdkTotal(),rq=mdReq(),t=deckTypes(mdkDeck());
 if(tot!==rq)out.push([Math.abs(tot-rq),tot<rq?`Destede ${tot} kart var; <b>${rq-tot} kart daha</b> eklemelisin.`:`Destede ${tot} kart var; <b>${tot-rq} kart</b> çıkarmalısın.`,null]);
 for(const v of [...new Set([...Object.keys(VREQ),...P.map(e=>e[1])].map(Number))].sort((a,b)=>a-b)){const n=mdkVal(v),q=VREQ[v]||0;
  if(n!==q)out.push([Math.abs(n-q),`<b>${v} değerindeki</b> kart ${n>q?'fazla':'eksik'}: ${n} var, ${q} olmalı.`,'v-'+v])}
 for(const [k,nm,ty] of [['shield','Kalkan','t-shield'],['heal','Sağlık kartı','t-heal'],['hammer','Çekiç','t-hammer'],['sp','Özellikli kılıç','t-sword']])if(t[k]>TLIM[k])out.push([t[k]-TLIM[k],`<b>${nm}</b> sayısı fazla: ${t[k]} var, en fazla ${TLIM[k]} olabilir.`,ty]);
 return out}
const mdBad=()=>mdIssues().reduce((a,i)=>a+i[0],0);
// out kartı yerine inn kartı konabilir mi? Kural: deste değişimden sonra öncekinden daha hatalı olmamalı
function mdSwapOk(out,inn){if(out===inn||!MDK[out])return false;const e=masterPool(MS.mdSide)[inn];if(!e||MDK[inn]>=mdCap(e))return false;
 const b=mdBad();MDK[out]--;MDK[inn]++;const ok=mdBad()<=b;MDK[out]++;MDK[inn]--;return ok}
const mdName=e=>e[3]?`${UNQ[e[3]].name} ${e[1]}`:`${TNAME[e[0]]} ${e[1]}${e[2]?` · ${e[2]==='plus'?'Birleşebilir':SPNAME[e[2]]}`:''}`;
const mdCard=(e,id)=>({id,side:MS.mdSide,type:e[0],v:e[1],sp:e[2]==='plus'?null:e[2],plus:e[2]==='plus',u:e[3]});
const mdkTotal=()=>MDK.reduce((a,b)=>a+b,0);
// Bilgisayarın efendi seçimleri: simülasyonla bulunmuş desteler ve yetenek çiftleri (zorluğa göre)
const MASTER_AI={"red":{"normal":[[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,null],["hammer",2,null,1,null],["sword",3,"repeat",2,null],["sword",3,null,1,"agir"],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,"fast",1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["shield",4,null,1,"demir"],["heal",4,null,1,null],["sword",5,"fast",1,null],["sword",5,null,2,null],["sword",5,null,1,"parca"],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,"pierce",1,null],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,null],["heal",8,null,1,null],["sword",9,"lethal",2,null],["shield",9,null,1,null],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]],[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,null],["hammer",2,null,1,null],["sword",3,"repeat",2,null],["sword",3,null,1,"agir"],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,"fast",1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["shield",4,null,1,"demir"],["heal",4,null,1,null],["sword",5,null,2,null],["sword",5,null,2,"parca"],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,"pierce",1,null],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,null],["heal",8,null,1,null],["sword",9,"lethal",2,null],["shield",9,null,1,null],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]]],"hard":[[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,null],["hammer",2,null,1,null],["sword",3,"repeat",1,null],["sword",3,null,2,"parca"],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["sword",4,"fast",1,"dis"],["shield",4,null,1,"demir"],["heal",4,null,1,null],["sword",5,null,2,null],["sword",5,null,1,"bakis"],["sword",5,null,1,"parca"],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,null,1,"asker"],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,null],["heal",8,null,1,null],["sword",9,"lethal",1,null],["sword",9,null,1,"kor"],["shield",9,null,1,null],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]],[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,null],["hammer",2,null,1,null],["sword",3,"repeat",1,null],["sword",3,null,2,"parca"],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["sword",4,"fast",1,"dis"],["shield",4,null,1,"demir"],["heal",4,null,1,null],["sword",5,null,2,null],["sword",5,null,2,"parca"],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,null,1,"asker"],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,null],["heal",8,null,1,null],["sword",9,"lethal",1,null],["sword",9,null,1,"kor"],["shield",9,null,1,null],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]]],"ab":["harvest+deri","harvest+kemik","harvest+ors","harvest+yarasa","harvest+harac","harvest+kul","harvest+pact","harvest+ugur","harvest+kanemme","harvest+kemgoz","harvest+kahir","harvest+kzirh","harvest+solen","harvest+doven","harvest+zehir","solen+harac","yarasa+kemik","deri+karaalev","ors+yarasa","doven+kemik","deri+kul","deri+kanemme","kemgoz+solen","deri+yarasa","deri+solen","harvest+karaalev","kemik+kahir","kemik+harac","ors+kemik","kemgoz+kemik","kanemme+kemik","ors+harac","ors+deri","deri+kemik","harvest+ordu","kemgoz+kul","kanemme+harac","karaalev+kemik","yarasa+solen","deri+kemgoz","deri+harac","deri+ordu","kul+kanemme","kul+yarasa","yarasa+harac","kemgoz+harac","kemik+solen","pact+kul","ugur+kemik","kul+kemik","ors+kanemme","kul+harac","doven+deri","deri+kahir","ors+solen","ugur+yarasa","doven+solen","karaalev+harac","pact+solen","zehir+deri","ugur+harac","kul+solen","ugur+kanemme","kahir+harac","pact+kemik","ugur+solen","ors+kul","ors+kemgoz","karaalev+yarasa","kanemme+solen","pact+harac","pact+doven","deri+kzirh","doven+kul","karaalev+solen","pact+deri","doven+ors","deri+ugur","kemgoz+yarasa","doven+harac","pact+ors","zehir+kemik","karaalev+kul","kanemme+yarasa","pact+kzirh","yarasa+kahir","kzirh+harac","yarasa+kzirh","kzirh+solen","pact+kanemme","pact+yarasa","doven+ugur","ors+zehir","kemgoz+kanemme","doven+yarasa","kemgoz+kzirh","kemgoz+ugur","ors+karaalev","karaalev+kanemme","ors+kzirh","ugur+kzirh","pact+karaalev","kul+kahir","zehir+harac","kemik+ordu","kahir+solen","solen+ordu","pact+ugur","pact+kahir","doven+kemgoz","kemgoz+karaalev","ugur+kul","karaalev+kzirh","kul+kzirh","doven+karaalev","pact+kemgoz","kanemme+kzirh","zehir+kanemme","ugur+karaalev","ordu+harac","kemik+kzirh","kahir+ordu","doven+zehir","zehir+yarasa","kemgoz+ordu","ugur+ordu","karaalev+ordu","ors+ordu","kzirh+ordu","doven+kahir","zehir+kemgoz","zehir+kul","pact+ordu","doven+kanemme","kanemme+kahir","yarasa+ordu","ors+kahir","ors+ugur","zehir+solen","kul+ordu","kemgoz+kahir","karaalev+kahir","zehir+ordu","kanemme+ordu","pact+zehir","doven+kzirh","zehir+ugur","zehir+karaalev","zehir+kahir","ugur+kahir","zehir+kzirh","kzirh+kahir","doven+ordu"]},"blue":{"normal":[[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,null],["hammer",2,null,1,null],["sword",3,"fast",1,null],["sword",3,"repeat",2,null],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,"fast",1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["shield",4,null,1,"kaya"],["heal",4,null,1,null],["sword",5,"fast",1,null],["sword",5,null,2,null],["sword",5,"pierce",1,null],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,"pierce",1,null],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,null],["heal",8,null,1,null],["sword",9,"lethal",2,null],["shield",9,null,1,"ruzgar"],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]],[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,"aysuyu"],["hammer",2,null,1,null],["sword",3,"fast",1,null],["sword",3,"repeat",2,null],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,"fast",1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["shield",4,null,1,"kaya"],["heal",4,null,1,null],["sword",5,"fast",1,null],["sword",5,null,2,null],["sword",5,"pierce",1,null],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,"pierce",1,null],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,null],["heal",8,null,1,null],["sword",9,"lethal",2,null],["shield",9,null,1,"ruzgar"],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]]],"hard":[[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,"aysuyu"],["hammer",2,null,1,null],["sword",3,"fast",1,null],["sword",3,"repeat",2,null],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,"fast",1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["shield",4,null,1,"kaya"],["heal",4,null,1,null],["sword",5,"fast",1,null],["sword",5,null,2,null],["sword",5,"pierce",1,null],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,"pierce",1,null],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,"kaya"],["heal",8,null,1,null],["sword",9,"lethal",2,null],["shield",9,null,1,"ruzgar"],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]],[["hammer",1,null,2,null],["sword",2,"fast",1,null],["sword",2,"repeat",2,null],["shield",2,"plus",1,null],["heal",2,null,1,"aysuyu"],["hammer",2,null,1,null],["sword",3,"fast",1,null],["sword",3,"repeat",2,null],["shield",3,"plus",1,null],["heal",3,null,1,null],["hammer",3,null,1,null],["sword",4,"fast",1,null],["sword",4,null,2,null],["sword",4,"pierce",1,null],["shield",4,null,1,"kaya"],["heal",4,null,1,null],["sword",5,"fast",1,null],["sword",5,null,2,null],["sword",5,"pierce",1,null],["shield",5,null,1,null],["heal",5,null,1,null],["sword",6,null,2,null],["sword",6,"pierce",1,null],["shield",6,null,1,null],["heal",6,null,1,null],["sword",7,null,2,null],["sword",7,"lethal",1,"balta"],["shield",7,null,1,null],["heal",7,null,1,null],["sword",8,null,2,null],["shield",8,null,1,"kaya"],["heal",8,null,1,null],["sword",9,"lethal",2,null],["shield",9,null,1,"ruzgar"],["heal",9,null,1,null],["sword",10,"lethal",2,null],["shield",10,null,1,null],["heal",10,null,1,null]]],"ab":["veil+dolunay","veil+safak","veil+kut","veil+moon","isik+dolunay","dolunay+safak","moon+safak","kut+dolunay","veil+isik","veil+kgoz","kut+gunisigi","dalis+safak","veil+gunisigi","tutulma+safak","moon+isik","isik+kut","dolunay+gunisigi","moon+kut","kgoz+kut","dolunay+tutulma","moon+kgoz","moon+dolunay","dag+safak","veil+sadak","veil+kusursuz","isik+gunisigi","kut+safak","gunisigi+nara","isik+kusursuz","veil+savur","kut+kusursuz","veil+tutulma","dag+kut","dolunay+nara","veil+nara","dalis+kut","moon+gunisigi","tutulma+gunisigi","safak+kusursuz","safak+nara","kgoz+safak","dag+dolunay","safak+duvar","moon+dalis","dalis+dolunay","moon+yolu","yolu+safak","isik+dag","moon+savur","isik+savur","isik+safak","isik+kgoz","kgoz+dolunay","kut+sadak","tutulma+kusursuz","moon+tutulma","gunisigi+safak","yolu+isik","safak+sadak","veil+dag","kut+tutulma","savur+dolunay","moon+kusursuz","moon+nara","isik+tutulma","veil+yolu","kgoz+gunisigi","savur+safak","veil+ters","veil+duvar","yolu+dolunay","isik+nara","veil+dalis","isik+sadak","savur+kut","dolunay+kusursuz","dolunay+sadak","dolunay+duvar","yolu+tutulma","moon+ters","yolu+kut","gunisigi+kusursuz","moon+sadak","isik+dalis","ters+safak","kut+nara","kgoz+sadak","kut+duvar","isik+duvar","dalis+tutulma","dag+gunisigi","tutulma+nara","yolu+kusursuz","moon+duvar","dag+kusursuz","moon+dag","ters+kut","savur+kusursuz","dag+tutulma","dag+nara","savur+nara","kusursuz+nara","kgoz+kusursuz","savur+kgoz","dag+duvar","yolu+nara","sadak+nara","kgoz+dag","yolu+kgoz","gunisigi+sadak","tutulma+sadak","kgoz+duvar","nara+duvar","yolu+gunisigi","savur+dalis","savur+gunisigi","savur+sadak","kgoz+dalis","dalis+gunisigi","ters+kusursuz","isik+ters","dag+sadak","kusursuz+duvar","dalis+nara","yolu+dalis","yolu+dag","yolu+duvar","kgoz+nara","ters+dolunay","savur+tutulma","dalis+kusursuz","dalis+duvar","sadak+duvar","yolu+savur","ters+gunisigi","savur+dag","dalis+dag","kgoz+tutulma","kusursuz+sadak","gunisigi+duvar","savur+duvar","ters+dalis","tutulma+duvar","dalis+sadak","ters+kgoz","yolu+ters","ters+savur","yolu+sadak","ters+sadak","ters+dag","ters+tutulma","ters+nara","ters+duvar"]}};
function aiMasterDeck(side,diff){if(diff==='legend'||diff==='myth')diff='hard';if(diff==='easy')diff='normal';
 if(diff==='normal'||diff==='hard'){const L=MASTER_AI[side][diff];return L[Math.random()*L.length|0].map(e=>[...e])}
 for(let k=0;k<60;k++){const d=aiRandomDeck(side);if(deckValid(d))return d}
 return DECK.map(e=>[...e]);
}
// ---- Çevrimiçi deste: oyuncu kendi tanrısının ve kurtardığı tanrıların kartlarını ekleyebilir ----
function onAllow(id){const sd=CHARS[id].side,path=sd==='red'?'sky':'under',S=new Set([id,...RESCUE[path].filter(g=>CHARS[g].side===sd&&godCardOwn(g))]);S.mc=true;return S}
function onDeck(id){const d=MS.odeck&&MS.odeck[id],A=onAllow(id),sd=CHARS[id].side;return d&&deckValidRef(d,godDeck(sd,id))&&d.every(e=>!e[4]||(UNQ[e[4]]&&(UNQ[e[4]].mk?mcOwn(e[4],e[1]):A.has(UNQ[e[4]].god)&&CHARS[UNQ[e[4]].god].side===sd)))?d:null}
// rakip: yalnızca kendisinin ve sıralamada (foeOrder) altındaki tanrıların kartları; her değerde 0–2 kart değiştirir
function aiOnlineDeck(side,id){const L=foeOrder(side),ix=L.indexOf(id);if(ix<0)return null;const A=new Set(L.slice(0,ix+1).filter(g=>!CHARS[g].master));const s0=REFD;setRef(godDeck(side,id));try{
 const P=masterPool(side,A),C=specToCounts(side,godDeck(side,id),A);
 for(const v of Object.keys(VREQ).map(Number)){const uq=P.map((e,i)=>i).filter(i=>P[i][1]===v&&P[i][3]);const nr=P.map((e,i)=>i).filter(i=>P[i][1]===v&&!P[i][3]);
  let k=Math.floor(Math.random()*3);while(k-->0&&uq.length){const j=uq[Math.random()*uq.length|0];if(C[j]>=MASTER_MAX)continue;const sj=isSpS([P[j][0],P[j][1],P[j][2],1,P[j][3]]);
   const out=nr.filter(i=>C[i]>0&&P[i][0]===P[j][0]&&isSpS([P[i][0],P[i][1],P[i][2],1,null])===sj);if(!out.length)continue;const i=out[Math.random()*out.length|0];C[i]--;C[j]++}}
 const d=P.map((e,i)=>[e[0],e[1],e[2],C[i],e[3]]).filter(e=>e[3]>0);return deckValid(d)?d:null}finally{setRef(s0)}}
function aiMasterAb(side,diff){if(diff==='legend'||diff==='myth')diff='hard';if(diff==='easy')diff='normal';const R=MASTER_AI[side].ab;
 const L=diff==='hard'?R.slice(0,3):diff==='normal'?R.slice(3,12):R.slice(Math.floor(R.length/2));
 return L[Math.random()*L.length|0].split('+')}
// kolay: standart desteden başlar, her değerde 0–2 kartı kendi tarafının tanrı kartlarıyla rastgele değiştirir
function aiRandomDeck(side){
 const P=masterPool(side),C=specToCounts(side,DECK);
 for(const v of Object.keys(VREQ).map(Number)){
  const uq=P.map((e,i)=>i).filter(i=>P[i][1]===v&&P[i][3]);const nr=P.map((e,i)=>i).filter(i=>P[i][1]===v&&!P[i][3]);
  let k=Math.floor(Math.random()*3);
  while(k-->0&&uq.length){const out=nr.filter(i=>C[i]>0);if(!out.length)break;const i=out[Math.random()*out.length|0],j=uq[Math.random()*uq.length|0];if(C[j]>=MASTER_MAX)continue;C[i]--;C[j]++}
 }
 return P.map((e,i)=>[e[0],e[1],e[2],C[i],e[3]]).filter(e=>e[3]>0);
}

function showDeck(side){
 const spec=CHARS[MS.chars[side]]&&CHARS[MS.chars[side]].master?masterDeck(side):MS.mode==='asym'?godDeck(side,MS.chars[side]):DECK;DKV={};let i=0;
 const groups=['sword','shield','heal','hammer'].map(t=>{const rows=spec.filter(e=>e[0]===t);const n=rows.reduce((a,e)=>a+e[3],0);
  return `<div><h3 style="margin:0 0 6px">${TNAME[t]} <span style="opacity:.7;font-size:15px">(${n} kart)</span></h3><div class="deckrow">${rows.map(([ty,v,sp,cnt,u])=>{const id='dk'+(i++);const c={id,side,type:ty,v,sp:sp==='plus'?null:sp,plus:sp==='plus',u:u||null};DKV[id]=c;
   return `<div class="dc">${cardHTML(c,{size:'small'})}${cnt>1?`<span class="cnt">×${cnt}</span>`:''}</div>`}).join('')}</div></div>`}).join('');
 const total=spec.reduce((a,e)=>a+e[3],0);
 rbody().innerHTML=`<h2 class="gold">${CHARS[MS.chars[side]].name} destesi</h2><div style="opacity:.8;margin-bottom:10px">${MS.mode==='asym'?'Asimetrik':'Standart'} mod · toplam ${total} kart · kartların üzerine gelince açıklaması görünür</div><div class="decklist">${groups}</div><div style="text-align:center;margin-top:16px"><button class="btn" data-act="close-rules">Kapat</button></div>`;
 $('#rules').classList.remove('hidden');
}
document.addEventListener('mouseover',e=>{
 const tl=e.target.closest&&e.target.closest('[data-taltip]');
 if(tl){const T=TALS[tl.dataset.taltip],t=$('#tip');t.innerHTML=`<div class="th">${talSvg(tl.dataset.taltip,26)}<span class="gold">${T.name}</span></div><div class="d">${T.desc}<br><i style="opacity:.75">${T.rare?'Nadir tılsım':'Tılsım'} · o kahramanın yolculuklarında etkili</i></div>`;
  const rr=rectOf(tl);let x=rr.x+rr.w+12;if(x+300>1590)x=rr.x-314;t.style.left=x+'px';t.style.top=Math.max(10,Math.min(rr.y,900-t.offsetHeight-10))+'px';t.classList.add('on');return}
 const em=e.target.closest&&e.target.closest('[data-evm]');
 if(em){const t=$('#tip');t.innerHTML=`<div class="th"><span class="gold">Yol olayı</span></div><div class="d">Bu noktada yolda rastgele bir olay seni bekler: bir armağan, bir seçim ya da bir pazarlık.</div>`;const rr=rectOf(em);t.style.left=(rr.x+rr.w+10)+'px';t.style.top=rr.y+'px';t.classList.add('on');return}
 const fl=e.target.closest&&e.target.closest('[data-fltip]');
 if(fl&&G&&G.cfg.scn){const {path,floor}=G.cfg.scn,F=FLOORS[path][floor],foe=PATHS[path].foes[floor],t=$('#tip');
  t.innerHTML=`<div class="th"><span class="ab" style="width:34px;height:34px;flex:none;border-radius:50%;background:url(&quot;${embPic(foe)}&quot;) center/cover"></span><span class="gold">${F.rule}</span></div><div class="d"><b>${PATHS[path].name} · ${KAT(path,floor)} kat · ${CHARS[foe].name}</b><br>${F.desc}${F.both?'<br><i>Bu kural iki tarafa da uygulanır.</i>':''}</div>`;
  const rr=rectOf(fl);let x=rr.x-314;if(x<10)x=rr.x+rr.w+12;t.style.left=x+'px';t.style.top=Math.max(10,Math.min(rr.y,900-t.offsetHeight-10))+'px';t.classList.add('on');return}
 const r=e.target.closest&&e.target.closest('[data-evtip]');if(!r)return;
 const ev=EVENTS.find(x=>x.key===r.dataset.evtip),t=$('#tip');
 t.innerHTML=`<div class="th"><span class="ab" style="width:34px;height:34px;flex:none;display:inline-flex;align-items:center;justify-content:center;background:${ev.col}">${evIc(ev)}</span><span class="gold">${ev.name}</span></div><div class="d">${EV_LD[ev.key]}</div>`;
 const rr=rectOf(r);let x=rr.x-314;if(x<10)x=rr.x+rr.w+12;t.style.left=x+'px';t.style.top=Math.max(10,Math.min(rr.y,900-t.offsetHeight-10))+'px';t.classList.add('on');
});
/* ================= SENARYO GİRİŞİ ================= */
async function floorIntro(cfg){
 const {path,floor}=cfg.scn,F=FLOORS[path][floor],foe=PATHS[path].foes[floor];
 $('#banner').innerHTML=`<div class="bx ${CHARS[foe].side}"><div class="pic" style="background-image:url(&quot;${charPic(foe)}&quot;)"></div><div><div style="font-size:14px;letter-spacing:2px;opacity:.85">${PATHS[path].name.toUpperCase()} · ${KAT(path,floor)} KAT</div><h2 class="gold">${CHARS[foe].name}</h2><p><b>${F.rule}:</b> ${F.desc}</p></div></div>`;
 sfx.reveal();
 const bx=$('#banner .bx');bx.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:450,easing:'ease-out'});
 const vd=FAST?0:await voicePlay(foe+'_kat',foe);
 await sleep(Math.max(2600,vd*1000+600));
 await bx.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished.catch(()=>{});
 $('#banner').innerHTML='';
}

/* ================= BAŞARIMLAR ================= */
const ACH_CAT0={hit10:'war',turn15:'war',break1:'war',break3:'war',wall:'war',nobreak:'war',clutch:'war',flawless:'war',fast6:'war',long20:'war',heal20:'war',hammer3:'war',lethalko:'war',fastko:'war',
 allab:'ab',harvest10:'ab',veil8:'ab',sky1:'scn',under1:'scn',sky5:'scn',under5:'scn',skyall:'scn',underall:'scn',unlock1:'god',pantheon:'god',newchar:'god'};
const ACH=[
 ['first_win','İlk Kan','İlk galibiyetini al.','sword'],
 ['first_win_t2','Yüz Zafer','100 oyun kazan.','swords'],
 ['first_win_t3','Zaferlerin Hanı','250 oyun kazan.','crown'],
 ['tut','Çırak','Öğreticiyi tamamla.','tut'],
 ['erlik1','Karanlığın Hizmetkârı','Yeraltı tarafıyla bir oyun kazan.','flame'],
 ['ulgen1','Işığın Elçisi','Gök tarafıyla bir oyun kazan.','sun'],
 ['erlik10','Yeraltı Hükümdarı','Yeraltı tarafıyla 10 oyun kazan.','crown'],
 ['erlik50','Erlik\'in Sağ Eli','Yeraltı tarafıyla 50 oyun kazan.','horns'],
 ['ulgen10','Göğün Bekçisi','Gök tarafıyla 10 oyun kazan.','star'],
 ['ulgen50','Ülgen\'in Kılıcı','Gök tarafıyla 50 oyun kazan.','wings'],
 ['hard1','Usta Savaşçı','Zor seviyede bir oyun kazan.','hard'],
 ['hard5','Yenilmez','Zor seviyede 5 oyun kazan.','swords'],
 ['hard25','Bozkır Efsanesi','Zor seviyede 25 oyun kazan.','crown'],
 ['streak3','Zafer Serisi','Üst üste 3 oyun kazan.','fast'],
 ['streak7','Efsanevi Seri','Üst üste 7 oyun kazan.','bow'],
 ['streak12','Durdurulamaz','Üst üste 12 oyun kazan.','lethal'],
 ['hit10','Tek Vuruş','Tek kılıçla 10 veya daha fazla hasar ver.','lethal'],
 ['hit10_t2','Ağır El','10 ayrı maçta tek kılıçla 10 veya daha fazla hasar ver.','axe'],
 ['hit10_t3','Dev Kılıcı','25 ayrı maçta tek kılıçla 10 veya daha fazla hasar ver.','claw'],
 ['turn15','Yıkım','Bir günde 15 veya daha fazla hasar ver.','axe'],
 ['turn20','Kasırga','Bir günde 20 veya daha fazla hasar ver.','wind'],
 ['turn25','Kıyamet','Bir günde 25 veya daha fazla hasar ver.','claw'],
 ['break1','Kalkan Kırıcı','Rakibin kalkanını kır.','pierce'],
 ['break3','Demir Yumruk','Bir oyunda rakibin kalkanını 3 kez kır.','hammer'],
 ['break5','Kale Yıkan','Bir oyunda rakibin kalkanını 5 kez kır.','axe'],
 ['wall','Demir Duvar','Bir oyunda 5 kılıcı kalkanınla 0 hasarla karşıla.','shield'],
 ['wall8','Tunç Kale','Bir oyunda 8 kılıcı kalkanınla 0 hasarla karşıla.','veil'],
 ['wall12','Yıkılmaz Sur','Bir oyunda 12 kılıcı kalkanınla 0 hasarla karşıla.','mountain'],
 ['nobreak','Sarsılmaz','Kalkanın hiç kırılmadan bir oyun kazan.','shield'],
 ['nobreak_t2','Kaya Gibi','Kalkanın hiç kırılmadan 10 oyun kazan.','mountain'],
 ['nobreak_t3','Dağ Yürekli','Kalkanın hiç kırılmadan 25 oyun kazan.','crown'],
 ['clutch','Kıl Payı','3 veya daha az sağlıkla kazan.','heal'],
 ['clutch_t2','Son Damla','3 veya daha az sağlıkla 5 oyun kazan.','moon'],
 ['clutch_t3','Ölümle Dans','3 veya daha az sağlıkla 15 oyun kazan.','bat'],
 ['flawless','Dokunulmaz','30 veya daha fazla sağlıkla kazan.','veil'],
 ['flawless_t2','Tunç Beden','30 veya daha fazla sağlıkla 10 oyun kazan.','star'],
 ['flawless_t3','Ölümsüz Savaşçı','30 veya daha fazla sağlıkla 25 oyun kazan.','sun'],
 ['fast6','Yıldırım Zaferi','6 gün veya daha kısa sürede kazan.','fast'],
 ['fast6_t2','Bozkır Rüzgârı','6 gün veya daha kısa sürede 10 oyun kazan.','wind'],
 ['fast6_t3','Şimşek Kağan','6 gün veya daha kısa sürede 25 oyun kazan.','crown'],
 ['long20','Uzun Savaş','20 gün veya daha uzun süren bir oyunu kazan.','mountain'],
 ['long20_t2','Yorulmaz','20 gün veya daha uzun süren 5 oyun kazan.','mountain'],
 ['long20_t3','Sonsuz Sabır','20 gün veya daha uzun süren 15 oyun kazan.','moon'],
 ['heal20','Şifacı','Bir oyunda toplam 20 veya daha fazla sağlık kazan.','heal'],
 ['heal35','Can Pınarı','Bir oyunda toplam 35 veya daha fazla sağlık kazan.','harvest'],
 ['heal50','Umay\'ın Kutu','Bir oyunda toplam 50 veya daha fazla sağlık kazan.','sun'],
 ['hammer3','Çekiç Ustası','Tek çekiçle 3 kılıç sök.','anvil'],
 ['hammer3_t2','Demirci Kolu','Tek çekiçle 3 kılıç sökmeyi 5 kez başar.','anvil'],
 ['hammer3_t3','Örsün Efendisi','Tek çekiçle 3 kılıç sökmeyi 15 kez başar.','crown'],
 ['lethalko','Ölüm Fermanı','Son vuruşu Ölümcül darbe kılıcıyla yap.','lethal'],
 ['lethalko_t2','Kara Hüküm','Son vuruşu Ölümcül darbe kılıcıyla 10 kez yap.','claw'],
 ['lethalko_t3','Son Söz','Son vuruşu Ölümcül darbe kılıcıyla 25 kez yap.','horns'],
 ['fastko','Şimşek Darbesi','Son vuruşu Hızlı saldırı kılıcıyla yap.','fast'],
 ['fastko_t2','Yıldırım Pençesi','Son vuruşu Hızlı saldırı kılıcıyla 10 kez yap.','claw'],
 ['fastko_t3','Gök Gürültüsü','Son vuruşu Hızlı saldırı kılıcıyla 25 kez yap.','sun'],
 ['allab','Yetenekli','Bir oyunda karakterinin iki yeteneğini de kullan.','pact'],
 ['allab_t2','Usta Eller','İki yeteneğini de kullandığın 10 maç oyna.','star'],
 ['allab_t3','Kam\'ın Bilgisi','İki yeteneğini de kullandığın 50 maç oyna.','eye'],
 ['harvest10','Ruh Hasatçısı','Ruh Hasadı ile tek seferde 10 veya daha fazla sağlık kazan.','harvest'],
 ['harvest10_t2','Ruh Toplayıcı','Ruh Hasadı ile tek seferde 10+ sağlık kazanmayı 5 kez başar.','flame'],
 ['harvest10_t3','Ruhların Efendisi','Ruh Hasadı ile tek seferde 10+ sağlık kazanmayı 15 kez başar.','horns'],
 ['veil8','Göğün Perdesi','Gök Perdesi ile 8 veya daha büyük bir kılıcı etkisiz kıl.','veil'],
 ['veil8_t2','Perde Ustası','Gök Perdesi ile 8+ kılıcı 5 kez etkisiz kıl.','moon'],
 ['veil8_t3','Göğün Kalkanı','Gök Perdesi ile 8+ kılıcı 15 kez etkisiz kıl.','wings'],
 ['draw','Denge','1 beraberlik puanı topla (gerçek beraberlik 1, can farkıyla biten maç ½ puan).','std'],
 ['draw_t2','Kefeler Eşit','10 beraberlik puanı topla.','std'],
 ['draw_t3','Terazinin Ustası','25 beraberlik puanı topla.','crown'],
 ['asymboth','İki Yüzlü','Asimetrik modda iki tarafla da kazan.','asym'],
 ['asymboth_t2','İki Dünyanın Savaşçısı','Asimetrik modda iki tarafla da 10\'ar oyun kazan.','swords'],
 ['asymboth_t3','Dengenin Bekçisi','Asimetrik modda iki tarafla da 25\'er oyun kazan.','crown'],
 ['events5','Kaos Ustası','Gün olayları açıkken 5 oyun kazan.','events'],
 ['events25','Olayların Efendisi','Gün olayları açıkken 25 oyun kazan.','moon'],
 ['events100','Kaderin Dokumacısı','Gün olayları açıkken 100 oyun kazan.','eye'],
 ['twop','Dost Düellosu','2 oyunculu bir oyunu bitir.','two'],
 ['twop10','Meydan Arkadaşı','2 oyunculu 10 oyun bitir.','swords'],
 ['twop50','Ezeli Rakipler','2 oyunculu 50 oyun bitir.','snake'],
 ['games25','Sadık Savaşçı','25 oyun oyna.','stat'],
 ['games100','Kadim Savaşçı','100 oyun oyna.','crown'],
 ['games500','Savaş Makinesi','500 oyun oyna.','swords'],
 ['dealt500','Kan Dökücü','Toplamda 500 hasar ver.','claw'],
 ['dealt2500','Kılıç Fırtınası','Toplamda 2500 hasar ver.','swords'],
 ['dealt10000','Kıyamet Getiren','Toplamda 10000 hasar ver.','flame'],
 ['sky1','Göğe İlk Adım','Göğün 1. katını geç.','bird'],
 ['under1','Derinlere İlk Adım','Yeraltının -1. katını geç.','bat'],
 ['sky5','Bulutların Üstünde','Göğün 5. katını geç.','moon'],
 ['under5','Karanlığın Kalbi','Yeraltının -5. katını geç.','eye'],
 ['skyall','Göğün Fatihi','Göğün 9 katını bitir.','sun'],
 ['underall','Yeraltının Fatihi','Yeraltının 9 katını bitir.','flame'],
 ['unlock1','Yeni Yüz','Bir karakterin kilidini aç.','star'],
 ['unlock8','Tanrılar Meclisi','Sekiz karakterin kilidini aç.','eye'],
 ['pantheon','Panteon','Kilitli 16 karakterin hepsini aç; 18 karakterin tamamı seninle.','crown'],
 ['newchar','Yabancı Tanrı','Kilidini açtığın bir karakterle oyun kazan.','wind'],
 // senaryo ve yolculuk
 ['onebreath','Tek Nefeste','Bir yolculuğu hiç ölmeden, ilk denemede bitir.','fast','scn'],
 ['rise10','Yine Ayağa Kalk','10 kez ölüp yolculuğa baştan başla.','heal','scn'],
 ['rise25','Ölümü Yenen','25 kez ölüp yolculuğa baştan başla.','snake','scn'],
 ['rise50','Ebedi Dönüş','50 kez ölüp yolculuğa baştan başla.','wind','scn'],
 ['miser','Cimri Kağan','Satıg\'dan hiçbir şey almadan bir yolculuğu bitir.','crown','scn'],
 ['treasure','Hazine Avcısı','Tek bir yolculukta 500 Yarmak kazan.','sun','scn'],
 ['poor','Yoksul Savaşçı','Kesende 0 Yarmak varken Efendi\'yi yen.','swords','scn'],
 ['allev','Yol Bilgesi','Tüm yol olaylarıyla en az bir kez karşılaş.','mountain','scn'],
 ['noalbasti','Albastı\'ya Kanma','Albastı\'nın pazarlığını reddet.','eye','scn'],
 ['blessed','Kutsanmış Kılıç','Bir kartın değerini güçlendirmeyle 10\'a çıkar.','lethal','scn'],
 ['blessed_t2','Kutsal Silahhane','5 kartın değerini güçlendirmeyle 10\'a çıkar.','anvil','scn'],
 ['blessed_t3','Tanrıların Demircisi','15 kartın değerini güçlendirmeyle 10\'a çıkar.','sun','scn'],
 ['thin','İnce Deste','Desteni 36 karta indir ve bir kat geç.','claw','scn'],
 ['talall','Tılsım Koleksiyoncusu','Tüm tılsımları en az bir kez taşı.','star','scn'],
 // tanrılar ve Kut Bitig
 ['rescue1','Kurtarıcı','Esir bir tanrıyı ilk kez kurtar.','wings','god'],
 ['rescue1_t2','Zincir Kıran','5 esir tanrıyı kurtar.','anvil','god'],
 ['rescue1_t3','Özgürlüğün Sesi','12 esir tanrıyı kurtar.','wings','god'],
 ['skyfree','Göğün Umudu','Sekiz gök tanrısının hepsini kurtar.','sun','god'],
 ['underfree','Karanlığın Özgürlüğü','Sekiz yeraltı tanrısının hepsini kurtar.','flame','god'],
 ['bitig5','İlk Satır','Kut Bitig\'de 5 sayfa aç.','star','god'],
 ['bitig10','Bitig Okuru','Kut Bitig\'de 10 sayfa aç.','eye','god'],
 ['bookworm','Kitap Kurdu','Kut Bitig\'de 20 sayfanın hepsini aç.','moon','god'],
 ['kinrun','Kardeş Kanı','Kurtardığın bir tanrıyla senaryo yolculuğunu bitir.','bird','god'],
 ['master1','Efendinin Gölgesi','Efendi Erlik ya da Efendi Ülgen ile bir maç kazan.','crown','god'],
 ['mastervs','Çifte Efendi','Efendi Erlik\'i Efendi Ülgen\'le yen, ya da tersi.','horns','god'],
 // savaş ustalığı
 ['nodmg','Kusursuz Savunma','Bir maçta hiç hasar almadan kazan.','shield','war'],
 ['nodmg_t2','Çelik Duvar','Hiç hasar almadan 5 maç kazan.','mountain','war'],
 ['nodmg_t3','Dokunulmaz Kağan','Hiç hasar almadan 15 maç kazan.','crown','war'],
 ['comeback','Tersine Dönüş','Sağlığın 10\'un altındayken rakip 25\'in üstündeyse, maçı yine de kazan.','heal','war'],
 ['comeback_t2','Küllerinden Doğan','Tersine Dönüş\'ü 5 kez başar.','flame','war'],
 ['comeback_t3','Kaderi Yenen','Tersine Dönüş\'ü 15 kez başar.','sun','war'],
 ['lastbreath','Son Nefes','İki taraf aynı günde düştüğünde daha az eksiye inerek kazan.','lethal','war'],
 ['shield10','Kalkan Ustası','Birleşebilir kalkanlarla 10 değerinde bir kalkan kur.','shield','war'],
 ['shield10_t2','Tunç Kalkan','10 değerinde birleşik kalkanı 10 kez kur.','mountain','war'],
 ['shield10_t3','Altın Kalkan','10 değerinde birleşik kalkanı 25 kez kur.','sun','war'],
 ['stack4','Sıralı Savunma','Tek kalkana sırası bozulmadan 4 kılıç diz.','mountain','war'],
 ['stack4_t2','Düzenli Saf','Tek kalkana sırası bozulmadan 4 kılıç dizmeyi 10 kez başar.','swords','war'],
 ['stack4_t3','Kusursuz Sıra','Tek kalkana sırası bozulmadan 4 kılıç dizmeyi 25 kez başar.','crown','war'],
 ['dhammer','Çifte Çekiç','Bir günde iki çekiçle toplam 4 kılıç sök.','anvil','war'],
 ['dhammer_t2','Çekiç Fırtınası','Çifte Çekiç\'i 5 kez başar.','anvil','war'],
 ['dhammer_t3','Yer Sarsan','Çifte Çekiç\'i 15 kez başar.','mountain','war'],
 ['repeat15','Tekrarın Gücü','Tek bir maçta Tekrar saldırı kılıçlarıyla 15 hasar ver.','repeat','war'],
 ['repeat15_t2','Yankılanan Kılıç','Tekrarın Gücü\'nü 5 maçta başar.','wind','war'],
 ['repeat15_t3','Sonsuz Yankı','Tekrarın Gücü\'nü 15 maçta başar.','star','war'],
 ['res3','Rezerv Stratejisti','Rezervden aldığın üç kartı aynı günde oyna.','pact','war'],
 ['res3_t2','Sabırlı Komutan','Rezervden aldığın üç kartı aynı günde oynamayı 10 kez başar.','eye','war'],
 ['res3_t3','Bilge Hakan','Rezervden aldığın üç kartı aynı günde oynamayı 25 kez başar.','crown','war'],
 // yetenekler ve tanrı kartları
 ['abstorm','Yetenek Fırtınası','Tek bir günde üç farklı yetenek kullan.','harvest','ab'],
 ['allunq','Hepsini Dene','Her tanrının özel kartını en az bir kez oyna.','asym','ab'],
 ['godko','Tanrısal Darbe','Son vuruşu bir tanrı kartıyla yap.','swords','ab'],
 ['godko_t2','Tanrıların Gazabı','Son vuruşu tanrı kartıyla 10 kez yap.','flame','ab'],
 ['godko_t3','Göklerin Hükmü','Son vuruşu tanrı kartıyla 25 kez yap.','sun','ab'],
 ['harac7','Haraç Kesen','Haraç ya da Işık Perdesi ile rakibin 7 veya üzeri kartını etkisiz kıl.','veil','ab'],
 ['harac7_t2','Tahsildar','7+ kartı etkisiz kılmayı 5 kez başar.','eye','ab'],
 ['harac7_t3','Kağanın Hazinesi','7+ kartı etkisiz kılmayı 15 kez başar.','crown','ab'],
 // çağlar
 ['age_kara','Gölgeyi Yaran','Kara Çağ\'da Erlik tarafını yen.','moon','age'],
 ['age_ak','Işığı Söndüren','Ak Çağ\'da Ülgen tarafını yen.','sun','age'],
 ['age_demir','Demirin Hızı','Demir Çağı\'nda bir maçı 8 gün ya da daha kısa sürede kazan.','axe','age'],
 ['age_goc','Bozkırın Yolcusu','Göç Çağı\'nda, Boran\'ın estiği günde son vuruşu yaparak kazan.','bow','age'],
 ['age_all','Çağ Gezgini','Dört çağın her birinde en az bir maç kazan.','star','age'],
 ['age_hard','Çağları Aşan','Dört çağın her birinde zor seviyede bir maç kazan.','crown','age'],
 // özel modlar
 ['daily1','Günün Savaşçısı','Tengri\'nin Günü\'nü 1 kez kazan.','sun','modes'],
 ['daily7','Haftanın Yiğidi','Tengri\'nin Günü\'nü 7 kez kazan.','star','modes'],
 ['daily30','Ayın Kahramanı','Tengri\'nin Günü\'nü 30 kez kazan.','crown','modes'],
 ['duel_win','Kılıç Çeken','Yalın Kılıç\'ta bir maç kazan.','swords','modes'],
 ['duel_win_t2','Hızlı El','Yalın Kılıç\'ta 10 maç kazan.','fast','modes'],
 ['duel_win_t3','Zamanın Kılıcı','Yalın Kılıç\'ta 25 maç kazan.','crown','modes'],
 ['duel_clutch','Son Saniye','Yalın Kılıç\'ı saatinde 10 saniyeden az kalmışken kazan.','fast','modes'],
 ['duel_clutch_t2','Son Nefeste','Son Saniye\'yi 3 kez başar.','moon','modes'],
 ['duel_clutch_t3','Saniyelerin Efendisi','Son Saniye\'yi 10 kez başar.','sun','modes'],
 ['duel_flag','Zamanın Efendisi','Yalın Kılıç\'ı rakibinin süresi dolarak kazan.','moon','modes'],
 ['duel_flag_t2','Kum Saati','Rakibin süresi dolarak 5 maç kazan.','moon','modes'],
 ['duel_flag_t3','Zamanın Hükümdarı','Rakibin süresi dolarak 15 maç kazan.','crown','modes'],
 ['kur1','Kurultay Üyesi','Kurultay\'da 1 maç kazan.','eye','modes'],
 ['kur10','Kurultay Beyi','Kurultay\'da 10 maç kazan.','anvil','modes'],
 ['kur25','Kurultay Kağanı','Kurultay\'da 25 maç kazan.','crown','modes'],
 ['tow5','Kayının Dalı','Ak Kayın\'da 5. dala ulaş.','bird','modes'],
 ['tow15','Kayının Gövdesi','Ak Kayın\'da 15. dala ulaş.','mountain','modes'],
 ['tow30','Kayının Tepesi','Ak Kayın\'da 30. dala ulaş.','sun','modes'],
 ['tow_boss','Bekçiyi Deviren','Ak Kayın\'da bir efendi dalını geç.','horns','modes'],
 ['tow_boss_t2','Bekçi Avcısı','Ak Kayın\'da 3 efendi dalı geç.','horns','modes'],
 ['tow_boss_t3','Kayının Fatihi','Ak Kayın\'da 5 efendi dalı geç.','crown','modes'],
 ['cup_win','Boy Beyi','Boy Savaşı\'nda kupayı kaldır.','crown','modes'],
 ['cup_win_t2','Boylar Hanı','Boy Savaşı\'nda 5 kupa kaldır.','sun','modes'],
 ['cup_win_t3','Bozkırın Kağanı','Boy Savaşı\'nda 15 kupa kaldır.','horns','modes'],
 ['cup_friends','Ezeli Dostlar','2 oyunculu Boy Savaşı\'nda iki oyuncu finalde karşılaşsın.','two','modes'],
 ['cup_friends_t2','Kan Kardeşleri','2 oyunculu Boy Savaşı finalinde 3 kez karşılaşın.','swords','modes'],
 ['cup_friends_t3','Destanlık Dostluk','2 oyunculu Boy Savaşı finalinde 10 kez karşılaşın.','crown','modes'],
 ['camp_kara','Kara Çağ\'ı Aşan','Çağlar Seferi\'nde Kara Çağ\'ın üç sınavını geç.','moon','modes'],
 ['camp_demir','Demir Çağı\'nı Aşan','Çağlar Seferi\'nde Demir Çağı\'nın üç sınavını geç.','axe','modes'],
 ['camp_ak','Ak Çağ\'ı Aşan','Çağlar Seferi\'nde Ak Çağ\'ın üç sınavını geç.','sun','modes'],
 ['camp_goc','Göç Çağı\'nı Aşan','Çağlar Seferi\'nde Göç Çağı\'nın üç sınavını geç.','wind','modes'],
 ['camp_all','Çağların Sahibi','Dört çağın hepsini aş.','crown','modes'],
 // çevrimiçi
 ['on_first','Bozkıra Açılan Kapı','Çevrimiçi bir maç kazan.','net','online'],
 ['on_w25','Uzak Obaların Korkusu','Çevrimiçi 25 maç kazan.','bow','online'],
 ['on_w100','Dört Yönün Hanı','Çevrimiçi 100 maç kazan.','crown','online'],
 ['rk_gold','Altın Yiğit','Dereceli\'de Altın derecesine ulaş.','sun','online'],
 ['rk_dia','Elmas Yürek','Dereceli\'de Elmas derecesine ulaş.','star','online'],
 ['rk_champ','Efsanevi Batur','Dereceli\'de en yüksek derece olan Efsanevi\'ye ulaş.','crown','online'],
 ['rk_plat','Platin Pençe','Dereceli\'de Platin derecesine ulaş.','star','online'],
 ['on_str5','Durdurulamaz','Dereceli\'de 5 maçlık galibiyet serisi yap.','wind','online'],
 ['on_str10','Yenilmez Batur','Dereceli\'de 10 maçlık galibiyet serisi yap.','flame','online'],
 ['on_giant','Dev Deviren','Senden en az 200 ELO yüksek bir rakibi dereceli maçta yen.','mountain','online'],
 ['on_revenge','Öç Alan','Kaybettiğin bir maçın rövanşını kazan.','swords','online'],
 ['on_10gods','Çok Yüzlü','10 farklı tanrıyla çevrimiçi maç kazan.','eye','online'],
 ['on_mast3','Tanrıların Ustası','3 tanrıda ustalık kazan (her biriyle 100 dereceli galibiyet).','crown','online'],
 ['q_d30','Buyruk Tutan','Günlük görevlerin hepsini 30 kez tamamla.','sun','online'],
 ['q_w10','Sadık Alp','Haftalık görevlerin hepsini 10 kez tamamla.','moon','online'],
 ['se_6','Sezonların Tanığı','6 farklı sezonda dereceli maç oyna.','wings','online'],
 ['se_top50','Tepedeki Yüzler','Bir sezonu ilk 50\'de bitir.','bird','online'],
 ['se_first','Bozkırın Tek Kağanı','Bir sezonu Efsanevi #1 olarak bitir.','crown','online'],
 // gizli
 ['impatient','Sabırsız','Bir günü hiç kart oynamadan geç ve yine de o maçı kazan.','fast','hid'],
 ['fate10','Kader Zarı','Toplam on maçı tam olarak 1 sağlıkla bitir.','std','hid'],
 ['cycle','Kadim Döngü','Yeraltı ve gök taraflarıyla eşit sayıda oyun kazan (en az 10\'ar).','asym','hid'],
 ['night','Gece Kuşu','Gece yarısından sonra bir maç kazan.','moon','hid'],
].map(([id,name,desc,ic,cat])=>({id,name,desc,ic,cat:cat||ACH_CAT0[id]||'gen'}));
// seviyeli başarımlar: aynı türün 3 seviyesi tek kutuda
const sideWinsOf=side=>Object.entries(STATS.byChar).filter(([id])=>CHARS[id]&&CHARS[id].side===side).reduce((a,[,v])=>a+v.w,0);
const TIERS=[
 {ids:['games25','games100','games500'],t:[25,100,500],p:()=>STATS.games},
 {ids:['dealt500','dealt2500','dealt10000'],t:[500,2500,10000],p:()=>STATS.dealt},
 {ids:['erlik1','erlik10','erlik50'],t:[1,10,50],p:()=>sideWinsOf('red')},
 {ids:['ulgen1','ulgen10','ulgen50'],t:[1,10,50],p:()=>sideWinsOf('blue')},
 {ids:['hard1','hard5','hard25'],t:[1,5,25],p:()=>STATS.hardWins},
 {ids:['streak3','streak7','streak12'],t:[3,7,12],p:()=>STATS.bestStreak},
 {one:1,ids:['turn15','turn20','turn25'],t:[15,20,25],p:()=>STATS.maxTurn},
 {one:1,ids:['break1','break3','break5'],t:[1,3,5],p:()=>STATS.bestBroke||0},
 {one:1,ids:['wall','wall8','wall12'],t:[5,8,12],p:()=>STATS.bestWall||0},
 {one:1,ids:['heal20','heal35','heal50'],t:[20,35,50],p:()=>STATS.bestHeal||0},
 {ids:['events5','events25','events100'],t:[5,25,100],p:()=>STATS.evWins},
 {ids:['twop','twop10','twop50'],t:[1,10,50],p:()=>STATS.twoP},
 {ids:['sky1','sky5','skyall'],t:[1,5,9],p:()=>PROG.sky.done?9:STATS.scnBest.sky},
 {ids:['under1','under5','underall'],t:[1,5,9],p:()=>PROG.under.done?9:STATS.scnBest.under},
 {ids:['rise10','rise25','rise50'],t:[10,25,50],p:()=>STATS.scnDeaths||0},
 {ids:['unlock1','unlock8','pantheon'],t:[1,8,16],p:()=>rescuedChars().length-2},
 {ids:['bitig5','bitig10','bookworm'],t:[5,10,20],p:()=>STATS.bitigSeen.length},
  {ids:['first_win','first_win_t2','first_win_t3'],t:[1, 100, 250],p:()=>STATS.wins},
 {ids:['draw','draw_t2','draw_t3'],t:[1,10,25],p:()=>STATS.drawPts!=null?STATS.drawPts:STATS.draws},
 {ids:['hit10','hit10_t2','hit10_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['hit10'])||0},
 {ids:['nobreak','nobreak_t2','nobreak_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['nobreak'])||0},
 {ids:['clutch','clutch_t2','clutch_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['clutch'])||0},
 {ids:['flawless','flawless_t2','flawless_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['flawless'])||0},
 {ids:['fast6','fast6_t2','fast6_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['fast6'])||0},
 {ids:['long20','long20_t2','long20_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['long20'])||0},
 {ids:['hammer3','hammer3_t2','hammer3_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['hammer3'])||0},
 {ids:['lethalko','lethalko_t2','lethalko_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['lethalko'])||0},
 {ids:['fastko','fastko_t2','fastko_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['fastko'])||0},
 {ids:['allab','allab_t2','allab_t3'],t:[1, 10, 50],p:()=>(STATS.cnt&&STATS.cnt['allab'])||0},
 {ids:['harvest10','harvest10_t2','harvest10_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['harvest10'])||0},
 {ids:['veil8','veil8_t2','veil8_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['veil8'])||0},
 {ids:['asymboth','asymboth_t2','asymboth_t3'],t:[1, 10, 25],p:()=>Math.min(STATS.asymWin.red||0,STATS.asymWin.blue||0)},
 {ids:['nodmg','nodmg_t2','nodmg_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['nodmg'])||0},
 {ids:['comeback','comeback_t2','comeback_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['comeback'])||0},
 {ids:['shield10','shield10_t2','shield10_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['shield10'])||0},
 {ids:['stack4','stack4_t2','stack4_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['stack4'])||0},
 {ids:['dhammer','dhammer_t2','dhammer_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['dhammer'])||0},
 {ids:['repeat15','repeat15_t2','repeat15_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['repeat15'])||0},
 {ids:['res3','res3_t2','res3_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['res3'])||0},
 {ids:['godko','godko_t2','godko_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['godko'])||0},
 {ids:['harac7','harac7_t2','harac7_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['harac7'])||0},
 {ids:['blessed','blessed_t2','blessed_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['blessed'])||0},
 {ids:['rescue1','rescue1_t2','rescue1_t3'],t:[1, 5, 12],p:()=>Math.min(8,PROG.sky.done)+Math.min(8,PROG.under.done)},
 {ids:['duel_win','duel_win_t2','duel_win_t3'],t:[1, 10, 25],p:()=>(STATS.cnt&&STATS.cnt['duel_win'])||0},
 {ids:['duel_clutch','duel_clutch_t2','duel_clutch_t3'],t:[1, 3, 10],p:()=>(STATS.cnt&&STATS.cnt['duel_clutch'])||0},
 {ids:['duel_flag','duel_flag_t2','duel_flag_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['duel_flag'])||0},
 {ids:['tow_boss','tow_boss_t2','tow_boss_t3'],t:[1, 3, 5],p:()=>(STATS.cnt&&STATS.cnt['tow_boss'])||0},
 {ids:['cup_win','cup_win_t2','cup_win_t3'],t:[1, 5, 15],p:()=>(STATS.cnt&&STATS.cnt['cup_win'])||0},
 {ids:['cup_friends','cup_friends_t2','cup_friends_t3'],t:[1, 3, 10],p:()=>(STATS.cnt&&STATS.cnt['cup_friends'])||0},
 {ids:['daily1','daily7','daily30'],t:[1,7,30],p:()=>STATS.dailyWins||0},
 {ids:['kur1','kur10','kur25'],t:[1,10,25],p:()=>STATS.kurWins||0},
 {ids:['tow5','tow15','tow30'],t:[5,15,30],p:()=>STATS.towerBest||0},
 {ids:['on_first','on_w25','on_w100'],t:[1,25,100],p:()=>STATS.onWins||0},
 {ids:['rk_gold','rk_dia','rk_champ'],t:[6,12,15],p:()=>STATS.rankPeak||0,lab:d=>divName(d)}];
const TIER_OF={};TIERS.forEach(g=>g.ids.forEach((id,i)=>{TIER_OF[id]={g,i}}));
TIERS.forEach(g=>{const c=ACH.find(a=>a.id===g.ids[g.ids.length-1]&&a.cat!=='gen')||ACH.find(a=>a.id===g.ids[0]);g.ids.forEach(id=>{const a=ACH.find(x=>x.id===id);if(a&&c)a.cat=c.cat})});
function tierCheck(silent){if(FAST)return;for(const g of TIERS){let v=0;try{v=g.p()}catch(e){continue}g.ids.forEach((id,i)=>{if(v>=g.t[i]&&!ACHS[id]){if(silent)ACHS[id]=Date.now();else grant(id)}})}}
setTimeout(()=>{try{STATS.cnt=STATS.cnt||{};REP_IDS.forEach(id=>{if(ACHS[id]&&!(STATS.cnt[id]>0))STATS.cnt[id]=1});tierCheck(true);saveAll()}catch(e){}},0);
// toplama başarımları: ilerleme çubuğu
const ACH_PROG={allev:()=>[STATS.evSeen.length,Object.keys(REV).length],talall:()=>[STATS.talSeen.length,Object.keys(TALS).length],allunq:()=>[STATS.unqPlayed.length,Object.keys(UNQ).length],
 age_all:()=>[['kara','demir','ak','goc'].filter(k=>(STATS.ageW||{})[k]).length,4],age_hard:()=>[['kara','demir','ak','goc'].filter(k=>(STATS.ageH||{})[k]).length,4],
 on_10gods:()=>[rkGet().ogods.length,10],on_mast3:()=>[Object.values(rkGet().gw).filter(v=>v>=MAST_N).length,3],q_d30:()=>[questData().nd,30],q_w10:()=>[questData().nw,10],se_6:()=>[rkGet().sp.length,6],on_str5:()=>[rkGet().bst||0,5],on_str10:()=>[rkGet().bst||0,10],
 skyfree:()=>[Math.min(8,PROG.under.done),8],underfree:()=>[Math.min(8,PROG.sky.done),8],asymboth:()=>[(STATS.asymWin.red?1:0)+(STATS.asymWin.blue?1:0),2]};
const fmtN=n=>Number(n).toLocaleString('tr-TR');
function achTile(a){
 const T=TIER_OF[a.id];
 if(!T){const got=ACHS[a.id],hid=a.cat==='hid'&&!got;let pb='';if(!got&&ACH_PROG[a.id]){let v=[0,1];try{v=ACH_PROG[a.id]()}catch(e){}pb=`<small class="tnext"><i style="width:${Math.min(100,100*v[0]/v[1])}%"></i><u>${Math.min(v[0],v[1])}/${v[1]}</u></small>`}
  return `<div class="ach ${got?'':'lock'} ${pb?'prog':''}"><div class="ai">${hid?'<span style="font-size:22px;font-weight:bold;color:#c9a560">?</span>':achIcon(a)}</div><div><b>${hid?'Gizli başarım':a.name}</b><span>${hid?'Koşulu, kazanınca ortaya çıkar.':a.desc}</span>${pb}</div></div>`}
 const g=T.g,k=g.ids.filter(id=>ACHS[id]).length,cur=ACH.find(x=>x.id===g.ids[Math.max(0,k-1)]),nx=k<3?ACH.find(x=>x.id===g.ids[k]):null;let v=0;try{v=g.p()}catch(e){}
 const sub=nx?(g.lab?`Şu an: ${g.lab(v)}${k?` · ${nx.name}`:''}`:`${fmtN(Math.min(v,g.t[k]))}/${fmtN(g.t[k])}${k?` · ${nx.name}`:''}`):'Tüm seviyeler tamamlandı';
 const nxt=g.one&&nx?(k?`<small class="tone">Sıradaki: ${nx.name} (${fmtN(g.t[k])})</small>`:''):null;
 return `<div class="ach tier ${k?'':'lock'}"><div class="ai lv${k}">${achIcon(cur)}</div><div><b>${cur.name}<em class="tp">${[0,1,2].map(j=>`<i class="${j<k?'on':''}"></i>`).join('')}</em></b><span>${(k?cur:nx).desc}</span>${nxt!==null?nxt:nx?`<small class="tnext"><i style="width:${Math.min(100,100*v/g.t[k])}%"></i><u>${sub}</u></small>`:`<small class="tdone">✓ ${sub}</small>`}</div></div>`;
}
// başarım kategorileri
const ACH_CATS=[['gen','Genel'],['war','Savaş ustalığı'],['ab','Yetenekler ve tanrı kartları'],['scn','Senaryo ve yolculuk'],['god','Tanrılar ve Kut Bitig'],['age','Çağlar'],['modes','Özel Modlar'],['online','Çevrimiçi'],['hid','Gizli başarımlar']];
function achIcon(a){
 const k=a.ic;
 if(EMB[k]) return `<svg viewBox="0 0 100 100" stroke="#3a2208">${EMB[k]}</svg>`;
 if(SP_SVG[k]) return SP_SVG[k];if(AB_SVG[k]) return AB_SVG[k];if(MI[k]) return MI[k];
 if(ICON[k]) return ICON[k].replace('class="ti"','');
 return EV_SVG;
}
let NEWACH=[];
const REP_IDS=new Set(['first_win', 'hit10', 'nobreak', 'clutch', 'flawless', 'fast6', 'long20', 'hammer3', 'lethalko', 'fastko', 'allab', 'harvest10', 'veil8', 'asymboth', 'nodmg', 'comeback', 'shield10', 'stack4', 'dhammer', 'repeat15', 'res3', 'godko', 'harac7', 'blessed', 'rescue1', 'duel_win', 'duel_clutch', 'duel_flag', 'tow_boss', 'cup_win', 'cup_friends']);
function grant(id){
 if(!FAST&&REP_IDS.has(id)){STATS.cnt=STATS.cnt||{};STATS.cnt[id]=(STATS.cnt[id]||0)+1;if(ACHS[id]){setTimeout(()=>tierCheck(),0);return}}
 if(ACHS[id]||FAST) return;
 ACHS[id]=Date.now();NEWACH.push(id);
 const a=ACH.find(x=>x.id===id);if(a)destanAdd(`"${a.name}" unvanını kazandı.`,a.desc);
 if(a&&a.cat==='online'){try{const R=rkGet();R.ttl=id;R.ttlT=Date.now();rkSave(R)}catch(e){}}
 saveAll();if(!G||G.endShown)achVoice();
 if(!a)return;
 const t=document.createElement('div');t.className='toast';
 const TT=TIER_OF[id];t.innerHTML=`<div class="ai">${achIcon(a)}</div><div><small>BAŞARIM KAZANILDI${TT?` · SEVİYE ${TT.i+1}/3`:''}</small><b>${a.name}</b><div style="font-size:13px;opacity:.85">${a.desc}</div></div>`;
 $('#toasts').appendChild(t);
 tone(784,.3,'triangle',.15);tone(1047,.4,'triangle',.15,.12);tone(1568,.5,'sine',.1,.24);
 t.animate([{transform:'translateX(-420px)',opacity:0},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.8,.3,1)'});
 setTimeout(()=>t.animate([{opacity:1},{opacity:0,transform:'translateX(-420px)'}],{duration:400,fill:'forwards'}).onfinish=()=>t.remove(),4200);
}
// oyun sonunda istatistik ve başarımlar
function recordGame(dead){
 if(FAST||!G||G.cfg.kind==='tut') return;
 const cfg=G.cfg,st=G.st,draw=dead.length===2,winner=draw?null:other(dead[0]);
 STATS.games++;
 if(cfg.kind==='2p'){STATS.twoP++;grant('twop')}
 const humans=G.players.filter(p=>p.ctrl==='human');
 const me=cfg.kind==='2p'?(winner||humans[0]):G.players[G.me];
 const won=!draw&&winner===me,tie=!draw&&st.tieWin>=0,wp=tie?.5:1; // can farkıyla biten maç: ½ galibiyet + ½ beraberlik
 if(STATS.drawPts==null)STATS.drawPts=STATS.draws||0;
 if(draw){STATS.draws++;STATS.drawPts++;STATS.streak=0}
 else{if(tie){STATS.draws+=.5;STATS.drawPts+=.5}
  if(won){STATS.wins+=wp;STATS.streak++;STATS.bestStreak=Math.max(STATS.bestStreak,STATS.streak)}
  else {STATS.losses+=wp;STATS.streak=0}}
 for(const p of humans){const b=STATS.byChar[p.charId]=STATS.byChar[p.charId]||{g:0,w:0};b.g++;if(winner===p)b.w+=wp}
 if(won&&((cfg.kind==='1p'&&!cfg.online&&!cfg.xm)||cfg.kind==='scn'))STATS.scale[winner.side]++;
 for(const p of humans){
  const i=p.idx;STATS.dealt+=st.dealt[i];STATS.maxHit=Math.max(STATS.maxHit,st.maxHit[i]);STATS.maxTurn=Math.max(STATS.maxTurn,st.maxTurn[i]);STATS.broke+=st.broke[i];STATS.healed+=st.healed[i];
  if(st.maxHit[i]>=10) grant('hit10');
  if(st.maxTurn[i]>=15) grant('turn15');
  STATS.bestBroke=Math.max(STATS.bestBroke||0,st.broke[i]);STATS.bestWall=Math.max(STATS.bestWall||0,st.zeroBlocks[i]);STATS.bestHeal=Math.max(STATS.bestHeal||0,st.healed[i]);
  if(st.broke[i]>=1) grant('break1');
  if(st.broke[i]>=3) grant('break3');
  if(st.zeroBlocks[i]>=5) grant('wall');
  if(st.healed[i]>=20) grant('heal20');
  if(st.hammer3[i]) grant('hammer3');
  if(p.hasAb&&Object.keys(st.abUsed[i]).length>=2) grant('allab');
  if(st.rep[i]>=15) grant('repeat15');
  if(st.harvestMax[i]>=10) grant('harvest10');
  if(st.veilMax[i]>=8) grant('veil8');
 }
 if(winner&&winner.ctrl==='human'){
  const i=winner.idx;
  grant('first_win');
  const sideWins=side=>Object.entries(STATS.byChar).filter(([id])=>CHARS[id]&&CHARS[id].side===side).reduce((a,[,v])=>a+v.w,0);
  if(winner.side==='red'){grant('erlik1');if(sideWins('red')>=10)grant('erlik10')}else{grant('ulgen1');if(sideWins('blue')>=10)grant('ulgen10')}
  if(cfg.age&&cfg.kind!=='scn'){const ag=cfg.age,hd=cfg.kind==='1p'&&!!other(winner).legend;STATS.ageW=STATS.ageW||{};STATS.ageH=STATS.ageH||{};STATS.ageW[ag]=(STATS.ageW[ag]||0)+1;if(hd)STATS.ageH[ag]=(STATS.ageH[ag]||0)+1;
   if(ag==='kara'&&other(winner).side==='red')grant('age_kara');
   if(ag==='ak'&&other(winner).side==='blue')grant('age_ak');
   if(ag==='demir'&&G.turn<=8)grant('age_demir');
   if(ag==='goc'&&G.ev&&G.ev.key==='boran'&&st.lastKill&&st.lastKill.att===winner.idx)grant('age_goc');
   const A4=['kara','demir','ak','goc'];if(A4.every(k=>STATS.ageW[k]))grant('age_all');if(A4.every(k=>STATS.ageH[k]))grant('age_hard')}
  if(cfg.kind==='1p'&&other(winner).legend){STATS.hardWins++;grant('hard1');if(STATS.hardWins>=5)grant('hard5')}
  if(st.brokenOwn[i]===0) grant('nobreak');
  if(winner.hp<=3) grant('clutch');
  if(winner.hp>=30) grant('flawless');
  if(G.turn<=6) grant('fast6');
  if(G.turn>=20) grant('long20');
  if(st.lastKill&&st.lastKill.att===i){if(st.lastKill.sp==='lethal')grant('lethalko');if(st.lastKill.sp==='fast')grant('fastko')}
  if(G.asym&&cfg.kind!=='scn'){STATS.asymWin[winner.side]++;if(STATS.asymWin.red&&STATS.asymWin.blue)grant('asymboth')}
  if(cfg.events){STATS.evWins++;if(STATS.evWins>=5)grant('events5')}
  if(!['erlik','ulgen'].includes(winner.charId)&&isUnlocked(winner.charId)){STATS.newCharWin++;grant('newchar')} // kilidi açılmamış tanrı (ör. Tengri'nin Günü) sayılmaz
  if(st.taken[i]===0) grant('nodmg');
  if(st.cb[i]) grant('comeback');
  if(st.tieWin===i) grant('lastbreath');
  if(st.lastKill&&st.lastKill.att===i&&st.lastKill.u) grant('godko');
  if(st.zeroPlay[i]) grant('impatient');
  if(CHARS[winner.charId].master){grant('master1');if(CHARS[other(winner).charId].master)grant('mastervs')}
  {const h=new Date().getHours();if(h<5)grant('night')}
  {const r=sideWins('red'),b=sideWins('blue');if(r>=10&&r===b)grant('cycle')}
 }
 if(me&&me.hp===1){STATS.oneHp++;if(STATS.oneHp>=10)grant('fate10')}
 if(STATS.streak>=3) grant('streak3');
 if(STATS.streak>=7) grant('streak7');
 if(STATS.games>=25) grant('games25');
 if(STATS.games>=100) grant('games100');
 if(STATS.dealt>=500) grant('dealt500');
 let rank=null;if(cfg.online)rank=onlineResult(won,draw,tie);
 const xmr=cfg.xm?xmResult(won,draw,winner):null;
 tierCheck();
 saveAll();
 return {won,draw,winner,me,rank,xmr};
}
function scenarioProgress(won){
 const {path,floor,hero}=G.cfg.scn,pr=PROG[path];let unlocked=null,completed=false;
 const r=runOf(hero),hp=G.players.find(p=>p.charId===hero&&p.ctrl==='human')||G.players.find(p=>p.charId===hero)||G.players[G.me];
 const T=TALS[r.tal],ptsBefore=r.pts;const gain=(won?25+5*(floor+1)+Math.min(15,Math.floor(Math.max(0,hp.hp)/2)):10)+(T&&T.pts?T.pts:0);r.pts+=gain;r.earned+=gain;r.nextMod=null;
 if(r.trial){if(won&&G.turn<=r.trial.t){r.pts+=r.trial.p;r.earned+=r.trial.p;r.evMsg=`Tengri'nin Sınavı başarıldı: +${r.trial.p} ${CUR}!`}else r.evMsg=`Tengri'nin Sınavı başarılamadı.`;r.trial=null}
 if(r.wolf>0)r.wolf--;
 if(won&&T&&T.bell){const L=[];r.deck.forEach((e,k)=>{if(canUpVal(e))for(let j=0;j<e[3];j++)L.push(k)});if(L.length){const k=L[Math.random()*L.length|0],e=r.deck[k],t=`${TNAME[e[0]]} ${e[1]}`;runUpVal(r,k);r.evMsg=(r.evMsg?r.evMsg+' ':'')+`Kam Çıngırağı: ${t} → ${e[1]+1}.`}}
 if(r.caravan){if(won){r.pts+=15;r.earned+=15;r.evMsg=(r.evMsg?r.evMsg+' ':'')+`Kervan kurtuldu: +15 ${CUR}.`}r.caravan=null}
 if(r.earned>=500)grant('treasure');
 if(won&&runDeckSize(r)<=RUN_MIN_DECK)grant('thin');
 if(!won){STATS.scnDeaths=(STATS.scnDeaths||0)+1;if(STATS.scnDeaths>=10)grant('rise10')}
 if(won&&floor===8&&ptsBefore===0)grant('poor');
 if(won&&floor===8){if(r.tries===1)grant('onebreath');if(!r.spent)grant('miser');if(!['erlik','ulgen'].includes(hero))grant('kinrun')}
 // satın alınan yetenek hakları senaryo boyunca sınırlı: maçta temel hakkın üstünde kullanılanlar düşülür
 for(const [k,n] of Object.entries(r.ab)){const st=G.cfg.abUses[hp.side][k]||0,left=hp.ab[k]||0,used=st-left,extra=Math.max(0,used-baseUses(hero,k));r.ab[k]=Math.max(0,n-extra)}
 const eskiRekor=r.tries>1||r.best>0?Math.min(9,r.best+1):0;r.best=Math.max(r.best,floor+(won?1:0));
 r.kol=r.kol||{};if(won)delete r.kol[floor];else r.kol[floor]=(r.kol[floor]||0)+1;
 if(!won){r.floor=0;r.tries++;r.pendEv=null;r.talOffer=(r.tries-1)%TAL_EVERY===0?talOffer(r,floor):null}
 if(won){
  STATS.scnBest[path]=Math.max(STATS.scnBest[path],floor+1);
  if(floor===0) grant(path==='sky'?'sky1':'under1');
  if(floor===4) grant(path==='sky'?'sky5':'under5');
  if(floor<8){pr.floor=floor+1;r.floor=floor+1;if(EV_FLOORS.includes(floor)){r.evCnt=r.evCnt||{};if((r.evCnt[floor]||0)<EV_MAX_PER_STOP){r.evCnt[floor]=(r.evCnt[floor]||0)+1;r.pendEv=randEv(r)}}}
  else{completed=true;pr.floor=0;pr.done++;grant(path==='sky'?'skyall':'underall');{const t=r.tal;RUN[hero]=newRun(hero);RUN[hero].tal=t;RUN[hero].win=(r.win||0)+1}
   if(pr.done<=8){unlocked=RESCUE[path][pr.done-1];grant('unlock1');grant('rescue1');if(PROG.under.done>=8)grant('skyfree');if(PROG.sky.done>=8)grant('underfree')}else if(pr.done===9)unlocked=EFENDI_OF[path];
   if(rescuedChars().length>=18) grant('pantheon');
   {const H=ekIle(CHARS[hero].name),sky=path==='sky';let t=sky?`${H} Göğün dokuz katını aştı; Göğün Efendisi'ni dize getirip`:`${H} Yeraltının dokuz katına indi; Yeraltının Efendisi'ni yenip`;
    if(unlocked&&!CHARS[unlocked].master)t+=sky?` zindandaki ${ek(CHARS[unlocked].name,'i')} zincirlerinden kurtardı.`:` esir ${ek(CHARS[unlocked].name,'i')} gün ışığına çıkardı.`;
    else if(unlocked)t+=` ${CHARS[unlocked].name}'in gücünü kendi eline aldı.`;else t+=' yolunu bir kez daha tamamladı.';destanAdd(t)}}
 }
 tierCheck();
 saveAll();
 return {unlocked,completed,gain,yol:won?null:{kat:floor+1,eski:eskiRekor,path,kese:r.pts}};
}

/* ================= v0.5: GÖRSEL EFEKTLER ================= */
// büyük aşama başlığı: ortada belirir, sonra sağ paneldeki başlığa yerleşir
let PHFX=null;
function phaseFx(title){
 if(FAST||ANK()||!G||/düşünüyor/.test(title)) return;
 const ph=$('#phase');
 if(PHFX){PHFX.getAnimations().forEach(a=>a.cancel());PHFX.remove();PHFX=null}
 const d=document.createElement('div');d.id='phfx';d.innerHTML=`<span class="gold">${title.toLocaleUpperCase('tr')}</span>`;
 $('#stage').appendChild(d);PHFX=d;const ra=rectOf($('#ptop')),rb=rectOf($('#pbot')),MX=ra.x+ra.w/2,MY=(ra.y+rb.y+rb.h)/2;d.style.left=MX+'px';d.style.top=MY+'px'; // oyun sahasının tam ortası
 const pr=rectOf(ph),cx=pr.x+pr.w/2,cy=pr.y+pr.h/2,sr=rectOf($('#side')),W=d.offsetWidth||1;
 // uzun başlıklar: sahaya sığsın, panele inerken de panelin içinde kalsın
 const s0=Math.min(1,ra.w*.92/W),sf=Math.min(.32*s0,(sr.w-24)/W),k=v=>(v*s0).toFixed(3);
 ph.style.opacity=0;
 const dur=title==='Kurulum'?12000:2300*SPD(),u=2300*SPD(); // Kurulum: tanrılar konuşurken ekranda kalır
 const an=d.animate([
  {transform:`translate(-50%,-50%) scale(${k(.4)})`,opacity:0,offset:0},
  {transform:`translate(-50%,-50%) scale(${k(1.08)})`,opacity:1,offset:.1*u/dur},
  {transform:`translate(-50%,-50%) scale(${k(1)})`,opacity:1,offset:.16*u/dur},
  {transform:`translate(-50%,-50%) scale(${k(1)})`,opacity:1,offset:1-.25*u/dur},
  {transform:`translate(calc(-50% + ${cx-MX}px),calc(-50% + ${cy-MY}px)) scale(${sf.toFixed(3)})`,opacity:.9,offset:1}],
  {duration:dur,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});
 an.onfinish=()=>{d.remove();if(PHFX===d)PHFX=null;ph.style.opacity=1;ph.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:250})};
}
// sağlık sayacı: birer birer sayar
const DISP={};
let HPT=null;
function dispHp(p){if(DISP[p.idx]==null||FAST)DISP[p.idx]=Math.max(0,p.hp);return DISP[p.idx]}
function hpTick(){
 if(HPT||FAST||!G) return;
 HPT=setInterval(()=>{
  let busy=false;
  for(const p of G.players){
   const tg=Math.max(0,p.hp),d=DISP[p.idx];if(d==null||d===tg)continue;busy=true;
   DISP[p.idx]=d+(tg>d?1:-1);
   const el=hpEl(p);if(el){el.textContent=DISP[p.idx];el.animate([{transform:'scale(1.18)'},{transform:'none'}],{duration:110});
    const bar=el.parentElement.querySelector('.hpx .hpt i');if(bar)bar.style.width=(DISP[p.idx]/(p.hpTop||p.maxHp)*100)+'%';const lb=el.parentElement.querySelector('.hpx span');if(lb)lb.textContent=DISP[p.idx]+' / '+(p.hpTop||p.maxHp);
    el.parentElement.classList.toggle('low',DISP[p.idx]<10&&DISP[p.idx]>0);lowCheck()}
  }
  if(!busy){clearInterval(HPT);HPT=null}
 },Math.round(70*SPD()));
}
// kılıç kartının hedefe uçup çarpması
async function flySword(c,target,mode){
 if(FAST) return;if(ANK()){sfx.slash();return rawSleep(140)}
 const el=document.querySelector(`#stage [data-cid="${c.id}"]`);if(!el||!target)return;
 const a=rectOf(el),b=rectOf(target);
 if(b3Ok()){const im=kartIm(el),HT=(im?.80:.56)*SPD()*YAV,w=B3.kilic([a.x+a.w/2,a.y+a.h/2],[b.x+b.w/2,b.y+b.h/2],{...silahOf(c),ad:kartAd(c),img:im},HT);
  if(w){el.animate([{transform:'none',filter:'none'},{transform:'scale(1.1)',filter:'brightness(1.7)',offset:.3},{transform:'scale(1)',filter:'brightness(.75)'}],{duration:HT*1000,easing:'ease-out'});setTimeout(()=>sfx.slash(),HT*600);await rawSleep(HT*1000);if(el.isConnected)ORIGIN[c.id]=el.getBoundingClientRect();shake();return}}
 const f=el.cloneNode(true);f.classList.add('flysword');f.style.left=a.x+'px';f.style.top=a.y+'px';f.style.margin='0';
 $('#fx').appendChild(f);el.remove();
 const dx=b.x+b.w/2-(a.x+a.w/2),dy=b.y+b.h/2-(a.y+a.h/2),rot=dx>0?28:-28;
 sfx.slash();
 await f.animate([{transform:'none'},{transform:`translate(${dx*.25}px,${dy*.25-40}px) rotate(${-rot/2}deg) scale(1.12)`,offset:.35},{transform:`translate(${dx}px,${dy}px) rotate(${rot}deg) scale(.8)`}],{duration:430*SPD()*YAV,easing:'cubic-bezier(.6,0,.9,.6)',fill:'forwards'}).finished.catch(()=>{});
 ORIGIN[c.id]=f.getBoundingClientRect();
 f.remove();
 burst(target,'spark',22);shake();
}
// kalkan, şifa ve çekiç kartından 3B nesne çıkar, hedefine gider (3B yoksa hemen döner, eski görünüm sürer)
// kartın resim anahtarı (kart yüzü ve 3B nesnesi aynı resmi kullanır)
const kartAd=c=>{const F=c.fac||c.side,mk=c.u&&UNQ[c.u].mk;return mk?'uq_'+c.u+'_'+F:c.u&&ART['uq_'+c.u]?'uq_'+c.u:c.sp&&ART['sp_'+c.sp+'_'+F]?'sp_'+c.sp+'_'+F:c.plus&&ART['sp_plus_'+F]?'sp_plus_'+F:F+'_'+(c.type==='heal'?'heart':c.type)};
const kartIm=el=>{const i=el&&el.querySelector('img.art');return i&&i.complete&&i.naturalWidth?i:null};
async function kartFx(p,c,tip,n){if(FAST||ANK()||!b3Ok())return;const el=document.querySelector(`#stage [data-cid="${c.id}"]`),h=tip==='sifa'?portraitEl(p):shieldEl(p);if(!el||!h)return;
 const im=kartIm(el),F=c.fac||c.side,o={red:F==='red',n:n||0,ad:kartAd(c),img:im};let R=rectOf(h);
 if(tip==='zincirle'){const e=p.shield.cards[0],k=document.querySelector(`#stage [data-cid="${e.id}"]`),i=kartIm(k);if(im&&i){o.eski={ad:kartAd(e),img:i};R=rectOf(k)}else tip='kur'}
 const a=rectOf(el),HT=(tip==='zincirle'?1.7:im?.95:.72)*SPD();if(!B3[tip]([a.x+a.w/2,a.y+a.h/2],R,o,HT))return;if(tip==='zincirle'){setTimeout(()=>sfx.zincir(),HT*400);tip='kur'}
 el.animate([{transform:'none',filter:'none'},{transform:'scale(1.1)',filter:'brightness(1.7)',offset:.3},{transform:'scale(1)',filter:'brightness(.75)'}],{duration:HT*1000,easing:'ease-out'});await rawSleep(HT*1000);if(tip==='kur')el.remove();if(ABORT)throw new Abort()}
// kalkanın çatlayıp parçalanması
function rayRect(w,h,ang){const cx=w/2,cy=h/2,dx=Math.cos(ang),dy=Math.sin(ang);const tx=dx?((dx>0?w:0)-cx)/dx:1e9,ty=dy?((dy>0?h:0)-cy)/dy:1e9;const t=Math.min(Math.abs(tx),Math.abs(ty));return[cx+dx*t,cy+dy*t]}
async function shatterShield(def){
 if(FAST) return;if(ANK()){sfx.shatter();return rawSleep(140)}
 const cards=[...document.querySelectorAll(`#${def.idx===G.me?'rbot':'rtop'} .shieldcards .card`)];if(!cards.length)return;
 if(b3Ok()){const CT=.26*SPD(),K=cards.map(el=>({...rectOf(el),img:el.querySelector('img.art')})).filter(k=>k.img&&k.img.naturalWidth);if(K.length&&B3.kalkan(K,CT)){cards.forEach(e=>e.style.visibility='hidden');sfx.shatter();await rawSleep(CT*1000);shake(true);await rawSleep(430*SPD());return}}
 for(const el of cards){
  const r=rectOf(el),img=el.querySelector('img.art');
  // çatlak
  const cr=document.createElement('div');cr.className='shardp';cr.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;z-index:1310`;
  let path='';for(let i=0;i<7;i++){const an=i/7*Math.PI*2+Math.random()*.5,[ex,ey]=rayRect(r.w,r.h,an);const mx=r.w/2+(ex-r.w/2)*.5+(Math.random()-.5)*14,my=r.h/2+(ey-r.h/2)*.5+(Math.random()-.5)*14;path+=`M${r.w/2} ${r.h/2}L${mx} ${my}L${ex} ${ey}`}
  cr.innerHTML=`<svg width="${r.w}" height="${r.h}"><path d="${path}" stroke="#fff6d0" stroke-width="2.4" fill="none" style="filter:drop-shadow(0 0 4px #ffd56a)"/></svg>`;
  $('#fx').appendChild(cr);
  cr.animate([{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(75% at 50% 50%)'}],{duration:220*SPD(),fill:'forwards'});
 }
 sfx.shatter();shake(true);burst(cards[0],'spark',22);
 await rawSleep(260*SPD());
 document.querySelectorAll('#fx .shardp').forEach(e=>e.remove());
 for(const el of cards){
  const r=rectOf(el),src=el.querySelector('img.art').src,val=el.querySelector('.val');
  el.style.visibility='hidden';
  const n=8,angs=[];for(let i=0;i<n;i++)angs.push(i/n*Math.PI*2+Math.random()*.6);angs.sort((a,b)=>a-b);
  for(let i=0;i<n;i++){
   const a0=angs[i],a1=angs[(i+1)%n]+(i===n-1?Math.PI*2:0),pts=[[r.w/2,r.h/2]];
   for(let k=0;k<=4;k++){pts.push(rayRect(r.w,r.h,a0+(a1-a0)*k/4))}
   const poly=pts.map(([x,y])=>`${(x/r.w*100).toFixed(1)}% ${(y/r.h*100).toFixed(1)}%`).join(',');
   const sh=document.createElement('div');sh.className='shardp';
   sh.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;background-image:url("${src}");clip-path:polygon(${poly})`;
   $('#fx').appendChild(sh);
   const mid=(a0+a1)/2,dist=90+Math.random()*120;
   sh.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(mid)*dist}px,${Math.sin(mid)*dist+140}px) rotate(${(Math.random()-.5)*260}deg) scale(.8)`,opacity:0}],{duration:(900+Math.random()*400)*SPD(),easing:'cubic-bezier(.2,.6,.4,1)',fill:'forwards'}).onfinish=()=>sh.remove();
  }
  burst(el,'shard',20);
 }
 shake();
 await rawSleep(350*SPD());
}
// hareketli arka plan
/* kata göre tahta efekti: senaryoda her katın kuralına uygun parçacıklar */
const FX_SCN={sky:['fog','wind','feather','motes','moon','sun','stars','sparks','aurora'],under:['anvil','mist','smoke','embers','bats','ash','pulse','ash','hellfire']};
const FXP={
 fog:{n:14,k:'blob',c:[230,236,245],a:.07,r:[90,170],vx:[.15,.45],vy:[-.03,.03],o:'any'},
 wind:{n:26,k:'streak',c:[235,245,255],a:.28,r:[40,110],vx:[3.5,6.5],vy:[-.2,.2],o:'left'},
 feather:{n:16,k:'feather',c:[120,120,140],a:.55,r:[6,11],vx:[-.4,.4],vy:[.35,.8],o:'top'},
 motes:{n:40,k:'dot',c:[255,214,110],a:.7,r:[1.2,2.8],vx:[-.2,.2],vy:[-.6,-.2],o:'bottom',tw:1},
 moon:{n:40,k:'dot',c:[190,220,255],a:.75,r:[1,2.6],vx:[-.1,.1],vy:[.1,.35],o:'any',tw:1,vig:[120,170,255,.10]},
 sun:{n:30,k:'dot',c:[255,200,90],a:.7,r:[1.5,3.2],vx:[-.2,.2],vy:[-.9,-.3],o:'bottom',vig:[255,170,60,.14]},
 stars:{n:55,k:'dot',c:[255,255,255],a:.8,r:[.8,2],vx:[0,0],vy:[0,0],o:'any',tw:1},
 sparks:{n:40,k:'dot',c:[255,170,70],a:.85,r:[1.2,2.6],vx:[-.6,.6],vy:[-2.2,-1],o:'bottom'},
 aurora:{n:10,k:'blob',c:[255,215,120],a:.06,r:[120,220],vx:[-.25,.25],vy:[-.1,.1],o:'any',vig:[255,215,120,.10]},
 anvil:{n:36,k:'dot',c:[255,150,60],a:.9,r:[1,2.4],vx:[-1.4,1.4],vy:[-2.6,-1.2],o:'bottom',burst:1},
 mist:{n:12,k:'blob',c:[110,170,110],a:.07,r:[100,180],vx:[-.3,.3],vy:[-.05,.05],o:'any'},
 smoke:{n:14,k:'blob',c:[90,84,90],a:.12,r:[80,160],vx:[-.15,.15],vy:[-.45,-.15],o:'bottom'},
 embers:{n:50,k:'dot',c:[255,120,40],a:.85,r:[1.2,3],vx:[-.4,.4],vy:[-1.4,-.5],o:'bottom'},
 bats:{n:12,k:'bat',c:[60,40,60],a:.75,r:[7,12],vx:[1.2,2.6],vy:[-.4,.4],o:'left'},
 ash:{n:50,k:'dot',c:[170,160,160],a:.5,r:[1,2.4],vx:[-.3,.3],vy:[.3,.8],o:'top'},
 pulse:{n:24,k:'dot',c:[255,60,40],a:.6,r:[1.2,2.6],vx:[-.2,.2],vy:[-.6,-.2],o:'bottom',vig:[200,20,10,.22],pul:1},
 hellfire:{n:60,k:'dot',c:[255,100,30],a:.9,r:[1.4,3.4],vx:[-.5,.5],vy:[-1.8,-.7],o:'bottom',vig:[220,40,10,.2],pul:1},
};
let BFX=null;
function stopBoardFx(){if(BFX)cancelAnimationFrame(BFX.raf);BFX=null;const cv=$('#bgfx');if(cv)cv.getContext('2d').clearRect(0,0,STW,900)}
function startBoardFx(){stopBoardFx();if(!G||!G.cfg.scn||!OPT.bgAnim)return;const cv=$('#bgfx');if(!cv)return;
 const P=FXP[FX_SCN[G.cfg.scn.path][G.cfg.scn.floor]];if(!P)return;const ctx=cv.getContext('2d'),R=([a,b])=>a+Math.random()*(b-a),ps=[];
 const spawn=init=>{const p={r:R(P.r),vx:R(P.vx),vy:R(P.vy),a:P.a*(.5+Math.random()*.5),ph:Math.random()*7,rot:Math.random()*6};
  if(P.o==='bottom'){p.x=Math.random()*STW;p.y=init?Math.random()*900:910}else if(P.o==='top'){p.x=Math.random()*STW;p.y=init?Math.random()*900:-20}
  else if(P.o==='left'){p.x=init?Math.random()*STW:-120;p.y=Math.random()*900}else{p.x=Math.random()*STW;p.y=Math.random()*900}return p};
 for(let i=0;i<P.n;i++)ps.push(spawn(true));
 BFX={raf:0};let t=0;
 const f=()=>{if(!BFX)return;t++;ctx.clearRect(0,0,STW,900);
  if(P.vig){const [r,g,b,a]=P.vig,k=P.pul?.6+.4*Math.sin(t/28):1;const gr=ctx.createRadialGradient(STW/2,450,300,STW/2,450,950);gr.addColorStop(0,`rgba(${r},${g},${b},0)`);gr.addColorStop(1,`rgba(${r},${g},${b},${a*k})`);ctx.fillStyle=gr;ctx.fillRect(0,0,STW,900)}
  for(let i=0;i<ps.length;i++){const p=ps[i];p.x+=p.vx+(P.k==='feather'?Math.sin(t/30+p.ph)*.6:0);p.y+=p.vy;p.rot+=.02;
   if(p.y<-60||p.y>960||p.x>1720||p.x<-200){ps[i]=spawn(false);continue}
   const al=p.a*(P.tw?.55+.45*Math.sin(t/14+p.ph):1);const [r,g,b]=P.c;
   if(P.k==='dot'){ctx.fillStyle=`rgba(${r},${g},${b},${al})`;ctx.shadowColor=`rgba(${r},${g},${b},${al})`;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.shadowBlur=0}
   else if(P.k==='blob'){const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);gr.addColorStop(0,`rgba(${r},${g},${b},${al})`);gr.addColorStop(1,`rgba(${r},${g},${b},0)`);ctx.fillStyle=gr;ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
   else if(P.k==='streak'){ctx.strokeStyle=`rgba(${r},${g},${b},${al})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.r,p.y-p.vy*8);ctx.stroke()}
   else if(P.k==='feather'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(t/25+p.ph)*.8);ctx.fillStyle=`rgba(${r},${g},${b},${al})`;ctx.beginPath();ctx.ellipse(0,0,p.r*.45,p.r*1.6,0,0,7);ctx.fill();ctx.restore()}
   else if(P.k==='bat'){const w=Math.sin(t/4+p.ph)*p.r*.6;ctx.strokeStyle=`rgba(${r},${g},${b},${al})`;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(p.x-p.r,p.y-w);ctx.quadraticCurveTo(p.x-p.r/2,p.y,p.x,p.y+2);ctx.quadraticCurveTo(p.x+p.r/2,p.y,p.x+p.r,p.y-w);ctx.stroke()}}
  BFX.raf=requestAnimationFrame(f)};f()}
function renderBg(){
 const bg=$('#bg');if(!G){cagKapat();bg.innerHTML='';stopBoardFx();return}
 const top=other(G.players[G.me]),bot=G.players[G.me];
 const half=(p,pos)=>{let h='';const n=OPT.bgAnim?1:0;
  if((p.fac||p.side)==='blue'&&n) for(let i=0;i<7;i++) h+=`<div class="cl" style="top:${Math.random()*380}px;width:${180+Math.random()*240}px;height:${50+Math.random()*50}px;animation-duration:${45+Math.random()*50}s;animation-delay:-${Math.random()*80}s"></div>`;
  if((p.fac||p.side)==='red'&&n){h+='<div class="lavaflow"></div>';for(let i=0;i<22;i++) h+=`<div class="lv" style="left:${Math.random()*STW}px;top:${420+Math.random()*40}px;animation-duration:${5+Math.random()*7}s;animation-delay:-${Math.random()*10}s"></div>`}
  return `<div class="half ${pos} ${p.fac||p.side}">${h}</div>`};
 let tint='';
 if(G.cfg.scn){const f=G.cfg.scn.floor;tint=G.cfg.scn.path==='sky'?`<div class="tint" style="background:linear-gradient(180deg,rgba(170,210,255,${f*.035}),transparent 70%)"></div>`:`<div class="tint" style="background:radial-gradient(ellipse at 50% 100%,rgba(255,60,20,${f*.03}),rgba(0,0,0,${f*.05}))"></div>`}
 bg.innerHTML=half(top,'top')+half(bot,'bot')+tint;delete bg.dataset.day;{const rc=document.documentElement.classList;rc.toggle('anim',!!OPT.bgAnim);rc.toggle('noanim',!OPT.bgAnim)}fieldBuild(bg,[top.fac||top.side,bot.fac||bot.side]);
 let cv=$('#bgfx');if(!cv){cv=document.createElement('canvas');cv.id='bgfx';cv.width=STW;cv.height=900;$('#fx').before(cv)}cv.getContext('2d').clearRect(0,0,STW,900);
 startBoardFx();
}
// sürükle-bırak
let DRAG=null,NOCLICK=false;
document.addEventListener('dragstart',e=>e.preventDefault());
function dropTargets(){
 if(UI.mode==='play') return [['play',$('#rbot .playzone')]];
 if(UI.mode==='manage') return [['discard',$('#pbot .pile.disc')],['reserve',$('#pbot .pile.reserve')]];
 return [];
}
document.addEventListener('contextmenu',e=>{
 if(!e.target.closest||!e.target.closest('#stage'))return;
 e.preventDefault();
 if(NOCLICK||UI.mode!=='manage')return;
 const c=e.target.closest('#pbot .hand [data-cid]');
 if(c&&waiter){audioInit();const w=waiter;waiter=null;w({cid:c.dataset.cid,btn:'r'})}
});
document.addEventListener('pointerdown',e=>{
 if(e.button!==0) return;
 const el=e.target.closest&&e.target.closest('#pbot .hand .card.clickable');
 if(!el||!waiter||!['play','manage'].includes(UI.mode)) return;
 DRAG={el,cid:el.dataset.cid,x:e.clientX,y:e.clientY,on:false,ghost:null};
});
document.addEventListener('pointermove',e=>{
 if(!DRAG) return;
 if(!DRAG.on){if(Math.hypot(e.clientX-DRAG.x,e.clientY-DRAG.y)<10)return;DRAG.on=true;
  const g=DRAG.el.cloneNode(true);g.classList.add('dragghost');g.classList.remove('clickable');$('#stage').appendChild(g);DRAG.ghost=g;DRAG.el.style.opacity=.35;
  dropTargets().forEach(([,t])=>t&&t.classList.add('droptarget'))}
 const S=stageScale(),sr=$('#stage').getBoundingClientRect();
 DRAG.ghost.style.left=(e.clientX-sr.left)/S+'px';DRAG.ghost.style.top=(e.clientY-sr.top)/stageScaleY()+'px';
});
document.addEventListener('pointercancel',()=>{if(!DRAG)return;const d=DRAG;DRAG=null;if(d.ghost)d.ghost.remove();d.el.style.opacity='';dropTargets().forEach(([,t])=>t&&t.classList.remove('droptarget'))});
document.addEventListener('pointerup',e=>{
 if(!DRAG) return;const d=DRAG;DRAG=null;
 if(!d.on) return;
 NOCLICK=true;setTimeout(()=>NOCLICK=false,50);
 d.ghost.remove();d.el.style.opacity='';
 let hit=null;
 for(const [k,t] of dropTargets()){if(!t)continue;t.classList.remove('droptarget');const r=t.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)hit=k}
 if(hit&&waiter){const w=waiter;waiter=null;w({drop:hit,cid:d.cid})}
});

// ---- APK dokunma düzeni (yalnızca telefonda) ----
// Kart oynarken: bir dokunma = kartın özelliği, iki dokunma = seç / seçimi kaldır.
// Elini düzenlerken: iki dokunma = ıskarta, basılı tutma = rezerve; aynı hareket tekrar = iptal. Sürükleme olduğu gibi çalışır.
if(MOBIL){
 const kEl=t=>t&&t.closest&&t.closest('#pbot .hand [data-cid],#rbot .playzone [data-cid]');
 const aktif=()=>!!waiter&&UI&&(UI.mode==='play'||UI.mode==='manage');
 let son={cid:null,t:0},lp=null,lpOldu=false;
 const lpAt=()=>{if(!lp)return;const cid=lp.cid;clearTimeout(lp.to);lp=null;if(DRAG&&DRAG.on)return;if(!waiter||UI.mode!=='manage')return;
  lpOldu=true;son={cid:null,t:0};hideTip();vib('30');audioInit();const w=waiter;waiter=null;w({cid,btn:'r'})};
 document.addEventListener('pointerdown',e=>{lpOldu=false;if(lp){clearTimeout(lp.to);lp=null}const el=kEl(e.target);if(!el||!aktif()||UI.mode!=='manage')return;
  if(!el.closest('#pbot .hand'))return;lp={x:e.clientX,y:e.clientY,cid:el.dataset.cid,to:setTimeout(lpAt,480)}},true);
 document.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10){clearTimeout(lp.to);lp=null}},true);
 document.addEventListener('pointerup',()=>{if(lp){clearTimeout(lp.to);lp=null}},true);
 document.addEventListener('contextmenu',e=>{if(!kEl(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(lp)lpAt()},true);
 document.addEventListener('click',e=>{const el=kEl(e.target);if(!el||!aktif())return;e.stopImmediatePropagation();e.preventDefault();
  if(lpOldu){lpOldu=false;return}if(NOCLICK)return;
  const now=performance.now(),cid=el.dataset.cid;
  if(son.cid===cid&&now-son.t<420){son={cid:null,t:0};hideTip();audioInit();const w=waiter;waiter=null;w({cid});return}
  son={cid,t:now};hideTip();const c=findAny(cid);clearTimeout(MT);if(c&&el.dataset.face==='1')MT=setTimeout(()=>{if(son.cid===cid)cardModal(c)},430)},true);
 // savaş alanındaki diğer açık kartlar: tek dokunuşta pencere (seçilebilir kartlar oyuna gider)
 document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('#stage [data-cid][data-face="1"]');if(!el||el.closest('#cmod,#menu,#rules,.clickable,.pick'))return;
  if(kEl(e.target)&&aktif())return;if(el.closest('.clickable')||(waiter&&UI&&UI.mode&&!['manage','play'].includes(UI.mode)&&el.matches('.sel,.elig,.can,.target')))return;
  const c=findAny(el.dataset.cid);if(c){hideTip();cardModal(c)}});
}
// ---- APK: rezerveye basılı tutunca kartlar büyüyerek ekrana gelir; parlayanlar buradan alınır ----
if(MOBIL){let rlp=null,rlpOldu=false;
 const pile=t=>t&&t.closest&&t.closest('#pbot .pile.reserve');
 document.addEventListener('pointerdown',e=>{rlpOldu=false;if(rlp){clearTimeout(rlp.to);rlp=null}const el=pile(e.target);if(!el||!el.querySelector('[data-cid][data-face="1"]'))return;
  rlp={x:e.clientX,y:e.clientY,to:setTimeout(()=>{rlp=null;rlpOldu=true;vib('30');hideTip();rsvZoom()},450)}},true);
 document.addEventListener('pointermove',e=>{if(rlp&&Math.hypot(e.clientX-rlp.x,e.clientY-rlp.y)>10){clearTimeout(rlp.to);rlp=null}},true);
 document.addEventListener('pointerup',()=>{if(rlp){clearTimeout(rlp.to);rlp=null}},true);
 document.addEventListener('contextmenu',e=>{if(pile(e.target))e.preventDefault()},true);
 document.addEventListener('click',e=>{if(rlpOldu){rlpOldu=false;e.stopImmediatePropagation();e.preventDefault();return}
  // tek dokunma da rezerveyi büyütür: rezervden kart yalnızca büyük pencereden alınır (yanlış kart seçilmesin)
  const el=pile(e.target);if(!el||!el.querySelector('[data-cid][data-face="1"]'))return;e.stopImmediatePropagation();e.preventDefault();hideTip();rsvZoom()},true)}
function rsvZoom(){const els=[...document.querySelectorAll('#pbot .pile.reserve [data-cid]')];if(!els.length)return;
 let z=$('#rsvz');if(!z){$('#stage').insertAdjacentHTML('beforeend','<div id="rsvz"></div>');z=$('#rsvz')}
 const L=els.map(el=>({c:findAny(el.dataset.cid),el:el.classList.contains('elig'),nw:!!el.querySelector('.tag.new')})).filter(x=>x.c);
 z.innerHTML=`<div class="rzw"><h3 class="gold">Rezerve</h3><div class="rzl">${L.map(x=>`<div class="rzc ${x.el?'elig':''}" data-rz="${x.c.id}">${cardHTML(x.c,{size:'hand',cls:x.el?'elig':''})}${x.nw?'<i>bugün</i>':x.el?'<i class="ok">Eline al</i>':''}</div>`).join('')}</div>
  <div class="rzh">${L.some(x=>x.el)?'Parlayan karta dokun: eline alınır.':'Kartın ayrıntısı için dokun.'} Kapatmak için boşluğa dokun.</div></div>`;
 z.classList.add('on');try{sfx.card()}catch(e){}
 z.onclick=e=>{e.stopPropagation();const k=e.target.closest('[data-rz]');const close=()=>{z.classList.remove('on');z.innerHTML=''};
  if(!k){close();return}const id=k.dataset.rz,c=findAny(id);
  if(k.classList.contains('elig')&&waiter&&UI.mode==='draw'){close();audioInit();const w=waiter;waiter=null;w({cid:id});return}
  if(c)cardModal(c)}}
// ---- APK: Satıg'da karta dokununca kart büyüyerek gelir; açıklama ve satın alma düğmeleri büyük hâliyle yanında ----
if(MOBIL)document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#menu .st .card[data-cid]');if(!t)return;const st=t.closest('.st'),c=DKV[t.dataset.cid];if(!st||!c)return;
 e.stopImmediatePropagation();e.preventDefault();hideTip();shopZoom(st,c)},true);
function shopZoom(st,c){let z=$('#shz');if(!z){$('#stage').insertAdjacentHTML('beforeend','<div id="shz"></div>');z=$('#shz');
  z.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-act]');if(b&&b.disabled)return;
   if(b){const a=b.dataset.act;z.classList.remove('on');z.innerHTML='';audioInit();menuAct(a);return}
   z.classList.remove('on');z.innerHTML=''})}
 const extra=[...st.querySelectorAll('.cnt,.tag')].map(x=>x.outerHTML).join(''),btns=[...st.querySelectorAll('button[data-act]')].map(b=>`<button class="${b.className} sq" data-act="${b.dataset.act}" ${b.disabled?'disabled':''}><b>${b.dataset.lb||b.textContent}</b>${b.dataset.pr?`<span>${coin(40)} ${b.dataset.pr}</span>`:''}</button>`).join('');
 z.innerHTML=`<div class="szw"><div class="szl"><div class="szc">${cardHTML(Object.assign({},c,{id:'shz_'+c.id}),{size:'hand'})}</div><div class="cmx">Kapatmak için boşluğa dokun</div></div><div class="szr"><div class="cmt">${tipHTML(c)}${extra?`<div class="szx">${extra}</div>`:''}</div><div class="szb">${btns}</div></div></div>`;
 z.classList.add('on');try{sfx.click()}catch(e){}}
let MT=0;
/* telefonda: kılıç sırası seçerken seçilen kılıç büyür, açıklaması yanında; kartları ve alttaki düğmeleri örtmez */
function defZoomSync(){let z=$('#dzm');const c=UI&&UI.mode==='defend'&&UI.sel&&G&&!TUT?UI.sel:null;
 if(!c){if(z)z.remove();return}
 const cel=document.querySelector(`#stage .playzone [data-cid="${c.id}"]`);if(!cel){if(z)z.remove();return}
 const zone=cel.closest('.playzone')||cel.parentElement,cards=[...zone.querySelectorAll('[data-cid]')].map(rectOf),zr=rectOf(zone.closest('.board,.zone,[id$=bot]')||zone);
 const bt=[...document.querySelectorAll('#stage [data-act^="d-"]')].filter(b=>b.offsetParent&&!b.closest('#panel')).map(rectOf);
 const pan=$('#panel')?rectOf($('#panel')):{x:1600};
 const top=Math.max(8,zr.y+6),bottom=(bt.length?Math.min(...bt.map(r=>r.y)):zr.y+zr.h+200)-14,H=Math.max(150,bottom-top);
 const L0=Math.min(...cards.map(r=>r.x)),R0=Math.max(...cards.map(r=>r.x+r.w));
 const leftW=L0-24,rightW=pan.x-R0-24,useLeft=leftW>=rightW,W=Math.min(760,Math.max(leftW,rightW));
 if(!z){$('#stage').insertAdjacentHTML('beforeend','<div id="dzm"></div>');z=$('#dzm')}
 if(z.dataset.k!==c.id+':'+Math.round(H)){z.dataset.k=c.id+':'+Math.round(H);z.innerHTML=`<div class="dzc">${cardHTML(c,{size:'hand'})}</div><div class="dzt">${tipHTML(c)}</div>`}
 z.style.cssText=`top:${top}px;height:${H}px;width:${W}px;left:${useLeft?L0-12-W:R0+12}px`;
 const cw=z.querySelector('.dzc'),cd=cw.querySelector('.card');if(cd){const sc=Math.min(2.2,(H-18)/168);cw.style.width=112*sc+'px';cw.style.height=168*sc+'px';cd.style.transform=`scale(${sc})`}
 const tx=z.querySelector('.dzt');tx.style.fontSize='';for(let i=0;i<6&&tx.scrollHeight>tx.clientHeight+2;i++)tx.style.fontSize=(parseFloat(getComputedStyle(tx).fontSize)*.9)+'px'}
function cardModal(c){if(!MOBIL||!c)return;let m=$('#cmod');if(!m){$('#stage').insertAdjacentHTML('beforeend','<div id="cmod"></div>');m=$('#cmod');m.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-cm]');
   if(b&&b.disabled)return;m.classList.remove('on');m.innerHTML='';
   if(b&&waiter){audioInit();const w=waiter;waiter=null;const [k,id]=b.dataset.cm.split(':');w(k==='r'?{cid:id,btn:'r'}:{cid:id})}})}
 m.innerHTML=`<div class="cmw"><div class="cmc">${cardHTML(c,{size:'hand'})}</div><div class="cmt">${tipHTML(c)}${cmBtns(c)}<div class="cmx">Kapatmak için boşluğa dokun</div></div></div>`;m.classList.add('on');try{sfx.click()}catch(e){}}
/* büyütülen kartta eylem düğmeleri: el düzenlemede Iskarta / Rezerve, oynamada Oyna */
function cmBtns(c){if(!waiter||!UI||!UI.player||TUT)return'';const p=UI.player;
 const inHand=p.hand.some(x=>x.id===c.id);
 if(UI.mode==='manage'&&inHand){const ms=Object.values(UI.marks),cur=UI.marks[c.id],tot=ms.length-(cur?1:0),nr=ms.filter(m=>m==='reserve').length-(cur==='reserve'?1:0),room=resMax(p)-p.reserve.length;
  const full=tot>=MAX_SWAP,dOk=cur==='discard'||!full,rOk=cur==='reserve'||(!full&&nr<room);
  return `<div class="cmb"><button class="btn cmd ${cur==='discard'?'on':''}" data-cm="d:${c.id}" ${dOk?'':'disabled'}><b>${cur==='discard'?'Iskartadan çıkar':'Iskarta'}</b><span>${cur==='discard'?'Kart elinde kalır':'Kartı at, yenisini çek'}</span></button><button class="btn cmr ${cur==='reserve'?'on':''}" data-cm="r:${c.id}" ${rOk?'':'disabled'}><b>${cur==='reserve'?'Rezerveden çıkar':'Rezerve'}</b><span>${cur==='reserve'?'Kart elinde kalır':rOk?'Sonraki günlere sakla':room<=0?'Rezerve dolu':'En fazla '+MAX_SWAP+' kart değişir'}</span></button></div>`}
 if(UI.mode==='play'&&(inHand||UI.playSel.includes(c.id))){const sel=UI.playSel.includes(c.id),ok=sel||UI.playSel.length<playMax(p);
  return `<div class="cmb"><button class="btn ${sel?'on':''}" data-cm="d:${c.id}" ${ok?'':'disabled'}><b>${sel?'Geri al':'Oyna'}</b><span>${sel?'Kart eline döner':ok?'Oynama alanına koy':'En fazla '+playMax(p)+' kart oynanır'}</span></button></div>`}
 return''}

if(MOBIL)setTimeout(()=>{try{Object.values(ART).forEach(u=>{if(typeof u!=='string'||u.startsWith('data:'))return;const im=new Image();im.decoding='async';im.src=u;if(im.decode)im.decode().catch(()=>{});__ARTKEEP.push(im)})}catch(e){}},300);
// ---- Ayarlar › Yazı boyutu: menü ve kural yazıları da küçülür / büyür (başlık, kart ve düğmeler sabit kalır) ----
function yaziOlc(root){const k=OPT.fsz==='large'?1.16:OPT.fsz==='small'?.9:1,E=[...root.querySelectorAll('*')];E.forEach(e=>{if(e.dataset.yz!=null){e.style.fontSize=e.dataset.yz;delete e.dataset.yz}});if(k===1)return;const L=[];
 for(const e of E){if(!e.closest('.lead,.rulebox,.hstat,.hp2,.ctitle,.cfocus,.stdnote,.dsd,.sgh,.sab .t,.oxr .t,.prose,.cdesc,.otile,.mdesc,.runbox,.sumgrid,.rtal,.evbox,.captive,.panelbox,.mapsub,#rulesbody')||e.closest('.card,svg,.rbook,.bpg,button,.btn,h1,h2,h3,.runik'))continue;
  let t=false;for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){t=true;break}if(!t)continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f>0&&f<(MOBIL?27:21))L.push([e,f*k])}
 L.forEach(([e,f])=>{e.dataset.yz=e.style.fontSize||'';e.style.fontSize=f.toFixed(1)+'px'})}
// ---- APK: menülerdeki küçük açıklama yazıları büyür (yalnızca telefonda) ----
function mobText(root){if(!MOBIL||!root||root.closest&&root.closest('.rbook'))return;const L=[];
 const els=root.nodeType===1?[root,...root.querySelectorAll('*')]:[];
 for(const e of els){if(e.dataset&&e.dataset.mt)continue;if(e.closest('.mcar,.card,svg,.rbook,.bpg,.cname,h1,h2,.runik,.mbk,.tbtn,#cmod'))continue;
  let txt=false;for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){txt=true;break}if(!txt)continue;
  const fs=parseFloat(getComputedStyle(e).fontSize);if(!(fs>0))continue;const nf=fs<17?Math.min(20,fs*1.36):fs<20?fs*1.12:0;if(nf)L.push([e,nf])}
 L.forEach(([e,nf])=>{e.dataset.mt=1;e.style.fontSize=nf.toFixed(1)+'px'})}
if(MOBIL){const mo=new MutationObserver(R=>{for(const r of R)for(const n of r.addedNodes)if(n.nodeType===1)mobText(n)});
 mo.observe($('#mscreen'),{childList:true,subtree:true});mo.observe($('#rulesbody'),{childList:true,subtree:true})}
// ---- APK: parmakla sağa/sola kaydırınca sayfa çevrilir (Kurallar, Destan, gün olayları) ----
if(MOBIL){let HS=null;
 document.addEventListener('touchstart',e=>{HS=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:performance.now()}:null},{passive:true});
 document.addEventListener('touchend',e=>{if(!HS)return;const t=e.changedTouches[0],dx=t.clientX-HS.x,dy=t.clientY-HS.y,dt=performance.now()-HS.t;HS=null;
  const S=stageScale();if(Math.abs(dx)/S<110||Math.abs(dx)<Math.abs(dy)*1.6||dt>900)return;const nx=dx<0;
  const vis=x=>{const el=$(x);return el&&!el.classList.contains('hidden')};let act=null;
  if(vis('#rules')&&$('#rulesbody').classList.contains('rbook'))act=nx?'rb-next':'rb-prev';
  else if(vis('#menu')&&CUR_SCR==='bitig')act=nx?'m-bitig-next':'m-bitig-prev';
  else if(vis('#menu')&&CUR_SCR==='events')act=nx?'m-evpg-n':'m-evpg-p';
  if(!act)return;const b=document.querySelector(`[data-act="${act}"]`);if(b){b.click();const k=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};document.addEventListener('click',k,true);setTimeout(()=>document.removeEventListener('click',k,true),300)}},{passive:true});}
// ---- APK: ana menü dikey carousel ----
// APK: senaryo haritasındaki "sıradaki rakip" çerçevesi oranı korunarak büyür; üst ve alt boşluk eşit, haritaya değmez
/* ---- 1.3.0: senaryo haritasında kamera (yalnızca merdiven katmanı hareket eder) ---- */
let MCAM=null;
// üç boyutlu harita: dağ/kule WebGL'de çizilir; kat, olay ve kahraman simgeleri sahnedeki yerlerine izdüşürülür
function map3Kur(C,from,FL,inn,tk){const cv=$('#map3');if(!cv||!b3Ok())return null;const Z=C.z;let M;try{M=B3.harita(cv,{path:MS.path,floor:runOf(MS.scnHero).floor,pr:Math.min(MOBIL?1.1:1.5,Math.max(.6,(devicePixelRatio||1)*stageScale()))})}catch(e){console.warn('harita',e);cv.remove();$('#scnmap').classList.remove('u3');tw3Ok.v=false;return null}
 const EV=[...inn.querySelectorAll('.evmark')],T={u:from,a:from,b:from,t0:0},t0=performance.now();let son=0;
 const koy=(e,p,s,o)=>{e.style.opacity=o;e.style.visibility=o<.03?'hidden':'visible';e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(3)})`},gor=d=>Math.max(0,Math.min(1,(2.75-Math.abs(d))/.7));
 const git=()=>{const z=C.z/Z;M.gen(C.W);M.kur(C.u,z);FL.forEach(n=>{const i=+n.dataset.fi,d=i-C.u,s=(.98+.72*Math.exp(-d*d*1.1))*z*(1-.10*Math.min(3,Math.abs(d)));koy(n,M.yer(i,0,.86,0),s,gor(d));n.style.zIndex=String(20-Math.min(9,Math.round(Math.abs(d)*2)))});
  EV.forEach((e,k)=>{const u=EV_FLOORS[k]+.5,d=u-C.u;koy(e,M.yer(u,.1,.42,0),1.45*z*(1-.12*Math.abs(d)),gor(d));e.style.zIndex='12'});
  if(tk){const h=T.t0?Math.abs(Math.sin(T.u*Math.PI*3))*.28:0,d=T.u-C.u;koy(tk,M.yer(T.u,.35,.34+h,-.20),1.35*z,gor(d));tk.style.zIndex='30'}};
 const lp=n=>{if(!cv.isConnected||MCAM!==C){M.kapat();return}requestAnimationFrame(lp);if(document.hidden||n-son<(MOBIL?30:15))return;son=n;if(T.t0){const k=Math.min(1,(n-T.t0)/1750),q=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;T.u=T.a+(T.b-T.a)*q;if(k>=1)T.t0=0;git()}M.ciz((n-t0)/1000)};requestAnimationFrame(lp);
 return{git,yuru:b=>{T.a=T.u;T.b=b;T.t0=performance.now()}}}
function mapCamInit(from,to,tk){const cam=$('#mcam'),inn=$('#mcin');if(!cam||!inn)return;
 const side=document.querySelector('#scnmap .scnside');
 const fit=()=>{const S=stageScale(),sr=$('#stage').getBoundingClientRect();let w=STW;if(side){const r=side.getBoundingClientRect();w=Math.max(500,(r.left-sr.left)/S-14)}cam.style.setProperty('--mcw',w+'px');return w};
 const P=JSON.parse(inn.dataset.pos||'[]'),Z=MOBIL?1.75:1.9,FL=[...inn.querySelectorAll('.fl')];
 const C={u:from,z:Z,W:fit()};MCAM=C;
 // u: merdiven üzerindeki konum (0–8, ara değer alabilir)
 const at=u=>{const k=Math.max(0,Math.min(8,u)),a=Math.floor(Math.min(k,7.999)),f=k-a,A=P[a],B=P[Math.min(8,a+1)];return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]};
 const ax=[P[8][0]-P[0][0],P[8][1]-P[0][1]],al=Math.hypot(ax[0],ax[1]),av=[ax[0]/al,ax[1]/al],step=al/8;
 const G3=map3Kur(C,from,FL,inn,tk);
 const apply=(u,z)=>{C.u=Math.max(0,Math.min(8,u));C.z=z;if(G3)return G3.git();const q=at(C.u),x=C.W/2-q[0]*z,y=470-q[1]*z;
  inn.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(3)})`;
  // büyüteç: kameranın baktığı basamak büyür, uzaklaştıkça küçülür
  FL.forEach(n=>{const d=Math.abs(+n.dataset.fi-C.u),sc=.86+.52*Math.exp(-d*d*1.25);n.style.transform=`translate(-50%,-50%) scale(${sc.toFixed(3)})`;n.style.zIndex=String(10-Math.min(9,Math.round(d)))});
  const fx=$('#mapfx');if(fx){const b=at(4);fx.style.transform=`translate(${((b[0]-q[0])*z*.06).toFixed(1)}px,${((b[1]-q[1])*z*.06).toFixed(1)}px)`}};
 const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
 const tween=(u0,u1,ms,midZ)=>new Promise(res=>{const t0=performance.now(),z0=C.z;
  const st=now=>{if(MCAM!==C||!cam.isConnected)return res();const k=Math.min(1,(now-t0)/ms),q=ease(k);let z=z0+(Z-z0)*q;if(midZ)z-=(Z-midZ)*Math.sin(Math.PI*k);apply(u0+(u1-u0)*q,z);k<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
 apply(from,Z);
 if(from!==to){const t1=Date.now();(async()=>{for(let n=0;n<160&&(CINE_ON||Date.now()-t1<500);n++)await rawSleep(100);if(MCAM!==C||!cam.isConnected)return;
   if(G3){G3.yuru(to);sfx.whet&&sfx.whet()}else if(tk){const [x,y]=tk.dataset.to.split(',');tk.classList.add('mv');tk.style.transition='left 1.7s cubic-bezier(.45,0,.2,1),top 1.7s cubic-bezier(.45,0,.2,1)';tk.style.left=x+'px';tk.style.top=y+'px';sfx.whet&&sfx.whet()}
   await tween(from,to,1800,Z*.72);
   const dn=inn.querySelector(`.fl[data-fi="${from}"]`);if(dn&&dn.classList.contains('done')){dn.classList.add('stoning');sfx.shatter&&sfx.shatter()}})()}
 else{if(tk){const [x,y]=tk.dataset.to.split(',');tk.style.left=x+'px';tk.style.top=y+'px'}
  setTimeout(()=>{if(MCAM===C&&cam.isConnected&&!D){C.W=fit();apply(C.u,C.z)}},80)}
 // yalnızca merdivenin uzandığı eksende kaydırma; bırakınca bulunduğun kata döner
 let D=null,back=null;const goBack=ms=>{clearTimeout(back);back=setTimeout(()=>tween(C.u,to,650),ms)};
 cam.addEventListener('pointerdown',e=>{if(e.button>0)return;D={x:e.clientX,y:e.clientY,u:C.u,mv:false,id:e.pointerId};clearTimeout(back)});
 cam.addEventListener('pointermove',e=>{if(!D)return;const dx=(e.clientX-D.x)/stageScale(),dy=(e.clientY-D.y)/stageScaleY();if(!D.mv&&Math.hypot(dx,dy)<8)return;
  if(!D.mv){D.mv=true;cam.classList.add('drag');try{cam.setPointerCapture(D.id)}catch(_){}}
  const along=dx*av[0]+dy*av[1];apply(D.u-along/(step*C.z),C.z)});
 const up=()=>{if(!D)return;const was=D.mv;D=null;cam.classList.remove('drag');if(!was)return;
  const k=e=>{e.preventDefault();e.stopImmediatePropagation()};document.addEventListener('click',k,true);setTimeout(()=>document.removeEventListener('click',k,true),50);goBack(900)};
 cam.addEventListener('pointerup',up);cam.addEventListener('pointercancel',up);
 cam.addEventListener('wheel',e=>{e.preventDefault();clearTimeout(back);const d=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX);apply(C.u+(av[1]<0?-1:1)*d*.004,C.z);goBack(1200)},{passive:false});
 window.addEventListener('resize',()=>{if(MCAM===C&&cam.isConnected){C.W=fit();apply(C.u,C.z)}})}
function flAsk(){const h=MS.scnHero,R=runOf(h),path=pathOf(h),f=R.floor,foe=PATHS[path].foes[f];if(document.querySelector('.flask'))return;
 const o=document.createElement('div');o.className='flask';
 o.innerHTML=`<div class="fb"><div class="fpic" style="background-image:url(&quot;${charPic(foe)}&quot;)"></div><h3>${R.pendEv?'Yol olayı seni bekliyor':`${KAT(path,f)} Kat · ${CHARS[foe].name}`}</h3><p>${R.pendEv?'Savaştan önce yoldaki olaya gitmek istiyor musun?':`${CHARS[foe].name} ile savaşmak istiyor musun?`}</p>
  <div class="fbt"><button class="btn ghost" data-k="no">Vazgeç</button><button class="btn red" data-k="ok">${R.pendEv?'Yol olayına git':'Savaşa Başla'}</button></div></div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b&&e.target!==o)return;e.preventDefault();e.stopPropagation();o.remove();if(b&&b.dataset.k==='ok')menuAct('m-fight');else sfx.click()});
 $('#stage').appendChild(o);sfx.click()}
// Satıg › Kart öner: her kartın desteye katkısı / fiyatı. Ağırlıklar yolculuk simülasyonunda seçilenlerle aynı (araclar/sim/yolculuk.js, w0)
const ONW={fast:.5,pierce:.5,repeat:.5,lethal:1,sh:1.4,plus:.5,heal:1.3,god:.5,ham:3.5,kilic:.42,cekic:3};
const onDeg=(t,v,sp,u)=>(t==='sword'?v+(ONW[sp]||0):t==='shield'?v*ONW.sh+(sp==='plus'?ONW.plus:0):t==='heal'?v*ONW.heal:ONW.ham+v*.3)+(u?ONW.god:0);
function oneriler(h){const r=runOf(h),n=runDeckSize(r),say=t=>r.deck.reduce((x,e)=>x+(e[0]===t?e[3]:0),0),ort=r.deck.reduce((a,e)=>a+e[3]*onDeg(e[0],e[1],e[2],e[4]),0)/n,ks=say('sword'),az=ks/(n+1)<ONW.kilic,cek=say('hammer')<ONW.cekic;
 const L=[...shopCards(h).map((c,k)=>({c,no:'card-'+k})),...shopGods(h).map((c,k)=>({c,no:'god-'+k}))].map(o=>{const d=onDeg(o.c.t,o.c.v,o.c.sp,o.c.u)+(cek&&o.c.t==='hammer'?3:0);return {...o,d,kaz:d-ort,al:r.pts>=o.c.price}})
  .filter(o=>o.kaz>0&&(!az||o.c.t==='sword')).map(o=>({...o,s:o.kaz/o.c.price})).sort((a,b)=>b.al-a.al||b.s-a.s);
 const S=[],tur={};for(const o of L){if(S.length>=3)break;if(!az&&(tur[o.c.t]||0)>=2)continue;tur[o.c.t]=(tur[o.c.t]||0)+1;S.push(o)}
 S.forEach(o=>{const t=o.c.t,y=Math.round((o.d/ort-1)*100);o.ned=az?`Destende kılıç az (${n} kartta ${ks}). Kılıç olmadan rakip düşmez.`:t==='hammer'&&cek?`Destende yalnız ${say('hammer')} çekiç var; kalkanını kurtarmaya yetmez.`:`${t==='sword'?'Güçlü saldırı':t==='shield'?'Sağlam savunma':t==='heal'?'Uzun dayanırsın':'Kalkanın uzun yaşar'}: destendeki ortalama karttan %${Math.max(1,y)} daha yararlı.`});return S}
function kartOner(){const h=MS.scnHero,r=runOf(h),side=CHARS[h].side,S=oneriler(h);document.querySelectorAll('.oner').forEach(e=>e.remove());
 const o=document.createElement('div');o.className='flask oner';o.innerHTML=`<div class="fb"><h3>Sana en yararlı ${S.length>1?S.length+' kart':'kart'}</h3><p>${S.length?`Desten (${runDeckSize(r)} kart) ve kesendeki ${r.pts} ${CUR} incelendi.`:'Desten şimdiden bu kartlardan güçlü. Yarmak\'ını Destem ve Güçlendir bölümünde kullan.'}</p>
  <div class="onl">${S.map((x,i)=>{const c=x.c,cc={id:'on'+i,side,type:c.t,v:c.v,sp:c.sp==='plus'?null:c.sp,plus:c.sp==='plus',u:c.u};DKV[cc.id]=cc;return `<div class="onk">${cardHTML(cc,{size:'small'})}<b>${c.u?UNQ[c.u].name:TNAME[c.t]} ${c.v}${c.sp&&!c.u?' · '+SPNAME[c.sp]:''}</b><em>${x.ned}</em><button class="btn ${x.al?'red':''}" data-k="${x.no}" ${x.al?'':'disabled'}>${x.al?`Al · ${coin(20)} ${c.price}`:`${coin(20)} ${c.price-r.pts} eksik`}</button></div>`}).join('')}</div>
  <div class="fbt"><button class="btn ghost" data-k="no">Kapat</button></div></div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b&&e.target!==o)return;e.preventDefault();e.stopPropagation();if(b&&b.dataset.k!=='no'){menuAct('m-buy-'+b.dataset.k);kartOner()}else{o.remove();sfx.click()}});
 $('#stage').appendChild(o);sfx.click()}
// 1.19.0'dan önce bitirenler: bitirme sayısı destandan okunur (yalnız yolculuğu henüz başlamamış kahramanlarda; süren yol ortasında zorlaşmasın)
function eskiBitirenler(){if(!PROFS||lsGet('evu_win19',0))return;lsSet('evu_win19',1);const L=lsGet('evu_destan',[]);
 for(const h in CHARS){const R=RUN[h];if(!R||R.win||R.floor>0||(R.tries||1)>1)continue;const a=ekIle(CHARS[h].name),n=L.filter(x=>x&&typeof x.t==='string'&&(x.t.startsWith(a+' Göğün dokuz katını')||x.t.startsWith(a+' Yeraltının dokuz katına'))).length;if(n)R.win=n}saveAll()}
// yolu bitirmiş kahramanla yeni yolculuğa başlarken bir kez uyarır
function zorUyar(){eskiBitirenler();const h=MS.scnHero||'erlik',R=runOf(h);if(!R.win||R.uyar||R.floor>0||(R.tries||1)>1||document.querySelector('.flask'))return;R.uyar=1;saveAll();
 const o=document.createElement('div');o.className='flask zoruy';o.innerHTML=`<div class="fb"><div class="fpic" style="background-image:url(&quot;${charPic(h)}&quot;)"></div><h3>Yol artık daha zor</h3><p>${CHARS[h].name} bu yolu ${R.win>1?R.win+' kez':'daha önce'} bitirdi. Rakipler onu tanıyor: bu yolculukta hepsi <b>bir üst zorlukta</b> oynayacak.</p><div class="fbt"><button class="btn red" data-k="ok">Hazırım</button></div></div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b&&e.target!==o)return;e.preventDefault();e.stopPropagation();o.remove();sfx.click()});$('#stage').appendChild(o)}
function scnFit(){const p=document.querySelector('#scnmap .scnside');if(!p)return;p.style.transform='';p.style.top='';
 const S=stageScale(),sr=$('#stage').getBoundingClientRect(),R=e=>{const r=e.getBoundingClientRect();return {l:(r.left-sr.left)/S,t:(r.top-sr.top)/S,r:(r.right-sr.left)/S,b:(r.bottom-sr.top)/S}};
 const pr=R(p),w0=pr.r-pr.l,h0=pr.b-pr.t,right=pr.r;
 const obs=[...document.querySelectorAll('#scnmap>*:not(.scnside):not(#mapfx):not(svg):not(#mcam):not(#map3)')].map(R).filter(o=>o.r>o.l);
 let s=Math.min(1.6,(900-2*24)/h0);
 for(;s>1;s-=.01){const L=right-w0*s-12,T=(900-h0*s)/2;if(!obs.some(o=>o.r>L&&o.l<right&&o.b>T&&o.t<T+h0*s))break}
 s=Math.max(1,s);p.style.transformOrigin='100% 0';p.style.top=((900-h0*s)/2).toFixed(1)+'px';p.style.transform=`scale(${s.toFixed(3)})`}
function mcarInit(){const c=document.querySelector('#mscreen .mcar');if(!c)return;
 const upd=()=>{const cr=c.getBoundingClientRect(),cy=cr.top+cr.height/2,S=stageScaleY();let best=null,bd=1e9;const B=[...c.querySelectorAll('.btn')];
  B.forEach(b=>{const r=b.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-cy)/S;if(d<bd){bd=d;best=b}const k=Math.min(d/320,1);b.style.transform=`scale(${(1-k*.18).toFixed(3)})`;b.style.opacity=(1-k*.6).toFixed(3)});
  B.forEach(b=>b.classList.toggle('mc-on',b===best));const w=c.parentElement;if(w){w.classList.toggle('top',c.scrollTop<4);w.classList.toggle('end',c.scrollTop+c.clientHeight>=c.scrollHeight-4)}};
 c.addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});upd();
}
if(MOBIL){
 // ortada olmayan düğmeye dokununca önce ortaya gelir, ortadakine dokununca açılır
 // ana menüde ekranın herhangi bir yerinde parmakla yukarı/aşağı kaydırınca da menü kayar
 {let SW=null;
  document.addEventListener('touchstart',e=>{SW=null;if(CUR_SCR!=='main'||$('#menu').classList.contains('hidden')||e.touches.length!==1)return;
   const c=document.querySelector('#mscreen .mcar');if(!c||(e.target.closest&&e.target.closest('.mcar,.profbtn,.mktbtn')))return;
   SW={c,y:e.touches[0].clientY,x:e.touches[0].clientX,st:c.scrollTop,on:false}},{passive:true});
  document.addEventListener('touchmove',e=>{if(!SW)return;const dy=e.touches[0].clientY-SW.y;
   if(!SW.on){if(Math.abs(dy)<8||Math.abs(dy)<Math.abs(e.touches[0].clientX-SW.x))return;SW.on=true;SW.c.style.scrollSnapType='none'}
   SW.c.scrollTop=SW.st-dy/stageScaleY()},{passive:true});
  const bit=()=>{if(!SW)return;const s=SW;SW=null;if(!s.on)return;s.c.style.scrollSnapType='';
   const cr=s.c.getBoundingClientRect(),cy=cr.top+cr.height/2;let best=null,bd=1e9;s.c.querySelectorAll('.btn').forEach(b=>{const r=b.getBoundingClientRect(),d=r.top+r.height/2-cy;if(Math.abs(d)<Math.abs(bd)){bd=d;best=b}});
   if(best)s.c.scrollTo({top:s.c.scrollTop+bd/stageScaleY(),behavior:'smooth'});
   // kaydırmanın ardından gelen tıklama bir düğmeyi açmasın
   const k=e=>{e.preventDefault();e.stopImmediatePropagation()};document.addEventListener('click',k,true);setTimeout(()=>document.removeEventListener('click',k,true),350)};
  document.addEventListener('touchend',bit,{passive:true});document.addEventListener('touchcancel',bit,{passive:true});}
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.mcar .btn');if(!b||b.classList.contains('mc-on'))return;e.preventDefault();e.stopImmediatePropagation();
  const c=b.closest('.mcar'),br=b.getBoundingClientRect(),cr=c.getBoundingClientRect();c.scrollTo({top:c.scrollTop+((br.top+br.height/2)-(cr.top+cr.height/2))/stageScaleY(),behavior:'smooth'})},true);
 // ---- APK: el düzenlerken ve kart seçerken el büyür (kartların hepsi görünür kalır), çözümlemede küçülür ----
 let MZ=0,LZ=null,BIG=null; // MZ: 0 normal, 1 el büyük, 2 "Kartları Yaklaştır"
 const mz=()=>{const want=!!(G&&UI&&(UI.mode==='manage'||UI.mode==='play')&&$('#menu').classList.contains('hidden')); // waiter anlık boşalınca el küçülmesin
  if(!want&&BIG)BIG=null;const inB=!!(G&&$('#menu').classList.contains('hidden'));const zm=want?(BIG?2:1):(inB?3:0); // 3: savaşta temel büyütme
  document.documentElement.classList.toggle('mzoom',want);document.documentElement.classList.toggle('mbig',zm===2);
  {const ab=$('#actbar'),yb=ab&&ab.querySelector('.yak');if(want&&!yb&&ab)ab.insertAdjacentHTML('afterbegin','<button class="btn yak" data-act="m-yak">🔍 Kartları Yaklaştır</button>');else if(!want&&yb)yb.remove()}
  const h=document.querySelector('#pbot .hand');if(!h){MZ=zm;return}
  const cards=h.querySelectorAll('.card'),sig=zm+':'+cards.length+':'+h.className;if(h._mz===sig)return;h._mz=sig;
  if(zm&&MZ===zm&&LZ&&LZ.sig===sig){h.style.transition='none';h.style.transformOrigin='0 0';h.style.transform=LZ.tr;return} // el yeniden çizildi: aynı ölçek, sıçrama yok
  const sFix=(MZ===zm&&LZ&&LZ.zm===zm)?LZ.s:null;const anim=MZ!==zm;MZ=zm;
  h.style.transition=anim?'transform .28s ease':'none';
  if(!zm||!cards.length){h.style.transform='';LZ=null;return}
  const old=h.style.transform||(LZ&&LZ.tr)||'';h.style.transition='none';h.style.transform='none';
  const S=stageScale(),SY=stageScaleY(),sr=$('#stage').getBoundingClientRect(),hr=h.getBoundingClientRect();
  // kartların yerleşim kutusu (giriş animasyonları ve dönüşler ölçümü bozmasın diye offset ile)
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;cards.forEach(c=>{let x=0,y=0,n=c;while(n&&n!==h){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}
   if(n!==h){const r=c.getBoundingClientRect();x=(r.left-hr.left)/S;y=(r.top-hr.top)/SY}x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+c.offsetWidth);y1=Math.max(y1,y+c.offsetHeight)});
  const hx=(hr.left-sr.left)/S,hy=(hr.top-sr.top)/SY,bx=hx+x0,by=hy+y0,bw=x1-x0,bh=y1-y0;
  const pb=$('#pbot'),pbt=pb.offsetTop,pbb=pbt+pb.offsetHeight,pl=pb.querySelector('.piles'),hR=hx+h.offsetWidth;
  const plR=pl?(pl.getBoundingClientRect().right-sr.left)/S:hR,plL=pl?plR-pl.offsetWidth*.72:hR;
  const pbl=pb.offsetLeft,pbr=pbl+pb.offsetWidth,rbt=$('#rbot').offsetTop;
  if(zm===2){const yb=$('#yakbar');if(yb){yb.style.left=(pbr-300)+'px';yb.style.top=(pbt+44)+'px'}}
  const Z=zm===2?{l:pbl+14,r:pbr-318,t:rbt+4,b:pbb-6,m:2.7}:zm===1?{l:hx,r:plL-12,t:pbt-6,b:pbb-6,m:1.5}:{l:hx+4,r:hR-4,t:pbt+12,b:pbb-10,m:1.25},s=Math.max(1,Math.min(sFix||Z.m,(Z.r-Z.l)/bw,(Z.b-Z.t)/bh));
  const tx=(Z.l+Z.r)/2-bw*s/2-hx-(bx-hx)*s,ty=(zm===2||zm===3?(Z.t+Z.b)/2+bh*s/2:Z.b)-hy-(by+bh-hy)*s;
  h.style.transform=old;h.offsetWidth;h.style.transition=anim?'transform .28s ease':'none';
  h.style.transformOrigin='0 0';h.style.transform=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(3)})`;LZ={sig,tr:h.style.transform,zm,s}};
 window.__mzNow=mz; // update() ölçümden önce eli hemen büyütsün
 setInterval(mz,150);
 new MutationObserver(mz).observe($('#pbot'),{childList:true,subtree:true});
 new MutationObserver(mz).observe($('#actbar'),{childList:true});
 // Kartları Yaklaştır: el ekranın alt yarısını kaplar; Tamam seçimleri korur, Vazgeç açılıştaki hâline döndürür
 $('#stage').insertAdjacentHTML('beforeend','<div id="yakbg"></div><div id="yakbar"><button class="btn yok" data-act="m-yak-ok">Tamam</button><button class="btn yno" data-act="m-yak-no">Vazgeç</button></div>');
 const snap=()=>UI.mode==='manage'?{m:'manage',v:{...(UI.marks||{})}}:{m:'play',v:[...(UI.playSel||[])]};
 const nextW=async()=>{for(let i=0;i<80&&!waiter;i++)await rawSleep(25);return waiter};
 const send=async a=>{const w=await nextW();if(!w)return false;waiter=null;w(a);await rawSleep(30);return true};
 async function geriAl(s){if(!s||!UI||UI.mode!==s.m)return;
  if(s.m==='manage'){const cur={...(UI.marks||{})};for(const cid of new Set([...Object.keys(cur),...Object.keys(s.v)])){const a=cur[cid],b=s.v[cid];if(a===b)continue;
    const typ=b||a;if(!await send(typ==='reserve'?{cid,btn:'r'}:{cid}))return}}
  else{const cur=UI.playSel||[];for(const cid of cur.filter(x=>!s.v.includes(x)))if(!await send({cid}))return;for(const cid of s.v.filter(x=>!(UI.playSel||[]).includes(x)))if(!await send({cid}))return}}
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act^="m-yak"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();audioInit();sfx.click&&sfx.click();
  const a=b.dataset.act;if(a==='m-yak'){if(waiter&&UI&&(UI.mode==='manage'||UI.mode==='play')){BIG=snap();hideTip();mz()}return}
  const s=BIG;BIG=null;hideTip();mz();if(a==='m-yak-no')geriAl(s)},true);
}

/* ================= AYARLAR ================= */
/* ---------------- açılış ekranı ---------------- */
let SPLASH=null,MAINANIM=true;
function splashStart(){
 const sp=$('#splash');
 const ring=(()=>{let t='';const N=29;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,x=380+Math.cos(a)*330,y=380+Math.sin(a)*330;t+=`<image href="${ART['rn'+String(i).padStart(2,'0')]}" x="${x-19}" y="${y-19}" width="38" height="38" transform="rotate(${a*180/Math.PI+90} ${x} ${y})"/>`}
  let d='';for(let i=0;i<72;i++){const a=i/72*Math.PI*2;d+=`M${380+Math.cos(a)*352} ${380+Math.sin(a)*352}L${380+Math.cos(a)*(i%6?362:372)} ${380+Math.sin(a)*(i%6?362:372)}`}
  return `<svg viewBox="0 0 760 760"><defs><linearGradient id="spg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a3a"/><stop offset=".5" stop-color="#f3d58a"/><stop offset="1" stop-color="#5aa8ff"/></linearGradient></defs>
  <circle cx="380" cy="380" r="372" fill="none" stroke="url(#spg)" stroke-width="3"/><circle cx="380" cy="380" r="300" fill="none" stroke="url(#spg)" stroke-width="1.5" stroke-opacity=".7"/>
  <path d="${d}" stroke="url(#spg)" stroke-width="2"/><g opacity=".8">${t}</g></svg>`})();
 sp.querySelector('.spring').innerHTML=ring;
 sp.querySelector('.spem.e').innerHTML=`<img src="${ART.intro_e}" alt="">`;
 sp.querySelector('.spem.u').innerHTML=`<img src="${ART.intro_u}" alt="">`;
 sp.querySelector('.spflash').insertAdjacentHTML('afterend','<div class="spsmoke">'+Array.from({length:9},(_,i)=>`<i style="--a:${i*40}deg;--d:${(i%3)*.08}s"></i>`).join('')+'</div>');
 ['ring','core','text'].forEach(k=>sp.querySelector('.lg'+k).src=ART['lg_'+k]);
 const sh=sp.querySelector('.lgshine'),mk=['ring','core','text'].map(k=>`url("${ART['lg_'+k]}")`).join(',');sh.style.webkitMaskImage=mk;sh.style.maskImage=mk;
 if(MOBIL){const g=sp.querySelector('.gtx');if(g)g.textContent='Başlamak için dokun'}
 SPLASH={phase:'gate',t0:0,sounded:false,raf:0,done:false,gest:false};
 audioInit();
 if(AC&&AC.state==='running') splashLogo(); else sp.classList.add('gate');
 syncVer();
}
function splashLogo(){
 if(!SPLASH||SPLASH.phase!=='gate')return;SPLASH.phase='logo';
 $('#splash').classList.remove('gate');sfx.logo();
 SPLASH.lt=setTimeout(splashGo,3700);
}
function splashGesture(){
 if(AC&&AC.state==='suspended')AC.resume();
 if(OPT.fsStart&&!document.fullscreenElement){try{document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
 if(!SPLASH||SPLASH.done)return;SPLASH.gest=true;
 if(SPLASH.phase==='gate') splashLogo();
 else if(SPLASH.phase==='logo') splashGo();
 else if(!SPLASH.sounded){SPLASH.sounded=true;sfx.clash()}
}
function splashGo(){
 if(!SPLASH||SPLASH.phase!=='logo')return;clearTimeout(SPLASH.lt);
 const sp=$('#splash');SPLASH.phase='main';SPLASH.t0=performance.now();sp.classList.add('go');
 if(AC&&(AC.state==='running'||SPLASH.gest)){SPLASH.sounded=true;sfx.intro()}
 setTimeout(()=>{if(!SPLASH||SPLASH.done)return;sp.classList.add('shake');setTimeout(()=>sp.classList.remove('shake'),600)},1250);
 const cv=$('#spcv'),ctx=cv.getContext('2d'),ps=[];let burst=false;
 const add=(red,x,y,vx,vy,r,life,dk=.004)=>ps.push({red,x,y,vx,vy,r,life,dk});
 function f(){if(!SPLASH||SPLASH.done)return;const t=performance.now()-SPLASH.t0;ctx.clearRect(0,0,STW,900);
  if(ps.length<220){const k=t<1200?1:3;for(let i=0;i<k;i++){add(true,Math.random()*700,910,Math.random()*1.4-.2,-(1+Math.random()*2.4),1+Math.random()*2.8,1);add(false,900+Math.random()*700,910,-(Math.random()*1.4-.2),-(1+Math.random()*2.4),1+Math.random()*2.8,1)}}
  ctx.globalCompositeOperation='lighter';
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];
   if(p.sp){const px=p.x,py=p.y;p.x+=p.vx;p.y+=p.vy;p.vx*=.955;p.vy=p.vy*.955+.22;p.life-=p.dk;if(p.life<=0||p.y>920){ps.splice(i,1);continue}
    const L=p.life,c=L>.75?'255,250,230':L>.45?'255,200,110':'255,120,40';ctx.globalAlpha=Math.min(1,L*1.3);ctx.strokeStyle=`rgb(${c})`;ctx.shadowColor='rgba(255,140,40,.9)';ctx.shadowBlur=8;ctx.lineWidth=p.r;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(px-p.vx*1.8,py-p.vy*1.8);ctx.lineTo(p.x,p.y);ctx.stroke();continue}
   p.x+=p.vx+Math.sin(p.y/50)*.4;p.y+=p.vy;p.vx*=.985;if(Math.abs(p.vy)>3)p.vy*=.97;p.life-=p.dk;
   if(p.life<=0||p.y<-20){ps.splice(i,1);continue}
   ctx.globalAlpha=Math.min(1,p.life*1.4);ctx.fillStyle=p.red?'#ff7034':'#7cc4ff';ctx.shadowColor=p.red?'#ff3000':'#2a80ff';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}
  ctx.globalCompositeOperation='source-over';
  SPLASH.raf=requestAnimationFrame(f)}
 f();
}
function splashEnd(){
 if(!SPLASH||SPLASH.done)return;audioInit();if(AC&&AC.state==='suspended')AC.resume();
 sfx.start();SPLASH.done=true;const sp=$('#splash');sp.classList.add('out');
 setTimeout(()=>{cancelAnimationFrame(SPLASH.raf);sp.remove();SPLASH=null;syncVer()},850);
 showMenu('main',false);
 if(!PROFS){lsSet('evu_seenver',VERSION);setTimeout(()=>profModal(true),500);return}
 if(!tutDone()) setTimeout(()=>$('#welcome').classList.remove('hidden'),500);
 wnAuto();kismetAuto();notifInit();
}




/* ================= BİLDİRİMLER (yalnızca telefon) ================= */
// Bir sonraki hatırlatmalar her açılışta yeniden planlanır; oyuncu oyuna girdikçe ileri kayar.
function notifSync(){try{if(!MOBIL||!window.EVUAndroid||!EVUAndroid.bildirimPlanla)return;
 if(OPT.notif===false||!PROFS){EVUAndroid.bildirimPlanla('[]');return}
 const now=new Date(),at=(d,h,m=0)=>{const x=new Date(d);x.setHours(h,m,0,0);return x.getTime()},L=[];
 const tmr=new Date(now);tmr.setDate(now.getDate()+1);
 L.push({no:1,zaman:at(tmr,12),baslik:'Günlük görevler yenilendi',metin:'Yeni günlük görevlerin seni bekliyor. Tamamla, ödülleri topla!'});
 const me=new Date(now.getFullYear(),now.getMonth()+1,0);const pre=new Date(me);pre.setDate(me.getDate()-1);const tp=at(pre,19);
 if(tp>now.getTime())L.push({no:2,zaman:tp,baslik:'Sezonun bitmesine 1 gün kaldı',metin:`${seasonName(seasonId())} yarın bitiyor. Dereceni yükseltmek için son şans!`});
 const st=kState();if(!st.done){const t=at(now,20);if(t>now.getTime())L.push({no:3,zaman:t,baslik:'Günlük kısmetin seni bekliyor',metin:`Bugünün ödülünü henüz almadın. ${st.day>1?`${st.day-1} günlük serin bozulmasın!`:'Serine bugün başla!'}`})}
 else L.push({no:3,zaman:at(tmr,20),baslik:'Serin bozulmak üzere',metin:`${st.day} günlük kısmet serin var. Bugün oyuna girip ödülünü almayı unutma!`});
 EVUAndroid.bildirimPlanla(JSON.stringify(L))}catch(e){}}
function notifInit(){if(!MOBIL||!window.EVUAndroid||!EVUAndroid.bildirimIzni)return;
 if(OPT.notif!==false&&!EVUAndroid.bildirimIzni()&&!lsGet('evu_notifask',0)){lsSet('evu_notifask',1);setTimeout(()=>EVUAndroid.bildirimIzniIste(),2500)}notifSync()}
/* ================= MAÇ TEKRARI ================= */
const RP_PLAY='<svg viewBox="0 0 24 24" fill="#2a1606"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
const RP_PAUSE='<svg viewBox="0 0 24 24" fill="#2a1606"><rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/></svg>';
// Maç boyunca tahtanın her değişimi saklanır (değişmeyen taraf önceki kaydı paylaşır); tekrar bunları gerçek sırasıyla, kartlar kayarak ve efektsiz oynatır
function recFrame(){if(RP||!G||FAST||!G.rec||G.endShown||G.turn<1||!G.players)return;try{const L=G.rec,o=L[L.length-1],p=G.players.map((x,i)=>{const q=JSON.stringify(x);return o&&o.p[i]===q?o.p[i]:q}),v=!!G.revealed;
 if(o&&o.t===G.turn&&o.v===v&&o.p.every((q,i)=>q===p[i]))return;if(L.length<2500)L.push({t:G.turn,v,p,ms:Date.now(),ev:G.ev||null,h:G.log[0]||'',l:G.log.slice(0,o?Math.max(0,o.h?G.log.indexOf(o.h):G.log.length):G.log.length)})}catch(e){}}
let RP=null;
function rpOpen(){if(!G||!G.rec||G.rec.length<1||RP)return;RP={real:G,ui:UI,panel:PANEL,i:0,play:true,spd:1,tk:0};
 $('#end').classList.add('hidden');document.documentElement.classList.add('rpon');
 const b=document.createElement('div');b.id='rpl';$('#stage').appendChild(b);
 b.addEventListener('click',e=>{const t=e.target.closest('[data-r]');if(!t)return;e.preventDefault();e.stopPropagation();const k=t.dataset.r;
  if(k==='pp'){RP.play=!RP.play;if(RP.play&&RP.i>=RP.real.rec.length-1)rpShow(0);rpRun()}
  else if(k==='x')rpClose();else if(k==='prev'||k==='next'){rpGun(k==='next'?1:-1);rpRun()}
  else if(k.startsWith('s')){RP.spd=+k.slice(1);rpRun()}});
 const tl=()=>b.querySelector('.rtl');let drag=false,was=false;
 const seek=e=>{const r=tl().getBoundingClientRect(),k=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));rpShow(Math.round(k*(RP.real.rec.length-1)))};
 b.addEventListener('pointerdown',e=>{if(!e.target.closest('.rtl'))return;drag=true;was=RP.play;RP.play=false;RP.tk++;try{b.setPointerCapture(e.pointerId)}catch(_){}seek(e)});
 b.addEventListener('pointermove',e=>{if(drag&&RP)seek(e)});const up=()=>{if(!drag)return;drag=false;if(RP&&was){RP.play=true;rpRun()}};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
 rpShow(0);rpRun()}
// önceki / sonraki günün başı (günün içindeyken geri, önce o günün başına döner)
function rpGun(y){const R=RP.real.rec,bas=[...new Set(R.map(x=>x.t))].map(t=>R.findIndex(x=>x.t===t));const i=y>0?bas.find(x=>x>RP.i):[...bas].reverse().find(x=>x<RP.i-2);rpShow(i==null?(y>0?R.length-1:0):i)}
function rpBar(){const b=$('#rpl');if(!b||!RP)return;const R=RP.real.rec,n=R.length;
 const turns=[...new Set(R.map(x=>x.t))],step=Math.max(1,Math.ceil(turns.length/14));
 const ticks=turns.map((t,j)=>{const i=R.findIndex(x=>x.t===t),x=n>1?i/(n-1)*100:0;return `<div class="tm" style="left:${x}%"></div>${j%step===0?`<div class="tk" style="left:${x}%">${t}</div>`:''}`}).join('');
 b.innerHTML=`<div class="rr"><div class="rst" data-r="prev" title="Önceki gün">‹</div><div class="rbtn" data-r="pp">${RP.play?RP_PAUSE:RP_PLAY}</div><div class="rst" data-r="next" title="Sonraki gün">›</div>
  <div class="rlbl"></div>
  <div class="rspd">${[1,2,4].map(v=>`<button class="${RP.spd===v?'on':''}" data-r="s${v}">${v}x</button>`).join('')}</div><button class="rx" data-r="x">Kapat</button></div>
  <div class="rtl"><div class="tr"></div><div class="fi"></div>${ticks}<div class="kn"></div></div>`;rpTik()}
// oynarken yalnız gösterge güncellenir (düğmeler yeniden kurulursa dokunuşlar kaçar)
function rpTik(){const b=$('#rpl');if(!b||!RP||!b.firstChild)return;const R=RP.real.rec,pc=(R.length>1?RP.i/(R.length-1)*100:0)+'%';b.querySelector('.fi').style.width=pc;b.querySelector('.kn').style.left=pc;b.querySelector('.rlbl').innerHTML=`<b>Gün ${R[RP.i].t}</b> · Maç tekrarı`}
function rpShow(i,ms){if(!RP)return;const R=RP.real.rec;RP.i=Math.max(0,Math.min(R.length-1,i));const f=R[RP.i];
 G=Object.assign({},RP.real,{players:f.p.map(q=>JSON.parse(q)),turn:f.t,revealed:f.v,ev:f.ev,whisp:null,endShown:true,viewer:RP.real.me,log:R.slice(0,RP.i+1).reverse().flatMap(x=>x.l).slice(0,60)});UI={};
 PANEL={title:'Tekrar',text:G.log[0]||'',btns:[]};renderLog();
 if(ms)update(ms/SPD()).catch(()=>{});else{G.players.forEach(p=>DISP[p.idx]=Math.max(0,p.hp));ORIGIN={};render()}rpTik()}
async function rpRun(){const Q=RP;if(!Q)return;const tk=++Q.tk,R=Q.real.rec;if(Q.play&&Q.i>=R.length-1)Q.play=false;rpBar();
 while(RP===Q&&Q.play&&Q.tk===tk){
  if(Q.i>=R.length-1){Q.play=false;rpBar();return}
  const a=R[Q.i],n=R[Q.i+1],dt=Math.max(n.v!==a.v||n.t!==a.t?1000:380,Math.min(1300,n.ms-a.ms));
  await rawSleep(dt/Q.spd);if(RP!==Q||!Q.play||Q.tk!==tk)return;rpShow(Q.i+1,Math.min(420,dt*.85)/Q.spd)}}
function rpClose(){if(!RP)return;G=RP.real;UI=RP.ui;PANEL=RP.panel;RP=null;const b=$('#rpl');if(b)b.remove();G.players.forEach(p=>DISP[p.idx]=Math.max(0,p.hp));
 document.documentElement.classList.remove('rpon');renderLog();render();$('#end').classList.remove('hidden');sfx.click()}
/* ================= GÜNLÜK KISMET (giriş serisi) ================= */
const KISMET=[10,15,20,25,30,40,100]; // tamga
const kDay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const kYest=()=>{const d=new Date();d.setDate(d.getDate()-1);return kDay(d)};
function kState(){const K=lsGet('evu_kismet',{last:null,streak:0,best:0}),t=kDay();
 if(K.last===t)return {K,done:true,day:K.streak,cyc:((K.streak-1)%7)+1,broke:false};
 const cont=K.last===kYest(),day=(cont?K.streak:0)+1;return {K,done:false,day,cyc:((day-1)%7)+1,broke:!cont&&K.streak>0}}
const KCHK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const KLOCK='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#a8916a" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const KCHEST='<svg viewBox="0 0 64 64" width="78" height="78"><rect x="8" y="26" width="48" height="28" rx="3" fill="#7a3f12" stroke="#ffd56a" stroke-width="2.5"/><path d="M8 28c0-12 10-18 24-18s24 6 24 18z" fill="#9a5218" stroke="#ffd56a" stroke-width="2.5"/><rect x="28" y="30" width="8" height="11" rx="1.5" fill="#ffd56a"/><path d="M8 38h48" stroke="#ffd56a" stroke-width="2"/><g fill="#fff3c0"><circle cx="18" cy="14" r="1.6"/><circle cx="47" cy="12" r="1.3"/><circle cx="33" cy="6" r="1.8"/></g></svg>';
function kTrack(st){let h='';for(let d=1;d<=7;d++){const got=d<st.cyc||(st.done&&d===st.cyc),now=!st.done&&d===st.cyc,cls=got?'got':now?'now':'lock';
  if(d<7)h+=`<div class="kd ${cls}"><div class="dn">${d}. GÜN</div><div class="rw">${tmgIc(50)}<b>+${KISMET[d-1]}</b></div>${got?`<div class="ck">${KCHK}</div>`:now?'<div class="bg">BUGÜN</div>':KLOCK}</div>`;
  else h+=`<div class="kd big ${cls}"><div class="rib">BÜYÜK ÖDÜL</div><div class="dn">7. GÜN</div><div class="rw">${ART.sandik_efsanevi?`<img class="ksnd" src="${ART.sandik_efsanevi}" alt="">`:KCHEST}<b>+${KISMET[6]} ${tmgIc(32)}</b></div>${got?`<div class="ck">${KCHK}</div>`:now?'<div class="bg">BUGÜN</div>':KLOCK}</div>`}
 return h}
function kClose(){const o=$('#kismet');if(!o)return;o.classList.add('out');setTimeout(()=>o.remove(),300)}
function kShow(view,msg){let o=$('#kismet');if(!o){o=document.createElement('div');o.id='kismet';$('#stage').appendChild(o);
  o.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.k;
   if(k==='claim')kClaim();else if(k==='close'){sfx.click();kClose()}})}
 const st=kState(),amt=KISMET[st.cyc-1],best=Math.max(st.K.best||0,st.done?st.day:st.day);
 let body;
 if(view==='done')body=`<div class="ktr">${kTrack(st)}</div><div class="kdone">${msg}</div><div class="kbt"><button class="btn" data-k="close">Tamam</button></div>`;
 else body=`<div class="kst"><b>🔥 ${st.day} günlük seri</b><span>· en uzun serin: ${best} gün</span>${st.broke?'<span class="kbr">· bir gün atladığın için serin baştan başladı</span>':''}</div>
  <div class="ktr">${kTrack(st)}</div><div class="kbar"><i style="width:${Math.round(st.cyc/7*100)}%"></i></div>
  <div class="kbt">${st.done?'<button class="btn" data-k="close">Tamam</button>':`<button class="btn" data-k="claim">${tmgIc(30)} +${amt} Tamga al</button>`}</div>
  <div class="knote">Her gün oyuna gir, ödülün büyüsün. Bir gün atlarsan seri baştan başlar · 7. günden sonra ödüller 1. günden yeniden döner, seri sayacı sürer.</div>`;
 o.innerHTML=`<div class="kb"><h1>GÜNLÜK KISMET</h1>${view==='main'?'<div class="ksub">Bugünün ödülü seni bekliyor</div>':''}${body}</div>`;
 if(MOBIL&&typeof mobText==='function')try{mobText(o)}catch(e){}}
function kClaim(){const st=kState();if(st.done)return;const amt=KISMET[st.cyc-1];
 const K=st.K;K.last=kDay();K.streak=st.day;K.best=Math.max(K.best||0,st.day);lsSet('evu_kismet',K);tmgAdd(amt);
 sfx.purse();if(typeof notifSync==='function')notifSync();if(CUR_SCR==='main'&&$('#mscreen .mktbtn b'))$('#mscreen .mktbtn b').textContent=tmgGet().n;
 const son=()=>kShow('done',`${tmgIc(28)} <b>+${amt} Tamga</b> kazandın. Toplam: <b>${tmgGet().n}</b>. Ana sayfadaki <b>Market</b>'te harcayabilirsin.`);
 if(st.cyc===7)sandikAc({tier:'efsanevi',baslik:'Günlük Kısmet',alt:'7. gün ödülü',P:[{k:'tamga',ad:`+${amt} Tamga`,alt:'7 günlük seri tamam'}]},son);else son()}
function kismetAuto(){if(!PROFS||!tutDone())return;const st=kState();if(st.done)return;
 let n=0;const tick=()=>{if(++n>600)return;if($('#wnew')||$('.flask')||!$('#welcome').classList.contains('hidden')||CUR_SCR!=='main'||$('#menu').classList.contains('hidden'))return setTimeout(tick,500);kShow('main');sfx.chime&&sfx.chime()};setTimeout(tick,1200)}
/* ================= YENİ SÜRÜM PENCERESİ VE DEĞİŞİKLİK GÜNLÜĞÜ ================= */
// En yeni sürüm en üstte. Her güncellemede buraya yeni sürümün maddeleri eklenir; oyun açılışta bu sürümün maddelerini bir kez gösterir.
const CHANGELOG=[
 ['1.18.0-beta',['Senaryo baştan dengelendi: yol artık daha uzun ve zor. Öleceksin, güçlenip geri döneceksin; her karakterin yolculuğu birbirine yakın zorlukta.','Senaryoda öldüğün kat bir sonraki gelişinde biraz kolaylaşır: rakip bazı kararlarını daha acemice verir. Katı geçince rakip yine tam gücüne döner.','Asimetrik modda bütün karakterlerin başlangıç sağlığı yeniden ayarlandı. Erlik ve Karşıt daha az, Temir ve Badış daha çok sağlıkla başlıyor.','Satıg\'da kalkanlara artık özellik eklenmiyor; Yarmak\'ın boşa gitmesin.','Senaryo haritasında rakibin sağlığı, zorluğu ve kart gücü yazmıyor. Rakibini savaşarak tanı.','Düzeltme: Efendi Ülgen ve Efendi Erlik\'in kart gücü ayarı maça hiç yansımıyordu.']],
 ['1.17.0-beta',['Kurultay baştan canlandı: açılan bütün kartlar ortada tek destede karılıyor, sonra tepeden birer birer açılıp çözülüyor. Sırayı artık kimse önceden bilmiyor.','Ayarlar › Animasyon hızı\'na “Kapalı” seçeneği geldi. Kart, vuruş ve yetenek animasyonları gösterilmez; yavaş aygıtlarda oyun akıcı olur.','Kart çekerken yaşanan takılmalar büyük ölçüde giderildi.','Karaş\'ın Haraç yeteneği artık kılıcı ıskartaya değil oyun dışına gönderiyor.','Karanlık Ordu\'da Karaş\'ın kendi kartındaki yılanlı kılıç, Kalkan Duvarı\'nda kalkan kartındaki kalkan çıkıyor.','Gün olayları artık açık geliyor. İstersen mod ekranından kapatırsın, seçimin hatırlanır.','Düzeltme: maç bitince sonuç ekranının açılmaması ve ekranda yalnız “Detay” düğmesinin kalması.','Düzeltme: kart dönerken arkasındaki tanrı simgesi kaybolmuyor. Tengri\'nin Günü\'nde olay rozetleri küçüldü.','Temir, Karakuş ve Mergen\'in zafer sahnesi ortalandı. Boy Savaşı ve Göç Çağı alanları sadeleşti.']],
 ['1.16.1-beta',['Albastının Fısıltısı\'nda artık önce olay duyuruluyor, rakibin kartları ondan sonra görünüyor.','Maçı izlerken geri tuşu ana menüye atmıyor, zafer ekranına dönüyor. Maçı istediğin kadar yeniden izleyebilirsin.','Tanrı kartları açılırken altın renkli düz zemin yerine kart arkası görünüyor.','Gök dünyasındaki koşan atlar kaldırıldı.']],
 ['1.16.0-beta',['Yedi yeni üç boyutlu dünya geldi. Gök: karlı dağlar, ırmak ve kartallar. Yeraltı: lav nehri ve püsküren yanardağ. Tengri\'nin Günü, Yalın Kılıç, Kurultay, Ak Kayın ve Boy Savaşı da artık kendi dünyasında oynanıyor.','Senaryoda göğün bütün katları dağlarda ve ovada, yeraltının bütün katları lavların arasında geçiyor. Standart ve asimetrik maçlarda bu iki dünyadan biri rastgele geliyor.','Bütün dünyalarda gün dönüyor: şafak, öğle, akşam ve gece. Işık, gökyüzü ve gölgeler buna göre değişiyor.','Gün Olayları artık havayı değiştiriyor: Boran\'da kar savruluyor, Bereket Yağmuru\'nda yağmur yağıyor, Yer Sarsıntısı\'nda yer titreyip taş düşüyor, Kan Ayı\'nda her yer kızarıyor. 12 olayın hepsinin kendi havası var.','12 Gün Olayı\'nın yeni simgeleri geldi.','Açık renkli arka planlar kısıldı ve kenarları karartıldı; gözü daha az yoruyor.']],
 ['1.15.0-beta',['Her çağın artık kendi üç boyutlu dünyası var. Kara Çağ: tutulan güneşin önünde Erlik\'in kalesi, mor yarıklar ve şimşek. Demir Çağı: lav ırmağı, tüten ocaklar ve dev bir çekiç. Ak Çağ: altın yapraklı Ak Kayın, ırmak ve yüzen adalar. Göç Çağı: kar altında çadırlar, tuğlar ve yürüyen göç kervanı. Gün Olayları\'nda çağ seçince ya da Çağlar Seferi\'nde görünür.','Kılıç, kalkan, çekiç ve şifa artık kartın üstündeki çizimin kendisi: silah karttan üç boyutlu çıkar, çevresinde Göktürk harfli halka döner.','Özellikli kartların, tanrı kartlarının ve market kartlarının hepsinin kendi efekti var: Zehirli Diş zehir saçar, Kor Kılıcı yanar, Yada Taşı şimşek çakar…','(+) kalkanlar birleşirken araya altın zincirler fırlar, iki kalkanı çekip kenetler.','(+) kalkan kartları artık kendi zincirli resmiyle görünür.','Düzeltme: Oynamak için seçtiğin kartı Kartal Gözü ile ıskartaya atınca oyun artık takılmıyor.']],
 ['1.14.0-beta',['Dereceli lig rozetleri yenilendi: Bronz kurt, Gümüş geyik, Altın kartal, Platin pars, Elmas ejder ve taçlı Efsanevi. Derece atlayınca yeni rozetin üç boyutlu madalyonu dönerek geliyor, kaçıncı seviyede olduğun alttaki levhada yazıyor.','Bütün tanrıların zafer videosu geldi: maçı kim kazanırsa onun sahnesi oynuyor.','Efendi Erlik ve Efendi Ülgen ile savaşmadan önce tahtlarından kalkıp sana meydan okuyorlar.']],
 ['1.13.0-beta',['Kalkan, şifa ve çekiç de artık üç boyutlu: kalkan karttan çıkıp yerine oturuyor, kalp atarak portrene akıyor, çekiç kalkanına inip saplı kılıçları havaya savuruyor.','Maç tekrarı baştan yapıldı: kareler yerine maçın gerçek akışını izliyorsun, kartlar çekilip oynanıyor ve sağlık düşüyor. Efektler kapalı, hız 1x, 2x ya da 4x. Oklar önceki ve sonraki güne götürür.','Tekrar düğmeleri sağ panele taşındı; elini ve sağlığını artık örtmüyor.','Büyütülen kart eğilince arkasında kalan boş gölge kaldırıldı; parıltı artık kartla birlikte dönüyor.','Mağlubiyet ekranında da kazananın zafer videosu oynuyor.','Dolunay\'ın parlaklığı ve kül göktaşlarının görünümü düzeltildi.']],
 ['1.12.0-beta',['Ödül sandıkları geldi! Her gün ilk 3 dereceli galibiyetin birer sandık verir: Sıradan, Ender, Destansı ya da Efsanevi. İçinden Yarmak, Tamga, kart arkası, yetenek, tanrı kart seti ve karakter parçası çıkabilir. 4 parça bir karakteri açar.','Market\'e 6 yeni kart eklendi: Kurt Dişi, Turna Tüyü, Bengü Taş, Yada Taşı, Ayna Kalkan ve Kün-Ay Kılıcı. Her değer ayrı satılır. Bunlar özel kart sayılır.','Yeni kartları büyütüp yana yatır: kılıç, kalkan ya da taş önde durur, arkası derinlikle kayar. Artık bütün kartlar büyütülünce yatırılabiliyor.','36 tanrı yeteneğinin hepsi gerçek üç boyutlu efektle oynuyor.','Kılıç vuruşunda kılıç karttan çıkıp saplanıyor. Kırılan kalkan çatlayıp parçalanıyor. Kartlar havada dönerek açılıyor.','Senaryo haritası üç boyutlu: göğe dağın çevresinden tırmanıyor, yeraltına kulenin çevresinden iniyorsun. Parmağınla kaydırıp bütün katlara bak.','Derece atlayınca yeni amblemin dönerek geliyor. Günlük Kısmet\'in 7. gününde sandık açılıyor. Market\'te kart arkalarını ve Tamga\'yı elinde çevirebilirsin.','Tanrı kart setlerinin Tamga fiyatı artık karaktere göre değişiyor.']],
 ['1.11.0-beta',['Savaş alanı artık yüksekte: altta dibinden lav akan derin bir uçurum, üstte bulut denizinden çıkan karlı zirveler var. Fareyi oynatınca manzara derinlikle kayıyor, kartlar yerin üstünde süzülüyor.','Her tanrı yeteneğinin kendi efekti var: Yarasa Sürüsü\'nde yarasalar uçuyor, Kusursuz Atış\'ta oklar yağıyor, Ters Esinti\'de rüzgâr dönüyor. 36 yeteneğin hepsi farklı.','Yetenek afişi, efekti kapatmasın diye yeteneği kullananın tarafında çıkıyor.','Pura ve Karşıt\'ın portrelerine mavi rünlü isim levhası eklendi.']],
 ['1.10.1-beta',['Savaş alanı baştan yapıldı ve gerçekten hareket ediyor: yeraltında lav nehri akıyor, gökte bulutlar kayıyor, karlı dağların ardında güneş doğup batıyor, gece ay yükseliyor. Gök altta kalınca manzara göle yansıyor.','Portrelerdeki çatlaklar kaldırıldı; sağlık azalınca ekran kenarı yine kızarıyor.','Kart arkalarındaki tanrı simgeleri halkanın tam ortasına alındı.']],
 ['1.10.0-beta',['Savaş alanı canlandı: üstünde dağlar ve gökyüzü, altında çatlaklarından lav akan yeraltı var.','Gün gerçekten dönüyor: elini düzenlerken şafak, kart oynarken öğle, kartlar açılınca akşam, kılıçlar çarpışırken gece.','Kılıç vuruşları yenilendi: iz, kıvılcım, kopan parçalar ve büyük hasar sayısı.','Sağlığın 10\'un altına inince portren çatlıyor, ekranın kenarı kızarıyor.','Deste kart sayısına göre kalınlaşıyor; çekilen ve oynanan kartlar arkasında ışık izi bırakıyor.','Tanrı kartları büyütülünce parmağınla (bilgisayarda fareyle) eğilip parlıyor; maçta açılınca da parıldıyor.','Sezon ve derece kart arkaları canlı: kar yağıyor, kor yükseliyor, yıldız kayıyor.','Maç sonu ekranı baştan yapıldı: kazanan tanrının büyük resmi ve uçan Yarmak. Grafik ve ayrıntılar Detay düğmesinde.','Çevrimiçi maça girerken satın aldığın yeteneklerden hangilerini götüreceğini seçiyorsun: kendi yeteneklerinle birlikte en fazla 5 farklı yetenek. Her yetenek maçta kendi hakkı kadar kullanılır.','Zaten sahip olduğun yetenekler Market\'te artık satılmıyor; daha önce aldıysan Tamga\'n geri verildi.']],
 ['1.9.0-beta',['Kart arkaları geldi! Her sezonun kendi Yeraltı ve Gök kart arkası var. Sezonda o tarafla en az 1 çevrimiçi maç kazan; yeni sezon başlarken ayın kart arkası senin olsun.','Platin, Elmas ve Efsanevi derecelerin özel kart arkaları var. Satılmaz, sezonu o derecede bitirip kazanırsın.','Çevrimiçi › Profil: Yeraltı ve Gök kart arkanı ayrı ayrı seç. Ortadaki simge, oynadığın tanrıya göre değişir. Rakiplerin de kendi kart arkalarını kullanıyor.','Standart kart arkaları yenilendi. Sezon kart arkaları Market\'te de var.','Market\'teki yetenekler artık çevrimiçi maçlar için: seçtiğin karakterle hazır olur, bir kez kullanınca biter. Fiyatlar güncellendi.','Ak Kayın: her dal Yarmak biriktirir. "Tırmanışı bırak" dersen kahramanının senaryo kesesine geçer; kaybedersen yanar.','Boy Savaşı: her galibiyet, yiğidinin senaryo kesesine Yarmak koyar.','Yeni ödül, bildirim ve öğretici sesleri.']],
 ['1.8.0-beta',['Market açıldı! Ana sayfanın sağ üst köşesinden gir: Tamga ile karakterleri, tanrı kartlarını ve yetenekleri kalıcı olarak aç. Eski sezonların kart arkaları da yakında burada.','Günlük Kısmet artık Tamga veriyor; 7. günün ödülü 100 Tamga.','Çevrimiçi deste düzenleme ekranı baştan yapıldı: solda bütün kartlar ve süzgeçler, sağda desten. Destenin neden hazır olmadığı yazıyor; Değiştir düğmesi yalnızca uygun kartları gösteriyor.','Ak Kayın üç boyutlu bir ağaç oldu: dal dal tırmanıyorsun, ağacı parmağınla çevirebilirsin. Katların adı artık "dal".','Senaryoda rakiplerin de yetenekleri var ve bunları uygun zamanda kullanıyorlar. İlk 2 kat Normal, 3–6. katlar Zor, 7–9. katlar Efsanevi.','Tekrar saldırı cana isabet ederse artık +2 hasar verir.','Satıg: kalkan delen kartın değerini 8 Yarmak\'a düşürebilir, Ölümcül özelliğini kartın değerine göre değişen fiyatla silebilirsin.','Zafer ve yenilgide yalnızca kendi müziğimiz çalar. Çağlar\'daki zorluk adları ve telefonda maç sonu yazılarının düğmelerin altına girmesi düzeltildi.']],
 ['1.7.0-beta',['Zorluk seviyeleri yenilendi: eski Kolay kalktı; Kolay, Normal, Zor ve yepyeni Efsanevi var.','Zor artık eli düzenlerken ve yetenek kullanırken de olasılık hesaplar: hangi kartı atacağını, hangi yeteneği ne zaman kullanacağını oyunu ileri oynatarak dener.','Efsanevi: Zor\'un yaptığı her şeyi daha çok seçenekle, daha çok denemeyle ve bir gün daha ileriye bakarak yapar. En zorlu rakip.','Ayarlar penceresinin sağ üst köşesinde hata bildirme simgesi.','Kurtarılan tanrı konuşurken Dede Korkut artık sözünü kesmiyor; başarımı konuşma bitince duyuruyor.']],
 ['1.6.0-beta',['Sağ panelde maçın kaçıncı günü olduğu yeniden görünüyor.','Senaryoda 4 ya da daha fazla yeteneğin varsa portrenin yanında 2 tanesi ve "Tümü" düğmesi durur; Tümü\'ne basınca bütün yeteneklerin açıklamalarıyla listelenir, kullanmak istediğinin simgesine basılı tutarsın.','Senaryo zorluğu: ilk 2 kat Normal, 3–6. katlar Zor, son 3 kat Efsanevi.','Dereceli rakipler artık derecene göre farklı zorluklarda gelir; Efsanevi derecede hepsi Efsanevi.','Ayarlar › Varsayılan zorluk listesine Efsanevi eklendi.','Telefonda büyütülen kartta Iskarta düğmesi gri, Rezerve düğmesi mor.','Telefonda rakibin kılıçlarının sırasını seçerken dokunduğun kılıç, açıklamasıyla birlikte büyür; düğmeleri örtmez.']],
 ['1.5.0-beta',['Ayarlar › Genel › Hata bildir: bir hata ya da öneriyi oyunun içinden doğrudan geliştiriciye gönderebilirsin. E-posta yazmak isteğe bağlı; istersen sürüm ve cihaz bilgisi de eklenir.','Telefonda büyütülen kartta düğmeler: elini düzenlerken Iskarta ve Rezerve, kart oynarken Oyna (ya da Geri al).','Yeteneğe basılı tutunca beliren mavi kare kaldırıldı.','Göğün 4. katında Katay, Yeraltının katında Kiştey artık "fazladan sağlıkla başlar" diye anlatılıyor (değer seçtiğin kahramana göre değişir).']],
 ['1.4.3-beta',['Tur yerine artık gün diyoruz: savaşlar gün gün ilerler (Gün 1, Gün olayları, "bugün" etkileri). Destandaki eski kayıtlar da "…günde" diye görünür.','Yeteneği oynamak için onay penceresi kalktı: yeteneğe dokununca açıklaması açılır, düğmeye basılı tutunca çevresinde bir çember dolar; çember tamamlanınca yetenek uygulanır. Erken bırakırsan bir şey olmaz.','Tengri\'nin Günü artık günden güne bir Yeraltı bir Gök tarafını verir; kahraman o tarafın içinden rastgele seçilir.']],
 ['1.4.2-beta',['Senaryo dengesi yeniden yapıldı: 18 kahramanın her biriyle 100 tam yolculuk (toplam 1800) simüle edildi. Rakiplerin sağlığı seçilen kahramana göre ayarlandı; her kahraman 9 katı ortalama 6–8 denemede bitiriyor.']],
 ['1.4.1-beta',['Senaryoda Efendi Erlik ve Efendi Ülgen artık Efsanevi seviyede oynuyor; sağlıkları buna göre yeniden ayarlandı.','Senaryo dengesi: 18 kahramanın hepsiyle simülasyon yapıldı, kahramanlar arasındaki zorluk farkı yarıdan fazla azaltıldı.','Sıranın kimde olduğu artık ekran kenarındaki kızıl / mavi ışıkla açıkça görünüyor.','Efsanevi rakiple oynarken (özellikle Yalın Kılıç modunda) panelin "savunuyor" yazısında takılıp oyunun donması düzeltildi; rakip düşünürken arka planda ses çalması da giderildi.']],
 ['1.4.0-beta',['Yeni zorluk seviyesi: Efsanevi. Rakip her hamlesini oyunu birkaç tur ileri oynayarak dener ve en iyisini seçer; Zor seviyeye karşı yaklaşık %61 kazanıyor.','Asimetrik modda tanrılar artık farklı sağlıklarla (28–34) başlıyor. 162.000 maçlık simülasyonla her tanrının kazanma oranı %48,6–51,4 aralığına getirildi. Sağlık yine en fazla 39 olabilir.','Karakter seçiminde asimetrik modda her tanrının başlangıç sağlığı görünür.']],
 ['1.3.1-beta',['Senaryo haritasında merdiven artık yalnızca kendi yönünde kaydırılır.','Büyüteç etkisi: kameranın baktığı basamak büyür, uzaklaşanlar küçülür; bulunduğun kat en büyük görünür.','Kahraman jetonu her zaman basamakların önünde görünür.']],
 ['1.3.0-beta',['Günlük kısmet: her gün oyuna ilk girişte ödül. Seri büyüdükçe ödül artar, 7. gün büyük ödül; ödülü istediğin açık tanrının kesesine verirsin.','Maç tekrarı: maç sonunda "Maçı izle" ile son maçı tur tur yeniden izle; oynat/duraklat, 1x / 1,5x / 2x hız ve zaman çubuğu.','Senaryo haritasında kamera yolculuğu: merdiven büyüdü, kat geçince kamera yeni kata kayar; sürükleyerek diğer katlara bakabilirsin.','Yenilen tanrılar haritada taş büste dönüşür.','Haritada sıradaki tanrıya dokununca savaşa girmek isteyip istemediğin sorulur.','Kalkan çatlakları: kalkan kırılmaya yaklaştıkça çatlar, son aşamada titrer.','Sağlığın 8 ve altına inince ekran kenarında kızıl nabız ve kalp sesi.','Sıra kimdeyse arka plan o tarafın rengine (kızıl / mavi) bürünür; rakip düşünürken portresinin çevresinde rün çemberi döner.','O tur oynanırsa boşa gidecek kartlar (hedefsiz Çekiç, sağlığın tamken Şifa) soluk görünür.','Kat geçme başlığında Yarmak artık simgeyle gösterilir.','Telefonda bildirimler: günlük görevler, sezon sonu ve günlük kısmet hatırlatmaları (Ayarlar\'dan kapatılabilir).','Satıg yetenek filtresi sadeleşti: Saldırı, Savunma, Diğer.']],
 ['1.2.15-beta',['Her güncellemeden sonra oyun ilk açıldığında bu sürümün yenilikleri bu pencerede gösterilir.','Değişiklik Günlüğü düğmesiyle bugüne kadarki bütün sürümlerin değişiklikleri görülebilir.','Satıg\'da filtreler: Kartlar ve Destem sekmelerinde Kılıç, Kalkan, Şifa ve Çekiç; kılıçlarda Hızlı saldırı ve Tekrar saldırı alt filtresi.','Yetenekler sekmesinde Saldırı, Savunma ve Diğer filtreleri.','Kurallar kitabına eksiye inerek kazanılan maçın ½ galibiyet + ½ beraberlik sayıldığı eklendi.']],
 ['1.2.14-beta',['Android uygulama simgesi yenilendi: Erlik ile Ülgen\'in ikiye bölünmüş portresi.']],
 ['1.2.13-beta',['Android uygulama simgesinin çevresindeki beyaz çerçeve kaldırıldı; simge artık şeklin tamamını kaplıyor.']],
 ['1.2.12-beta',['Açılış ekranında iki amblem çarpıştıktan sonraki havai fişek patlaması kaldırıldı.','Başla düğmesi iki kat büyüdü ve yeri yeniden ayarlandı.']],
 ['1.2.11-beta',['Satıg\'da büyütülen kartın düğmeleri açıklamanın altına, ortaya taşındı.','Rün yazı tipine rakamlar eklendi.','Telefonda rezerve destesine tek dokunuş kartları büyütür; rezerveden kart almak için büyütülmüş görünüm kullanılır.']],
 ['1.2.10-beta',['Maç sonu ekranındaki Satıg düğmelerine Satıg simgesi eklendi.','Satıg\'da büyütülen kartın altında büyük, kare düğmeler.','Çıkar düğmesi fiyatı gösterir ve kart çıkarmadan önce onay sorar.','Özellik ekleme penceresinde kart büyük gösterilir; pencere boşluğa dokunarak kapanır.']],
 ['1.2.9-beta',['Telefonda maç sonu düğmeleri büyüdü ve sağa alındı.','Kart çekerken bazı animasyonların tekrar etmesi düzeltildi.','Telefonda Satıg\'da bir karta dokununca kart büyüyerek açılır.']],
 ['1.2.8-beta',['Yabancı Tanrı başarımı artık yalnızca kilidi açılmış bir tanrıyla kazanılır.']],
 ['1.2.7-beta',['Can farkıyla biten maçlar yarım galibiyet, yarım beraberlik sayılır; ELO da buna göre hesaplanır.','Beraberlik başarımlarına yeni seviyeler: Kefeler Eşit ve Terazinin Ustası.','Telefonda internet bağlantısı denetimi iyileştirildi.']],
 ['1.2.6-beta',['Faz başlıkları oyun sahasının tam ortasında belirir; uzun başlıklar ekrandan ve panelden taşmaz.']],
 ['1.2.5-beta',['Yeni seslendirmeler eklendi.','Faz başlıkları ortalandı.']],
 ['1.2.4-beta',['Öğreticiye telefon için ipuçları ve seslendirmeler eklendi.','Yalın Kılıç adı ve Kılıç Çeken başarımı.','Ak Kayın moduna hayat ağacı simgesi.']],
 ['1.2.3-beta',['Telefonda rezerve destesine basılı tutunca kartlar büyür.','Tanrılar konuşurken müzik yarıya kısılır.','Özel modların yeni adları: Tengri\'nin Günü ve Ak Kayın.']],
 ['1.2.2-beta',['Sezon çerçeveleri: rakiplerin 11 sezonluk geçmişi; sezon sonunda ulaşılan derecenin altındaki çerçeveler de birlikte kazanılır.','Profil kartında çerçeveler derece adlarıyla gösterilir.']],
 ['1.2.1-beta',['Profil kartında uzun listeler için kaydırma ipucu.']],
 ['1.2.0-beta',['Çevrimiçi modda büyük güncelleme: Türk ay adlarıyla sezonlar, sezon çerçeveleri, unvanlar ve rozetler.','Günlük ve haftalık görevler, tanrı ustalığı ve sıralama tablosu.','Profil kartı, maç geçmişi ve rövanş.','En yüksek derece: Efsanevi.']],
 ['1.1.6-beta',['Maçta oyuncu adları ve çevrimiçi ELO puanı gösterilir.']],
 ['1.1.5-beta',['Çevrimiçi deste düzenleme: kendi tanrının ve kurtardığın tanrıların kartlarıyla deste kurabilirsin.','Rakipler ifadelere karşılık verir.','Varsayılan müzik sesi kısıldı.']],
 ['1.1.4-beta',['Çevrimiçi ifadeler: Bol şans, İyi hamle, Hay aksi!, İyi oyundu, Sağ ol! Her tanrı kendi sesi ve tarzıyla söyler.','Elin dolduğunda uyarı çıkar.']],
 ['1.1.3-beta',['Telefonda kart görselleri önceden yüklenir; oyun daha akıcı.','Sinematik başlık yazılarının görünümü düzeltildi.']],
 ['1.1.2-beta',['Telefonda dokunuşlarda hafif, sağlığına inen darbelerde güçlü titreşim.']],
 ['1.1.1-beta',['Telefonda yetenek simgeleri.','Kendi sesi olan videolarda fon müziği susar; video sahneden kısa kalırsa ağır çekime geçer.']],
 ['1.1.0-beta',['Telefonda oyun sahnesi ekranın oranına göre genişler.','Telefonda kart penceresi, istatistik sekmeleri, Satıg ve karakter ızgarası yenilendi.','Kurallar, Destan ve tur olaylarında parmakla sayfa çevirme.']],
 ['1.0.9-beta',['Telefonda senaryo haritasında simgeli Satıg ve Savaş düğmeleri.']],
 ['1.0.8-beta',['Telefonda senaryo haritasındaki sıradaki rakip çerçevesi büyüdü.']],
 ['1.0.7-beta',['Telefonda Geri düğmesi sol üstte ok oldu; zorluk seçimi sağ üste taşındı.']],
 ['1.0.6-beta',['Telefonda Kartları Yaklaştır düğmesi.','Tur olayları sayfa sayfa seçilir; Kurallar kitabı telefona uyarlandı.']],
 ['1.0.5-beta',['Telefonda menü düğmeleri ve tur olayı seçimi büyütüldü.']],
 ['1.0.4-beta',['Telefonda titreşim ayarı.','Ana menüde ekranın her yerinden kaydırma; karakter seçiminde oklar.']],
 ['1.0.3-beta',['Telefon düzeni: dikey kaydırmalı ana menü, kartlara bir dokunuşla bilgi, iki dokunuşla seçim, basılı tutarak rezerve.','Öğretici telefona uyarlandı.']],
 ['1.0.2-beta',['Android (APK) sürümü yayında.','Kayıt dosyası telefonda İndirilenler klasörüne kaydedilir.']],
 ['1.0.1-beta',['Kut Bitig ve Kurallar kitaplarında el yazısı.','Senaryo haritasında kat geçiş videoları.']],
 ['1.0.0-beta',['İlk beta sürümü: tek dosyalık Windows uygulaması; video, müzik ve sesler içinde.']],
];
function wnClose(){const o=$('#wnew');if(!o)return;sfx.click();o.classList.add('out');setTimeout(()=>o.remove(),300)}
function wnShow(all){const old=$('#wnew');if(old)old.remove();
 const cur=CHANGELOG.find(c=>c[0]===VERSION);if(!all&&!cur)return;
 const li=L=>`<ul>${L.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
 const body=all?CHANGELOG.map(([v,L])=>`<div class="wnver${v===VERSION?' cur':''}">${v}${v===VERSION?' <small>bu sürüm</small>':''}</div>${li(L)}`).join(''):li(cur[1]);
 const o=document.createElement('div');o.id='wnew';
 o.innerHTML=`<div class="wnb"><h2 class="gold">${all?'Değişiklik Günlüğü':'Bu Sürümde Neler Var?'}</h2><div class="wnv">${all?'TÜM SÜRÜMLER':'SÜRÜM '+VERSION}</div>
  <div class="wnl">${body}</div><div class="wnbt">${all?'<button class="btn ghost" data-act="wn-back">Bu sürüm</button>':'<button class="btn ghost" data-act="wn-all">Değişiklik Günlüğü</button>'}<button class="btn" data-act="wn-ok">Tamam</button></div></div>`;
 o.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b){if(e.target===o)wnClose();return}e.preventDefault();e.stopPropagation();
  const a=b.dataset.act;if(a==='wn-ok')wnClose();else if(a==='wn-all'){sfx.click();wnShow(true)}else if(a==='wn-back'){sfx.click();wnShow(false)}});
 $('#stage').appendChild(o);if(MOBIL&&typeof mobText==='function')try{mobText(o)}catch(e){}}
// açılışta bir kez: oyuncu bu sürümü daha önce görmediyse (ilk kez kuranlara gösterilmez)
function wnAuto(){const seen=lsGet('evu_seenver',null);lsSet('evu_seenver',VERSION);if(seen===VERSION)return;
 if(!PROFS||!tutDone())return;setTimeout(()=>{if(!$('#wnew'))wnShow(false)},700)}
document.addEventListener('keydown',e=>{if(SPLASH&&!SPLASH.done&&(e.key==='Enter'||e.key===' '||e.key==='Escape')){e.preventDefault();audioInit();if(SPLASH.phase!=='main')splashGesture();else splashEnd()}});
/* ---------------- sıfırlama ---------------- */
let RSCTX=null;
function resetAsk(k){
 RSCTX=$('#rules').classList.contains('hidden')?'menu':'game';
 const t=k==='ach'?['Başarımları sıfırla','Tüm başarımların ve istatistiklerin (oyun sayısı, galibiyetler, seriler, rekorlar) silinecek. Kayıtlı oyunlar, senaryo ilerlemesi ve ayarlar etkilenmez.']
  :['Senaryo ilerlemesini sıfırla','Her iki yoldaki kat ilerlemen silinecek ve senaryoda açılan karakterler yeniden kilitlenecek. Başarımlar, istatistikler ve kayıtlı oyunlar etkilenmez.'];
 rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;max-width:620px;margin:auto">
  <h2 class="gold">${t[0]}</h2><p style="font-size:17px">${t[1]}</p><p style="font-size:16px;opacity:.9"><b>Bu işlem geri alınamaz.</b> Emin misin?</p>
  <div class="vbtns"><button class="btn red" data-act="rsy-${k}">Evet, sıfırla</button><button class="btn ghost" data-act="rs-no">Vazgeç</button></div></div>`;
 $('#rules').classList.remove('hidden');
}
function resetDo(k){
 if(k==='ach'){ACHS={};Object.keys(STATS).forEach(x=>{const v=STATS[x];STATS[x]=typeof v==='number'?0:Array.isArray(v)?[]:(v&&typeof v==='object')?Object.fromEntries(Object.keys(v).map(y=>[y,typeof v[y]==='number'?0:v[y]])):v});STATS.byChar={}}
 else {PROG={sky:{floor:0,done:0},under:{floor:0,done:0}};RUN={};for(const g of Object.keys(GUIDES))try{localStorage.removeItem('evu_gd3_'+g)}catch(e){}try{localStorage.removeItem('evu_introh');localStorage.removeItem('evu_intro')}catch(e){}}
 saveAll();sfx.shatter();resetBack(k==='ach'?'Başarımlar ve istatistikler sıfırlandı.':'Senaryo ilerlemesi sıfırlandı.');
}
function resetBack(msg){
 if(RSCTX==='game') showOpts(); else {$('#rules').classList.add('hidden');showMenu('settings',false)}
 if(msg){const b=document.createElement('div');b.className='rsmsg';b.textContent='✔ '+msg;b.style.cssText='position:absolute;left:50%;top:40px;transform:translateX(-50%);z-index:3600;background:rgba(20,14,8,.95);border:1px solid #c9a24a;border-radius:10px;padding:10px 22px;font-size:17px;color:#f3d58a;box-shadow:0 6px 24px #000a';$('#stage').appendChild(b);setTimeout(()=>b.remove(),2600)}
}
function optsHTML(){
 const seg=(k,vals)=>`<div class="seg">${vals.map(([v,l])=>`<button class="${OPT[k]===v?'on':''}" data-act="o-${k}-${v}">${l}</button>`).join('')}</div>`;
 const tile=(l,c,d='',wide)=>`<div class="otile${wide?' wide':''}"><b>${l}</b>${d?`<span>${d}</span>`:''}<div class="oc">${c}</div></div>`;
 const sb='min-width:0;padding:7px 14px;font-size:14px';
 const rng=k=>`<input type="range" min="0" max="1" step=".05" value="${OPT[k]}" data-opt="${k}">`;
 const I=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
 const TABS=[['genel','Genel',I('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>')],
  ['ses','Ses',I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>')],
  ['goruntu','Görüntü',I('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>')],
  ['erisim','Erişilebilirlik ve dil',I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>')],
  ['kayit','Kayıt',I('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>')]];
 const tab=TABS.some(t=>t[0]===OPT.tab)?OPT.tab:'genel';
 const evs=OPT.evFix||EVENTS.map(e=>e.key);
 let body='';
 if(tab==='genel') body=
  tile('Varsayılan zorluk',seg('defDiff',[['ask','Son seçilen'],['normal','Kolay'],['hard','Normal'],['legend','Zor'],['myth','Efsanevi']]),'Tek oyunculu maçta karakter ekranında başlangıçta seçili gelen zorluk. Maçtan önce oklarla değiştirebilirsin.',1)+
  tile('Savunma',seg('autoDef',[['ask','Sor'],['auto','Otomatik'],['manual','Elle']]),'Rakibin kılıçlarını her seferinde sor, hep otomatik karşıla ya da hep elle seç.')+
  tile('Oynamadan önce onay',seg('confirmPlay',[[false,'Kapalı'],[true,'Açık']]),'Kartları kapalı oynamadan önce bir kez daha sorar.')+
  tile('Gün olayları',seg('defEv',[['ask','Her seferinde sor'],['on','Açık'],['off','Kapalı']]),'Yeni maçlarda gün olayları. Açık seçilince hangi olayların yaşanacağını aşağıdan sabitle.',1)+
  (OPT.defEv==='on'?tile('Sabit gün olayları',`<div class="evchips">${EVENTS.map(e=>`<button class="${evs.includes(e.key)?'on':''}" data-act="o-evx-${e.key}" data-evtip="${e.key}">${e.name}</button>`).join('')}</div>`,'Her 3 günde bir, seçtiklerinden biri yaşanır.',1):'')+
  tile('Konuşma balonları',seg('talk',[[true,'Açık'],[false,'Kapalı']]),'Tanrılar maç başında, sonunda ve önemli anlarda konuşur.')+
  tile('El dizilimi',seg('hand',[['row','Sıralı'],['fan','Yelpaze']]),'Yelpazede kartlar yay gibi dizilir.')+
  tile('Senaryo introları',`<div class="obtns"><button class="btn ghost" data-act="m-cine-sky" style="${sb}">Yükseliş</button><button class="btn ghost" data-act="m-cine-under" style="${sb}">İniş</button></div>`,'Erlik\'in yükselişi ve Ülgen\'in inişi.')+
  (MOBIL?'':tile('Klavye kısayolları','<div class="okeys"><kbd>1–9</kbd> kart seç / ıskarta · <kbd>Shift</kbd>+<kbd>1–9</kbd> rezerve<br><kbd>Boşluk</kbd> onayla · <kbd>L</kbd> günlüğü gizle / göster · <kbd>Esc</kbd> menü / geri</div>','',1));
 if(tab==='ses') body=
  tile('Ana ses',rng('vol'),'Bütün seslerin genel düzeyi.')+
  tile('Müzik sesi',rng('music'),'Menü, savaş ve senaryo müzikleri.')+
  tile('Efekt sesi',rng('sfx'),'Kart, kılıç ve arayüz sesleri.')+
  tile('Konuşma sesi',rng('voice'),'Tanrılar ve Dede Korkut. En solda yalnızca balon çıkar.')+
  tile('Konuşma efektleri',seg('vfx',[[true,'Açık'],[false,'Kapalı']]),'Seslerdeki yankı ve koro. Kapalıyken sesler yalın çalar.');
 if(tab==='goruntu') body=
  (MOBIL?'':tile('Tam ekran',`<button class="btn" data-act="o-fs" style="${sb}">Aç / kapat</button>`,'F11 ile de açılıp kapanır.')+
  tile('Açılışta tam ekran',seg('fsStart',[[true,'Açık'],[false,'Kapalı']]),'Oyun ilk tıklamada tam ekrana geçer.'))+
  tile('Ekran yerleşimi',seg('fit',[['contain','Oranı koru'],['fill','Ekranı doldur']]),'Doldur, kenar boşluklarını kaldırır; görüntü biraz uzayabilir.')+
  tile('Yazı boyutu',seg('fsz',[['small','Küçük'],['normal','Normal'],['large','Büyük']]),'Menü açıklamaları, bilgi paneli, ipuçları, günlük ve konuşma balonları.')+
  (MOBIL?'':tile('Maç günlüğü',seg('logShow',[[true,'Göster'],[false,'Gizle']]),'Sağ paneldeki hamle kaydı. Maçta L tuşuyla da açılıp kapanır.'))+
  (MOBIL?tile('Bildirimler',seg('notif',[[true,'Açık'],[false,'Kapalı']]),'Günlük görevler yenilenince, sezonun bitmesine 1 gün kala ve günlük kısmet serin bozulmak üzereyken hatırlatır.'):'')+
  (MOBIL?tile('Titreşim',seg('vib',[[true,'Açık'],[false,'Kapalı']]),'Dokunuşlarda hafif, sağlığına inen darbelerde güçlü titreşim.'):tile('Sarsıntı ve parlamalar',seg('shake',[[true,'Açık'],[false,'Kapalı']]),'Ağır darbelerde ekran sarsıntısı ve kırmızı parlama.'))+
  tile('Maç sonu grafiği',seg('graph',[[true,'Göster'],[false,'Gizle']]),'Bitiş ekranındaki parşömen sağlık grafiği.')+
  tile('Hareketli arka plan',seg('bgAnim',[[true,'Açık'],[false,'Kapalı']]),'Bulutlar, lav ve kat efektleri.')+
  tile('Animasyon hızı',seg('speed',[['normal','Normal'],['fast','Hızlı'],['off','Kapalı']]),'Hızlı, beklemeleri kısaltır. Kapalı, kart, yetenek ve vuruş animasyonlarını hiç göstermez; telefonun kasıyorsa bunu seç.');
 if(tab==='erisim') body=
  tile('Film altyazıları',seg('subs',[[true,'Açık'],[false,'Kapalı']]),'Intro ve Efendi filmlerinde Dede Korkut\'un sözleri ekranın altında yazılır.')+
  tile('Dil',`<select class="osel" data-optsel="lang"><option value="tr" selected>Türkçe</option></select>`,'Şimdilik yalnızca Türkçe.');
 if(tab==='kayit') body=
  tile('Kayıt dosyası',`<div class="obtns"><button class="btn ghost" data-act="m-export" style="${sb}">Dışa aktar</button><button class="btn ghost" data-act="m-import" style="${sb}">İçe aktar</button></div>`,'İlerlemeni dosyaya yedekle ya da geri yükle.')+
  tile('Sıfırlama',`<div class="obtns"><button class="btn ghost" data-act="rs-ach" style="${sb}">Başarımlar</button><button class="btn ghost" data-act="rs-prog" style="${sb}">Senaryo</button></div>`,'Onay istenir; geri alınamaz.');
 return `<div class="ohead"><h2 class="gold" style="text-align:center;margin:18px 0 0;font-size:40px;line-height:1.1">Ayarlar</h2><button class="obug" data-act="o-bug" title="Hata bildir" aria-label="Hata bildir"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7.5V6a3 3 0 016 0v1.5"/><rect x="7" y="7.5" width="10" height="12" rx="5"/><path d="M12 11v8.5M7 12H4M20 12h-3M7.5 16.5L5 18.5M16.5 16.5l2.5 2M7.5 9.5L5 7.5M16.5 9.5L19 7.5"/></svg><span>Hata bildir</span></button></div>
 <div class="otabs">${TABS.map(([k,l,ic])=>`<button class="${k===tab?'on':''}" data-act="o-tab-${k}">${ic}<span>${l}</span></button>`).join('')}</div>
 <div class="opanel"><div class="ogrid three">${body}</div></div>`;
}
function showOpts(){if(!OPT_SNAP||$('#rules').classList.contains('hidden'))OPT_SNAP=JSON.parse(JSON.stringify(OPT));
 rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:10px;align-items:center">${optsHTML()}${optBtns()}</div>`;$('#rulesbody').classList.add('optmodal');
 $('#rules').classList.remove('hidden');
}
const optBtns=()=>`<div class="obar"><button class="btn ghost" data-act="o-reset">Varsayılana dön</button><span></span><button class="btn ghost" data-act="o-cancel">Vazgeç</button><button class="btn" data-act="o-save">Kaydet</button></div>`;
function applyAllOpts(){saveOpt();audioInit();applyVol();applyLook();fit();if(G){renderBg();render()}}
function optClose(){OPT_SNAP=null;if(!$('#rules').classList.contains('hidden')){$('#rules').classList.add('hidden');$('#rulesbody').classList.remove('optmodal')}else{const b=document.querySelector('#mscreen [data-act=m-back]');MSTACK.pop();showMenu(MSTACK[MSTACK.length-1]||'main',false)}}
function optAct(act){
 sfx.click();
 if(act==='o-save'){saveOpt();optClose();return}
 if(act==='o-cancel'){if(OPT_SNAP){const tab=OPT.tab;Object.keys(OPT).forEach(k=>delete OPT[k]);Object.assign(OPT,OPT_SNAP);OPT.tab=tab;applyAllOpts()}optClose();return}
 if(act==='o-reset'){const tab=OPT.tab;Object.keys(OPT).forEach(k=>delete OPT[k]);Object.assign(OPT,JSON.parse(JSON.stringify(OPT_DEF)));OPT.tab=tab;applyAllOpts();if(!$('#rules').classList.contains('hidden'))showOpts();else showMenu('settings',false);return}
 if(act==='o-bug'){bugForm();return}
 if(act==='o-fs'){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}return}
 if(act.startsWith('o-evx-')){const k=act.slice(6);const L=OPT.evFix?[...OPT.evFix]:EVENTS.map(e=>e.key);const i=L.indexOf(k);if(i>=0){if(L.length>1)L.splice(i,1)}else L.push(k);OPT.evFix=L;saveOpt();if(!$('#rules').classList.contains('hidden'))showOpts();else showMenu('settings',false);return}
 const [,k,v]=act.split('-');OPT[k]=v==='true'?true:v==='false'?false:v;saveOpt();
 if(['fsz','logShow'].includes(k))applyLook();
 if(k==='bgAnim'&&G) renderBg();
 if(k==='hand'&&G) render();
 if(k==='fit') fit();
 if(k==='vib'&&OPT.vib)vib('80');
 if(k==='notif'){if(OPT.notif!==false&&window.EVUAndroid&&EVUAndroid.bildirimIzniIste&&!EVUAndroid.bildirimIzni())EVUAndroid.bildirimIzniIste();notifSync()}
 if(!$('#rules').classList.contains('hidden')) showOpts(); else showMenu('settings',false);
}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.opt;if(!k)return;OPT[k]=+e.target.value;saveOpt();audioInit();applyVol();if(k==='sfx')sfx.click()});


/* ================= HATA BİLDİRİM FORMU (Web3Forms) ================= */
const BUG_KEY='c0e548c4-19c1-47c3-818c-f02ed9a17407',BUG_URL='https://api.web3forms.com/submit';
const BUG={kind:'Hata',info:true,busy:false};
function bugInfo(){const pf=curProf();const plat=window.EVUAndroid?'Android (APK)':/127\.0\.0\.1/.test(location.host)?'Windows (exe)':'Web';
 const g=G&&G.cfg?`${G.cfg.kind==='scn'?'Senaryo '+(PATHS[G.cfg.scn.path]||{}).name+' '+G.cfg.scn.floor+'. kat':G.cfg.kind==='2p'?'2 oyuncu':'Tek oyuncu'} · ${G.cfg.mode==='asym'?'Asimetrik':'Standart'} · Gün ${G.turn+1} · ${G.players.map(p=>p.name+' '+p.hp).join(' / ')}`:'Menüde';
 return {'Sürüm':VERSION,'Platform':plat,'Ekran':`${screen.width}×${screen.height} (pencere ${innerWidth}×${innerHeight})`,'Tarayıcı':navigator.userAgent.slice(0,180),'Oyun durumu':g,'Profil':pf?pf.name:'—'}}
function bugForm(){hideTip();let z=$('#bugf');if(!z){$('#stage').insertAdjacentHTML('beforeend','<div id="bugf"></div>');z=$('#bugf')}
 const inf=bugInfo(),old={m:(z.querySelector('#bugm')||{}).value||'',e:(z.querySelector('#buge')||{}).value||(()=>{try{return localStorage.getItem('evu_bug_mail')||''}catch(e){return''}})()};
 const K=['Hata','Öneri','Diğer'];
 z.innerHTML=`<div class="bgw"><h2 class="gold">Geliştiriciye yaz</h2>
  <div class="bgk">${K.map(k=>`<button class="${BUG.kind===k?'on':''}" data-bg="k:${k}">${k}</button>`).join('')}</div>
  <label>${BUG.kind==='Hata'?'Ne oldu? Ne yapıyordun, ne olmasını bekliyordun?':BUG.kind==='Öneri'?'Önerin nedir?':'Mesajın'}</label>
  <textarea id="bugm" maxlength="2000" placeholder="${BUG.kind==='Hata'?'Örnek: Senaryo 5. katta yeteneğe basınca oyun dondu.':'Yazmaya başla…'}">${esc(old.m)}</textarea>
  <label>E-postan <i>(isteğe bağlı: yanıt almak istersen)</i></label>
  <input id="buge" type="email" maxlength="80" placeholder="ornek@posta.com" autocomplete="email" value="${esc(old.e)}">
  <div class="bgi ${BUG.info?'on':''}" data-bg="info"><span class="bx">${BUG.info?'✓':''}</span><div><b>Oyun bilgilerini ekle</b><small>${Object.entries(inf).filter(([k])=>k!=='Tarayıcı').map(([k,v])=>`${k}: ${esc(String(v))}`).join(' · ')}</small></div></div>
  <div id="bugs" class="bgs"></div>
  <div class="bgb"><button class="btn ghost" data-bg="x">Vazgeç</button><button class="btn" data-bg="send">Gönder</button></div></div>`;
 z.classList.add('on');
 z.querySelectorAll('textarea,input').forEach(i=>i.addEventListener('input',()=>{const st=$('#bugs');if(st&&st.classList.contains('er')){st.textContent='';st.className='bgs'}}));
 z.querySelectorAll('textarea,input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Escape'){bugClose();e.preventDefault()}e.stopPropagation()}));
 z.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-bg]');if(!b){if(e.target===z)bugClose();return}const a=b.dataset.bg;
  if(a==='x'){sfx.click();bugClose();return}
  if(a==='info'){BUG.info=!BUG.info;sfx.click();bugForm();return}
  if(a.startsWith('k:')){BUG.kind=a.slice(2);sfx.click();bugForm();return}
  if(a==='send')bugSend()}}
function bugClose(){const z=$('#bugf');if(z){z.classList.remove('on');z.innerHTML=''}}
async function bugSend(){if(BUG.busy)return;const st=$('#bugs'),m=$('#bugm').value.trim(),em=$('#buge').value.trim();
 const say=(t,ok)=>{st.className='bgs '+(ok?'ok':'er');st.textContent=t};
 if(m.length<8){say('Biraz daha ayrıntı yaz (en az 8 harf).');$('#bugm').focus();return}
 if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){say('E-posta adresi doğru görünmüyor; istersen boş bırak.');return}
 const last=+(lsGet('evu_bug_t')||0);if(Date.now()-last<60000){say('Az önce bir mesaj gönderdin; bir dakika sonra tekrar dene.');return}
 if(navigator.onLine===false){say('İnternet bağlantısı yok. Bağlanınca tekrar dene.');return}
 const inf=bugInfo(),body={access_key:BUG_KEY,subject:`[Erlik vs Ülgen ${VERSION}] ${BUG.kind}`,from_name:'Erlik vs Ülgen · '+(inf['Profil']||'Oyuncu'),'Tür':BUG.kind,'Mesaj':m};
 if(em){body.email=em;try{localStorage.setItem('evu_bug_mail',em)}catch(e){}}
 if(BUG.info)Object.assign(body,inf);
 BUG.busy=true;const btn=document.querySelector('#bugf [data-bg=send]');btn.disabled=true;btn.textContent='Gönderiliyor…';say('',true);
 let ok=false,msg='';
 try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),15000);
  const r=await fetch(BUG_URL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body),signal:ac.signal});clearTimeout(to);
  const j=await r.json().catch(()=>({}));ok=r.ok&&j.success!==false;msg=j.message||''}catch(e){msg=e&&e.name==='AbortError'?'zaman aşımı':''}
 BUG.busy=false;
 if(ok){try{localStorage.setItem('evu_bug_t',String(Date.now()))}catch(e){}const z=$('#bugf');sfx.coin&&sfx.coin();
  z.innerHTML=`<div class="bgw bgdone"><div class="bgok">✓</div><h2 class="gold">Mesajın ulaştı</h2><p>Teşekkürler! ${em?'Gerekirse '+esc(em)+' adresine yanıt yazılacak.':'Yanıt istersen bir dahakine e-postanı da ekleyebilirsin.'}</p><div class="bgb"><button class="btn" data-bg="x">Tamam</button></div></div>`;return}
 btn.disabled=false;btn.textContent='Gönder';
 say('Gönderilemedi'+(msg?' ('+msg+')':'')+'. İnternet bağlantını kontrol edip tekrar dene; yazdıkların duruyor.')}

/* ================= KAYIT / DEVAM ================= */
const SLOTS=['evu_slot1','evu_slot2','evu_slot3'];
let CHECK=null;
function checkpoint(){
 if(FAST||!G||TUT||G.cfg.kind==='sim'||G.cfg.kind==='tut') return;
 if(G.cfg.online){CHECK=null;return}
 CHECK={v:1,time:Date.now(),CID,G:Object.assign({},G,{rec:null,log:G.log.slice(0,25)})};
 try{localStorage.setItem('evu_auto',JSON.stringify(CHECK))}catch(e){}
}
function readSave(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function saveInfo(sv){try{return saveInfo0(sv)}catch(e){return null}}
function saveInfo0(sv){
 if(!sv||!sv.G||!sv.G.cfg) return null;
 const g=sv.G,c=g.cfg,d=new Date(sv.time);
 const kind=c.kind==='scn'?`Senaryo · ${PATHS[c.scn.path].name} ${KAT(c.scn.path,c.scn.floor)} kat`:c.kind==='2p'?'2 Oyuncu':'Tek Oyuncu';
 return{kind,mode:c.kind==='scn'?'':(c.mode==='asym'?'Asimetrik':'Standart'),turn:g.turn+1,hp:g.players.map(p=>p.hp),chars:g.players.map(p=>p.charId),
  date:d.toLocaleDateString('tr-TR')+' '+d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})};
}
function slotHTML(k,label,mode){
 const i=saveInfo(readSave(k));
 return `<div class="saveslot"><div class="pp">${i?i.chars.map(c=>`<i style="background-image:url(&quot;${charPic(c)}&quot;)"></i>`).join(''):'<i style="border-style:dashed;background:none"></i>'}</div>
  <div class="inf"><b>${label}</b><br>${i?`${i.kind}${i.mode?' · '+i.mode:''} · Gün ${i.turn} · Sağlık ${i.hp.join(' / ')}<br><span style="opacity:.7">${i.date}</span>`:'<span style="opacity:.6">Boş</span>'}</div>
  ${mode==='save'?`<button class="btn" data-act="s-save-${k}">${i?'Üzerine kaydet':'Buraya kaydet'}</button>`:i?`<button class="btn" data-act="s-load-${k}">Yükle</button><button class="btn ghost" data-act="s-del-${k}">Sil</button>`:''}</div>`;
}
function showExit(){
 if(G&&G.cfg.online){const c=G.cfg.online,RK=rankData(),E=1/(1+Math.pow(10,(c.oElo-RK.elo)/400)),loss=Math.max(RK.elo-RANK_BASE,0)?Math.min(Math.max(RK.elo-RANK_BASE,0),-Math.min(-10,Math.round(-40*E))):0;
  rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;max-width:620px;margin:auto">
   <h2 class="gold">Maçtan ayrılmak istiyor musun?</h2><p style="font-size:17px;line-height:1.5">Şimdi ayrılırsan maçı <b style="color:#ff8a6a">kaybetmiş sayılırsın</b>.${c.ranked?`<br>Dereceli maç olduğu için <b style="color:#ff8a6a">ELO puanın düşer</b>${loss?` (yaklaşık −${loss})`:''}.`:''}</p>
   <div class="vbtns" style="flex-direction:row"><button class="btn red" data-act="x-forfeit">Maçı bırak</button><button class="btn" data-act="close-rules">Oyuna dön</button></div></div>`;
  $('#rules').classList.remove('hidden');return}
 rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center">
  <h2 class="gold">Oyundan çıkılsın mı?</h2><p>Oyunu kaydedip daha sonra kaldığın yerden sürdürebilirsin. Kayıt, bu günün başındaki duruma döner.</p>
  <div class="vbtns"><button class="btn" data-act="x-save">Kaydet ve çık</button><button class="btn red" data-act="x-quit">Kaydetmeden çık</button><button class="btn ghost" data-act="close-rules">Vazgeç</button></div></div>`;
 $('#rules').classList.remove('hidden');
}
function exitAct(act){
 sfx.click();
 if(act==='x-forfeit'){$('#rules').classList.add('hidden');if(G&&G.cfg.online&&!G.endShown){STATS.games++;STATS.losses++;STATS.streak=0;const r=onlineResult(false,false);saveAll();G.endShown=true;toMenu('online');MSTACK=['main','newgame','mp','online'];if(r&&r.msg)setTimeout(()=>{rbody().innerHTML=`<div class="pfbox"><h2 class="gold">Maçtan ayrıldın</h2><p>Maç yenilgi olarak kaydedildi. ${r.msg}</p><button class="btn" data-act="close-rules">Tamam</button></div>`;$('#rules').classList.remove('hidden')},300)}return}
 if(act==='x-quit'){$('#rules').classList.add('hidden');try{localStorage.removeItem('evu_auto')}catch(e){}toMenu();return}
 if(act==='x-save'){
  rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:12px;align-items:center"><h2 class="gold">Kayıt yuvası seç</h2>
   ${SLOTS.map((k,i)=>slotHTML(k,`Yuva ${i+1}`,'save')).join('')}<button class="btn ghost" data-act="close-rules">Vazgeç</button></div>`;
 }
}
function saveAct(act){
 sfx.click();
 const [,op,k]=act.split('-');
 if(op==='save'){if(CHECK){try{localStorage.setItem(k,JSON.stringify(CHECK))}catch(e){}}$('#rules').classList.add('hidden');toMenu();return}
 if(op==='load'){const sv=readSave(k);if(sv)startGame({resume:sv});return}
 if(op==='del'){try{localStorage.removeItem(k)}catch(e){}showMenu('saves',false);return}
}

/* ---------------- kurallar ---------------- */
/* ---------------- kurallar: parşömen kitap ---------------- */
let RB={sp:0};
function rbody(){const e=$('#rulesbody');e.classList.remove('rbook','optmodal');return e}
const BITIG_ORDER=()=>['erlik',...PATHS.under.foes.slice(0,8),'erlik_m','ulgen',...PATHS.sky.foes.slice(0,8),'ulgen_m'];
function rulesPages(){
 const SPI=k=>`<span class="spbig rbi">${SP_SVG[k]}</span>`;
 const rows={};DECK.forEach(([t,v,sp,n])=>{const k=TNAME[t];rows[k]=rows[k]||[];rows[k].push(`${v}${sp?' '+(sp==='plus'?'(+)':SPNAME[sp]):''} ×${n}`)});
 const P=[];const add=(sec,h)=>P.push({sec,h});
 add('Temel kurallar',`<h3>Amaç</h3><p>Rakibinin sağlığını 0'a indir. İki taraf da 30 sağlıkla başlar; sağlık en fazla 39 olabilir.</p>
  <h3>Gün akışı (eş zamanlı)</h3><ol><li>Herkes 3 kart çeker (ilk günde eller 6 kart olur).</li><li>En fazla 3 kart ıskarta (açık) ya da rezerve (kapalı, en fazla 3) edilir; aynı sayıda yeniden çekilir. Kart çekerken önceki günlerde rezerve ettiğin kartları da alabilirsin.</li>
  <li>En fazla 3 eylem kartı kapalı oynanır, sonra aynı anda açılır.</li><li>Çözümleme sırası: <b>Kalkan → Sağlık → Çekiç → Kılıç</b>.</li></ol>`);
 add('Temel kurallar',`<h3>Kartlar</h3><ul><li><b>Kalkan:</b> Kılıç hasarını kalkan değeri kadar azaltır. Üstüne konan kılıçlar büyükten küçüğe dizilmeli; bozulursa hasar normal hesaplanır, sonra kalkan kırılır (oyun dışı), kılıçlar rakibin ıskartasına gider.</li>
  <li><b>Sağlık:</b> Sağlığı artırır (en fazla 39), sonra oyun dışı kalır.</li><li><b>Çekiç:</b> Kalkanının üstünden değeri kadar kılıç kaldırır; çekiç ve kılıçlar oyun dışı.</li>
  <li><b>Kılıç:</b> Savunan her kılıcı kalkanla mı yoksa doğrudan sağlıktan mı alacağını kendisi seçer.</li></ul>`);
 add('Semboller',`<h3>Kart sembolleri</h3><div class="rlist">
  <div>${SPI('fast')}<span><b>Hızlı saldırı:</b> Kalkanla durdurulamaz.</span></div><div>${SPI('pierce')}<span><b>Kalkan delen:</b> Diğer kılıçlardan önce çözülür (birden fazlaysa sırayı savunan seçer).</span></div>
  <div>${SPI('repeat')}<span><b>Tekrar saldırı:</b> Cana isabet ederse +2 hasar verir.</span></div><div>${SPI('lethal')}<span><b>Ölümcül darbe:</b> Doğrudan sağlığa vurursa ya da kalkan kırılınca/değişince kaldırılırsa oyun dışı kalır.</span></div>
  <div>${SPI('plus')}<span><b>Birleşebilir kalkan (+):</b> Başka bir kalkanla birleşebilir; toplam en fazla 10.</span></div></div>`);
 add('Semboller',`<h3>Ek kural açıklamaları</h3><ul><li>Eşit değerli kılıç da sıralamayı bozar (kalkan kırılır).</li><li>Kalkan değiştirilince yalnızca en üstteki kılıç kaldırılır, kalanlar yeni kalkanın üstünde kalır.</li>
  <li>Rezerve edilen kart en erken bir sonraki günde geri alınabilir.</li><li>İki oyuncu aynı günde 0'ın altına düşerse sağlığı daha az eksiye inen kazanır; eşitse oyun berabere biter.</li><li>Eksiye inerek kazanılan bu maç istatistiklerde ve başarımlarda <b>½ galibiyet + ½ beraberlik</b> (0,5 puan) sayılır; dereceli çevrimiçi maçta ELO değişimi, galibiyet/yenilgi ile beraberliğin ortalamasıdır.</li><li>Aynı günde oynanan kalkanlar seçilen sırayla çözülür.</li></ul>`);
 const abRow=(a,sd)=>`<div><span class="ab ${sd} rba">${AB_SVG[a.key]}</span><span><b>${a.name}</b> <i>• ${abKind(a)} · maç başına ${a.uses}</i><br>${a.desc}</span></div>`;
 add('Yetenekler ve modlar',`<h3>Erlik ve Ülgen'in yetenekleri</h3><p class="rnote">Yalnızca Asimetrik modda ve Senaryo modunda kullanılır. <i>Gizli</i> yetenekler kart oynarken hazırlanır ve kartlarla birlikte açılır; <i>anlık</i> yetenekler hemen etki eder.</p>
  <div class="rlist">${['red','blue'].map(sd=>ABIL[sd].map(a=>abRow(a,sd)).join('')).join('')}</div>`);
 add('Yetenekler ve modlar',`<h3>Modlar</h3><ul><li><b>Standart:</b> İki taraf da aynı 48 kartlık desteyle oynar; karakter seçimi yalnızca görünüştür.</li>
  <li><b>Asimetrik:</b> Yeraltı tarafının destesi kılıç ağırlıklı ve saldırgan, Gök tarafınınki kalkan ve sağlık ağırlıklı. Her tanrının kendi kartları ve iki yeteneği vardır. Denge için her tanrı farklı bir sağlıkla (28–34) başlar; iyileşerek yine en fazla 39'a çıkabilir.</li>
  <li><b>Efendi Erlik ve Efendi Ülgen:</b> Destelerini (48 kart) ve iki yeteneklerini kendi taraflarından kendileri seçer.</li><li><b>Gün olayları</b> (isteğe bağlı): Her 3 günde bir iki tarafı da etkileyen bir olay yaşanır.</li></ul>`);
 const gods=[...PATHS.under.foes.slice(0,8),...PATHS.sky.foes.slice(0,8)];
 const godBlock=g=>{const side=CHARS[g].side;const abs=ABALL.filter(a=>a.god===g);return `<div class="rgod"><b class="rgn ${side}">${CHARS[g].name}</b>${abs.map(a=>abRow(a,side)).join('')}</div>`};
 for(let k=0;k<16;k+=4) add('Tanrı yetenekleri',(k===0?`<h3>Tanrıların yetenekleri</h3>`:'')+`<div class="rlist">${gods.slice(k,k+4).map(godBlock).join('')}</div>`);
 const uc=Object.entries(UNQ);
 const ucRow=([k,u])=>{const side=CHARS[u.god].side;return `<div><span class="spbig rbi" style="background:radial-gradient(circle at 40% 35%,#fff1b8,#d9a440 60%,#8a5a14)"><svg viewBox="0 0 100 100" fill="#3a2208" stroke="#3a2208">${EMB[CHARS[u.god].emb]}</svg></span>
  <span><b>${u.name}</b> <i>· ${CHARS[u.god].name} · ${TNAME[u.type]} ${u.vals.join('·')}${u.sp?' · '+SPNAME[u.sp]:''}</i><br>${u.desc}</span></div>`};
 for(let k=0;k<uc.length;k+=8) add('Tanrı kartları',(k===0?`<h3>Tanrı kartları</h3><p class="rnote">Her tanrının kendine has kartı; yalnızca Asimetrik modda ve Senaryoda destelerde yer alır.</p>`:'')+`<div class="rlist">${uc.slice(k,k+8).map(ucRow).join('')}</div>`);
 add('Senaryo',`<h3>Senaryo modu</h3><ul><li>Erlik ile Göğün 9 Katı'na yüksel ya da Ülgen ile Yeraltının 9 Katı'na in. Yeraltının katları -1'den -9'a doğru sayılır.</li>
  <li>Her katın kendine has bir kuralı vardır; son katta Efendi seni bekler.</li><li>Her galibiyette katına göre <b>Yarmak</b> kazanırsın (1. katta 30, her katta +5), kalan sağlığının yarısı kadar da bonus (en fazla 15); kaybedersen 10 teselli.</li>
  <li>Kaybedersen tekrar deneme yoktur; yolculuk ilk kattan yeniden başlar, ama aldığın kartlar ve yetenek hakların seninle kalır.</li>
  <li>9 katı her bitirişinde karşı tarafın zindanlarındaki esir bir tanrıyı kurtarırsın; 9. bitirişte kahramanın Efendi hali uyanır.</li></ul>`);
 add('Senaryo',`<h3>Satıg, tılsımlar ve yol olayları</h3><ul><li><b>Satıg:</b> Yarmak'larınla kendi tarafının tanrı kartlarını, yeteneklerini ve kartları alırsın; kartlarını güçlendirebilir ya da desteden çıkarabilirsin.</li>
  <li><b>Tılsımlar:</b> Bir yolculuk ölümle bittiğinde iki tılsımdan birini seçersin; o kahramanın sonraki yolculuklarında etkilidir. Daha yüksek katta ölürsen <span style="color:#7a3aa0"><b>nadir</b></span> tılsım çıkma şansı artar.</li>
  <li><b>Yol olayları:</b> 3. ve 6. kattan sonra ve Efendi'den önce yolda rastgele bir olay seni bekler.</li></ul>`);
 add('Olaylar ve deste',`<h3>Gün olayları</h3><ul>${EVENTS.map(e=>`<li><b>${e.name}:</b> ${e.desc}</li>`).join('')}</ul>`);
 add('Olaylar ve deste',`<h3>Standart deste (her renk için 48 kart)</h3><table class="rtab">${Object.entries(rows).map(([k,v])=>`<tr><th>${k}</th><td>${v.join(' · ')}</td></tr>`).join('')}</table>`);
 // her bölüm çift sayfadan başlasın
 const out=[];let last=null;for(const pg of P){if(pg.sec!==last&&out.length%2===1)out.push({sec:last,h:'<div class="rorn">✦</div>'});out.push(pg);last=pg.sec}if(out.length%2)out.push({sec:last,h:'<div class="rorn">✦</div>'});
 return out;
}
function showRules(sp){
 if(MOBIL){const Q=rulesPages().filter(p=>!p.h.includes('class="rorn"')),n=Q.length;if(sp!=null)RB.sp=sp;RB.sp=Math.max(0,Math.min(n-1,RB.sp||0));
  const secs=[...new Set(Q.map(p=>p.sec))],cur=Q[RB.sp].sec,hf=Math.ceil(secs.length/2);
  const tabs=secs.map((t,k)=>`<div class="rtab-i ${t===cur?'on':''} ${k<hf?'lt':'rt'}" style="top:${18+(k%hf)*106}px" data-act="rb-sec-${Q.findIndex(p=>p.sec===t)}">${t}</div>`).join('');
  $('#rulesbody').classList.add('rbook');
  $('#rulesbody').innerHTML=`<div class="rb"><div class="rtabs">${tabs}</div><div class="rbpages one"><div class="bpg rbp one"><div class="rz">${Q[RB.sp].h}</div></div><div class="rpn">${RB.sp+1} / ${n}</div><div class="bhead runik">KURALLAR</div>
   ${RB.sp>0?`<div class="rcorner l" data-act="rb-prev" title="Önceki sayfa">‹</div>`:''}${RB.sp<n-1?`<div class="rcorner r" data-act="rb-next" title="Sonraki sayfa">›</div>`:''}</div>
   <button class="btn ghost rclose" data-act="close-rules">Kapat</button></div>`;
  $('#rules').classList.remove('hidden');return}
 const P=rulesPages(),n=P.length/2;if(sp!=null)RB.sp=sp;RB.sp=Math.max(0,Math.min(n-1,RB.sp||0));
 const secs=[...new Set(P.map(p=>p.sec))],cur=P[RB.sp*2].sec;
 const hf=Math.ceil(secs.length/2);const tabs=secs.map((t,k)=>`<div class="rtab-i ${t===cur?'on':''}${MOBIL?(k<hf?' lt':' rt'):''}" style="top:${MOBIL?18+(k%hf)*106:18+k*62}px" data-act="rb-sec-${P.findIndex(p=>p.sec===t)/2}">${t}</div>`).join('');
 const L=P[RB.sp*2],R=P[RB.sp*2+1];
 $('#rulesbody').classList.add('rbook');
 $('#rulesbody').innerHTML=`<div class="rb"><div class="rtabs">${tabs}</div><div class="rbpages"><div class="bpg rbp left">${L.h}<div class="rpn">${RB.sp*2+1}</div></div><div class="bpg rbp right">${R.h}<div class="rpn">${RB.sp*2+2}</div></div><div class="bspine"></div><div class="bhead runik">KURALLAR</div>
   ${RB.sp>0?`<div class="rcorner l" data-act="rb-prev" title="Önceki sayfa">‹</div>`:''}${RB.sp<n-1?`<div class="rcorner r" data-act="rb-next" title="Sonraki sayfa">›</div>`:''}</div>
   <button class="btn ghost rclose" data-act="close-rules">Kapat</button></div>`;
 $('#rules').classList.remove('hidden');
}
/* ---------------- profil penceresi ---------------- */
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let PFDEL=null,PF_SAID=0;
function profStatsOf(pf){try{const raw=_SG.call(_LS,(pf.ns?'evu_'+pf.ns:'evu_')+'stats');const S=JSON.parse(raw||'{}');return `${S.games||0} oyun · ${S.wins||0} galibiyet`}catch(e){return ''}}
function profModal(first){
 const L=PROFS?PROFS.list:[];
 rbody().innerHTML=`<div class="pfbox"><h2 class="gold">${first?'Hoş geldin, savaşçı':'Oyuncu Profilleri'}</h2>
  ${first?'<p>Bu bilgisayarda oynayacak ilk savaşçının adını yaz. İlerlemen, başarımların ve kayıtlı oyunların bu profile ait olacak.</p>':`<div class="pflist">${L.map(pf=>`<div class="pfrow ${pf.id===PROFS.cur?'cur':''}"><span class="pav">${MI.one}</span><div><b>${esc(pf.name)}</b><span>${profStatsOf(pf)}</span></div>
   ${pf.id===PROFS.cur?'<em>Şu anki</em>':`<button class="btn" data-act="m-pf-use-${pf.id}">Geç</button>`}
   ${L.length>1?(PFDEL===pf.id?`<button class="btn red" data-act="m-pf-delyes-${pf.id}">Emin misin? Sil</button>`:`<button class="btn ghost" data-act="m-pf-del-${pf.id}">Sil</button>`):''}</div>`).join('')}</div>`}
  <div class="pfadd"><input id="pfname" maxlength="16" placeholder="${first?'Adın':'Yeni profil adı'}" autocomplete="off"><button class="btn" data-act="m-pf-add">${first?'Başla':'Ekle'}</button></div>
  <div class="pferr" id="pferr"></div>
  ${first?'':'<button class="btn ghost" data-act="close-rules">Kapat</button>'}</div>`;
 $('#rules').classList.remove('hidden');
 const inp=$('#pfname');if(first)korkSay('korkut_profil',600);else if(inp)inp.addEventListener('focus',()=>{if(!PF_SAID){PF_SAID=1;korkSay('korkut_profil')}},{once:true});
 if(inp){setTimeout(()=>{if(first)inp.focus()},50);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();profAct('add')}e.stopPropagation()})}
}
function profAct(a){
 if(a==='add'){const n=($('#pfname')||{}).value?.trim();const er=$('#pferr');
  if(!n){if(er)er.textContent='Bir ad yaz.';return}
  if(PROFS&&PROFS.list.some(x=>x.name.toLocaleLowerCase('tr')===n.toLocaleLowerCase('tr'))){if(er)er.textContent='Bu adda bir profil zaten var.';return}
  if(!PROFS){PROFS={list:[{id:1,name:n,ns:''}],cur:1,next:2};saveProfs();$('#rules').classList.add('hidden');showMenu('main',false);if(!tutDone())setTimeout(()=>$('#welcome').classList.remove('hidden'),400);return}
  saveAll();const id=PROFS.next||(Math.max(...PROFS.list.map(x=>x.id))+1);PROFS.next=id+1;PROFS.list.push({id,name:n,ns:`P${id}~`});PROFS.cur=id;saveProfs();location.reload();return}
 if(a.startsWith('use-')){saveAll();PROFS.cur=+a.slice(4);saveProfs();location.reload();return}
 if(a.startsWith('del-')){PFDEL=+a.slice(4);return profModal()}
 if(a.startsWith('delyes-')){const id=+a.slice(7),pf=PROFS.list.find(x=>x.id===id);if(!pf||PROFS.list.length<2)return;
  profRawKeys(pf.ns).forEach(k=>_SR.call(_LS,k));PROFS.list=PROFS.list.filter(x=>x.id!==id);PFDEL=null;
  if(PROFS.cur===id){PROFS.cur=PROFS.list[0].id;saveProfs();location.reload();return}saveProfs();showMenu(CUR_SCR||'main',false);return profModal()}
}
/* ================= ÇEVRİMİÇİ (rakip yapay zekâ) ve DERECELİ ================= */
const RANK_TIERS=[{n:'Bronz',c:'#cd8a52',d:'#6a3a16'},{n:'Gümüş',c:'#dfe6ef',d:'#5a6472'},{n:'Altın',c:'#ffd56a',d:'#8a5a10'},{n:'Platin',c:'#7fe8d6',d:'#1f6a62'},{n:'Elmas',c:'#9cc4ff',d:'#22408a'},{n:'Efsanevi',c:'#ffa447',d:'#7a3208'}];
const RANK_BASE=1000,RANK_STEP=100,RANK_MAXDIV=15;
const divOf=elo=>Math.max(0,Math.min(RANK_MAXDIV,Math.floor((elo-RANK_BASE)/RANK_STEP)));
const tierOf=d=>Math.min(5,Math.floor(d/3));
const divName=d=>d>=RANK_MAXDIV?'Efsanevi':`${RANK_TIERS[tierOf(d)].n} ${['III','II','I'][d%3]}`;
const divCol=d=>RANK_TIERS[tierOf(d)].c;
/* Dereceli: oyuncunun derecesine göre yapay zeka zorluk dağılımı (yüzde) */
const RANK_DIFF=[{normal:70,hard:20,legend:10},{normal:40,hard:40,legend:20},{hard:50,normal:25,legend:25},{hard:60,legend:40},{hard:40,legend:60},{legend:100}];
const divDiff=d=>{const w=RANK_DIFF[Math.max(0,Math.min(5,tierOf(d)))];let r=Math.random()*100;for(const k in w){r-=w[k];if(r<0)return k}return 'legend'};
const rankData=()=>Object.assign({elo:RANK_BASE,peak:RANK_BASE,g:0,w:0,cg:0,cw:0},lsGet('evu_rank',{}));
const netOk=()=>{try{if(window.EVUAndroid&&typeof EVUAndroid.cevrimici==='function')return !!EVUAndroid.cevrimici()}catch(e){}return typeof navigator==='undefined'||navigator.onLine!==false}; // APK: Android'e sorulur (WebView'de navigator.onLine hep true)
function netErr(){rbody().innerHTML=`<div class="pfbox"><div class="neterr">${MI.net}</div><h2 class="gold">Bağlantı yok</h2><p>Çevrimiçi oynamak için internet bağlantısı gerekiyor. Bağlantını kontrol edip tekrar dene.</p><div class="vbtns" style="flex-direction:row"><button class="btn" data-act="m-on-retry">Tekrar dene</button><button class="btn ghost" data-act="close-rules">Kapat</button></div></div>`;$('#rules').classList.remove('hidden');sfx.lose&&sfx.lose()}
// rozet resimleri art/rozet_*.webp (araclar/rozet/hazirla.py); III/II/I alttaki boş levhaya kazınır, küçük boyda okunsun diye levha büyür. big==='lig': yalnız lig, seviyesiz
const RKART=['bronz','gumus','altin','platin','elmas','efsanevi'],RKINK=[['#451c06','#f0b98c'],['#27313f','#ffffff'],['#5e3202','#fff0b0'],['#07433f','#e6fffb'],['#122c74','#f2f7ff']];
if(!FAST&&document.head)document.head.insertAdjacentHTML('beforeend','<style>'+RKART.map((n,i)=>`.rzt${i}{background-image:url(${ART['rozet_'+n]})}`).join('')+'</style>');
function rozetYazi(c,d,w){const [k,a]=RKINK[tierOf(d)],y=['III','II','I'][d%3];c.save();c.font=`900 ${w*.092}px Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=a;c.fillText(y,w*.5,w*.8585);c.fillStyle=k;c.fillText(y,w*.5,w*.855);c.restore()}
function rankBadge(d,sz=60,big){const t=tierOf(d),T=RANK_TIERS[t],y=d>=RANK_MAXDIV||big==='lig'?'':['III','II','I'][d%3];let s='';
 if(y){const [k,a]=RKINK[t],id='rb'+(Math.random()*1e6|0);s='<svg viewBox="0 0 100 100">'+(sz<100?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${T.c}"/><stop offset="1" stop-color="${T.c}"/></linearGradient></defs><path d="M24 70H76L81 86L50 100L19 86Z" fill="url(#${id})" stroke="${k}" stroke-width="3" stroke-linejoin="round"/><text x="50" y="91" font-size="23" fill="${k}">${y}</text>`:`<text x="50" y="89.1" font-size="9.2" fill="${a}">${y}</text><text x="50" y="88.7" font-size="9.2" fill="${k}">${y}</text>`)+'</svg>'}
 return `<span class="rbadge rzt${t}" style="width:${sz}px;height:${sz}px">${s}</span>`}
const NICK_A=["Kara", "Ak", "Boz", "Gök", "Demir", "Kızıl", "Yağız", "Alp", "Tunç", "Börü", "Kurt", "Ay", "Yel", "Ateş", "Tarkan", "Bilge", "Sarp", "Çelik", "Tolga", "Oğuz", "Kaya", "Dağ", "Er", "Ulu", "Al", "Sarı", "Kır", "Yalın", "Tan", "Gün", "Bulut", "Kartal", "Aslan", "Doğan", "Kayra", "Atlas", "Batu", "Bars", "Toprak", "Çağ", "Erk", "Kam", "Yıldız", "Tuğ", "Ilgaz", "Arslan", "Göktürk", "Kaan", "Turan", "Ertuğ"];
const NICK_B=["kurt", "kartal", "atlı", "okçu", "han", "bey", "kam", "tigin", "yay", "bars", "yürek", "kılıç", "kalkan", "pençe", "avcı", "şahin", "toğrul", "tepe", "yel", "bulut", "ok", "balta", "mızrak", "gürz", "kaya", "dağ", "yurt", "boğa", "ayı", "sungur", "alp", "er", "arslan", "yağı", "çerik", "tuğ", "yıldız", "ateş", "buz", "fırtına", "gölge", "diş", "tırnak", "kanat", "kaplan", "pars", "doru", "yağız", "demir", "oba"];
function randNick(){const r=Math.random();let n=NICK_A[Math.random()*NICK_A.length|0]+NICK_B[Math.random()*NICK_B.length|0];n=n[0].toUpperCase()+n.slice(1);
 if(r<.45)n+=(Math.random()*99+1|0);else if(r<.6)n=n.toLowerCase()+'_'+(Math.random()*9|0);else if(r<.7)n='xX'+n+'Xx';return n}
// rakip karakter sıklığı: Erlik/Ülgen sık; senaryoda daha geç açılan tanrılar ve efendi daha seyrek; derece arttıkça dağılım dengelenir
const FOE_W0=[40,18,11,8,7,5,4,3,2.5,1.5],FOE_W15=[19,16,14,12,10,9,7,6,4,3];
function foeOrder(side){return side==='red'?['erlik',...RESCUE.sky,'erlik_m']:['ulgen',...RESCUE.under,'ulgen_m']}
function pickOnlineFoe(side,d){const L=foeOrder(side),t=Math.min(1,d/RANK_MAXDIV),W=FOE_W0.map((w,i)=>w+(FOE_W15[i]-w)*t);let r=Math.random()*W.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){r-=W[i];if(r<=0)return L[i]}return L[0]}
let MMT=null;
function mmStop(){if(MMT){clearInterval(MMT.iv);clearTimeout(MMT.to);clearTimeout(MMT.go);MMT=null}}
function onlineAct(a){
 if(onlineAct2(a))return;
 if(a==='retry'){$('#rules').classList.add('hidden');return menuAct('m-online')}
 if(a==='casual'||a==='ranked'){MS.onRanked=a==='ranked';saveAll();return showMenu('onpick')}
 if(a.startsWith('ch-')){MS.onChar=a.slice(3);saveAll();voicePlay(MS.onChar+'_secim',MS.onChar);return showMenu('onpick',false)}
 if(a==='cancel'){mmStop();return menuBack()}
 if(a==='find'){if(!netOk())return netErr();return onFind()}
 if(a.startsWith('abt-')){const h=MS.onChar,k=a.slice(4),L=oxSel(h),i=L.indexOf(k),g=$('.oxg'),sc=g?g.scrollTop:0;if(i>=0)L.splice(i,1);else if(abKeys(h).length+L.length<OX_MAX)L.push(k);(MS.oxS=MS.oxS||{})[h]=L;saveAll();sfx.click();showMenu('onab',false);if($('.oxg'))$('.oxg').scrollTop=sc;return}
 if(a==='abgo'){if(!netOk())return netErr();showMenu('mm');return}
}
function mmStart(){mmStop();const t0=performance.now(),wait=2800+Math.random()*4500;MMT={};
 MMT.iv=setInterval(()=>{const e=$('#mmc');if(!e){mmStop();return}const s=(performance.now()-t0)/1000|0;e.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`},250);
 MMT.to=setTimeout(()=>{if(CUR_SCR!=='mm')return mmStop();if(!netOk()){mmStop();menuBack();return netErr()}
  const me=CHARS[MS.onChar].side,opp=me==='red'?'blue':'red',RK=rankData(),myD=divOf(RK.elo);
  const oc=pickOnlineFoe(opp,MS.onRanked?myD:Math.min(9,myD+3));
  const oElo=MS.onRanked?Math.max(RANK_BASE,RK.elo+Math.round((Math.random()-.45)*120)):RANK_BASE+Math.round(Math.random()*600),oD=divOf(oElo),oseed=Math.random()*2147483647|0,OP=aiProf(oseed,oElo,oc),nick=OP.nick,MP=myProf(MS.onChar);
  const diff=MS.onRanked?divDiff(myD):'normal';
  clearInterval(MMT.iv);sfx.reveal();
  $('#mmbox').innerHTML=`<div class="mmfound"><div class="mmp" style="--d:0s">${fpic(MS.onChar,MP.fr,230)}<b>${esc(profName())}</b>${ttlHTML(MP.ttl)}<span>${CHARS[MS.onChar].name}</span>${MS.onRanked?rankBadge(myD,44):''}</div>
   <div class="mmvs gold">VS</div><div class="mmp" style="--d:.25s">${fpic(oc,OP.fr,230)}<b>${esc(nick)}</b>${ttlHTML(OP.ttl)}<span>${CHARS[oc].name}</span>${MS.onRanked?rankBadge(oD,44):''}</div></div><div class="mmok">Rakip bulundu!</div>`;
  const cfg={kind:'1p',mode:'asym',events:false,chars:{[me]:MS.onChar,[opp]:oc},human:me,abFor:{red:true,blue:true},diff:{[opp]:diff,[me]:'normal'},
   nick:{[me]:profName(),[opp]:nick},online:{ranked:!!MS.onRanked,oElo,oNick:nick,oChar:oc,op:{s:oseed},pp:{[me]:MP,[opp]:OP},elo:{[me]:RK.elo,[opp]:oElo}}};
  if(CHARS[oc].master){cfg.decks={[opp]:aiMasterDeck(opp,diff)};cfg.abl={[opp]:aiMasterAb(opp,diff)}}
  else if(Math.random()<.6){const d=aiOnlineDeck(opp,oc);if(d)cfg.decks={[opp]:d}}
  {const md=onDeck(MS.onChar);if(md)(cfg.decks=cfg.decks||{})[me]=md}
  oxApply(cfg,me,MS.onChar);
  cfg.think=[15000,25000];
  MMT.go=setTimeout(()=>{mmStop();if(CUR_SCR==='mm')startGame(cfg)},2600)},wait)}
// Efsanevi havuzu: ~500 yapay zekâ oyuncusu (profil başına bir kez üretilir, maçlarla birlikte hareket eder)
function champPool(){let P=lsGet('evu_champ',null);if(!P||!Array.isArray(P.e)){const n=478+(Math.random()*31|0);P={e:Array.from({length:n},()=>RANK_BASE+RANK_STEP*RANK_MAXDIV+Math.round(700*Math.pow(Math.random(),2.3))).sort((a,b)=>b-a)};lsSet('evu_champ',P)}return P}
function champDrift(){const P=champSeeds();for(let i=0;i<12;i++){const k=Math.random()*P.e.length|0;P.e[k]=Math.max(RANK_BASE+RANK_STEP*RANK_MAXDIV,P.e[k]+Math.round((Math.random()-.48)*40))}const ix=P.e.map((e,i)=>i).sort((a,b)=>P.e[b]-P.e[a]);P.e=ix.map(i=>P.e[i]);P.s=ix.map(i=>P.s[i]);lsSet('evu_champ',P);return P}
function champRank(elo){const P=champPool();return {r:1+P.e.filter(x=>x>elo).length,n:P.e.length+1}}
function rankUpFx(d,d0,bitti){let K3=null;const o=document.createElement('div');o.className='rankup';
 o.innerHTML=`<div class="ruglow" style="--c:${divCol(d)}"></div><div class="rub">${rankBadge(d,260)}</div><div class="rut">YENİ DERECE</div><div class="run" style="color:${divCol(d)}">${divName(d)}</div>${d>=RANK_MAXDIV?(()=>{const cr=champRank(rankData().elo);return `<div class="rut" style="animation-delay:1.2s">Sıralama #${cr.r} / ${cr.n}</div>`})():''}<button class="btn" data-act="ru-ok">Harika!</button>`;
 $('#stage').appendChild(o);sfx.win();if(d0!=null&&b3Ok()){const b=o.querySelector('.rub');const q=rectOf(b);K3=B3.kupa(d0,d,{x:q.x+q.w/2-130,y:q.y+q.h/2-130,w:260,h:260});if(K3){b.style.visibility='hidden'}}setTimeout(()=>{if(sfx.chime)sfx.chime();if(!K3)burst(o.querySelector('.rub'),'spark',50)},K3?1350:700);
 o.addEventListener('click',e=>{if(e.target.closest('[data-act="ru-ok"]')){o.classList.add('out');if(K3)K3.kapat();setTimeout(()=>{o.remove();bitti&&bitti()},400)}})}
/* ================= ÇEVRİMİÇİ: SEZONLAR, ÇERÇEVELER, UNVANLAR, ROZETLER, GÖREVLER ================= */
const SEZ_DUS=50,SEZ_DUS_EF=100,MAST_N=100,DAY_MS=864e5;
const pad2=n=>String(n).padStart(2,'0');
function fmtH(n){n=+n||0;return Number.isInteger(n)?String(n):n.toLocaleString('tr-TR',{maximumFractionDigits:1})}
const dayKey=(t=new Date())=>`${t.getFullYear()}-${pad2(t.getMonth()+1)}-${pad2(t.getDate())}`;
const weekKey=(t=new Date())=>{const d=new Date(t.getFullYear(),t.getMonth(),t.getDate());d.setDate(d.getDate()-((d.getDay()+6)%7));return dayKey(d)};
const seasonId=(t=new Date())=>t.getFullYear()*12+t.getMonth();
const trCap=w=>w?w[0].toLocaleUpperCase('tr-TR')+w.slice(1):w;
const seasonName=s=>AY_ADLARI[((s%12)+12)%12].split(' ').map(trCap).join(' ')+' Sezonu';
const seasonShort=s=>trCap(AY_ADLARI[((s%12)+12)%12].split(' ').slice(0,-1).join(' '));
function seasonLeft(){const n=new Date(),e=new Date(n.getFullYear(),n.getMonth()+1,1),ms=e-n,d=Math.floor(ms/DAY_MS);return d>=1?`${d} gün kaldı`:`${Math.max(1,Math.ceil(ms/36e5))} saat kaldı`}
function leftTxt(ms){ms=Math.max(0,ms);const d=Math.floor(ms/DAY_MS),h=Math.floor(ms%DAY_MS/36e5),m=Math.floor(ms%36e5/6e4);return d?`${d} gün ${h} sa`:h?`${h} sa ${m} dk`:`${Math.max(1,m)} dk`}
function rkGet(){const R=rankData();R.frames=R.frames||[];R.gw=R.gw||{};R.gc=R.gc||{};R.hist=R.hist||[];R.sp=R.sp||[];R.ogods=R.ogods||[];R.pend=R.pend||[];if(!R.bw){R.bw={};R.hist.forEach(h=>{if(h.r==='w'&&CHARS[h.me])bwAdd(R,h.me,seasonId(new Date(h.t)))})}return R}
// sezon içinde hangi tarafla çevrimiçi maç kazanıldı (kart arkası ödülü için)
function bwAdd(R,ch,s){(R.bw[s]=R.bw[s]||{})[CHARS[ch].side]=1}
function rkSave(R){const cur=lsGet('evu_rank',{});if(cur.ttlT&&(!R.ttlT||cur.ttlT>R.ttlT)){R.ttl=cur.ttl;R.ttlT=cur.ttlT}lsSet('evu_rank',R)} // unvan başka yerde değiştiyse kaybolmasın
// ---- rastgele ama tutarlı (tohumlu) üretici ----
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rpick=(R,L)=>L[Math.floor(R()*L.length)%L.length];
function seedNick(R){let n=rpick(R,NICK_A)+rpick(R,NICK_B);n=n[0].toUpperCase()+n.slice(1);const r=R();
 if(r<.45)n+=(R()*99+1|0);else if(r<.6)n=n.toLowerCase()+'_'+(R()*9|0);else if(r<.7)n='xX'+n+'Xx';return n}
// ---- sezon çerçeveleri ----
const FR_COL=[['#cd8a52','#6a3a16','#f0b680'],['#dfe6ef','#5a6472','#ffffff'],['#ffd56a','#8a5a10','#fff1b8'],['#7fe8d6','#1f6a62','#d8fff8'],['#9cc4ff','#22408a','#e3efff'],['#ffa447','#7a3208','#ffe2bf']];
const FR_NAME=['Bronz','Gümüş','Altın','Platin','Elmas','Efsanevi'];
const CROWN_C={1:['#ffd56a','#8a5a10','Altın taç'],2:['#e4e9f0','#5a6472','Gümüş taç'],3:['#d9965e','#6a3a16','Bronz taç']};
let FRN=0;
function frameSVG(t,crown,cmp){const [c,d,l]=FR_COL[t],g='fg'+(++FRN);
 let s=`<svg viewBox="0 0 200 200" class="frsvg"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
 const ring=(r,w)=>`<circle cx="100" cy="100" r="${r}" fill="none" stroke="url(#${g})" stroke-width="${w}"/>`;
 if(t===5)s+=`<radialGradient id="${g}h"><stop offset=".6" stop-color="#ff8a2a" stop-opacity="0"/><stop offset=".72" stop-color="#ff8a2a" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset=".5" stop-color="#f2c14e"/><stop offset="1" stop-color="#8a5a10"/></linearGradient>`;
 s+='</defs>';
 if(t===0){s+=ring(76,9);for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=`<circle cx="${100+76*Math.cos(a)}" cy="${100+76*Math.sin(a)}" r="4.2" fill="${l}" stroke="${d}" stroke-width="1.5"/>`}}
 if(t===1){s+=ring(78,5)+ring(70,3);for(const k of [-1,1])s+=`<path d="M${100+k*80} 100c${k*16} -4 ${k*22} -22 ${k*8} -30c${-k*10} -6 ${-k*20} 4 ${-k*14} 12c${k*4} 6 ${k*12} 2 ${k*10} -4" fill="none" stroke="url(#${g})" stroke-width="5" stroke-linecap="round"/>`}
 if(t===2){for(let i=0;i<16;i++){const a=i*Math.PI/8,r1=82,r2=i%2?94:99;s+=`<path d="M${100+r1*Math.cos(a-.09)} ${100+r1*Math.sin(a-.09)}L${100+r2*Math.cos(a)} ${100+r2*Math.sin(a)}L${100+r1*Math.cos(a+.09)} ${100+r1*Math.sin(a+.09)}Z" fill="url(#${g})"/>`}s+=ring(76,9)+`<circle cx="100" cy="100" r="81" fill="none" stroke="${d}" stroke-width="1.5"/>`}
 if(t===3){s+=`<path d="M62 44L54 8L84 30Z M138 44L146 8L116 30Z" fill="url(#${g})" stroke="${d}" stroke-width="2"/>`+ring(77,8);for(let i=0;i<12;i++){const a=i*Math.PI/6+Math.PI/12,x=100+77*Math.cos(a),y=100+77*Math.sin(a);s+=`<path d="M${x-3} ${y}L${x} ${y-3.5}L${x+3} ${y}L${x} ${y+3.5}Z" fill="${l}"/>`}}
 if(t===4){for(const k of [-1,1])for(let j=0;j<4;j++){const yy=80+j*14;s+=`<path d="M${100+k*82} ${yy}q${k*22} ${-14+j*4} ${k*(34-j*5)} ${-4+j*6}q${-k*14} 6 ${-k*34} 10Z" fill="url(#${g})" stroke="${d}" stroke-width="1.2" opacity="${1-j*.12}"/>`}
  s+=ring(77,8)+`<path d="M100 2L112 22L100 30L88 22Z" fill="${l}" stroke="${d}" stroke-width="2"/>`}
 if(t===5){const B=g+'b';s+=`<circle cx="100" cy="100" r="112" fill="url(#${g}h)"/>`;
  for(let i=0;i<24;i++){const a=i*Math.PI/12-Math.PI/2;if(cmp&&Math.sin(a)>.35)continue;const long=i%2===0,r1=84,r2=long?(i%6===0?118:108):97,w=long?.07:.05;s+=`<path d="M${100+r1*Math.cos(a-w)} ${100+r1*Math.sin(a-w)}L${100+r2*Math.cos(a)} ${100+r2*Math.sin(a)}L${100+r1*Math.cos(a+w)} ${100+r1*Math.sin(a+w)}Z" fill="${long?`url(#${B})`:c}" stroke="${long?'#8a5a10':d}" stroke-width=".8"/>`}
  for(const k of [-1,1])for(let j=0;j<5;j++){const yy=78+j*13;s+=`<path d="M${100+k*84} ${yy}q${k*26} ${-18+j*5} ${k*(46-j*6)} ${-6+j*7}q${-k*18} 8 ${-k*46} 12Z" fill="${j%2?c:`url(#${B})`}" stroke="${j%2?d:'#8a5a10'}" stroke-width="1" opacity="${1-j*.1}"/>`}
  s+=`<circle cx="100" cy="100" r="88" fill="none" stroke="url(#${B})" stroke-width="4"/>`+ring(78,14)+`<circle cx="100" cy="100" r="70" fill="none" stroke="url(#${B})" stroke-width="3"/>`;
  const RU='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<24;i++){const a=i*Math.PI/12,x=100+78*Math.cos(a),y=100+78*Math.sin(a);s+=`<text x="${x.toFixed(1)}" y="${(y+3.5).toFixed(1)}" font-size="10" font-weight="bold" text-anchor="middle" fill="#fff4c4" transform="rotate(${(a*180/Math.PI+90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${RU[i]}</text>`}
  for(const x of [12,188])s+=`<path d="M${x} 91L${x+7} 100L${x} 109L${x-7} 100Z" fill="#7fe8d6" stroke="#fff4c4" stroke-width="1.5"/>`;
  if(!cmp)s+=`<path d="M58 176Q100 200 142 176L150 192Q100 214 50 192Z" fill="${c}" stroke="url(#${B})" stroke-width="3"/><path d="M100 168l7 12l-7 12l-7 -12Z" fill="#ff5a7a" stroke="#fff4c4" stroke-width="1.5"/>`;
  if(!crown)s+=`<path d="M86 18L84 4L93 10L100 -2L107 10L116 4L114 18Z" fill="url(#${B})" stroke="#8a5a10" stroke-width="1.5"/>`}
 if(crown){const [cc,cd]=CROWN_C[crown];s+=`<g transform="translate(100 ${cmp?24:16}) scale(${cmp?.8:1})"><path d="M-30 14L-34 -14L-16 0L0 -22L16 0L34 -14L30 14Z" fill="${cc}" stroke="${cd}" stroke-width="2.5" stroke-linejoin="round"/><rect x="-31" y="12" width="62" height="9" rx="3" fill="${cc}" stroke="${cd}" stroke-width="2"/><circle cx="0" cy="-22" r="4" fill="#ff5a7a" stroke="${cd}"/><circle cx="-34" cy="-14" r="3" fill="#7fe8d6" stroke="${cd}"/><circle cx="34" cy="-14" r="3" fill="#7fe8d6" stroke="${cd}"/><text x="0" y="11" font-size="12" font-weight="bold" text-anchor="middle" fill="${cd}">${crown}</text></g>`}
 return s+'</svg>'}
// çerçeveli portre (sz: dış kutu; portre iç %68)
function fpic(ch,fr,sz,cls=''){return `<div class="fpp ${cls}" style="width:${sz}px;height:${sz}px"><div class="fpi" style="background-image:url(&quot;${charPic(ch)}&quot;)"></div>${fr&&fr.t!=null?frameSVG(fr.t,fr.c):''}</div>`}
// ---- unvanlar (büyük rozet = çevrimiçi başarımlar) ----
const onTitles=()=>ACH.filter(a=>a.cat==='online');
const achName=id=>{const a=ACH.find(x=>x.id===id);return a?a.name:''};
const ttlHTML=(id,big)=>id?`<span class="ttlb${big?' big':''}">${esc(achName(id))}</span>`:'';
function myTitle(R=rkGet()){if(R.ttl&&ACHS[R.ttl])return R.ttl;const L=onTitles().filter(a=>ACHS[a.id]).sort((a,b)=>ACHS[b.id]-ACHS[a.id]);return L.length?L[0].id:null}
// ---- küçük rozetler ----
const QB_D={k:'d',n:'Günün Yiğidi'},QB_W={k:'w',n:'Haftanın Alpı'};
function doneAchs(){return ACH.filter(a=>a.cat!=='online'&&ACHS[a.id]&&(!TIER_OF[a.id]||TIER_OF[a.id].i===2)).sort((a,b)=>ACHS[b.id]-ACHS[a.id])}
function mySmall(ch){const R=rkGet(),Q=questData(),L=[],now=Date.now();
 if(Q.db>now)L.push(QB_D);if(Q.wb>now)L.push(QB_W);
 const ms=Object.keys(R.gw).filter(id=>R.gw[id]>=MAST_N&&CHARS[id]).sort((a,b)=>(a===ch?-1:b===ch?1:R.gw[b]-R.gw[a]));
 ms.forEach(id=>L.push({k:'m',c:id,n:CHARS[id].name+' Ustası'}));
 doneAchs().forEach(a=>L.push({k:'a',id:a.id,n:a.name}));return L}
function sbPill(b){const ic=b.k==='d'?'☀ ':b.k==='w'?'☾ ':b.k==='m'?`<i style="background-image:url(&quot;${charPic(b.c)}&quot;)"></i>`:'';
 const col=b.k==='d'?'qd':b.k==='w'?'qw':b.k==='m'?(CHARS[b.c].side==='red'?'mr':'mb'):'';return `<span class="sbd ${col}">${ic}${esc(b.n)}</span>`}
function sbRow(L,max=3,cls=''){if(!L||!L.length)return '';return `<div class="sbrow ${cls}">${L.slice(0,max).map(sbPill).join('')}${L.length>max?`<span class="sbd more">+${L.length-max}</span>`:''}</div>`}
function sbMed(b){const a=b.k==='a'?ACH.find(x=>x.id===b.id):null;
 if(b.k==='m')return `<span class="bmed m" title="${esc(b.n)}" style="--c:${CHARS[b.c].side==='red'?'#ff7a5a':'#7ab8ff'};background-image:url(&quot;${charPic(b.c)}&quot;)"></span>`;
 if(b.k==='d'||b.k==='w')return `<span class="bmed ${b.k}" title="${esc(b.n)}">${b.k==='d'?'☀':'☾'}</span>`;
 return `<span class="bmed a" title="${esc(b.n)}">${a?achIcon(a):''}</span>`}
function medCol(L,max=3){if(!L||!L.length)return '';return `<div class="bmeds">${L.slice(0,max).map(sbMed).join('')}${L.length>max?`<span class="bmore">+${L.length-max}</span>`:''}</div>`}
// ---- profiller ----
function mostOnChar(){const R=rkGet();const e=Object.entries(R.gc).filter(([id])=>CHARS[id]&&isUnlocked(id)).sort((a,b)=>b[1]-a[1]);if(e.length)return e[0][0];
 const s=Object.entries(STATS.byChar||{}).filter(([id])=>CHARS[id]&&isUnlocked(id)).sort((a,b)=>b[1].g-a[1].g);return s.length?s[0][0]:'erlik'}
function myFrame(R=rkGet()){if(R.fr==='none')return null;const sc=f=>f.t*10+(f.c?4-f.c:0),f=R.frames.find(x=>x.s===R.fr&&x.t===R.frt&&(x.c||0)===(R.frc||0))||(R.fr==null&&R.frames.length?R.frames.slice().sort((a,b)=>sc(b)-sc(a))[0]:null);return f?{t:f.t,c:f.c,s:f.s}:null}
function myProf(ch){const R=rkGet(),d=divOf(R.elo),pic=R.pic&&isUnlocked(R.pic)?R.pic:mostOnChar();
 const top=Object.entries(R.gc).sort((a,b)=>b[1]-a[1])[0],tg=R.g+R.cg;
 return {me:true,nick:profName(),elo:R.elo,d,pic,fr:myFrame(R),ttl:myTitle(R),sb:mySmall(ch||pic),g:tg,wr:tg?(R.w+R.cw)/tg:0,main:top?top[0]:pic,mainP:top&&tg?top[1]/tg:0,peak:divOf(R.peak),frames:R.frames.slice().reverse()}}
const AI_TT=[['on_first',0],['on_w25',1],['on_revenge',1],['rk_gold',2],['on_str5',2],['on_giant',2],['rk_plat',3],['on_w100',3],['on_10gods',3],['rk_dia',4],['on_str10',4],['q_d30',2],['q_w10',3],['se_6',3],['rk_champ',5],['on_mast3',5]];
function aiProf(s,elo,ch,rank){const R=rng(s),nick=seedNick(R),d=divOf(elo),t=tierOf(d);
 const pool=Object.keys(CHARS).filter(id=>!CHARS[id].master),main=ch||rpick(R,pool);
 // 11 tamamlanmış sezonluk geçmiş: her sezon sonunda ulaşılan derecenin ve altındaki henüz açılmamış çerçeveler birlikte kazanılır
 const cur=seasonId(),NS=11;let endT;
 if(t===5)endT=rank&&rank<=3?5:rank&&rank<=50?(R()<.8?5:4):(R()<.6?5:4);else endT=Math.max(0,t-(R()<.45?1:0));
 let n=t===5?6+Math.floor(R()*6):1+Math.floor(R()*NS);if(endT>=4)n=Math.max(n,4);n=Math.min(NS,n);
 const startT=Math.min(endT,R()<.7?0:1),frames=[];let own=-1,prevT=startT;
 for(let i=0;i<n;i++){const sid=cur-n+i;let tg=startT+Math.round((endT-startT)*Math.pow((i+1)/n,.8+R()*.6));if(R()<.15)tg--;
  tg=Math.max(0,prevT-1,Math.min(tg,prevT+2,endT));if(i===n-1)tg=endT;prevT=tg;
  for(let k=own+1;k<=tg;k++)frames.push({s:sid,t:k,c:0});own=Math.max(own,tg);
  if(tg===5&&rank&&rank<=20&&i<n-1&&R()<.12)frames.push({s:sid,t:5,c:1+Math.floor(R()*3)})}
 if(rank&&rank<=3)frames.push({s:cur-1,t:5,c:rank});
 const frSc=f=>f.t*10+(f.c?4-f.c:0),best=frames.slice().sort((a,b)=>frSc(b)-frSc(a))[0]||null;
 let fr=null;if(best){const q=R();fr=q<.8?best:q<.85?null:rpick(R,frames)}if(fr)fr={t:fr.t,c:fr.c};
 let tl=AI_TT.filter(x=>x[1]<=t).map(x=>x[0]);if(rank&&rank<=50)tl.push('se_top50');if(rank===1)tl.push('se_first');
 const ttl=R()<.5?tl[tl.length-1]:rpick(R,tl);
 const sb=[];if(R()<.35)sb.push(QB_D);if(R()<.25)sb.push(QB_W);if(R()<.3+.1*t)sb.push({k:'m',c:main,n:CHARS[main].name+' Ustası'});
 const fin=ACH.filter(a=>a.cat!=='online'&&a.cat!=='hid'&&(!TIER_OF[a.id]||TIER_OF[a.id].i===2)),na=Math.floor(R()*(4+t*7))+1;
 for(let i=0;i<na;i++){const a=rpick(R,fin);if(!sb.some(b=>b.id===a.id))sb.push({k:'a',id:a.id,n:a.name})}
 // kart arkası: %50 son sezon, %50 standart ya da oynadığı daha eski sezonlar; Platin ve üstünde %70 o derecenin arkası
 const B=rng(s^0x5bd1e995),bm=k=>BK_M[((cur-k)%12+12)%12],olds=[null,...Array.from({length:Math.max(0,n-1)},(_,i)=>bm(i+2)),...BK_T.slice(3,t)];
 const bk=t>=3&&B()<.7?BK_T[t]:B()<.5?bm(1):rpick(B,olds);
 const g=Math.floor(60+R()*260+t*140),wr=Math.min(.78,.44+R()*.1+t*.03);
 return {s,nick,elo,d,pic:main,fr,ttl,sb,g,wr,main,mainP:.25+R()*.4,peak:Math.max(d,best?(best.t===5?RANK_MAXDIV:best.t*3+2):0),rank,bk,frames:frames.slice().reverse()}}
// ---- görevler ----
const QPOOL={
 d:[{id:'d_win2',t:'2 çevrimiçi maç kazan',n:2,ev:'win'},{id:'d_play3',t:'3 çevrimiçi maç oyna',n:3,ev:'play'},{id:'d_rwin',t:'Bir dereceli maç kazan',n:1,ev:'rwin'},
  {id:'d_hit',t:'Bir günde rakibin sağlığına 10 hasar vur',n:1,ev:'hit'},{id:'d_red',t:'Yeraltı tanrısıyla bir çevrimiçi maç kazan',n:1,ev:'winred'},
  {id:'d_blue',t:'Gök tanrısıyla bir çevrimiçi maç kazan',n:1,ev:'winblue'},{id:'d_fast',t:'Bir çevrimiçi maçı 8 gün içinde kazan',n:1,ev:'fast'}],
 w:[{id:'w_rwin',t:'10 dereceli maç kazan',n:10,ev:'rwin'},{id:'w_gods',t:'3 farklı tanrıyla çevrimiçi maç kazan',n:3,ev:'gods'},{id:'w_str',t:'3 maçlık galibiyet serisi yap',n:3,ev:'streak'},
  {id:'w_play',t:'15 çevrimiçi maç oyna',n:15,ev:'play'},{id:'w_win',t:'8 çevrimiçi maç kazan',n:8,ev:'win'},{id:'w_hit',t:'5 maçta bir günde 10 hasar vur',n:5,ev:'hit'}]};
function qPick(kind,key){const R=rng([...key].reduce((a,c)=>a*31+c.charCodeAt(0)|0,kind==='d'?7:13)),L=QPOOL[kind].slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
 return L.slice(0,3).map(q=>({id:q.id,v:0,g:[]}))}
function questData(){const Q=Object.assign({db:0,wb:0,nd:0,nw:0},lsGet('evu_quest',{}));let ch=false;
 const dk=dayKey(),wk=weekKey();if(Q.dk!==dk){Q.dk=dk;Q.d=qPick('d',dk);Q.dd=false;ch=true}if(Q.wk!==wk){Q.wk=wk;Q.w=qPick('w',wk);Q.wd=false;ch=true}
 if(ch)lsSet('evu_quest',Q);return Q}
const qDef=id=>QPOOL.d.concat(QPOOL.w).find(q=>q.id===id);
function questMatch(o){const Q=questData(),now=Date.now(),out=[];
 const evs={play:1,win:o.won?1:0,rwin:o.won&&o.ranked?1:0,hit:o.hit?1:0,winred:o.won&&CHARS[o.ch].side==='red'?1:0,winblue:o.won&&CHARS[o.ch].side==='blue'?1:0,fast:o.won&&o.turn<=8?1:0};
 for(const kind of ['d','w'])for(const q of Q[kind]){const D=qDef(q.id);if(!D||q.v>=D.n)continue;
  if(D.ev==='gods'){if(o.won&&!(q.g||[]).includes(o.ch)){q.g=(q.g||[]).concat(o.ch);q.v=q.g.length}}
  else if(D.ev==='streak')q.v=Math.max(q.v,Math.min(D.n,o.streak));else q.v=Math.min(D.n,q.v+(evs[D.ev]||0));
  if(q.v>=D.n)out.push(D.t)}
 const R=rkGet();
 if(!Q.dd&&Q.d.every(q=>q.v>=qDef(q.id).n)){Q.dd=true;Q.db=now+DAY_MS;Q.nd++;R.pend.push({k:'qd'});if(Q.nd>=30)grant('q_d30')}
 if(!Q.wd&&Q.w.every(q=>q.v>=qDef(q.id).n)){Q.wd=true;Q.wb=now+7*DAY_MS;Q.nw++;R.pend.push({k:'qw'});if(Q.nw>=10)grant('q_w10')}
 rkSave(R);lsSet('evu_quest',Q);return out}
// ---- sezon geçişi ----
function seasonCheck(){const R=rkGet(),cur=seasonId();if(R.sz==null){R.sz=cur;if(R.g>0&&!R.sp.includes(cur))R.sp.push(cur);rkSave(R);return}if(R.sz>=cur)return;
 const prev=R.sz,played=R.sp.includes(prev),e0=R.elo,d0=divOf(e0),t0=tierOf(d0),got=[];let fr=null,crown=0,rk=null;
 if(played){if(d0>=RANK_MAXDIV){const P=champPool();rk=1+P.e.filter(x=>x>e0).length;if(rk<=3)crown=rk;if(rk<=50)grant('se_top50');if(rk===1)grant('se_first')}
  const own=R.frames.filter(f=>!f.c).map(f=>f.t);for(let k=0;k<=t0;k++)if(!own.includes(k)){R.frames.push({s:prev,t:k,c:0});got.push(k)}
  if(crown)R.frames.push({s:prev,t:5,c:crown});fr={s:prev,t:crown?5:t0,c:crown};R.fr=null}
 const bkL=[];for(const s of Object.keys(R.bw).map(Number).sort((a,b)=>a-b)){if(s>=cur)continue;for(const sd of ['red','blue'])if(R.bw[s][sd]){bkL.push(bkKey(BK_M[((s%12)+12)%12],sd));if(played&&s===prev)for(let k=3;k<=t0;k++)bkL.push(bkKey(BK_T[k],sd))}delete R.bw[s]}
 const bks=backAdd([...new Set(bkL)]);
 const drop=d0>=RANK_MAXDIV?SEZ_DUS_EF:SEZ_DUS;R.elo=Math.max(RANK_BASE,e0-drop);if(R.elo<RANK_BASE+RANK_MAXDIV*RANK_STEP)R.champ=0;
 {const P=champPool();P.e=P.e.map(x=>Math.max(RANK_BASE+RANK_STEP*RANK_MAXDIV,x-SEZ_DUS_EF));lsSet('evu_champ',P)}
 R.sz=cur;R.st=0;R.pend=R.pend.filter(p=>p.k!=='season');R.pend.unshift({k:'season',from:prev,to:cur,e0,e1:R.elo,fr,rk,got,bks});rkSave(R)}
// ---- bekleyen kutlamalar (sezon, görev rozetleri, ustalık) ----
let PEND_ON=false;
function pendRun(){if(PEND_ON||CUR_SCR!=='online')return;const R=rkGet();const p=R.pend.shift();if(!p)return;rkSave(R);PEND_ON=true;
 const done=()=>{PEND_ON=false;if(CUR_SCR==='online'){showMenu('online',false)}};
 if(p.k==='season')seasonFx(p,done);else badgeFx(p,done)}
function fxShell(cls,inner,done){const o=document.createElement('div');o.className='sezfx '+cls;o.innerHTML=inner;$('#stage').appendChild(o);
 o.addEventListener('click',e=>{if(e.target.closest('[data-act="sz-ok"]')){sfx.click();o.classList.add('out');setTimeout(()=>{o.remove();done&&done()},400)}});return o}
function seasonFx(p,done){const me=myProf(),d0=divOf(p.e0),d1=divOf(p.e1),fr=p.fr;
 const o=fxShell('season',`<div class="szglow"></div><h1 class="sztit">${seasonName(p.to)} Başladı</h1><div class="szsub">${seasonName(p.from)} sona erdi</div>
  <div class="szp">${fpic(me.pic,null,330,'szpic')}<div class="szfr">${fr?frameSVG(fr.t,fr.c):''}</div></div>
  <div class="sznm">${esc(me.nick)}</div><div class="szttl">${ttlHTML(me.ttl,true)}</div>
  <div class="szrk"><span class="szb">${rankBadge(d0,66)}</span><div><b class="szdn" style="color:${divCol(d0)}">${divName(d0)}</b><div class="szelo">ELO <b>${p.e0}</b> <em>−${p.e0-p.e1}</em></div></div></div>
  <div class="szmsg">${fr?`${(p.got||[]).length?`<b style="color:${FR_COL[fr.t][0]}">${(()=>{const n=p.got.map(k=>FR_NAME[k]);return n.length>1?n.slice(0,-1).join(', ')+' ve '+n[n.length-1]:n[0]})()}</b> ${p.got.length>1?'çerçevelerini':'çerçevesini'} kazandın!`:`Bu sezon yeni çerçeve açılmadı; ${FR_NAME[fr.t]} çerçeven zaten sende.`}${fr.c?` <b style="color:${CROWN_C[fr.c][0]}">${CROWN_C[fr.c][2]}</b> da senin: sezonu Efsanevi #${fr.c} bitirdin.`:''}`:'Geçen sezon dereceli maç oynamadığın için çerçeve kazanmadın.'}</div>
  ${(p.bks||[]).length?`<div class="szbk">${p.bks.map(k=>`<div>${bkFace(bkSd(k),k,CHARS[me.pic].side===bkSd(k)?me.pic:null)}<b>${bkName(k)}</b><span>${bkSub(k)}</span></div>`).join('')}</div>`:''}
  <button class="btn red" data-act="sz-ok">Devam</button>`,done);
 sfx.reveal();const el=o.querySelector('.szelo b'),t0=performance.now(),T=1500,del=1500;let sw=false;
 setTimeout(()=>{const step=n=>{const k=Math.min(1,(n-t0-del)/T),v=Math.round(p.e0-(p.e0-p.e1)*k);el.textContent=v;
   if(!sw&&divOf(v)!==d0){sw=true;o.querySelector('.szb').innerHTML=rankBadge(d1,66);const dn=o.querySelector('.szdn');dn.textContent=divName(d1);dn.style.color=divCol(d1);o.querySelector('.szb').classList.add('pop')}
   if(k<1&&o.isConnected)requestAnimationFrame(step);else{el.textContent=p.e1}};requestAnimationFrame(step);tone(330,.5,'triangle',.08)},del);
 setTimeout(()=>{if(!o.isConnected)return;o.classList.add('st3');if(fr){sfx.win();setTimeout(()=>{if(sfx.chime)sfx.chime();burst(o.querySelector('.szp'),'spark',50)},900)}},3300)}
function badgeFx(p,done){const me=myProf();let b,msg;
 if(p.k==='qd'){b=QB_D;msg='Günlük görevlerin hepsini tamamladın! Bu rozet 24 saat boyunca isminin altında görünecek.'}
 else if(p.k==='qw'){b=QB_W;msg='Haftalık görevlerin hepsini tamamladın! Bu rozet 7 gün boyunca isminin altında görünecek.'}
 else if(p.k==='mast'){b={k:'m',c:p.c,n:CHARS[p.c].name+' Ustası'};msg=`${CHARS[p.c].name} ile ${MAST_N} dereceli maç kazandın! Bu ustalık rozeti kalıcıdır; ${CHARS[p.c].name} ile oynarken öne çıkar.`}
 else{done&&done();return}
 const o=fxShell('badge',`<div class="szglow"></div><h1 class="sztit">Yeni Rozet</h1><div class="szp">${fpic(p.k==='mast'?p.c:me.pic,me.fr,330)}</div>
  <div class="sznm">${esc(me.nick)}</div><div class="szttl in">${ttlHTML(me.ttl,true)}</div><div class="szbd">${sbPill(b)}</div><div class="szmsg in2">${msg}</div><button class="btn red" data-act="sz-ok">Devam</button>`,done);
 sfx.reveal();setTimeout(()=>{if(!o.isConnected)return;sfx.win();setTimeout(()=>{if(sfx.chime)sfx.chime();burst(o.querySelector('.szbd'),'spark',36)},500)},900)}
// ---- maç sonucu ----
function onlineResult(won,draw,tie){const wp=tie?.5:1,R=rkGet(),c=G.cfg.online,me=G.players[G.me],ch=me.charId,today=dayKey(),opP=G.players.find(p=>p!==me),oc=c.oChar||(opP&&opP.charId);
 R.gc[ch]=(R.gc[ch]||0)+1;R.ost=won?(R.ost||0)+1:0;
 if(won){bwAdd(R,ch,seasonId());grant('on_first');STATS.onWins=(STATS.onWins||0)+wp;if(!R.ogods.includes(ch))R.ogods.push(ch);if(R.ogods.length>=10)grant('on_10gods')}
 let msg='',up=null,from=null,sandik=null,delta=null,bon=[];
 if(!c.ranked){R.cg++;if(won)R.cw+=wp}
 else{const before=R.elo,dB=divOf(before),E=1/(1+Math.pow(10,(c.oElo-before)/400)),S=draw?.5:won?1:0;
  const dlOf=S=>{let x=Math.round(40*(S-E));if(S===1)x=Math.max(14,x);if(S===0)x=Math.min(-10,x);return x};
  let dl=tie?Math.round((dlOf(S)+dlOf(.5))/2):dlOf(S); // can farkıyla: (galibiyet/yenilgi ELO'su + beraberlik ELO'su) / 2
  if(won){R.st=(R.st||0)+1;R.bst=Math.max(R.bst||0,R.st);if(R.fwd!==today){R.fwd=today;bon.push(['günün ilk galibiyeti',10])}if(R.st>=3)bon.push([`seri (${R.st})`,Math.min(15,5*(R.st-2))])}else R.st=0;
  const bsum=bon.reduce((a,b)=>a+b[1],0);
  R.elo=Math.max(RANK_BASE,before+dl+bsum);if(dB>=RANK_MAXDIV)R.champ=1;if(R.champ)R.elo=Math.max(R.elo,RANK_BASE+RANK_MAXDIV*RANK_STEP); // Efsanevi'den sezon içinde düşülmez
  R.peak=Math.max(R.peak,R.elo);R.g++;if(won)R.w+=wp;delta=R.elo-before;
  const cs=seasonId();if(!R.sp.includes(cs)){R.sp.push(cs);if(R.sp.length>=6)grant('se_6')}
  if(won){const g0=R.gw[ch]||0;R.gw[ch]=g0+wp;if(g0<MAST_N&&R.gw[ch]>=MAST_N){R.pend.push({k:'mast',c:ch});if(Object.values(R.gw).filter(v=>v>=MAST_N).length>=3)grant('on_mast3')}
   if(R.st>=5)grant('on_str5');if(R.st>=10)grant('on_str10');if(c.oElo-before>=200)grant('on_giant')}
  c.oElo=Math.max(RANK_BASE,c.oElo-dl);
  champDrift();const dA=divOf(R.elo);STATS.rankPeak=Math.max(STATS.rankPeak||0,dA);if(dA>=9)grant('rk_plat');
  msg=`Dereceli: ELO ${before} → ${R.elo} (${delta>=0?'+':''}${delta}${bon.length?`; maç ${dl>=0?'+':''}${dl}, ${bon.map(b=>`${b[0]} +${b[1]}`).join(', ')}`:''}).`;
  if(dA>=RANK_MAXDIV){const cr=champRank(R.elo);msg+=` Efsanevi sıralaması: #${cr.r} / ${cr.n}.`}
  if(dA>dB)korkSay(dA>=RANK_MAXDIV?'korkut_sampiyon':korkPick('korkut_rutbe_yuksel',2),5200);else if(dA<dB)korkSay(korkPick('korkut_rutbe_dus',2),4500);
  if(dA>dB)msg+=` Yeni derecen: ${divName(dA)}!`;else if(dA<dB)msg+=` Derecen düştü: ${divName(dA)}.`;else if(dA<RANK_MAXDIV)msg+=` Sıradaki derece için ${RANK_BASE+(dA+1)*RANK_STEP-R.elo} puan.`;
  up=dA>dB?dA:null;from=dB}
 if(won&&c.rmLost)grant('on_revenge');
 const op=c.op||{s:0};
 R.hist.unshift({t:Date.now(),me:ch,op:{s:op.s,n:c.oNick,c:oc,e:c.oElo},tie:!!tie,r:draw?'d':won?'w':'l',dl:delta,rk:!!c.ranked});R.hist=R.hist.slice(0,10);
 rkSave(R);
 const qd=questMatch({won,ranked:!!c.ranked,ch,hit:!!G.qHit,turn:G.turn,streak:R.ost});
 if(qd.length)msg+=` Görev tamamlandı: ${qd.join(', ')}.`;
 if(won&&c.ranked){sandik=sandikHak(ch);if(sandik)msg+=` Günün ${sandik.no}. sandığını kazandın.`}
 return {msg,up,from,sandik,delta,bon}}
// ---- profil kartı ----
function profCard(P){const d=P.d,fr=P.fr,isEf=d>=RANK_MAXDIV;let rk='';if(isEf){const r=P.rank||(P.me?champRank(P.elo).r:null);if(r)rk=` #${r}`}
 const st=[[fmtN(P.g),'maç'],[`%${Math.round(P.wr*100)}`,'galibiyet'],[CHARS[P.main]?CHARS[P.main].name:'-',`en çok (%${Math.round(P.mainP*100)})`],[divName(P.peak).replace('Efsanevi','Efs.'),'en yüksek']];
 return `<div class="pcard2"><div class="pcl"><div class="pcpic">${fpic(P.pic,fr,250)}</div><div class="pcnm">${esc(P.nick)}</div>${ttlHTML(P.ttl,true)}${sbRow(P.sb,3,'pc')}
  <div class="pcrk">${rankBadge(d,58)}<div><b style="color:${divCol(d)}">${divName(d)}${rk}</b><span>ELO <b>${P.elo}</b></span></div></div></div>
  <div class="pcr"><div class="pcst">${st.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  ${P.frames&&P.frames.length?`<div class="pcfl">Sezon çerçeveleri</div><div class="pcfr">${P.frames.map(f=>`<div>${fpic(P.pic,f,70)}<span>${seasonShort(f.s)}</span><em style="color:${FR_COL[f.t][0]}">${FR_NAME[f.t]}${f.c?' #'+f.c:''}</em></div>`).join('')}</div>`:''}
  ${P.sb&&P.sb.length>3?`<div class="pcfl">Rozetler (${P.sb.length})</div><div class="pcall">${P.sb.map(sbPill).join('')}</div>`:''}
  <button class="btn" data-act="close-rules" style="align-self:center;margin-top:6px">Kapat</button></div></div>`}
function showProf(P){rbody().innerHTML=profCard(P);$('#rules').classList.remove('hidden');if(MOBIL)mobText(rbody());sfx.click();
 rbody().querySelectorAll('.pcr .pcall,.pcr .pcfr').forEach(L=>{const chk=()=>{const ov=L.scrollHeight-L.clientHeight>2,end=L.scrollTop+L.clientHeight>=L.scrollHeight-4;L.classList.toggle('ovf',ov&&!end);const h=L.nextElementSibling;if(h&&h.classList.contains('pchint'))h.style.visibility=ov&&!end?'visible':'hidden'};
  L.insertAdjacentHTML('afterend','<div class="pchint">kaydır ↓</div>');L.addEventListener('scroll',chk,{passive:true});requestAnimationFrame(chk)})}
// ---- sıralama listesi ----
function champSeeds(){const P=champPool();if(!Array.isArray(P.s)||P.s.length!==P.e.length){P.s=P.e.map(()=>Math.random()*2147483647|0);lsSet('evu_champ',P)}return P}
function boardRows(){const P=champSeeds(),R=rkGet(),me=divOf(R.elo)>=RANK_MAXDIV,myR=me?1+P.e.filter(x=>x>R.elo).length:null,rows=[];let ai=0;
 for(let r=1;r<=50;r++){if(me&&r===myR){rows.push({me:true,r});continue}const i=ai++;if(i>=P.e.length)break;rows.push({i,r,e:P.e[i],s:P.s[i]})}
 return {rows,myR,me}}
const MENU_ON2={
 onprof:()=>{const R=rkGet(),P=myProf(),L=unlockedChars().filter(id=>CHARS[id]&&!CHARS[id].master),pic=P.pic,T=onTitles(),MF=myFrame(R),fid=MF?MF.s:'none';
  return `<div class="scr onp"><h2 class="gold">Profil</h2><div class="onpw">
   <div class="onpl">${fpic(pic,P.fr,250)}<div class="pcnm">${esc(P.nick)}</div>${ttlHTML(P.ttl,true)}${sbRow(P.sb,3)}<div class="onpr">${rankBadge(P.d,46)}<span style="color:${divCol(P.d)}">${divName(P.d)}</span> · ELO ${P.elo}</div></div>
   <div class="onpr2">
    <div class="onsec"><b>Portre</b><small>açık karakterlerin</small></div><div class="onpics">${L.map(id=>`<div class="opc ${id===pic?'on':''}" data-act="m-on-pf-pic-${id}" style="background-image:url(&quot;${charPic(id)}&quot;)" title="${CHARS[id].name}"></div>`).join('')}</div>
    <div class="onsec"><b>Çerçeve</b><small>sezon sonunda kazanılır</small></div><div class="onfrs"><div class="ofr ${fid==='none'?'on':''}" data-act="m-on-pf-fr-none">${fpic(pic,null,84)}<span>Yok</span></div>${R.frames.slice().reverse().map(f=>`<div class="ofr ${MF&&f.s===MF.s&&f.t===MF.t&&(f.c||0)===(MF.c||0)?'on':''}" data-act="m-on-pf-fr-${f.s}_${f.t}_${f.c||0}">${fpic(pic,f,84)}<span>${seasonShort(f.s)} · ${FR_NAME[f.t]}${f.c?' #'+f.c:''}</span></div>`).join('')||''}${R.frames.length?'':'<div class="onnote">Henüz çerçeven yok. Bir sezonda dereceli oyna; sezon bitince o derecenin çerçevesi senin olur.</div>'}</div>
    <div class="onsec"><b>Kart arkası</b><small>Yeraltı ve Gök ayrı seçilir</small></div><div class="onbks">${['red','blue'].map(sd=>{const LB=[null,...tmgGet().bk.filter(k=>ART[k]&&bkSd(k)===sd)],C=CHARS[pic].side===sd?pic:null;return `<div class="onbk ${sd}"><em>${sd==='red'?'Yeraltı':'Gök'}</em><div>${LB.map(k=>`<div class="obk ${backSel(sd)===k?'on':''}" data-act="m-on-pf-bk-${sd}-${k||0}">${bkFace(sd,k,C)}<span>${bkName(k)}</span></div>`).join('')}</div></div>`}).join('')}</div><div class="onnote">Sezonda o tarafla en az 1 çevrimiçi maç kazan; sezon bitince ayın kart arkası senin olur.</div>
    <div class="onsec"><b>Büyük rozet (unvan)</b><small>son kazanılan otomatik takılır</small></div><div class="onttl">${T.map(a=>ACHS[a.id]?`<span class="ott ${a.id===P.ttl?'on':''}" data-act="m-on-pf-tt-${a.id}" title="${esc(a.desc)}">${esc(a.name)}</span>`:`<span class="ott lock" title="${esc(a.desc)}">🔒 ${esc(a.name)}</span>`).join('')}</div>
    <div class="onsec"><b>Küçük rozetler</b><small>otomatik, seçilmez · ${P.sb.length} rozet</small></div><div class="pcall">${P.sb.map(sbPill).join('')||'<span class="onnote">Görevleri tamamla, tanrı ustalığı kazan ya da başarımların tüm seviyelerini bitir.</span>'}</div>
   </div></div><div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 onrank:()=>{const {rows,myR,me}=boardRows(),R=rkGet(),M=myProf();
  const row=(x)=>{if(x.me)return `<div class="lbr me" data-act="m-on-pc-me"><b class="lbn">${x.r}</b>${fpic(M.pic,M.fr,70)}<div class="lbm"><b>${esc(M.nick)}</b>${ttlHTML(M.ttl)}</div><div class="lbd">${rankBadge(M.d,40)}<span>${divName(M.d)}</span></div><b class="lbe">${M.elo}</b></div>`;
   const A=aiProf(x.s,x.e,null,x.r);return `<div class="lbr" data-act="m-on-pc-lb-${x.r}"><b class="lbn">${x.r}</b>${fpic(A.pic,A.fr,70)}<div class="lbm"><b>${esc(A.nick)}</b>${ttlHTML(A.ttl)}</div><div class="lbd">${rankBadge(A.d,40)}<span>${divName(A.d)}</span></div><b class="lbe">${A.elo}</b></div>`};
  const mine=me&&myR<=50?'':`<div class="lbr me pin" data-act="m-on-pc-me"><b class="lbn">${me?'#'+myR:'–'}</b>${fpic(M.pic,M.fr,70)}<div class="lbm"><b>${esc(M.nick)}</b>${ttlHTML(M.ttl)}</div><div class="lbd">${rankBadge(M.d,40)}<span>${divName(M.d)}</span></div><b class="lbe">${M.elo}</b></div>`;
  return `<div class="scr onr"><h2 class="gold">Sıralama · ${seasonName(seasonId())}</h2><div class="lead" style="font-size:15px;margin-top:-6px">İlk 50 batur · bir oyuncuya dokununca profil kartı açılır</div>
   <div class="lblist">${rows.map(row).join('')}</div>${mine}<div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 onhist:()=>{const R=rkGet();
  return `<div class="scr onh"><h2 class="gold">Maç Geçmişi</h2><div class="lead" style="font-size:15px;margin-top:-6px">Son 10 maç · rakibe dokununca profil kartı açılır</div>
   <div class="hlist">${R.hist.length?R.hist.map((h,i)=>{const dt=new Date(h.t),td=dayKey(dt)===dayKey()?'Bugün':dayKey(dt)===dayKey(new Date(Date.now()-DAY_MS))?'Dün':`${pad2(dt.getDate())}.${pad2(dt.getMonth()+1)}`;
    return `<div class="hrw" data-act="m-on-pc-h-${i}"><div class="hpp"><div class="cpi" style="background-image:url(&quot;${charPic(h.me)}&quot;)"></div><i>vs</i><div class="cpi" style="background-image:url(&quot;${charPic(h.op.c||'erlik')}&quot;)"></div></div>
     <div class="hnm"><b>${esc(h.op.n||'?')}</b><span>${CHARS[h.op.c]?CHARS[h.op.c].name:''} · ELO ${h.op.e}</span></div><b class="${h.r}">${(h.r==='w'?'Zafer':h.r==='l'?'Yenilgi':'Berabere')+(h.tie?' ½':'')}</b>
     <b class="${h.dl>0?'w':h.dl<0?'l':''}">${h.dl==null?'–':(h.dl>=0?'+':'')+h.dl}</b><span class="hdt">${h.rk?'Dereceli':'Hızlı'} · ${td} ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}</span></div>`}).join(''):'<div class="onnote" style="text-align:center;padding:40px">Henüz çevrimiçi maç oynamadın.</div>'}</div>
   <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`},
 onquest:()=>{const Q=questData(),now=Date.now(),P=myProf(),n=new Date(),dEnd=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),wEnd=new Date(weekKey()+'T00:00:00');wEnd.setDate(wEnd.getDate()+7);
  const box=(k,L,ok,end,b,act)=>`<div class="qbox ${k}"><div class="qhd"><b>${k==='d'?'Günlük':'Haftalık'} · ${L.filter(q=>q.v>=qDef(q.id).n).length}/3</b><span>yenilenme: ${leftTxt(end-now)}</span></div>
   <div class="qrw2">Ödül: ${sbPill(b)}${act>now?`<em>etkin · ${leftTxt(act-now)}</em>`:''}</div>
   ${L.map(q=>{const D=qDef(q.id),ok=q.v>=D.n;return `<div class="qrow ${ok?'ok':''}"><span>${ok?'✓ ':''}${D.t}</span><div class="qbar"><i style="width:${Math.min(100,q.v/D.n*100)}%"></i></div><b>${Math.min(q.v,D.n)}/${D.n}</b></div>`}).join('')}</div>`;
  return `<div class="scr onq"><h2 class="gold">Görevler</h2><div class="lead" style="font-size:15px;margin-top:-6px">Yalnızca çevrimiçi maçlarda ilerler. Üç görevin hepsini bitir, rozeti kazan.</div>
   <div class="qwrap">${box('d',Q.d,Q.dd,dEnd,QB_D,Q.db)}${box('w',Q.w,Q.wd,wEnd,QB_W,Q.wb)}</div>
   <div class="qme">${fpic(P.pic,P.fr,130)}<div><div class="pcnm" style="font-size:24px">${esc(P.nick)}</div>${ttlHTML(P.ttl)}${sbRow(P.sb,3)}</div></div>
   <div class="vbtns"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`}
};
const HUB_IC={
 prof:'<path d="M32 14c-9 0-15 7-15 16v5c0 6 6 11 15 11s15-5 15-11v-5c0-9-6-16-15-16Z"/><path d="M32 6v8M17 30h30M26 46v4M38 46v4M12 58c4-6 11-8 20-8s16 2 20 8"/>',
 rank:'<path d="M8 56h48M12 56V36h13v20M25 56V26h14v30M39 56V42h13v14"/><path d="M24 16l3-8 5 5 5-5 3 8Z"/>',
 hist:'<path d="M16 10h30a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H18M16 10a6 6 0 0 0-6 6v4h12v-4a6 6 0 0 0-6-6ZM22 16v36a6 6 0 0 1-6 6"/><path d="M30 24h14M30 33h14M30 42h9"/>',
 quest:'<path d="M32 6l6 18h18l-14 11 5 19-15-11-15 11 5-19L8 24h18Z"/><circle cx="32" cy="31" r="4"/>'};
const hubIc=k=>`<svg viewBox="0 0 64 64" class="hubic"><g fill="none" stroke="#e2b04a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${HUB_IC[k]}</g></svg>`;
const SWORDS_IC=(()=>{const sw='<path d="M32 1L35 7V43H29V7Z" fill="url(#swg)" stroke="#9a6a1c" stroke-width="1"/><path d="M32 6V41" stroke="#fff1b8" stroke-width="1"/><path d="M23 44H41M32 46V55" fill="none" stroke="#e2b04a" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="58.5" r="3" fill="#e2b04a"/>';
 return `<svg viewBox="0 0 64 64" class="swic"><defs><linearGradient id="swg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e2b04a"/><stop offset="1" stop-color="#9a6a1c"/></linearGradient></defs><g transform="rotate(38 32 32)">${sw}</g><g transform="rotate(-38 32 32)">${sw}</g></svg>`})();
// çevrimiçi menü eylemleri (profil, kart, rövanş)
function onlineAct2(a){const R=rkGet();
 if(a==='prof'||a==='rank'||a==='hist'||a==='quest'){showMenu('on'+a);return true}
 if(a.startsWith('pf-pic-')){R.pic=a.slice(7);rkSave(R);sfx.click();showMenu('onprof',false);return true}
 if(a.startsWith('pf-fr-')){const v=a.slice(6);if(v==='none')R.fr='none';else{const [ss,tt,cc]=v.split('_').map(Number);R.fr=ss;R.frt=tt;R.frc=cc||0}rkSave(R);sfx.click();showMenu('onprof',false);return true}
 if(a.startsWith('pf-bk-')){const m=/^pf-bk-(red|blue)-(.+)$/.exec(a),o=$('.onpr2'),sc=o?o.scrollTop:0,xs=[...document.querySelectorAll('.onbk>div')].map(e=>e.scrollLeft);if(m)backUse(m[1],m[2]);sfx.flip();showMenu('onprof',false);if($('.onpr2'))$('.onpr2').scrollTop=sc;document.querySelectorAll('.onbk>div').forEach((e,i)=>e.scrollLeft=xs[i]||0);return true}
 if(a.startsWith('pf-tt-')){R.ttl=a.slice(6);R.ttlT=Date.now();rkSave(R);sfx.click();showMenu('onprof',false);return true}
 if(a==='pc-me'){showProf(myProf());return true}
 if(a.startsWith('pc-lb-')){const r=+a.slice(6),{rows}=boardRows(),x=rows.find(y=>y.r===r);if(x&&!x.me)showProf(aiProf(x.s,x.e,null,x.r));return true}
 if(a.startsWith('pc-h-')){const h=R.hist[+a.slice(5)];if(h){const A=aiProf(h.op.s||1,h.op.e,h.op.c);A.nick=h.op.n||A.nick;showProf(A)}return true}
 return false}
// rövanş: ilk istekte %60, aynı rakiple her yeni istekte %10 azalır
function rematchAsk(){if(!G||!G.cfg.online||!LASTCFG)return;const c0=G.cfg,o=c0.online,k=o.rmN||0,p=Math.max(0,.6-.1*k),me=G.players[G.me],won=G.endWon;
 const b=document.querySelector('[data-act="e-rematch"]');if(!b||b.disabled)return;b.disabled=true;b.innerHTML='Rakip düşünüyor…';sfx.click();
 setTimeout(()=>{if(!$('#end')||$('#end').classList.contains('hidden'))return;
  if(Math.random()<p){b.innerHTML='Rövanş kabul edildi!';sfx.reveal();
   const cfg=JSON.parse(JSON.stringify(c0));delete cfg._base;const R=rkGet();cfg.online.rmN=k+1;cfg.online.rmLost=!won;cfg.online.elo={[me.side]:R.elo,[other(me).side]:cfg.online.oElo};
   if(cfg.online.op)cfg.online.op.elo=cfg.online.oElo;oxApply(cfg,me.side,me.charId);
   setTimeout(()=>{$('#end').classList.add('hidden');document.querySelectorAll('.rankup').forEach(x=>x.remove());startGame(cfg)},900)}
  else{b.innerHTML='Rakip rövanşı kabul etmedi';b.classList.add('no');sfx.lose&&sfx.lose()}},1600+Math.random()*1400)}

Object.assign(MENU,MENU_ON2);
/* ================= CANLI GÖRSELLER ================= */
const GFXK=MOBIL?.6:1; // telefonda çizimler daha küçük yapılır, ekranda büyütülür (hız için)
function gRnd(s){let q=s|0;return()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---- savaş alanı: gök dağları ve yeraltı lavı ---- */
const SKYP={
 safak:{g:['#24305e','#b8607a','#f2b27a'],m:['#7a5a80','#4b3a62','#251f3e'],s:[.16,.76],c:'#ffd9a0',st:40},
 ogle:{g:['#1f5fae','#4f93d0','#a9cfee'],m:['#6f9ac2','#41709c','#234a72'],s:[.46,.6],c:'#fffbe0',st:0},
 aksam:{g:['#1c1c4e','#8a3560','#f07a3a'],m:['#7a3a60','#451f48','#1f1030'],s:[.7,.76],c:'#ffd9a0',st:70},
 gece:{g:['#040818','#10245a','#33549c'],m:['#24407c','#152a5c','#0a1536'],s:[.63,.6],c:'#e8f0ff',st:260}};
const DAYS=['safak','ogle','aksam','gece'];let DAYP='safak';
function gRidge(x,R,W,H,y0,amp,col,sd,rim){const P=[];for(let i=0;i<=80;i++)P.push([i/80*W,y0-amp*(.55*Math.abs(Math.sin(i*.19+sd))+.3*Math.abs(Math.sin(i*.47+sd*2))+.12*R())]);
 x.beginPath();x.moveTo(0,H);P.forEach(p=>x.lineTo(...p));x.lineTo(W,H);x.closePath();x.fillStyle=col;x.fill();
 if(rim){x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.strokeStyle=rim;x.lineWidth=2;x.stroke()}}
function skyDraw(c,W,H,t,bot){const S=SKYP[t],R=gRnd(11),x=c.getContext('2d'),base=bot?H*.52:H;c.width=W*GFXK;c.height=H*GFXK;x.scale(GFXK,GFXK);
 let g=x.createLinearGradient(0,0,0,base);g.addColorStop(0,S.g[0]);g.addColorStop(.6,S.g[1]);g.addColorStop(1,S.g[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle='#fff';for(let i=0;i<S.st;i++){x.globalAlpha=R();const s=.6+R()*1.9;x.fillRect(R()*W,R()*base*.75,s,s)}x.globalAlpha=1;
 const sx=S.s[0]*W,sy=S.s[1]*base;g=x.createRadialGradient(sx,sy,10,sx,sy,330);g.addColorStop(0,S.c);g.addColorStop(.12,S.c+'aa');g.addColorStop(1,S.c+'00');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle=S.c;x.beginPath();if(t==='gece'){x.arc(sx,sy,38,.9,5);x.quadraticCurveTo(sx-22,sy+4,sx+23.6,sy+29.8)}else x.arc(sx,sy,42,0,7);x.fill();
 gRidge(x,R,W,H,base-25,95,S.m[0],1,S.c+'55');gRidge(x,R,W,H,base-10,70,S.m[1],3.3);gRidge(x,R,W,H,base+5,45,S.m[2],6.1);
 if(bot){g=x.createLinearGradient(0,base-20,0,H);g.addColorStop(0,S.m[2]+'00');g.addColorStop(.6,'#050814');x.fillStyle=g;x.fillRect(0,base-20,W,H)}}
function lavaDraw(c,gl,W,H){const R=gRnd(7),x=c.getContext('2d'),y=gl.getContext('2d');for(const q of [c,gl]){q.width=W*GFXK;q.height=H*GFXK}x.scale(GFXK,GFXK);y.scale(GFXK,GFXK);
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16060a');g.addColorStop(.5,'#2a0a0a');g.addColorStop(1,'#120306');x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(W*.4,H*.5,20,W*.4,H*.5,640);g.addColorStop(0,'rgba(255,110,30,.28)');g.addColorStop(1,'rgba(255,60,10,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
 const crack=(px,py,a,l,w)=>{if(w<1||l<9)return;const P=[[px,py]];for(let i=0;i<7;i++){a+=(R()-.5);px+=Math.cos(a)*l;py+=Math.sin(a)*l*.38;if(py<8)py=8+R()*12;P.push([px,py]);if(R()<.2)crack(px,py,a+(R()<.5?-1:1)*(.5+R()*.7),l*.7,w*.6)}
  const ln=(q,k,col)=>{q.lineCap=q.lineJoin='round';q.strokeStyle=col;q.lineWidth=w*k;q.beginPath();P.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.stroke()};
  ln(x,3.6,'rgba(120,30,8,.45)');ln(x,1.6,'#b8480f');ln(x,.6,'#ffb050');ln(y,8,'rgba(255,90,15,.14)');ln(y,3.4,'rgba(255,130,40,.34)');ln(y,1,'#ffe9a8')};
 for(const [a,b,c2,l,w] of [[.01,190,-.1,62,3],[.32,210,.25,58,2.4],[.79,70,2.7,66,3.2],[.47,30,1.2,40,1.8],[.11,20,.9,44,1.8],[.62,150,-.4,40,1.6],[.95,330,3.4,52,2]])crack(a*W,b,c2,l,w)}
const fieldSplit=()=>MOBIL?408:449;
/* ---- hareketli manzara (WebGL): gökte bulut, güneş, ay, dağ, göl; yeraltında akan lav. WebGL yoksa eski düz çizim ---- */
const FGL_FS=`precision highp float;uniform vec2 R;uniform float T,S,K,Q;uniform vec4 D;uniform vec4 O;uniform vec2 P;uniform sampler2D N;
float AX=1.;float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture2D(N,(i+f+.5)/256.).r;}
const mat2 M=mat2(1.62,1.22,-1.22,1.62);
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=M*p+3.7;a*=.5;}return s/.97;}
float f3(vec2 p){return (n(p)*.57+n(M*p)*.29+n(M*M*p)*.14);}
float rg(float x,float s){float r=0.,a=.55;for(int i=0;i<5;i++){r+=a*(1.-abs(2.*n(vec2(x,s))-1.));x=x*2.07+1.3;s+=7.3;a*=.47;}return r;}
vec3 pk(vec3 a,vec3 b,vec3 c,vec3 d){return a*D.x+b*D.y+c*D.z+d*D.w;}
vec3 sky(vec2 u,float lo){
 vec3 zen=pk(vec3(.13,.17,.38),vec3(.09,.32,.66),vec3(.14,.10,.30),vec3(.012,.03,.10)),hor=pk(vec3(.95,.62,.45),vec3(.62,.80,.93),vec3(.96,.45,.22),vec3(.13,.24,.46)),mid=pk(vec3(.62,.38,.50),vec3(.30,.56,.84),vec3(.58,.22,.36),vec3(.05,.11,.28));
 vec3 c=mix(hor,mid,smoothstep(0.,.34,u.y));c=mix(c,zen,smoothstep(.26,.95,u.y));
 vec3 sc=pk(vec3(1.,.72,.42),vec3(1.,.95,.80),vec3(1.,.52,.22),vec3(1.,.6,.3));
 float ds=length((u-O.xy)*vec2(AX,1.)),dm=length((u-O.zw)*vec2(AX,1.));
 c+=sc*(exp(-ds*3.2)*.42+exp(-ds*11.)*.5)*(1.-D.w);c+=vec3(.45,.6,1.)*(exp(-dm*4.)*.22+exp(-dm*14.)*.35)*D.w;
 if(lo<.5&&D.w>.02){vec2 g=u*46.,id=floor(g);float h=n(id*7.13+.5);vec2 o=fract(g)-.5-(vec2(n(id*3.1+9.),n(id*5.7+2.))-.5)*.7;c+=vec3(.85,.92,1.)*smoothstep(.11,0.,length(o))*step(.62,h)*(.45+.55*sin(T*(1.+h*2.)+h*80.))*D.w*smoothstep(.02,.3,u.y);}
 c=mix(c,sc*1.15+.12,smoothstep(.078,.071,ds)*(1.-D.w));
 float md=smoothstep(.066,.060,dm);if(md>0.&&D.w>.01){vec2 q=(u-O.zw)*vec2(AX,1.)/.066;float cr=f3(q*2.6+20.);float sh=smoothstep(-.55,.35,q.x*.8+q.y*.35+.15);c=mix(c,vec3(.93,.95,1.)*(.55+.55*cr)*(.12+.88*sh)+vec3(.02,.03,.07),md*min(1.,D.w*1.6));}
 vec2 q=vec2((u.x-1.75)*AX/(.55+.55*u.y),u.y*4.6/(.55+.75*u.y))*1.25+vec2(T*.022+7.,0.);float cl=lo>.5?f3(q):fb(q+.30*f3(q*2.3-T*.02));cl+=.07*(1.-abs(2.*n(q*.45+3.)-1.))-.03;float cv=smoothstep(.52,.66,cl)*smoothstep(-.02,.10,u.y);
 if(cv>.01){vec2 dr=normalize(mix(O.xy,O.zw,D.w)-u+.001);float lt=clamp((cl-(lo>.5?.5:fb(q+dr*.24)))*2.6+.62,0.,1.);
  vec3 ca=pk(vec3(.42,.30,.44),vec3(.52,.63,.78),vec3(.34,.16,.30),vec3(.05,.08,.17)),cb=pk(vec3(1.,.76,.62),vec3(.97,.98,1.),vec3(1.,.60,.36),vec3(.30,.40,.62));
  float nr=mix(ds,dm,D.w);c=mix(c,mix(ca,cb,lt)+sc*exp(-nr*8.)*.75*(1.-D.w*.7),cv*.90);}
 return c;}
vec3 bank(vec2 q,float up,float lt){ // bulut kütlesi: üstü aydınlık, altı gölgeli
 vec3 ca=pk(vec3(.36,.27,.42),vec3(.38,.52,.70),vec3(.29,.14,.28),vec3(.035,.06,.14)),cb=pk(vec3(1.,.80,.68),vec3(.96,.98,1.),vec3(1.,.62,.40),vec3(.34,.44,.68));
 float a=fb(q),b=f3(q+vec2(.20*lt,.30));return mix(ca,cb,clamp(.40+(a-b)*2.3+up*.60,0.,1.));}
vec3 land(vec2 u,float am){vec3 c=sky(vec2(u.x+P.x*.25,max(u.y,0.)),0.);
 vec3 hz=pk(vec3(.88,.62,.56),vec3(.70,.84,.95),vec3(.86,.44,.34),vec3(.14,.23,.43)),lc=pk(vec3(1.,.72,.55),vec3(1.,.98,.92),vec3(1.,.55,.32),vec3(.50,.62,.95)),am0=pk(vec3(.22,.17,.31),vec3(.20,.32,.47),vec3(.20,.10,.22),vec3(.030,.052,.14));
 float lx=clamp((mix(O.x,O.z,D.w)-u.x)*3.,-1.,1.);
 for(int i=0;i<4;i++){float k=float(i),kk=k*k,yb=-(.03+.085*k+.028*kk)*am,sc=1.+k*.55;float ux=u.x+P.x*(.5+k*.9),uy=u.y+P.y*(.3+k*.6),f=1.30/(.72+k*.22),x=ux*f+11.+k*17.3;
  float hh=max(rg(x,k*3.+1.5)-.34-k*.045,-.05),h=yb+(.58+k*.03)*am*hh;
  if(uy<h+.004){float dp=h-uy,e=.012,h2=yb+(.58+k*.03)*am*max(rg(x+e*f,k*3.+1.5)-.34-k*.045,-.05);
   vec2 g=vec2(ux*(8.-k),dp*(10.-k)+h*6.);float o=k*9.+3.,a=fb(g+o),b=fb(g+o+vec2(.16*lx,-.1));float l=clamp(.42+(a-b)*4.8-(h2-h)/e*.38*lx*exp(-dp*7.),0.,1.);
   vec3 rk=mix(am0*(1.2-k*.24),lc*pk(vec3(.52,.40,.44),vec3(.46,.52,.56),vec3(.50,.28,.27),vec3(.17,.23,.38))*(1.05-k*.13),l);
   float sn=smoothstep(.02,-.05,dp-.085*am-(a-.5)*.22+(.24*am-(h-yb))*.50);rk=mix(rk,mix(am0*1.5+hz*.18,lc*1.04,l*.85+.10),sn*.92);
   rk=mix(rk,hz,.44-k*.13);c=mix(c,rk,smoothstep(h+.003,h-.001,uy));}
  // dağların arasında duran bulut katı: yakındaki daha iri ve daha hızlı
  float dr=T*(.010+.011*k);float tp=yb+(.045+.02*k)*am+(f3(vec2(ux*(3.4-k*.55)+dr*2.2+k*7.,k*5.))-.5)*(.13+.03*k)*am+(n(vec2(ux*(13.-k*2.)+dr*6.,k*3.+T*.05))-.5)*.030*sc*am;
  float bk=smoothstep(.012*sc,-.035*sc,uy-tp);
  if(bk>.01){vec2 q=vec2(ux*(3.1-k*.45)+dr*2.+k*5.,(uy-yb)*(6.4-k)+k*3.);vec3 bc=bank(q,max(-.28,smoothstep(-.16*sc,.0,uy-tp)-.45),lx);bc=mix(bc,hz,.42-k*.13);c=mix(c,bc,bk*(.90+.025*k));}}
 return c;}
vec3 ramp(float h){return vec3(1.,.16,.02)*smoothstep(.05,.45,h)*.75+vec3(.55,.42,.05)*smoothstep(.40,.78,h)+vec3(.1,.45,.38)*smoothstep(.75,1.05,h);}
vec3 vor(vec2 x){vec2 i=floor(x),f=fract(x);float a=9.,b=9.,h=0.;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec2 g=vec2(float(k),float(j));vec4 t=texture2D(N,(i+g+.5)/256.);vec2 o=g+t.yz*.9-f;float d=dot(o,o);if(d<a){b=a;a=d;h=t.w;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),h);}
// uçurumun ortasındaki nehre uzaklık (girintili çıkıntılı)
float cd(vec2 v,float c0){float c=c0+.060*sin(v.x*1.5+.6)+.038*sin(v.x*3.7+2.);float w=.074+.066*n(vec2(v.x*1.25+4.,2.));return abs(v.y-c)-w+(f3(v*3.1+2.)-.5)*.24+(n(v*13.)-.5)*.030;}
// zeminin derinliği: 0 = uçurumun üstü, 1 = lav. Basamak basamak iner
float dp(float d){return 1.-smoothstep(.0,.030,d)*.36-smoothstep(.070,.092,d)*.30-smoothstep(.150,.180,d)*.34;}
vec3 lava(vec2 p,float c0,float ed){vec2 v0=p/450.+vec2(P.x*.35,P.y*.35),cc=vec2(R.x/900.,c0),k=vec2((v0.x-cc.x)*.34,(v0.y-c0)*.30-.115)+vec2(-P.x*1.5,-P.y*1.5);
 float s0=0.,s1=1.,z=0.,d=0.,hit=0.,pd=0.;vec2 v=v0;const float ST=1./11.;
 for(int i=0;i<12;i++){z=float(i)*ST;v=v0+k*z;d=cd(v,c0);float g=dp(d);if(z>=g-.001){hit=1.;s1=z;break;}s0=z;}
 if(hit>.5&&s1>0.){float lo=s0,hi=s1;for(int i=0;i<4;i++){float m=(lo+hi)*.5;if(m>=dp(cd(v0+k*m,c0)))hi=m;else lo=m;}z=hi;v=v0+k*z;d=cd(v,c0);}else if(hit<.5)z=1.;
 float g0=dp(d);vec2 e=vec2(.010,0.);float gx=dp(cd(v+e.xy,c0))-g0,gy=dp(cd(v+e.yx,c0))-g0;float st=clamp(length(vec2(gx,gy))*5.,0.,1.);
 vec2 wv=vec2(f3(v*5.),f3(v*5.+31.))-.5;vec2 q0=vec2(v.x*9.,(v.y+z*.55)*9.);float hh=fb(q0+wv)*.65+f3(q0*3.1)*.35,h2=fb(q0+wv+vec2(.13,-.17))*.65+f3(q0*3.1+vec2(.2,-.26))*.35;float sl=clamp(.42+(hh-h2)*3.2,0.,1.);
 vec3 vo=vor(v*7.5+wv*1.6);float ve=vo.y-vo.x;float pu=.84+.16*sin(T*.7+v.x*3.);
 // kaya: üstte soğuk gri-kahve, aşağı indikçe lav ışığı
 vec3 top=mix(vec3(.050,.040,.050),vec3(.30,.235,.22),sl)*(.62+.7*vo.z)*(smoothstep(-.02,.13,ve)*.6+.4),wall=mix(vec3(.030,.016,.016),vec3(.20,.12,.10),sl*sl)*(.7+.5*sin((z*34.)+hh*9.));
 vec3 rk=mix(top,wall,st);float heat=smoothstep(.10,1.,z);rk*=1.-.62*heat*(1.-st*.4);rk+=vec3(1.,.27,.05)*pu*(heat*heat*(.22+.55*sl)*(.45+.75*st)+.10*heat);
 float edg=smoothstep(.0,.25,st)*(1.-smoothstep(.25,.7,st));rk+=vec3(.36,.22,.16)*edg*sl*(1.-heat*.6);
 rk+=vec3(1.,.33,.06)*smoothstep(.06,.0,ve)*smoothstep(.25,.95,z)*(1.-st)*.75*pu;
 // üst basamağın alttakine düşen gölgesi
 float sh=0.;for(int i=1;i<4;i++){float t=float(i)*.030;sh=max(sh,(z-dp(cd(v+vec2(-.55,-.84)*t,c0)))-t*2.2);}rk*=1.-clamp(sh*2.2,0.,.62);
 vec3 c=rk;
 if(d<.012&&z>.80){float sp=.10*smoothstep(.02,-.08,d)+.05;vec3 a=vec3(0.);float t=T*.16;for(int i=0;i<2;i++){float ph=fract(t+float(i)*.5),wt=1.-abs(2.*ph-1.);vec2 q=vec2(v.x-(ph-.5)*sp*6.2-T*.02,v.y)*vec2(4.6,8.6)+float(i)*13.7;vec2 r=vec2(f3(q+T*.07),f3(q+9.-T*.05));float m=fb(q+r*1.7);a.x+=wt*m;a.y+=wt*abs(fb(q*1.7+r*2.2+5.)-.5);}
  float cr=smoothstep(.45,.59,a.x)*smoothstep(.015,.10,a.y);float ht=1.02-1.3*a.y-.10*smoothstep(-.03,.0,d);vec3 lv=ramp(ht);vec3 cs=vec3(.085,.030,.022)+vec3(.55,.10,.01)*smoothstep(.12,.03,a.y);
  lv=mix(lv,cs,cr*.86);lv=mix(lv,ramp(.70),smoothstep(-.020,-.002,d)*.55);c=mix(c,lv,smoothstep(.010,-.002,d));}
 // derinden yükselen sıcak duman
 float sm=f3(vec2(v0.x*1.7-T*.03,v0.y*2.6+T*.09)+wv);float mist=smoothstep(.35,1.,z)*(.16+.30*smoothstep(.45,.8,sm));c=mix(c,vec3(.42,.13,.05)*pu,mist);c=mix(c,vec3(.10,.045,.045),smoothstep(.56,.88,sm)*.26*(1.-z));
 for(int i=0;i<2;i++){float kk=float(i);vec2 g=vec2((v0.x+P.x*(kk+.5))*(8.+kk*6.)+sin(v0.y*5.+T*.6+kk)*.35,v0.y*(5.+kk*3.)+T*(.42+.25*kk)),id=floor(g);float h=n(id*5.31+kk*40.+.5);vec2 o=fract(g)-.5-(vec2(n(id*2.7+3.),n(id*4.9+6.))-.5)*.6;c+=vec3(1.,.48,.12)*smoothstep(.055,0.,length(o*vec2(1.,1.5)))*step(.60,h)*(.55+.45*sin(T*4.+h*60.));}
 return c;}
void main(){vec2 p=vec2(gl_FragCoord.x,Q-gl_FragCoord.y)*R.y/Q;float e=S+(fb(vec2(p.x*.011,4.))-.5)*46.+(n(vec2(p.x*.07,9.))-.5)*7.;float dn=p.y-e;bool up=dn<0.;bool bl=up==(K>.5);vec3 c;float ad=abs(dn);
 if(bl){if(up)c=land(vec2(p.x/450.,(S-112.-p.y)/450.),1.);
  else{AX=1.5;c=land(vec2(p.x/450.,(S+104.-p.y)/300.),.86);}
  float rk=smoothstep(9.,3.,ad);c=mix(c,vec3(.045,.028,.035)*(1.+n(p*.2)),rk);}
 else{c=lava(p,S/450.+(up?-.27:.235),ad);}
 float rim=(bl?exp(-ad*.55):exp(-ad*.16))*(.35+.9*n(vec2(p.x*.012-T*.25,2.)));c+=vec3(1.,.40,.08)*rim*(bl?.55:.75);
 vec2 vg=p/R-.5;c*=1.-dot(vg,vg)*.42;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.04);gl_FragColor=vec4(pow(clamp(c*(bl?.90:.80),0.,1.),vec3(.94)),1.);}`;
let FGL=null;const FGLP={safak:0,ogle:1,aksam:2,gece:3};
function fglInit(){if(FGL!==null)return FGL;FGL=false;try{const c=document.createElement('canvas');c.className='fgl';const g=c.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!g)return FGL;
  const pr=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[g.FRAGMENT_SHADER,FGL_FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.warn('fgl',g.getShaderInfoLog(h));return FGL}g.attachShader(pr,h)}
  g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return FGL;g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  const r=gRnd(42),d=new Uint8Array(65536*4);for(let i=0;i<d.length;i++)d[i]=r()*256;g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,d);
  for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.REPEAT]])g.texParameteri(g.TEXTURE_2D,k,v);
  const u={};for(const k of 'RTSKQDOP')u[k]=g.getUniformLocation(pr,k);
  c.addEventListener('webglcontextlost',()=>{if(FGL)cancelAnimationFrame(FGL.raf);FGL=false;if(G&&$('#bg').innerHTML)renderBg()});
  FGL={c,g,u,q:MOBIL?.5:.72,t:40,d:0,last:0,slow:0,n:0,raf:0,ph:0,still:false,px:0,py:0,mx:0,my:0};if(!MOBIL)addEventListener('pointermove',e=>{if(FGL){FGL.mx=(e.clientX/innerWidth-.5)*.05;FGL.my=(e.clientY/innerHeight-.5)*.03}},{passive:true})}catch(e){FGL=false}return FGL}
const fglMix=(a,b,k)=>a+(b-a)*k;
function fglDraw(){const F=FGL,g=F.g,W=STW,H=900,cw=Math.round(W*F.q),ch=Math.round(H*F.q);if(F.c.width!==cw||F.c.height!==ch){F.c.width=cw;F.c.height=ch}g.viewport(0,0,cw,ch);
 const d=((F.d%4)+4)%4,w=[0,1,2,3].map(i=>{let q=Math.abs(d-i);q=Math.min(q,4-q);q=Math.max(0,1-q);return q*q*(3-2*q)}),sm=w.reduce((a,b)=>a+b,0),X=W/450,dr=Math.min(1,F.ph/70)*.05;
 // güneş soldan doğar, sağda batar; ay gece yükselir
 const P=d<1?[fglMix(.17,.42,d),fglMix(.15,.24,d)]:d<2?[fglMix(.42,.70,d-1),fglMix(.24,.12,d-1)]:d<3?[fglMix(.70,.82,d-2),fglMix(.12,-.5,d-2)]:[fglMix(.10,.17,d-3),fglMix(-.35,.15,d-3)];
 const M=d<2?[.4,-.5]:d<3?[fglMix(.42,.60,d-2),fglMix(-.3,.24,d-2)]:[fglMix(.60,.80,d-3),fglMix(.24,-.45,d-3)];
 g.uniform2f(F.u.R,W,H);g.uniform1f(F.u.T,F.t);g.uniform1f(F.u.S,fieldSplit());g.uniform1f(F.u.K,F.k);g.uniform1f(F.u.Q,ch);g.uniform2f(F.u.P,F.px+Math.sin(F.t*.23)*.012,F.py+Math.sin(F.t*.17+1)*.007);g.uniform4f(F.u.D,...w.map(v=>v/sm));g.uniform4f(F.u.O,(P[0]+dr)*X,P[1],(M[0]+dr)*X,M[1]);g.drawArrays(g.TRIANGLES,0,3)}
function fglGo(){const F=FGL;if(!F)return;cancelAnimationFrame(F.raf);F.last=0;const gap=MOBIL?38:30;
 const f=now=>{if(!F.c.isConnected||FGL!==F)return;const to=FGLP[DAYP];let far=((to-F.d)%4+4)%4;if(far<.002||far>3.998){far=0;F.d=to}const mv=OPT.bgAnim&&!F.still;
  if(!mv){F.d=to;fglDraw();return}
  F.raf=requestAnimationFrame(f);if(document.hidden||!$('#end').classList.contains('hidden'))return void(F.last=0);
  const dt=F.last?now-F.last:gap;if(F.last&&dt<gap-4)return;F.last=now;const s=Math.min(.1,dt/1000);F.t+=s;F.px+=(F.mx-F.px)*Math.min(1,s*2.5);F.py+=(F.my-F.py)*Math.min(1,s*2.5);if(far){F.d+=Math.min(far,Math.max(.06,Math.min(.55,far*.9))*s);F.ph=0}else F.ph+=s;fglDraw();
  // yavaş aygıtta çözünürlüğü düşür, yine yetmezse sabit bırak
  F.n++;if(dt>gap*1.9)F.slow++;F.bad=dt>170?(F.bad||0)+1:0;if(F.n>=45||F.bad>=5){if(F.bad>=5){F.slow=99;F.bad=0}if(F.slow>22){if(F.q>.34)F.q=Math.max(.32,F.q*.75);else F.still=true}F.n=F.slow=0}};
 F.raf=requestAnimationFrame(f)}
/* ---- çağ dünyaları (kutuphane/caglar.js): çağ seçilen maçta savaş alanının yerini alır; 3B yoksa durağan resmi görünür ---- */
let CAG=null;
function cagKapat(){if(!CAG)return;const c=CAG;CAG=null;cancelAnimationFrame(c.raf);c.c.remove();try{c.Q.coz()}catch(e){}}
// maçın dünyası: çağ > özel mod > senaryo yolu; düz maçta gök ya da yeraltı (%50), maç boyunca değişmez (cfg'ye yazılır, kayıtta kalır)
function dunyaKey(){if(!G)return null;const c=G.cfg;if(c.age)return c.age;if(c.xm&&ART['cag_'+c.xm])return c.xm;if(c.scn)return c.scn.path==='sky'?'gok':'alt';return c.dunya||(c.dunya=Math.random()<.5?'gok':'alt')}
function cagBuild(bg,k){bg.querySelectorAll('.half').forEach(h=>h.innerHTML='');if(CAG&&CAG.k!==k)cagKapat();
 if(!CAG&&b3Ok())try{const c=document.createElement('canvas');c.className='cagc';const F={k,c,q:MOBIL?.55:.8,t:20,d:FGLP[DAYP],n:0,slow:0,last:0,raf:0,mx:0,my:0,px:0,py:0};F.Q=B3.cag(c,k,{az:MOBIL});F.Q.boy(STW,F.q,fieldSplit());c.addEventListener('webglcontextlost',()=>{if(CAG===F){CAG=null;cancelAnimationFrame(F.raf);c.remove();if(G)cagRes(bg,k)}});CAG=F}catch(e){console.warn('cag',e);CAG=null}
 if(!CAG){cagRes(bg,k);dayPhase(DAYP);return}
 bg.prepend(CAG.c);dayPhase(DAYP);cagGo()}
const cagRes=(bg,k)=>{const d=document.createElement('div');d.className='cagr';d.style.backgroundImage=`url("${ART['cag_'+k]}")`;bg.prepend(d)};
function cagGo(){const F=CAG;if(!F)return;cancelAnimationFrame(F.raf);F.last=0;const gap=MOBIL?38:24;
 const f=now=>{if(CAG!==F||!F.c.isConnected)return;const to=FGLP[DAYP];let far=((to-F.d)%4+4)%4;if(far<.002||far>3.998){far=0;F.d=to}
  if(!OPT.bgAnim||F.still){F.d=to;F.Q.olay(G&&G.ev?G.ev.key:null,true);F.Q.ciz(F.t,F.d);return}F.Q.olay(G&&G.ev?G.ev.key:null);
  F.raf=requestAnimationFrame(f);if(document.hidden||!$('#end').classList.contains('hidden'))return void(F.last=0);
  const dt=F.last?now-F.last:gap,kay=now<ANIU;if(F.last&&dt<(kay?gap*2.4:gap)-4)return;F.last=now;const s=Math.min(.1,dt/1000);F.t+=s;F.px+=(F.mx-F.px)*Math.min(1,s*2.5);F.py+=(F.my-F.py)*Math.min(1,s*2.5);if(far)F.d+=Math.min(far,Math.max(.06,Math.min(.55,far*.9))*s);F.Q.ciz(F.t,F.d,F.px,F.py);
  if(kay)return;F.n++;if(dt>gap*1.9)F.slow++;F.bad=dt>170?(F.bad||0)+1:0;if(F.n>=45||F.bad>=5){if(F.bad>=5){F.slow=99;F.bad=0}if(F.slow>22){if(F.q>.36){F.q=Math.max(.34,F.q*.75);F.Q.boy(STW,F.q,fieldSplit())}else{F.still=true;F.Q.boy(STW,MOBIL?.7:.9,fieldSplit())}}F.n=F.slow=0}};
 F.raf=requestAnimationFrame(f)}
if(typeof addEventListener==='function'&&!MOBIL)addEventListener('pointermove',e=>{if(CAG){CAG.mx=(e.clientX/innerWidth-.5)*.05;CAG.my=(e.clientY/innerHeight-.5)*.03}},{passive:true});
function fieldBuild(bg,kinds){const W=STW,sp=fieldSplit();$('#stage').classList.add('fld');
 const dk=dunyaKey();if(dk&&ART['cag_'+dk]){cagBuild(bg,dk);return}cagKapat();
 if(fglInit()){bg.querySelectorAll('.half').forEach(h=>h.innerHTML='');FGL.k=kinds[0]==='blue'?1:0;bg.prepend(FGL.c);FGL.d=FGLP[DAYP];dayPhase(DAYP);fglGo();return}
 kinds.forEach((k,i)=>{const h=bg.querySelectorAll('.half')[i],H=i?900-sp:sp;h.style.top=i?sp+'px':0;h.style.height=H+'px';const f=document.createElement('div');f.className='fldl';
  if(k==='blue')for(const t of DAYS){const c=document.createElement('canvas');c.className='sky '+t;skyDraw(c,W,H,t,!!i);f.appendChild(c)}
  else{const a=document.createElement('canvas'),b=document.createElement('canvas');b.className='lgl';lavaDraw(a,b,W,H);f.append(a,b)}
  if(k==='blue'&&OPT.bgAnim){const R=gRnd(5);let s='';for(let j=0;j<16;j++)s+=`<s style="left:${(R()*100).toFixed(1)}%;top:${(R()*45).toFixed(1)}%;animation-delay:-${(R()*4).toFixed(1)}s"></s>`;f.insertAdjacentHTML('beforeend',`<div class="twk">${s}<s class="sho"></s></div>`)}
  h.prepend(f)});
 const c=document.createElement('canvas'),x=c.getContext('2d');c.className='hzn';c.width=W*GFXK;c.height=60*GFXK;c.style.top=sp-30+'px';x.scale(GFXK,GFXK);
 for(const [w,col] of [[26,'rgba(255,120,40,.12)'],[9,'rgba(255,140,50,.35)'],[2.5,'#ffd890']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();for(let i=0;i<=60;i++){const u=i/60*W,y=30+Math.sin(i*1.7)*4+Math.sin(i*.6)*5;i?x.lineTo(u,y):x.moveTo(u,y)}x.stroke()}
 bg.appendChild(c);dayPhase(DAYP)}
// bir oyun günü: el düzenleme şafak, kart oynama öğle, kartlar açılınca akşam, kılıçlar gece
function dayPhase(t){DAYP=t;if(FAST)return;const b=$('#bg');if(!b||b.dataset.day===t)return;b.dataset.day=t;if(FGL&&(!OPT.bgAnim||FGL.still))fglGo();if(CAG&&(!OPT.bgAnim||CAG.still))cagGo()}

/* ---- anlık çizim katmanı: vuruş ve kart izleri ---- */
let FXR=0;const FXL=[];
function fxAdd(ms,fn){if(FAST||ANK())return;let c=$('#fxcv');if(!c){c=document.createElement('canvas');c.id='fxcv';$('#stage').appendChild(c)}
 const w=Math.round(STW*GFXK),h=Math.round(900*GFXK);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 FXL.push({t0:performance.now(),ms:ms*YAV,fn});if(!FXR)FXR=requestAnimationFrame(fxTick)}
function fxTick(now){const c=$('#fxcv'),x=c&&c.getContext('2d');FXR=0;if(!x){FXL.length=0;return}x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);
 for(let i=FXL.length-1;i>=0;i--){const f=FXL[i],t=Math.max(0,(now-f.t0)/f.ms);if(t>=1){FXL.splice(i,1);continue}x.save();x.scale(GFXK,GFXK);try{f.fn(x,t)}catch(e){FXL.splice(i,1)}x.restore()}
 if(FXL.length)FXR=requestAnimationFrame(fxTick)}
// kılıç vuruşu: iz, kıvılcım, kopan parçalar ve büyük hasar sayısı
function hitFx(el,o={}){if(!el||FAST)return;if(ANK()){if(o.dmg>0)floatText(el,'−'+o.dmg,'dmg');return}const r=rectOf(el),cx=r.x+r.w/2,cy=r.y+r.h/2,up=o.up?-1:1,d=o.dmg||0,big=d>0,k=.62+Math.min(d,12)*.035,R=Math.random,N=MOBIL?34:64,
  sp=[...Array(big?N:N/3|0)].map(()=>({a:R()*6.28,v:(90+R()*230)*k,l:8+R()*30,w:1+R()*2.6,c:['#ffd27a','#ff8a2a','#ffffff'][R()*3|0]})),
  sh=o.shield&&big?[...Array(12)].map((_,i)=>({a:i/12*6.28+R(),v:90+R()*150,r:R()*6,s:R()*10-5,c:i%2?'#c99a45':'#24508c'})):[];
 el.animate([{transform:'none'},{transform:`translate(-7px,${5*up}px) rotate(${-4*up}deg)`,offset:.2},{transform:`translate(4px,${-2*up}px) rotate(${2*up}deg)`,offset:.5},{transform:'none'}],{duration:420});
 fxAdd(700,(x,t)=>{x.translate(cx,cy);x.globalCompositeOperation='lighter';
  if(big){const g=x.createRadialGradient(0,0,5,0,0,250*k),a=Math.max(0,1-t*2.2);g.addColorStop(0,`rgba(255,210,140,${.5*a})`);g.addColorStop(.3,`rgba(255,130,40,${.28*a})`);g.addColorStop(1,'rgba(255,60,0,0)');x.fillStyle=g;x.fillRect(-250,-250,500,500)}
  const p=1-Math.pow(1-Math.min(1,t/.2),3),f=Math.max(0,1-Math.max(0,t-.2)/.4);
  if(f>0){x.save();x.scale(k,k*up);const q=(off,w,c)=>{const L=[];for(let i=0;i<=20;i++){const u=i/20*p;L.push([(1-u)**2*330+2*u*(1-u)*(90+off)-u*u*120,(1-u)**2*250+2*u*(1-u)*(30-off)-u*u*150,Math.sin(i/20*Math.PI)*w])}
    x.beginPath();L.forEach((a,i)=>i?x.lineTo(a[0]-a[2]*.5,a[1]+a[2]*.55):x.moveTo(a[0],a[1]));L.reverse().forEach(a=>x.lineTo(a[0]+a[2]*.5,a[1]-a[2]*.55));x.closePath();x.globalAlpha=f;x.fillStyle=c;x.fill()};
   q(0,62,'rgba(255,60,10,.35)');q(0,38,'rgba(255,120,30,.6)');q(0,20,'rgba(255,220,150,.9)');q(0,8,'#fff');x.restore()}
  const e=1-Math.pow(1-t,2.6);for(const s of sp){const D=s.v*e,px=Math.cos(s.a)*D,py=Math.sin(s.a)*D*.85+90*t*t;x.globalAlpha=Math.max(0,1-t*1.15);x.strokeStyle=s.c;x.lineWidth=s.w;x.beginPath();x.moveTo(px,py);x.lineTo(px-Math.cos(s.a)*s.l*(1-t),py-Math.sin(s.a)*s.l*(1-t));x.stroke()}
  x.globalCompositeOperation='source-over';for(const s of sh){const D=s.v*e;x.save();x.globalAlpha=Math.max(0,1-t*t);x.translate(Math.cos(s.a)*D,Math.sin(s.a)*D*.8+160*t*t);x.rotate(s.r+s.s*t);x.fillStyle=s.c;x.strokeStyle='#ffe7a0';x.beginPath();x.moveTo(-9,-7);x.lineTo(12,-3);x.lineTo(3,10);x.closePath();x.fill();x.stroke();x.restore()}});
 if(big){const fs=62+Math.min(d,14)*5,nx=Math.min(STW-120,Math.max(120,cx+r.w/2+fs*.75)),ny=Math.max(fs+10,Math.min(870,cy+fs*.3));
  fxAdd(1250,(x,t)=>{const z=t<.12?2-t/.12:1,a=t<.7?1:1-(t-.7)/.3;x.translate(nx,ny-50*Math.max(0,t-.35));x.rotate(-.08);x.scale(z,z);x.globalAlpha=a;x.textAlign='center';x.lineJoin='round';x.font=`900 ${fs}px Georgia,serif`;x.lineWidth=fs*.13;x.strokeStyle='#2a0505';x.strokeText('−'+d,0,0);const g=x.createLinearGradient(0,-fs*.75,0,8);g.addColorStop(0,'#fff6d8');g.addColorStop(1,'#ff5a2a');x.fillStyle=g;x.fillText('−'+d,0,0)})}}
// kart uçarken arkasında ışık izi bırakır
let TRN=0;
function trailFx(el,ms,col,yol){if(TRN>=(MOBIL?4:8))return;TRN++;setTimeout(()=>TRN--,ms);const P=[],D=[];const C={gold:['255,190,90','255,240,190'],red:['255,90,40','255,200,130'],blue:['80,160,255','200,230,255']}[col];
 fxAdd(ms+260,(x,t)=>{const k=t*(ms+260)/ms;if(k<1){const r=yol(k);P.push([r.x+r.w/2,r.y+r.h/2]);for(let i=0;i<2;i++)D.push({x:r.x+Math.random()*r.w,y:r.y+Math.random()*r.h,b:k})}
  if(P.length<2)return;const f=k<1?1:Math.max(0,1-(k-1)*ms/260),n=Math.min(P.length,18),L=P.slice(-n);x.globalCompositeOperation='lighter';x.lineCap='round';
  for(const [w,a,c] of [[44,.10,C[0]],[20,.22,C[0]],[6,.8,C[1]]])for(let i=1;i<n;i++){x.strokeStyle=`rgba(${c},${a*f*i/n})`;x.lineWidth=w*i/n;x.beginPath();x.moveTo(...L[i-1]);x.lineTo(...L[i]);x.stroke()}
  x.fillStyle=`rgb(${C[1]})`;for(const d of D){const a=1-(k-d.b)*2.2;if(a>0){x.globalAlpha=a*f;x.fillRect(d.x,d.y+(k-d.b)*30,3,3)}}})}
/* ---- tanrı yeteneği efektleri: [şekil, hareket, renk, açık renk, hedef (k: kendi alanı, r: rakip alanı)] ----
   hareket: ic=rakipten kendine akar, at=kendinden rakibe fırlar ve patlar, yuk=alandan yükselir, yag=alana yağar, don=alanda döner, sok=halka halka yayılır */
const ABFX={harvest:['damla','ic','#c2182b','#ff8a90','k'],pact:['kart','yuk','#b3202e','#ffc27a','k'],veil:['isin','yag','#3f8cff','#e6f3ff','r'],moon:['ay','yag','#7fa8ff','#f2f7ff','k'],
 yolu:['yildiz','yag','#5a8cff','#fff6cf','k'],isik:['isin','yag','#ffd76a','#fffbe6','r'],ters:['ruzgar','don','#58c7e8','#e8fbff','r'],savur:['ruzgar','at','#58c7e8','#e8fbff','r'],
 kgoz:['tuy','don','#d8a34a','#fff0cf','k'],dalis:['tuy','at','#d8a34a','#fff0cf','r'],dag:['tas','yuk','#7d8aa0','#dbe6f5','k'],kut:['damla','yuk','#2fa8ff','#d8f4ff','k'],
 dolunay:['ay','yuk','#8fb4ff','#ffffff','k'],tutulma:['ay','don','#5a3f9c','#c7b2ff','r'],gunisigi:['gunes','yag','#ffb52e','#fff3c4','k'],safak:['gunes','yuk','#ff9440','#ffe9b8','k'],
 kusursuz:['ok','at','#5ab0ff','#ffffff','r'],sadak:['ok','yag','#5ab0ff','#fff3cf','k'],nara:['halka','sok','#ff5a3c','#ffe0b8','k'],duvar:['kalkan','yuk','#4d86e0','#ffe7a0','k'],
 doven:['kivilcim','yag','#ff7a1f','#fff0b8','k'],ors:['kivilcim','sok','#ff7a1f','#fff0b8','k'],zehir:['kabarcik','at','#5fbf3a','#dcff9e','r'],deri:['pul','yuk','#6cab3c','#e4ffb0','k'],
 kemgoz:['goz','sok','#8e35c9','#ecc4ff','r'],ugur:['goz','yag','#7a2fb0','#e0b4ff','r'],karaalev:['alev','at','#ff4a14','#ffd27a','r'],kul:['alev','yag','#ff5a1c','#ffc890','r'],
 kanemme:['damla','ic','#a3101f','#ff7680','k'],yarasa:['yarasa','at','#a81a2c','#ff9a9a','r'],kemik:['kemik','sok','#c9b48a','#fff6dc','r'],kzirh:['kemik','yuk','#c9b48a','#fff6dc','k'],
 kahir:['balta','at','#d02a1e','#ffcaa0','r'],solen:['damla','yag','#d0202e','#ffb0a0','k'],ordu:['kilic','yuk','#8a1f2c','#ffb9a8','k'],harac:['tac','ic','#e0a83a','#fff2bf','k']};
const ABSH={ // birim boyda (yaklaşık -1..1) şekiller; f=dolgu
 damla:x=>{x.moveTo(0,-1.2);x.bezierCurveTo(.9,-.1,.8,.9,0,.95);x.bezierCurveTo(-.8,.9,-.9,-.1,0,-1.2)},
 kart:x=>{x.rect(-.62,-.95,1.24,1.9);x.moveTo(0,-.45);x.lineTo(.34,0);x.lineTo(0,.45);x.lineTo(-.34,0);x.closePath()},
 yildiz:x=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.28:1.15;x[i?'lineTo':'moveTo'](Math.sin(a)*r,-Math.cos(a)*r)}x.closePath()},
 ay:x=>{x.arc(0,0,1,.7,5.2);x.quadraticCurveTo(-.5,.05,.76,.64)},
 tuy:x=>{x.moveTo(0,1.5);x.bezierCurveTo(.75,.5,.6,-.8,0,-1.5);x.bezierCurveTo(-.45,-.7,-.55,.6,0,1.5);x.moveTo(0,1.9);x.lineTo(.07,1.2);x.lineTo(-.07,1.2)},
 tas:x=>{x.moveTo(-.9,.5);x.lineTo(-.55,-.7);x.lineTo(.3,-.95);x.lineTo(.95,-.1);x.lineTo(.6,.8);x.lineTo(-.3,.95);x.closePath()},
 gunes:x=>{for(let i=0;i<20;i++){const a=i*Math.PI/10,r=i%2?.62:1.25;x[i?'lineTo':'moveTo'](Math.sin(a)*r,-Math.cos(a)*r)}x.closePath()},
 ok:x=>{x.moveTo(2.2,0);x.lineTo(1.3,.42);x.lineTo(1.5,.09);x.lineTo(-1.6,.09);x.lineTo(-2.1,.45);x.lineTo(-1.8,0);x.lineTo(-2.1,-.45);x.lineTo(-1.6,-.09);x.lineTo(1.5,-.09);x.lineTo(1.3,-.42);x.closePath()},
 kalkan:x=>{x.moveTo(0,-1.1);x.lineTo(.9,-.75);x.quadraticCurveTo(.95,.6,0,1.2);x.quadraticCurveTo(-.95,.6,-.9,-.75);x.closePath()},
 kivilcim:x=>{x.moveTo(-1.7,0);x.lineTo(0,-.16);x.lineTo(1.7,0);x.lineTo(0,.16);x.closePath()},
 kabarcik:x=>{x.arc(0,0,.95,0,7);x.moveTo(.1,-.35);x.arc(-.3,-.35,.22,0,7,true)},
 pul:x=>{x.moveTo(0,-1);x.quadraticCurveTo(1.05,-.2,0,1.05);x.quadraticCurveTo(-1.05,-.2,0,-1)},
 goz:x=>{x.moveTo(-1.5,0);x.quadraticCurveTo(0,-1.25,1.5,0);x.quadraticCurveTo(0,1.25,-1.5,0);x.moveTo(.45,0);x.arc(0,0,.45,0,7,true)},
 alev:x=>{x.moveTo(.05,-1.5);x.bezierCurveTo(.2,-.6,1.05,-.3,.85,.45);x.bezierCurveTo(.7,1.1,-.7,1.15,-.85,.4);x.bezierCurveTo(-.95,-.1,-.45,-.25,-.45,-.7);x.bezierCurveTo(-.1,-.5,.1,-.9,.05,-1.5)},
 yarasa:x=>{x.moveTo(0,.45);x.quadraticCurveTo(-.5,.1,-.8,.5);x.quadraticCurveTo(-1.1,0,-1.75,.15);x.quadraticCurveTo(-1.3,-.75,-.45,-.45);x.lineTo(-.22,-.3);x.lineTo(-.2,-.75);x.lineTo(0,-.5);x.lineTo(.2,-.75);x.lineTo(.22,-.3);x.lineTo(.45,-.45);x.quadraticCurveTo(1.3,-.75,1.75,.15);x.quadraticCurveTo(1.1,0,.8,.5);x.quadraticCurveTo(.5,.1,0,.45)},
 kemik:x=>{x.rect(-.9,-.15,1.8,.3);for(const [a,b] of [[-1,-.22],[-1,.22],[1,-.22],[1,.22]]){x.moveTo(a+.3,b);x.arc(a,b,.3,0,7)}},
 balta:x=>{x.rect(-.1,-1.1,.2,2.4);x.moveTo(.1,-.95);x.quadraticCurveTo(1.15,-1.15,1.2,-.35);x.quadraticCurveTo(1.1,.4,.1,.1);x.closePath();x.moveTo(-.1,-.95);x.quadraticCurveTo(-1.15,-1.15,-1.2,-.35);x.quadraticCurveTo(-1.1,.4,-.1,.1);x.closePath()},
 kilic:x=>{x.moveTo(0,-1.7);x.lineTo(.2,-1.3);x.lineTo(.17,.5);x.lineTo(.6,.55);x.lineTo(.6,.75);x.lineTo(.12,.75);x.lineTo(.12,1.4);x.lineTo(-.12,1.4);x.lineTo(-.12,.75);x.lineTo(-.6,.75);x.lineTo(-.6,.55);x.lineTo(-.17,.5);x.lineTo(-.2,-1.3);x.closePath()},
 tac:x=>{x.moveTo(-1,.7);x.lineTo(-1.1,-.5);x.lineTo(-.5,.05);x.lineTo(0,-.85);x.lineTo(.5,.05);x.lineTo(1.1,-.5);x.lineTo(1,.7);x.closePath()},
 halka:x=>{x.arc(0,0,1,0,7)},
 isin:x=>{x.rect(-.12,-3.4,.24,6.8)},
 ruzgar:x=>{x.moveTo(-1.9,.3);x.quadraticCurveTo(0,-.7,1.9,.1);x.quadraticCurveTo(0,-.35,-1.9,.3)}};
const GLW={};function glowImg(c){if(GLW[c])return GLW[c];const q=document.createElement('canvas');q.width=q.height=128;const x=q.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c);g.addColorStop(.35,c+'88');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,128,128);return GLW[c]=q}
function abSig(key,c){const im=new Image(),q=AB_SVG[key].replace(/currentColor/g,c),f=/^<svg[^>]*\sfill=/.test(q)?'':`fill="${c}" `;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(q.replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" ${f}`));return im}
function abFx(p,key){const F=ABFX[key];if(FAST||!F||OPT.vfx===false||ANK())return;const [sh,mv,c1,c2,hd]=F,o=other(p);if(b3Ok()&&B3.var(key)){const k=hd==='k'?p:o,e=$(k.idx!==G.me?'#rtop':'#rbot');if(B3.yetenek(key,abYer(p),rectOf(e||$('#stage')),abYer(o))){if(hd==='r')setTimeout(()=>{if($('#stage'))shake()},720);return}}const zone=q=>{const e=$(q.idx!==G.me?'#rtop':'#rbot');return rectOf(e||$('#stage'))},port=q=>{const e=document.querySelector(`.portrait[data-pidx="${q.idx}"] .pic`),r=e?rectOf(e):zone(q);return[r.x+r.w/2,r.y+r.h/2,r.w/2]};
 const A=port(p),B=port(o),tg=hd==='k'?p:o,Z=zone(tg),zx=Z.x+Z.w/2,zy=Z.y+Z.h/2,R=Math.random,N=Math.round((MOBIL?26:54)*({isin:.3,kilic:.35,balta:.3,ok:.4,ay:.45,gunes:.45,kalkan:.4,tac:.45,goz:.45}[sh]||1)),big={isin:26,kilic:34,balta:30,ok:26,ay:22,gunes:24,kalkan:30,goz:24,tac:22,yarasa:22,tas:20,kart:24,tuy:22,ruzgar:52,halka:20,kemik:20,alev:20}[sh]||13,im=abSig(key,c2),MS=2300,g1=glowImg(c1),g2=glowImg(c2);
 const L=[...Array(N)].map((_,i)=>({a:R()*6.283,u:R(),v:R(),w:R(),s:big*(.65+R()*.75),d:R()*.26,r:(R()-.5)*7,k:i}));
 const ez=t=>1-Math.pow(1-t,3),cl=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
 const put=(x,X,Y,s,rot,al,sx=1)=>{if(al<=.01)return;x.save();x.translate(X,Y);x.globalAlpha=al*.55*Math.min(1,20/s);x.globalCompositeOperation='lighter';x.drawImage(g1,-s*2.4,-s*2.4,s*4.8,s*4.8);x.rotate(rot);x.scale(s*sx,s);x.globalAlpha=al;x.beginPath();ABSH[sh](x);
  if(sh==='halka'){x.lineWidth=.12;x.strokeStyle=c2;x.stroke()}else{x.globalCompositeOperation='source-over';const g=x.createLinearGradient(0,-1.2,0,1.2);g.addColorStop(0,c2);g.addColorStop(1,c1);x.fillStyle=g;x.fill('evenodd')}x.restore()};
 if(mv==='at'&&hd==='r')setTimeout(()=>{if($('#stage')){const s=$('#stage');s.classList.remove('shake');void s.offsetWidth;s.classList.add('shake');setTimeout(()=>s.classList.remove('shake'),380)}},MS*.50);
 fxAdd(MS,(x,t)=>{
  // hedef alanın renkle dolması
  const fl=Math.sin(Math.PI*cl(t,.14,1))*.55;x.save();x.globalAlpha=fl;x.beginPath();x.roundRect?x.roundRect(Z.x,Z.y,Z.w,Z.h,14):x.rect(Z.x,Z.y,Z.w,Z.h);x.clip();x.globalCompositeOperation='lighter';x.drawImage(g1,zx-Z.w*.62,zy-Z.h*1.1,Z.w*1.24,Z.h*2.2);x.restore();
  // yeteneği kullanan tanrının portresinde güç toplanması
  if(t<.42){const q=t/.42,al=Math.sin(Math.PI*q);x.save();x.globalCompositeOperation='lighter';x.globalAlpha=al;x.drawImage(g1,A[0]-A[2]*2.4,A[1]-A[2]*2.4,A[2]*4.8,A[2]*4.8);x.lineWidth=4;x.strokeStyle=c2;for(let i=0;i<3;i++){const u=(q*1.4+i/3)%1;x.globalAlpha=al*u;x.beginPath();x.arc(A[0],A[1],A[2]*(2.5-1.5*u),0,7);x.stroke()}x.restore()}
  // yeteneğin simgesi hedef alanda belirir
  {const q=cl(t,.20,.92);if(q>0&&q<1&&im.complete&&im.naturalWidth){const z=q<.22?1.7-.7*ez(q/.22):1+.10*q,al=Math.min(1,q/.14)*(q>.68?1-(q-.68)/.32:1),s=Z.h*.80*z;x.save();x.translate(zx,zy);x.globalCompositeOperation='lighter';x.globalAlpha=al*.8;x.drawImage(g1,-s*1.1,-s*1.1,s*2.2,s*2.2);
    x.globalAlpha=al*.75;x.strokeStyle=c2;for(const [rr,n,sp] of [[.66,24,.9],[.78,12,-.6]]){x.save();x.rotate(t*sp*2.4);x.lineWidth=3;x.beginPath();x.arc(0,0,s*rr,0,7);x.stroke();x.lineWidth=5;for(let i=0;i<n;i++){x.rotate(6.2832/n);x.beginPath();x.moveTo(s*(rr+.02),0);x.lineTo(s*(rr+(i%3?.045:.09)),0);x.stroke()}x.restore()}
    x.globalCompositeOperation='source-over';x.globalAlpha=al;x.shadowColor=c1;x.shadowBlur=MOBIL?0:26;x.drawImage(im,-s*.36,-s*.36,s*.72,s*.72);x.restore()}}
  for(const e of L){let X,Y,al,rot=e.a+e.r*t,sc=1,s=e.s;
   if(mv==='ic'||mv==='at'){const S0=mv==='ic'?[Z.x+0,0]:A,q=cl(t,.10+e.d*.7,.50+e.d*.75);const f=mv==='ic'?[B[0]+(e.u*.9+.02)*Z.w*.9,B[1]+(e.v-.5)*170]:[A[0],A[1]],g=mv==='ic'?[A[0],A[1]]:[zx+(e.u-.5)*Z.w*.62,zy+(e.v-.5)*Z.h*.55];
     const u=mv==='ic'?q*q*(3-2*q):q*q,bx=(f[0]+g[0])/2+(e.w-.5)*420,by=(f[1]+g[1])/2+(e.v-.5)*170;X=(1-u)*(1-u)*f[0]+2*u*(1-u)*bx+u*u*g[0];Y=(1-u)*(1-u)*f[1]+2*u*(1-u)*by+u*u*g[1];al=q<=0?0:q<1?Math.min(1,q*6):0;
     if(sh==='ok'||sh==='tuy'||sh==='ruzgar'){const dx=2*(1-u)*(bx-f[0])+2*u*(g[0]-bx),dy=2*(1-u)*(by-f[1])+2*u*(g[1]-by);rot=Math.atan2(dy,dx)+(sh==='tuy'?1.57:0)}else if(sh==='yarasa'){rot=Math.sin(t*9+e.k)*.25;sc=.55+.45*Math.abs(Math.sin(t*42+e.k))}else if(sh==='alev'||sh==='damla'||sh==='tac')rot=Math.sin(t*8+e.k)*.3;
     if(q>=1&&mv==='at'){const b=cl(t,.50+e.d*.75,.92);X=g[0]+Math.cos(e.a)*150*ez(b);Y=g[1]+Math.sin(e.a)*95*ez(b)+50*b*b;al=(1-b)*.9;s*=1-.4*b}}
   else{const q=cl(t,.12+e.d,.72+e.d);al=Math.sin(Math.PI*q);const rx=Z.x+20+e.u*(Z.w-40);
     if(mv==='yuk'){X=rx+Math.sin(q*5+e.k)*16;Y=Z.y+Z.h+20-ez(q)*(Z.h*(.55+.6*e.v));rot=(sh==='tas'||sh==='pul'||sh==='kemik'?e.a+e.r*.4*q:Math.sin(q*4+e.k)*.18)}
     else if(mv==='yag'){X=rx+(1-q)*(sh==='isin'?0:60);Y=Z.y-30+(sh==='isin'?.5*Z.h+30:Math.pow(q,1.15)*(Z.h*(.5+.7*e.v)+30));rot=sh==='isin'?.18:sh==='ok'?1.35:sh==='kivilcim'?1.2:sh==='goz'||sh==='ay'?0:e.a+e.r*q*.5;if(sh==='isin'){s=Z.h*.17;sc=(.5+e.w*1.6)*(.6+.4*Math.sin(t*9+e.k))}}
     else if(mv==='don'){const an=e.a+t*(5+e.w*4),rr=.25+.75*e.v;X=zx+Math.cos(an)*Z.w*.44*rr;Y=zy+Math.sin(an)*Z.h*.46*rr;rot=sh==='ay'?0:an+1.57+(sh==='tuy'?.6:0);if(sh==='ruzgar')rot=an+1.57}
     else{const b=ez(cl(t,.22+e.d*.4,.86));X=zx+Math.cos(e.a)*Z.w*.46*b*(.4+.6*e.v);Y=zy+Math.sin(e.a)*Z.h*.62*b*(.4+.6*e.w)+40*b*b;al=t<.22+e.d*.4?0:1-b*b;if(sh==='kivilcim')rot=Math.atan2(Math.sin(e.a)*Z.h,Math.cos(e.a)*Z.w);if(sh==='goz')rot=0}}
   put(x,X,Y,s,rot,al,sc)}
  if(mv==='sok'||mv==='at')for(let i=0;i<3;i++){const q=cl(t,(mv==='at'?.46:.20)+i*.09,(mv==='at'?.86:.70)+i*.09);if(q>0&&q<1){x.save();x.globalCompositeOperation='lighter';x.translate(zx,zy);x.scale(1,.34);x.globalAlpha=(1-q)*.9;x.lineWidth=16*(1-q)+2;x.strokeStyle=i%2?c2:c1;x.beginPath();x.arc(0,0,60+ez(q)*Z.w*.42,0,7);x.stroke();x.restore()}}
 })}
/* ================= 3B PARÇALAR: sandık, yetenek, kılıç, kalkan, derece, vitrin (kutuphane/boyut.js) ================= */
// 3B kullanılabiliyorsa yükler; WebGL yoksa ya da efektler kapalıysa eski düz görünüm sürer
function b3Ok(){if(FAST||OPT.vfx===false)return false;if(window.B3)return true;if(!tw3Ok())return false;const s=document.getElementById('boyut3d');if(!s||s.textContent.length<1000)return false;try{const e=document.createElement('script');e.textContent=s.textContent;document.head.appendChild(e);e.remove()}catch(e){}return !!window.B3}
const abYer=p=>{const e=document.querySelector(`.portrait[data-pidx="${p.idx}"] .pic`),r=rectOf(e||$(p.idx!==G.me?'#rtop':'#rbot')||$('#stage'));return[r.x+r.w/2,r.y+r.h/2,r.w/2]};
function b3Isit(){if(ANK()||!b3Ok()||!G)return;
 {const T={sword:0,shield:'kur',heal:'sifa',hammer:'cekic'},K={};for(const p of G.players)for(const c of [...p.hand,...p.deck])K[kartAd(c)]=c;Promise.all(Object.entries(K).filter(([a])=>B3.kartVar(a)).slice(0,30).map(([a,c])=>new Promise(ok=>{const i=new Image();i.onload=()=>ok({a,c,i});i.onerror=()=>ok(null);i.src=ART[a]}))).then(L=>{if(G)B3.isit(L.filter(Boolean).map(({a,c,i})=>c.type==='sword'?B3.kilicK({...silahOf(c),ad:a,img:i}):B3.kartK(T[c.type],{red:/red/.test(a),ad:a,img:i})))})}
 const L=[...new Set(G.players.flatMap(p=>Object.keys(p.ab||{})))].filter(k=>typeof k!=='string'||B3.var(k)).slice(0,15);B3.isit(L.map(k=>typeof k!=='string'?k:B3.yetK(k,[200,700,40],{x:350,y:120,w:900,h:220},[1400,200,40])))}
// vuran kartın silahı
function silahOf(c){const F=c.fac||c.side,T=F==='red'?{c:'#c6ccd6',tas:'#e02030',g:'#d79a3a',iz:'#ff9a50'}:{c:'#e6eff9',tas:'#2a8cff',g:'#ecc668',iz:'#a8dcff'},u=c.u;
 const O={balta:{tip:'balta',c:'#dfe6ee'},agir:{tip:'balta',c:'#a9a4a0',boy:76},mizrak:{tip:'mizrak',c:'#ffd878',k:'#ffa020',iz:'#ffd060'},delici:{tip:'mizrak',c:'#cfe8ff'},pence:{tip:'pence',c:'#e8c070'},gece:{tip:'pence',c:'#8a2438',k:'#a01028',iz:'#ff6070'},dis:{egri:.16,c:'#cfe8a0',k:'#4aa020',ki:.35,tas:'#60d020',iz:'#a8f060'},kurt:{egri:.2,c:'#f4ead2',iz:'#ffe0b0'},kor:{c:'#ffb070',k:'#ff3a08',ki:1.3,iz:'#ff7a20'},kunay:{c:G.turn%2?'#ffd070':'#dfe8ff',k:G.turn%2?'#ff8a10':'#5a80ff',ki:.6,iz:G.turn%2?'#ffc040':'#b0ccff'},yada:{c:'#bfe4ff',k:'#2a90ff',ki:.7,iz:'#8fd8ff'},kayan:{c:'#fff2c8',k:'#ffd040',ki:.5,iz:'#ffe890'},asker:{c:'#4a4650',tas:'#e02030'},bakis:{c:'#c8a0f0',k:'#7a20d0',ki:.5,tas:'#c060ff',iz:'#c890ff'},parca:{en:.26,c:'#b8bcc4'}};
 return{...T,...(c.sp==='lethal'?{c:'#7a3a58',k:'#c01050',ki:.5,iz:'#ff5a90'}:c.sp==='fast'?{en:.12,iz:'#c8ecff'}:c.sp==='pierce'?{k:'#18c0a0',ki:.4,iz:'#70ffe0'}:{}),...(O[u]||{}),boy:(O[u]&&O[u].boy||60)+Math.min(10,c.v||0)*1.6}}
/* ---- dereceli sandıklar: günün ilk 3 galibiyeti ---- */
const SND_AD={siradan:'Sıradan',ender:'Ender',destansi:'Destansı',efsanevi:'Efsanevi'},SND_C={siradan:'#e8e2d2',ender:'#4fb0ff',destansi:'#c07cff',efsanevi:'#ffc23a'},SND_GUN=3;
const SND_S=[['siradan',66],['ender',23],['destansi',9],['efsanevi',2]];
const sndSec=L=>{let t=0;for(const e of L)t+=e[1];let x=Math.random()*t;for(const e of L)if((x-=e[1])<0)return e[0];return L[0][0]};
const sndBugun=()=>{const s=tmgGet().sd;return s&&s.d===kDay()?s.n:0};
const O_YR=[[20,40],[35,25],[60,10],[100,4],[150,1]],O_TS=[[5,10],[10,6],[15,3],[25,1]],O_TE=[[20,45],[30,25],[45,12],[70,6]];
// içindekileri çeker ve hemen hesaba yazar (oyun kapansa da ödül kaybolmaz); h: maçı kazanan tanrı
function sandikIci(tier,h){const t=tmgGet(),GD=[...RESCUE.sky,...RESCUE.under],P=[],hs=CHARS[h].side,ters=f=>sndSec(GD.map(g=>[g,1/f(g)]));
 const Y=n=>{runOf(h).pts+=n;return{k:'yarmak',ad:`+${n} Yarmak`,alt:`${CHARS[h].name} · senaryo kesesi`}},T=(n,not)=>{t.n+=n;return{k:'tamga',ad:`+${n} Tamga`,alt:not||''}};
 const arka=()=>{const L=['red','blue'].flatMap(s=>BK_M.map(m=>bkKey(m,s))).filter(k=>ART[k]),k=L[Math.random()*L.length|0];if(t.bk.includes(k))return T(250,`${bkName(k)} kart arkası sende var`);t.bk.push(k);return{k:'arka',img:ART[k],ad:bkName(k),alt:'Kart arkası'}};
 const set=()=>{const g=ters(MKT.gc),u=UNQ[GODUQ[g]];if(isUnlocked(g)||t.gc.includes(g))return T(Math.round(MKT.gc(g)/2),`${u.name} kartları sende var`);t.gc.push(g);return{k:'set',img:[0,1,2,3].map(()=>ART['uq_'+GODUQ[g]]),ad:u.name,alt:`${CHARS[g].name} kart seti`}};
 const yet=()=>{const L=ABALL.filter(a=>a.god&&a.god!==h&&CHARS[a.god].side===hs&&!abKeys(h).includes(a.key)),a=sndSec(L.map(a=>[a,1/MKT.ab(a)])),q=t.ab[h]=t.ab[h]||[];if(q.includes(a.key))return T(Math.round(MKT.ab(a)/2),`${a.name} sende hazır`);q.push(a.key);return{k:'yetenek',side:hs,img:abSig(a.key,'#ffe9b0').src,ad:a.name,alt:`${CHARS[h].name} için 1 maçlık yetenek`}};
 const parca=()=>{const g=sndSec(GD.map(g=>[g,((t.pr[g]||[]).length&&!isUnlocked(g)?14:1)/MKT.ch(g)])),n=Math.random()*4|0,L=t.pr[g]=t.pr[g]||[],v=[...L];if(isUnlocked(g)||L.includes(n)){if(!L.length)delete t.pr[g];return T(Math.round(MKT.ch(g)/8),isUnlocked(g)?`${CHARS[g].name} zaten açık`:`Bu ${CHARS[g].name} parçası sende var`)}L.push(n);const tam=L.length===4;if(tam&&!t.ch.includes(g))t.ch.push(g);return{k:'parca',img:charPic(g),n,var:v,ad:tam?`${CHARS[g].name} açıldı!`:`${CHARS[g].name} parçası`,alt:tam?'4 parça tamam':`${L.length} / 4 parça`,tam:tam&&g}};
 if(tier==='siradan')P.push(Math.random()<.8?Y(sndSec(O_YR)):T(sndSec(O_TS)));
 else if(tier==='ender')P.push(Y(sndSec(O_YR.slice(0,3))),Math.random()<.08?arka():T(sndSec(O_TE)));
 else if(tier==='destansi')P.push(Y(sndSec(O_YR.slice(0,3))),T(sndSec(O_TE.slice(0,3))),sndSec([[arka,36],[yet,16],[parca,42],[set,6]])());
 else P.push(sndSec([[()=>Y(100),35],[()=>Y(150),20],[()=>T(15),27],[()=>T(25),18]])(),arka(),sndSec([[parca,55],[yet,20],[set,25]])());
 lsSet('evu_tamga',t);bkReset();saveAll();return P}
// dereceli galibiyette çağrılır; hak varsa sandığı döndürür
function sandikHak(h){const n=sndBugun();if(n>=SND_GUN)return null;const t=tmgGet();t.sd={d:kDay(),n:n+1};lsSet('evu_tamga',t);const tier=sndSec(SND_S);return{tier,no:n+1,P:sandikIci(tier,h)}}
function sandikAc(S,bitti){const old=$('#sandik');if(old)old.remove();const o=document.createElement('div');o.id='sandik';o.className='snd';$('#stage').appendChild(o);let kpt=null;const bit=()=>{sfx.click();if(kpt)try{kpt.kapat()}catch(e){}o.remove();const c=S.P.find(p=>p.tam);if(c)voicePlay(c.tam+'_secim',c.tam);bitti&&bitti()};
 const duz=()=>{o.classList.add('duz');o.style.setProperty('--g',SND_C[S.tier]);o.innerHTML=`<img src="${ART['sandik_'+S.tier]}" alt=""><b>${S.baslik||SND_AD[S.tier]+' Sandık'}</b><i>${S.alt??`${S.no} / 3`}</i><div>${S.P.map(p=>`<p><b>${p.ad}</b><span>${p.alt||''}</span></p>`).join('')}</div><button class="btn">Tamam</button>`;o.querySelector('button').onclick=bit;sfx.purse()};
 if(!b3Ok())return duz();try{kpt=B3.sandik(o,{tier:S.tier,no:S.no,prizes:S.P,baslik:S.baslik,alt:S.alt,pr:Math.min((devicePixelRatio||1)*stageScale(),MOBIL?1:1.5),ses:k=>{const f=sfx[{dus:'shatter',ac:'chime',odul:'purse'}[k]];f&&f()}},bit)}catch(e){console.warn('sandik',e);o.innerHTML='';duz()}}
const sndKutu=()=>{const n=sndBugun();return `<span class="sndk" data-act="m-sandik">${[0,1,2].map(i=>`<i class="${i<n?'var':''}"><img src="${ART.sandik_efsanevi}" alt="">${i<n?'<u>✓</u>':''}</i>`).join('')}<em>Bugünün sandıkları ${n} / 3</em></span>`};
function sandikBilgi(){sfx.click();const R=(k,L)=>`<div class="snr" style="--g:${SND_C[k]}"><img src="${ART['sandik_'+k]}" alt=""><div><b>${SND_AD[k]} <em>%${SND_S.find(e=>e[0]===k)[1]}</em></b>${L.map(l=>`<span>${l}</span>`).join('')}</div></div>`;
 rbody().innerHTML=`<h2 class="gold">Ödül sandıkları</h2><p>Her gün ilk 3 dereceli galibiyetin birer sandık verir.</p><div class="sng">${R('siradan',['%80: 20–150 Yarmak','%20: 5–25 Tamga'])}${R('ender',['20–60 Yarmak','%92: 20–70 Tamga · %8: kart arkası'])}${R('destansi',['20–60 Yarmak ve 20–45 Tamga','%42 karakter parçası · %36 kart arkası','%16 yetenek · %6 tanrı kart seti'])}${R('efsanevi',['100–150 Yarmak ya da 15–25 Tamga','Kesin kart arkası','%55 karakter parçası · %25 kart seti · %20 yetenek'])}</div><p class="o">Bir karakterin 4 parçası tamamlanınca karakter açılır. Sende olan bir ödül çıkarsa yerine Tamga alırsın.</p><button class="btn" data-act="close-rules">Tamam</button>`;$('#rules').classList.remove('hidden')}
/* ---- Market vitrini: kart arkası ve tamga elde çevrilir ---- */
const mk3HTML=k=>`<div class="spmodal" data-act="m-mk-3x"><div class="mk3 panelbox" data-act="m-noop"><div class="mk3c" data-k="${k}"></div><b>${k==='tamga'?'Tamga':bkName(k)}</b><span>${k==='tamga'?'Market\'in parası':bkSub(k)+' · '+(bkSd(k)==='red'?'Yeraltı':'Gök')}</span><em>Parmağınla çevir</em><button class="btn ghost" data-act="m-mk-3x">Kapat</button></div></div>`;
function mk3Kur(){const b=document.querySelector('.mk3c');if(!b||b.firstChild)return;const k=b.dataset.k,sd=k==='tamga'?'':bkSd(k);if(b3Ok())try{return B3.vitrin(b,k==='tamga'?{k:'tamga'}:{k:'arka',img:ART[k],on:ART[sd+'_sword']})}catch(e){b.innerHTML=''}b.innerHTML=k==='tamga'?tmgIc(220):`<img src="${ART[k]}" alt="">`}
/* ---- Market kartlarında derinlik: eşya önde sabit, arka plan canlı, kart eğilince katmanlar kayar (tek WebGL tuvali bütün kartlara çizer) ---- */
const PK_FS=`precision highp float;varying vec2 u;uniform sampler2D O,B,M;uniform vec2 D;uniform float T,K,S,Z;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
float toz(vec2 p,float s,vec2 v,float r){p=p*s+v*T;vec2 i=floor(p),f=fract(p)-.5;float a=h(i);f-=vec2(h(i+3.1),h(i+9.7))*.7-.35;return smoothstep(r,0.,length(f))*step(.62,a)*(.5+.5*sin(T*(1.5+3.*a)+a*40.));}
float yag(vec2 p,float s){p.x+=p.y*.22;p*=vec2(s,s*.16);p.y-=T*2.2;vec2 i=floor(p);p.y+=h(vec2(i.x,1.))*5.;i=floor(p);vec2 f=fract(p);return smoothstep(.10,0.,abs(f.x-.5))*smoothstep(0.,.5,f.y)*smoothstep(1.,.7,f.y)*step(.72,h(i));}
float sim(vec2 p,float t,float x0){float y=p.y,x=x0+(fb(vec2(y*5.,t))-.5)*.42+(n(vec2(y*22.,t*3.))-.5)*.05;float d=abs(p.x-x);return .0035/(d+.004)+.02/(d*6.+.12)*.25;}
vec3 zem(vec2 p){return texture2D(B,clamp(p,.01,.99)).rgb;}
void main(){vec2 p=u;vec2 q=vec2(p.x,p.y*1.5);
 vec2 bp=(p-.5)*.93+.5-D*vec2(.040,.028);
 vec2 fl=vec2(fb(q*3.+vec2(T*.16,0.)),fb(q*3.+vec2(5.,-T*.14)))-.5;
 vec3 C=S>.5?vec3(.35,.75,1.):vec3(1.,.34,.14);vec3 b;
 if(K<.5){ // Kün-Ay: solda güneş ışınları, sağda yıldızlar
  b=zem(bp+fl*vec2(.018,.022));vec2 g=q-D*vec2(.03,.02)-vec2(.44,.55);float a=atan(g.y,g.x),d=length(g);float r=smoothstep(.45,.9,n(vec2(a*4.+T*.18,1.))*.6+n(vec2(a*9.-T*.25,4.))*.4);
  float L=smoothstep(.56,.40,p.x);b+=mix(vec3(1.,.35,.08),vec3(1.,.82,.45),S)*L*(r*.42*exp(-d*1.5)+.22*exp(-d*3.)*(1.+.25*sin(T*2.)));b+=vec3(.85,.92,1.)*(1.-L)*(toz(bp,17.,vec2(.05,.03),.16)+toz(bp+.3,29.,vec2(.03,0.),.2)*.7);
  b+=vec3(1.,.5,.12)*L*toz(q,15.,vec2(-.2,-1.5),.13)*.9;}
 else if(K<1.5){ // Kurt: soluk alan kurt, parlayan gözler, kar / kor
  float br=1.+.012*sin(T*1.5);b=zem((bp-vec2(.5,.5))/br+.5+fl*.010*smoothstep(.5,.9,p.y));float ey=exp(-90.*dot(vec2(abs(bp.x-.5)-.095,(bp.y-.49)*1.5),vec2(abs(bp.x-.5)-.095,(bp.y-.49)*1.5)));b*=1.+ey*(.5+.6*sin(T*2.3));b+=C*ey*.16*(1.+sin(T*2.3));
  b+=(S>.5?vec3(.9,.97,1.):C)*(toz(q,13.,vec2(.25,S>.5?1.:-1.2),.14)+toz(q+4.,22.,vec2(-.2,S>.5?1.5:-1.6),.17)*.7);b+=C*.10*fb(q*3.+vec2(T*.3,-T*.2))*smoothstep(.3,1.,p.y);}
 else if(K<2.5){ // Yada: akan bulut, yağmur, şimşek
  b=zem(bp+fl*vec2(.055,.032)+vec2(sin(T*.25)*.012,0.));float c=floor(T*.72),e=fract(T*.72),k=h(vec2(c,3.)),f=k>.35?exp(-e*7.)*(.65+.35*step(.5,fract(e*13.))):0.;b*=1.+f*1.1;b+=C*f*.9*sim(q,c*3.7,.18+.66*h(vec2(c,8.)));b+=mix(vec3(1.,.72,.66),vec3(.8,.92,1.),S)*(yag(q,22.)*.30+yag(q+2.3,34.)*.18);}
 else if(K<3.5){ // Ayna: dönen ışık hüzmeleri, uçuşan kırıklar
  b=zem(bp+fl*.014);vec2 g=q-vec2(.5,.72)-D*.02;float a=atan(g.y,g.x);b+=C*smoothstep(.62,.95,n(vec2(a*3.+T*.22,2.))*.6+n(vec2(a*7.-T*.3,6.))*.4)*.55*exp(-length(g)*.7);b+=mix(vec3(1.,.7,.6),vec3(.9,.98,1.),S)*(toz(q,11.,vec2(.16,-.22),.12)*1.2+toz(q+7.,19.,vec2(-.12,-.3),.13));}
 else if(K<4.5){ // Bengü: damar gibi atan ışık, yükselen taş tozu
  b=zem(bp+fl*vec2(.03,.02));float d=length((q-vec2(.5,.72))*vec2(1.,.8));b+=C*(.22+.20*sin(T*1.8))*exp(-pow((d-.40)*5.,2.))*(.4+fb(q*4.-T*.3));b+=C*smoothstep(.5,.95,fb(vec2(q.x*3.+T*.12,q.y*1.2-T*.05)))*.25*smoothstep(.75,.1,p.y);b+=mix(vec3(1.,.55,.25),vec3(.7,.95,1.),S)*toz(q,14.,vec2(.05,.9),.14);}
 else{b=zem(bp+fl*.03);float d=length(q-vec2(.5,.74));b+=C*(.16+.12*sin(T*2.))*exp(-d*3.)*(.5+fb(q*4.-vec2(0.,T*.5)));b+=mix(vec3(1.,.6,.25),vec3(.8,.98,1.),S)*(toz(q,13.,vec2(.1,.8),.13)*1.3+toz(q+3.,23.,vec2(-.1,1.1),.15));}
 vec4 m=texture2D(M,u);vec2 i=D*vec2(.020,.015),e=u+i+vec2(0.,sin(T*1.3)*.0035);float it=texture2D(M,e).r;
 float sh=0.;for(int k=0;k<4;k++){float a=float(k)*1.57;sh+=texture2D(M,e+vec2(.022,-.018)+D*.022+vec2(cos(a),sin(a))*.011).r;}sh*=.25;
 vec3 F=texture2D(O,u).rgb;b*=1.-.35*smoothstep(0.,1.,texture2D(M,u+vec2(.012,-.012)).g);
 vec3 c=mix(b,F,m.g*(1.-m.r));c*=1.-.60*sh*(1.-it);
 vec2 px=vec2(1.6/400.,1.6/600.);vec3 I=texture2D(O,e).rgb;vec3 w=vec3(.33);float gx=dot(texture2D(O,e+vec2(px.x,0.)).rgb-texture2D(O,e-vec2(px.x,0.)).rgb,w),gy=dot(texture2D(O,e+vec2(0.,px.y)).rgb-texture2D(O,e-vec2(0.,px.y)).rgb,w);
 vec3 N=normalize(vec3(-gx*2.2,gy*2.2,1.)),L=normalize(vec3(D.x*1.1+.25*sin(T*.7),-D.y*1.1+.55,.85));float sp=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),26.);
 float bnt=exp(-pow((e.x+e.y*.45-.72-D.x*.75-sin(T*.55)*.75)*9.,2.));I=I*(1.+.10*D.x*(e.x-.5)*4.)+vec3(1.,.95,.85)*(sp*.16+bnt*.26*(.25+dot(I,w)));
 c=mix(c,I,it);c+=vec3(1.,.9,.7)*bnt*.10*m.g*(1.-it);gl_FragColor=vec4(c,1.);}`;
let PKE=null,PKR=0;const PKI={kunay:0,kurt:1,yada:2,ayna:3,bengu:4,turna:5};
function pkHTML(k){if(FAST||!OPT.bgAnim)return'';pkGo();return `<canvas class="pk" data-pk="${k}"></canvas>`}
function pkInit(){if(PKE!==null)return PKE;PKE=false;try{const c=document.createElement('canvas');c.width=240;c.height=360;const g=c.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});if(!g)return PKE;const p=g.createProgram();
  for(const [t,s] of [[g.VERTEX_SHADER,'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'],[g.FRAGMENT_SHADER,PK_FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)){console.warn('pk',g.getShaderInfoLog(h));return PKE}g.attachShader(p,h)}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return PKE;g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  const L={};for(const k of 'OBMDTKSZ')L[k]=g.getUniformLocation(p,k);g.uniform1i(L.O,0);g.uniform1i(L.B,1);g.uniform1i(L.M,2);c.addEventListener('webglcontextlost',()=>{PKE=false;document.querySelectorAll('canvas.pk').forEach(e=>e.classList.remove('on'))});PKE={c,g,L,X:{},gap:MOBIL?48:33}}catch(e){PKE=false}return PKE}
// üç doku: kartın kendisi, eşyasız arka plan, maske (kırmızı=eşya, yeşil=çerçeve)
function pkTex(k){const E=PKE,g=E.g;if(E.X[k])return E.X[k].n===3?E.X[k]:null;const s=E.X[k]={n:0,t:[]};['uq_'+k,'pk_'+k+'_bg','pk_'+k+'_mk'].forEach((n,i)=>{const im=new Image();im.onload=()=>{if(PKE!==E)return;const t=s.t[i]=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im)}catch(e){PKE=false;return}for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);s.n++};im.src=ART[n]});return null}
function pkGo(){if(PKR||FAST)return;PKR=1;let last=0,L=[],tq=0,bos=0;
 const f=now=>{if(!OPT.bgAnim){PKR=0;document.querySelectorAll('canvas.pk').forEach(e=>e.remove());return}requestAnimationFrame(f);const E=pkInit();if(!E||document.hidden||now-last<E.gap-4)return;const dt=now-last;last=now;
  if(now>tq){tq=now+300;L=[...document.querySelectorAll('canvas.pk')].filter(e=>{const r=e.getBoundingClientRect();e._w=r.width;return r.width>8&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}).sort((a,b)=>b._w-a._w).slice(0,MOBIL?9:14)}
  if(L.length)E.gap=Math.max(MOBIL?48:33,Math.min(90,dt>E.gap*1.7?E.gap*1.12:E.gap*.985));const g=E.g,T=(now/1000)%997;
  for(const e of L){if(!e.isConnected)continue;const X=pkTex(e.dataset.pk);if(!X)continue;const big=e._w*(devicePixelRatio||1)>190,w=big?Math.min(480,Math.round(e._w*(devicePixelRatio||1)/40)*40):200,h=w*1.5;if(e.width!==w){e.width=w;e.height=h}if(E.c.width<w){E.c.width=w;E.c.height=h}
   const ci=e.parentElement,k=e.dataset.pk.split('_'),m=ci._tl,tx=m?m[0]:Math.sin(T*.9+e._w)*(big?.55:.3),ty=m?m[1]:Math.cos(T*.7)*(big?.4:.2);const v=e._v=e._v||[0,0];v[0]+=(tx-v[0])*.2;v[1]+=(ty-v[1])*.2;
   for(let i=0;i<3;i++){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,X.t[i])}g.viewport(0,0,w,h);g.uniform2f(E.L.D,v[0],v[1]);g.uniform1f(E.L.T,T);g.uniform1f(E.L.K,PKI[k[0]]);g.uniform1f(E.L.S,k[1]==='blue'?1:0);g.drawArrays(g.TRIANGLES,0,3);
   const q=e.getContext('2d');q.drawImage(E.c,0,E.c.height-h,w,h,0,0,w,h);if(!e._on){e._on=1;e.classList.add('on')}}};
 requestAnimationFrame(f)}

/* ---- eğilen, parlayan kart ---- */
const TILTZ='#cmod,#shz,.spmodal,#dzm';
function tiltSet(ci,e){const r=ci.parentElement.getBoundingClientRect(),X=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1)),Y=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));
 ci._tl=[X,Y];ci.classList.add('tman');ci.style.transform=`perspective(520px) rotateY(${(X*22).toFixed(1)}deg) rotateX(${(-Y*16).toFixed(1)}deg)`;ci.style.setProperty('--fx',(50-X*45).toFixed(0)+'%')}
let TILTC=null;const tiltOff=()=>{if(TILTC){TILTC._tl=null;TILTC.classList.remove('tman');TILTC.style.transform='';TILTC=null}};
document.addEventListener('pointermove',e=>{if(!e.target.closest)return;const z=e.target.closest(TILTZ);let c=z?(e.target.closest('.card')||z.querySelector('.card')):MOBIL?null:e.target.closest('#stage .card.uq');
 if(!c||DRAG&&DRAG.on){tiltOff();return}const ci=c.querySelector('.ci');if(!ci)return;if(TILTC!==ci){tiltOff();TILTC=ci}tiltSet(ci,e)},{passive:true});
document.addEventListener('pointerup',()=>{if(MOBIL)tiltOff()},{passive:true});
function foilShow(){if(ANK())return 0;const L=[...document.querySelectorAll('#rtop .playzone .card.uq,#rbot .playzone .card.uq')];
 L.forEach((c,i)=>{const ci=c.querySelector('.ci');if(!ci)return;ci.classList.add('fsh');ci.animate([{transform:'perspective(520px) rotateY(0)'},{transform:'perspective(520px) rotateY(-26deg) rotateX(9deg) scale(1.14)',offset:.35},{transform:'perspective(520px) rotateY(20deg) rotateX(-6deg) scale(1.1)',offset:.7},{transform:'perspective(520px) rotateY(0)'}],{duration:950,easing:'ease-in-out'}).onfinish=()=>ci.classList.remove('fsh')});return L.length}
/* ---- canlı kart arkaları ---- */
const LVB={ocak:'kar',subat:['kor','yildiz'],mart:'kor',nisan:'yaprak',mayis:'yaprak',haziran:'su',temmuz:['kor','altin'],agustos:'altin',eylul:['kor','yaprak'],ekim:'kor',kasim:'yildiz',aralik:'yildiz',platin:'altin',elmas:'yildiz',efsanevi:'altin'};
let LVT=false;
function lvTex(){if(LVT)return;LVT=true;try{const mk=(n,sd,f)=>{const c=document.createElement('canvas'),x=c.getContext('2d'),R=gRnd(sd);c.width=160;c.height=240;for(let i=0;i<n;i++)f(x,8+R()*144,12+R()*216,R);return `url(${c.toDataURL()})`},
  glow=(x,a,b,r,c)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(.45,c);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)},S=document.documentElement.style;
  S.setProperty('--lvkor',mk(26,3,(x,a,b,R)=>{const s=1.6+R()*2.4;glow(x,a,b,s*2.6,'rgba(255,120,20,.55)');glow(x,a,b,s,'#fff0c4')}));
  S.setProperty('--lvkar',mk(36,4,(x,a,b,R)=>{x.globalAlpha=.7+R()*.3;glow(x,a,b,2.4+R()*3.6,'#fff')}));
  S.setProperty('--lvyildiz',mk(18,5,(x,a,b,R)=>{const s=4+R()*6;glow(x,a,b,s*.45,'#fff');x.fillStyle='#fff';x.fillRect(a-s,b-.7,2*s,1.4);x.fillRect(a-.7,b-s,1.4,2*s)}));
  S.setProperty('--lvaltin',mk(9,6,(x,a,b,R)=>{const s=3+R()*6;glow(x,a,b,s,'rgba(255,225,140,.95)');x.fillStyle='#fffbe6';x.fillRect(a-s,b-.5,2*s,1);x.fillRect(a-.5,b-s,1,2*s)}));
  S.setProperty('--lvyaprak',mk(15,7,(x,a,b,R)=>{x.save();x.translate(a,b);x.rotate(R()*6);x.globalAlpha=.85;x.fillStyle=['#ffd0de','#ffe9a8','#ffb0a0'][R()*3|0];x.beginPath();x.ellipse(0,0,6.5,3,0,0,7);x.fill();x.restore()}));
  S.setProperty('--lvsu',mk(18,8,(x,a,b,R)=>{x.strokeStyle='rgba(190,240,255,.85)';x.lineWidth=1.5;x.beginPath();x.arc(a,b,3+R()*5,0,7);x.stroke()}))}catch(e){}}
const lvHTML=(side,k)=>{if(!k||!OPT.bgAnim||!ART[k])return'';lvTex();let t=LVB[bkM(k)];if(Array.isArray(t))t=t[side==='red'?0:1];return `<lv-b class="${t}" style="--d:-${(performance.now()/1000).toFixed(2)}s"><lv-a></lv-a><lv-z></lv-z></lv-b>`};

/* ---- maç sonu: büyük zafer / mağlubiyet ekranı ---- */
function endView(on){const E=$('#end'),B=$('#endbtns');if(!E||!B)return;E.classList.toggle('vmode',on);const h=on&&$('#endv .vzb');if(on&&!h)return;(h||$('#end .box')).appendChild(B);
 const bk=$('#endback');if(bk){bk.classList.toggle('hidden',on);$('#end .box').appendChild(bk)}
 if(on){const p=!!B.querySelector('.tpwait');$('#endv').classList.toggle('haspick',p);$('#endv .vzdt').textContent=p?'Tılsımını seç':'Detay';$('#endv .vzdt').className='btn vzdt '+(p?'red':'ghost')}
 else $('#end .box').scrollTop=0}
// karakteri sağda kalan zafer videoları bu kadar (yüzde) sola kayar, sağ kenarı siyaha erir
const VZKAY={temir:12,karakus:13,mergen:11};
// ölünce: bu sefer hangi kata varıldı, rekor kaç, kesede ne var
function olumYol(y){const u=y.path==='under',fiil=u?'indin':'çıktın',rekor=Math.max(y.kat,y.eski),yeni=y.eski&&y.kat>y.eski;
 return `<div class="oly ${y.path}"><div class="olk">${Array.from({length:9},(_,i)=>`<i class="${i<y.kat?'d':''} ${i+1===y.kat?'son':''} ${i+1===rekor?'rek':''}" style="animation-delay:${(.5+i*.09).toFixed(2)}s">${i+1}</i>`).join('')}</div>
  <div class="olt ${yeni?'yeni':''}">${yeni?`Yeni rekor! ${y.kat}. kata ${fiil} <span>(eski rekorun ${y.eski})</span>`:!y.eski?`İlk yolculuğunda ${y.kat}. kata ${fiil}`:y.kat===y.eski?`Yine ${y.kat}. kata ${fiil}: rekoruna ulaştın`:`Bu sefer ${y.kat}. kata ${fiil} · Rekorun ${y.eski}. kat`}</div>
  <div class="olp">Kesende ${coin(28)} <b>${y.kese}</b> ${CUR} var. Kartların seninle; güçlenip dön.</div></div>`}
function endHero(o){let v=$('#endv');if(v){const B=$('#endbtns');if(B&&v.contains(B))$('#end .box').appendChild(B);v.remove()} // düğmeler önceki maçın ekranıyla birlikte silinmesin
 v=document.createElement('div');v.id='endv';const bl=CHARS[o.id].side==='blue',f=ART['full_'+o.id];v.className=`${o.kind} ${bl?'blue':'red'}`;
 const coins=o.gain&&o.kind==='win'?[...Array(16)].map((_,i)=>`<div class="vzc" style="left:${2+Math.random()*92}%;--x:${(Math.random()*120-60).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;animation-delay:${(.9+i*.09+Math.random()*.2).toFixed(2)}s">${coin(30+Math.random()*22|0)}</div>`).join(''):'';
 const dots=OPT.bgAnim?[...Array(MOBIL?16:30)].map(()=>`<s style="left:${(Math.random()*100).toFixed(1)}%;animation-duration:${(5+Math.random()*7).toFixed(1)}s;animation-delay:-${(Math.random()*12).toFixed(1)}s"></s>`).join(''):'';
 v.innerHTML=`<div class="vzray"></div><div class="vzh ${f?'full':''} ${o.resc?'rescue':''}"><img src="${f||charPic(o.id)}" alt="">${o.resc?brokenChains(620):''}</div><div class="vzd">${dots}</div>
  <div class="vzr"><h1 class="vzt">${[...o.word].map((c,i)=>`<span style="animation-delay:${(.15+i*.06).toFixed(2)}s">${c}</span>`).join('')}</h1><div class="vzs">${esc(o.sub)}</div>${o.yol?olumYol(o.yol):''}${o.small?`<div class="vzx">${o.small}</div>`:''}
   <div class="vzst">${o.stats.map(a=>`<div><b>${a[0]}</b>${a[1]}</div>`).join('')}</div>${o.gain?`<div class="vzg"><span>+${o.gain}</span> ${coin(56)}${coins}</div>`:''}<div class="vzb"></div><button class="btn ghost vzdt" data-act="e-detay">Detay</button></div>`;
 $('#end').prepend(v);
 // video/zafer_<tanrı>.mp4 varsa resmin yerine dönen video gelir (16:9, tanrı solda); mağlubiyette de kazananın videosu, biraz karartılmış
 if(o.kind!=='draw'&&!o.resc&&OPT.bgAnim)vidOK('zafer_'+o.id).then(ok=>{if(!ok||!v.isConnected)return;const d=document.createElement('video');d.className='vzvid';{const ky=VZKAY[o.id];if(ky){d.classList.add('kay');d.style.setProperty('--ky',ky+'%')}}d.muted=d.loop=d.autoplay=d.playsInline=true;d.onplaying=()=>v.classList.add('vid');d.ontimeupdate=()=>{if($('#end').classList.contains('hidden')||!v.isConnected){d.pause();d.remove();v.classList.remove('vid')}};d.src=VIDURL('zafer_'+o.id);v.prepend(d);d.play().catch(()=>{})});
 if(!$('#endback')){const b=document.createElement('button');b.id='endback';b.className='btn ghost';b.dataset.act='e-geri';b.textContent='‹ Sonuç ekranı';$('#end .box').appendChild(b)}
 endView(true)}

/* ---- çevrimiçi maça hangi ek yeteneklerle girilecek ---- */
const OX_MAX=5;
const oxOwn=h=>oxGet(h).filter(k=>!abKeys(h).includes(k)&&ABALL.some(a=>a.key===k));
const oxSel=h=>{const L=oxOwn(h);return ((MS.oxS||{})[h]||[]).filter(k=>L.includes(k)).slice(0,OX_MAX-abKeys(h).length)};
// eski sürümde kendi yeteneğini satın alanlara Tamga iadesi
function oxRefund(){const t=tmgGet();let n=0;for(const h in t.ab){if(!CHARS[h])continue;const b=abKeys(h),L=t.ab[h].filter(k=>b.includes(k));if(L.length){L.forEach(k=>n+=MKT.ab(ABALL.find(a=>a.key===k)));t.ab[h]=t.ab[h].filter(k=>!b.includes(k))}}if(n){t.n+=n;lsSet('evu_tamga',t)}}
function onFind(){oxRefund();showMenu(oxOwn(MS.onChar).length?'onab':'mm')}
MENU.onab=()=>{const h=MS.onChar,sd=CHARS[h].side,base=abKeys(h),own=oxOwn(h),S=oxSel(h),n=base.length+S.length,full=n>=OX_MAX;
 const row=(k,lock)=>{const a=ABALL.find(z=>z.key===k),on=lock||S.includes(k),no=!on&&full;return `<div class="sab oxr ${on?'on':''} ${no?'no':''} ${lock?'lk':''}" ${lock||no?'':`data-act="m-on-abt-${k}"`}><div class="ab ${sd}" data-ab="${sd}:${k}">${AB_SVG[k]}</div><div class="t"><b>${a.name}</b> <span class="o">${a.kind==='instant'?'Anlık':'Gizli'} · maçta ${a.uses} kez</span><div>${a.desc}</div></div><div class="oxm">${lock?'Zorunlu':on?'✓ Seçili':no?'Yer yok':'Seç'}</div></div>`};
 return `<div class="scr" style="gap:12px"><h2 class="gold">Bu maçın yetenekleri</h2><div class="lead">${CHARS[h].name} · en fazla ${OX_MAX} farklı yetenek. Satın aldığın yetenek maçta kullanılınca biter, kullanılmazsa sana kalır.</div>
  <div class="oxg">${base.map(k=>row(k,true)).join('')}${own.map(k=>row(k)).join('')}</div>
  <div class="vbtns"><button class="btn red" data-act="m-on-abgo">Rakip Bul (${n}/${OX_MAX})</button><button class="btn ghost" data-act="m-back">Geri</button></div></div>`};


/* ================= ÖZEL MODLAR ================= */
const XM={daily:{name:'Tengri\'nin Günü',ic:'daily',desc:'Her gün herkese aynı karakterler, aynı deste sırası ve aynı olaylar. Tek deneme hakkın var; ne kadar az günde kazanırsan o kadar iyi.'},
 duel:{name:'Yalın Kılıç',ic:'duel',desc:'20 sağlıkla başlanır, olay yok. Satranç saati: iki tarafın da 5 dakikası var, süresi biten kaybeder.'},
 kurultay:{name:'Kurultay',ic:'kurul',desc:'İki tarafın oynadığı kartlar tek destede karıştırılır ve rastgele sırayla çözülür. Kalkan önce mi gelir, kılıç mı? Kurultay karar verir.'},
 tower:{name:'Ak Kayın',ic:'tower',desc:'Ak Kayın\'a tırman: arka arkaya gelen rakipler, daldan dala taşınan sağlık, her 10. dalda bir efendi. Kayın bitmez; en yüksek dalın kaydedilir.'},
 cup:{name:'Boy Savaşı',ic:'cup',desc:'Sekiz yiğitlik eleme turnuvası. Çeyrek final, yarı final, final: kupayı kaldıran boy beyi olur.'},
 camp:{name:'Çağlar Seferi',ic:'camp',desc:'Dört çağın her birinde Kolay, Normal ve Zor rakipleri yen; geçtiğin çağ Gün Olayları\'nda seçilebilir olur.'}};
const XM_1P=['daily','duel','kurultay','tower','cup','camp'],XM_2P=['duel','kurultay','cup'];
const heroList=()=>Object.keys(CHARS).filter(id=>isUnlocked(id)&&!CHARS[id].master);
const rng32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Dede Korkut özel modları anlatır (korkut_xm_<mod>); "Tekrar anlatma" işaretlenirse o mod için bir daha anlatmaz
const XM_TELL={
 daily:'Her gün doğarken Tengri bir sınav kurar, oğul. O gün bütün yiğitlere aynı savaş düşer: aynı tanrılar, aynı deste, aynı yol. Tek hakkın vardır; ne kadar az günde yenersen adın o kadar yüce anılır.',
 duel:'Yalın kılıçla, oğul! Burada uzun söze, uzun düşünceye yer yok. Yirmi canla başlarsın, her yiğidin beş dakikası vardır; her gün başında saatine beş saniye eklenir. Kum saati dolan yenilir, kılıcı ne kadar keskin olursa olsun.',
 kurultay:'Kurultay toplandı, oğul. Burada sıra töreye değil, kadere bakar. İki yanın oynadığı kartlar tek destede karılır, rastgele çözülür. Kalkan mı önce gelir, kılıç mı? Bunu kurultay bilir.',
 tower:'Bak oğul, şu Ak Kayın göğe uzanır, ucu bucağı yoktur. Her dalında bir hasım bekler; yaran daldan dala seninle taşınır, her daldan sonra biraz iyileşirsin. Her onuncu dalda bir efendi oturur. Düştüğün yer, adının yazıldığı yerdir.',
 cup:'Sekiz boyun sekiz yiğidi meydana çıktı, oğul. Eleme usulüdür: kaybeden atına binip yurduna döner, kazanan bir sonraki yiğide yürür. Finalde kupayı kaldıran boy beyi olur, adı dillerde destan olur.',
 camp:'Dört çağ vardır, oğul: Kara Çağ, Demir Çağı, Ak Çağ ve Göç Çağı. Her çağın töresi başkadır. Her birinde önce kolay, sonra orta, sonra zorlu rakibi yen. Üçünü de geçtiğin çağ sana açılır; o çağın olaylarıyla dilediğin zaman savaşırsın.'};
function xmTell(k){const el=document.querySelector('.kbub');if(el)el.remove();if(!XM_TELL[k]||lsGet('evu_xmskip',{})[k])return;
 const d=document.createElement('div');d.className='kbub';
 d.innerHTML=`<div class="kpic" style="background-image:url(&quot;${ART.korkut}&quot;)"></div><div class="kbody"><b>Dede Korkut · ${XM[k].name}</b><p>${XM_TELL[k]}</p>
  <div class="kft"><label class="kchk"><input type="checkbox" id="kskip"> Tekrar anlatma</label><button class="btn" id="kok">Tamam</button></div></div>`;
 $('#menu').appendChild(d);voiceStop();setTimeout(()=>voicePlay('korkut_xm_'+k,'korkut'),250);
 d.querySelector('#kok').onclick=e=>{e.stopPropagation();if(d.querySelector('#kskip').checked){const S=lsGet('evu_xmskip',{});S[k]=1;lsSet('evu_xmskip',S)}voiceStop();d.classList.add('out');setTimeout(()=>d.remove(),300)};
 d.querySelector('#kskip').onclick=e=>e.stopPropagation()}
function xmAct(a){
 const one=MS.kind!=='2p';
 if(XM[a])setTimeout(()=>xmTell(a),60);
 if(XM[a]){MS.xm=a;MS.modeScn=false;MS.mode='asym';if(MS.kind==='scn')MS.kind='1p';saveAll();
  if(a==='daily'||a==='tower'||a==='camp')return showMenu(a);
  if(a==='cup'){MS.cupPick=[];MS.cupNew=true;return showMenu('cup')}
  if(a==='kurultay'&&MS.events&&OPT.defEv==='ask'&&!ageOf(MS.age).ev)return showMenu('events');
  return showMenu('chars')}
}
/* --- Tengri'nin Günü (günlük) --- */
function dailyOf(){const d=new Date(),key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const seed=+key.replace(/-/g,''),r=rng32(seed*7+13);const all=Object.keys(CHARS).filter(id=>!CHARS[id].master);
 const dn=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),sd=dn%2?'red':'blue',mine=all.filter(id=>CHARS[id].side===sd); // taraflar gün gün sırayla gelir
 const me=mine[r()*mine.length|0],foes=all.filter(id=>CHARS[id].side!==CHARS[me].side),opp=foes[r()*foes.length|0];
 const ev=[];const E=EVENTS.map(e=>e.key);while(ev.length<4){const k=E[r()*E.length|0];if(!ev.includes(k))ev.push(k)}
 const seq=[];for(let i=0;i<30;i++)seq.push(ev[r()*ev.length|0]);
 return {key,seed,me,opp,ev,seq,diff:'normal',label:d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}}
function dailyStart(){const D=dailyOf(),all=lsGet('evu_daily',{});if(all[D.key])return;all[D.key]={won:false,turns:0,fin:false};lsSet('evu_daily',all);
 const me=CHARS[D.me].side,opp=me==='red'?'blue':'red';
 startGame({kind:'1p',xm:'daily',seed:D.seed,mode:'asym',events:[...D.ev],evSeq:D.seq,chars:{[me]:D.me,[opp]:D.opp},human:me,abFor:{red:true,blue:true},diff:{[opp]:D.diff,[me]:'normal'},daily:D.key})}
/* --- Yalın Kılıç (düello): satranç saati --- */
function clkOn(p){if(!G||!G.clk)return;G.clk.on=[false,false];if(p)G.clk.on[p.idx]=true;G.clk.act=p?p.idx:null;G.clk.last=performance.now();clkDraw()}
function clkSet(p,v){if(!G||!G.clk)return;G.clk.on=G.clk.on||[false,false];G.clk.on[p.idx]=v;G.clk.last=performance.now();clkDraw()}
const fmtClk=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return `${s/60|0}:${String(s%60).padStart(2,'0')}`};
function clkDraw(){let el=$('#clocks');if(!G||!G.clk||FAST){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='clocks';$('#evbar').after(el)}
 const top=other(G.players[G.me]),bot=G.players[G.me];
 const sig=top.idx+','+bot.idx;if(el.dataset.sig!==sig){el.dataset.sig=sig;el.innerHTML=[top,bot].map(p=>`<div class="clk" data-i="${p.idx}">${hgSVG(p.idx)}<div class="ct"><span>${CHARS[p.charId].name}</span><b></b></div></div>`).join('')}
 [top,bot].forEach(p=>{const d=el.querySelector(`.clk[data-i="${p.idx}"]`),t=G.clk.t[p.idx],on=!!(G.clk.on&&G.clk.on[p.idx]);
  d.className=`clk ${p.fac||p.side} ${on?'on':''} ${t<30000?'low':''}`;d.querySelector('b').textContent=fmtClk(t);
  const f=Math.max(0,Math.min(1,t/(G.clk.max||t||1)));d.querySelector('.hgt').setAttribute('y',(2+(1-f)*14).toFixed(2));d.querySelector('.hgb').setAttribute('y',(30-(1-f)*13).toFixed(2))})}
const hgSVG=i=>`<svg class="hg" viewBox="0 0 20 32"><defs><clipPath id="hgT${i}"><path d="M3 3H17C17 10 11 12.5 10.6 16H9.4C9 12.5 3 10 3 3Z"/></clipPath><clipPath id="hgB${i}"><path d="M9.4 16H10.6C11 19.5 17 22 17 29H3C3 22 9 19.5 9.4 16Z"/></clipPath></defs>
 <rect class="hgt sand" x="0" y="2" width="20" height="14" clip-path="url(#hgT${i})"/><rect class="hgb sand" x="0" y="30" width="20" height="14" clip-path="url(#hgB${i})"/>
 <line class="hgs" x1="10" y1="15.5" x2="10" y2="29"/>
 <path class="glass" d="M3 3H17C17 10 11 12.5 10.6 16C11 19.5 17 22 17 29H3C3 22 9 19.5 9.4 16C9 12.5 3 10 3 3Z"/><rect class="cap" x="1" y="1" width="18" height="2.2" rx="1"/><rect class="cap" x="1" y="28.8" width="18" height="2.2" rx="1"/></svg>`;
setInterval(()=>{if(!G||!G.clk||!G.clk.on||!G.clk.on.some(x=>x)||!RUNNING||G.endShown)return;
 const now=performance.now(),dt=now-G.clk.last;G.clk.last=now;
 if(!$('#pass').classList.contains('hidden')||!$('#rules').classList.contains('hidden'))return;
 for(const i of [0,1]){if(!G.clk.on[i])continue;G.clk.t[i]-=dt;
 if(G.clk.t[i]<=0&&!G.flag){G.clk.t[i]=0;G.flag=G.players[i];G.clk.on=[false,false];G.clk.act=null;log(`⌛ ${pname(G.flag)} için süre doldu!`);sfx.lose&&sfx.lose();clkDraw();ABORT=true;wake();return}}
 clkDraw()},200);
/* --- Kurultay --- */
// oynanan kartlar ortada tek destede karılır, sonra tepeden birer birer açılıp yerine döner ve çözülür (G.kgz: hâlâ destede olanlar)
async function kurKar(order){
 const EL=order.map(c=>document.querySelector(`#stage .playzone .card[data-cid="${c.id}"]`));if(EL.some(e=>!e))return null;
 const R0=EL.map(rectOf),A=rectOf($('#rtop')),B=rectOf($('#rbot')),Z=rectOf($('#rbot .playzone')),cx=Z.x+Z.w/2,cy=(A.y+B.y+B.h)/2,k=SPD(),N=order.length;
 const box=document.createElement('div');box.id='kurd';$('#stage').appendChild(box);
 const D=order.map((c,i)=>{const r=R0[i],d=document.createElement('div');d.className='kk';d.style.cssText=`left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;d.innerHTML=cardHTML(c,{size:'board'})+cardHTML(c,{size:'board',face:false});d.querySelectorAll('[data-cid]').forEach(e=>e.removeAttribute('data-cid'));box.appendChild(d);return{c,d,r,w:r.w,h:r.h}});
 // destedeki yer: 0 en üst; x,y sahne ölçüsünde, dönüş ve büyüklük
 const yer=(o,x,y,rz,ry,s,z=0)=>`perspective(1100px) translate(${x-o.r.x-o.w/2}px,${y-o.r.y-o.h/2}px) translateZ(${z}px) rotate(${rz}deg) rotateY(${ry}deg) scale(${s})`;
 const git=(o,to,ms,delay=0,mid)=>{const f=o.t||yer(o,o.r.x+o.w/2,o.r.y+o.h/2,0,0,1);o.t=to;return o.d.animate(mid?[{transform:f},{transform:mid,offset:.5},{transform:to}]:[{transform:f},{transform:to}],{duration:ms*k,delay:delay*k,easing:'ease-in-out',fill:'both'})};
 const kat=(o,n,x=cx,y=cy,s=1)=>yer(o,x+(N-1-n)*1.6*s,y-(N-1-n)*2.2*s,0,180,s);
 G.kgz=new Set(order.map(c=>c.id));render();
 const P=shuffle(D.map((_,i)=>i)); // toplanırken sıra belli olmasın
 P.forEach((q,n)=>{const o=D[q];o.d.style.zIndex=50-n;git(o,kat(o,n),560,n*70,yer(o,(o.r.x+o.w/2+cx)/2,(o.r.y+o.h/2+cy)/2-40,-8,90,1.08))});
 sfx.deal&&sfx.deal();await sleep(600+N*70);
 if(N>1)for(let t=0;t<3;t++){sfx.shuffle();const S=shuffle(D.map((_,i)=>i));
  S.forEach((q,n)=>{const o=D[q],y=n%2?1:-1;git(o,yer(o,cx+y*(o.w*.62+n*3),cy-(N-n)*2,y*9,180,1),190)});await sleep(200);
  (t===2?D.map((_,i)=>i):S).forEach((q,n)=>{const o=D[q];o.d.style.zIndex=50-n;git(o,kat(o,n),210,n*22)});await sleep(230+N*22)}
 // deste sağ kenara, iki alanın arasına çekilir
 const px=Z.x+Z.w-52,ps=.62;D.forEach((o,n)=>git(o,kat(o,n,px,cy,ps),360));await sleep(380);
 const say=document.createElement('b');say.className='kksay';say.style.left=px+'px';say.style.top=(cy+D[0].h*ps/2+6)+'px';say.textContent=N;box.appendChild(say);
 return{box,async ac(c){const n=D.findIndex(o=>o.c===c),o=D[n];if(!o)return;say.textContent=Math.max(0,N-1-n);
  const e=document.querySelector(`#stage .playzone .card[data-cid="${c.id}"]`);
  if(!e){o.d.remove();return}
  const r=rectOf(e),x=r.x+r.w/2,y=r.y+r.h/2;o.d.style.zIndex=90;sfx.reveal();
  git(o,yer(o,x,y,0,0,r.w/o.w),620,0,yer(o,(px+x)/2,cy,-5,84,1.25));await sleep(640);
  G.kgz.delete(c.id);render();o.d.remove()}}}
async function resolveKurultay(){
 const L=[];for(const p of G.players)for(const c of p.played)L.push(c);
 if(!L.length)return;const order=shuffle(L);
 log(`🎲 Kurultay: ${order.length} kart tek destede karıştırıldı, tek tek açılıp çözülüyor.`);
 let n=0,K=null;
 try{
  if(!FAST){PANEL.title='Kurultay Toplandı';/* büyük başlık kartların önünde uçmasın */setPanel('Kurultay Toplandı',`${order.length} kart tek destede karılıyor…`);if(ANK()){G.kgz=new Set(order.map(c=>c.id));render()}else K=await kurKar(order)}
  for(const c of order){n++;const p=owner(c);if(!FAST&&G.kgz)setPanel(PANEL.title=`Kurultay ${n}/${order.length}`,'Sıradaki kart açılıyor…');
   if(K)await K.ac(c);else if(G.kgz&&G.kgz.delete(c.id)){render();await sleep(350)}
   if(!p.played.includes(c))continue;
   setPanel(`Kurultay ${n}/${order.length}`,`${pname(p)}: ${cdesc(c)}`);
   if(c.type==='sword')await defend(other(p),p,[c]);
   else{await emblem(c);
    if(c.type==='shield')await resolveShield(p,c);if(c.type==='heal')await resolveHeal(p,c);if(c.type==='hammer')await resolveHammer(p,c)}
   await sleep(250)}
 }finally{if(K)K.box.remove();const b=$('#kurd');if(b)b.remove();G.kgz=null}
}
/* --- Ak Kayın (kule) --- */
const towerData=()=>Object.assign({run:null,best:0,runs:0},lsGet('evu_tower',{}));
// her dal Yarmak biriktirir; yalnız "Tırmanışı bırak" deyince kahramanın senaryo kesesine geçer, kaybedince yanar
const twPay=f=>10+2*f+(f%10===0?30:0),twPot=n=>{let s=0;for(let i=1;i<=n;i++)s+=twPay(i);return s};
const CUP_PAY=[25,40,70]; // Boy Savaşı: çeyrek, yarı, final galibiyeti
const towerDiff=f=>f<=7?'normal':'hard';
const towerFoeTxt=f=>f%10===0?'<b style="color:#ff8adf">Efendi dalı!</b>':`${DIFFNAME[towerDiff(f)]} rakip${f>8?` (+${Math.min(20,(f-8)*2)} sağlık)`:''}`;
/* --- Ak Kayın: 3B ağaç (three.js; WebGL yoksa düz görünüm kullanılır) --- */
let TW3=null;
function threeLoad(){if(window.THREE)return true;const s=document.getElementById('three3d');if(!s||s.textContent.length<1000)return false;
 const e=document.createElement('script');e.textContent=s.textContent+';window.THREE=THREE;';document.head.appendChild(e);e.remove();return !!window.THREE}
const tw3Ok=()=>{if(tw3Ok.v===undefined){tw3Ok.v=false;try{const c=document.createElement('canvas');tw3Ok.v=!!(c.getContext('webgl2'))&&threeLoad()}catch(e){}}return tw3Ok.v};
function tw3Stop(){const T=TW3;if(!T)return;TW3=null;cancelAnimationFrame(T.raf);T.off.forEach(f=>f());
 T.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{['map','bumpMap','alphaMap'].forEach(k=>m[k]&&m[k].dispose());m.dispose()})});T.r.dispose();T.r.forceContextLoss&&T.r.forceContextLoss()}
function tw3Start(run,from){tw3Stop();const cv=$('#tw3');if(!cv||!window.THREE)return;const X=THREE,H=3.1,f=run.floor;
 const rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(77);
 const r=new X.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});
 const pr=Math.min(MOBIL?1.25:1.5,Math.max(.6,cv.getBoundingClientRect().width/STW*(window.devicePixelRatio||1)));
 r.setPixelRatio(pr);r.setSize(STW,900,false);r.toneMapping=X.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const scene=new X.Scene(),cam=new X.PerspectiveCamera(36,STW/900,.1,120);
 // yükseldikçe gök değişir: şafak → gündüz → yıldızlı gece
 const hi=Math.min(1,f/30),mix=(a,b,t)=>new X.Color(a).lerp(new X.Color(b),t);
 const low=mix('#e8a766','#31406f',hi),top=mix('#28406c','#070a1e',hi);scene.fog=new X.Fog(mix('#b98a68','#1a2447',hi),15,46);
 const sky=new X.Mesh(new X.SphereGeometry(60,24,16),new X.ShaderMaterial({side:X.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:low},b:{value:top}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){float t=smoothstep(-.28,.42,p.y);float g=exp(-14.*(pow(p.x-.42,2.)+pow(p.y-.02,2.)))*step(p.z,0.);gl_FragColor=vec4(mix(a,b,t)+vec3(.95,.6,.28)*g*.6,1.);}'}));scene.add(sky);
 const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new X.CanvasTexture(c)})();
 const pts=(n,fn,col,size,op)=>{const a=[];for(let i=0;i<n;i++)a.push(...fn());const g=new X.BufferGeometry();g.setAttribute('position',new X.Float32BufferAttribute(a,3));return new X.Points(g,new X.PointsMaterial({color:col,size,map:dot,transparent:true,opacity:op,depthWrite:false,blending:X.AdditiveBlending,fog:false}))};
 const stars=pts(420,()=>{const a=rnd()*6.28,y=rnd()*.9+.05,q=Math.sqrt(1-y*y);return[Math.cos(a)*q*52,y*52,Math.sin(a)*q*52]},'#dfe8ff',.5,.15+.85*hi);scene.add(stars);
 scene.add(new X.HemisphereLight('#cfe0ff','#5a3a22',1.15));const sun=new X.DirectionalLight('#ffd9a0',2.7);sun.position.set(6,7,7);scene.add(sun);
 const rim=new X.DirectionalLight('#6fa8ff',1.9);rim.position.set(-7,3,-6);scene.add(rim);
 // kayın kabuğu
 const bark=(()=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.fillStyle='#e9e3d6';g.fillRect(0,0,512,1024);
  for(let i=0;i<260;i++){g.fillStyle=`rgba(${rnd()<.5?'255,252,244':'176,160,138'},${.05+rnd()*.12})`;g.fillRect(rnd()*512,rnd()*1024,60+rnd()*240,3+rnd()*22)}
  for(let i=0;i<300;i++){const x=rnd()*512,y=rnd()*1024,w=10+rnd()*70,h=1.5+rnd()*4;g.fillStyle=`rgba(42,32,26,${.35+rnd()*.5})`;for(const o of [0,-512]){g.beginPath();g.ellipse(x+o,y,w/2,h/2,0,0,7);g.fill()}}
  for(let i=0;i<13;i++){const x=40+rnd()*430,y=rnd()*1024,s=12+rnd()*22;g.fillStyle='rgba(28,20,16,.88)';g.beginPath();g.moveTo(x-s*1.7,y+s*.5);g.quadraticCurveTo(x,y-s*1.5,x+s*1.7,y+s*.5);g.quadraticCurveTo(x,y-s*.1,x-s*1.7,y+s*.5);g.fill()}
  for(let i=0;i<24;i++){g.fillStyle='rgba(196,140,92,.35)';g.fillRect(rnd()*512,rnd()*1024,24+rnd()*70,2+rnd()*5)}
  const t=new X.CanvasTexture(c);t.colorSpace=X.SRGBColorSpace;t.wrapS=t.wrapT=X.RepeatWrapping;t.anisotropy=4;return t})();
 const b2=bark.clone();b2.repeat.set(2,1);
 const barkM=new X.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:1.6,roughness:.82});
 // gövde: hafif kıvrımlı, yukarı doğru incelen silindir
 const cx=y=>Math.sin(y*.21)*.42+Math.sin(y*.083+1)*.5-Math.sin(1)*.5,cz=y=>Math.cos(y*.17)*.28-.28,rad=y=>.52+.62*Math.exp(-Math.max(0,y+1)*.75)+.02*Math.sin(y*3);
 const i0=Math.max(1,Math.min(f,from)-3),i1=Math.max(f,from)+7,y0=i0===1?-1.2:(i0-1)*H-3,y1=i1*H+3;
 {const R=26,N=Math.round((y1-y0)*7),pos=[],uv=[],ix=[];for(let j=0;j<=N;j++){const y=y0+(y1-y0)*j/N;for(let i=0;i<=R;i++){const a=i/R*Math.PI*2,flare=y<1?Math.max(0,1-(y+1.2)/2.2)*.42*Math.pow(Math.abs(Math.sin(a*2.5)),2):0,q=rad(y)*(1+.045*Math.sin(a*3+y*.8))+flare;pos.push(cx(y)+Math.cos(a)*q,y,cz(y)+Math.sin(a)*q);uv.push(i/R,y/5.2)}}
  for(let j=0;j<N;j++)for(let i=0;i<R;i++){const p=j*(R+1)+i;ix.push(p,p+R+1,p+1,p+1,p+R+1,p+R+2)}const g=new X.BufferGeometry();g.setAttribute('position',new X.Float32BufferAttribute(pos,3));g.setAttribute('uv',new X.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();scene.add(new X.Mesh(g,barkM))}
 // incelen dal borusu
 const limb=(P,r0,r1,seg,rs=8)=>{const c=new X.CatmullRomCurve3(P),g=new X.TubeGeometry(c,seg,1,rs,false),p=g.attributes.position,v=new X.Vector3(),o=new X.Vector3();for(let j=0;j<=seg;j++){c.getPointAt(j/seg,o);const q=r0+(r1-r0)*Math.pow(j/seg,.8);for(let i=0;i<=rs;i++){const k=j*(rs+1)+i;v.fromBufferAttribute(p,k).sub(o).multiplyScalar(q).add(o);p.setXYZ(k,v.x,v.y,v.z)}}g.computeVertexNormals();return{c,m:new X.Mesh(g,barkM)}};
 // yaprak: kayın yaprağı biçimi, ortadan kıvrık
 const leafG=(()=>{const g=new X.BufferGeometry(),q=[[0,0,0],[.36,.42,.1],[.27,.72,.07],[0,1.15,-.06],[-.27,.72,.07],[-.36,.42,.1]];const p=[],T=[[0,1,2],[0,2,3],[0,3,4],[0,4,5]];T.forEach(t=>t.forEach(i=>p.push(...q[i])));g.setAttribute('position',new X.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})();
 const spot=[],leaves=[],nodes={};
 const plate=(i,st)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),boss=i%10===0,G=g.createRadialGradient(110,90,10,128,128,126);
  (boss?['#8a2a6a','#3a0c2e']:st==='done'?['#d9a94e','#7a4c14']:st==='next'?['#fff0b8','#d08a20']:['#8a6540','#3e2712']).forEach((k,j)=>G.addColorStop(j,k));g.fillStyle=G;g.beginPath();g.arc(128,128,122,0,7);g.fill();
  g.lineWidth=9;g.strokeStyle=boss?'#ff9ae0':st==='fut'?'#c9a068':'#ffe9a8';g.beginPath();g.arc(128,128,113,0,7);g.stroke();g.lineWidth=2.5;g.beginPath();g.arc(128,128,99,0,7);g.stroke();
  g.fillStyle=boss?'#ffe0f6':st==='fut'?'#f3deb8':'#2c1806';g.textAlign='center';g.textBaseline='middle';g.font=`bold ${i>99?92:118}px "Palatino Linotype",Georgia,serif`;g.fillText(i,128,boss?116:134);if(boss){g.font='bold 27px Georgia,serif';g.fillText('EFENDİ',128,190)}
  const t=new X.CanvasTexture(c);t.colorSpace=X.SRGBColorSpace;t.anisotropy=4;return t};
 for(let i=i0;i<=i1;i++){const boss=i%10===0,s=i%2?1:-1,st=i<=f?'done':i===f+1?'next':'fut',y=i*H-1.2,a=(s>0?0:Math.PI)+(s>0?-1:1)*(.34+.2*Math.sin(i*2.3)),L=(boss?4.5:3.7)+.35*Math.sin(i*1.7),dx=Math.cos(a),dz=-Math.sin(a);
  const at=(t,up)=>new X.Vector3(cx(y)+dx*L*t,y+up,cz(y)+Math.abs(dz)*L*t*.85);
  const B=limb([at(.02,-.12),at(.22,.16),at(.5,.3),at(.76,.62),at(1,1.18)],boss?.34:.26,.05,26,9);scene.add(B.m);
  const cols=boss?['#c23a92','#8a2a86','#ff8ad0','#6a2470']:st==='done'?['#ffcf4a','#f0a824','#ffe58a','#d9861c']:st==='next'?['#b6e24a','#7fc436','#e6f58a','#ffd95a']:['#4f8f3a','#2f6b34','#78ae48','#3d7d3a'];
  for(let k=0;k<(boss?11:9);k++){const t=.4+.6*(k/(boss?10:8)),b=B.c.getPointAt(Math.min(1,t)),l=.55+rnd()*.75,an=rnd()*6.28,e=new X.Vector3(b.x+Math.cos(an)*l*.75+dx*l*.35,b.y+(k%3?.32:-.1)+rnd()*.55*l,b.z+Math.sin(an)*l*.7),mid=b.clone().lerp(e,.5);mid.y+=.1;
   scene.add(limb([b,mid,e],.05,.012,7,5).m);const n=MOBIL?30:46;for(let q=0;q<n;q++){const u=rnd(),p=b.clone().lerp(e,.25+.85*u);const w=.42*(1-.35*u);leaves.push([p.x+(rnd()-.5)*w*2,p.y+(rnd()-.42)*w*1.5,p.z+(rnd()-.5)*w*2,cols[rnd()*4|0],.2+rnd()*.17])}}
  // asılı ahşap madalyon
  const mp=B.c.getPointAt(.46),yb=mp.y-1.0,G=new X.Group();G.position.set(mp.x,mp.y-.18,mp.z+.2);
  const rope=new X.MeshStandardMaterial({color:'#b98a4a',roughness:1});[-1,1].forEach(q=>{const c=new X.Mesh(new X.CylinderGeometry(.018,.018,.55,5),rope);c.position.set(q*.14,-.2,0);c.rotation.z=q*-.18;G.add(c)});
  const D=new X.Mesh(new X.CylinderGeometry(.5,.5,.1,36),[new X.MeshStandardMaterial({color:'#5a3a18',roughness:.8}),new X.MeshStandardMaterial({map:plate(i,st),roughness:.55,metalness:st==='fut'?.05:.3,emissive:st==='next'?'#7a4a08':'#000000'}),new X.MeshStandardMaterial({color:'#4a2f14'})]);
  D.rotation.set(Math.PI/2,Math.PI/2,0);D.position.y=-.9;G.add(D);scene.add(G);G.userData={ph:i*1.3};spot.push(G);
  if(st==='next'){const halo=new X.Sprite(new X.SpriteMaterial({map:dot,color:'#ffc94a',transparent:true,opacity:.75,blending:X.AdditiveBlending,depthWrite:false}));halo.scale.set(3,3,1);halo.position.set(0,-.9,-.12);G.add(halo);nodes.halo=halo;const pl=new X.PointLight('#ffcf6a',9,7);pl.position.set(mp.x,yb+.4,mp.z+1.1);scene.add(pl)}
  // Umay Ana'nın bezleri
  ['#c8362c','#2f7fd0','#f4ead0'].forEach((c,k)=>{if((i+k)%2)return;const b=B.c.getPointAt(.62+.12*k),g=new X.PlaneGeometry(.13,.95,1,8);g.translate(0,-.47,0);const m=new X.Mesh(g,new X.MeshStandardMaterial({color:c,side:X.DoubleSide,roughness:.9}));m.position.copy(b);m.position.z+=.07;m.userData={w:1,ph:i+k*2};scene.add(m);spot.push(m)});
  const sp=B.c.getPointAt(.7);nodes[i]=new X.Vector3(sp.x,sp.y+.62,sp.z+.35)}
 nodes[0]=new X.Vector3(1.9,-.45,2.0);
 {const I=new X.InstancedMesh(leafG,new X.MeshStandardMaterial({side:X.DoubleSide,roughness:.6}),leaves.length),o=new X.Object3D(),c=new X.Color();leaves.forEach((l,i)=>{o.position.set(l[0],l[1],l[2]);o.rotation.set(rnd()*6.28,rnd()*6.28,rnd()*6.28);o.scale.setScalar(l[4]);o.updateMatrix();I.setMatrixAt(i,o.matrix);I.setColorAt(i,c.set(l[3]))});I.frustumCulled=false;scene.add(I);nodes.leafMat=I.material}
 if(i0===1){ // kök ve çimen
  const gr=new X.Mesh(new X.SphereGeometry(15,48,20,0,6.29,0,.75),new X.MeshStandardMaterial({color:'#4c6b32',roughness:1}));gr.scale.y=.32;gr.position.y=-5.75;scene.add(gr);
  for(let k=0;k<8;k++){const a=k/8*6.28+.3,l=2+rnd()*1.3;scene.add(limb([new X.Vector3(Math.cos(a)*.5,-.35,Math.sin(a)*.5),new X.Vector3(Math.cos(a)*1.1,-.82,Math.sin(a)*1.1),new X.Vector3(Math.cos(a+.2)*l,-1.12,Math.sin(a+.2)*l)],.27,.04,10,7).m)}
  const bl=new X.InstancedMesh(leafG,new X.MeshStandardMaterial({color:'#7ea548',side:X.DoubleSide}),900),o=new X.Object3D();for(let i=0;i<900;i++){const a=rnd()*6.28,q=.9+rnd()*7;const yy=-5.75+.32*Math.sqrt(225-q*q);o.position.set(Math.cos(a)*q,yy-.03,Math.sin(a)*q);o.rotation.set((rnd()-.5)*.6,rnd()*6.28,(rnd()-.5)*.6);o.scale.set(.16,.26+rnd()*.32,.16);o.updateMatrix();bl.setMatrixAt(i,o.matrix)}bl.frustumCulled=false;scene.add(bl)}
 // düşen yapraklar ve ışık tozları
 const FN=34,fall=new X.InstancedMesh(leafG,new X.MeshStandardMaterial({color:'#ffc94a',side:X.DoubleSide}),FN),fd=Array.from({length:FN},()=>({x:(rnd()-.5)*13,y:rnd()*12,z:rnd()*5-1,s:.35+rnd()*.5,p:rnd()*6}));fall.frustumCulled=false;scene.add(fall);
 const motes=pts(70,()=>[(rnd()-.5)*14,(rnd()-.5)*11,rnd()*6-1],'#ffe2a0',.13,.8);scene.add(motes);
 const T=TW3={r,scene,raf:0,off:[],y:from,to:from,t0:performance.now(),mv:0,rot:0,drag:null};
 const dn=e=>{T.drag=[e.clientX,T.rot]},mv=e=>{if(T.drag)T.rot=Math.max(-.7,Math.min(.7,T.drag[1]-(e.clientX-T.drag[0])*.003))},up=()=>{T.drag=null};
 cv.addEventListener('pointerdown',dn);window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);T.off.push(()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up)});
 const o3=new X.Object3D(),v=new X.Vector3(),tk=$('#twtok'),ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;let last=0;
 const frame=now=>{if(TW3!==T)return;if(!cv.isConnected){tw3Stop();return}T.raf=requestAnimationFrame(frame);if(now-last<(MOBIL?30:15))return;last=now;const t=(now-T.t0)/1000;
  let k=0;if(T.mv){k=Math.min(1,(now-T.mv)/1900);if(k>=1){T.y=T.to;T.mv=0;k=0}}const e=ez(k),A=nodes[T.y]||nodes[0],B=nodes[T.to]||A,F=T.y+(T.to-T.y)*e;
  const cy=Math.max(1.15,(F+.42)*H-.95),ang=T.rot+Math.sin(t*.22)*.09;cam.position.set(Math.sin(ang)*13.2+cx(cy)*.6,cy+1.0,Math.cos(ang)*13.2);cam.lookAt(cx(cy)*.6,cy,0);sky.position.copy(cam.position);stars.position.copy(cam.position);
  if(!T.drag)T.rot*=.985;motes.position.set(0,cy+Math.sin(t*.3)*.5,0);motes.rotation.y=t*.02;
  fd.forEach((d,i)=>{const yy=((d.y-t*d.s)%12+12)%12-6;o3.position.set(d.x+Math.sin(t*.9+d.p)*.6,cy+yy,d.z);o3.rotation.set(t*d.s*2+d.p,t+d.p,d.p);o3.scale.setScalar(.2);o3.updateMatrix();fall.setMatrixAt(i,o3.matrix)});fall.instanceMatrix.needsUpdate=true;
  spot.forEach(s=>{s.rotation.z=Math.sin(t*1.3+s.userData.ph)*(s.userData.w?.16:.045);if(s.userData.w)s.rotation.x=Math.sin(t*1.7+s.userData.ph)*.22});if(nodes.halo){const q=2.7+Math.sin(t*2.6)*.35;nodes.halo.scale.set(q,q,1)}
  v.copy(A).lerp(B,e);v.y+=Math.sin(k*Math.PI)*1.1;v.project(cam);if(tk)tk.style.transform=`translate(${((v.x+1)/2*STW).toFixed(1)}px,${((1-v.y)/2*900).toFixed(1)}px) translate(-50%,-50%) scale(${(1+Math.sin(k*Math.PI)*.18).toFixed(3)})`;
  r.render(scene,cam)};
 T.raf=requestAnimationFrame(frame);cv.addEventListener('webglcontextlost',()=>{if(TW3===T){tw3Stop();tw3Ok.v=false;if(CUR_SCR==='tower')showMenu('tower',false)}});
 if(from!==f)setTimeout(()=>{if(TW3===T){T.to=f;T.mv=performance.now();sfx.whet();setTimeout(()=>sfx.chime&&sfx.chime(),1700)}},700)}
function towerView(run){const f=run.floor,anim=MS.twAnim;MS.twAnim=null;const from=anim?anim.from:f;
 if(tw3Ok()){setTimeout(()=>{if(CUR_SCR==='tower')tw3Start(run,from)},30);return `<canvas id="tw3"></canvas><div class="tw3v"></div><div class="twtok t3 ${CHARS[run.hero].side}" id="twtok" style="background-image:url(&quot;${charPic(run.hero)}&quot;)"></div>`}
 const N=Math.max(f,from)+5,H=88;let bl='';
 for(let i=1;i<=N;i++)bl+=`<div class="tf ${i<=f?'done':''} ${i%10===0?'boss':''} ${i===f+1?'next':''}" style="bottom:${(i-1)*H}px"><span>${i}</span>${i%10===0?'<em>EFENDİ</em>':''}</div>`;
 const pos=x=>x*H-H/2+ (x===0?H:0);
 return `<div class="twv"><div class="twcam" id="twcam" style="transform:translateY(${pos(from)-200}px)"><div class="twroot"></div>${bl}<div class="twtok" id="twtok" style="bottom:${Math.max(0,from-1)*H+14}px;background-image:url(&quot;${charPic(run.hero)}&quot;)"></div></div><div class="twfog"></div></div>
`+(anim?(TWA=()=>{const c=$('#twcam'),t=$('#twtok');if(!c||!t)return;c.style.transform=`translateY(${pos(f)-200}px)`;t.style.bottom=`${Math.max(0,f-1)*H+14}px`;t.classList.add('jump');sfx.whet&&sfx.whet();setTimeout(()=>sfx.chime&&sfx.chime(),1300)},''):'')}
let TWA=null;
function towerFight(){const T=towerData(),run=T.run;if(!run)return;const f=run.floor+1,me=CHARS[run.hero].side,opp=me==='red'?'blue':'red';
 let oc,cfg;const diff=towerDiff(f);
 if(f%10===0){oc=opp==='red'?'erlik_m':'ulgen_m'}else{const L=Object.keys(CHARS).filter(id=>CHARS[id].side===opp&&!CHARS[id].master);oc=L[Math.random()*L.length|0]}
 cfg={kind:'1p',xm:'tower',mode:'asym',events:f>=5?EVENTS.map(e=>e.key):false,chars:{[me]:run.hero,[opp]:oc},human:me,abFor:{red:true,blue:true},diff:{[opp]:diff,[me]:'normal'},
  hp:{[me]:run.hp,[opp]:START_HP+(f>8?Math.min(20,(f-8)*2):0)},tower:{floor:f}};
 if(CHARS[oc].master){cfg.decks={[opp]:aiMasterDeck(opp,diff)};cfg.abl={[opp]:aiMasterAb(opp,diff)}}
 startGame(cfg)}
/* --- Boy Savaşı --- */
const CUP_RN=['Çeyrek final','Yarı final','Final'];
function cupRounds(C){const R=[C.slots];for(let r=0;r<3;r++){const prev=R[r],res=C.res[r]||[];R.push(prev.reduce((a,_,i)=>i%2?a:(a.push(res[i/2]||null),a),[]))}return R}
function cupNext(C){const R=cupRounds(C);for(let r=0;r<3;r++){const P=R[r],L=[];for(let i=0;i<P.length;i+=2){if(!(C.res[r]||[])[i/2]&&P[i]&&P[i+1])L.push({r,m:i/2,a:P[i],b:P[i+1]})}
 if(L.length)return L.find(n=>cupHum(C,n.a)>=0||cupHum(C,n.b)>=0)||L[0]}return null}
// yapay zekâ maçlarında kazanan, bir sonraki turda karşısına çıkacağı yiğitle zıt taraftan olacak şekilde belirlenir
function cupAiWin(C,n){if(n.r<2){const sib=(C.res[n.r]||[])[n.m^1];if(sib){const ok=[n.a,n.b].filter(x=>CHARS[x].side!==CHARS[sib].side);if(ok.length===1)return ok[0]}}return Math.random()<.5?n.a:n.b}
const cupHum=(C,id)=>C.humans.indexOf(id);
function cupNextLabel(C){const n=cupNext(C);if(!n)return 'Sonuç';const h=cupHum(C,n.a)>=0||cupHum(C,n.b)>=0;return h?`${CUP_RN[n.r]}: Savaşa gir`:`${CUP_RN[n.r]}: Sonucu gör`}
function cupInfo(C){if(C.done){const w=cupRounds(C)[3][0];return `🏆 Kupa: <b style="color:#ffd56a">${CHARS[w].name}</b>${cupHum(C,w)>=0?` · ${C.humans.length>1?(cupHum(C,w)+1)+'. Oyuncu':'Sen'} kazandın!`:''}`}
 const n=cupNext(C);if(!n)return '';return `Sıradaki: ${CUP_RN[n.r]} · <b>${CHARS[n.a].name}</b> vs <b>${CHARS[n.b].name}</b>${C.humans.length===1&&(cupHum(C,n.a)>=0||cupHum(C,n.b)>=0)?` · <span class="twpot">Ödül: <b>+${CUP_PAY[n.r]}</b> ${coin(22)}</span>`:''}`}
function cupView(C){const R=cupRounds(C),nx=cupNext(C),W=[190,190,190,190],X=[0,250,500,750];
 const card=(id,r,i)=>{if(!id)return `<div class="cpc empty"></div>`;const lost=r<3&&(C.res[r]||[])[i>>1]&&(C.res[r]||[])[i>>1]!==id;const h=cupHum(C,id);const cur=nx&&nx.r===r&&(nx.a===id||nx.b===id);
  return `<div class="cpc ${CHARS[id].side} ${lost?'lost':''} ${cur?'cur':''} ${h>=0?'hum':''}"><i style="background-image:url(&quot;${charPic(id)}&quot;)"></i><b>${CHARS[id].name}</b>${h>=0?`<em>${C.humans.length>1?(h+1)+'.O':'SEN'}</em>`:''}</div>`};
 let H='';for(let r=0;r<4;r++){const P=R[r],gap=[8,8,8,8][r];const n=P.length,step=520/n;
  H+=`<div class="cpcol" style="left:${X[r]}px">${P.map((id,i)=>`<div class="cpslot" style="top:${step*i+step/2-24}px">${card(id,r,i)}</div>`).join('')}</div>`;
  if(r<3)for(let i=0;i<n;i+=2){const y1=step*i+step/2,y2=step*(i+1)+step/2;H+=`<div class="cpln" style="left:${X[r]+190}px;top:${y1}px;height:${y2-y1}px"></div><div class="cpln2" style="left:${X[r]+215}px;top:${(y1+y2)/2}px"></div>`}}
 return `<div class="cupv">${['Çeyrek final','Yarı final','Final','Kupa'].map((t,i)=>`<div class="cph" style="left:${X[i]}px">${t}</div>`).join('')}<div class="cupb">${H}</div></div>`}
// aynı taraftan iki yiğit: biri öbür koltuğa oturur ama kendi tarafının destesi ve görünümüyle dövüşür
function cupSides(a,b){const sa=CHARS[a].side,sb=sa==='red'?'blue':'red';const fac={};if(CHARS[b].side!==sb)fac[sb]=CHARS[b].side;return {chars:{[sa]:a,[sb]:b},fac}}
function cupAnnounce(){const C=lsGet('evu_cup',null);if(!C||C.done||C.humans.length!==1)return;const n=cupNext(C);if(!n||cupHum(C,n.a)<0&&cupHum(C,n.b)<0)return;C.said=C.said||{};if(C.said[n.r])return;C.said[n.r]=1;lsSet('evu_cup',C);korkSay(['korkut_boy_ceyrek','korkut_boy_yari','korkut_boy_final'][n.r],700)}
function cupPlay(){const C=lsGet('evu_cup',null);if(!C||C.done)return;const n=cupNext(C);if(!n){C.done=true;lsSet('evu_cup',C);return showMenu('cup',false)}
 const ha=cupHum(C,n.a)>=0,hb=cupHum(C,n.b)>=0;
 if(!ha&&!hb){(C.res[n.r]=C.res[n.r]||[])[n.m]=Math.random()<.5?n.a:n.b;sfx.slash&&sfx.slash();if(n.r===2)C.done=true;lsSet('evu_cup',C);showMenu('cup',false);
  const nx=!C.done&&cupNext(C);if(nx&&cupHum(C,nx.a)<0&&cupHum(C,nx.b)<0&&nx.r===n.r)setTimeout(()=>{if(CUR_SCR==='cup')cupPlay()},750);return}
 const CS=cupSides(n.a,n.b),ch=CS.chars,sideOf=id=>ch.red===id?'red':'blue';const diff=C.humans.length>1?'hard':['normal','hard','legend'][n.r];
 const cfg={kind:ha&&hb?'2p':'1p',xm:'cup',mode:'asym',events:false,chars:ch,fac:CS.fac,human:ha&&hb?'both':sideOf(ha?n.a:n.b),abFor:{red:true,blue:true},diff:{},cup:{r:n.r,m:n.m}};
 if(!(ha&&hb)){const ai=sideOf(ha?n.b:n.a);cfg.diff[ai]=diff;cfg.diff[ai==='red'?'blue':'red']='normal'}
 if(C.humans.length>1){cfg.nick={};C.humans.forEach((id,k)=>{if(id===n.a||id===n.b)cfg.nick[sideOf(id)]=`${k+1}. Oyuncu`})}
 startGame(cfg)}
function cupAct(a){
 if(a.startsWith('h-')){const id=a.slice(2),two=MS.kind==='2p',pk=MS.cupPick=MS.cupPick||[];const i=pk.indexOf(id);if(i>=0)pk.splice(i,1);else if(pk.length<(two?2:1))pk.push(id);else if(!two)pk[0]=id;voicePlay(id+'_secim',id);return showMenu('cup',false)}
 if(a==='clear'){MS.cupPick=[];return showMenu('cup',false)}
 if(a==='start'){const pk=MS.cupPick||[];const pool=sd=>shuffle(Object.keys(CHARS).filter(id=>!CHARS[id].master&&!pk.includes(id)&&CHARS[id].side===sd));
  const R=pool('red'),B=pool('blue');const pairs=[];
  for(const h of pk){const opp=CHARS[h].side==='red'?B.pop():R.pop();pairs.push([h,opp])}
  while(pairs.length<4)pairs.push([R.pop(),B.pop()]);
  let order;if(pk.length>1){const mid=shuffle(pairs.slice(2));order=[pairs[0],...mid,[pairs[1][1],pairs[1][0]]]}else{order=shuffle(pairs).map(p=>Math.random()<.5?p:[p[1],p[0]])}
  lsSet('evu_cup',{humans:[...pk],slots:order.flat(),res:[],done:false,two:pk.length>1});MS.cupNew=false;sfx.reveal();return showMenu('cup',false)}
 if(a==='next')return cupPlay();
 if(a==='quit'||a==='new'){if(a==='quit'){const C=lsGet('evu_cup',null);if(C){C.done=true;C.quit=true;lsSet('evu_cup',C)}}MS.cupPick=[];MS.cupNew=true;lsSet('evu_cup',null);return showMenu('cup',false)}
}
/* --- Çağlar Seferi --- */
const campData=()=>Object.assign({kara:0,demir:0,ak:0,goc:0},lsGet('evu_camp',{}));
const ageOpen=k=>k==='free'||(campData()[k]||0)>=3||/*UNLOCK*/false;
const agesAvail=()=>AGES.filter(a=>ageOpen(a.key));
/* --- mod sonuçları --- */
function xmCfg(cfg){const k=MS.xm;cfg.xm=k;cfg.mode='asym';cfg.abFor={red:!!MS.abil,blue:!!MS.abil};
 if(k==='duel'){cfg.events=false;cfg.age=null;cfg.hp={red:20,blue:20};cfg.clock=300;cfg.clockInc=5;cfg.think=[15000,25000]}
 if(k==='camp'){const A=ageOf(MS.campAge);cfg.events=[...A.ev];cfg.age=A.key;const me=cfg.human,opp=me==='red'?'blue':'red';cfg.diff={[opp]:MS.diff,[me]:'normal'};cfg.camp=A.key}}
function xmResult(won,draw,winner){const cfg=G.cfg,k=cfg.xm,out={msg:'',btns:null};const back=(t)=>`<button class="btn red" data-act="e-xm">${t}</button><button class="btn ghost" data-act="e-menu">Ana menü</button>`;
 if(k==='daily'){const all=lsGet('evu_daily',{});all[cfg.daily]={won,turns:G.turn,fin:true};lsSet('evu_daily',all);if(won){STATS.dailyWins=(STATS.dailyWins||0)+1}
  if(won){const sr=dailyStreak();if(sr===3||sr===7){DST_QUIET=true;korkSay('korkut_seri_'+sr,4500)}}
  if(won){const me=G.players[G.me];destanAdd(`Tengri'nin sınavına ${ekIle(CHARS[me.charId].name)} çıktı; ${ek(CHARS[other(me).charId].name,'i')} ${sayi(G.turn)} günde yere serdi.`)}
  DST_QUIET=false;
  out.msg=won?`Tengri'nin Günü sınavını ${G.turn} günde geçtin!`:'Tengri\'nin sınavı bu sefer olmadı. Yarın Tengri yeni bir sınav kuracak.';out.btns=back('Tengri\'nin Günü')}
 if(k==='duel'){if(won&&G.mode!=='hot'){const me=G.players[G.me];destanAdd(`Yalın Kılıç meydanında ${ekIle(CHARS[me.charId].name)} ${ek(CHARS[other(me).charId].name,'i')} yendi; kum saatinde ${sureYazi(G.clk?G.clk.t[me.idx]:0)} kalmıştı.`)}
  if(won){grant('duel_win');const me=G.players[G.me];if(G.clk&&G.clk.t[me.idx]<10000)grant('duel_clutch');if(G.flag&&G.flag!==me&&G.mode!=='hot')grant('duel_flag')}
  if(G.mode==='hot'&&winner){grant('duel_win');if(G.flag)grant('duel_flag')}
  if(G.flag)out.msg=`${G.flag.name} için süre doldu.`}
 if(k==='kurultay'&&(won||G.mode==='hot'&&winner)){STATS.kurWins=(STATS.kurWins||0)+1}
 if(k==='kurultay'&&won&&G.mode!=='hot'){const me=G.players[G.me];destanAdd(`kurultayda kader zarını ${ekIle(CHARS[me.charId].name)} attı; ${ek(CHARS[other(me).charId].name,'i')} ${sayi(G.turn)} günde alt etti.`)}
 if(k==='tower'){const T=towerData(),run=T.run,f=cfg.tower.floor;if(run){
   if(won){if(f>T.best&&!run.rec&&run.b0>0){run.rec=1;korkSay('korkut_kule_rekor',4500)}else if(f%5===0)korkSay(korkPick('korkut_kule_bes',2),4500)}
   if(!won)towerDestan(run);
   if(won){const me=G.players[G.me];run.floor=f;run.hp=Math.min(39,Math.max(1,me.hp)+5);T.best=Math.max(T.best,f);MS.twAnim={from:f-1};if(f%10===0)grant('tow_boss');out.msg=`${f}. dal geçildi! Sağlığın ${run.hp} (+5) ile sıradaki dala çıkıyorsun. Biriken ödül: ${twPot(f)} ${CUR}. Almak için Tırmanışı bırak; kaybedersen yanar.`;out.gain=twPay(f)}
   else{T.best=Math.max(T.best,run.floor);T.runs++;out.msg=`Tırmanış ${f}. dalda bitti. Bu tırmanışta ${run.floor} dal çıktın · En yüksek: ${T.best}. dal.${run.floor?` Biriken ${twPot(run.floor)} ${CUR} yandı.`:''}`;T.run=null}
   lsSet('evu_tower',T);STATS.towerBest=T.best}out.btns=back(won?'Ak Kayın\'a dön':'Ak Kayın')}
 if(k==='cup'){const C=lsGet('evu_cup',null);if(C&&!C.done){const n=cfg.cup,ch=cfg.chars;if(won&&!draw&&cfg.human!=='both'){const y=CUP_PAY[n.r],h=winner.charId;runOf(h).pts+=y;out.gain=y;out.gm=` +${y} ${CUR}, ${ek(CHARS[h].name,'in')} senaryo kesesinde (toplam ${runOf(h).pts}).`}const wid=draw?(Math.random()<.5?ch.red:ch.blue):winner.charId;(C.res[n.r]=C.res[n.r]||[])[n.m]=wid;
   if(n.r===2){C.done=true;if(cupHum(C,wid)>=0&&C.humans.length===1){POST_VID={v:'kupa',t:'Batur '+profName()+' boy beyi oldu'}}if(cupHum(C,wid)>=0&&C.humans.length===1)destanAdd(`sekiz boyun yiğidi arasından ${ekIle(CHARS[wid].name)} kupayı kaldırdı ve boy beyi oldu.`);if(cupHum(C,wid)>=0)grant('cup_win');if(C.humans.length>1&&cupHum(C,ch.red)>=0&&cupHum(C,ch.blue)>=0)grant('cup_friends')}
   const alive=C.humans.filter(id=>!C.res.some((rr,r)=>rr&&cupRounds(C)[r].some((x,i)=>x===id&&rr[i>>1]&&rr[i>>1]!==id)));
   lsSet('evu_cup',C);out.msg=n.r===2?(cupHum(C,wid)>=0?`${CHARS[wid].name} Boy Savaşı'nın kupasını kaldırdı!`:`Kupa ${CHARS[wid].name}'e gitti.`):`${CUP_RN[n.r]} tamamlandı.${alive.length?'':' Turnuvada yiğidin kalmadı.'}`}
  if(out.gm)out.msg+=out.gm;out.btns=back('Turnuvaya dön')}
 if(k==='camp'){const P=campData(),a=cfg.camp,ix=['normal','hard','legend'].indexOf(diffKey(other(G.players[G.me])));
  if(won&&ix===(P[a]||0)){P[a]=(P[a]||0)+1;lsSet('evu_camp',P);if(P[a]>=3){POST_VID={v:'cag_'+a,t:ageOf(a).name+' açıldı'};destanAdd(`${ek(ageOf(a).name,'in')} üç sınavını geçti; o günden sonra ${ageOf(a).name} ona açıldı.`);grant('camp_'+a);out.msg=`${ageOf(a).name} aşıldı! Artık Gün Olayları'nda bu çağı seçebilirsin.`;setTimeout(()=>voicePlay('korkut_cag_'+a,'korkut'),2600);if(['kara','demir','ak','goc'].every(x=>(P[x]||0)>=3))grant('camp_all')}
   else out.msg=`${ageOf(a).name}: ${DIFFNAME[['normal','hard','legend'][P[a]-1]]} rakip yenildi. Sıradaki: ${DIFFNAME[['normal','hard','legend'][P[a]]]}.`}
  out.btns=back('Çağlar Seferi')}
 return out}
function dailyCal(){const all=lsGet('evu_daily',{}),n=new Date(),y=n.getFullYear(),m=n.getMonth(),days=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;
 let h=['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(d=>`<i>${d}</i>`).join('')+'<u></u>'.repeat(off);
 for(let d=1;d<=days;d++){const k=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,st=all[k];
  h+=`<div class="cd ${st?'done':''} ${st&&!st.won?'lost':''} ${d===n.getDate()?'today':''}"><em>${d}</em>${st&&st.won?`<s style="--r:${(d*37%30)-15}deg"><b>${st.turns}</b>GÜN</s>`:st?'<s class="x">✕</s>':''}</div>`}
 return `<div class="dcwrap"><button class="dcbtn" onclick="this.parentNode.classList.toggle('open');if(window.sfx&&sfx.flip)sfx.flip()"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span>Takvim</span></button><div class="dcal"><div class="dch runik">${AY_ADLARI[m]}</div><div class="dcg">${h}</div></div></div>`}
/* ================= Dede Korkut'un kısa sözleri (köşe balonu) ================= */
const KSAY={
 korkut_destan_1:"Bir yiğitlik daha bitige yazıldı, oğul. Ozanlar bunu da söyleyecek.",
 korkut_destan_2:"Kalemim yine kımıldadı. Adın destanına bir satır daha düştü.",
 korkut_destan_3:"Bu da yazılsın, bu da bilinsin. Destanın uzuyor, yiğidim.",
 korkut_rutbe_yuksel_1:"Ünün bir basamak yükseldi, oğul. Artık seni daha çetin yiğitler bekler.",
 korkut_rutbe_yuksel_2:"Boylar adını anmaya başladı. Yeni derecen kutlu olsun.",
 korkut_rutbe_dus_1:"Derecen bir basamak indi, oğul. At da sürçer, yiğit de düşer; kalkan yiğittir.",
 korkut_rutbe_dus_2:"Bugün yenildin, yarın yenersin. Kılıcını bile, yeniden meydana çık.",
 korkut_sampiyon:"Duyun, boylar, duyun! Bu yiğit efsanevi baturlar arasına girdi. Adı artık bütün bozkırda anılacak.",
 korkut_boy_ceyrek:"Sekiz boyun yiğidi meydanda, oğul. Çeyrek final başlıyor; burada yenilen atına binip yurduna döner.",
 korkut_boy_yari:"Dört yiğit kaldı. Yarı final başlıyor; kupaya iki adım var.",
 korkut_boy_final:"İşte final, oğul! Kupayı kaldıran boy beyi olur. Bütün boylar seni izliyor.",
 korkut_kule_bes_1:"Beş dal daha geride kaldı. Ak Kayın'ın ucu görünmez, sen yine de tırman.",
 korkut_kule_bes_2:"Rüzgâr serttir bu yükseklikte, oğul. Tutun, düşme.",
 korkut_kule_rekor:"Daha önce hiç bu kadar yükseğe çıkmamıştın! Ak Kayın'ın dalları seni tanımaya başladı.",
 korkut_seri_3:"Üç gün üst üste Tengri'nin sınavını geçtin, oğul. Bu bir rastlantı değil, bu bir yiğitliktir.",
 korkut_seri_7:"Yedi gün, yedi zafer! Bir hafta boyu Tengri'nin sınavından alnının akıyla çıktın. Adın ozanların dilinde.",
 korkut_profil:"Hoş geldin, yiğit. Ben Dede Korkut'um, destanları ben yazarım. Söyle bakalım, adın ne?"};
const KSAY_LAST={};let KTST=null;
function korkSay(k,delay=0){if(FAST||!KSAY[k])return;setTimeout(()=>{const o=document.querySelector('.ktoast');if(o)o.remove();
 const d=document.createElement('div');d.className='ktoast';d.innerHTML=`<div class="kpic" style="background-image:url(&quot;${ART.korkut}&quot;)"></div><div><b>Dede Korkut</b><p>${KSAY[k]}</p></div>`;
 d.onclick=()=>{voiceStop();d.classList.add('out');setTimeout(()=>d.remove(),300)};document.body.appendChild(d);
 Promise.resolve(voicePlay(k,'korkut')).then(du=>{clearTimeout(KTST);KTST=setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),300)},Math.max(5500,(du||0)*1000+1200))})},delay)}
const korkPick=(base,n)=>base+'_'+(1+(Math.random()*n|0));
function towerDestan(run){if(run.b0!=null&&run.floor>run.b0)destanAdd(`${ekIle(CHARS[run.hero].name)} Ak Kayın'ın ${sira(run.floor)} dalına kadar tırmandı; daha önce hiç bu kadar yükseğe çıkmamıştı.`)}
function dailyStreak(){const all=lsGet('evu_daily',{});let n=0;const d=new Date();for(;;){const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(all[k]&&all[k].won){n++;d.setDate(d.getDate()-1)}else break}return n}
/* ================= DESTAN: profilin bitigi ================= */
const AY_ADLARI=['Aram ay','İkinci ay','Üçüncü ay','Törtünç ay','Beşinç ay','Altınç ay','Yitinç ay','Sekizinç ay','Dokuzunç ay','Onunç ay','Bir yirminç ay','Çakşaput ay'];
const S_BIR=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],S_ON=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
function sayi(n){n=Math.floor(n);if(n===0)return 'sıfır';const o=[];if(n>=1000){const k=Math.floor(n/1000);o.push(k===1?'bin':sayi(k)+' bin');n%=1000}
 if(n>=100){const h=Math.floor(n/100);o.push(h===1?'yüz':S_BIR[h]+' yüz');n%=100}if(n>=10){o.push(S_ON[Math.floor(n/10)]);n%=10}if(n)o.push(S_BIR[n]);return o.join(' ')}
function sira(n){const w=sayi(n);if(/dört$/.test(w))return w.replace(/dört$/,'dördüncü');const low=w.toLocaleLowerCase('tr'),v=(low.match(/[aeıioöuü]/g)||['e']).pop(),endV=/[aeıioöuü]$/.test(low);
 const suf={a:'ıncı',ı:'ıncı',e:'inci',i:'inci',o:'uncu',u:'uncu',ö:'üncü',ü:'üncü'}[v];return w+(endV?suf.slice(1):suf)}
function sureYazi(ms){const t=Math.max(0,Math.round(ms/1000)),m=Math.floor(t/60),sn=t%60;return [m?sayi(m)+' dakika':'',sn?sayi(sn)+' saniye':''].filter(Boolean).join(' ')||'hiç süre'}
function ekIle(n){const low=String(n).toLocaleLowerCase('tr'),v=(low.match(/[aeıioöuü]/g)||['e']).pop(),endV=/[aeıioöuü]$/.test(low);return n+"'"+(endV?'y':'')+('aıou'.includes(v)?'la':'le')}
function destanTarih(d){const D=new Date(d);return `${AY_ADLARI[D.getMonth()]}ının ${sira(D.getDate())} gününde`}
function destanAdd(t,sub){if(FAST||!PROFS)return;const L=lsGet('evu_destan',[]);L.push({d:Date.now(),t,s:sub||''});lsSet('evu_destan',L);if(!sub&&!DST_QUIET)korkSay(korkPick('korkut_destan',3),4500)}
let DST_QUIET=false;
const dtabsHTML=()=>`<div class="dtabs"><button class="dtab ${MS.dtab!=='prof'?'on':''}" data-act="m-dtab-kut">Kut Bitig</button><button class="dtab ${MS.dtab==='prof'?'on':''}" data-act="m-dtab-prof">Batur ${esc(profName())} Bitigi</button></div>`;
// açılıştaki rün çemberinin karakalem hâli (Destan defterinin ilk sayfası)
let DRING=null;
function dRing(){if(DRING)return DRING;const N=29,C=380;let t='',d='';
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2,x=C+Math.cos(a)*330,y=C+Math.sin(a)*330;t+=`<image href="${ART['rn'+String(i).padStart(2,'0')]}" x="${x-27}" y="${y-27}" width="54" height="54" transform="rotate(${a*180/Math.PI+90} ${x} ${y})"/>`}
 for(let i=0;i<72;i++){const a=i/72*Math.PI*2;d+=`M${(C+Math.cos(a)*352).toFixed(1)} ${(C+Math.sin(a)*352).toFixed(1)}L${(C+Math.cos(a)*(i%6?364:376)).toFixed(1)} ${(C+Math.sin(a)*(i%6?364:376)).toFixed(1)}`}
 return DRING=`<svg class="dring" viewBox="0 0 760 760"><defs>
 <filter id="pcl" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="pcg"><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .16 0 0 0 0 .13 0 0 0 1 0"/></filter></defs>
 <g filter="url(#pcl)" fill="none" stroke="#3b3028" stroke-linecap="round">
  <circle cx="${C}" cy="${C}" r="370" stroke-width="9" opacity=".8"/><circle cx="${C+2}" cy="${C-1}" r="366" stroke-width="4" opacity=".45"/>
  <circle cx="${C}" cy="${C}" r="296" stroke-width="7" opacity=".7"/><circle cx="${C-1.5}" cy="${C+1}" r="301" stroke-width="3" opacity=".4"/>
  <path d="${d}" stroke-width="6" opacity=".75"/>
  <g filter="url(#pcg)" opacity=".9">${t}</g>
  <g class="hayat" stroke-linejoin="round" opacity=".85"><path d="M364 505L370.1 486.2L382.3 467.5L391.7 448.8L392.4 430.0L384.7 411.2L374.8 392.5L369.5 373.8L371.9 355.0M396 505L389.9 486.2L377.7 467.5L368.3 448.8L367.6 430.0L375.3 411.2L385.2 392.5L390.5 373.8L388.1 355.0" stroke-width="11.0"/><path d="M380.0 355.0Q350.4 345.7 322.2 332.5M380.0 355.0Q361.7 330.0 345.0 303.8M380.0 355.0Q362.1 324.0 380.0 293.0M380.0 355.0Q389.1 323.6 415.0 303.8M380.0 355.0Q415.8 361.4 437.8 332.5" stroke-width="8.5"/><path d="M387.9 505.0Q408.3 511.6 429.6 510.1M386.5 505.0Q406.3 513.4 420.7 529.4M382.7 505.0Q397.8 521.9 397.1 544.5M377.3 505.0Q368.9 524.3 362.9 544.5M373.5 505.0Q348.5 506.2 339.3 529.4M372.1 505.0Q352.7 520.0 330.4 510.1" stroke-width="7.0"/><path d="M322.2 332.5Q299.2 334.8 277.4 342.6M322.2 332.5Q315.3 309.6 293.5 299.7M345.0 303.8Q327.9 284.6 302.9 278.5M345.0 303.8Q335.4 280.7 336.8 255.6M380.0 293.0Q362.3 277.8 356.5 255.2M380.0 293.0Q375.4 271.0 377.2 248.6M380.0 293.0Q383.1 270.9 398.2 254.6M415.0 303.8Q418.2 282.0 427.5 261.9M415.0 303.8Q440.0 292.8 440.2 265.6M415.0 303.8Q438.9 298.8 451.0 277.7M437.8 332.5Q446.9 311.3 462.8 294.5M437.8 332.5Q461.4 327.2 479.9 342.9" stroke-width="5.5"/><path d="M360 505Q372 430 368 355M400 505Q388 430 392 355" stroke-width="5.0"/><path d="M429.6 510.1Q447.8 513.0 458.0 497.7M429.6 510.1Q443.4 516.6 456.6 524.4M420.7 529.4Q437.7 527.6 452.3 536.4M420.7 529.4Q431.2 542.3 437.0 557.8M397.1 544.5Q413.0 548.0 422.5 561.2M397.1 544.5Q387.5 558.2 390.1 574.9M362.9 544.5Q370.2 558.0 366.4 572.9M362.9 544.5Q359.2 560.1 350.8 573.8M362.9 544.5Q350.5 553.1 342.4 565.8M339.3 529.4Q327.3 539.5 325.4 555.1M339.3 529.4Q331.0 547.2 311.3 547.7M339.3 529.4Q323.1 532.7 306.6 535.3M330.4 510.1Q315.7 515.9 306.9 529.1M330.4 510.1Q319.0 499.5 304.4 494.1" stroke-width="4.5"/><path d="M277.4 342.6Q269.9 361.7 249.8 365.0M277.4 342.6Q259.7 341.4 243.7 349.1M277.4 342.6Q260.8 336.4 243.2 334.0M293.5 299.7Q274.5 303.5 263.3 287.7M293.5 299.7Q284.6 286.4 271.8 276.8M293.5 299.7Q288.3 285.2 289.7 269.9M302.9 278.5Q284.2 288.0 266.0 277.6M302.9 278.5Q291.6 263.7 288.4 245.4M336.8 255.6Q319.9 245.3 318.3 225.6M336.8 255.6Q353.4 241.6 351.4 220.0M356.5 255.2Q338.0 255.8 327.9 240.3M356.5 255.2Q349.5 238.8 358.4 223.3M377.2 248.6Q374.8 230.6 364.8 215.5M377.2 248.6Q378.8 232.8 373.3 218.0M377.2 248.6Q383.4 233.7 384.3 217.5M398.2 254.6Q397.4 238.3 396.0 222.0M398.2 254.6Q414.1 252.2 424.4 240.0M427.5 261.9Q428.2 245.7 420.8 231.2M427.5 261.9Q439.4 247.4 435.6 229.0M427.5 261.9Q437.9 250.9 445.3 237.7M440.2 265.6Q452.3 249.7 446.0 230.8M440.2 265.6Q441.4 248.3 455.3 237.9M440.2 265.6Q456.6 262.4 467.9 250.0M451.0 277.7Q446.0 258.0 461.7 245.0M451.0 277.7Q467.5 280.0 482.3 272.3M462.8 294.5Q459.2 277.5 462.7 260.5M462.8 294.5Q476.2 281.1 495.1 281.0M479.9 342.9Q493.9 332.9 511.1 333.5M479.9 342.9Q488.8 358.2 503.2 368.3" stroke-width="3.5"/><path d="M458.0 497.7Q469.1 491.8 473.8 480.2M458.0 497.7Q468.7 497.1 479.4 497.2M456.6 524.4Q468.4 526.4 480.0 529.0M456.6 524.4Q465.0 532.7 472.3 542.0M452.3 536.4Q466.3 539.8 474.4 528.0M452.3 536.4Q459.2 545.7 467.8 553.6M437.0 557.8Q451.6 557.7 457.4 571.1M437.0 557.8Q443.5 570.0 440.0 583.4M422.5 561.2Q433.6 553.4 445.7 559.7M422.5 561.2Q431.1 569.1 432.7 580.7M390.1 574.9Q397.1 583.5 398.6 594.4M390.1 574.9Q378.0 578.5 373.8 590.4M366.4 572.9Q370.2 582.7 379.4 587.7M366.4 572.9Q361.3 582.6 359.6 593.4M350.8 573.8Q352.5 584.5 354.0 595.3M350.8 573.8Q338.3 577.2 333.2 589.1M342.4 565.8Q341.3 576.9 336.6 587.0M342.4 565.8Q334.6 573.6 323.9 575.9M325.4 555.1Q326.6 565.8 322.6 575.8M325.4 555.1Q317.2 561.4 308.7 567.3M311.3 547.7Q300.7 556.1 300.0 569.5M311.3 547.7Q297.9 546.6 285.5 551.8M306.6 535.3Q292.0 535.9 287.5 549.8M306.6 535.3Q293.3 537.9 281.8 530.6M306.9 529.1Q303.0 538.6 299.2 548.2M306.9 529.1Q296.8 535.4 285.3 532.0M304.4 494.1Q294.1 489.0 283.3 492.6M304.4 494.1Q294.9 486.9 293.6 475.0" stroke-width="3.0"/><path d="M249.8 365.0Q249.9 381.2 235.2 388.0M249.8 365.0Q234.5 369.0 228.3 383.5M249.8 365.0Q236.8 371.1 222.5 369.7M243.7 349.1Q239.8 361.9 227.0 365.6M243.7 349.1Q231.1 342.9 217.1 344.2M243.2 334.0Q234.4 347.7 218.3 345.1M243.2 334.0Q239.1 320.0 224.6 318.4M263.3 287.7Q250.6 289.8 237.9 291.9M263.3 287.7Q253.6 279.2 240.7 279.1M263.3 287.7Q252.0 281.0 248.9 268.2M271.8 276.8Q259.5 278.8 248.8 272.7M271.8 276.8Q266.3 265.1 254.2 260.8M271.8 276.8Q265.3 267.1 267.7 255.6M289.7 269.9Q285.5 259.1 277.9 250.4M289.7 269.9Q291.4 257.9 296.6 247.0M266.0 277.6Q254.8 283.5 244.0 290.4M266.0 277.6Q250.0 277.9 241.3 264.6M288.4 245.4Q277.2 236.9 266.9 227.3M288.4 245.4Q295.4 232.5 291.2 218.4M318.3 225.6Q302.9 228.9 293.4 216.3M318.3 225.6Q318.8 213.6 319.9 201.7M351.4 220.0Q356.6 205.0 347.2 192.2M351.4 220.0Q368.0 217.3 372.7 201.2M327.9 240.3Q316.1 244.0 305.4 238.0M327.9 240.3Q316.2 233.6 314.1 220.3M358.4 223.3Q359.3 211.0 352.1 201.0M358.4 223.3Q368.4 214.6 366.2 201.5M364.8 215.5Q359.3 203.5 347.6 197.4M364.8 215.5Q372.7 203.9 367.4 190.9M373.3 218.0Q374.4 205.8 364.5 198.6M373.3 218.0Q370.0 205.2 377.8 194.5M384.3 217.5Q387.0 205.8 380.0 195.9M384.3 217.5Q396.7 211.9 397.5 198.2M396.0 222.0Q383.5 217.3 382.1 204.1M396.0 222.0Q395.9 208.5 406.7 200.5M424.4 240.0Q435.9 233.4 436.0 220.2M424.4 240.0Q435.6 243.6 447.3 243.1M420.8 231.2Q415.7 220.6 406.4 213.5M420.8 231.2Q429.3 221.3 427.3 208.4M435.6 229.0Q441.8 214.5 430.6 203.3M435.6 229.0Q432.2 214.9 443.3 205.6M435.6 229.0Q447.1 223.2 453.7 212.1M445.3 237.7Q447.3 226.0 449.4 214.2M445.3 237.7Q450.8 226.9 463.0 227.1M446.0 230.8Q448.5 214.3 434.4 205.6M446.0 230.8Q446.4 217.3 448.0 203.9M446.0 230.8Q455.5 220.9 461.9 208.8M455.3 237.9Q451.7 226.9 456.4 216.2M455.3 237.9Q464.4 231.0 472.7 223.2M467.9 250.0Q474.7 240.7 481.7 231.5M467.9 250.0Q478.7 247.7 489.6 249.6M461.7 245.0Q451.9 232.8 459.5 219.1M461.7 245.0Q475.4 241.7 478.4 227.9M482.3 272.3Q490.2 262.7 500.9 256.2M482.3 272.3Q495.1 272.4 507.1 277.0M462.7 260.5Q456.5 248.1 445.6 239.6M462.7 260.5Q471.1 247.7 462.6 235.0M462.7 260.5Q475.5 253.3 474.2 238.6M495.1 281.0Q503.1 270.3 511.0 259.6M495.1 281.0Q504.7 268.8 520.2 269.3M495.1 281.0Q508.3 286.4 522.5 285.1M511.1 333.5Q524.8 330.3 529.3 317.0M511.1 333.5Q521.3 340.2 533.2 337.6M503.2 368.3Q512.4 379.9 526.8 376.9M503.2 368.3Q511.6 378.8 509.6 392.1" stroke-width="2.5"/><path d="M473.8 480.2Q481.4 472.5 478.8 462.1M473.8 480.2Q480.7 474.0 489.9 473.0M479.4 497.2Q483.6 489.7 492.2 489.9M479.4 497.2Q485.3 503.2 493.3 505.6M480.0 529.0Q487.2 520.9 497.9 522.2M480.0 529.0Q485.8 536.7 494.8 540.1M472.3 542.0Q480.7 544.4 487.9 549.5M472.3 542.0Q472.0 551.6 475.8 560.4M474.4 528.0Q481.2 523.6 486.9 517.7M474.4 528.0Q482.5 531.0 491.1 529.3M467.8 553.6Q474.9 557.7 483.0 559.1M467.8 553.6Q464.1 563.4 471.9 570.3M457.4 571.1Q466.1 570.2 474.2 573.7M457.4 571.1Q461.5 578.8 465.3 586.5M440.0 583.4Q442.4 593.4 451.4 598.4M440.0 583.4Q436.5 591.9 431.5 599.8M445.7 559.7Q449.9 550.7 459.9 549.6M445.7 559.7Q455.4 559.3 462.1 566.4M432.7 580.7Q440.1 583.1 445.2 588.9M432.7 580.7Q430.8 589.0 431.8 597.6M398.6 594.4Q405.8 598.8 409.4 606.4M398.6 594.4Q394.8 602.6 399.5 610.3M373.8 590.4Q365.8 595.1 367.4 604.4M373.8 590.4Q365.2 591.7 357.2 595.2M379.4 587.7Q387.9 587.7 392.3 594.9M379.4 587.7Q383.6 593.9 382.1 601.2M359.6 593.4Q363.7 600.5 365.4 608.5M359.6 593.4Q351.7 597.5 346.6 604.6M354.0 595.3Q362.3 598.7 362.5 607.6M354.0 595.3Q348.6 602.1 349.0 610.7M333.2 589.1Q327.1 596.4 326.2 605.7M333.2 589.1Q326.5 595.9 317.5 592.8M336.6 587.0Q338.9 595.0 338.7 603.2M336.6 587.0Q331.1 592.8 326.3 599.3M323.9 575.9Q315.4 579.9 314.8 589.3M323.9 575.9Q316.4 573.8 308.7 573.9M322.6 575.8Q322.5 584.3 329.3 589.5M322.6 575.8Q322.2 584.9 313.4 587.7M308.7 567.3Q305.6 575.0 301.0 581.8M308.7 567.3Q300.5 570.9 292.2 567.7M300.0 569.5Q302.1 579.1 300.8 588.8M300.0 569.5Q292.1 573.0 285.5 578.5M285.5 551.8Q277.1 557.8 271.4 566.4M285.5 551.8Q277.3 547.6 268.2 545.9M287.5 549.8Q281.7 556.0 279.5 564.3M287.5 549.8Q279.6 556.1 269.5 555.2M281.8 530.6Q272.1 527.8 265.1 535.2M281.8 530.6Q272.0 526.8 267.6 517.1M299.2 548.2Q295.2 556.5 299.5 564.6M299.2 548.2Q291.9 552.1 288.2 559.5M285.3 532.0Q278.1 535.3 273.7 541.8M285.3 532.0Q277.8 529.1 271.3 524.5M283.3 492.6Q279.0 500.2 270.3 500.7M283.3 492.6Q277.5 487.7 272.1 482.3M293.6 475.0Q287.0 469.5 279.1 466.1M293.6 475.0Q298.4 467.1 293.7 459.1" stroke-width="2.0"/><path d="M235.2 388.0Q232.8 398.2 233.6 408.6M235.2 388.0Q226.0 392.7 216.3 396.3M228.3 383.5Q224.2 393.9 219.3 404.0M228.3 383.5Q219.0 388.2 209.5 392.5M222.5 369.7Q212.0 373.6 208.7 384.3M222.5 369.7Q212.1 368.0 202.9 362.7M227.0 365.6Q226.1 374.7 222.6 383.1M227.0 365.6Q220.3 370.8 211.9 371.1M217.1 344.2Q208.4 349.6 199.4 354.5M217.1 344.2Q209.3 336.9 203.4 328.0M218.3 345.1Q210.5 351.3 206.9 360.6M218.3 345.1Q209.2 341.0 199.1 341.5M224.6 318.4Q215.9 312.7 206.7 317.6M224.6 318.4Q223.2 309.6 218.4 302.0M237.9 291.9Q229.1 297.6 224.5 307.0M237.9 291.9Q231.1 285.3 221.7 283.7M240.7 279.1Q232.9 286.9 222.4 283.6M240.7 279.1Q233.2 274.2 231.0 265.4M248.9 268.2Q238.0 269.8 232.3 260.4M248.9 268.2Q250.7 258.6 244.8 250.8M248.8 272.7Q240.8 276.1 232.1 276.7M248.8 272.7Q239.0 270.5 233.9 261.9M254.2 260.8Q247.4 254.2 238.0 254.8M254.2 260.8Q247.9 254.8 246.0 246.3M267.7 255.6Q266.3 246.6 257.8 243.6M267.7 255.6Q272.8 249.0 272.4 240.8M277.9 250.4Q270.1 246.4 264.7 239.3M277.9 250.4Q278.7 241.5 276.0 233.0M296.6 247.0Q298.2 236.5 290.7 229.0M296.6 247.0Q303.8 241.2 309.5 233.8M244.0 290.4Q238.9 298.6 232.8 306.0M244.0 290.4Q234.8 289.4 226.2 293.1M241.3 264.6Q231.4 263.3 222.1 266.8M241.3 264.6Q239.6 253.0 230.7 245.5M266.9 227.3Q256.9 221.3 246.7 226.9M266.9 227.3Q269.2 215.4 260.1 207.3M291.2 218.4Q282.5 211.8 282.3 200.8M291.2 218.4Q297.8 211.8 303.5 204.4M293.4 216.3Q284.3 223.6 274.3 217.7M293.4 216.3Q288.5 207.2 279.8 201.6M319.9 201.7Q314.1 195.2 311.2 187.1M319.9 201.7Q329.5 197.8 330.0 187.4M347.2 192.2Q346.8 180.9 336.8 175.5M347.2 192.2Q344.2 180.2 352.9 171.4M372.7 201.2Q375.7 191.2 377.1 180.9M372.7 201.2Q383.5 201.6 392.8 196.1M305.4 238.0Q298.5 245.1 288.8 243.0M305.4 238.0Q298.5 232.8 290.0 232.0M314.1 220.3Q305.3 217.5 298.3 211.4M314.1 220.3Q311.5 211.6 313.0 202.6M352.1 201.0Q348.3 192.3 339.4 189.1M352.1 201.0Q353.7 193.2 354.6 185.3M366.2 201.5Q361.9 193.9 362.6 185.1M366.2 201.5Q376.1 199.1 379.2 189.4M347.6 197.4Q341.0 190.7 331.7 190.6M347.6 197.4Q339.2 190.1 342.3 179.4M367.4 190.9Q359.0 185.1 357.4 175.1M367.4 190.9Q375.2 186.5 379.7 178.8M364.5 198.6Q358.3 193.6 353.3 187.4M364.5 198.6Q359.4 190.3 365.4 182.6M377.8 194.5Q377.6 185.1 371.2 178.3M377.8 194.5Q384.4 188.2 388.9 180.3M380.0 195.9Q376.8 188.6 370.4 183.9M380.0 195.9Q379.5 187.9 384.2 181.4M397.5 198.2Q399.9 189.0 399.3 179.5M397.5 198.2Q403.9 193.2 411.3 189.9M382.1 204.1Q373.8 203.3 367.9 197.4M382.1 204.1Q377.7 196.1 380.6 187.4M406.7 200.5Q404.7 192.3 405.6 183.9M406.7 200.5Q415.3 198.0 420.0 190.4M436.0 220.2Q439.8 211.9 435.5 203.8M436.0 220.2Q441.9 214.7 449.5 212.0M447.3 243.1Q454.0 237.4 462.8 236.5M447.3 243.1Q453.0 249.3 461.0 252.0M406.4 213.5Q400.0 207.8 391.5 206.5M406.4 213.5Q403.0 206.0 404.9 197.9M427.3 208.4Q426.1 199.6 421.2 192.3M427.3 208.4Q429.7 198.3 439.4 194.8M430.6 203.3Q428.3 193.0 419.3 187.4M430.6 203.3Q430.8 193.5 434.5 184.4M443.3 205.6Q439.1 196.8 440.6 187.1M443.3 205.6Q445.2 194.6 456.1 192.5M453.7 212.1Q458.4 205.1 461.5 197.2M453.7 212.1Q462.7 209.1 471.3 204.9M449.4 214.2Q441.5 206.9 444.3 196.4M449.4 214.2Q459.9 210.7 461.8 199.8M463.0 227.1Q465.0 219.6 471.2 214.8M463.0 227.1Q471.0 223.2 478.9 227.4M434.4 205.6Q423.7 200.7 420.2 189.4M434.4 205.6Q438.8 194.6 432.2 184.8M448.0 203.9Q445.1 193.5 439.2 184.4M448.0 203.9Q458.1 197.8 457.1 186.1M461.9 208.8Q459.3 198.7 462.8 188.9M461.9 208.8Q471.6 205.6 480.8 201.2M456.4 216.2Q451.4 209.4 452.3 200.9M456.4 216.2Q453.7 206.4 462.0 200.4M472.7 223.2Q472.8 214.1 477.6 206.3M472.7 223.2Q481.0 221.0 489.4 219.6M481.7 231.5Q485.8 222.8 482.9 213.7M481.7 231.5Q489.9 230.0 497.3 226.3M489.6 249.6Q497.7 247.2 502.9 240.5M489.6 249.6Q497.8 251.9 504.4 257.3M459.5 219.1Q448.4 215.0 448.4 203.1M459.5 219.1Q467.2 211.6 469.1 201.0M478.4 227.9Q485.7 221.1 483.7 211.3M478.4 227.9Q487.4 227.9 493.3 221.2M500.9 256.2Q504.5 247.6 506.5 238.5M500.9 256.2Q510.2 255.7 519.2 253.9M507.1 277.0Q517.8 277.5 525.5 270.1M507.1 277.0Q512.8 284.5 522.0 285.8M445.6 239.6Q438.3 233.7 430.1 229.2M445.6 239.6Q447.1 228.3 440.5 219.1M462.6 235.0Q455.7 228.7 452.3 220.0M462.6 235.0Q469.5 228.5 470.4 219.0M474.2 238.6Q472.7 229.9 474.8 221.2M474.2 238.6Q478.8 230.5 487.8 227.7M511.0 259.6Q506.5 249.3 512.1 239.7M511.0 259.6Q521.5 257.7 528.6 249.9M520.2 269.3Q522.7 258.6 532.8 254.4M520.2 269.3Q530.1 268.2 539.3 272.0M522.5 285.1Q532.0 277.7 543.2 281.8M522.5 285.1Q533.9 286.4 541.3 295.2M529.3 317.0Q537.2 309.9 534.8 299.5M529.3 317.0Q539.1 317.6 548.2 314.1M533.2 337.6Q541.3 333.2 550.4 334.7M533.2 337.6Q541.2 340.9 546.2 347.8M526.8 376.9Q535.2 373.1 544.3 375.1M526.8 376.9Q526.9 388.0 536.8 392.8M509.6 392.1Q517.9 397.7 522.8 406.4M509.6 392.1Q506.9 400.8 503.4 409.3M478.8 462.1Q477.9 454.7 476.4 447.4M478.8 462.1Q479.4 453.7 487.2 450.5M489.9 473.0Q495.7 469.6 497.8 463.1M489.9 473.0Q496.6 473.7 503.2 475.1M492.2 489.9Q493.3 483.9 498.8 481.4M492.2 489.9Q497.9 491.2 503.2 488.8M493.3 505.6Q499.3 501.9 505.7 504.6M493.3 505.6Q500.1 508.2 500.3 515.4M497.9 522.2Q502.7 516.6 507.5 510.8M497.9 522.2Q504.6 526.4 511.7 523.1M494.8 540.1Q501.6 540.5 508.3 541.9M494.8 540.1Q498.9 545.8 501.4 552.4M487.9 549.5Q494.6 548.5 501.3 549.4M487.9 549.5Q492.8 554.5 494.3 561.2M475.8 560.4Q482.6 563.9 485.3 571.0M475.8 560.4Q468.8 565.0 470.3 573.2M486.9 517.7Q489.9 512.5 491.5 506.8M486.9 517.7Q493.3 519.3 499.4 516.7M491.1 529.3Q495.8 523.5 503.3 523.9M491.1 529.3Q494.7 534.4 500.7 536.6M483.0 559.1Q489.2 560.4 494.3 556.8M483.0 559.1Q485.9 564.0 490.0 567.9M471.9 570.3Q473.8 576.6 479.3 580.3M471.9 570.3Q469.3 576.1 470.0 582.5M474.2 573.7Q479.1 569.2 485.7 569.9M474.2 573.7Q477.5 579.1 483.7 580.6M465.3 586.5Q469.9 592.5 477.5 592.4M465.3 586.5Q463.6 593.2 465.5 599.8M451.4 598.4Q459.5 599.0 465.0 604.8M451.4 598.4Q456.3 604.6 454.4 612.3M431.5 599.8Q429.1 607.0 430.4 614.4M431.5 599.8Q425.2 602.7 421.3 608.4M459.9 549.6Q464.2 544.1 466.9 537.6M459.9 549.6Q465.3 545.5 471.7 547.9M462.1 566.4Q468.8 564.6 475.6 566.2M462.1 566.4Q466.0 571.4 470.7 575.7M445.2 588.9Q450.4 591.5 455.6 589.1M445.2 588.9Q449.1 593.2 450.4 598.8M431.8 597.6Q435.1 603.0 437.0 609.0M431.8 597.6Q428.8 603.0 425.3 608.2M409.4 606.4Q414.1 610.9 420.3 612.5M409.4 606.4Q411.3 612.3 412.6 618.4M399.5 610.3Q405.9 613.7 405.9 620.9M399.5 610.3Q396.1 615.7 393.5 621.5M367.4 604.4Q366.5 610.0 367.8 615.6M367.4 604.4Q360.9 606.4 359.7 613.0M357.2 595.2Q350.4 597.8 349.1 604.9M357.2 595.2Q351.2 594.0 345.5 592.0M392.3 594.9Q398.1 596.3 403.7 594.1M392.3 594.9Q397.6 597.9 397.0 603.9M382.1 601.2Q382.6 607.2 388.3 609.2M382.1 601.2Q379.1 605.7 380.6 610.9M365.4 608.5Q372.1 609.6 375.8 615.3M365.4 608.5Q366.6 615.3 363.0 621.2M346.6 604.6Q346.0 610.9 342.1 615.9M346.6 604.6Q339.2 601.9 333.9 607.7M362.5 607.6Q368.5 606.9 372.7 611.2M362.5 607.6Q365.1 613.6 362.4 619.4M349.0 610.7Q348.7 616.6 351.8 621.7M349.0 610.7Q347.9 618.1 340.7 620.2M326.2 605.7Q328.6 612.3 325.2 618.3M326.2 605.7Q319.8 608.5 318.5 615.3M317.5 592.8Q315.8 600.2 308.3 601.7M317.5 592.8Q311.3 593.8 306.3 590.0M338.7 603.2Q344.7 606.1 346.8 612.4M338.7 603.2Q334.1 607.5 335.2 613.8M326.3 599.3Q324.4 605.0 325.9 610.9M326.3 599.3Q319.4 597.8 314.6 603.0M314.8 589.3Q311.6 595.2 313.0 601.8M314.8 589.3Q308.4 591.5 304.6 597.1M308.7 573.9Q302.3 573.0 298.0 578.0M308.7 573.9Q305.7 568.6 300.8 565.0M329.3 589.5Q333.6 593.4 339.2 594.5M329.3 589.5Q331.4 595.7 328.5 601.5M313.4 587.7Q314.2 593.3 311.7 598.3M313.4 587.7Q309.6 593.1 303.0 592.2M301.0 581.8Q298.9 587.6 300.8 593.5M301.0 581.8Q297.8 587.9 291.0 589.2M292.2 567.7Q288.0 571.5 283.0 574.2M292.2 567.7Q286.7 564.5 280.7 562.5M300.8 588.8Q305.7 593.8 306.0 600.8M300.8 588.8Q303.1 596.3 297.4 601.8M285.5 578.5Q281.8 583.4 280.7 589.4M285.5 578.5Q278.8 577.6 272.1 577.7M271.4 566.4Q272.6 574.2 268.9 581.1M271.4 566.4Q264.2 568.5 257.0 570.8M268.2 545.9Q261.3 548.6 254.1 547.1M268.2 545.9Q265.9 538.9 259.3 535.8M279.5 564.3Q278.6 570.3 279.4 576.4M279.5 564.3Q275.4 569.1 269.4 571.0M269.5 555.2Q265.6 562.0 257.8 562.9M269.5 555.2Q262.0 552.6 254.6 555.2M265.1 535.2Q263.1 542.6 255.8 544.9M265.1 535.2Q258.5 535.0 252.0 534.2M267.6 517.1Q260.2 516.2 254.3 511.6M267.6 517.1Q266.8 510.1 263.3 504.0M299.5 564.6Q304.5 568.8 304.5 575.3M299.5 564.6Q297.9 570.9 293.7 575.9M288.2 559.5Q289.6 565.4 286.0 570.2M288.2 559.5Q282.3 559.8 276.9 562.3M273.7 541.8Q270.7 547.0 269.3 552.7M273.7 541.8Q267.7 543.2 261.6 543.1M271.3 524.5Q265.5 525.3 259.9 523.7M271.3 524.5Q269.5 518.4 265.1 513.9M270.3 500.7Q269.6 507.7 263.2 510.5M270.3 500.7Q265.0 504.2 258.8 503.2M272.1 482.3Q266.3 482.5 261.3 479.3M272.1 482.3Q271.3 477.0 268.5 472.5M279.1 466.1Q272.5 466.7 266.5 464.1M279.1 466.1Q274.0 462.4 270.7 457.0M293.7 459.1Q292.9 453.2 288.0 449.7M293.7 459.1Q293.5 452.3 299.2 448.6" stroke-width="1.5"/><path d="M233.6 408.6Q241.2 413.4 240.3 422.4M233.6 408.6Q231.4 416.5 225.8 422.4M216.3 396.3Q207.6 398.9 204.1 407.3M216.3 396.3Q209.0 401.2 201.0 397.6M219.3 404.0Q219.6 411.8 222.5 419.0M219.3 404.0Q213.6 411.9 203.8 411.5M209.5 392.5Q201.1 396.6 201.8 405.9M209.5 392.5Q202.2 386.9 194.4 391.6M208.7 384.3Q210.8 392.7 206.4 400.2M208.7 384.3Q202.5 390.1 194.4 387.4M202.9 362.7Q195.2 362.1 187.6 363.1M202.9 362.7Q195.8 358.0 193.1 349.8M222.6 383.1Q223.3 389.7 224.4 396.3M222.6 383.1Q220.9 390.9 213.3 393.1M211.9 371.1Q209.4 376.3 205.3 380.2M211.9 371.1Q206.4 368.6 200.4 369.9M199.4 354.5Q200.1 364.0 192.1 369.1M199.4 354.5Q192.6 349.4 185.2 353.5M203.4 328.0Q196.6 323.6 188.7 321.8M203.4 328.0Q197.7 321.9 199.7 313.8M206.9 360.6Q208.2 368.5 204.3 375.6M206.9 360.6Q200.6 364.1 194.4 367.9M199.1 341.5Q190.7 339.1 184.4 345.3M199.1 341.5Q191.4 340.2 187.8 333.2M206.7 317.6Q200.2 319.7 195.4 324.5M206.7 317.6Q202.9 311.8 196.0 311.7M218.4 302.0Q211.8 299.8 208.9 293.4M218.4 302.0Q218.1 295.4 218.8 288.8M224.5 307.0Q223.6 315.0 220.2 322.3M224.5 307.0Q217.4 308.6 210.7 311.6M221.7 283.7Q214.9 286.9 207.8 284.5M221.7 283.7Q216.6 278.5 214.6 271.6M222.4 283.6Q215.9 287.0 213.7 293.9M222.4 283.6Q215.7 280.2 208.9 277.3M231.0 265.4Q225.7 261.7 219.3 260.3M231.0 265.4Q234.0 258.6 230.0 252.2M232.3 260.4Q225.3 258.7 219.1 262.5M232.3 260.4Q233.0 252.7 226.6 248.2M244.8 250.8Q238.3 248.4 235.6 242.0M244.8 250.8Q244.9 244.1 250.3 239.9M232.1 276.7Q229.2 282.5 223.0 284.4M232.1 276.7Q225.1 278.3 219.7 273.6M233.9 261.9Q227.5 258.4 221.2 261.9M233.9 261.9Q233.8 254.9 228.3 250.4M238.0 254.8Q231.6 256.6 225.0 255.6M238.0 254.8Q233.6 249.8 227.8 246.3M246.0 246.3Q241.9 242.0 236.2 240.2M246.0 246.3Q246.0 240.1 245.7 234.0M257.8 243.6Q251.5 243.4 246.1 240.3M257.8 243.6Q258.1 237.3 256.2 231.4M272.4 240.8Q268.2 235.6 269.6 229.1M272.4 240.8Q275.8 236.3 280.1 232.5M264.7 239.3Q258.2 239.0 252.1 236.8M264.7 239.3Q258.4 233.9 260.9 226.0M276.0 233.0Q271.5 228.4 269.4 222.4M276.0 233.0Q281.1 228.0 281.0 220.7M290.7 229.0Q285.7 224.1 280.8 219.2M290.7 229.0Q293.1 222.5 292.7 215.6M309.5 233.8Q306.8 225.9 312.6 220.1M309.5 233.8Q316.0 228.3 323.9 231.4M232.8 306.0Q228.7 312.4 230.0 319.8M232.8 306.0Q226.9 310.0 221.1 314.1M226.2 293.1Q219.2 295.3 215.2 301.3M226.2 293.1Q218.7 293.5 213.3 288.4M222.1 266.8Q216.4 270.8 210.5 274.5M222.1 266.8Q217.2 261.1 209.7 261.8M230.7 245.5Q222.0 243.9 218.0 236.0M230.7 245.5Q231.9 237.8 232.0 229.9M246.7 226.9Q238.8 227.6 233.3 233.3M246.7 226.9Q239.2 224.5 233.1 219.5M260.1 207.3Q257.3 198.2 247.8 197.6M260.1 207.3Q259.9 198.5 265.2 191.4M282.3 200.8Q276.2 197.9 270.4 194.1M282.3 200.8Q279.9 194.1 281.4 187.1M303.5 204.4Q306.1 198.1 304.4 191.6M303.5 204.4Q310.7 203.1 316.8 199.0M274.3 217.7Q268.4 221.5 262.9 226.0M274.3 217.7Q267.2 215.2 260.8 211.3M279.8 201.6Q272.0 201.2 265.7 196.5M279.8 201.6Q274.7 195.4 276.4 187.6M311.2 187.1Q306.0 183.8 300.6 180.6M311.2 187.1Q308.8 180.8 309.9 174.2M330.0 187.4Q334.0 181.9 331.9 175.5M330.0 187.4Q336.0 185.4 341.9 183.0M336.8 175.5Q330.3 171.6 322.8 170.1M336.8 175.5Q339.6 167.5 335.0 160.4M352.9 171.4Q352.0 162.8 349.0 154.7M352.9 171.4Q360.7 169.1 364.1 161.6M377.1 180.9Q370.7 175.6 372.2 167.5M377.1 180.9Q386.0 179.0 387.9 170.1M392.8 196.1Q395.5 187.3 404.7 186.8M392.8 196.1Q400.7 195.2 407.9 198.5M288.8 243.0Q282.2 244.4 278.1 249.8M288.8 243.0Q282.5 239.9 275.7 241.8M290.0 232.0Q283.7 232.0 277.7 233.9M290.0 232.0Q286.0 227.7 282.6 222.7M298.3 211.4Q291.1 207.1 284.5 212.2M298.3 211.4Q296.3 205.3 291.9 200.8M313.0 202.6Q313.9 195.5 308.5 190.8M313.0 202.6Q316.3 196.8 318.6 190.6M339.4 189.1Q333.9 183.5 326.3 185.7M339.4 189.1Q339.1 182.4 336.3 176.3M354.6 185.3Q350.3 180.6 351.6 174.3M354.6 185.3Q354.3 178.2 360.7 175.0M362.6 185.1Q359.0 179.2 353.0 175.9M362.6 185.1Q365.4 179.8 367.9 174.3M379.2 189.4Q379.4 182.4 383.2 176.4M379.2 189.4Q387.1 192.0 392.6 185.7M331.7 190.6Q324.8 195.3 318.0 190.5M331.7 190.6Q326.7 187.1 322.4 182.8M342.3 179.4Q338.6 173.8 334.9 168.2M342.3 179.4Q339.2 171.6 344.9 165.3M357.4 175.1Q351.9 171.0 345.1 170.9M357.4 175.1Q355.7 167.7 357.3 160.3M379.7 178.8Q380.5 172.2 384.7 167.1M379.7 178.8Q385.4 174.9 392.2 175.7M353.3 187.4Q346.5 188.8 340.8 184.9M353.3 187.4Q354.8 181.2 350.3 176.6M365.4 182.6Q363.9 176.9 358.9 173.7M365.4 182.6Q370.5 179.0 371.1 172.7M371.2 178.3Q366.4 174.3 361.7 170.2M371.2 178.3Q369.8 171.6 373.5 166.0M388.9 180.3Q393.0 173.8 390.3 166.5M388.9 180.3Q395.5 179.0 401.9 176.9M370.4 183.9Q365.3 182.4 360.7 179.7M370.4 183.9Q372.4 178.5 370.4 173.2M384.2 181.4Q380.7 176.9 380.1 171.3M384.2 181.4Q391.1 180.9 393.3 174.3M399.3 179.5Q393.0 174.1 395.0 166.1M399.3 179.5Q400.6 171.5 407.5 167.2M411.3 189.9Q415.0 184.9 419.0 180.1M411.3 189.9Q417.7 193.0 422.9 188.1M367.9 197.4Q361.1 195.9 355.5 200.1M367.9 197.4Q364.5 192.3 360.9 187.4M380.6 187.4Q376.3 183.3 373.2 178.3M380.6 187.4Q384.8 182.9 385.7 176.7M405.6 183.9Q403.4 177.5 397.6 173.7M405.6 183.9Q410.0 179.7 412.0 173.9M420.0 190.4Q425.1 186.6 425.9 180.2M420.0 190.4Q425.3 187.3 431.6 186.9M435.5 203.8Q429.9 199.1 430.7 191.8M435.5 203.8Q440.3 199.3 439.7 192.7M449.5 212.0Q453.2 207.6 454.5 202.1M449.5 212.0Q455.1 215.2 460.8 212.1M462.8 236.5Q469.5 234.0 470.7 227.1M462.8 236.5Q468.7 237.7 474.6 238.9M461.0 252.0Q467.1 251.3 473.2 252.4M461.0 252.0Q467.2 255.9 466.8 263.3M391.5 206.5Q384.7 202.7 378.6 207.6M391.5 206.5Q388.0 201.1 384.3 195.8M404.9 197.9Q403.5 192.1 399.2 188.1M404.9 197.9Q404.4 191.3 408.7 186.3M421.2 192.3Q417.1 188.0 412.2 184.7M421.2 192.3Q422.6 186.2 421.3 180.0M439.4 194.8Q446.0 189.5 443.4 181.4M439.4 194.8Q447.3 195.6 452.7 189.8M419.3 187.4Q415.1 180.7 407.3 181.3M419.3 187.4Q414.8 180.7 415.0 172.6M434.5 184.4Q435.8 176.9 430.1 171.9M434.5 184.4Q440.6 180.4 442.2 173.3M440.6 187.1Q435.7 181.6 431.7 175.3M440.6 187.1Q441.6 179.8 446.8 174.4M456.1 192.5Q459.1 187.0 461.6 181.3M456.1 192.5Q463.3 193.1 468.8 188.3M461.5 197.2Q462.9 191.1 461.8 184.9M461.5 197.2Q466.7 194.4 470.3 189.6M471.3 204.9Q472.1 197.6 478.4 193.9M471.3 204.9Q478.2 202.0 484.2 206.5M444.3 196.4Q442.1 188.9 435.5 184.8M444.3 196.4Q442.6 189.1 446.4 182.6M461.8 199.8Q463.8 192.8 467.0 186.2M461.8 199.8Q468.4 196.9 474.2 192.7M471.2 214.8Q471.6 209.3 471.2 203.9M471.2 214.8Q476.2 211.6 481.3 208.6M478.9 227.4Q483.1 223.0 489.0 222.1M478.9 227.4Q482.9 232.1 489.0 232.5M420.2 189.4Q411.1 188.3 405.2 181.2M420.2 189.4Q419.1 181.0 415.4 173.3M432.2 184.8Q426.3 179.3 421.7 172.8M432.2 184.8Q440.5 179.9 439.7 170.3M439.2 184.4Q433.5 177.6 425.2 174.6M439.2 184.4Q436.5 177.2 438.6 169.7M457.1 186.1Q458.4 179.1 458.0 172.0M457.1 186.1Q463.8 183.9 469.0 179.1M462.8 188.9Q462.4 181.6 458.3 175.5M462.8 188.9Q465.8 181.7 470.8 175.6M480.8 201.2Q485.4 195.7 491.7 192.2M480.8 201.2Q488.7 205.3 497.1 202.3M452.3 200.9Q450.6 194.5 444.0 193.8M452.3 200.9Q453.2 195.3 456.1 190.4M462.0 200.4Q464.3 193.3 459.3 187.6M462.0 200.4Q463.8 193.1 471.2 192.1M477.6 206.3Q472.4 201.0 473.7 193.7M477.6 206.3Q480.2 200.0 486.1 196.7M489.4 219.6Q491.2 212.5 497.9 209.4M489.4 219.6Q495.8 221.8 501.6 225.4M482.9 213.7Q480.5 207.8 477.5 202.3M482.9 213.7Q490.4 210.1 490.6 201.9M497.3 226.3Q500.8 220.8 505.8 216.7M497.3 226.3Q502.8 227.6 508.4 228.4M502.9 240.5Q506.9 236.4 508.5 230.8M502.9 240.5Q508.5 238.2 514.5 239.1M504.4 257.3Q511.0 259.0 516.8 255.4M504.4 257.3Q510.9 260.4 511.7 267.5M448.4 203.1Q443.5 195.6 434.7 197.3M448.4 203.1Q443.5 196.4 445.9 188.5M469.1 201.0Q472.8 193.8 469.7 186.3M469.1 201.0Q478.0 202.1 483.2 195.0M483.7 211.3Q481.4 205.0 479.1 198.7M483.7 211.3Q489.8 209.5 493.6 204.3M493.3 221.2Q498.2 216.9 500.4 210.7M493.3 221.2Q499.4 221.4 505.5 222.0M506.5 238.5Q505.1 231.8 503.9 225.0M506.5 238.5Q512.2 234.2 517.9 230.0M519.2 253.9Q526.7 251.5 530.8 244.9M519.2 253.9Q525.4 255.8 531.8 257.2M525.5 270.1Q527.9 261.6 536.5 259.0M525.5 270.1Q532.7 268.4 539.5 271.5M522.0 285.8Q528.6 287.8 534.5 284.2M522.0 285.8Q523.1 292.3 526.9 297.8M430.1 229.2Q424.7 224.0 417.2 225.3M430.1 229.2Q426.0 224.1 423.4 218.1M440.5 219.1Q432.3 216.4 428.8 208.6M440.5 219.1Q439.4 211.0 445.4 205.3M452.3 220.0Q448.5 212.3 439.9 212.5M452.3 220.0Q452.5 213.8 452.8 207.6M470.4 219.0Q469.5 212.7 472.0 206.8M470.4 219.0Q476.4 215.2 479.9 208.9M474.8 221.2Q469.7 215.9 469.2 208.6M474.8 221.2Q479.0 216.3 480.5 210.0M487.8 227.7Q487.2 220.3 492.4 214.8M487.8 227.7Q493.6 223.1 501.0 224.3M512.1 239.7Q511.1 232.2 504.6 228.2M512.1 239.7Q520.2 236.8 520.3 228.2M528.6 249.9Q532.8 244.5 536.9 239.1M528.6 249.9Q535.1 245.9 542.3 248.5M532.8 254.4Q539.3 248.4 536.8 240.0M532.8 254.4Q540.3 256.3 546.1 251.2M539.3 272.0Q547.1 272.0 552.3 266.2M539.3 272.0Q545.9 274.7 548.9 281.1M543.2 281.8Q549.1 276.3 556.7 273.5M543.2 281.8Q553.2 280.3 558.4 288.8M541.3 295.2Q549.5 295.5 557.8 295.9M541.3 295.2Q548.6 299.9 553.1 307.3M534.8 299.5Q534.4 292.9 532.9 286.4M534.8 299.5Q540.5 296.3 543.9 290.6M548.2 314.1Q553.7 309.9 559.3 305.8M548.2 314.1Q555.5 313.7 560.2 319.4M550.4 334.7Q555.4 330.7 559.8 326.0M550.4 334.7Q555.0 339.9 561.9 339.6M546.2 347.8Q552.0 349.9 557.9 348.3M546.2 347.8Q550.7 352.7 552.0 359.2M544.3 375.1Q550.0 372.5 554.7 368.3M544.3 375.1Q551.8 372.7 557.3 378.4M536.8 392.8Q543.5 394.8 548.9 399.2M536.8 392.8Q539.9 400.2 537.4 407.8M522.8 406.4Q527.9 412.9 535.9 411.1M522.8 406.4Q519.9 414.3 526.2 419.8M503.4 409.3Q504.4 415.7 506.7 421.7M503.4 409.3Q495.7 410.3 493.4 417.8" stroke-width="1.0"/><g fill="#3b3028" stroke="none" opacity=".75"><ellipse cx="239" cy="428" rx="7" ry="3.2" transform="rotate(-252 239 428)"/><ellipse cx="220" cy="425" rx="7" ry="3.2" transform="rotate(-201 220 425)"/><ellipse cx="223" cy="428" rx="7" ry="3.2" transform="rotate(-238 223 428)"/><ellipse cx="221" cy="427" rx="7" ry="3.2" transform="rotate(-224 221 427)"/><ellipse cx="202" cy="413" rx="7" ry="3.2" transform="rotate(-250 202 413)"/><ellipse cx="198" cy="409" rx="7" ry="3.2" transform="rotate(-192 198 409)"/><ellipse cx="200" cy="411" rx="7" ry="3.2" transform="rotate(-221 200 411)"/><ellipse cx="196" cy="394" rx="7" ry="3.2" transform="rotate(-145 196 394)"/><ellipse cx="226" cy="424" rx="7" ry="3.2" transform="rotate(-308 226 424)"/><ellipse cx="228" cy="422" rx="7" ry="3.2" transform="rotate(-329 228 422)"/><ellipse cx="226" cy="424" rx="7" ry="3.2" transform="rotate(-301 226 424)"/><ellipse cx="198" cy="412" rx="7" ry="3.2" transform="rotate(-182 198 412)"/><ellipse cx="200" cy="412" rx="7" ry="3.2" transform="rotate(-250 200 412)"/><ellipse cx="189" cy="394" rx="7" ry="3.2" transform="rotate(-203 189 394)"/><ellipse cx="211" cy="404" rx="7" ry="3.2" transform="rotate(-318 211 404)"/><ellipse cx="204" cy="406" rx="7" ry="3.2" transform="rotate(-249 204 406)"/><ellipse cx="188" cy="388" rx="7" ry="3.2" transform="rotate(-183 188 388)"/><ellipse cx="183" cy="367" rx="7" ry="3.2" transform="rotate(-218 183 367)"/><ellipse cx="183" cy="367" rx="7" ry="3.2" transform="rotate(-221 183 367)"/><ellipse cx="187" cy="348" rx="7" ry="3.2" transform="rotate(-166 187 348)"/><ellipse cx="220" cy="400" rx="7" ry="3.2" transform="rotate(-223 220 400)"/><ellipse cx="229" cy="400" rx="7" ry="3.2" transform="rotate(-320 229 400)"/><ellipse cx="225" cy="402" rx="7" ry="3.2" transform="rotate(-280 225 402)"/><ellipse cx="207" cy="393" rx="7" ry="3.2" transform="rotate(-179 207 393)"/><ellipse cx="199" cy="380" rx="7" ry="3.2" transform="rotate(-180 199 380)"/><ellipse cx="206" cy="386" rx="7" ry="3.2" transform="rotate(-281 206 386)"/><ellipse cx="206" cy="386" rx="7" ry="3.2" transform="rotate(-275 206 386)"/><ellipse cx="195" cy="368" rx="7" ry="3.2" transform="rotate(-164 195 368)"/><ellipse cx="196" cy="373" rx="7" ry="3.2" transform="rotate(-215 196 373)"/><ellipse cx="196" cy="374" rx="7" ry="3.2" transform="rotate(-227 196 374)"/><ellipse cx="191" cy="375" rx="7" ry="3.2" transform="rotate(-259 191 375)"/><ellipse cx="195" cy="375" rx="7" ry="3.2" transform="rotate(-296 195 375)"/><ellipse cx="186" cy="371" rx="7" ry="3.2" transform="rotate(-194 186 371)"/><ellipse cx="179" cy="355" rx="7" ry="3.2" transform="rotate(-193 179 355)"/><ellipse cx="180" cy="351" rx="7" ry="3.2" transform="rotate(-155 180 351)"/><ellipse cx="183" cy="321" rx="7" ry="3.2" transform="rotate(-171 183 321)"/><ellipse cx="184" cy="325" rx="7" ry="3.2" transform="rotate(-213 184 325)"/><ellipse cx="203" cy="309" rx="7" ry="3.2" transform="rotate(-61 203 309)"/><ellipse cx="201" cy="308" rx="7" ry="3.2" transform="rotate(-78 201 308)"/><ellipse cx="205" cy="382" rx="7" ry="3.2" transform="rotate(-275 205 382)"/><ellipse cx="189" cy="369" rx="7" ry="3.2" transform="rotate(-192 189 369)"/><ellipse cx="190" cy="372" rx="7" ry="3.2" transform="rotate(-217 190 372)"/><ellipse cx="179" cy="348" rx="7" ry="3.2" transform="rotate(-208 179 348)"/><ellipse cx="182" cy="331" rx="7" ry="3.2" transform="rotate(-161 182 331)"/><ellipse cx="187" cy="327" rx="7" ry="3.2" transform="rotate(-99 187 327)"/><ellipse cx="189" cy="324" rx="7" ry="3.2" transform="rotate(-172 189 324)"/><ellipse cx="190" cy="322" rx="7" ry="3.2" transform="rotate(-156 190 322)"/><ellipse cx="191" cy="328" rx="7" ry="3.2" transform="rotate(-217 191 328)"/><ellipse cx="192" cy="307" rx="7" ry="3.2" transform="rotate(-131 192 307)"/><ellipse cx="203" cy="292" rx="7" ry="3.2" transform="rotate(-168 203 292)"/><ellipse cx="203" cy="293" rx="7" ry="3.2" transform="rotate(-179 203 293)"/><ellipse cx="219" cy="283" rx="7" ry="3.2" transform="rotate(-84 219 283)"/><ellipse cx="221" cy="283" rx="7" ry="3.2" transform="rotate(-72 221 283)"/><ellipse cx="217" cy="283" rx="7" ry="3.2" transform="rotate(-103 217 283)"/><ellipse cx="219" cy="328" rx="7" ry="3.2" transform="rotate(-260 219 328)"/><ellipse cx="217" cy="327" rx="7" ry="3.2" transform="rotate(-240 217 327)"/><ellipse cx="205" cy="310" rx="7" ry="3.2" transform="rotate(-164 205 310)"/><ellipse cx="206" cy="308" rx="7" ry="3.2" transform="rotate(-147 206 308)"/><ellipse cx="205" cy="314" rx="7" ry="3.2" transform="rotate(-202 205 314)"/><ellipse cx="204" cy="280" rx="7" ry="3.2" transform="rotate(-128 204 280)"/><ellipse cx="204" cy="280" rx="7" ry="3.2" transform="rotate(-128 204 280)"/><ellipse cx="216" cy="266" rx="7" ry="3.2" transform="rotate(-80 216 266)"/><ellipse cx="210" cy="268" rx="7" ry="3.2" transform="rotate(-138 210 268)"/><ellipse cx="209" cy="270" rx="7" ry="3.2" transform="rotate(-168 209 270)"/><ellipse cx="210" cy="299" rx="7" ry="3.2" transform="rotate(-233 210 299)"/><ellipse cx="205" cy="273" rx="7" ry="3.2" transform="rotate(-133 205 273)"/><ellipse cx="208" cy="271" rx="7" ry="3.2" transform="rotate(-104 208 271)"/><ellipse cx="203" cy="275" rx="7" ry="3.2" transform="rotate(-156 203 275)"/><ellipse cx="214" cy="258" rx="7" ry="3.2" transform="rotate(-155 214 258)"/><ellipse cx="217" cy="255" rx="7" ry="3.2" transform="rotate(-110 217 255)"/><ellipse cx="213" cy="261" rx="7" ry="3.2" transform="rotate(-184 213 261)"/><ellipse cx="226" cy="247" rx="7" ry="3.2" transform="rotate(-128 226 247)"/><ellipse cx="234" cy="247" rx="7" ry="3.2" transform="rotate(-54 234 247)"/><ellipse cx="235" cy="248" rx="7" ry="3.2" transform="rotate(-41 235 248)"/><ellipse cx="215" cy="267" rx="7" ry="3.2" transform="rotate(-232 215 267)"/><ellipse cx="216" cy="267" rx="7" ry="3.2" transform="rotate(-235 216 267)"/><ellipse cx="215" cy="267" rx="7" ry="3.2" transform="rotate(-227 215 267)"/><ellipse cx="222" cy="245" rx="7" ry="3.2" transform="rotate(-141 222 245)"/><ellipse cx="224" cy="243" rx="7" ry="3.2" transform="rotate(-118 224 243)"/><ellipse cx="230" cy="243" rx="7" ry="3.2" transform="rotate(-190 230 243)"/><ellipse cx="230" cy="240" rx="7" ry="3.2" transform="rotate(-164 230 240)"/><ellipse cx="233" cy="237" rx="7" ry="3.2" transform="rotate(-113 233 237)"/><ellipse cx="255" cy="236" rx="7" ry="3.2" transform="rotate(-42 255 236)"/><ellipse cx="218" cy="288" rx="7" ry="3.2" transform="rotate(-216 218 288)"/><ellipse cx="221" cy="290" rx="7" ry="3.2" transform="rotate(-252 221 290)"/><ellipse cx="221" cy="290" rx="7" ry="3.2" transform="rotate(-253 221 290)"/><ellipse cx="214" cy="271" rx="7" ry="3.2" transform="rotate(-151 214 271)"/><ellipse cx="214" cy="274" rx="7" ry="3.2" transform="rotate(-183 214 274)"/><ellipse cx="214" cy="276" rx="7" ry="3.2" transform="rotate(-203 214 276)"/><ellipse cx="216" cy="259" rx="7" ry="3.2" transform="rotate(-154 216 259)"/><ellipse cx="226" cy="245" rx="7" ry="3.2" transform="rotate(-111 226 245)"/><ellipse cx="228" cy="244" rx="7" ry="3.2" transform="rotate(-92 228 244)"/><ellipse cx="220" cy="252" rx="7" ry="3.2" transform="rotate(-145 220 252)"/><ellipse cx="220" cy="252" rx="7" ry="3.2" transform="rotate(-149 220 252)"/><ellipse cx="219" cy="256" rx="7" ry="3.2" transform="rotate(-185 219 256)"/><ellipse cx="223" cy="243" rx="7" ry="3.2" transform="rotate(-142 223 243)"/><ellipse cx="222" cy="246" rx="7" ry="3.2" transform="rotate(-176 222 246)"/><ellipse cx="222" cy="247" rx="7" ry="3.2" transform="rotate(-184 222 247)"/><ellipse cx="233" cy="235" rx="7" ry="3.2" transform="rotate(-118 233 235)"/><ellipse cx="242" cy="229" rx="7" ry="3.2" transform="rotate(-125 242 229)"/><ellipse cx="244" cy="228" rx="7" ry="3.2" transform="rotate(-106 244 228)"/><ellipse cx="242" cy="236" rx="7" ry="3.2" transform="rotate(-130 242 236)"/><ellipse cx="256" cy="225" rx="7" ry="3.2" transform="rotate(-89 256 225)"/><ellipse cx="252" cy="227" rx="7" ry="3.2" transform="rotate(-133 252 227)"/><ellipse cx="265" cy="226" rx="7" ry="3.2" transform="rotate(-145 265 226)"/><ellipse cx="266" cy="224" rx="7" ry="3.2" transform="rotate(-123 266 224)"/><ellipse cx="283" cy="227" rx="7" ry="3.2" transform="rotate(-58 283 227)"/><ellipse cx="247" cy="234" rx="7" ry="3.2" transform="rotate(-153 247 234)"/><ellipse cx="247" cy="233" rx="7" ry="3.2" transform="rotate(-146 247 233)"/><ellipse cx="256" cy="223" rx="7" ry="3.2" transform="rotate(-151 256 223)"/><ellipse cx="257" cy="222" rx="7" ry="3.2" transform="rotate(-136 257 222)"/><ellipse cx="259" cy="220" rx="7" ry="3.2" transform="rotate(-113 259 220)"/><ellipse cx="266" cy="217" rx="7" ry="3.2" transform="rotate(-121 266 217)"/><ellipse cx="272" cy="217" rx="7" ry="3.2" transform="rotate(-68 272 217)"/><ellipse cx="267" cy="217" rx="7" ry="3.2" transform="rotate(-114 267 217)"/><ellipse cx="284" cy="215" rx="7" ry="3.2" transform="rotate(-62 284 215)"/><ellipse cx="277" cy="215" rx="7" ry="3.2" transform="rotate(-132 277 215)"/><ellipse cx="277" cy="214" rx="7" ry="3.2" transform="rotate(-124 277 214)"/><ellipse cx="298" cy="212" rx="7" ry="3.2" transform="rotate(-32 298 212)"/><ellipse cx="295" cy="210" rx="7" ry="3.2" transform="rotate(-63 295 210)"/><ellipse cx="296" cy="211" rx="7" ry="3.2" transform="rotate(-53 296 211)"/><ellipse cx="317" cy="216" rx="7" ry="3.2" transform="rotate(-49 317 216)"/><ellipse cx="309" cy="215" rx="7" ry="3.2" transform="rotate(-129 309 215)"/><ellipse cx="330" cy="230" rx="7" ry="3.2" transform="rotate(-18 330 230)"/><ellipse cx="226" cy="324" rx="7" ry="3.2" transform="rotate(-222 226 324)"/><ellipse cx="233" cy="325" rx="7" ry="3.2" transform="rotate(-300 233 325)"/><ellipse cx="231" cy="326" rx="7" ry="3.2" transform="rotate(-282 231 326)"/><ellipse cx="215" cy="314" rx="7" ry="3.2" transform="rotate(-182 215 314)"/><ellipse cx="215" cy="316" rx="7" ry="3.2" transform="rotate(-200 215 316)"/><ellipse cx="209" cy="300" rx="7" ry="3.2" transform="rotate(-165 209 300)"/><ellipse cx="208" cy="292" rx="7" ry="3.2" transform="rotate(-213 208 292)"/><ellipse cx="208" cy="291" rx="7" ry="3.2" transform="rotate(-210 208 291)"/><ellipse cx="207" cy="289" rx="7" ry="3.2" transform="rotate(-186 207 289)"/><ellipse cx="207" cy="279" rx="7" ry="3.2" transform="rotate(-232 207 279)"/><ellipse cx="204" cy="260" rx="7" ry="3.2" transform="rotate(-164 204 260)"/><ellipse cx="215" cy="231" rx="7" ry="3.2" transform="rotate(-126 215 231)"/><ellipse cx="236" cy="225" rx="7" ry="3.2" transform="rotate(-48 236 225)"/><ellipse cx="229" cy="225" rx="7" ry="3.2" transform="rotate(-121 229 225)"/><ellipse cx="234" cy="224" rx="7" ry="3.2" transform="rotate(-67 234 224)"/><ellipse cx="229" cy="238" rx="7" ry="3.2" transform="rotate(-230 229 238)"/><ellipse cx="231" cy="239" rx="7" ry="3.2" transform="rotate(-246 231 239)"/><ellipse cx="227" cy="219" rx="7" ry="3.2" transform="rotate(-172 227 219)"/><ellipse cx="242" cy="196" rx="7" ry="3.2" transform="rotate(-163 242 196)"/><ellipse cx="242" cy="195" rx="7" ry="3.2" transform="rotate(-154 242 195)"/><ellipse cx="270" cy="188" rx="7" ry="3.2" transform="rotate(-35 270 188)"/><ellipse cx="262" cy="187" rx="7" ry="3.2" transform="rotate(-127 262 187)"/><ellipse cx="268" cy="189" rx="7" ry="3.2" transform="rotate(-115 268 189)"/><ellipse cx="264" cy="194" rx="7" ry="3.2" transform="rotate(-183 264 194)"/><ellipse cx="283" cy="181" rx="7" ry="3.2" transform="rotate(-76 283 181)"/><ellipse cx="300" cy="187" rx="7" ry="3.2" transform="rotate(-134 300 187)"/><ellipse cx="306" cy="186" rx="7" ry="3.2" transform="rotate(-71 306 186)"/><ellipse cx="323" cy="199" rx="7" ry="3.2" transform="rotate(2 323 199)"/><ellipse cx="258" cy="229" rx="7" ry="3.2" transform="rotate(-214 258 229)"/><ellipse cx="259" cy="206" rx="7" ry="3.2" transform="rotate(-107 259 206)"/><ellipse cx="255" cy="212" rx="7" ry="3.2" transform="rotate(-184 255 212)"/><ellipse cx="260" cy="195" rx="7" ry="3.2" transform="rotate(-163 260 195)"/><ellipse cx="280" cy="183" rx="7" ry="3.2" transform="rotate(-57 280 183)"/><ellipse cx="295" cy="181" rx="7" ry="3.2" transform="rotate(-185 295 181)"/><ellipse cx="295" cy="180" rx="7" ry="3.2" transform="rotate(-174 295 180)"/><ellipse cx="314" cy="170" rx="7" ry="3.2" transform="rotate(-45 314 170)"/><ellipse cx="310" cy="168" rx="7" ry="3.2" transform="rotate(-90 310 168)"/><ellipse cx="313" cy="169" rx="7" ry="3.2" transform="rotate(-56 313 169)"/><ellipse cx="328" cy="171" rx="7" ry="3.2" transform="rotate(-133 328 171)"/><ellipse cx="337" cy="172" rx="7" ry="3.2" transform="rotate(-30 337 172)"/><ellipse cx="348" cy="184" rx="7" ry="3.2" transform="rotate(11 348 184)"/><ellipse cx="348" cy="184" rx="7" ry="3.2" transform="rotate(13 348 184)"/><ellipse cx="344" cy="177" rx="7" ry="3.2" transform="rotate(-71 344 177)"/><ellipse cx="317" cy="168" rx="7" ry="3.2" transform="rotate(-155 317 168)"/><ellipse cx="317" cy="172" rx="7" ry="3.2" transform="rotate(-199 317 172)"/><ellipse cx="319" cy="165" rx="7" ry="3.2" transform="rotate(-128 319 165)"/><ellipse cx="330" cy="157" rx="7" ry="3.2" transform="rotate(-145 330 157)"/><ellipse cx="346" cy="150" rx="7" ry="3.2" transform="rotate(-126 346 150)"/><ellipse cx="351" cy="149" rx="7" ry="3.2" transform="rotate(-70 351 149)"/><ellipse cx="347" cy="149" rx="7" ry="3.2" transform="rotate(-113 347 149)"/><ellipse cx="364" cy="156" rx="7" ry="3.2" transform="rotate(-94 364 156)"/><ellipse cx="367" cy="165" rx="7" ry="3.2" transform="rotate(-155 367 165)"/><ellipse cx="393" cy="167" rx="7" ry="3.2" transform="rotate(-27 393 167)"/><ellipse cx="407" cy="181" rx="7" ry="3.2" transform="rotate(-72 407 181)"/><ellipse cx="410" cy="184" rx="7" ry="3.2" transform="rotate(-25 410 184)"/><ellipse cx="408" cy="181" rx="7" ry="3.2" transform="rotate(-62 408 181)"/><ellipse cx="413" cy="202" rx="7" ry="3.2" transform="rotate(38 413 202)"/><ellipse cx="414" cy="200" rx="7" ry="3.2" transform="rotate(15 414 200)"/><ellipse cx="272" cy="248" rx="7" ry="3.2" transform="rotate(-164 272 248)"/><ellipse cx="274" cy="254" rx="7" ry="3.2" transform="rotate(-221 274 254)"/><ellipse cx="270" cy="243" rx="7" ry="3.2" transform="rotate(-188 270 243)"/><ellipse cx="270" cy="243" rx="7" ry="3.2" transform="rotate(-194 270 243)"/><ellipse cx="270" cy="242" rx="7" ry="3.2" transform="rotate(-185 270 242)"/><ellipse cx="273" cy="237" rx="7" ry="3.2" transform="rotate(-216 273 237)"/><ellipse cx="278" cy="219" rx="7" ry="3.2" transform="rotate(-143 278 219)"/><ellipse cx="279" cy="218" rx="7" ry="3.2" transform="rotate(-128 279 218)"/><ellipse cx="282" cy="217" rx="7" ry="3.2" transform="rotate(-96 282 217)"/><ellipse cx="281" cy="207" rx="7" ry="3.2" transform="rotate(-126 281 207)"/><ellipse cx="279" cy="210" rx="7" ry="3.2" transform="rotate(-160 279 210)"/><ellipse cx="280" cy="208" rx="7" ry="3.2" transform="rotate(-134 280 208)"/><ellipse cx="286" cy="199" rx="7" ry="3.2" transform="rotate(-163 286 199)"/><ellipse cx="312" cy="186" rx="7" ry="3.2" transform="rotate(-57 312 186)"/><ellipse cx="303" cy="188" rx="7" ry="3.2" transform="rotate(-153 303 188)"/><ellipse cx="324" cy="189" rx="7" ry="3.2" transform="rotate(-17 324 189)"/><ellipse cx="317" cy="185" rx="7" ry="3.2" transform="rotate(-103 317 185)"/><ellipse cx="323" cy="187" rx="7" ry="3.2" transform="rotate(-37 323 187)"/><ellipse cx="321" cy="188" rx="7" ry="3.2" transform="rotate(-207 321 188)"/><ellipse cx="322" cy="182" rx="7" ry="3.2" transform="rotate(-136 322 182)"/><ellipse cx="323" cy="181" rx="7" ry="3.2" transform="rotate(-126 323 181)"/><ellipse cx="331" cy="173" rx="7" ry="3.2" transform="rotate(-143 331 173)"/><ellipse cx="351" cy="168" rx="7" ry="3.2" transform="rotate(-97 351 168)"/><ellipse cx="366" cy="172" rx="7" ry="3.2" transform="rotate(-27 366 172)"/><ellipse cx="363" cy="169" rx="7" ry="3.2" transform="rotate(-71 363 169)"/><ellipse cx="364" cy="170" rx="7" ry="3.2" transform="rotate(-60 364 170)"/><ellipse cx="347" cy="176" rx="7" ry="3.2" transform="rotate(-180 347 176)"/><ellipse cx="347" cy="176" rx="7" ry="3.2" transform="rotate(-180 347 176)"/><ellipse cx="374" cy="172" rx="7" ry="3.2" transform="rotate(-17 374 172)"/><ellipse cx="369" cy="168" rx="7" ry="3.2" transform="rotate(-84 369 168)"/><ellipse cx="388" cy="173" rx="7" ry="3.2" transform="rotate(-30 388 173)"/><ellipse cx="382" cy="171" rx="7" ry="3.2" transform="rotate(-102 382 171)"/><ellipse cx="388" cy="173" rx="7" ry="3.2" transform="rotate(-33 388 173)"/><ellipse cx="399" cy="186" rx="7" ry="3.2" transform="rotate(7 399 186)"/><ellipse cx="398" cy="184" rx="7" ry="3.2" transform="rotate(-13 398 184)"/><ellipse cx="313" cy="188" rx="7" ry="3.2" transform="rotate(-153 313 188)"/><ellipse cx="321" cy="177" rx="7" ry="3.2" transform="rotate(-104 321 177)"/><ellipse cx="317" cy="180" rx="7" ry="3.2" transform="rotate(-152 317 180)"/><ellipse cx="336" cy="162" rx="7" ry="3.2" transform="rotate(-80 336 162)"/><ellipse cx="329" cy="166" rx="7" ry="3.2" transform="rotate(-157 329 166)"/><ellipse cx="349" cy="161" rx="7" ry="3.2" transform="rotate(-41 349 161)"/><ellipse cx="344" cy="159" rx="7" ry="3.2" transform="rotate(-96 344 159)"/><ellipse cx="343" cy="165" rx="7" ry="3.2" transform="rotate(-108 343 165)"/><ellipse cx="339" cy="172" rx="7" ry="3.2" transform="rotate(-187 339 172)"/><ellipse cx="356" cy="154" rx="7" ry="3.2" transform="rotate(-100 356 154)"/><ellipse cx="354" cy="156" rx="7" ry="3.2" transform="rotate(-128 354 156)"/><ellipse cx="386" cy="161" rx="7" ry="3.2" transform="rotate(-81 386 161)"/><ellipse cx="389" cy="163" rx="7" ry="3.2" transform="rotate(-48 389 163)"/><ellipse cx="397" cy="179" rx="7" ry="3.2" transform="rotate(31 397 179)"/><ellipse cx="396" cy="171" rx="7" ry="3.2" transform="rotate(-51 396 171)"/><ellipse cx="335" cy="186" rx="7" ry="3.2" transform="rotate(-194 335 186)"/><ellipse cx="350" cy="171" rx="7" ry="3.2" transform="rotate(-91 350 171)"/><ellipse cx="354" cy="170" rx="7" ry="3.2" transform="rotate(-146 354 170)"/><ellipse cx="355" cy="169" rx="7" ry="3.2" transform="rotate(-128 355 169)"/><ellipse cx="376" cy="169" rx="7" ry="3.2" transform="rotate(-39 376 169)"/><ellipse cx="374" cy="168" rx="7" ry="3.2" transform="rotate(-58 374 168)"/><ellipse cx="377" cy="172" rx="7" ry="3.2" transform="rotate(-8 377 172)"/><ellipse cx="361" cy="164" rx="7" ry="3.2" transform="rotate(-99 361 164)"/><ellipse cx="370" cy="161" rx="7" ry="3.2" transform="rotate(-130 370 161)"/><ellipse cx="374" cy="160" rx="7" ry="3.2" transform="rotate(-85 374 160)"/><ellipse cx="378" cy="163" rx="7" ry="3.2" transform="rotate(-35 378 163)"/><ellipse cx="386" cy="162" rx="7" ry="3.2" transform="rotate(-133 386 162)"/><ellipse cx="406" cy="173" rx="7" ry="3.2" transform="rotate(-45 406 173)"/><ellipse cx="405" cy="172" rx="7" ry="3.2" transform="rotate(-55 405 172)"/><ellipse cx="407" cy="173" rx="7" ry="3.2" transform="rotate(-36 407 173)"/><ellipse cx="357" cy="175" rx="7" ry="3.2" transform="rotate(-134 357 175)"/><ellipse cx="357" cy="175" rx="7" ry="3.2" transform="rotate(-133 357 175)"/><ellipse cx="375" cy="170" rx="7" ry="3.2" transform="rotate(-34 375 170)"/><ellipse cx="367" cy="169" rx="7" ry="3.2" transform="rotate(-131 367 169)"/><ellipse cx="370" cy="167" rx="7" ry="3.2" transform="rotate(-95 370 167)"/><ellipse cx="383" cy="166" rx="7" ry="3.2" transform="rotate(-62 383 166)"/><ellipse cx="383" cy="166" rx="7" ry="3.2" transform="rotate(-58 383 166)"/><ellipse cx="395" cy="169" rx="7" ry="3.2" transform="rotate(-69 395 169)"/><ellipse cx="396" cy="169" rx="7" ry="3.2" transform="rotate(-67 396 169)"/><ellipse cx="398" cy="171" rx="7" ry="3.2" transform="rotate(-32 398 171)"/><ellipse cx="394" cy="160" rx="7" ry="3.2" transform="rotate(-100 394 160)"/><ellipse cx="398" cy="161" rx="7" ry="3.2" transform="rotate(-61 398 161)"/><ellipse cx="413" cy="166" rx="7" ry="3.2" transform="rotate(-7 413 166)"/><ellipse cx="408" cy="161" rx="7" ry="3.2" transform="rotate(-90 408 161)"/><ellipse cx="420" cy="174" rx="7" ry="3.2" transform="rotate(-85 420 174)"/><ellipse cx="422" cy="175" rx="7" ry="3.2" transform="rotate(-56 422 175)"/><ellipse cx="427" cy="184" rx="7" ry="3.2" transform="rotate(-45 427 184)"/><ellipse cx="429" cy="187" rx="7" ry="3.2" transform="rotate(-10 429 187)"/><ellipse cx="429" cy="188" rx="7" ry="3.2" transform="rotate(-4 429 188)"/><ellipse cx="353" cy="205" rx="7" ry="3.2" transform="rotate(-240 353 205)"/><ellipse cx="350" cy="197" rx="7" ry="3.2" transform="rotate(-149 350 197)"/><ellipse cx="356" cy="184" rx="7" ry="3.2" transform="rotate(-148 356 184)"/><ellipse cx="370" cy="173" rx="7" ry="3.2" transform="rotate(-124 370 173)"/><ellipse cx="367" cy="177" rx="7" ry="3.2" transform="rotate(-170 367 177)"/><ellipse cx="387" cy="171" rx="7" ry="3.2" transform="rotate(-78 387 171)"/><ellipse cx="391" cy="175" rx="7" ry="3.2" transform="rotate(-21 391 175)"/><ellipse cx="391" cy="174" rx="7" ry="3.2" transform="rotate(-26 391 174)"/><ellipse cx="395" cy="169" rx="7" ry="3.2" transform="rotate(-121 395 169)"/><ellipse cx="397" cy="168" rx="7" ry="3.2" transform="rotate(-93 397 168)"/><ellipse cx="416" cy="169" rx="7" ry="3.2" transform="rotate(-51 416 169)"/><ellipse cx="428" cy="174" rx="7" ry="3.2" transform="rotate(-72 428 174)"/><ellipse cx="438" cy="188" rx="7" ry="3.2" transform="rotate(7 438 188)"/><ellipse cx="436" cy="182" rx="7" ry="3.2" transform="rotate(-49 436 182)"/><ellipse cx="433" cy="186" rx="7" ry="3.2" transform="rotate(-65 433 186)"/><ellipse cx="441" cy="187" rx="7" ry="3.2" transform="rotate(-73 441 187)"/><ellipse cx="440" cy="187" rx="7" ry="3.2" transform="rotate(-89 440 187)"/><ellipse cx="459" cy="198" rx="7" ry="3.2" transform="rotate(-47 459 198)"/><ellipse cx="467" cy="213" rx="7" ry="3.2" transform="rotate(9 467 213)"/><ellipse cx="476" cy="225" rx="7" ry="3.2" transform="rotate(-15 476 225)"/><ellipse cx="477" cy="244" rx="7" ry="3.2" transform="rotate(66 477 244)"/><ellipse cx="480" cy="236" rx="7" ry="3.2" transform="rotate(-29 480 236)"/><ellipse cx="479" cy="253" rx="7" ry="3.2" transform="rotate(7 479 253)"/><ellipse cx="465" cy="269" rx="7" ry="3.2" transform="rotate(107 465 269)"/><ellipse cx="467" cy="269" rx="7" ry="3.2" transform="rotate(84 467 269)"/><ellipse cx="466" cy="269" rx="7" ry="3.2" transform="rotate(97 466 269)"/><ellipse cx="374" cy="204" rx="7" ry="3.2" transform="rotate(-141 374 204)"/><ellipse cx="381" cy="191" rx="7" ry="3.2" transform="rotate(-126 381 191)"/><ellipse cx="379" cy="194" rx="7" ry="3.2" transform="rotate(-163 379 194)"/><ellipse cx="385" cy="190" rx="7" ry="3.2" transform="rotate(-82 385 190)"/><ellipse cx="395" cy="184" rx="7" ry="3.2" transform="rotate(-135 395 184)"/><ellipse cx="398" cy="182" rx="7" ry="3.2" transform="rotate(-99 398 182)"/><ellipse cx="414" cy="183" rx="7" ry="3.2" transform="rotate(-34 414 183)"/><ellipse cx="411" cy="181" rx="7" ry="3.2" transform="rotate(-64 411 181)"/><ellipse cx="410" cy="180" rx="7" ry="3.2" transform="rotate(-81 410 180)"/><ellipse cx="406" cy="183" rx="7" ry="3.2" transform="rotate(-167 406 183)"/><ellipse cx="426" cy="176" rx="7" ry="3.2" transform="rotate(-40 426 176)"/><ellipse cx="426" cy="177" rx="7" ry="3.2" transform="rotate(-33 426 177)"/><ellipse cx="444" cy="175" rx="7" ry="3.2" transform="rotate(-84 444 175)"/><ellipse cx="458" cy="186" rx="7" ry="3.2" transform="rotate(-35 458 186)"/><ellipse cx="405" cy="176" rx="7" ry="3.2" transform="rotate(-110 405 176)"/><ellipse cx="402" cy="179" rx="7" ry="3.2" transform="rotate(-161 402 179)"/><ellipse cx="410" cy="169" rx="7" ry="3.2" transform="rotate(-147 410 169)"/><ellipse cx="415" cy="167" rx="7" ry="3.2" transform="rotate(-92 415 167)"/><ellipse cx="411" cy="168" rx="7" ry="3.2" transform="rotate(-132 411 168)"/><ellipse cx="430" cy="166" rx="7" ry="3.2" transform="rotate(-90 430 166)"/><ellipse cx="424" cy="170" rx="7" ry="3.2" transform="rotate(-166 424 170)"/><ellipse cx="445" cy="168" rx="7" ry="3.2" transform="rotate(-57 445 168)"/><ellipse cx="445" cy="168" rx="7" ry="3.2" transform="rotate(-65 445 168)"/><ellipse cx="426" cy="175" rx="7" ry="3.2" transform="rotate(-179 426 175)"/><ellipse cx="432" cy="169" rx="7" ry="3.2" transform="rotate(-86 432 169)"/><ellipse cx="433" cy="169" rx="7" ry="3.2" transform="rotate(-76 433 169)"/><ellipse cx="452" cy="171" rx="7" ry="3.2" transform="rotate(-35 452 171)"/><ellipse cx="467" cy="178" rx="7" ry="3.2" transform="rotate(-30 467 178)"/><ellipse cx="475" cy="190" rx="7" ry="3.2" transform="rotate(13 475 190)"/><ellipse cx="474" cy="192" rx="7" ry="3.2" transform="rotate(38 474 192)"/><ellipse cx="471" cy="183" rx="7" ry="3.2" transform="rotate(-64 471 183)"/><ellipse cx="463" cy="179" rx="7" ry="3.2" transform="rotate(-74 463 179)"/><ellipse cx="461" cy="179" rx="7" ry="3.2" transform="rotate(-94 461 179)"/><ellipse cx="471" cy="184" rx="7" ry="3.2" transform="rotate(-87 471 184)"/><ellipse cx="473" cy="184" rx="7" ry="3.2" transform="rotate(-59 473 184)"/><ellipse cx="476" cy="188" rx="7" ry="3.2" transform="rotate(-13 476 188)"/><ellipse cx="478" cy="188" rx="7" ry="3.2" transform="rotate(-93 478 188)"/><ellipse cx="476" cy="188" rx="7" ry="3.2" transform="rotate(-112 476 188)"/><ellipse cx="488" cy="211" rx="7" ry="3.2" transform="rotate(46 488 211)"/><ellipse cx="489" cy="210" rx="7" ry="3.2" transform="rotate(37 489 210)"/><ellipse cx="488" cy="202" rx="7" ry="3.2" transform="rotate(-48 488 202)"/><ellipse cx="437" cy="179" rx="7" ry="3.2" transform="rotate(-71 437 179)"/><ellipse cx="430" cy="184" rx="7" ry="3.2" transform="rotate(-167 430 184)"/><ellipse cx="433" cy="179" rx="7" ry="3.2" transform="rotate(-112 433 179)"/><ellipse cx="445" cy="177" rx="7" ry="3.2" transform="rotate(-99 445 177)"/><ellipse cx="447" cy="177" rx="7" ry="3.2" transform="rotate(-88 447 177)"/><ellipse cx="450" cy="178" rx="7" ry="3.2" transform="rotate(-57 450 178)"/><ellipse cx="468" cy="180" rx="7" ry="3.2" transform="rotate(-79 468 180)"/><ellipse cx="468" cy="180" rx="7" ry="3.2" transform="rotate(-83 468 180)"/><ellipse cx="480" cy="195" rx="7" ry="3.2" transform="rotate(18 480 195)"/><ellipse cx="480" cy="190" rx="7" ry="3.2" transform="rotate(-27 480 190)"/><ellipse cx="479" cy="189" rx="7" ry="3.2" transform="rotate(-35 479 189)"/><ellipse cx="475" cy="199" rx="7" ry="3.2" transform="rotate(-48 475 199)"/><ellipse cx="484" cy="203" rx="7" ry="3.2" transform="rotate(-68 484 203)"/><ellipse cx="495" cy="224" rx="7" ry="3.2" transform="rotate(15 495 224)"/><ellipse cx="495" cy="232" rx="7" ry="3.2" transform="rotate(-7 495 232)"/><ellipse cx="494" cy="230" rx="7" ry="3.2" transform="rotate(-29 494 230)"/><ellipse cx="399" cy="183" rx="7" ry="3.2" transform="rotate(-195 399 183)"/><ellipse cx="399" cy="182" rx="7" ry="3.2" transform="rotate(-188 399 182)"/><ellipse cx="410" cy="171" rx="7" ry="3.2" transform="rotate(-156 410 171)"/><ellipse cx="419" cy="169" rx="7" ry="3.2" transform="rotate(-51 419 169)"/><ellipse cx="421" cy="167" rx="7" ry="3.2" transform="rotate(-95 421 167)"/><ellipse cx="444" cy="166" rx="7" ry="3.2" transform="rotate(-51 444 166)"/><ellipse cx="444" cy="166" rx="7" ry="3.2" transform="rotate(-40 444 166)"/><ellipse cx="439" cy="164" rx="7" ry="3.2" transform="rotate(-99 439 164)"/><ellipse cx="422" cy="169" rx="7" ry="3.2" transform="rotate(-120 422 169)"/><ellipse cx="424" cy="169" rx="7" ry="3.2" transform="rotate(-102 424 169)"/><ellipse cx="423" cy="169" rx="7" ry="3.2" transform="rotate(-114 423 169)"/><ellipse cx="442" cy="165" rx="7" ry="3.2" transform="rotate(-56 442 165)"/><ellipse cx="437" cy="164" rx="7" ry="3.2" transform="rotate(-103 437 164)"/><ellipse cx="454" cy="167" rx="7" ry="3.2" transform="rotate(-129 454 167)"/><ellipse cx="462" cy="168" rx="7" ry="3.2" transform="rotate(-43 462 168)"/><ellipse cx="475" cy="181" rx="7" ry="3.2" transform="rotate(19 475 181)"/><ellipse cx="458" cy="170" rx="7" ry="3.2" transform="rotate(-96 458 170)"/><ellipse cx="452" cy="174" rx="7" ry="3.2" transform="rotate(-164 452 174)"/><ellipse cx="455" cy="170" rx="7" ry="3.2" transform="rotate(-123 455 170)"/><ellipse cx="472" cy="170" rx="7" ry="3.2" transform="rotate(-77 472 170)"/><ellipse cx="476" cy="173" rx="7" ry="3.2" transform="rotate(-22 476 173)"/><ellipse cx="491" cy="186" rx="7" ry="3.2" transform="rotate(-93 491 186)"/><ellipse cx="497" cy="189" rx="7" ry="3.2" transform="rotate(-29 497 189)"/><ellipse cx="503" cy="205" rx="7" ry="3.2" transform="rotate(23 503 205)"/><ellipse cx="439" cy="191" rx="7" ry="3.2" transform="rotate(-150 439 191)"/><ellipse cx="441" cy="189" rx="7" ry="3.2" transform="rotate(-121 441 189)"/><ellipse cx="438" cy="193" rx="7" ry="3.2" transform="rotate(-171 438 193)"/><ellipse cx="458" cy="185" rx="7" ry="3.2" transform="rotate(-68 458 185)"/><ellipse cx="462" cy="182" rx="7" ry="3.2" transform="rotate(-66 462 182)"/><ellipse cx="461" cy="182" rx="7" ry="3.2" transform="rotate(-75 461 182)"/><ellipse cx="461" cy="182" rx="7" ry="3.2" transform="rotate(-70 461 182)"/><ellipse cx="477" cy="193" rx="7" ry="3.2" transform="rotate(9 477 193)"/><ellipse cx="477" cy="192" rx="7" ry="3.2" transform="rotate(3 477 192)"/><ellipse cx="472" cy="188" rx="7" ry="3.2" transform="rotate(-106 472 188)"/><ellipse cx="489" cy="192" rx="7" ry="3.2" transform="rotate(-58 489 192)"/><ellipse cx="485" cy="191" rx="7" ry="3.2" transform="rotate(-99 485 191)"/><ellipse cx="487" cy="191" rx="7" ry="3.2" transform="rotate(-81 487 191)"/><ellipse cx="502" cy="205" rx="7" ry="3.2" transform="rotate(-47 502 205)"/><ellipse cx="501" cy="204" rx="7" ry="3.2" transform="rotate(-61 501 204)"/><ellipse cx="503" cy="206" rx="7" ry="3.2" transform="rotate(-37 503 206)"/><ellipse cx="508" cy="225" rx="7" ry="3.2" transform="rotate(-6 508 225)"/><ellipse cx="480" cy="197" rx="7" ry="3.2" transform="rotate(-67 480 197)"/><ellipse cx="473" cy="198" rx="7" ry="3.2" transform="rotate(-135 473 198)"/><ellipse cx="475" cy="197" rx="7" ry="3.2" transform="rotate(-117 475 197)"/><ellipse cx="497" cy="202" rx="7" ry="3.2" transform="rotate(-2 497 202)"/><ellipse cx="497" cy="201" rx="7" ry="3.2" transform="rotate(-8 497 201)"/><ellipse cx="489" cy="196" rx="7" ry="3.2" transform="rotate(-103 489 196)"/><ellipse cx="509" cy="212" rx="7" ry="3.2" transform="rotate(-56 509 212)"/><ellipse cx="509" cy="212" rx="7" ry="3.2" transform="rotate(-54 509 212)"/><ellipse cx="505" cy="211" rx="7" ry="3.2" transform="rotate(-100 505 211)"/><ellipse cx="514" cy="227" rx="7" ry="3.2" transform="rotate(-9 514 227)"/><ellipse cx="513" cy="233" rx="7" ry="3.2" transform="rotate(47 513 233)"/><ellipse cx="514" cy="232" rx="7" ry="3.2" transform="rotate(31 514 232)"/><ellipse cx="514" cy="230" rx="7" ry="3.2" transform="rotate(-7 514 230)"/><ellipse cx="510" cy="225" rx="7" ry="3.2" transform="rotate(-75 510 225)"/><ellipse cx="520" cy="241" rx="7" ry="3.2" transform="rotate(23 520 241)"/><ellipse cx="518" cy="234" rx="7" ry="3.2" transform="rotate(-58 518 234)"/><ellipse cx="519" cy="235" rx="7" ry="3.2" transform="rotate(-43 519 235)"/><ellipse cx="523" cy="256" rx="7" ry="3.2" transform="rotate(8 523 256)"/><ellipse cx="522" cy="253" rx="7" ry="3.2" transform="rotate(-24 522 253)"/><ellipse cx="510" cy="273" rx="7" ry="3.2" transform="rotate(110 510 273)"/><ellipse cx="511" cy="274" rx="7" ry="3.2" transform="rotate(92 511 274)"/><ellipse cx="429" cy="199" rx="7" ry="3.2" transform="rotate(-195 429 199)"/><ellipse cx="447" cy="183" rx="7" ry="3.2" transform="rotate(-79 447 183)"/><ellipse cx="448" cy="183" rx="7" ry="3.2" transform="rotate(-65 448 183)"/><ellipse cx="466" cy="182" rx="7" ry="3.2" transform="rotate(-132 466 182)"/><ellipse cx="466" cy="182" rx="7" ry="3.2" transform="rotate(-132 466 182)"/><ellipse cx="468" cy="181" rx="7" ry="3.2" transform="rotate(-110 468 181)"/><ellipse cx="485" cy="189" rx="7" ry="3.2" transform="rotate(-70 485 189)"/><ellipse cx="479" cy="193" rx="7" ry="3.2" transform="rotate(-88 479 193)"/><ellipse cx="476" cy="194" rx="7" ry="3.2" transform="rotate(-123 476 194)"/><ellipse cx="500" cy="204" rx="7" ry="3.2" transform="rotate(-4 500 204)"/><ellipse cx="504" cy="206" rx="7" ry="3.2" transform="rotate(-47 504 206)"/><ellipse cx="506" cy="209" rx="7" ry="3.2" transform="rotate(-17 506 209)"/><ellipse cx="511" cy="220" rx="7" ry="3.2" transform="rotate(-16 511 220)"/><ellipse cx="511" cy="225" rx="7" ry="3.2" transform="rotate(26 511 225)"/><ellipse cx="500" cy="221" rx="7" ry="3.2" transform="rotate(-137 500 221)"/><ellipse cx="518" cy="224" rx="7" ry="3.2" transform="rotate(-90 518 224)"/><ellipse cx="531" cy="239" rx="7" ry="3.2" transform="rotate(-84 531 239)"/><ellipse cx="537" cy="244" rx="7" ry="3.2" transform="rotate(-5 537 244)"/><ellipse cx="538" cy="257" rx="7" ry="3.2" transform="rotate(-3 538 257)"/><ellipse cx="537" cy="255" rx="7" ry="3.2" transform="rotate(-24 537 255)"/><ellipse cx="537" cy="255" rx="7" ry="3.2" transform="rotate(-21 537 255)"/><ellipse cx="535" cy="253" rx="7" ry="3.2" transform="rotate(-100 535 253)"/><ellipse cx="541" cy="255" rx="7" ry="3.2" transform="rotate(-41 541 255)"/><ellipse cx="545" cy="269" rx="7" ry="3.2" transform="rotate(-22 545 269)"/><ellipse cx="540" cy="287" rx="7" ry="3.2" transform="rotate(33 540 287)"/><ellipse cx="540" cy="285" rx="7" ry="3.2" transform="rotate(5 540 285)"/><ellipse cx="540" cy="284" rx="7" ry="3.2" transform="rotate(-3 540 284)"/><ellipse cx="526" cy="304" rx="7" ry="3.2" transform="rotate(99 526 304)"/><ellipse cx="532" cy="302" rx="7" ry="3.2" transform="rotate(40 532 302)"/><ellipse cx="533" cy="299" rx="7" ry="3.2" transform="rotate(17 533 299)"/><ellipse cx="415" cy="220" rx="7" ry="3.2" transform="rotate(-112 415 220)"/><ellipse cx="426" cy="213" rx="7" ry="3.2" transform="rotate(-66 426 213)"/><ellipse cx="426" cy="203" rx="7" ry="3.2" transform="rotate(-116 426 203)"/><ellipse cx="425" cy="204" rx="7" ry="3.2" transform="rotate(-125 425 204)"/><ellipse cx="429" cy="203" rx="7" ry="3.2" transform="rotate(-90 429 203)"/><ellipse cx="442" cy="200" rx="7" ry="3.2" transform="rotate(-119 442 200)"/><ellipse cx="438" cy="207" rx="7" ry="3.2" transform="rotate(-108 438 207)"/><ellipse cx="458" cy="204" rx="7" ry="3.2" transform="rotate(-31 458 204)"/><ellipse cx="454" cy="202" rx="7" ry="3.2" transform="rotate(-79 454 202)"/><ellipse cx="457" cy="204" rx="7" ry="3.2" transform="rotate(-42 457 204)"/><ellipse cx="477" cy="204" rx="7" ry="3.2" transform="rotate(-30 477 204)"/><ellipse cx="468" cy="203" rx="7" ry="3.2" transform="rotate(-137 468 203)"/><ellipse cx="486" cy="208" rx="7" ry="3.2" transform="rotate(-7 486 208)"/><ellipse cx="486" cy="207" rx="7" ry="3.2" transform="rotate(-16 486 207)"/><ellipse cx="485" cy="206" rx="7" ry="3.2" transform="rotate(-27 485 206)"/><ellipse cx="468" cy="203" rx="7" ry="3.2" transform="rotate(-104 468 203)"/><ellipse cx="485" cy="206" rx="7" ry="3.2" transform="rotate(-46 485 206)"/><ellipse cx="486" cy="209" rx="7" ry="3.2" transform="rotate(-14 486 209)"/><ellipse cx="496" cy="210" rx="7" ry="3.2" transform="rotate(-52 496 210)"/><ellipse cx="492" cy="209" rx="7" ry="3.2" transform="rotate(-98 492 209)"/><ellipse cx="495" cy="209" rx="7" ry="3.2" transform="rotate(-68 495 209)"/><ellipse cx="504" cy="219" rx="7" ry="3.2" transform="rotate(-65 504 219)"/><ellipse cx="501" cy="224" rx="7" ry="3.2" transform="rotate(-132 501 224)"/><ellipse cx="523" cy="223" rx="7" ry="3.2" transform="rotate(-68 523 223)"/><ellipse cx="543" cy="239" rx="7" ry="3.2" transform="rotate(-0 543 239)"/><ellipse cx="540" cy="234" rx="7" ry="3.2" transform="rotate(-61 540 234)"/><ellipse cx="546" cy="253" rx="7" ry="3.2" transform="rotate(47 546 253)"/><ellipse cx="547" cy="253" rx="7" ry="3.2" transform="rotate(44 547 253)"/><ellipse cx="537" cy="234" rx="7" ry="3.2" transform="rotate(-90 537 234)"/><ellipse cx="541" cy="235" rx="7" ry="3.2" transform="rotate(-49 541 235)"/><ellipse cx="552" cy="253" rx="7" ry="3.2" transform="rotate(12 552 253)"/><ellipse cx="558" cy="267" rx="7" ry="3.2" transform="rotate(6 558 267)"/><ellipse cx="558" cy="264" rx="7" ry="3.2" transform="rotate(-21 558 264)"/><ellipse cx="549" cy="287" rx="7" ry="3.2" transform="rotate(92 549 287)"/><ellipse cx="562" cy="270" rx="7" ry="3.2" transform="rotate(-36 562 270)"/><ellipse cx="559" cy="268" rx="7" ry="3.2" transform="rotate(-67 559 268)"/><ellipse cx="564" cy="290" rx="7" ry="3.2" transform="rotate(13 564 290)"/><ellipse cx="564" cy="286" rx="7" ry="3.2" transform="rotate(-26 564 286)"/><ellipse cx="564" cy="287" rx="7" ry="3.2" transform="rotate(-14 564 287)"/><ellipse cx="562" cy="291" rx="7" ry="3.2" transform="rotate(-48 562 291)"/><ellipse cx="561" cy="291" rx="7" ry="3.2" transform="rotate(-52 561 291)"/><ellipse cx="564" cy="294" rx="7" ry="3.2" transform="rotate(-16 564 294)"/><ellipse cx="557" cy="312" rx="7" ry="3.2" transform="rotate(53 557 312)"/><ellipse cx="555" cy="313" rx="7" ry="3.2" transform="rotate(67 555 313)"/><ellipse cx="559" cy="309" rx="7" ry="3.2" transform="rotate(17 559 309)"/><ellipse cx="529" cy="282" rx="7" ry="3.2" transform="rotate(-137 529 282)"/><ellipse cx="537" cy="282" rx="7" ry="3.2" transform="rotate(-47 537 282)"/><ellipse cx="548" cy="286" rx="7" ry="3.2" transform="rotate(-47 548 286)"/><ellipse cx="544" cy="285" rx="7" ry="3.2" transform="rotate(-89 544 285)"/><ellipse cx="565" cy="303" rx="7" ry="3.2" transform="rotate(-29 565 303)"/><ellipse cx="560" cy="300" rx="7" ry="3.2" transform="rotate(-88 560 300)"/><ellipse cx="563" cy="301" rx="7" ry="3.2" transform="rotate(-58 563 301)"/><ellipse cx="566" cy="319" rx="7" ry="3.2" transform="rotate(-2 566 319)"/><ellipse cx="564" cy="322" rx="7" ry="3.2" transform="rotate(-44 564 322)"/><ellipse cx="567" cy="342" rx="7" ry="3.2" transform="rotate(24 567 342)"/><ellipse cx="564" cy="345" rx="7" ry="3.2" transform="rotate(72 564 345)"/><ellipse cx="566" cy="343" rx="7" ry="3.2" transform="rotate(40 566 343)"/><ellipse cx="563" cy="352" rx="7" ry="3.2" transform="rotate(38 563 352)"/><ellipse cx="563" cy="352" rx="7" ry="3.2" transform="rotate(37 563 352)"/><ellipse cx="558" cy="360" rx="7" ry="3.2" transform="rotate(11 558 360)"/><ellipse cx="560" cy="371" rx="7" ry="3.2" transform="rotate(23 560 371)"/><ellipse cx="560" cy="366" rx="7" ry="3.2" transform="rotate(-19 560 366)"/><ellipse cx="562" cy="383" rx="7" ry="3.2" transform="rotate(45 562 383)"/><ellipse cx="561" cy="383" rx="7" ry="3.2" transform="rotate(47 561 383)"/><ellipse cx="551" cy="405" rx="7" ry="3.2" transform="rotate(72 551 405)"/><ellipse cx="534" cy="413" rx="7" ry="3.2" transform="rotate(119 534 413)"/><ellipse cx="535" cy="413" rx="7" ry="3.2" transform="rotate(110 535 413)"/><ellipse cx="537" cy="414" rx="7" ry="3.2" transform="rotate(90 537 414)"/><ellipse cx="542" cy="411" rx="7" ry="3.2" transform="rotate(-3 542 411)"/><ellipse cx="542" cy="413" rx="7" ry="3.2" transform="rotate(16 542 413)"/><ellipse cx="541" cy="408" rx="7" ry="3.2" transform="rotate(-31 541 408)"/><ellipse cx="532" cy="422" rx="7" ry="3.2" transform="rotate(22 532 422)"/><ellipse cx="509" cy="427" rx="7" ry="3.2" transform="rotate(68 509 427)"/><ellipse cx="489" cy="421" rx="7" ry="3.2" transform="rotate(143 489 421)"/><ellipse cx="488" cy="417" rx="7" ry="3.2" transform="rotate(191 488 417)"/></g></g></g></svg>`} // ortada hayat ağacı (kökleri ve dallarıyla)
function destanHTML(){const L=lsGet('evu_destan',[]),nm=esc(profName());
 const line=e=>`<div class="dl"><p>Batur ${nm}, ${destanTarih(e.d)} ${String(e.t).replace(/ turda /g,' günde ')}</p>${e.s?`<span>${esc(e.s)}</span>`:''}</div>`;
 const PER=5,FIRST=3;const pages=[];let i=0;pages.push(L.slice(0,FIRST));i=FIRST;while(i<L.length){pages.push(L.slice(i,i+PER));i+=PER}
 const spreads=Math.max(1,Math.ceil(pages.length/2));let sp=Math.min(MS.dpage||0,spreads-1);MS.dpage=sp;
 const pg=k=>{const P=pages[k]||[];let h='';if(k===0)h+=`${dRing()}<div class="dtitle">Batur ${nm} Destanı</div><div class="dsub">Bu bitige Batur ${nm}'in yiğitlikleri yazılır.</div>`;
  if(k===0&&!L.length)h+=`<div class="dl empty"><p>Destanın henüz yazılmadı. Özel modlarda, senaryoda ve başarımlarda kazandıkça yiğitliklerin buraya işlenecek.</p></div>`;
  return h+P.map(line).join('')+`<div class="bfoot">sayfa ${k+1} / ${Math.max(1,pages.length)}</div>`};
 return `<div class="scr" style="gap:8px">${dtabsHTML()}<div class="book"><div class="bpages dst" key="d${sp}"><div class="bpg left">${pg(sp*2)}</div><div class="bpg right">${pages[sp*2+1]||sp*2+1<pages.length?pg(sp*2+1):'<div class="bfoot"></div>'}</div><div class="bspine"></div><div class="bhead dhd">Batur ${nm} Bitigi</div>
  ${sp>0?'<div class="rcorner l" data-act="m-dst-prev" title="Önceki sayfa">‹</div>':''}${sp<spreads-1?'<div class="rcorner r" data-act="m-dst-next" title="Sonraki sayfa">›</div>':''}</div></div>
  <div class="vbtns" style="width:240px"><button class="btn ghost" data-act="m-back">Geri</button></div></div>`}
/* ---------------- maç sonu: Zafer / Mağlubiyet ---------------- */
async function resultFx(kind,sub){
 const T={win:'ZAFER',lose:'MAĞLUBİYET',draw:'BERABERE'}[kind];
 const d=document.createElement('div');d.className='resfx '+kind;
 d.innerHTML=`<div class="rays"></div><div class="rline"></div><h1>${T.split('').map((ch,i)=>`<span style="animation-delay:${.08+i*.06}s">${ch}</span>`).join('')}</h1>${sub?`<div class="rsub">${esc(sub)}</div>`:''}`;
 $('#stage').appendChild(d);playSting(kind==='win'?'muzik_zafer':kind==='lose'?'muzik_yenilgi':null);
 if(kind==='win'){setTimeout(()=>{burst(d.querySelector('h1'),'spark',40)},450)}
 else if(kind==='draw')sfx.reveal();
 await rawSleep(2300);
 d.classList.add('out');await rawSleep(450);d.remove();
}
/* ---------------- kayıt dosyası ---------------- */
function exportSave(){const data={},ns=PNS();for(const raw of profRawKeys(ns)){const k=ns?'evu_'+raw.slice(4+ns.length):raw;data[k]=localStorage.getItem(k)}
 const blob=new Blob([JSON.stringify({game:'erlik-vs-ulgen',v:VERSION,date:new Date().toISOString(),data},null,1)],{type:'application/json'});
 const a=document.createElement('a');const d=new Date();a.download=`Erlik-vs-Ulgen-kayit-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;
 if(window.EVUAndroid){blob.text().then(s=>EVUAndroid.kaydet(a.download,s));sfx.chime?sfx.chime():sfx.click();return} // telefonda İndirilenler klasörüne
 a.href=URL.createObjectURL(blob);
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);sfx.chime?sfx.chime():sfx.click()}
function importSave(file){const fr=new FileReader();fr.onload=()=>{let j;try{j=JSON.parse(fr.result)}catch(e){j=null}
  if(!j||j.game!=='erlik-vs-ulgen'||!j.data){rbody().innerHTML=`<div style="text-align:center"><h2 class="gold">Dosya okunamadı</h2><p>Bu bir Erlik vs Ülgen kayıt dosyası değil.</p><button class="btn" data-act="close-rules">Tamam</button></div>`;$('#rules').classList.remove('hidden');return}
  IMPORT=j;rbody().innerHTML=`<div style="display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center;max-width:620px;margin:auto"><h2 class="gold">Kayıt yüklensin mi?</h2>
   <p>Dosya: v${j.v||'?'} · ${j.date?new Date(j.date).toLocaleString('tr-TR'):''}<br>Şu anki ilerlemen, başarımların ve ayarların bu dosyadakilerle <b>değiştirilecek</b>.</p>
   <div class="vbtns"><button class="btn red" data-act="imp-yes">Evet, yükle</button><button class="btn ghost" data-act="close-rules">Vazgeç</button></div></div>`;$('#rules').classList.remove('hidden')};fr.readAsText(file)}
let IMPORT=null;
function importApply(){if(!IMPORT)return;profRawKeys(PNS()).forEach(k=>_SR.call(_LS,k));
 for(const [k,v] of Object.entries(IMPORT.data))if(k.startsWith('evu_')&&!PROF_G.has(k)&&k!=='evu_profiles')try{localStorage.setItem(k,v)}catch(e){}
 location.reload()}
(()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.id='impfile';f.style.display='none';f.addEventListener('change',()=>{if(f.files[0])importSave(f.files[0]);f.value=''});document.body.appendChild(f)})();
/* ---------------- klavye kısayolları ---------------- */
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented)return; // başka bir dinleyici (ör. menü geri) zaten işledi
 // F11: tarayıcının değil oyunun tam ekranı (Esc oyunda kalabilsin diye)
 if(e.key==='F11'){e.preventDefault();try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}catch(err){}return}
 if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
 if(SPLASH&&!SPLASH.done)return;if(GD)return;
 const vis=x=>{const el=$(x);return el&&!el.classList.contains('hidden')};
 if(!vis('#rules')&&vis('#menu')&&CUR_SCR==='bitig'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();const b=document.querySelector(`[data-act=m-bitig-${e.key==='ArrowRight'?'next':'prev'}]`);if(b)b.click();return}
 if(vis('#rules')&&$('#rulesbody').classList.contains('rbook')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();showRules((RB.sp||0)+(e.key==='ArrowRight'?1:-1));return}
 if((e.key==='l'||e.key==='L')&&G&&!vis('#menu')&&!vis('#rules')){e.preventDefault();OPT.logShow=!OPT.logShow;saveOpt();applyLook();return}
 if(e.key==='Escape'){
  if(vis('#rules')&&$('#rulesbody').classList.contains('optmodal')){e.preventDefault();optAct('o-cancel');return}
  if(vis('#rules')){e.preventDefault();$('#rules').classList.add('hidden');$('#rulesbody').classList.remove('rbook');return}
  if(vis('#menu')&&CUR_SCR==='settings'){e.preventDefault();optAct('o-cancel');return}
  if(RP){e.preventDefault();rpClose();return}
  if(!vis('#menu')&&G){e.preventDefault();const b=document.querySelector('[data-act=menu]');if(b)b.click();return}
  if(vis('#menu')){const b=document.querySelector('#mscreen [data-act=m-back]');if(b){e.preventDefault();b.click()}}return}
 if(vis('#menu')||vis('#rules')||vis('#welcome'))return;
 if(vis('#end')){if(e.key===' '||e.key==='Enter'){const b=document.querySelector('#endbtns .btn');if(b){e.preventDefault();b.click()}}return}
 if(!G)return;
 {const d=/^Digit[1-9]$/.test(e.code||'')?+e.code.slice(5):/^[1-9]$/.test(e.key)?+e.key:0;if(d){const L=[...document.querySelectorAll('#pbot .fw .card[data-face="1"]')];const el=L[d-1];if(el){e.preventDefault();if(e.shiftKey&&UI.mode==='manage'&&waiter){const w=waiter;waiter=null;w({cid:el.dataset.cid,btn:'r'})}else el.click()}return}}
 if(e.key===' '||e.key==='Enter'){const nx=document.querySelector('#coach.on [data-act=tut-next]');if(nx){e.preventDefault();nx.click();return}
  const B=[...document.querySelectorAll('#actbar .btn:not([disabled])')];const b=B.find(x=>!x.classList.contains('ghost'))||B[0];if(b){e.preventDefault();b.click()}}
});
/* ---------------- ölçek ---------------- */
function fit(){const st=$('#stage');
 // telefonda sahne ekranın oranına göre genişler (16:9'dan dar olmaz): boşluk kenar şeritlerine değil oyuna gider
 STW=MOBIL?Math.max(1600,Math.min(2100,Math.round(900*innerWidth/Math.max(1,innerHeight)))):1600;
 st.style.width=STW+'px';const R=document.documentElement.style;R.setProperty('--stw',STW+'px');R.setProperty('--sd',(STW-1600)+'px');
 document.querySelectorAll('#stage canvas').forEach(c=>{if(c.height===900&&c.width!==STW)c.width=STW});
 let sx=Math.min(innerWidth/STW,innerHeight/900),sy=sx;if(OPT.fit==='fill'){sx=innerWidth/STW;sy=innerHeight/900}const t=`scale(${sx},${sy})`;st.style.transform=t;st.style.setProperty('--sc',t);
 if(MOBIL&&typeof scnFit==='function'&&CUR_SCR==='map')scnFit()}
addEventListener('resize',fit);fit();applyLook();
document.addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest('[data-desc]');const d=$('#cdesc');if(b&&d)d.textContent=b.dataset.desc});
document.addEventListener('fullscreenchange',()=>{try{if(document.fullscreenElement){if(navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{})}else if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock()}catch(e){}});
$('#ver').textContent=`v${VERSION.replace('-',' - ')}${ALLUNLOCK?' · test (tüm karakterler açık)':''}`;
bindGuide();splashStart();

global.__api={simulate,dailyOf,ABALL,ASYM_HP,LEG,MYTH,SCN_HERO_HP,PATHS,UNQ,godDeck,get G(){return G},CHARS,GODAB,GAB,TUNE,AB_CFG,scnCfg,ABIL,masterPool,VREQ,deckValid,abPool,specToCounts,DECK,aiMasterDeck,aiMasterAb,deckTypes,TLIM,setBoss:v=>{BOSS_DECK=v},runOf,get RUN(){return RUN},set RUN(v){RUN=v},shopBuy,shopGods,shopCards,shopAbs,newRun,PTS_CAP,baseUses,PRICE,runDeckSize,TUNE_SHOP,SCN_LUTUF,TALS,REV,evApply,evOptOk,canUpVal,canAddSp,spChoices,talOffer,runAbl,upValPrice,upSpPrice,scenarioProgress,setFast:v=>{FAST=v},evShopOffer,PROG:()=>PROG,runPut,FLOOR_RED,FLOOR_DIFF,SCN_OPP_HP};
/* Yalnız simülasyon: planDef'in (ve hardPlay'in) aynı sonucu veren hızlı kopyası. build.sh game.js'in sonuna ekler; EVU_YAVAS=1 ile kapanır.
   Doğrulama: node araclar/sim/hizli_dene.js */
const planDefEski=planDef;
{const PC={},perm=n=>{const r=[],f=(a,b)=>{if(!b.length)return void r.push(a);b.forEach((x,i)=>f(a.concat(x),b.slice(0,i).concat(b.slice(i+1))))};f([],[...Array(n).keys()]);return r};
 const ords=(a,b,c)=>{const k=a*100+b*10+c;if(PC[k])return PC[k];const r=[];for(const x of perm(a))for(const y of perm(b))for(const z of perm(c))r.push(Int8Array.from([...x,...y.map(i=>i+a),...z.map(i=>i+a+b)]));return PC[k]=r};
 const M_=8,V=new Float64Array(M_),B=new Float64Array(M_),H=new Float64Array(M_),F=new Int32Array(M_); // F: 1 hızlı 2 ağır 4 delici 8 kara alev 16 kor 32 mızrak 64 parça 128 çift
 const hizli=function(st,swords){
  const A=[],O=[],G_=[];for(const s of swords){if(UQ(s)==='agir')G_.push(s);else if(SP(s)==='pierce')A.push(s);else O.push(s)}
  const S=A.concat(O,G_),n=S.length;if(!n)return planDefEski(st,swords);
  for(let i=0;i<n;i++){const s=S[i],att=owner(s),u=UQ(s);const b=swordBonus(att,s);V[i]=s.v;B[i]=s.v+b;let d=s.v+b+(isRep(s)?REP_DMG:0);if(s.dbl)d=Math.floor(d*1.5);H[i]=d;
   F[i]=(isFast(s)?1:0)|(u==='agir'?2:0)|(u==='delici'?4:0)|(fl(att).karaalev?8:0)|(u==='kor'?16:0)|(u==='mizrak'?32:0)|(u==='parca'?64:0)|(s.dbl?128:0)}
  const hp=st.hp,ex0=!!st.ex,sv0=st.sv,raw0=st.raw,top0=st.top==null?-1:st.top,red0=st.red||0,ruz=!!st.ruz,kaya=!!st.kaya,dag=!!st.dag,shv=SHV,kmin=TUNE.korMin;
  let bc=Infinity,bd=0,bb=false,bi=-1,bm=0;const L=ords(A.length,O.length,G_.length),mm=1<<n;
  for(let q=0;q<L.length;q++){const ord=L[q];
   for(let m=0;m<mm;m++){if(m&&!ex0)break;
    let ex=ex0,sv=sv0,raw=raw0,top=top0,dmg=0,broke=false,ok=true,red=red0;
    for(let i=0;i<n;i++){const j=ord[i],f=F[j];let d;
     if((m>>i)&1){if(!ex||((f&1)&&!ruz)||((f&2)&&sv<=5)){ok=false;break}
      let e=sv;if(f&4)e=Math.floor(e/2);if(f&8)e=Math.floor(e/2);
      d=B[j]-e;if(d<0)d=0;if((f&16)&&d<kmin)d=kmin;if(f&128)d=Math.floor(d*1.5);
      const v=V[j],ob=top!==-1&&v>=top;
      if((f&32)&&raw>1){raw--;sv--}
      if((ob||(f&64))&&!dag){if(ob&&!(f&64)&&kaya&&raw-3>=3){raw-=3;sv-=3;top=v}else{ex=false;sv=0;raw=0;top=-1;broke=true}}else top=v;
     }else d=H[j];
     const r=red<d?red:d;red-=r;dmg+=d-r}
    if(!ok)continue;
    const fv=ex?raw*shv*(top===-1?1:Math.max(0,top-1)/9):0,cost=dmg-fv+(hp-dmg<=0?100:0);
    if(cost<bc){bc=cost;bd=dmg;bb=broke;bi=ord[0];bm=m&1}}}
  return{cost:bc,dmg:bd,broke:bb,first:{sword:S[bi],mode:bm?'shield':'health'}}};
 if(!process.env.EVU_YAVAS&&STRICT_ORDER)planDef=hizli;
 global.__hizli={eski:planDefEski,yeni:hizli};
}
 global.__setPlan=f=>{planDef=f};
/* evalPlay: aynı elin alt kümeleri art arda denenirken rakibin savunması ve kılıç üçlüleri bir kez hesaplanır (hardPlay ve legendManage içinde durum değişmez) */
const evalPlayEski=evalPlay,hardPlayEski=hardPlay,legendManageEski=legendManage;
{let K=null;
 const kur=p=>{const o=other(p);return{p,o,ds:defState(o),ohp:o.hp,ex:!!p.shield,sv:shieldVal(p),raw:shieldRaw(p),st:p.shield?p.shield.swords.map(c=>c.v):[],sb:M(p,'shieldBonus'),danger:p.hp<=12?1.5:p.hp<=20?1.2:1,
  comb:!!(p.shield&&p.shield.cards.length===1&&p.shield.cards[0].plus),hm:M(p,'healMult'),hb:M(p,'hammerBonus'),dh:p.hp<=12?1.5:p.hp<=22?1:.45,m:new Map()}};
 const hz=function(p,set){if(!K||K.p!==p)return evalPlayEski(p,set);const k=K;let sc=0,ex=k.ex,sv=k.sv,raw=k.raw,nst=k.st.length;const L=set.length,raw0=k.raw;let ns=0,key='';
  for(let i=0;i<L;i++){const c=set[i];if(c.type==='shield'){const v=c.v;
    if(!ex){sc+=v*1.6*k.danger;ex=true;sv=v+k.sb;raw=v}
    else if(raw+v<=SHIELD_MAX&&(c.plus||k.comb)&&raw===raw0){sc+=v*1.4*k.danger;sv+=v;raw+=v}
    else{sc+=((v+k.sb)-sv)*1.4*k.danger+(nst?2.5:0)-1;sv=v+k.sb;raw=v;if(nst)nst--}}
   else if(c.type==='sword'){ns++;key+=c.id+'|'}}
  for(let i=0;i<L;i++){const c=set[i];if(c.type==='heal'){const g=Math.min(Math.ceil(c.v*k.hm),p.maxHp-p.hp);sc+=g*k.dh-(g<c.v*.5?1.5:0)}}
  for(let i=0;i<L;i++){const c=set[i];if(c.type==='hammer'){const n=Math.min(c.v+k.hb,nst);sc+=n?n*2.2+(nst&&k.st[nst-1]<=4?1.5:0):-2;if(n>0)nst-=n}}
  if(ns){let r=k.m.get(key);if(!r){const pl=planDef(k.ds,set.filter(c=>c.type==='sword'));r=[pl.dmg+(pl.broke?4:0),pl.dmg>=k.ohp];k.m.set(key,r)}sc+=r[0];if(r[1])sc+=60}
  return sc-L*.15};
 const sar=f=>function(p){const K0=K;K=kur(p);try{return f(p)}finally{K=K0}};
 if(!process.env.EVU_YAVAS){evalPlay=hz;hardPlay=sar(hardPlayEski);legendManage=sar(legendManageEski)}
 let fN=0,fF=0;global.__evDene=()=>{evalPlay=(p,set)=>{const a=evalPlayEski(p,set),b=hz(p,set);fN++;if(Math.abs(a-b)>1e-9&&fF++<3)console.log('EV FARK',a,b,JSON.stringify([p.shield,set]));return a};return()=>[fN,fF]};
}
