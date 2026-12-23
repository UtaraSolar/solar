import asyncio,shot,sys
from playwright.async_api import async_playwright
from perf import I
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    for n,at,x,m in(('1月29', '2027-01-29T12:00:00+08:00', '', 0),('1月30', '2027-01-30T00:05:00+08:00', '', 0),('除夕', '2027-02-05T20:00:00+08:00', '', 0),('初一', '2027-02-06T00:05:00+08:00', '', 0),('初二', '2027-02-07T09:00:00+08:00', '', 0),('初七', '2027-02-12T09:00:00+08:00', '', 0),('初八夜', '2027-02-13T19:00:00+08:00', '', 0),('初九', '2027-02-14T09:00:00+08:00', '', 0),('元宵', '2027-02-20T09:00:00+08:00', '', 0),('2月21', '2027-02-21T00:05:00+08:00', '', 0),('3月7', '2027-03-07T12:00:00+08:00', '', 0),('3月8', '2027-03-08T00:05:00+08:00', '', 0),('3月12', '2027-03-12T23:00:00+08:00', '', 0),('3月13', '2027-03-13T00:05:00+08:00', '', 0)):
      c=await b.new_context(viewport={'width':390,'height':844} if m else {'width':1440,'height':810},service_workers='block',is_mobile=bool(m),has_touch=bool(m));await c.add_init_script(I+(";localStorage.setItem('spower.workshop.appearance.v1','original')" if x else ''))
      await c.add_init_script("{const D=Date,o=D.parse('%s')-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}}"%at)
      if '--live' not in sys.argv:await shot.patch(c)
      g=await c.new_page();e=[];g.on('pageerror',lambda q:e.append(str(q)[:120]));await g.goto(shot.O+'/?lang=zh');await g.wait_for_timeout(1500);await g.keyboard.press('Escape');await g.wait_for_timeout(2800)
      print(n,await g.evaluate("[document.documentElement.dataset.season,document.querySelector('.scene-sky.on')?'新背景':document.querySelector('.noel-sky.on')?'极光':'旧',document.documentElement.classList.contains('brand-opening-active'),(document.querySelector('.scene-lines:not([hidden]),.noel-lines:not([hidden])')?.innerText||'').replace(/\\n+/g,'｜'),document.querySelector('#vdate')?.innerText]"),e,flush=True);await c.close()
    await b.close()
asyncio.run(main())
