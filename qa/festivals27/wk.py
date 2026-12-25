import asyncio,sys,os;os.environ['LIVE']='1';sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    for eng in('webkit','nogl'):
      b=await p.webkit.launch() if eng=='webkit' else await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-gpu','--disable-3d-apis'])
      for s in('merdeka','midautumn'):
        c=await fx.ctx(b,{'width':1400,'height':900});g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:150]));await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#home');await g.wait_for_timeout(8000);await g.screenshot(path=f'/tmp/w_{eng}_{s}.png',clip={'x':0,'y':60,'width':1400,'height':480});print(eng,s,await g.evaluate("document.documentElement.className"),er);await c.close()
      await b.close()
asyncio.run(main())
