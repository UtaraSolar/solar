exec(open('/tmp/fb1.py').read())
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    for s in ['original','christmas','countdown','cny','raya','merdeka','midautumn']:
      for w,h,l in((1360,850,'zh'),(390,844,'ms')):
        c=await ctx(b,w,h,reduced_motion='reduce');g=await c.new_page();g.on('pageerror',lambda e:errs.append(s+str(e)[:160]));g.on('console',lambda m:errs.append(s+m.text[:160]) if m.type=='error' and 'Failed to load' not in m.text else None)
        await g.goto(B+f'/?previewSeason={s}&lang={l}');await g.wait_for_timeout(3500)
        await g.evaluate("document.querySelector('.feedback-entry').click()");await g.wait_for_timeout(400);await g.screenshot(path=f'/tmp/f_{s}_{w}.png')
        if s in('cny','christmas'):
          await g.locator('spower-feedback dialog .x').click();await g.wait_for_timeout(200)
          await g.evaluate("SpowerNotices.open()");await g.wait_for_timeout(400);await g.screenshot(path=f'/tmp/n_{s}_{w}.png');await g.locator('spower-notice-box dialog .x').click();await g.wait_for_timeout(200)
          await g.evaluate("document.getElementById('vote-card').shadowRoot.querySelector('button').click()");await g.wait_for_timeout(400);await g.screenshot(path=f'/tmp/v_{s}_{w}.png')
        await c.close()
    print(errs);await b.close()
asyncio.run(main())
