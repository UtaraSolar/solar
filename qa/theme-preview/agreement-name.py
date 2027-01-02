import asyncio,sys;sys.path.insert(0,'/tmp')
import os;os.environ['LIVE']='1'
import fx
from playwright.async_api import async_playwright
LIVE=len(sys.argv)>2;k=sys.argv[1];O={'p':'https://spower-tools.pages.dev','b':'https://workshop-beta.spower-tools.pages.dev'}[k]
J="[...document.querySelectorAll('strong,span,a,div')].filter(e=>e.offsetWidth&&[...e.childNodes].some(n=>n.nodeType==3&&/协议生成器|AG ·/.test(n.data))).map(e=>[e.tagName+(e.id?'#'+e.id:''),e.textContent.trim(),e.offsetWidth,e.offsetHeight,'over',e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline'])"
def mk(p):
  async def h(r):await r.fulfill(path=p,content_type='application/javascript')
  return h
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    for w,h in((1400,900),(1024,800),(790,900),(390,844),(360,740)):
      c=await fx.ctx(b,{'width':w,'height':h})
      if not LIVE:
        for f in('dashboard.mjs','app-shell.mjs'):
          await c.route(f'{O}/{f}*',mk(f'/tmp/nm/{k}_{f}'))
      g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]))
      for l in('zh','en','ms') if w==1400 else('zh',):
        await g.goto('about:blank');await g.goto(O+f'/?lang={l}#home');await g.wait_for_timeout(3500);print(w,l,await g.evaluate(J))
        if l=='zh':
          await g.screenshot(path=f'/tmp/nm/{k}_{w}.png',full_page=w<800)
          if w<500:
            m=g.locator('.app-dock :text("更多"), nav :text("更多")').last
            if await m.count():await m.click();await g.wait_for_timeout(700);await g.screenshot(path=f'/tmp/nm/{k}_{w}m.png');print(await g.evaluate("[...document.querySelectorAll('[data-more=ag]')].map(e=>[e.textContent,e.offsetWidth,e.offsetHeight])"))
      await g.goto('about:blank');await g.goto(O+'/?lang=zh#ag');await g.wait_for_timeout(4000);print(w,'ag',await g.evaluate(J),er);await g.screenshot(path=f'/tmp/nm/{k}_{w}ag.png');await c.close()
    await b.close()
asyncio.run(main())
