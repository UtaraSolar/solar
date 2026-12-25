import asyncio,sys;sys.path.insert(0,'/tmp')
from an import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    for vp in((1400,900),(390,844)):
      c=await b.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers='block',bypass_csp=True);await c.add_init_script(fx.GL);await setup(c);r=await c.new_page();er=[];r.on('pageerror',lambda e:er.append(str(e)[:200]));await r.goto(O+'/?lang=zh#credit');await r.wait_for_timeout(5500);await r.screenshot(path=f'/tmp/d{vp[0]}.png');await r.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelector('.pop a').click()");await r.wait_for_timeout(2500);print('link',r.url,er)
      if vp[0]==1400:await r.goto('about:blank');await r.goto(O+'/ag-beta/agreement/?lang=zh');await r.wait_for_timeout(5000);await r.screenshot(path='/tmp/dag.png')
      await c.close()
    c=await b.new_context(viewport={'width':390,'height':844},service_workers='block',bypass_csp=True);await setup(c);await admin(c);g=await login(c,'zh');await g.get_by_role('button',name='写公告').click();await g.wait_for_timeout(500);print(await g.evaluate("[document.documentElement.scrollWidth,[...document.querySelectorAll('.notice-admin *')].filter(e=>e.getBoundingClientRect().right>391&&e.offsetWidth).slice(0,6).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right))]"));await g.screenshot(path='/tmp/d3.png');await b.close()
asyncio.run(main())
