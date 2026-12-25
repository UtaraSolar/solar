import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  s=sys.argv[1]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    c=await fx.ctx(b,{'width':1400,'height':900});g=await c.new_page();await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#home');await g.wait_for_timeout(7000)
    for w in(790,1024,1180,1400,1920):
      await g.set_viewport_size({'width':w,'height':900});await g.wait_for_timeout(2500);r=await g.evaluate("(()=>{const r=document.querySelector('#vscene').getBoundingClientRect(),q=document.querySelector('#vscene .library-search').getBoundingClientRect(),m=document.querySelector('#vgift').getBoundingClientRect();return [r.x,r.y,r.width,r.height,m.top-q.bottom,document.querySelector('.scene-lines').hidden]})()");print(s,w,[round(float(x)) for x in r]);await g.screenshot(path=f'/tmp/w_{s}_{w}.png',clip={'x':r[0],'y':r[1],'width':r[2],'height':r[3]})
    await c.close()
    c=await fx.ctx(b,{'width':390,'height':844});g=await c.new_page();await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#home');await g.wait_for_timeout(8000);await g.screenshot(path=f'/tmp/w_{s}_m.png');await b.close()
asyncio.run(main())
