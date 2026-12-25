import sys;sys.argv.append('live')
exec(open('/tmp/vt.py').read())
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[]
      for w,h in((1360,900),(390,844)):
        c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}")
        g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.on('console',lambda m:errs.append(m.text[:220]) if m.type=='error' and('vot' in m.text or 'Security' in m.text) else None)
        await g.goto(O+'/?lang=zh');await g.wait_for_timeout(6500);print(eng,w,await g.evaluate("document.getElementById('vote-card').shadowRoot?.firstElementChild.innerText.replace(/\\n+/g,' | ')"),'overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"))
        await g.locator('#vote-card button').first.click();await g.wait_for_timeout(900);await g.screenshot(path=f'/tmp/L_{eng}_{w}.png')
        if eng=='chromium' and w==390:
          await g.locator('#vote-card form input').fill('测试想法（可以删除）');await g.locator('#vote-card form button').click();await g.wait_for_timeout(2500);print(' idea',await g.locator('#vote-card form .msg').inner_text(),'|',await g.locator('#vote-card .line').first.inner_text())
        await c.close()
      g=await b.new_page();g.on('pageerror',lambda e:errs.append('admin '+str(e)[:200]));await g.goto(O+'/admin/?lang=zh');await g.wait_for_timeout(3000);print(' admin parts',await g.evaluate("[...document.querySelectorAll('.notice-admin h2')].map(e=>e.textContent).join()"));print(errs);await b.close()
asyncio.run(main())
