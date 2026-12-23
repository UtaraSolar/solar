import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
F="!!document.querySelector('#ny-film[open]')"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);er=[]
    async def pg(vp={'width':1400,'height':800},q='previewSeason=countdown',at='-9',h='',fresh=False):
      c=await b.new_context(viewport=vp,service_workers='block') if fresh else await fx.ctx(b,vp)
      if fresh:
        import os
        async def s(r):
          f=r.request.url.split('?')[0].split('.dev/')[-1]
          if f in fx.CH and os.path.exists(fx.R+f):await r.fulfill(path=fx.R+f,content_type=fx.CT.get(f.split('.')[-1],'text/plain'))
          else:await r.continue_()
        await c.route(fx.O+'/**',s)
      g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.goto(f'{fx.O}/?lang=zh&{q}&nyAt={at}{h}');return c,g
    async def A():
      c,g=await pg(at='-26')
      for i in range(12):
        await g.wait_for_timeout(5000);print('A live',i*5+5,await g.evaluate(F),await g.evaluate("[document.querySelector('.ny-clock')?.className,document.querySelector('.ny-clock')?.textContent.slice(0,40),document.querySelector('#ny-film .say')?.textContent]"))
        if i==0:await g.screenshot(path='/tmp/nt_a.png')
      await g.screenshot(path='/tmp/nt_a2.png');await c.close()
    async def B():
      c,g=await pg(at='-16',h='#credit');await g.wait_for_timeout(6500);print('B tool pill',await g.evaluate("document.querySelector('#ny-pill')?.innerText"),await g.evaluate(F));await g.screenshot(path='/tmp/nt_b.png');await g.wait_for_timeout(14000);print('B after',await g.evaluate("document.querySelector('#ny-pill')?.innerText"),await g.evaluate(F));await g.screenshot(path='/tmp/nt_b2.png');await g.locator('#ny-pill .see').click();await g.wait_for_timeout(1500);print('B click film',await g.evaluate(F));await g.locator('#ny-film button').click();await g.wait_for_timeout(1500);print('B skipped',await g.evaluate(F),await g.evaluate("location.hash"));await c.close()
      c,g=await pg({'width':390,'height':844},at='-20',h='#credit');await g.wait_for_timeout(7000);await g.screenshot(path='/tmp/nt_bm.png');await c.close()
    async def C():
      c,g=await pg(q='previewSeason=original',at='800000');await g.wait_for_timeout(3500);print('C late jan10',await g.evaluate(F),await g.evaluate("document.querySelector('#ny-film .say')?.textContent"));await g.wait_for_timeout(3500);print('C',await g.evaluate("document.querySelector('#ny-film .say')?.innerText"));await g.screenshot(path='/tmp/nt_c.png');await g.wait_for_timeout(6500);print('C end',await g.evaluate(F),await g.evaluate("document.documentElement.className"));await c.close()
      c,g=await pg(at='40000',h='#quotation');await g.wait_for_timeout(5000);print('C2 tool no film',await g.evaluate(F));await g.evaluate("location.hash='#home'");await g.wait_for_timeout(2500);print('C2 back home -> film',await g.evaluate(F));await c.close()
      c,g=await pg(at='40000',fresh=True);await g.wait_for_timeout(16000);print('C3 fresh',await g.evaluate(F),await g.evaluate("[...document.querySelectorAll('dialog[open]')].map(x=>x.id)"));await g.screenshot(path='/tmp/nt_c3.png');await c.close()
      c,g=await pg(at='');await g.wait_for_timeout(3000);print('C4 no nyAt',await g.evaluate("typeof SpowerNewYear"),await g.evaluate("nyOn"));await c.close()
    await B();print(er)
    for h,at in((23.3,-2400),(23.95,-180),(23.99,-40)):
      c,g=await pg(at=str(at));await g.wait_for_timeout(9000);await g.screenshot(path=f'/tmp/nt_e{h}.png');await c.close()
    await b.close()
asyncio.run(main())
