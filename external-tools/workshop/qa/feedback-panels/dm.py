exec(open('/tmp/fb1.py').read())
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[]
      for s,w,h,l in(('cny',1280,800,'zh'),('christmas',390,844,'ms')):
        c=await ctx(b,w,h);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]) if 'ResizeObserver' not in str(e) else None);await g.goto(B+f'/?previewSeason={s}&lang={l}#home');await g.wait_for_timeout(5000)
        D=g.locator('spower-notice-demo');shot=lambda n:g.screenshot(path=f'/tmp/d_{eng}_{w}_{n}.png')
        await D.locator('.open').click();await g.wait_for_timeout(500);await shot('pick');print(eng,w,'ways',await D.locator('.way').count())
        await D.locator('.pickbox footer .btn').click();names=['normal','important','corner','must','queue','bell','tray','festival']
        for i,n in enumerate(names):
          await g.wait_for_timeout(1150 if n!='festival' else 950);await shot(n)
          st=await g.evaluate("""()=>{const d=document.querySelector('spower-notice-demo').shadowRoot,l=document.querySelector('spower-notices-demo')?.shadowRoot;return [d.querySelectorAll('.pop').length,d.querySelectorAll('dialog[open]').length,l?.querySelectorAll('.bar').length||0,d.querySelector('.remote b')?.textContent]}""");print('  ',n,st)
          if n in('must','queue'):
            await D.locator('.mustbox .gold').click();
            if n=='queue':await g.wait_for_timeout(700);await D.locator('.mustbox .gold').click()
          elif n=='tray':await D.locator('.tray .remote .gold').click()
          elif i<7:await D.locator('.remote .gold').click()
        real=await g.evaluate("getComputedStyle(document.querySelector('spower-notices')).display");await D.locator('.remote .btn').last.click();await g.wait_for_timeout(400)
        print('  real bar while demo:',real,'after stop:',await g.evaluate("document.querySelector('spower-notices').style.display===''&&!document.querySelector('spower-notices-demo')&&!document.querySelector('spower-notice-demo').shadowRoot.querySelector('.remote,.pop,dialog')"),'read marks untouched',await g.evaluate("!Object.keys(localStorage).some(k=>k.includes('demo-'))"),'overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"));await c.close()
      print(errs);await b.close()
asyncio.run(main())
