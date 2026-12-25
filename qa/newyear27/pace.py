import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS);c=await fx.ctx(b,{'width':1920,'height':1000});g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:150]))
    await g.goto(fx.O+'/?lang=zh&previewSeason=countdown&nyAt=-9');await g.wait_for_timeout(2500)
    print('fps',await g.evaluate("(async()=>{const o=[];for(let k=0;k<8;k++){const a=performance.now();let n=0;while(performance.now()-a<2500){await new Promise(requestAnimationFrame);n++}o.push(Math.round(n/2.5))}return o})()"),er);await g.screenshot(path='/tmp/pc.png');await b.close()
asyncio.run(main())
