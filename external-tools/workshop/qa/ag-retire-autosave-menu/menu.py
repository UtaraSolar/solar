import asyncio,sys
exec(open('/tmp/rec/t.py').read().split('async def main')[0].replace("__file__","''"))
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    for w,h,l in((1360,900,'zh'),(390,844,'zh'),(360,740,'en'),(320,640,'ms')):
      c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block',has_touch=w<700);await c.route('**/*',rt)
      await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}")
      g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));await g.goto(O+'/?lang='+l);await g.wait_for_timeout(6500)
      print(w,l,await g.evaluate("[[...document.querySelectorAll('.app-tabbar>*')].map(e=>e.innerText.trim()+(e.scrollWidth>e.clientWidth?'!':'')).join(' / '),[...document.querySelectorAll('#vrail a[data-quick-tool]')].map(e=>e.dataset.quickTool).join(),[...document.querySelectorAll('#vgrid>[data-vid]')].map(e=>e.dataset.vid).join(),document.documentElement.scrollWidth>innerWidth]"))
      await g.screenshot(path=f'/tmp/nav/n_{w}.png')
      S='[data-shell-page=%s]' if w<700 else '#vrail [data-quick-tool=%s]'
      for k in('ag','home','quotation','home','credit','home','roi','ag') if w<700 else('ag','quotation','credit','roi','home'):
        el=g.locator(S%k)
        if not await el.is_visible():print('  bar hidden, going back');await g.go_back();await g.wait_for_timeout(1500)
        await el.click();await g.wait_for_timeout(3500 if k!='home' else 900);print('  ',k,'->',await g.evaluate("document.body.dataset.activeTool+' current:'+([...document.querySelectorAll('.app-tabbar [aria-current=page],#vrail [aria-current=page]')].filter(e=>e.offsetParent||e.getClientRects().length).map(e=>e.innerText.trim()).join())"))
      if w==390:
        await g.goto(O+'/roi/?lang=zh');await g.wait_for_timeout(2500);print('  roi page:',await g.evaluate("[...document.querySelectorAll('.app-tabbar>*')].map(e=>e.innerText.trim()+' '+(e.getAttribute('href')||'')).join(' / ')"));await g.screenshot(path='/tmp/nav/n_roi.png');await g.locator('[data-shell-page=ag]').click();await g.wait_for_timeout(6000);print('  ->',g.url,await g.evaluate("document.body.dataset.activeTool"))
      await c.close()
    print('errors',errs);await b.close()
asyncio.run(main())
