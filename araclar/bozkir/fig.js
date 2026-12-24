const T=THREE;
const yuk=async f=>(await fetch(f)).json();
const dok=f=>new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.flipY=false;r(t)};i.src=f});
const PIV={govde:[0,.98,0],bas:[0,1.60,0],pelerin:[0,1.53,-.18],ustkolL:[.34,1.46,0],onkolL:[.45,1.175,-.01],ustbacakL:[.13,.96,0],altbacakL:[.15,.53,0]};
// boya malzemesi: elle boyanmis doku + yumusak isik + kenar isigi; maskeli yer boy rengine boyanir
function boyaMat(map,mask,renk,o={}){
 const m=new T.MeshStandardMaterial({map,roughness:.78,metalness:0,...o});m.userData.renk={value:new T.Color(renk)};
 m.onBeforeCompile=s=>{s.uniforms.uM={value:mask};s.uniforms.uR=m.userData.renk;s.uniforms.uK={value:new T.Color(o.kenar||'#ffdca0')};
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uM;uniform vec3 uR,uK;')
  .replace('#include <map_fragment>',`#include <map_fragment>
   {float mk=texture2D(uM,vMapUv).r;float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,uR*l*1.42+pow(l,3.)*.07,mk);}`)
  .replace('#include <opaque_fragment>',`{float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);outgoingLight+=uK*fr*.32*clamp(normal.y*.6+.55,0.,1.);}
   #include <opaque_fragment>`)};return m}
async function figur(ad,renk,kok=''){
 const [J,map,mask]=await Promise.all([yuk(kok+ad+'.json'),dok(kok+ad+'.png'),dok(kok+ad+'_m.png')]);const mat=boyaMat(map,mask,renk);
 const G={};for(const k in J){const d=J[k],g=new T.BufferGeometry();const c=PIV[k]||J[k].piv||[0,0,0];
  g.setAttribute('position',new T.Float32BufferAttribute(d.v.map((x,i)=>x-c[i%3]),3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.setIndex(d.i);G[k]=g}
 return {G,mat}}
const ms=(g,m)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;return x};
// sancak: kirlangic kuyruklu, ruzgarda dalgali
function sancak(tex,W=1.22,H=.875){
 const g=new T.PlaneGeometry(W,H,18,14);g.translate(W/2,-H/2,0);
 const m=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.9,emissive:'#fff',emissiveMap:tex,emissiveIntensity:.28,alphaTest:.5,transparent:false});const u={value:0};
 m.onBeforeCompile=s=>{s.uniforms.uT=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vD;')
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   float a=position.x/${W.toFixed(2)};float f=sin(position.x*6.5-uT*5.+position.y*1.6);transformed.z+=f*.11*a;transformed.y-=a*a*.05+cos(position.x*5.-uT*4.)*.015*a;vD=cos(position.x*6.5-uT*5.+position.y*1.6)*a;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=.92+vD*.30;')};
 const x=ms(g,m);x.userData.u=u;return x}
function direk(tex,B=3.15){const k=new T.Group(),ah=new T.MeshStandardMaterial({color:'#5b3a20',roughness:.8}),al=new T.MeshStandardMaterial({color:'#e2a63a',roughness:.35,metalness:.35}),kl=new T.MeshStandardMaterial({color:'#8f1f1a',roughness:1});
 const a=(g,m,y,x=0,z=0)=>{const o=ms(g,m);o.position.set(x,y,z);k.add(o);return o};
 a(new T.CylinderGeometry(.021,.027,B,8),ah,B/2);a(new T.SphereGeometry(.05,10,8),al,B);a(new T.ConeGeometry(.045,.22,6),al,B+.15);[0.62,.5].forEach(y=>a(new T.TorusGeometry(.03,.009,6,12),al,B*y).rotation.x=1.57);
 a(new T.TorusGeometry(.055,.014,6,14),al,B-.08).rotation.x=1.57; // tug: at kili
 for(let i=0;i<14;i++){const h=.30+.1*Math.sin(i*5),c=a(new T.ConeGeometry(.022,h,4),kl,B-.10-h/2,Math.cos(i*.449)*.05,Math.sin(i*.449)*.05);c.rotation.set(Math.PI+Math.sin(i*.449)*.16,0,Math.cos(i*.449)*-.16)}
 const f=sancak(tex);f.position.set(.03,B-.18,0);k.add(f);k.userData.f=f;return k}
function yaya(F,tex,o={}){ // kemikler
 const k=new T.Group(),gv=new T.Group(),{G,mat}=F,P={};k.add(gv);gv.position.set(0,.98,0);
 const ekle=(ad,ust,uy=[0,0,0],ay=1)=>{const g=new T.Group();const c=PIV[ad];g.position.set((c[0]-uy[0])*ay,c[1]-uy[1],c[2]-uy[2]);const m=ms(G[ad],mat);m.scale.x=ay;g.add(m);ust.add(g);return g};
 gv.add(ms(G.govde,mat));P.bas=ekle('bas',gv,[0,.98,0]);P.pel=G.pelerin?ekle('pelerin',gv,[0,.98,0]):new T.Group();const BC=!!G.ustbacakL;
 for(const [s,ay] of [['L',1],['R',-1]]){P['uk'+s]=ekle('ustkolL',gv,[0,.98,0],ay);P['ok'+s]=ekle('onkolL',P['uk'+s],PIV.ustkolL,ay);if(BC){P['ub'+s]=ekle('ustbacakL',k,[0,0,0],ay);P['ab'+s]=ekle('altbacakL',P['ub'+s],PIV.ustbacakL,ay)}else P['ub'+s]=P['ab'+s]=new T.Group()}
 const d=direk(tex);d.position.set(-.05,-.275-1.05,.045);d.rotation.y=o.sy==null?.75:o.sy;const el=new T.Group();P.okR.add(el);el.add(d);P.el=el;P.d=d;
 k.userData.yuru=(t,hiz=1)=>{const w=t*4.6*hiz,s=Math.sin(w),A=.50;
  P.ubL.rotation.x=-s*A;P.ubR.rotation.x=s*A;P.abL.rotation.x=Math.max(0,Math.sin(w+Math.PI*.5+.35))*.95*1+.08;P.abR.rotation.x=Math.max(0,Math.sin(w-Math.PI*.5+.35))*.95+.08;
  k.position.y=(Math.abs(Math.cos(w))*.045-.045);gv.rotation.set(.07,s*.10,Math.cos(w)*.02);P.bas.rotation.set(-.04,-s*.08,0);
  P.ukL.rotation.set(s*.55,0,.05);P.okL.rotation.x=-.45-Math.max(0,-s)*.3;P.ukR.rotation.set(-.42+s*.04,.0,-.10);P.okR.rotation.set(-1.25,0,.0);
  P.el.rotation.set(1.60-s*.04,0,.09);P.pel.rotation.x=.16+Math.sin(w*2)*.05;d.userData.f.material&&(d.userData.f.userData.u.value=t)};
 k.userData.P=P;return k}

Object.assign(PIV,{at:[0,1.1,0],atbas:[0,1.72,.84],onU:[.15,1.0,.44],onA:[.15,.56,.47],arU:[.14,1.06,-.50],arA:[.155,.62,-.635],kuyruk:[0,1.24,-.72]});
function atli(F,tex,o={}){
 const k=new T.Group(),{G,mat}=F,v=new T.Group();k.add(v);const P={};
 const ekle=(ad,ust,uy=[0,0,0],ay=1)=>{const g=new T.Group(),c=PIV[ad];g.position.set((c[0]-uy[0])*ay,c[1]-uy[1],c[2]-uy[2]);const m=ms(G[ad],mat);m.scale.x=ay;g.add(m);ust.add(g);return g};
 P.at=ekle('at',v);P.bas=ekle('atbas',P.at,PIV.at);P.kuy=ekle('kuyruk',P.at,PIV.at);
 for(const [s,a] of [['L',1],['R',-1]]){P['on'+s]=ekle('onU',v,[0,0,0],a);P['oa'+s]=ekle('onA',P['on'+s],PIV.onU,a);P['ar'+s]=ekle('arU',v,[0,0,0],a);P['aa'+s]=ekle('arA',P['ar'+s],PIV.arU,a)}
 const b=yaya(F,tex,{sy:.75,...o}),bk=new T.Group();bk.position.set(0,.50,-.06);bk.add(b);v.add(bk);const Q=b.userData.P;
 k.userData.P=Q;k.userData.yuru=(t,hiz=1)=>{b.userData.yuru(0);Q.d.userData.f.userData.u.value=t;const w=t*5.2*hiz;
  const ad=(u,al,f,on)=>{const s=Math.sin(w+f),c=Math.cos(w+f);u.rotation.x=-s*.42+(on?.04:-.02);al.rotation.x=on?Math.max(0,c)*.95:-Math.max(0,c)*.22+Math.max(0,c)*.75};
  ad(P.arL,P.aaL,0,0);ad(P.onL,P.oaL,-1.57,1);ad(P.arR,P.aaR,3.14,0);ad(P.onR,P.oaR,1.57,1);
  v.position.y=Math.abs(Math.sin(w))*.03-.01;P.at.rotation.x=Math.sin(w*2)*.012;P.bas.rotation.x=Math.sin(w*2+.6)*.07+.05;P.kuy.rotation.set(.1+Math.sin(w)*.05,0,Math.sin(w*.5)*.16);
  bk.rotation.x=Math.sin(w*2+.3)*.02;Q.ukL.rotation.set(-.75,0,-.12);Q.okL.rotation.x=-.85;Q.ukR.rotation.set(-.35,0,-.22);Q.okR.rotation.set(-1.2,0,0);Q.el.rotation.set(1.48,0,.2)};
 return k}
window.YAP={B:atli};
