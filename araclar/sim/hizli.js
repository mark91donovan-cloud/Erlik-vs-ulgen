/* Yalnız simülasyon: planDef'in (ve hardPlay'in) aynı sonucu veren hızlı kopyası. build.sh game.js'in sonuna ekler; EVU_YAVAS=1 ile kapanır.
   Doğrulama: node araclar/sim/hizli_dene.js */
const planDefEski=planDef;
{const PC={},perm=n=>{const r=[],f=(a,b)=>{if(!b.length)return void r.push(a);b.forEach((x,i)=>f(a.concat(x),b.slice(0,i).concat(b.slice(i+1))))};f([],[...Array(n).keys()]);return r};
 const ords=(a,b,c)=>{const k=a*100+b*10+c;if(PC[k])return PC[k];const r=[];for(const x of perm(a))for(const y of perm(b))for(const z of perm(c))r.push(Int8Array.from([...x,...y.map(i=>i+a),...z.map(i=>i+a+b)]));return PC[k]=r};
 const M_=8,V=new Float64Array(M_),B=new Float64Array(M_),H=new Float64Array(M_),F=new Int32Array(M_); // F: 1 hızlı 2 ağır 4 delici 8 kara alev 16 kor 32 mızrak 64 parça 128 çift
 const hizli=function(st,swords,tek){
  if(st.tug||tek)return planDefEski(st,swords,tek);const A=[],O=[],G_=[];for(const s of swords){if(UQ(s)==='agir')G_.push(s);else if(SP(s)==='pierce')A.push(s);else O.push(s)}
  const S=A.concat(O,G_),n=S.length;if(!n)return planDefEski(st,swords);
  for(let i=0;i<n;i++){const s=S[i],att=owner(s),u=UQ(s);const b=swordBonus(att,s);V[i]=s.v;B[i]=s.v+b;let d=s.v+b+(isRep(s)?REP_DMG:0);if(s.dbl)d=Math.floor(d*1.5);H[i]=d;
   F[i]=(isFast(s)?1:0)|(u==='agir'?2:0)|(u==='delici'?4:0)|(fl(att).karaalev?8:0)|(u==='kor'?16:0)|(u==='mizrak'?32:0)|(u==='parca'?64:0)|(s.dbl?128:0)}
  const hp=st.hp,ex0=!!st.ex,sv0=st.sv,raw0=st.raw,top0=st.top==null?-1:st.top,red0=st.red||0,ruz=!!st.ruz,kaya=!!st.kaya,dag=!!st.dag,shv=SHV,kmin=TUNE.korMin;
  let bc=Infinity,bd=0,bb=false,bi=-1,bm=0,bo=null;const L=ords(A.length,O.length,G_.length),mm=1<<n;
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
    if(cost<bc){bc=cost;bd=dmg;bb=broke;bi=ord[0];bm=m;bo=ord}}}
  return{cost:bc,dmg:bd,broke:bb,first:{sword:S[bi],mode:bm&1?'shield':'health'},m:bm,get ord(){return Array.from(bo,i=>S[i])}}};
 if(!process.env.EVU_YAVAS&&STRICT_ORDER)planDef=hizli;
 global.__hizli={eski:planDefEski,yeni:hizli};
}
 global.__setPlan=f=>{planDef=f};
/* evalPlay: aynı elin alt kümeleri art arda denenirken rakibin savunması ve kılıç üçlüleri bir kez hesaplanır (hardPlay ve legendManage içinde durum değişmez) */
const evalPlayEski=evalPlay,hardPlayEski=hardPlay,legendManageEski=legendManage;
{let K=null;
 const kur=p=>{const o=other(p);return{p,o,ds:defState(o),ohp:o.hp,ex:!!p.shield,sv:shieldVal(p),raw:shieldRaw(p),st:p.shield?p.shield.swords.map(c=>c.v):[],sb:M(p,'shieldBonus'),danger:p.hp<=12?1.5:p.hp<=20?1.2:1,
  comb:!!(p.shield&&p.shield.cards.length===1&&p.shield.cards[0].plus),hm:M(p,'healMult'),hb:M(p,'hammerBonus'),dh:p.hp<=12?1.5:p.hp<=22?1:.45,m:new Map()}};
 const hz=function(p,set){if(!K||K.p!==p||p.trap||p.tug||K.o.trap||K.o.tug||set.some(c=>c.type==='trap'||c.type==='banner'))return evalPlayEski(p,set);const k=K;let sc=0,ex=k.ex,sv=k.sv,raw=k.raw,nst=k.st.length;const L=set.length,raw0=k.raw;let ns=0,key='';
  for(let i=0;i<L;i++){const c=set[i];if(c.type==='shield'){const v=c.v;
    if(!ex){sc+=v*1.6*k.danger;ex=true;sv=v+k.sb;raw=v}
    else if(raw+v<=SHIELD_MAX&&(c.plus||k.comb)&&raw===raw0){sc+=v*1.4*k.danger;sv+=v;raw+=v}
    else{sc+=((v+k.sb)-sv)*1.4*k.danger+(nst?2.5:0)-1;sv=v+k.sb;raw=v;if(nst)nst--}}
   else if(c.type==='sword'){ns++;key+=c.id+'|'}}
  for(let i=0;i<L;i++){const c=set[i];if(c.type==='heal'){const g=Math.min(Math.ceil(c.v*k.hm),p.maxHp-p.hp);sc+=g*k.dh-(g<c.v*.5?1.5:0)}}
  for(let i=0;i<L;i++){const c=set[i];if(c.type==='hammer'){const n=Math.min(c.v+k.hb,nst);sc+=n?n*2.2+(nst&&k.st[nst-1]<=4?1.5:0):-2;if(n>0)nst-=n}}
  if(ns){let r=k.m.get(key);if(!r){const pl=planDef(k.ds,set.filter(c=>c.type==='sword'));r=[pl.dmg+(pl.broke?4:0),pl.dmg>=k.ohp];k.m.set(key,r)}sc+=r[0];if(r[1])sc+=60}
  return sc-L*.15};
 const sar=f=>function(p,x){const K0=K;K=kur(p);try{return f(p,x)}finally{K=K0}};
 if(!process.env.EVU_YAVAS){evalPlay=hz;hardPlay=sar(hardPlayEski);legendManage=sar(legendManageEski)}
 let fN=0,fF=0;global.__evDene=()=>{evalPlay=(p,set)=>{const a=evalPlayEski(p,set),b=hz(p,set);fN++;if(Math.abs(a-b)>1e-9&&fF++<3)console.log('EV FARK',a,b,JSON.stringify([p.shield,set]));return a};return()=>[fN,fF]};
}

global.__e=k=>eval(k); // sınamalar oyunun iç işlevlerine buradan erişir
