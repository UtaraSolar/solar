import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);er=[]
    c=await fx.ctx(b,{'width':1920,'height':1000});g=await c.new_page();await g.goto(fx.O+'/?lang=zh&previewSeason=countdown&nyAt=-9');await g.wait_for_timeout(2000)
    print('draw ms',await g.evaluate("(async()=>{const r={};SpowerNewYear.still(1);for(const t of [1,6,12.4,16,20,22.6,26]){const a=performance.now();for(let i=0;i<12;i++)SpowerNewYear.still(t+i*.016);r[t]=+((performance.now()-a)/12).toFixed(1)}return r})()"));await c.close()
    for l in('en','ms'):
      for tag,vp in(('d',{'width':1400,'height':800}),('m',{'width':360,'height':740})):
        c=await fx.ctx(b,vp);g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:150]));await g.goto(fx.O+f'/?lang={l}&previewSeason=countdown&nyAt=130000');await g.wait_for_timeout(2000)
        for t in(15,28.5):await g.evaluate("t=>SpowerNewYear.still(t)",t);await g.wait_for_timeout(900);await g.screenshot(path=f'/tmp/nl_{tag}{l}{t}.png')
        await c.close()
    c=await b.new_context(reduced_motion='reduce',service_workers='block',viewport={'width':1400,'height':800});await c.add_init_script(fx.GL)
    import os
    async def s(r):
      f=r.request.url.split('?')[0].split('.dev/')[-1]
      if f in fx.CH and os.path.exists(fx.R+f):await r.fulfill(path=fx.R+f,content_type=fx.CT.get(f.split('.')[-1],'text/plain'))
      else:await r.continue_()
    await c.route(fx.O+'/**',s);g=await c.new_page();await g.goto(fx.O+'/?lang=zh&previewSeason=countdown&nyAt=-6');await g.wait_for_timeout(9000);print('reduced',await g.evaluate("[!!document.querySelector('#ny-film'),document.documentElement.className,document.querySelector('.ny-clock')?.textContent]"));await b.close()
    b=await p.webkit.launch();c=await fx.ctx(b,{'width':1400,'height':800});g=await c.new_page();g.on('pageerror',lambda e:er.append('wk '+str(e)[:150]) if 'access control' not in str(e) else None);await g.goto(fx.O+'/?lang=zh&previewSeason=countdown&nyAt=-9');await g.wait_for_timeout(2500)
    for t in(5.6,16,28):await g.evaluate("t=>SpowerNewYear.still(t)",t);await g.wait_for_timeout(700);await g.screenshot(path=f'/tmp/nl_w{t}.png')
    print(er);await b.close()
asyncio.run(main())
