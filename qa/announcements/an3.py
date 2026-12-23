import asyncio,sys;sys.path.insert(0,'/tmp')
from an import *
import datetime
BAR="(()=>{const r=document.querySelector('spower-notices')?.shadowRoot,o=document.querySelector('spower-notice-box')?.shadowRoot;return {bar:r?.querySelector('.bar b')?.textContent||null,must:o?.querySelector('.mustbox[open] h2')?.textContent||null,pop:o?.querySelector('.pop b')?.textContent||null,badge:document.querySelector('#notice-bell i')?.textContent}})()"
async def main():
  n={'id':'m1','level':'must','title':{'zh':'明天下午系统维护，请先存好资料','en':'System update tomorrow afternoon'},'body':{'zh':'12月25日下午 3 点到 4 点会更新系统。','en':'The system updates from 3 to 4 pm on 25 December.'},'targets':['centre','quotation','credit','roi','ag'],'startAt':'2026-12-23T00:00:00Z','endAt':'2026-12-29T00:00:00Z','link':{'url':'https://spower-tools.pages.dev/#quotation','label':{'zh':'打开报价','en':'Open quotation'}}}
  print(local('/v2/admin/publish','POST',json.dumps({'notice':n,'base':None}).encode())[0])
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);er=[]
    async def rd(path,vp=(1400,900),eng=b):
      c=await eng.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers='block',bypass_csp=True);await c.add_init_script(fx.GL);await setup(c);r=await c.new_page();r.on('pageerror',lambda e:er.append(path+str(e)[:200]) if 'access control' not in str(e) else None);await r.goto(O+path);await r.wait_for_timeout(5500);return r
    r=await rd('/?lang=en#credit');print('tool en',await r.evaluate(BAR));await r.screenshot(path='/tmp/c1.png')
    await r.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelector('.pop a').click()");await r.wait_for_timeout(2500);print('link ->',r.url,await r.evaluate(BAR))
    m=await rd('/?lang=ms#home',(390,844));print('ms phone',await m.evaluate(BAR));await m.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelector('.mustbox .gold').click()");await m.wait_for_timeout(400);await m.screenshot(path='/tmp/c2.png')
    for i,u in enumerate(('/roi/?lang=zh','/quotation/workbench?lang=zh','/ag-beta/agreement/?lang=zh')):
      q=await rd(u,(1200,800));print(u,await q.evaluate(BAR));await q.screenshot(path=f'/tmp/c{3+i}.png')
    w=await p.webkit.launch();q=await rd('/?lang=zh#home',(1200,800),w);print('webkit',await q.evaluate(BAR));await q.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelector('.mustbox .gold').click()");await q.wait_for_timeout(300);await q.locator('#notice-bell').click();await q.wait_for_timeout(700);await q.screenshot(path='/tmp/c6.png')
    # typing is not interrupted
    q=await rd('/?lang=zh#home');print(er);await b.close();await w.close()
    # admin on phone and in English
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);c=await b.new_context(viewport={'width':390,'height':844},service_workers='block',bypass_csp=True);await setup(c);await admin(c);g=await login(c,'en');await g.screenshot(path='/tmp/c7.png');await g.get_by_role('button',name='New notice').click();await g.wait_for_timeout(400);await g.screenshot(path='/tmp/c8.png',full_page=True);print(g.errs,await g.evaluate("document.documentElement.scrollWidth"));await b.close()
asyncio.run(main())
