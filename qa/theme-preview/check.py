import asyncio,os
from playwright.async_api import async_playwright
D='/home/claude/solar/external-tools/workshop/festival/';LIVE=os.environ.get('LIVE');O=os.environ.get('O','https://workshop-beta.spower-tools.pages.dev')
I="localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for tag,vp in(('d',{'width':1400,'height':900}),('m',{'width':390,'height':844})):
      c=await b.new_context(viewport=vp,service_workers='block');await c.add_init_script(I)
      if not LIVE:
        await c.route('**/festival/boot.js*',lambda r:r.fulfill(path=D+'boot.js',content_type='application/javascript'));await c.route('**/festival/theme-preview.js*',lambda r:r.fulfill(path=D+'theme-preview.js',content_type='application/javascript'));await c.route('**/festival/preview/*',lambda r:r.fulfill(path=D+'preview/'+r.request.url.split('/')[-1],content_type='image/webp'))
      g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]));await g.goto(O+'/?lang=zh#home');await g.wait_for_timeout(4000)
      if not await g.locator('#theme-peek').count():print('no button on',O);await c.close();continue
      await g.screenshot(path=f'/tmp/th_{tag}0.png');await g.locator('#theme-peek').click();await g.wait_for_timeout(1200);await g.screenshot(path=f'/tmp/th_{tag}1.png')
      st="[document.documentElement.dataset.season,location.search+location.hash,!!document.querySelector('.opening-skip,[class*=opening]:not(script)'),document.querySelector('#vscene')?.offsetHeight>0]"
      for n in range(7):
        if not await g.locator('#theme-sheet[open]').count():await g.locator('#theme-peek').click()
        await g.locator('#theme-sheet .pick').nth(n).click();await g.wait_for_timeout(2500);print(tag,n,await g.evaluate(st))
      for n in(5,6) if tag=='d' else(5,):
        await g.locator('#theme-peek').click();await g.locator('#theme-sheet .play').nth(n).click();await g.wait_for_timeout(1500);print(tag,'opening',n,await g.evaluate(st));await g.screenshot(path=f'/tmp/th_{tag}o{n}.png');await g.wait_for_timeout(9000)
      await g.goto(O+'/?lang=zh#quotation');await g.wait_for_timeout(4000);await g.locator('#theme-peek').click();await g.locator('#theme-sheet .pick').nth(5).click();await g.wait_for_timeout(6000);print(tag,'tool',await g.evaluate(st),[f.url[-40:] for f in g.frames[1:]]);await g.screenshot(path=f'/tmp/th_{tag}q.png')
      await g.locator('#theme-peek').click();await g.locator('#theme-sheet .today').click();await g.wait_for_timeout(2500);print(tag,'today',await g.evaluate(st),er);await c.close()
    await b.close()
asyncio.run(main())
