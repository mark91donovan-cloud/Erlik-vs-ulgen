# otag manzarasi: pan.py <resim klasoru>
import asyncio,sys,http.server,threading,functools,socketserver,base64,io
from playwright.async_api import async_playwright
from PIL import Image
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=sv.serve_forever,daemon=True).start()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page();g.on('pageerror',lambda e:print('ERR',e));await g.goto(f'http://127.0.0.1:{sv.server_address[1]}/pan.html');u=await g.evaluate('pan()');await b.close();return u
i=Image.open(io.BytesIO(base64.b64decode(asyncio.run(m()).split(',')[1]))).convert('RGB');i.save(sys.argv[1]+'/otag_manzara.webp',quality=68,method=6);print(i.size)
w,h=i.size;o=Image.new('RGB',(w//4+4,h*4+12));[o.paste(i.crop((k*w//4,0,(k+1)*w//4,h)),(0,k*(h+4))) for k in range(4)];o.save('p1.png')
