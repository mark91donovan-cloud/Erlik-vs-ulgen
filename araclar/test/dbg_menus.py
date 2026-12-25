import asyncio,os,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
CHROME=os.environ.get('CHROME_PATH','/usr/bin/google-chrome')
import json,sys
from playwright.async_api import async_playwright
TEST=len(sys.argv)>1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME)
    pg=await b.new_page(locale='tr-TR',viewport={'width':1600,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pre='evut_' if TEST else 'evu_'
    await pg.add_init_script(f"localStorage.setItem('{pre}tut_done','1');localStorage.setItem('{pre}profiles',JSON.stringify({{list:[{{id:1,name:'Ozan',ns:''}}],cur:1,next:2}}))")
    f='Erlik vs Ulgen - Test (her sey acik).html' if TEST else 'Erlik vs Ulgen.html'
    await pg.goto((ROOT/f).as_uri());await pg.wait_for_timeout(1500)
    await pg.mouse.click(800,450);await pg.wait_for_timeout(5000);await pg.keyboard.press('Enter');await pg.wait_for_timeout(800)
    await pg.evaluate(f"Object.keys(GUIDES).forEach(k=>localStorage.setItem('{pre}gd3_'+k,'1'));if(GD)endGuide()")
    keys=await pg.evaluate("Object.keys(MENU)")
    res=[]
    for k in keys:
      r=await pg.evaluate("""k=>{try{showMenu(k,false);if(GD)endGuide();return 'ok '+document.querySelector('#menu').innerText.length}catch(e){return 'ERR '+e.message+' | '+(e.stack||'').split('\\n')[1]}}""",k)
      await pg.wait_for_timeout(250)
      res.append((k,r))
    # bitig tabs/pages, chars variants
    extra=["MS.dtab='prof';showMenu('bitig',false)","MS.dtab='kut';Object.keys(CHARS).forEach(c=>{MS.bitig=c;showMenu('bitig',false)})",
      "['sym','asym'].forEach(m=>['1p','2p'].forEach(k=>{MS.mode=m;MS.kind=k;Object.keys(CHARS).forEach(c=>{MS.chars={red:c.includes('ulgen')||CHARS[c].side==='blue'?'erlik':c,blue:CHARS[c].side==='blue'?c:'ulgen'};showMenu('chars',false)})}))",
      "Object.keys(XM_TELL).forEach(x=>{MS.xm=x;try{showMenu('xmodes',false)}catch(e){throw e}})",
      "['sky','under'].forEach(pa=>{MS.path=pa;MS.scnHero=pa==='sky'?'erlik':'ulgen';showMenu('map',false)})",
      "AGES.forEach(a=>{MS.age=a.key;showMenu('ages',false)})"]
    for e in extra:
      r=await pg.evaluate("""e=>{try{eval(e);return 'ok'}catch(er){return 'ERR '+er.message+' | '+(er.stack||'').split('\\n')[1]}}""",e)
      res.append((e[:40],r))
    for k,r in res:
      if not r.startswith('ok'):print(k,r)
    print('screens',len(keys));print('\n'.join(sorted(set(errs)))[:3000])
    await b.close()
asyncio.run(main())
