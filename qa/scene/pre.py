import asyncio,shot,sys
from playwright.async_api import async_playwright
from perf import I
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    for n,at,x,m in(('26号23:58','2026-12-26T23:58:00+08:00','',0),('27号00:01','2026-12-27T00:01:00+08:00','',0),('31号23:50','2026-12-31T23:50:00+08:00','',0),('元旦00:05','2027-01-01T00:05:00+08:00','',0),('1月3号','2027-01-03T20:00:00+08:00','',0),('1月4号00:01','2027-01-04T00:01:00+08:00','',0),('1月4号 手机','2027-01-04T09:00:00+08:00','',1),('今天选原版','2026-12-23T15:45:00+08:00','original',0),('农历年','2027-02-06T10:00:00+08:00','',0),('开斋节','2027-03-10T10:00:00+08:00','',0)):
      c=await b.new_context(viewport={'width':390,'height':844} if m else {'width':1440,'height':810},service_workers='block',is_mobile=bool(m),has_touch=bool(m));await c.add_init_script(I+(";localStorage.setItem('spower.workshop.appearance.v1','original')" if x else ''))
      await c.add_init_script("{const D=Date,o=D.parse('%s')-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}}"%at)
      if '--live' not in sys.argv:await shot.patch(c)
      g=await c.new_page();e=[];g.on('pageerror',lambda q:e.append(str(q)[:120]));await g.goto(shot.O+'/?lang=zh');await g.wait_for_timeout(1500);await g.keyboard.press('Escape');await g.wait_for_timeout(2800)
      print(n,await g.evaluate("[document.documentElement.dataset.season,document.querySelector('.scene-sky.on')?'新背景':document.querySelector('.noel-sky.on')?'极光':'旧',document.documentElement.classList.contains('brand-opening-active'),(document.querySelector('.scene-lines:not([hidden]),.noel-lines:not([hidden])')?.innerText||'').replace(/\\n+/g,'｜'),document.querySelector('#vdate')?.innerText]"),e,flush=True);await c.close()
    await b.close()
asyncio.run(main())
