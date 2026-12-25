/* Boy otağı: 6 seviyeli çadır, tuval üstünde canlı 3B sahne. boyut.js içine gömülür (B3.otag).
   o: {l: seviye 0-5, sancak: boyun sancak tuvali, renk: {z,c,r} sancağın renkleri (yalnız süslemeler boyanır, keçe sabit), az: telefon (küçük doku), pr: piksel oranı, esya: {anahtar: seviye 1-3}, vitrin: çarşı resimleri (esyalar.js)}
   Kamera çadırın çevresinde döner, manzara (halka) yerinde durur: sürükle = dön, iki parmak / tekerlek = uzaklık (0,5x–1,6x) */
function otag(tuval,o){const X=THREE;let TAM=!o.hafif;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const cv=(w,h,f,k=o.az?.5:1)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);f(x,w,h);const t=new X.CanvasTexture(c);t.colorSpace=X.SRGBColorSpace;t.wrapS=t.wrapT=X.RepeatWrapping;t.anisotropy=8;return t};
const grain=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=rnd()<.5?`rgba(60,35,10,${a})`:`rgba(255,250,235,${a})`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*2)}};
function koc(x,cx,cy,s,col){x.save();x.translate(cx,cy);x.scale(s,s);x.strokeStyle=col;x.lineWidth=.17;x.lineCap='round';for(const d of[1,-1]){x.beginPath();x.moveTo(0,.95);x.lineTo(0,.1);x.bezierCurveTo(d*.05,-.75,d*.95,-.8,d*.92,-.1);x.bezierCurveTo(d*.88,.4,d*.38,.35,d*.45,-.02);x.stroke()}x.fillStyle=col;x.beginPath();x.moveTo(0,-1.05);x.lineTo(.17,-.8);x.lineTo(0,-.55);x.lineTo(-.17,-.8);x.fill();x.restore()}
const bak=(x,cx,cy,r,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.fill()};
function kusak(x,w,y,h,zem,mot,ikinci,tip){x.fillStyle=zem;x.fillRect(0,y,w,h);x.fillStyle=ikinci;x.fillRect(0,y,w,h*.09);x.fillRect(0,y+h*.91,w,h*.09);const n=Math.round(w/(h*1.15)),st=w/n;for(let i=0;i<n;i++){const cx=(i+.5)*st;if(tip==='koc'){koc(x,cx,y+h*.5,h*.31,mot);bak(x,i*st,y+h*.5,h*.11,ikinci)}else{bak(x,cx,y+h/2,h*.36,mot);bak(x,cx,y+h/2,h*.18,ikinci);bak(x,i*st,y+h/2,h*.13,ikinci)}}}
const kamis=(x,w,h)=>{x.fillStyle='#b98f4e';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4){x.fillStyle=`hsl(${34+rnd()*8},${42+rnd()*16}%,${38+rnd()*24}%)`;x.fillRect(i,0,3.4,h)}for(const y of[.12,.37,.62,.87]){x.fillStyle='#4a2f16';x.fillRect(0,h*y,w,4);for(let i=0;i<w;i+=16){x.fillStyle='#7a5226';x.fillRect(i,h*y-3,6,10)}}};
// süsleme renkleri: Z kuşak zemini, C kenar, R motif; K = keçe üstüne tek başına çizilen motif (açık renk sancakta koyusu seçilir)
const rk=o.renk||{z:'#8f2a1c',c:'#e8b84a',r:'#f0d9a0'},pl=c=>[1,3,5].reduce((a,i,n)=>a+parseInt(c.slice(i,i+2),16)*[.3,.6,.1][n],0),Z=rk.z,C=rk.c,R0=Math.abs(pl(rk.r)-pl(Z))>45?rk.r:Math.abs(pl(C)-pl(Z))>45?C:pl(Z)>120?'#2b2520':'#f3e2b0',K=[Z,C,rk.r,'#2b2520'].find(c=>pl(c)<165);
const ST=[
 {R:1.55,H:1.15,rh:.8},
 {R:1.8,H:1.25,rh:.95,duvar:(x,w,h)=>{kamis(x,w,h);kusak(x,w,h*.0,h*.14,Z,R0,C,'b')},cati:['#c9b68e',K],kapi:'#5a3418'},
 {R:2.05,H:1.35,rh:1.05,duvar:(x,w,h)=>{x.fillStyle='#e6dabd';x.fillRect(0,0,w,h);grain(x,w,h,9000,.07);kusak(x,w,0,h*.2,Z,R0,C,'koc');x.fillStyle='#b9a67c';for(const y of[.5,.74]){x.fillRect(0,h*y,w,7)}},cati:['#e9dfc6',K],kapi:K},
 {R:2.3,H:1.45,rh:1.2,duvar:(x,w,h)=>{x.fillStyle='#efe5cc';x.fillRect(0,0,w,h);grain(x,w,h,9000,.06);kusak(x,w,0,h*.2,Z,R0,C,'koc');for(let i=0;i<18;i++)koc(x,(i+.5)*w/18,h*.54,h*.2,K);kusak(x,w,h*.82,h*.18,Z,R0,C,'b')},cati:['#f0e8d2',K],kapi:K},
 {R:2.55,H:1.55,rh:1.35,duvar:(x,w,h)=>{x.fillStyle='#f4ecd8';x.fillRect(0,0,w,h);grain(x,w,h,8000,.05);kusak(x,w,h*.02,h*.17,C,Z,R0,'b');kusak(x,w,h*.33,h*.36,Z,R0,C,'koc');kusak(x,w,h*.84,h*.16,Z,R0,C,'b')},cati:['#f6efdf',K],kapi:K},
 {R:2.85,H:1.7,rh:1.55,duvar:(x,w,h)=>{x.fillStyle='#fbf7ec';x.fillRect(0,0,w,h);grain(x,w,h,6000,.04);kusak(x,w,0,h*.2,Z,R0,C,'koc');for(let i=0;i<22;i++){koc(x,(i+.5)*w/22,h*.51,h*.18,K);bak(x,i*w/22,h*.51,h*.07,pl(C)<200?C:'#d99a2b')}kusak(x,w,h*.78,h*.22,Z,R0,C,'b')},cati:['#fdf9ef',K],kapi:K}];
const M=(c,o={})=>new X.MeshStandardMaterial({color:c,roughness:.85,...o});
const AH=M('#6a4422'),ALT=M('#f0b840',{metalness:.85,roughness:.28,emissive:'#5a3200',emissiveIntensity:.35}),TAS=M('#8d8478');
const me=(g,m,p=[0,0,0],r=[0,0,0])=>{const o=new X.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;return o};
const cub=(a,b,r,m)=>{const A=new X.Vector3(...a),B=new X.Vector3(...b),d=B.clone().sub(A),o=me(new X.CylinderGeometry(r,r,d.length(),6),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new X.Vector3(0,1,0),d.normalize());return o};
const prof=(R,H,rh,r0)=>{const P=[];for(let i=0;i<=24;i++){const t=i/24;P.push([R*1.05+(r0-R*1.05)*t,H+rh*(.62*t+.38*Math.sin(t*Math.PI/2))])}return P};
function catiTex(l,[z,s]){return cv(2048,512,(x,w,h)=>{x.fillStyle=z;x.fillRect(0,0,w,h);grain(x,w,h,14000,.05);x.strokeStyle='rgba(80,55,25,.22)';x.lineWidth=3;for(let i=0;i<16;i++){x.beginPath();x.moveTo(i*w/16,0);x.lineTo(i*w/16,h);x.stroke()}
 const y0=h;// v=0 alt kenar = tuvalin alti
 x.strokeStyle=l<2?'#5a3a1c':s;x.lineWidth=l<2?9:l<4?10:12;if(l<4){const n=12;for(let i=-3;i<n+3;i++)for(const d of[1,-1]){x.beginPath();x.moveTo(i*w/n,h);x.lineTo(i*w/n+d*w/n*2,0);x.stroke()}}
 if(l>=2)kusak(x,w,h*.8,h*.2,Z,R0,C,'koc');
 if(l>=3)kusak(x,w,h*.03,h*.12,Z,R0,C,'b');
 if(l>=4){const n=12;for(let i=0;i<n;i++){const X=i*w/n;x.fillStyle=s;x.fillRect(X-13,h*.15,26,h*.65);x.fillStyle='#e8b84a';x.fillRect(X-3,h*.15,6,h*.65);koc(x,X+w/n/2,h*.56,58,s);if(l===5)bak(x,X+w/n/2,h*.3,26,'#d99a2b')}}})}
function kapi(l,s,R,H){const g=new X.Group(),w=.62+l*.05,h=H*.9;const tx=cv(256,384,(x,W,Hh)=>{x.fillStyle=s.kapi;x.fillRect(0,0,W,Hh);if(l>=2){x.strokeStyle=l>3?'#f0c050':'#e6c98a';x.lineWidth=7;x.strokeRect(12,12,W/2-18,Hh-24);x.strokeRect(W/2+6,12,W/2-18,Hh-24);for(const X of[W*.27,W*.73])for(const Y of[.25,.55,.82])l>=3?koc(x,X,Hh*Y,36,x.strokeStyle):bak(x,X,Hh*Y,26,x.strokeStyle)}else for(let i=0;i<W;i+=32){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(i,0,4,Hh)}});
 g.add(me(new X.BoxGeometry(w,h,.08),M('#fff',{map:tx}),[0,h/2,0]));const F=l>=4?ALT:AH;for(const d of[-1,1])g.add(me(new X.BoxGeometry(.09,h+.1,.2),F,[d*(w/2+.04),h/2,0]));g.add(me(new X.BoxGeometry(w+.32,.12,.26),F,[0,h+.06,.02]));if(l>=3)g.add(me(new X.ConeGeometry(.1,.24,4),ALT,[0,h+.24,.04]));g.position.z=R+.03;return g}
function yurt(l,k=1,yan=false){const s=ST[l],g=new X.Group(),R=s.R,H=s.H,r0=R*.2;
 if(l===0){const n=30;for(let i=0;i<n;i++){const a=i/n*6.283;if(Math.abs(Math.sin(a/2))<.13)continue;for(const d of[1,-1]){const b=a+d*.42;if(Math.cos(b)>.93||Math.cos(a)>.965)continue;g.add(cub([Math.sin(a)*R,0,Math.cos(a)*R],[Math.sin(b)*R,H,Math.cos(b)*R],.022,AH))}}
  const kt=cv(1024,256,kamis);g.add(me(new X.CylinderGeometry(R*.985,R*.985,H*.82,60,1,true,.35,4.6),M('#fff',{map:kt,side:X.DoubleSide}),[0,H*.41,0]));
  const pr=prof(R,H,s.rh,r0);for(let i=0;i<26;i++){const a=i/26*6.283,q=pr.map(([r,y])=>new X.Vector3(Math.sin(a)*r,y,Math.cos(a)*r));g.add(me(new X.TubeGeometry(new X.CatmullRomCurve3(q),12,.024,5),AH))}
  for(const t of[0,9])g.add(me(new X.TorusGeometry(pr[t][0],.03,6,60),M(Z),[0,pr[t][1],0],[1.571,0,0]));
  const kc=cv(512,256,(x,w,h)=>{x.fillStyle='#8d9aa2';x.fillRect(0,0,w,h);grain(x,w,h,7000,.12);x.fillStyle='#7a5a3a';x.fillRect(60,130,90,70);x.fillStyle='#a89a80';x.fillRect(330,50,80,80)});g.add(me(new X.LatheGeometry(pr.slice(0,19).map(([r,y])=>new X.Vector2(r+.05,y+.04)),40,1.1,3.0),M('#fff',{map:kc,side:X.DoubleSide})));
 }else{const w=cv(4096,512,s.duvar);g.add(me(new X.CylinderGeometry(R,R*1.02,H,96,1,true),M('#fff',{map:w,side:X.DoubleSide}),[0,H/2,0]));
  const pr=prof(R,H,s.rh,r0),ct=catiTex(l,s.cati);const la=me(new X.LatheGeometry(pr.map(p=>new X.Vector2(...p)),96),M('#fff',{map:ct,side:X.DoubleSide}));g.add(la);
  g.add(me(new X.TorusGeometry(R*1.05,.05,8,96),l>=4?ALT:M(s.cati[1]),[0,H,0],[1.571,0,0]));
  if(l>=2){const n=Math.round(R*26);const im=new X.InstancedMesh(new X.ConeGeometry(.055,.2,5),l>=4?ALT:M(s.cati[1]),n),m=new X.Matrix4(),q=new X.Quaternion().setFromEuler(new X.Euler(Math.PI,0,0));for(let i=0;i<n;i++){const a=i/n*6.283;m.compose(new X.Vector3(Math.sin(a)*R*1.05,H-.1,Math.cos(a)*R*1.05),q,new X.Vector3(1,1,1));im.setMatrixAt(i,m)}im.castShadow=true;g.add(im)}
  g.add(kapi(l,s,R,H))}
 const ty=H+s.rh;const tm=l>=4?ALT:AH;g.add(me(new X.TorusGeometry(r0,.055,8,40),tm,[0,ty,0],[1.571,0,0]));for(let i=0;i<3;i++){for(const d of[-.09,0,.09]){const a=i*1.047,pt=[];for(let j=0;j<=10;j++){const t=j/10*2-1;pt.push(new X.Vector3(Math.cos(a)*t*r0-Math.sin(a)*d,ty+(1-t*t)*.17,Math.sin(a)*t*r0+Math.cos(a)*d))}if(i<2||!d)g.add(me(new X.TubeGeometry(new X.CatmullRomCurve3(pt),10,.02,5),tm))}}
 if(l>=4||l===3){const y=ty+.17;g.add(me(new X.CylinderGeometry(.03,.05,.4,8),ALT,[0,y+.2,0]));g.add(me(new X.SphereGeometry(.11,20,14),ALT,[0,y+.44,0]));if(l===5){for(const d of[1,-1]){const pt=[[0,.5],[.2,.72],[.42,.72],[.44,.52],[.3,.5]].map(([a,b])=>new X.Vector3(d*a,y+b+.05,0));g.add(me(new X.TubeGeometry(new X.CatmullRomCurve3(pt),24,.04,8),ALT))}g.add(me(new X.OctahedronGeometry(.12),ALT,[0,y+.78,0]))}}
 g.scale.setScalar(k);return g}
const BY=[],AT=[],IS=[];
const dalga=(f,t)=>{const {b,w,faz}=f.userData,p=f.geometry.attributes.position,q=f.userData.y;for(let i=0;i<p.count;i++){const u=p.getX(i)/w;p.setZ(i,Math.sin(u*7+faz+q[i]*.8-t*4.2)*.13*b*u);p.setY(i,q[i]-u*u*.07*b)}p.needsUpdate=true;f.geometry.computeVertexNormals()};
function bayrak(tex,b=1.5,faz=0){const w=b,h=b*.6,ge=new X.PlaneGeometry(w,h,24,8);ge.translate(w/2,0,0);const f=me(ge,M('#fff',{map:tex,side:X.DoubleSide,alphaTest:.5,roughness:.75}));f.userData={b,w,faz,y:Array.from({length:ge.attributes.position.count},(_,i)=>ge.attributes.position.getY(i))};dalga(f,0);BY.push(f);return f}
function direk(tex,h=3,b=1.4,faz=0,l=3){const g=new X.Group();g.add(me(new X.CylinderGeometry(.035,.05,h,8),AH,[0,h/2,0]));g.add(me(new X.ConeGeometry(.07,.28,4),ALT,[0,h+.14,0]));g.add(me(new X.SphereGeometry(.07,12,8),ALT,[0,h,0]));const f=bayrak(tex,b,faz);f.position.set(.04,h-.06-b*.3,0);g.add(f);
 if(l>=4){const kl=M('#2a1a12');for(let i=0;i<14;i++){const a=i/14*6.283;g.add(cub([Math.sin(a)*.05,h-.02,Math.cos(a)*.05],[Math.sin(a)*.13,h-.02-.5,Math.cos(a)*.13],.016,kl))}}return g}
const atesT=()=>cv(128,128,(x)=>{const g=x.createRadialGradient(64,76,0,64,64,60);g.addColorStop(0,'rgba(255,245,190,1)');g.addColorStop(.3,'rgba(255,165,50,.85)');g.addColorStop(1,'rgba(220,40,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
function ates(p,k=1){const g=new X.Group(),t=atesT();for(const [x,y,s] of[[0,.1,.5],[-.06,.25,.36],[.05,.38,.26],[0,.52,.15]]){const o=new X.Sprite(new X.SpriteMaterial({map:t,blending:X.AdditiveBlending,depthWrite:false}));o.position.set(x*k,y*k,0);o.scale.set(s*k,s*k*1.35,1);o.userData={s:s*k,x:x*k,f:rnd()*9};AT.push(o);g.add(o)}const L=new X.PointLight('#ff8a30',5*k,6*k,1.7);L.position.y=.45*k;L.userData={g:L.intensity,f:rnd()*9};IS.push(L);g.add(L);g.position.set(...p);return g}
const mesale=(p,h=1.1)=>{const g=new X.Group();g.add(me(new X.CylinderGeometry(.04,.06,h,7),AH,[0,h/2,0]));g.add(me(new X.CylinderGeometry(.13,.06,.16,8),ALT,[0,h+.05,0]));g.add(ates([0,h+.12,0],.7));g.position.set(...p);return g};
function sahne(l){const S=new X.Scene();S.background=new X.Color('#1d1a3a');
 // ufuk: çadırın çevresinde duran dağ ve orman manzarası (art/otag_manzara.webp; araclar/bozkir/pan.py üretir)
 {const Y0=-2,YH=32,UST=70,g=new X.CylinderGeometry(92,92,UST,96,8,true),p=g.attributes.position,u=g.attributes.uv,k=[],a=new X.Color('#ffffff'),b=new X.Color('#6f93bd'),t=new X.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)+UST/2;u.setY(i,y/YH);u.setX(i,1-u.getX(i));t.copy(a).lerp(b,Math.max(0,(y-YH)/(UST-YH)));k.push(t.r,t.g,t.b)}g.setAttribute('color',new X.Float32BufferAttribute(k,3));
  const m=new X.MeshBasicMaterial({color:'#8db0c4',vertexColors:true,side:X.BackSide,fog:false,toneMapped:false}),q=new X.Mesh(g,m);q.position.y=Y0+UST/2;S.add(q);if(o.manz){const i=new Image();i.onload=()=>{const t=new X.Texture(i);t.colorSpace=X.SRGBColorSpace;t.wrapS=X.RepeatWrapping;t.generateMipmaps=false;t.minFilter=1006;t.needsUpdate=true;m.map=t;m.color.set('#fff');m.needsUpdate=true;if(o.dur&&o.yeni)o.yeni()};i.src=o.manz}}
 S.fog=new X.Fog('#86a044',30,150);
 S.add(new X.HemisphereLight(TAM?'#cfe0ff':'#e2ebff','#7a6440',TAM?.95:1.35));const D=new X.DirectionalLight(TAM?'#ffdcaa':'#ffe0b0',TAM?3.9:3.1);D.position.set(...(TAM?[-8.5,7.2,4.4]:[-5,7.5,7]));S.userData.D=D;D.castShadow=true;D.shadow.mapSize.setScalar(o.az?1024:2048);Object.assign(D.shadow.camera,{left:-8,right:8,top:8,bottom:-8});D.shadow.bias=-.0006;D.shadow.normalBias=.03;S.add(D);const K=new X.DirectionalLight('#b8d0ff',.55);K.position.set(6,4,-6);S.add(K);
 // çimen: ince doku + büyük lekeler, çadırın çevresi ve kapı yolu basılmış toprak
 {const ot=cv(512,512,(x,w,h)=>{x.fillStyle='#a8a8a8';x.fillRect(0,0,w,h);for(let i=0;i<15000;i++){const v=120+rnd()*120|0;x.fillStyle=`rgb(${v},${v},${v*.86|0})`;x.fillRect(rnd()*w,rnd()*h,1.6,2+rnd()*6)}});ot.repeat.set(26,26);const m=M('#fff',{map:ot});
  m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=vec2(position.x,-position.y);');
   q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vG;float gh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+1.),f.x),f.y);}float gf(vec2 p){return gn(p)*.55+gn(p*2.1+5.)*.3+gn(p*4.4+9.)*.15;}`).replace('#include <map_fragment>',`#include <map_fragment>
{float a=gf(vG*.13+20.),b=gf(vG*.5+40.),r=length(vG);vec3 c=mix(vec3(.235,.375,.055),vec3(.115,.27,.045),smoothstep(.35,.62,a));c=mix(c,vec3(.46,.40,.085),smoothstep(.5,.72,b)*.7);
float yo=abs(vG.x+vG.y*.2-sin(vG.y*.22)*1.3)+(b-.5)*1.6,t=max(smoothstep(${(ST[l].R+3.4).toFixed(2)},${(ST[l].R+1.4).toFixed(2)},r+(b-.5)*3.),smoothstep(1.9,.9,yo)*step(0.,vG.y)*smoothstep(44.,20.,r));c=mix(c,mix(vec3(.42,.28,.13),vec3(.55,.40,.20),b),t*.85);diffuseColor.rgb*=c*1.9;}`)};m.userData.yer=1;S.add(me(new X.CircleGeometry(92,72),m,[0,0,0],[-1.571,0,0]))}
 const tx=new X.CanvasTexture(o.sancak);tx.colorSpace=X.SRGBColorSpace;tx.anisotropy=8;const s=ST[l],R=s.R;let y=0;const V=new X.Group();
 if(l>=3){const n=l-2,tt=cv(1024,128,(x,w,h)=>{x.fillStyle=l===3?'#7a5a38':'#9a9082';x.fillRect(0,0,w,h);for(let r=0;r<3;r++)for(let i=0;i<20;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,240,220'},${rnd()*.16})`;x.fillRect((i+(r%2)*.5)*w/20,r*h/3,w/20-4,h/3-4)}grain(x,w,h,3000,.08)});for(let i=0;i<n;i++){const r=R+.95+(n-1-i)*.45;V.add(me(new X.CylinderGeometry(r,r+.05,.2,72),M('#fff',{map:tt}),[0,.1+i*.2,0]))}y=n*.2}
 const Y=yurt(l);Y.position.y=y;V.add(Y);
 if(l===0){V.add(ates([1.9,.08,2.0],1.1));for(let i=0;i<5;i++)V.add(me(new X.CylinderGeometry(.05,.05,.6,6),AH,[1.9,.06,2],[1.45,i*1.25,0]))}
 if(l>=1){const qx=l>=3?R+.35:R+.75,Qz=l>=3?R+1.0:1.9;V.add(ates([qx,.05,Qz],1.1));V.add(me(new X.SphereGeometry(.34,24,14,0,6.3,1.35,1.8),M('#2c2724',{metalness:.6,roughness:.45,side:X.DoubleSide}),[qx,.72,Qz]));V.add(me(new X.TorusGeometry(.335,.035,8,30),l>=4?ALT:M('#3a332e',{metalness:.6}),[qx,.79,Qz],[1.571,0,0]));for(let i=0;i<3;i++){const a=i*2.094;V.add(cub([qx+Math.sin(a)*.55,0,Qz+Math.cos(a)*.55],[qx,1.45,Qz],.03,AH))}}
 if(l>=1){const d=direk(tx,2.5+l*.33,1.15+l*.1,0,l);d.position.set(R+(l>=3?.75:.35),0,l>=3?-1.5:-.2);V.add(d)}
 if(l>=3){const d=direk(tx,2.5+l*.33,1.15+l*.1,2,l);d.position.set(-R-.75,0,-1.5);V.add(d)}
 if(l>=3){const ht=cv(256,512,(x,w,h)=>{x.fillStyle=Z;x.fillRect(0,0,w,h);x.strokeStyle=C;x.lineWidth=14;x.strokeRect(16,16,w-32,h-32);for(let i=0;i<4;i++){bak(x,w/2,70+i*124,54,C);bak(x,w/2,70+i*124,30,R0)}});V.add(me(new X.BoxGeometry(1.0,.03,2.6),M('#fff',{map:ht}),[0,.03,R+(l-2)*.45+2.2]));
  for(let i=0;i<l-2;i++)V.add(me(new X.BoxGeometry(1.3,.2*(i+1)-.02,.3),TAS,[0,.1*(i+1),R+.95+(l-3)*.45-(i-0)*.3+.25]));
  for(const d of[-1,1]){V.add(mesale([d*1.45,0,R+(l-2)*.45+.95]));if(l>=4)V.add(mesale([d*1.45,0,R+(l-2)*.45+2.4]))}}
 if(l>=4)for(const d of l===4?[-1]:[-1,1]){const b=yurt(l===4?2:4,.52);b.position.set(d*(R+1.75),0,-2.6);b.rotation.y=-d*.35;V.add(b)}
 if(l===5){const d=direk(tx,1.1,1.25,1,5);d.position.set(0,y+s.H+s.rh+.9,0);d.children[0].visible=true}
 if(l===2||l===1)for(let i=0;i<(l===2?9:5);i++){const a=2.1+i*.22;const q=[Math.sin(a)*(R+1.5),0,Math.cos(a)*(R+1.5)],q2=[Math.sin(a+.22)*(R+1.5),0,Math.cos(a+.22)*(R+1.5)];V.add(cub(q,[q[0],.6,q[2]],.04,AH));V.add(cub([q[0],.45,q[2]],[q2[0],.45,q2[2]],.025,AH))}
 // ağaç, kaya ve ot: dipten tepeye açılan tepe renkleri; kapının önündeki yol boş kalır
 {const top=(L)=>{const P=[],K=[];for(const [g0,k,a,b] of L){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position.array;let y0=1e9,y1=-1e9;for(let i=1;i<p.length;i+=3){y0=Math.min(y0,p[i]);y1=Math.max(y1,p[i])}const c=new X.Color(k);for(let i=0;i<p.length;i+=3){const q=a+(b-a)*(p[i+1]-y0)/(y1-y0+.001);P.push(p[i],p[i+1],p[i+2]);K.push(c.r*q,c.g*q,c.b*q)}}const g=new X.BufferGeometry();g.setAttribute('position',new X.Float32BufferAttribute(P,3));g.setAttribute('color',new X.Float32BufferAttribute(K,3));g.computeVertexNormals();return g},
   kat=(y,r,h)=>{const g=new X.ConeGeometry(r,h,12),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const x=p.getX(i),z=p.getZ(i),k=Math.round(Math.atan2(z,x)/.5236)%2?1.16:.86;p.setXYZ(i,x*k,p.getY(i)-(k>1?.12:-.05)*h,z*k)}g.translate(0,y,0);return g},
   gv=(r,h)=>{const g=new X.CylinderGeometry(r*.6,r,h,6);g.translate(0,h/2,0);return g},yum=(x,y,z,r)=>{const g=new X.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.92+.16*Math.sin(p.getX(i)*9+p.getY(i)*7+x*5);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.92,p.getZ(i)*k)}g.translate(x,y,z);return g},
   yap=k=>top([[gv(.18,1.3),'#5a3c24',.7,1],...[[0,1.75,0,.72],[.52,1.5,.12,.46],[-.5,1.55,.1,.48],[.08,1.5,.5,.46],[-.05,1.6,-.48,.46],[.1,2.25,0,.46]].map(q=>[yum(...q),k,.45,1.25])]),
   mt=new X.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,fog:false}),q=new X.Matrix4(),e=new X.Quaternion(),c=new X.Color();
  const koy=(G,n,d0,d1,k0,k1,bat=0)=>{const m=new X.InstancedMesh(G,mt,n);let i=0;while(i<n){const a=rnd()*6.283,d=d0+(d1-d0)*Math.sqrt(rnd()),x=Math.sin(a)*d,z=Math.cos(a)*d;if(z>0&&Math.abs(x)<2.6+z*.08&&d<44)continue;const k=k0+rnd()*(k1-k0);q.compose(new X.Vector3(x,-bat*k,z),e.setFromEuler(new X.Euler(0,rnd()*6,0)),new X.Vector3(k,k*(.85+rnd()*.35),k));m.setMatrixAt(i,q);const v=.8+rnd()*.4;m.setColorAt(i++,c.setRGB(v,v,v*.95))}m.frustumCulled=false;S.add(m)};
  const kay=yum(0,.2,0,.6),ot=top([0,1,2,3,4].map(i=>{const g=new X.ConeGeometry(.05,.5+.12*(i%3),3);g.translate(0,.22,0);g.rotateZ(.35);g.rotateY(i*1.26);return[g,'#8fae45',.5,1.4]}));
  koy(top([[gv(.17,.7),'#5a3a22',.7,1],[kat(1,.95,1.15),'#2f6b34',.45,1.3],[kat(1.62,.76,1.05),'#3d7f3a',.45,1.3],[kat(2.2,.52,.95),'#549a45',.5,1.3]]),o.az?80:130,44,88,1.5,2.7);koy(yap('#5d9a3c'),o.az?26:40,42,84,1.4,2.3);koy(yap('#c89a2c'),10,42,80,1.3,2.1);koy(top([[kay,'#9b958c',.45,1.2]]),36,9,48,.4,1.5,.1);koy(ot,o.az?130:260,R+2.6,24,.6,1.3)}
 esyaKoy(V,l,o.esya);V.rotation.y=-.2;S.add(V);return S}

/*ESYALAR*/
// ışık katmanı: malzemeler türüne göre işlenir
 function isikYap(S){const D=S.userData.D,I=isikKur(r,{az:o.az,agir:o.agir,yon:D.position,gun:'#ffdca8',gok:'#a9c8f2',poz:.95,L:D,gR:o.az?6:9,gY:38,ao:{r:.95,g:1.05},sis:{yog:.021,taban:-.3,tepe:7.5,bol:.10,gun:.50,ort:.42,uz:88,renk:'#9dbbe0',kenar:'(.05+.95*smoothstep(9.,34.,length(q.xz)))*smoothstep(4.,15.,length(q-K))'}});
  S.traverse(q=>{const m=q.material;if(!m)return;if(m.isMeshBasicMaterial)return I.duz(m);if(m.isSpriteMaterial&&!m.isikli){m.isikli=1;m.color.setScalar(2.8);return}if(!m.isMeshStandardMaterial||m.isikli)return;
   if(m.userData.yer){I.kum(m,512,1.6);return I.mal(m,{n:.55,f:.8,a:.35,r:.25,k:.02,s:.07,sc:[.7,1,.25]})}
   if(m.flatShading)return I.mal(m,{n:.55,f:1.3,a:.55,r:.3,s:.5,sc:[.95,1.05,.35],k:.16});
   if(m.metalness>.5)return I.mal(m,{n:.10,f:1.6,a:.18,r:.35,k:.85});
   if(m.alphaTest){I.kum(m,512,.8);return I.mal(m,{n:.05,a:.08,r:.1,s:.75,sc:[1,.85,.7],k:.25})}
   if(m.map){I.kum(m,o.az?1024:2048,1.1);return I.mal(m,{n:.16,f:.55,a:.22,r:.15,s:m.side===2?.30:0,sc:[1,.78,.5],k:.34})}
   I.mal(m,{n:.5,f:2.2,a:.5,r:.35,k:.3})});return I}
 const l=o.l,r=new X.WebGLRenderer({canvas:tuval,antialias:true,preserveDrawingBuffer:!!o.kayit,powerPreference:'high-performance'});r.setPixelRatio(o.pr||1);r.shadowMap.enabled=true;r.shadowMap.type=X.PCFSoftShadowMap;r.toneMapping=X.ACESFilmicToneMapping;
 TAM=TAM&&isikVar(r);const S=sahne(l),IK=TAM?isikYap(S):null,c=new X.PerspectiveCamera(33,1,1,260),z=[12.4,12.8,13.4,15,16.4,17.6][l],ek=Object.values(o.esya||{}).some(x=>x);let raf=0,a=0,va=0,son=0,zm=1,eg=.25;const P=new Map();
 const boy=()=>{const w=tuval.clientWidth||600,h=tuval.clientHeight||400;r.setSize(w,h,false);c.aspect=w/h;c.fov=w/h<1.3?33*1.3/(w/h):33;c.setViewOffset(w,h,w*(o.kay||0),0,w,h);c.updateProjectionMatrix()};boy();
 const ciz=t=>{for(const f of BY)dalga(f,t);for(const q of AT){const u=q.userData,k=1+.16*Math.sin(t*9+u.f)+.08*Math.sin(t*17+u.f*3);q.scale.set(u.s*k,u.s*1.35*(2-k),1);q.position.x=u.x+Math.sin(t*6+u.f)*.02}for(const L of IS)L.intensity=L.userData.g*(1+.16*Math.sin(t*8+L.userData.f)+.09*Math.sin(t*19+L.userData.f));
  const A=-a-(P.size||o.dur?0:Math.sin(t*.22)*.10),d=z/zm*(ek?1.13*Math.max(1,2.08/c.aspect):1);c.position.set(Math.sin(A)*d,Math.max(1,d*eg),Math.cos(A)*d);c.lookAt(0,1.75,0);S.fog.near=d+12;S.fog.far=d+120;IK?IK.ciz(S,c,t):r.render(S,c)};
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 const yak=k=>{zm=Math.max(.5,Math.min(1.6,zm*k));if(o.dur)ciz(0)};
 tuval.style.touchAction='none';tuval.onwheel=e=>{e.preventDefault();yak(Math.exp(-e.deltaY*.0012))};
 tuval.onpointerdown=e=>{P.set(e.pointerId,[e.clientX,e.clientY]);try{tuval.setPointerCapture(e.pointerId)}catch(_){}};
 tuval.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;if(P.size===2){const [q]=[...P].filter(x=>x[0]!==e.pointerId).map(x=>x[1]),u=(x,y)=>Math.hypot(x-q[0],y-q[1])||1;yak(u(e.clientX,e.clientY)/u(p[0],p[1]));va=0}
  else{va=(e.clientX-p[0])*.008;a+=va;eg=Math.max(.08,Math.min(.8,eg+(e.clientY-p[1])*.002))}P.set(e.pointerId,[e.clientX,e.clientY]);if(o.dur)ciz(0)};
 tuval.onpointerup=tuval.onpointercancel=e=>{P.delete(e.pointerId)};
 const kapat=()=>{cancelAnimationFrame(raf);S.traverse(q=>{if(q.geometry)q.geometry.dispose();for(const m of[].concat(q.material||[])){for(const k of['map','normalMap','roughnessMap'])if(m[k])m[k].dispose();m.dispose()}});if(S.background&&S.background.dispose)S.background.dispose();if(IK)IK.kapat();r.dispose();r.forceContextLoss()};
 const don=n=>{if(!tuval.isConnected)return kapat();raf=requestAnimationFrame(don);if(IK&&!document.hidden)IK.olc(n);if(document.hidden||n-son<(o.az?40:24))return;son=n;if(!P.size&&Math.abs(va)>.0004){a+=va;va*=.93}ciz(n/1000)};
 ciz(0);if(!o.dur)raf=requestAnimationFrame(don);return{isik:IK,kapat,boy,ciz,cevir:(x,k)=>{a=x;zm=k||1;ciz(0)}}}
