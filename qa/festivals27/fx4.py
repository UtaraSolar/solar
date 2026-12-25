import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  s=sys.argv[1]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);er=[]
    c=await fx.ctx(b,{'width':1180,'height':900});g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:150]))
    for l in('en','ms','zh'):
      await g.goto(f'{fx.O}/?lang={l}&previewSeason={s}#home');await g.wait_for_timeout(5500);r=await g.evaluate("(()=>{const r=document.querySelector('#vscene').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");await g.screenshot(path=f'/tmp/l_{s}_{l}.png',clip={'x':r[0],'y':r[1],'width':r[2],'height':r[3]})
    await c.close();c=await fx.ctx(b,{'width':1400,'height':900});g=await c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:150]))
    for t in('quotation','ag','roi','credit'):
      await g.goto('about:blank');await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#{t}');await g.wait_for_timeout(6500);await g.screenshot(path=f'/tmp/t_{s}_{t}.png')
      print(s,t,await g.evaluate("[...document.querySelectorAll('.workspace-host iframe')].map(f=>f.contentDocument?.documentElement?.dataset.workshopSeason+' '+!!f.contentDocument?.querySelector('.scene-sky'))"))
    print(er);await b.close()
asyncio.run(main())
