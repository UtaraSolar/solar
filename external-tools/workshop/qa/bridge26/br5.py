exec(open('/tmp/br2.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');e=[]
    for iso in(None,'2026-12-25T23:30:00+08:00','2026-12-26T09:00:00+08:00','2026-12-31T09:00:00+08:00'):
      c=await b.new_context(viewport={'width':390,'height':844})
      if iso: await c.add_init_script(clock(iso))
      g=await c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:150]));await g.goto(P+'/?lang=ms');await g.wait_for_timeout(2300)
      print(iso,await g.evaluate("[document.documentElement.dataset.season,!!document.querySelector('.bridge-say'),!!document.querySelector('.brand-opening')]"));await g.goto(P+'/roi/');await g.wait_for_timeout(2000);print('  roi',await g.evaluate("document.querySelector('.season-controls')?.shadowRoot.querySelector('b').textContent"));await c.close()
    c=await b.new_context();g=await c.new_page();await g.goto(P+'/?previewSeason=countdown&bridge=1');await g.wait_for_timeout(2000);print('test switch off on production',await g.evaluate("!document.querySelector('.bridge-say')"),e);await b.close()
asyncio.run(main())
