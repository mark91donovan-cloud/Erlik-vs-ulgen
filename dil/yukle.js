// Dil yukleyicisi (build.py sayfaya koyar). 1) dili secer  2) sabit sayfa yazilarini cevirir  3) oyunu, Turkce degilse yamalarla, calistirir
// Diller sayfada sikistirilmis (deflate + base64) durur; yalniz secilen acilir. Acici, eski WebView'larda da calissin diye elle yazildi (RFC 1951).
/*BAS*/
(function(){
  var L=['tr','en','ru','es','de'];
  window.EVU_DILSEC=function(){var d='oto';try{d=JSON.parse(localStorage.getItem('evu_opt')||'{}').dil||'oto'}catch(e){}
    if(L.indexOf(d)<0){d=((navigator.languages&&navigator.languages[0])||navigator.language||'tr').slice(0,3).toLowerCase().replace(/[-_].*/,'');if(L.indexOf(d)<0)d='en'}return d};
  window.EVU_DIL=window.EVU_DILSEC();document.documentElement.lang=window.EVU_DIL;
  try{if(window.EVUAndroid&&EVUAndroid.dil)EVUAndroid.dil(window.EVU_DIL)}catch(e){}
})();
/*GOVDE*/
if(window.EVU_DIL!=='tr')(function(){
  function ac(s,boy){var b=0,n=0,p=0,o=new Uint8Array(boy),q=0,LB=[],LE=[],DB=[],DE=[],i,x;
    function bit(k){while(n<k){b|=s.charCodeAt(p++)<<n;n+=8}var v=b&((1<<k)-1);b>>>=k;n-=k;return v}
    function agac(u){var C=new Uint16Array(16),F=new Uint16Array(16),S=[],i;for(i=0;i<u.length;i++)if(u[i])C[u[i]]++;for(i=1;i<16;i++)F[i]=F[i-1]+C[i-1];for(i=0;i<u.length;i++)if(u[i])S[F[u[i]]++]=i;return{C:C,S:S}}
    function coz(t){var k=0,f=0,i=0,l=1,c;for(;;l++){k|=bit(1);c=t.C[l];if(k-c<f)return t.S[i+k-f];i+=c;f=f+c<<1;k<<=1}}
    for(i=0,x=3;i<28;i++){LE[i]=i<4?0:(i>>2)-1;LB[i]=x;x+=1<<LE[i]}LE[28]=0;LB[28]=258;
    for(i=0,x=1;i<30;i++){DE[i]=i<2?0:(i>>1)-1;DB[i]=x;x+=1<<DE[i]}
    for(var son=0;!son;){son=bit(1);var t=bit(2),A,D,u=[];
      if(t===0){n=0;b=0;var l=s.charCodeAt(p)|s.charCodeAt(p+1)<<8;p+=4;while(l--)o[q++]=s.charCodeAt(p++);continue}
      if(t===1){for(i=0;i<288;i++)u[i]=i<144?8:i<256?9:i<280?7:8;A=agac(u);for(u=[],i=0;i<30;i++)u[i]=5;D=agac(u)}
      else{var hl=bit(5)+257,hd=bit(5)+1,hc=bit(4)+4,O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(i=0;i<19;i++)u[i]=0;for(i=0;i<hc;i++)u[O[i]]=bit(3);
        var K=agac(u);u=[];while(u.length<hl+hd){var y=coz(K);if(y<16)u.push(y);else{var v=y===16?u[u.length-1]:0,z=y===16?3+bit(2):y===17?3+bit(3):11+bit(7);while(z--)u.push(v)}}A=agac(u.slice(0,hl));D=agac(u.slice(hl))}
      for(;;){var y=coz(A);if(y<256)o[q++]=y;else if(y===256)break;else{y-=257;var g=LB[y]+bit(LE[y]),e=coz(D),m=q-DB[e]-bit(DE[e]);while(g--)o[q++]=o[m++]}}}
    return o}
  var P=JSON.parse(document.getElementById('oyun_dil').textContent)[window.EVU_DIL];
  var Y=window.EVU_YAMA=JSON.parse(new TextDecoder().decode(ac(atob(P[1]),P[0]))),M=Y.h,w=document.createTreeWalker(document.body,5),n;
  while(n=w.nextNode()){if(n.nodeType===3){var t=n.nodeValue.trim();if(M[t])n.nodeValue=n.nodeValue.replace(t,M[t])}
    else['title','placeholder','alt'].forEach(function(a){var v=n.getAttribute(a);if(v&&M[v.trim()])n.setAttribute(a,M[v.trim()])})}
})();
/*SON*/
(function(){var e=document.getElementById('oyun'),s=e.textContent;e.remove();
  if(window.EVU_YAMA){var Y=EVU_YAMA.y,o=[],k=0;window.EVU_YAMA=null;
    for(var i=0;i<Y.length;i+=3){var p=k+Y[i];o.push(s.slice(k,p),Y[i+2]);k=p+Y[i+1]}o.push(s.slice(k));s=o.join('')}
  var c=document.createElement('script');c.textContent=s;var b=document.currentScript;if(b&&b.nonce)c.nonce=b.nonce;document.body.appendChild(c);
})();
