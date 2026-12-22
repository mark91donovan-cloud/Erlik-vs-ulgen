const mk=()=>{const f=function(){return P};const P=new Proxy(f,{get(t,k){if(k===Symbol.toPrimitive)return ()=>0;if(k==='length')return 0;if(k===Symbol.iterator)return function*(){};if(k==='then')return undefined;if(k==='classList')return {add(){},remove(){},contains(){return true},toggle(){}};if(k==='style')return new Proxy({},{set(){return true},get(t,kk){return kk==='setProperty'?()=>{}:''}});return P},set(){return true},apply(){return P},construct(){return P}});return P};
global.window=global;
global.document=mk();global.localStorage={getItem(){return null},setItem(){},removeItem(){}};
global.matchMedia=()=>({matches:true});global.addEventListener=()=>{};global.requestAnimationFrame=()=>0;global.cancelAnimationFrame=()=>{};
global.innerWidth=1600;global.innerHeight=900;global.AudioContext=undefined;global.webkitAudioContext=undefined;
global.performance=global.performance||{now:()=>Date.now()};
if(typeof global.Storage==='undefined'){global.Storage=function(){};Storage.prototype.getItem=function(){return null};Storage.prototype.setItem=function(){};Storage.prototype.removeItem=function(){}}
global.location={protocol:'https:',href:'',search:'',hash:''};global.navigator={userAgent:'node',onLine:true,vibrate(){}};global.Image=function(){};global.screen={};
