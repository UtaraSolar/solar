import asyncio
exec(open('/tmp/br.py').read().split("STEP=")[0])
P='https://spower-tools.pages.dev'
def clock(iso): return "(()=>{const O=Date.parse('%s')-Date.now(),D=Date;class N extends D{constructor(...a){a.length?super(...a):super(D.now()+O)}static now(){return D.now()+O}};window.Date=N})()"%iso
async def main():
  async with async_playwright() as p:
    for eng in ('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());bad=[]
      async def ctx(iso,**k):
        c=await b.new_context(viewport={'width':1280,'height':720},**k);await c.route('**/*',route);await c.add_init_script(clock(iso)+(';try{localStorage.setItem("spower-guide30-seen","1")}catch{}' if 0 else ''));return c
      async def look(c,path='/?lang=zh',wait=2200):
        g=await c.new_page();g.on('pageerror',lambda e:bad.append(str(e)[:160]) if 'ResizeObserver' not in str(e) else None)
        await g.goto(P+path,wait_until='domcontentloaded');await g.wait_for_timeout(wait)
        return g,await g.evaluate("[document.documentElement.dataset.season,!!document.querySelector('.bridge-say'),!!document.querySelector('.brand-opening'),localStorage.getItem('spower:bridge26')]")
      for iso,k,path in [('2026-12-25T23:50:00+08:00',{},'/?lang=zh'),('2026-12-30T22:00:00+08:00',{},'/?lang=en'),('2026-12-31T09:00:00+08:00',{},'/?lang=zh'),('2027-01-02T09:00:00+08:00',{},'/?lang=zh'),('2026-12-26T09:00:00+08:00',{'reduced_motion':'reduce'},'/?lang=zh'),('2026-12-26T09:00:00+08:00',{},'/?lang=zh#roi')]:
        c=await ctx(iso,**k);g,r=await look(c,path);print(eng,iso[:16],k,path,r);await c.close()
      c=await ctx('2026-12-26T09:00:00+08:00');g,r=await look(c);print(eng,'26 first',r);await g.wait_for_timeout(13500);print('  opening gone',await g.evaluate("!document.querySelector('.brand-opening')"),'remembered before moving',await g.evaluate("localStorage.getItem('spower:bridge26')"))
      await g.mouse.move(300,300);await g.mouse.move(310,320);await g.mouse.click(640,300);await g.wait_for_timeout(300);print('  after moving',await g.evaluate("localStorage.getItem('spower:bridge26')"))
      g2,r=await look(c);print('  second tab',r);await c.close()
      # empty room
      c=await ctx('2026-12-26T00:01:00+08:00');g,r=await look(c,wait=15000);await g.evaluate("(()=>{const n=Date.now;Date.now=()=>n()+8*36e5})()");await g.mouse.move(200,200);await g.wait_for_timeout(3000);print('    at',await g.evaluate("document.elementFromPoint(200,200).tagName+' '+[...document.querySelectorAll('dialog[open]')].map(d=>d.id)"));print('  empty room, back',await g.evaluate("[!!document.querySelector('.bridge-say'),localStorage.getItem('spower:bridge26')]"));await c.close()
      # skip
      c=await ctx('2026-12-28T09:00:00+08:00');g,r=await look(c);await g.locator('.opening-skip').click();await g.wait_for_timeout(500);print('  skip',await g.evaluate("[!!document.querySelector('.brand-opening'),localStorage.getItem('spower:bridge26')]"))
      if eng=='chromium':
        g=await c.new_page();await g.goto(P+'/roi/?lang=zh');await g.wait_for_timeout(2500);print('  roi theme',await g.evaluate("document.querySelector('.season-controls')?.shadowRoot.querySelector('b').textContent"))
      print(eng,'errors',bad);await b.close()
asyncio.run(main())
