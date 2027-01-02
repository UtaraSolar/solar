import sys;sys.argv.append('live')
exec(open('/tmp/lg/h.py').read())
async def main():
  async with async_playwright() as p:
    for eng in('chrome','webkit'):
      b=await(chrome(p) if eng=='chrome' else p.webkit.launch());errs=[]
      for s in('christmas','original'):
        for w,h,l in((1280,800,'zh'),(390,844,'ms')):
          c=await b.new_context(viewport={'width':w,'height':h},service_workers='block');await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}");g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None)
          await g.goto(f'https://workshop-beta.spower-tools.pages.dev/?previewSeason={s}&lang={l}#home');await g.wait_for_timeout(6500)
          await g.evaluate("document.getElementById('my-account').click()");await g.wait_for_timeout(1800);print(eng,s,w,await g.evaluate("({open:document.getElementById('account-sheet').open,scene:!!document.querySelector('.si-scene'),button:!document.querySelector('#account-sheet #sign').disabled,seen:document.querySelector('#account-sheet #sign').getBoundingClientRect().bottom<=innerHeight})"));await g.screenshot(path=f'/tmp/lg/live_{eng}_{s}_{w}.png');await c.close()
      print(set(errs));await b.close()
asyncio.run(main())
