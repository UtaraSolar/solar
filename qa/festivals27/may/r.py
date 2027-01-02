exec(open('/tmp/w3/h1.py').read())
def clock(iso): return "(()=>{const O=Date.parse('%s')-Date.now(),D=Date;class N extends D{constructor(...a){a.length?super(...a):super(D.now()+O)}static now(){return D.now()+O}};window.Date=N})()"%iso
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (chrome(p) if eng=='chromium' else p.webkit.launch());errs=[]
      ok=lambda e:errs.append(str(e)[:160]) if 'ResizeObserver' not in str(e) else None
      out=[]
      for d in('2026-12-28','2027-05-11','2027-05-12','2027-05-18','2027-05-19','2027-05-20','2027-05-21','2027-09-10'):
        c=await ctx(b,1200,800);await c.add_init_script(clock(d+'T09:00:00+08:00'));g=await c.new_page();g.on('pageerror',ok);await g.goto(B+'/?lang=zh');await g.wait_for_timeout(1200);out.append(d[5:]+' '+await g.evaluate("document.documentElement.dataset.season"));await c.close()
      print(eng,out)
      for s in('original','christmas','countdown','cny','raya','merdeka','midautumn','haji','wesak'):
        c=await ctx(b,1024,800);g=await c.new_page();g.on('pageerror',ok);await g.goto(B+f'/?previewSeason={s}&lang=en#home');await g.wait_for_timeout(3000)
        r=await g.evaluate("[document.documentElement.dataset.season,document.documentElement.classList.contains('scene-live'),document.documentElement.scrollWidth>innerWidth,getComputedStyle(document.documentElement).getPropertyValue('--glint')]")
        if s in('haji','wesak'):
          await g.locator('#theme-peek').click();await g.wait_for_timeout(500);r.append(await g.locator('#theme-sheet li').count());await g.screenshot(path=f'/tmp/w3/sheet_{eng}.png')
        print(' ',r);await c.close()
      print(errs);await b.close()
asyncio.run(main())
