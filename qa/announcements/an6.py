import asyncio,sys;sys.path.insert(0,'/tmp')
from an import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);c=await b.new_context(viewport={'width':1300,'height':900},service_workers='block');g=await c.new_page();await g.goto(O+'/admin/?lang=zh');await g.wait_for_timeout(1500)
    await g.evaluate("document.documentElement.dataset.adminLimited='';document.getElementById('login').hidden=true;document.getElementById('editor').hidden=false");await g.wait_for_timeout(900);print(await g.evaluate("[...document.querySelectorAll('#deskNav button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':''))"),await g.locator('.notice-admin').is_visible());await b.close()
asyncio.run(main())
