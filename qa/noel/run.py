import asyncio,time,shot
from playwright.async_api import async_playwright
O=shot.O
I="""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}')}catch{}"""
async def main():
  async with async_playwright() as p:
    A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    for tag,w,h,l in(('pc',1440,810,'en'),('ph',390,844,'zh')):
      c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=w<500,has_touch=w<500);await c.add_init_script(I+";new MutationObserver(()=>{const o=document.querySelector('.brand-opening.noel');if(o&&!window.t0)t0=performance.now();if(o?.classList.contains('leaving')&&!window.t1)t1=performance.now();if(window.t0&&!o&&!window.t2)t2=performance.now()}).observe(document,{subtree:true,childList:true,attributes:true})");await shot.patch(c)
      pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)[:200]))
      await pg.goto(O+'/?lang='+l);await pg.wait_for_function("window.t1",timeout=30000);await pg.screenshot(path=f'r_{tag}_leave.jpg',type='jpeg');await pg.wait_for_function("window.t2",timeout=30000);await pg.wait_for_timeout(2500)
      print(tag,'开场',await pg.evaluate("[(t1-t0)|0,(t2-t0)|0,document.documentElement.className,sessionStorage['spower-intro-tab-christmas'],!!document.querySelector('.workshop-snow>.noel-sky.on')]"),e)
      await pg.screenshot(path=f'r_{tag}_a.jpg',type='jpeg');await pg.wait_for_timeout(5000);await pg.screenshot(path=f'r_{tag}_b.jpg',type='jpeg')
      N="()=>new Promise(r=>{const g=document.querySelector('.noel-sky').getContext('webgl');let n=0;const d=g.drawArrays;g.drawArrays=function(...a){n++;return d.apply(g,a)};setTimeout(()=>{g.drawArrays=d;r(n)},2000)})"
      print('  首页2秒绘制',await pg.evaluate(N));await pg.evaluate("location.hash='quotation'");await pg.wait_for_timeout(3000);print('  工具里',await pg.evaluate(N));await pg.evaluate("location.hash=''");await pg.wait_for_timeout(2500);print('  回首页',await pg.evaluate(N))
      await pg.evaluate("document.documentElement.dataset.perf='lite'");await pg.wait_for_timeout(300);print('  轻量',await pg.evaluate(N))
      await pg.reload();await pg.wait_for_timeout(2500);print('  刷新后不重播',await pg.evaluate("[!document.documentElement.classList.contains('brand-opening-active'),performance.getEntriesByType('resource').filter(e=>e.name.includes('.mp4')).map(e=>e.name.split('/').pop())]"));await c.close()
    await b.close()
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-gpu','--disable-3d-apis'])
    c=await b.new_context(viewport={'width':1280,'height':720},service_workers='block');await c.add_init_script(I);await shot.patch(c);pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)[:200]));await pg.goto(O+'/?lang=zh');await pg.wait_for_timeout(1500);print('没有WebGL',await pg.evaluate("[!!document.querySelector('video.xmas26-intro'),document.querySelector('.brand-opening')?.className]"));await pg.wait_for_function("!document.documentElement.classList.contains('brand-opening-active')",timeout=20000);print('  结束正常',e);await b.close()
asyncio.run(main())
