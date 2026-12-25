import asyncio,shot
from playwright.async_api import async_playwright
from perf import I
CNT="""(d)=>{const c=d.querySelector('.noel-sky');if(!c)return null;const g=c.getContext('webgl');if(!g.__n){const f=g.drawArrays.bind(g);g.__n=1;g.drawArrays=(...a)=>{g.__n++;f(...a)}}return g.__n}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    async def new(day=None,l='zh'):
      c=await b.new_context(viewport={'width':1600,'height':850},service_workers='block',timezone_id='Asia/Kuala_Lumpur');await c.add_init_script(I);await shot.patch(c);g=await c.new_page();g.e=[];g.on('pageerror',lambda x:g.e.append(str(x)[:160]))
      if day:await g.clock.install(time=day)
      await g.goto(shot.O+'/?lang='+l+'&previewSeason=christmas');return c,g
    c,g=await new();await g.wait_for_selector('.noel-lines');seen=[]
    for i in range(34):
      t=await g.evaluate("document.querySelector('.noel-lines').innerText.replace(/\\n+/g,'｜')");await g.wait_for_timeout(1000)
      if t not in seen:seen.append(t)
    print('轮换',seen)
    print('公告',await g.evaluate("(()=>{const n=document.querySelector('spower-notices');return [getComputedStyle(n).getPropertyValue('--notice-face').slice(0,50),n.getRootNode()===document,getComputedStyle(n.shadowRoot.querySelector('.bar,.festival,[class]')).backgroundImage.slice(0,80),[...n.shadowRoot.querySelectorAll('link,style')].map(e=>e.href||e.textContent.slice(0,60)),[...n.shadowRoot.querySelectorAll('*')].filter(e=>getComputedStyle(e).backgroundImage!='none').map(e=>e.className+getComputedStyle(e).backgroundImage.slice(0,60))]})()"))
    await g.evaluate("location.hash='quotation'");await g.wait_for_timeout(5000);q=next(f for f in g.frames if '/quotation/' in f.url)
    C="()=>("+CNT+")(document)"
    async def rate(n,act):
      a=await q.evaluate(C);await act();z=await q.evaluate(C);print('  ',n,'画了',z-a,'次')
    await rate('静止2秒',lambda:g.wait_for_timeout(2000))
    async def sc():
      await g.mouse.move(800,500)
      for i in range(20):await g.mouse.wheel(0,80);await g.wait_for_timeout(100)
    await rate('滚动2秒',sc)
    await g.wait_for_timeout(500);await q.locator('#name').scroll_into_view_if_needed();await q.click('#name')
    await rate('打字2秒',lambda:g.keyboard.type('Ujian Contoh Pelanggan',delay=95))
    print('   首页极光同时',await g.evaluate("(()=>{const c=[...document.querySelectorAll('.workshop-snow .noel-sky')].length;return c})()"),'字幕计时停了')
    await g.evaluate("location.hash='roi'");await g.wait_for_timeout(4000);await rate('离开报价后',lambda:g.wait_for_timeout(1500))
    await q.evaluate("0");await g.emulate_media(media='print');r=next(f for f in g.frames if '/roi/' in f.url);print('   打印时极光',await r.evaluate("getComputedStyle(document.querySelector('.noel-sky')).display"));print('错误',g.e);await c.close()
    for d,l in(('2026-12-24T09:00:00+08:00','zh'),('2026-12-25T00:30:00+08:00','ms'),('2026-12-26T20:00:00+08:00','en')):
      c,g=await new(d,l);await g.wait_for_selector('.noel-hero',state='attached');await g.clock.run_for(4000);await g.wait_for_timeout(1200);print(d[:10],await g.evaluate("[...document.querySelectorAll('.noel-lines p,.noel-lines small')].map(e=>e.textContent)"),g.e);await c.close()
    await b.close()
asyncio.run(main())
