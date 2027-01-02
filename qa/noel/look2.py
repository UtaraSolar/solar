import asyncio,shot
from playwright.async_api import async_playwright
from perf import I
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h,l in((1920,950,'zh'),(1440,810,'en'),(1366,700,'ms'),(1024,768,'zh'),(390,844,'zh')):
      m=w<900;c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=m,has_touch=m);await c.add_init_script(I);await shot.patch(c);g=await c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));await g.goto(shot.O+'/?lang='+l);await g.wait_for_selector('.noel-hero',state='attached',timeout=20000);await g.wait_for_timeout(4200)
      print(w,l,await g.evaluate("(()=>{const b=document.querySelector('.noel-lines');if(!b||b.hidden)return '没有字幕';const r=b.getBoundingClientRect(),t=document.querySelector('.noel-hero').getBoundingClientRect(),q=document.querySelector('#vgift').getBoundingClientRect();return {字:[b.innerText,r.left|0,r.right|0,b.querySelector('p').style.fontSize],按钮右:q.right|0,树左:(t.left+t.width/2-t.height*.33)|0}})()"),e)
      await (await g.query_selector('#vscene')).screenshot(path=f'B_{w}.png');await c.close()
    await b.close()
asyncio.run(main())
