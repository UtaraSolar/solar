import asyncio
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev'
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[]
      for w,h,L in((1360,900,'zh'),(390,844,'ms'),(390,844,'en')):
        c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and('vot' in m.text or 'Security' in m.text) else None)
        await g.goto(O+'/?lang='+L);await g.wait_for_timeout(7000);print(eng,w,L,await g.evaluate("document.getElementById('vote-card').shadowRoot?.firstElementChild.innerText.replace(/\\n+/g,' | ')"),'overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"),'dialogs',await g.evaluate("[...document.querySelectorAll('dialog[open]')].map(d=>d.id||d.className).join()"))
        await g.evaluate("(document.querySelector(innerWidth>800?'#vvote':'x')||document.getElementById('vote-card').shadowRoot.querySelector('button')).click()")
        await g.wait_for_timeout(1500);print('  panel',await g.locator('#vote-card dialog[open]').count(),await g.locator('#vote-card form input').count());await c.close()
      g=await b.new_page();await g.goto(O+'/admin/?lang=zh');await g.wait_for_timeout(3500);print(' admin',await g.evaluate("document.body.innerText.length"),await g.evaluate("[...document.querySelectorAll('.notice-admin h2')].map(e=>e.textContent).join()"),errs);await b.close()
asyncio.run(main())
