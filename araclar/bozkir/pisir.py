# yer, masa, su, atli resimleri ve bozveri.json: pisir.py <resim klasoru> <js klasoru>
import asyncio,sys,http.server,threading,functools,socketserver,base64,io,json,os
from playwright.async_api import async_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=sv.serve_forever,daemon=True).start()
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);
    async def bir(f):
      g=await b.new_page(viewport={'width':600,'height':400});g.on('pageerror',lambda e:print('ERR',e));await g.goto(f'http://127.0.0.1:{sv.server_address[1]}/pis.html');return await g.evaluate(f+'()')
    R=await asyncio.gather(bir('pis'),bir('atl'));await b.close();return R
P,A=asyncio.run(m());D,J=sys.argv[1:3]
im(P['yer']).convert('RGB').save(D+'/boz_yer.webp',quality=70,method=6);im(P['masa']).convert('RGB').resize((1100,1100),Image.LANCZOS).save(D+'/boz_masa.webp',quality=60,method=6);im(P['su']).convert('RGB').save(D+'/boz_su.webp',quality=80,method=6)
c=im(A['renk']).convert('RGBA');ms=im(A['maske']).convert('L');c.save(D+'/boz_atli.webp',quality=70,method=6,alpha_quality=60);ms.resize((c.width//2,c.height//2),Image.LANCZOS).convert('RGB').save(D+'/boz_atlim.webp',quality=70,method=6)
V={k:P[k] for k in('h','a','n','k','s','t','ir','y','yn')};V['uc']=A['uc']
open(J+'/bozveri.json','w').write(json.dumps(V,ensure_ascii=False,separators=(',',':')))
for f in('yer','masa','su','atli','atlim'):print(f,os.path.getsize(D+f'/boz_{f}.webp'))
print(P['n'],P['k'],P['t'],os.path.getsize(J+'/bozveri.json'))
