import asyncio,sys,os;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    c=await b.new_context(viewport={'width':1400,'height':800},service_workers='block')
    async def s(r):
      f=r.request.url.split('?')[0].split('.dev/')[-1]
      if f in fx.CH and os.path.exists(fx.R+f):await r.fulfill(path=fx.R+f,content_type=fx.CT.get(f.split('.')[-1],'text/plain'))
      else:await r.continue_()
    await c.route(fx.O+'/**',s);g=await c.new_page();await g.goto(f'{fx.O}/?lang=zh&previewSeason=countdown&nyAt=40000');last=None
    for i in range(50):
      v=await g.evaluate("[...document.querySelectorAll('dialog[open]')].map(x=>x.id).join()")
      if v!=last:print(i*.4,v);last=v
      await g.wait_for_timeout(400)
    await b.close()
asyncio.run(main())
