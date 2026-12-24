# cek.py cikti "js" [w h] [sayfa]
import asyncio,sys,http.server,threading,functools,socketserver
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=sv.serve_forever,daemon=True).start()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    w,h=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (1500,900)
    g=await b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda e:print('C',e.text[:600]) if e.type in('error','log') else None)
    await g.goto(f'http://127.0.0.1:{sv.server_address[1]}/'+(sys.argv[5] if len(sys.argv)>5 else 'fig.html'));r=await g.evaluate(sys.argv[2]);r and print(r)
    await g.wait_for_function('window.OK',timeout=90000);await g.screenshot(path=sys.argv[1]);await b.close()
asyncio.run(m())
