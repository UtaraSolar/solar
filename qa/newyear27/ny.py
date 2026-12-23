import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    for dev,vp,ts in(('d',{'width':1400,'height':800},(1.3,2.2,5.6,11.5,12.3,13.3,15,18,21,23,24.5,26,28.5)),('m',{'width':390,'height':844},(1.5,5.6,15,18,23.2,28.5))):
      c=await fx.ctx(b,vp);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:er.append(m.text[:150]) if m.type=='error' and 'CORS' not in m.text and 'ERR_F' not in m.text else None)
      await g.goto(fx.O+'/?lang=zh&previewSeason=countdown&nyAt=-9');await g.wait_for_timeout(2500)
      print(dev,await g.evaluate("[!!document.querySelector('#ny-film[open]'),document.documentElement.className]"),er)
      if not await g.evaluate("!!document.querySelector('#ny-film[open]')"):await g.screenshot(path='/tmp/nyfail.png');continue
      for i,t in enumerate(ts):
        await g.evaluate("t=>SpowerNewYear.still(t)",t);await g.wait_for_timeout(900);await g.screenshot(path=f'/tmp/ny_{dev}{i:02d}.png')
      print(er);await c.close()
    await b.close()
asyncio.run(main())
