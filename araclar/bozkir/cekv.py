# kare kare film: cekv.py cikti kare "js" ek
import asyncio,sys,http.server,threading,functools,socketserver,os,subprocess
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=sv.serve_forever,daemon=True).start()
out,n,js,kare,sayfa=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5];w,h=(int(sys.argv[6]),int(sys.argv[7]))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=await b.new_page(viewport={'width':w,'height':h});await g.goto(f'http://127.0.0.1:{sv.server_address[1]}/{sayfa}');await g.evaluate(js);await g.wait_for_function('window.OK',timeout=60000)
    f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(n):
      await g.evaluate(kare.replace('TT',str(i/24)));f.stdin.write(await g.screenshot(type='jpeg',quality=93))
    f.stdin.close();f.wait();await b.close()
asyncio.run(m())
