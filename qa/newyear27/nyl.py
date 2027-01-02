import asyncio,sys,os;os.environ['LIVE']='1';sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
F="!!document.querySelector('#ny-film[open]')"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);er=[]
    for vp in({'width':1400,'height':900},{'width':390,'height':844}):
      c=await fx.ctx(b,vp);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:150]));await g.goto(fx.O+'/?lang=zh#home');await g.wait_for_timeout(4000)
      print('today',await g.evaluate("[document.documentElement.dataset.season,typeof SpowerNewYear]"))
      await g.locator('#theme-peek').click();await g.wait_for_timeout(700);await g.screenshot(path=f"/tmp/sheet{vp['width']}.png")
      li=g.locator('#theme-sheet li').nth(2)
      for n,w in((1,16500),(2,3500),(3,6000)):
        await li.locator('.play').nth(n).click();await g.wait_for_timeout(w);print(n,g.url.split('?')[1],await g.evaluate(F),await g.evaluate("document.querySelector('#ny-film .say')?.innerText"))
        if n<3:await g.locator('#ny-film button').click()
        await g.wait_for_timeout(1200);await g.locator('#theme-peek').click();li=g.locator('#theme-sheet li').nth(2)
      await g.locator('#theme-sheet .today').click();await g.wait_for_timeout(3000);print('back',g.url.split('?')[1]);await c.close()
    print(er);await b.close()
asyncio.run(main())
