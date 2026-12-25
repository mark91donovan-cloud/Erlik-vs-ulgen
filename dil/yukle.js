// Dil yukleyicisi (build.py sayfaya koyar). 1) dili secer  2) sabit sayfa yazilarini cevirir  3) oyunu, Ingilizce ise yamalarla, calistirir
/*BAS*/
(function(){
  window.EVU_DILSEC=function(){var d='oto';try{d=JSON.parse(localStorage.getItem('evu_opt')||'{}').dil||'oto'}catch(e){}
    if(d!=='tr'&&d!=='en')d=/^tr\b/i.test((navigator.languages&&navigator.languages[0])||navigator.language||'tr')?'tr':'en';return d};
  window.EVU_DIL=window.EVU_DILSEC();document.documentElement.lang=window.EVU_DIL;
  try{if(window.EVUAndroid&&EVUAndroid.dil)EVUAndroid.dil(window.EVU_DIL)}catch(e){}
})();
/*GOVDE*/
if(window.EVU_DIL==='en')(function(){var M=/*HTML*/{},w=document.createTreeWalker(document.body,5),n;
  while(n=w.nextNode()){if(n.nodeType===3){var t=n.nodeValue.trim();if(M[t])n.nodeValue=n.nodeValue.replace(t,M[t])}
    else['title','placeholder','alt'].forEach(function(a){var v=n.getAttribute(a);if(v&&M[v.trim()])n.setAttribute(a,M[v.trim()])})}
})();
/*SON*/
(function(){var e=document.getElementById('oyun'),s=e.textContent;e.remove();
  if(window.EVU_DIL==='en'){var Y=JSON.parse(document.getElementById('oyun_en').textContent),o=[],k=0;
    for(var i=0;i<Y.length;i+=3){var p=k+Y[i];o.push(s.slice(k,p),Y[i+2]);k=p+Y[i+1]}o.push(s.slice(k));s=o.join('')}
  var c=document.createElement('script');c.textContent=s;var b=document.currentScript;if(b&&b.nonce)c.nonce=b.nonce;document.body.appendChild(c);
})();
