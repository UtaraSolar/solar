import asyncio,shot
from playwright.async_api import async_playwright
O=shot.O
I="""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}')}catch{}"""
OV="""()=>{const t=document.querySelector('.noel-hero').getBoundingClientRect(),cx=t.left+t.width/2,half=Math.min(t.height*.70*.92/2,t.width/2),box={l:cx-half,r:cx+half,t:t.top,b:t.bottom};
const s=document.querySelector('#vscene').getBoundingClientRect();return {树:[box.l|0,box.r|0],横幅:[s.left|0,s.right|0],叠到:[...document.querySelectorAll('#vdate,#vtitle,.library-search,#vgift')].filter(e=>{const q=document.createRange();q.selectNodeContents(e);const r=(e.id=='vtitle'||e.id=='vdate')?q.getBoundingClientRect():e.getBoundingClientRect();return r.width&&r.right>box.l&&r.left<box.r&&r.bottom>box.t&&r.top<box.b}).map(e=>e.id||e.className)}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h,l in((1920,950,'zh'),(1440,810,'en'),(1366,700,'ms'),(1024,768,'zh'),(820,1180,'en'),(768,1024,'ms'),(430,932,'en'),(390,844,'zh'),(360,740,'ms'),(320,640,'en')):
      m=w<900;c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=m,has_touch=m);await c.add_init_script(I+";sessionStorage.setItem('spower-intro-tab-christmas','1')");await shot.patch(c);pg=await c.new_page();await pg.goto(O+'/?lang='+l);await pg.wait_for_selector('.noel-hero',state='attached',timeout=20000);await pg.wait_for_timeout(1800)
      print(w,l,await pg.evaluate(OV));await pg.screenshot(path=f'L_{w}.jpg',type='jpeg');await c.close()
    await b.close()
asyncio.run(main())
