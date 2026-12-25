import asyncio,sys;sys.path.insert(0,'/tmp')
from anp import *
O='https://spower-tools.pages.dev'
from barx import BAR
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    for path,vp in(('/?lang=zh#home',(1400,900)),('/?lang=ms#home',(390,844)),('/?lang=en#roi',(1400,900)),('/roi/?lang=zh',(1200,800)),('/quotation/workbench?lang=zh',(1200,800)),('/ag-beta/agreement/?lang=zh',(1200,800)),('/instalment/?lang=zh',(1200,800)),('/energy-studio/?lang=zh',(1200,800))):
      c=await b.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers='block');await c.add_init_script(fx.GL);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:150]));g.on('console',lambda m:er.append(m.text[:170]) if m.type=='error' and ('Security' in m.text or 'announcements' in m.text) else None);await g.goto(O+path);await g.wait_for_timeout(5000);print(path,await g.evaluate(BAR),er)
      if path.startswith('/?lang=zh'):await g.locator('#notice-bell').click();await g.wait_for_timeout(500);print('box items',await g.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelectorAll('.tray .item').length"))
      await c.close()
    # real sign-in screen of the live test admin, without an account
    c=await b.new_context(viewport={'width':1300,'height':900},service_workers='block');await admin(c);g=await login(c);print('admin',await g.locator('.na-say').inner_text(),g.errs);await g.screenshot(path='/tmp/live_adminp.png');await b.close()
asyncio.run(main())
