import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);c=await fx.ctx(b,{'width':1400,'height':900});g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:150]));await g.goto(fx.O+'/?lang=zh&previewSeason=merdeka#home');await g.wait_for_timeout(2500)
    for s in('merdeka','midautumn','cny','raya','countdown'):
      await g.evaluate("s=>{document.getElementById('XX')?.remove();const d=document.createElement('div');d.id='XX';d.style.cssText='position:fixed;inset:0;z-index:9999;background:#000';document.body.append(d);window.PP=SpowerOpening.play(d,{theme:s})}",s);await g.wait_for_timeout(900)
      for i,t in enumerate((.7,1.3,2.3)):
        await g.evaluate("t=>PP.still(t)",t);await g.screenshot(path=f'/tmp/o2_{s}{i}.png')
    print(er);await b.close()
asyncio.run(main())
