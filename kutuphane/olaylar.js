/* ---------- gün olayı hava katmanları: sahnenin üstüne binen süzgeç (OLF) ve derinlikli tanecikler (OLT); kartların altında kalır ----------
   Süzgeçte p: ekran (x -AX/2..AX/2, y 0 alt 1 üst), r: ortadan uzaklık. c = eklenen ışık, a = karartma. */
const OLF={
 cloud:'float l=f4(p*vec2(1.5,2.6)+vec2(T*.05,0.)),k=f4(p*vec2(2.6,4.4)+vec2(T*.08,l*2.));float v=smoothstep(.40,.72,l*.55+k*.45+(p.y-.62)*.42);a=.30+v*.42;c=mix(vec3(.05,.06,.09),vec3(.26,.29,.36),smoothstep(-.1,.2,k-l+.04))*v*.55;',
 eclipse:'float e=smoothstep(.30,.92,r);float g=f4(vec2(atan(p.y-.5,p.x)*3.+T*.10,r*2.-T*.12));a=.62-.10*e;c=mix(vec3(.75,.30,.04),vec3(1.,.74,.28),g)*e*(.24+.56*g*g)*(.9+.1*sin(T*1.7));',
 bloodmoon:'float m=f4(vec2(p.x*1.5+T*.05,p.y*3.4-T*.02)),m2=f4(vec2(p.x*3.-T*.07,p.y*6.+m*2.));a=.50;float b=smoothstep(.35,.75,m*.55+m2*.45)*smoothstep(.85,.10,p.y);c=vec3(.50,.02,.03)*(.24+.34*p.y)+vec3(.62,.05,.05)*b*.40;',
 dome:'float w=0.;for(int i=0;i<3;i++){float f=float(i);float x=p.x*1.5+f4(vec2(p.x*1.2+f*4.,T*.06+f))*1.2;float b=.52+.15*f+.10*sin(x*2.2+T*.16+f*2.);float d=p.y-b;w+=(d>0.?exp(-d*5.5):exp(d*22.))*(.35+.65*f4(vec2(x*8.,T*.20+f)));}a=.20;c=mix(vec3(.10,.34,.95),vec3(.45,.85,1.),clamp(w*.45,0.,1.))*w*.34;',
 forge:'float h=f4(vec2(p.x*3.,p.y*2.2-T*.55)),h2=f4(vec2(p.x*7.,p.y*5.-T*1.1+h));a=.16;c=vec3(1.,.36,.06)*(smoothstep(.75,.0,p.y)*.32+smoothstep(.52,.78,h*.5+h2*.5)*smoothstep(1.,.05,p.y)*.30);',
 kut:'float y=p.y+sin(p.x*2.1+T*.45)*.07+sin(p.x*4.6-T*.3)*.025;float s=f4(vec2(p.x*1.1-T*.55,y*13.)),s2=f4(vec2(p.x*2.1-T*.95,y*26.+3.));float k=smoothstep(.56,.84,s)*.7+smoothstep(.62,.88,s2)*.5;a=.10;c=mix(vec3(.12,.72,.62),vec3(.75,1.,.86),s2)*k*.42;',
 rain:'float n=f4(vec2(p.x*1.2+T*.03,p.y*2.));a=.20;c=vec3(.20,.55,.22)*smoothstep(.62,.0,p.y)*(.14+.20*n)+vec3(.85,.80,.36)*pow(f4(vec2(p.x*2.6+p.y*1.1,T*.07)),3.)*.42*p.y;',
 quake:'float d=f4(vec2(p.x*1.7-T*.10,p.y*2.6-T*.16)),d2=f4(vec2(p.x*3.6+T*.12,p.y*5.-T*.30+d*2.));float k=smoothstep(.34,.72,d*.5+d2*.5)*smoothstep(1.02,.12,p.y);a=.22+k*.55;c=mix(vec3(.36,.25,.15),vec3(.80,.62,.42),d2)*k*.85;',
 boran:'float g=.7+.3*sin(T*.7);float y=p.y+p.x*.10+sin(p.x*1.7+T*.8)*.04;float s=f4(vec2(p.x*.9-T*1.5,y*7.)),s2=f4(vec2(p.x*2.-T*2.8,y*15.+5.));float k=smoothstep(.44,.80,s)*.75+smoothstep(.55,.85,s2)*.5;float f=smoothstep(.56,.98,r+(f4(p*9.)-.5)*.30);a=.24+f*.20;c=vec3(.66,.78,.90)*(k*.44*g+f*.30);',
 toy:'float n=f4(vec2(p.x*1.4,T*.10));a=.12;c=vec3(1.,.58,.18)*(smoothstep(.95,.0,p.y)*.15+exp(-length((p-vec2(0.,.10))*vec2(.8,1.6))*2.2)*.24)*(.8+.4*n);',
 terazi:'float o=sin(T*.42)*(.55+.45*cos(T*.07));float s=smoothstep(-.62,.62,p.x*o*1.6+(f4(vec2(p.x*2.,p.y*2.+T*.08))-.5)*.35);float h=pow(f4(vec2(p.x*3.+p.y*1.2,T*.06)),2.);a=.38;c=mix(vec3(.08,.20,.66),vec3(.95,.56,.12),s)*(.34+.55*h)*(.65+.5*p.y);',
 albasti:'vec2 q=p*vec2(1.6,2.6);float w=f4(q+vec2(T*.06,0.)),m=f4(q*1.8+w*2.2-vec2(T*.05,T*.04));float s=0.;for(int i=0;i<3;i++){float f=float(i);vec2 o=vec2(sin(T*.13+f*2.4)*.62,.48+.26*cos(T*.17+f*1.9));float d=length(p-o),k=fract(T*.16+f*.33);s+=exp(-pow((d-k*.85)*17.,2.))*(1.-k)*smoothstep(0.,.12,k);}a=.36;c=mix(vec3(.14,.05,.26),vec3(.56,.30,.80),smoothstep(.3,.75,m))*smoothstep(.30,.72,w*.45+m*.55)*.50+vec3(.62,.42,.95)*s*.26;'};
// n: sayı, v: hız, b: boy, u: uzama (iz), s: şekil (0 ışık, 1 kar, 2 yaprak, 3 çakıl, 4 ateş böceği), ek: ışık ekler mi, sl: salınım
const OLT={
 cloud:[{n:420,v:[1.5,-15,0],b:.030,u:24,c:'#8f9bb0',c2:'#b8c4d8',s:0,op:.5}],
 eclipse:[{n:150,v:[.5,.9,.2],b:.14,u:1,c:'#ffb63c',c2:'#ffe9a0',s:4,ek:1,sl:1.2}],
 bloodmoon:[{n:200,v:[.6,-.8,.2],b:.12,u:1.4,c:'#ff2a22',c2:'#a01018',s:4,ek:1,sl:1}],
 dome:[{n:220,v:[.2,-.35,.1],b:.12,u:1,c:'#bfe2ff',c2:'#5aa8ff',s:4,ek:1,sl:.7}],
 forge:[{n:260,v:[1.6,5.2,.6],b:.055,u:4.5,c:'#ffa030',c2:'#ff4a10',s:0,ek:1,sl:1.1},{n:26,v:[.7,2.0,.3],b:.34,u:1,c:'#ff7a20',c2:'#ff4a10',s:0,ek:1,sl:1.2,op:.30}],
 kut:[{n:150,v:[8,.7,.8],b:.17,u:1,c:'#e8c860',c2:'#7ad8a8',s:2,sl:1.3,op:.95},{n:110,v:[15,.4,.8],b:.022,u:46,c:'#b8ffe6',c2:'#5fe0c4',s:0,ek:1,sl:.5,op:.5}],
 rain:[{n:480,v:[-1.6,-17,0],b:.032,u:27,c:'#d8ffb0',c2:'#8fe6a0',s:0,ek:1,op:.62},{n:60,v:[.1,.7,0],b:.10,u:1,c:'#ffe58a',c2:'#8cf0a0',s:4,ek:1,sl:1}],
 quake:[{n:260,v:[.6,-9,.4],b:.17,u:1,c:'#7a6450',c2:'#4c3c30',s:3,op:1},{n:260,v:[1.5,1.2,.4],b:.09,u:1,c:'#c8a880',c2:'#8a6c4c',s:1,sl:1.1,op:.55}],
 boran:[{n:760,v:[17,-4.5,1.5],b:.065,u:2.2,c:'#ffffff',c2:'#d4e8f8',s:1,sl:1,op:.92},{n:80,v:[26,-4.5,2],b:.030,u:44,c:'#f2faff',c2:'#c4dcf0',s:0,sl:.4,op:.42},{n:34,v:[21,-5,2],b:.26,u:1.6,c:'#ffffff',c2:'#e4f2fc',s:1,sl:1,op:.34}],
 toy:[{n:200,v:[.5,.55,.2],b:.15,u:1,c:'#ffd25a',c2:'#ff9a3a',s:4,ek:1,sl:2},{n:18,v:[.3,.4,.1],b:.42,u:1,c:'#ffb040',c2:'#ff8030',s:0,ek:1,sl:1.6,op:.22}],
 terazi:[{n:170,v:[.7,.3,.1],b:.14,u:1,c:'#ffd070',c2:'#a8c8ff',s:4,ek:1,sl:1.4}],
 albasti:[{n:130,v:[-.6,.35,.1],b:.15,u:1,c:'#b070ff',c2:'#e0b8ff',s:4,ek:1,sl:1.8},{n:22,v:[-.5,.2,.1],b:.55,u:1,c:'#6a3aa8',c2:'#9a60d8',s:0,ek:1,sl:1.6,op:.16}]};
const OLGB=[46,20,42];
function olayKur({X,U,C,V,R,sc,az}){
 const S={},OL={value:0},B=[];let son=null,k0=null;
 const kur=k=>{if(S[k])return S[k];const G=new X.Group();
  const q=new X.Mesh(new X.PlaneGeometry(2,2),new X.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:X.CustomBlending,blendEquation:X.AddEquation,blendSrc:X.OneFactor,blendDst:X.OneMinusSrcAlphaFactor,uniforms:{T:U.T,N:U.N,NG:U.NG,AX:U.AX,OL},vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:CG_NS+'varying vec2 u;uniform float OL,NG,AX;void main(){vec2 p=vec2((u.x-.5)*AX,u.y);float r=length((u-.5)*vec2(1.25,1.2));vec3 c=vec3(0.);float a=0.;'+OLF[k]+'gl_FragColor=vec4(c*OL*(1.-.38*NG),a*OL*(1.-.45*NG));}'}));q.frustumCulled=false;q.renderOrder=k==='eclipse'?9:7;G.add(q);
  for(const o of OLT[k]||[]){const n=Math.round(o.n*(az?.55:1)),g=new X.InstancedBufferGeometry(),pl=new X.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);g.setAttribute('ip',new X.InstancedBufferAttribute(new Float32Array(Array.from({length:n*4},R)),4));
   const m=new X.Mesh(g,new X.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,...(o.ek?{blending:X.AdditiveBlending}:{}),uniforms:{T:U.T,NG:U.NG,OL,VV:{value:V(...o.v)},BX:{value:V(...OLGB)},CC:{value:C(o.c)},CE:{value:C(o.c2)},SZ:{value:o.b},UZ:{value:o.u},SL:{value:o.sl||0},YK:{value:o.s===3?4.5:1},OP:{value:o.op||1}},
    vertexShader:'attribute vec4 ip;varying vec2 u;varying float sd,al;uniform vec3 VV,BX;uniform float T,SZ,UZ,SL,YK;void main(){u=uv;sd=ip.w;vec3 p=fract(ip.xyz+VV*T*(.65+.7*sd)/BX);p=(p-vec3(.5,.0,1.))*BX+vec3(0.,-3.,10.);p.x+=sin(T*(.6+sd)+sd*40.)*SL;p.y+=cos(T*(.5+sd*.9)+sd*23.)*SL*.6;vec4 v=viewMatrix*vec4(p,1.);vec2 d=normalize((mat3(viewMatrix)*VV).xy+vec2(.0001,0.));if(UZ<1.5)d=vec2(0.,1.);vec2 q=vec2(d.y,-d.x);float s=SZ*(.6+.9*fract(sd*7.3))*2.;v.xy+=d*position.y*s*UZ+q*position.x*s;al=smoothstep(YK,YK+3.,-v.z)*smoothstep(38.,24.,-v.z);gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying vec2 u;varying float sd,al;uniform vec3 CC,CE;uniform float T,OL,OP,NG;void main(){vec2 q=u*2.-1.;float k;vec3 c=mix(CC,CE,fract(sd*13.7));'+[
     'k=exp(-dot(q,q)*3.2)*smoothstep(1.,.7,max(abs(q.x),abs(q.y)));',
     'k=smoothstep(1.,.15,length(q));',
     'float w=T*(1.4+sd*2.4)+sd*30.;q=mat2(cos(w),-sin(w),sin(w),cos(w))*q;q.y/=.30+.40*abs(sin(w*.7));k=smoothstep(.92,.78,length(vec2(q.x,q.y*(1.+abs(q.x)*.9))));c*=.72+.5*abs(sin(w*.7));',
     'float w=T*(2.+sd*4.)+sd*30.;q=mat2(cos(w),-sin(w),sin(w),cos(w))*q;float d=max(max(abs(q.x)*1.1,abs(q.y)*1.35),abs(q.x+q.y)*.85);k=smoothstep(.86,.76,d);c*=.65+.75*smoothstep(-.6,.6,q.y-q.x);',
     'k=(exp(-dot(q,q)*16.)*1.4+exp(-dot(q,q)*3.4)*.34)*smoothstep(1.,.8,length(q))*(.35+.65*pow(.5+.5*sin(T*(1.+sd*2.)+sd*60.),2.));'][o.s]+'k*=al*OL*OP*(1.-.30*NG);gl_FragColor='+(o.ek?'vec4(c*k,1.)':'vec4(c*(1.-.35*NG),k)')+';}'}));m.frustumCulled=false;m.renderOrder=10;G.add(m)}
  G.visible=false;sc.add(G);return S[k]=G};
 return{sars:0,sec(k,hemen){k=OLF[k]?k:null;son=k;if(hemen){if(k0&&k0!==k)S[k0].visible=false;k0=k;if(k)kur(k).visible=true;OL.value=k?1:0}},
  adim(dt){if(k0!==son){OL.value=Math.max(0,OL.value-dt*1.4);if(OL.value<=0||!k0){if(k0)S[k0].visible=false;k0=son;OL.value=0;if(k0)kur(k0).visible=true}}else if(k0&&OL.value<1)OL.value=Math.min(1,OL.value+dt*.85);this.sars=k0==='quake'?OL.value:0}}}
