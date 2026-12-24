# harita ve atli resimlerini uretir: pisir.py <resim klasoru> <js klasoru>
import asyncio,sys,http.server,threading,functools,socketserver,base64,io,json
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=sv.serve_forever,daemon=True).start()
im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
async def bir(b,f):
    g=await b.new_page(viewport={'width':600,'height':400});g.on('pageerror',lambda e:print('ERR',e));await g.goto(f'http://127.0.0.1:{sv.server_address[1]}/pis.html');return await g.evaluate(f+'()')
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);R=await asyncio.gather(bir(b,'pis'),bir(b,'atl'));await b.close();return R
P,A=asyncio.run(m());D,J=sys.argv[1:3]
im(P['renk']).convert('RGB').save(D+'/boz_harita.webp',quality=77,method=6)
mk=np.array(im(P['maske']).convert('RGB').resize((1404,600),Image.LANCZOS));kn=np.round(np.array(im(P['kimlik']).convert('RGB'))[::2,::2,0]/255*16).astype(int)
k=np.where(np.isin(kn,range(1,16)),kn,0)
for _ in range(6): # komsulara tasir (kenar yumusatmasi icin)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        s=np.roll(k,(dy,dx),(0,1));k=np.where(k==0,s,k)
q=lambda a:(np.round(a/255*8)/8*255).astype('uint8')
Image.fromarray(np.dstack([q(mk[...,0]),(k*16).astype('uint8'),q(mk[...,2])])).save(D+'/boz_maske.webp',lossless=True,method=6)
c=im(A['renk']).convert('RGBA');a=np.array(c);ms=np.array(im(A['maske']).convert('L'))
c.save(D+'/boz_atli.webp',quality=70,method=6,alpha_quality=60);Image.fromarray(ms).resize((c.width//2,c.height//2),Image.LANCZOS).convert('RGB').save(D+'/boz_atlim.webp',quality=70,method=6)
print(json.dumps({k:P[k] for k in('b','s','kam')},ensure_ascii=False)[:700],A['uc'][:3])
open(J+'/bozveri.json','w').write(json.dumps({'h':P['h'],'b':P['b'],'s':P['s'],'kam':P['kam'],'y':P['y'],'yn':P['yn'],'uc':A['uc']},ensure_ascii=False,separators=(',',':')))
