import asyncio,shot
from playwright.async_api import async_playwright
from perf import I
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=await b.new_context(viewport={'width':1600,'height':900},service_workers='block');await c.add_init_script(I);await shot.patch(c);g=await c.new_page();await g.goto(shot.O+'/?lang=zh&previewSeason=cny');await g.wait_for_timeout(1500);await g.keyboard.press('Escape');await g.wait_for_timeout(2500);await g.screenshot(path='S0.jpg',type='jpeg');v=Image.new('RGB',(1300,1000))
    for k in range(3):
      await g.wait_for_function("((performance.now()/1000%%3600+40)%%15/15*1.55-.05)>%s&&((performance.now()/1000%%3600+40)%%15/15*1.55-.05)<%s"%((.36,.42,.5)[k],(.40,.46,.54)[k]),timeout=20000);await (await g.query_selector('#vscene')).screenshot(path='x.png');v.paste(Image.open('x.png').convert('RGB'),(0,325*k))
    v.save('D.jpg',quality=93);await b.close()
asyncio.run(main())
