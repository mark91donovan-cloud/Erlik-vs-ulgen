import asyncio,os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2];OUT=os.environ.get('EVU_SHOT_DIR','/tmp/evu_ekran');os.makedirs(OUT,exist_ok=True)
CHROME=os.environ.get('CHROME_PATH','/usr/bin/google-chrome')
import sys,json
from playwright.async_api import async_playwright
# usage: scr.py d|m out_prefix 'js1' 'js2' ...  (her js'den sonra ekran görüntüsü)
MOB=sys.argv[1]=='m';pre=sys.argv[2];steps=sys.argv[3:]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME,args=['--allow-file-access-from-files'])
    if MOB: ctx=await b.new_context(locale='tr-TR',viewport={'width':915,'height':412},device_scale_factor=2,is_mobile=True,has_touch=True)
    else: ctx=await b.new_context(locale='tr-TR',viewport={'width':1600,'height':900})
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
    await pg.add_init_script("localStorage.setItem('evu_tut_done','1');localStorage.setItem('evu_profiles',JSON.stringify({list:[{id:1,name:'Ozan',ns:''}],cur:1,next:2}))")
    await pg.goto('file:///tmp/mob/oyun/index.html' if MOB else (ROOT/'Erlik vs Ulgen.html').as_uri());await pg.wait_for_timeout(2500)
    if MOB:
      await pg.touchscreen.tap(457,206);await pg.wait_for_timeout(5000);await pg.evaluate("__evuGeri()");await pg.wait_for_timeout(1000)
    else:
      await pg.mouse.click(800,450);await pg.wait_for_timeout(4000);await pg.keyboard.press('Escape');await pg.wait_for_timeout(800)
    await pg.evaluate("Object.keys(GUIDES).forEach(k=>localStorage.setItem('evu_gd3_'+k,'1'));if(GD)endGuide()")
    for i,s in enumerate(steps):
      w=1200
      if s.startswith('W'):
        w=int(s[1:s.index(':')]);s=s[s.index(':')+1:]
      try:
        r=await pg.evaluate(s)
        if r is not None: print(i,'->',json.dumps(r,ensure_ascii=False)[:1500])
      except Exception as e: print(i,'EXC',str(e)[:400])
      await pg.wait_for_timeout(w)
      await pg.screenshot(path=f'{OUT}/{pre}{i}.png')
    print('ERR',errs[:10]);await b.close()
asyncio.run(main())
