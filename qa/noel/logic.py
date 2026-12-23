import asyncio,shot,sys
from playwright.async_api import async_playwright
O=shot.O;I="""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}')}catch{}"""
S="()=>({开场:document.documentElement.classList.contains('brand-opening-active'),层:!!document.querySelector('.brand-opening'),锁住:[...document.body.children].filter(e=>e.inert).length,树:!!document.querySelector('.noel-hero')&&document.querySelector('.noel-hero').clientWidth>40,天空:!!document.querySelector('.noel-sky.on')})"
async def main():
  eng=sys.argv[1]
  async with async_playwright() as p:
    b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']) if eng=='chromium' else getattr(p,eng).launch())
    errs=[]
    async def pg(url,init='',**k):
      c=await b.new_context(viewport={'width':1440,'height':810},service_workers='block',**k);await c.add_init_script(I+init);await shot.patch(c);g=await c.new_page();g.on('pageerror',lambda x:errs.append(str(x)[:160]));await g.goto(O+url,wait_until='commit');return c,g
    async def go(n,url,act,wait=1500,init='',**k):
      try:
        c,g=await pg(url,init,**k);await act(g);await g.wait_for_timeout(wait);print(n,await g.evaluate(S),flush=True);await c.close()
      except Exception as e:print(n,'!!',str(e)[:200])
    op=lambda g:g.wait_for_selector('.brand-opening.noel',state='attached',timeout=20000)
    async def full(g):await op(g);await g.wait_for_function("!document.querySelector('.brand-opening')",timeout=15000)
    async def skip(g):await op(g);await g.wait_for_timeout(1200);await g.click('.opening-skip')
    async def esc(g):await op(g);await g.wait_for_timeout(1500);await g.keyboard.press('Escape')
    async def rsz(g):await op(g);await g.wait_for_timeout(1500);await g.set_viewport_size({'width':820,'height':1100});await g.wait_for_function("!document.querySelector('.brand-opening')",timeout=15000)
    async def deep(g):await g.wait_for_timeout(5000);print('   工具页:',await g.evaluate(S));await g.evaluate("location.hash=''")
    async def nop(g):await g.wait_for_timeout(5000)
    async def lost(g):await op(g);await g.wait_for_timeout(1500);await g.evaluate("document.querySelector('.noel-tree').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()")
    async def lost2(g):await full(g);await g.wait_for_timeout(800);await g.evaluate("document.querySelector('.noel-hero').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()")
    await go('正常播完','/?lang=zh',full)
    await go('按跳过','/?lang=zh',skip)
    if eng=='chromium':
      await go('按Esc','/?lang=zh',esc);await go('播放中改窗口','/?lang=zh',rsz)
      await go('直接开报价再回首页','/?lang=zh#quotation',deep,3000)
      await go('显卡中途掉线','/?lang=zh',lost);await go('首页显卡掉线','/?lang=zh',lost2)
      await go('系统减少动画','/?lang=zh',nop,reduced_motion='reduce')
      await go('选了原版外观','/?lang=zh',nop,init=";localStorage.setItem('spower.workshop.appearance.v1','original')")
      for s in('original','countdown','cny','raya'):await go('主题 '+s,'/?lang=zh&previewSeason='+s,nop)
    print('网页错误',errs);await b.close()
asyncio.run(main())
