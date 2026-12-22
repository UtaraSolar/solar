import asyncio,sys,os,ov,json
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');c=await b.new_context(viewport={'width':1920,'height':950},service_workers='block');await c.add_init_script("""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}')}catch{}""")
    if os.environ.get('NEW'):await ov.patch(c,O)
    pg=await c.new_page();await pg.goto(O+'/?lang=zh#quotation');await pg.wait_for_timeout(8000);q=next(f for f in pg.frames if '/quotation/' in f.url)
    await q.fill('#bill','850');await q.fill('#name','Ujian Contoh');await q.locator('button.primary-action').click();await pg.wait_for_timeout(3000)
    J="""()=>{const o={};for(const e of document.querySelectorAll('*'))for(const p of[null,'::before','::after']){const s=getComputedStyle(e,p);if(p&&s.content=='none')continue;const n=(e.id?'#'+e.id:e.tagName+'.'+String(e.className?.baseVal??e.className).split(' ').join('.'))+(p||'');if(e.offsetWidth===0)continue;
     if(s.backdropFilter!='none')(o.blur||=[]).push(n+' '+e.offsetWidth+'x'+e.offsetHeight);if(s.filter!='none')(o.filter||=[]).push(n+s.filter);if(s.backgroundAttachment.includes('fixed'))(o.fixedbg||=[]).push(n);if(s.position=='fixed'||s.position=='sticky')(o.pos||=[]).push(n+s.position);if(s.mixBlendMode!='normal')(o.blend||=[]).push(n);if(s.transitionProperty=='all'&&s.transitionDuration!='0s')(o.all||=[]).push(n);if(s.maskImage!='none')(o.mask||=[]).push(n);if(parseFloat(s.boxShadow.split('px')[2])>25)(o.shadow||=[]).push(n)}
     for(const k in o)o[k]=[...new Set(o[k])].slice(0,14);o.anim=document.getAnimations().filter(a=>a.playState=='running').map(a=>a.animationName||a.transitionProperty);return o}"""
    for f in(pg,q):
      for k,v in(await f.evaluate(J)).items():print(k,v)
    print(await q.evaluate("getComputedStyle(document.documentElement).scrollBehavior+' '+document.documentElement.scrollHeight"))
    FPS="()=>new Promise(r=>{const g=[];let l=0,t0=0;const s=n=>{if(l)g.push(n-l);else t0=n;l=n;n-t0<2600?requestAnimationFrame(s):(g.sort((a,b)=>a-b),r(g.length+'帧 中位'+g[g.length>>1].toFixed(0)+' p95 '+g[g.length*.95|0].toFixed(0)))};requestAnimationFrame(s)})"
    async def meas(n,act):
      cd=await b.new_browser_cdp_session();ev=[];cd.on('Tracing.dataCollected',lambda d:ev.extend(d['value']));done=asyncio.Event();cd.on('Tracing.tracingComplete',lambda d:done.set())
      await cd.send('Tracing.start',{'traceConfig':{'includedCategories':['devtools.timeline','cc','viz','disabled-by-default-devtools.timeline']},'transferMode':'ReportEvents'})
      t=asyncio.ensure_future(pg.evaluate(FPS));await act();r=await t;await cd.send('Tracing.end');await done.wait()
      s=lambda *k:sum(e.get('dur',0) for e in ev if e['name'] in k and e.get('ph')=='X')//1000
      print(f"{n:22s} {r} 重画{s('RasterTask')} 绘制{s('Paint')} 合成{s('Display::DrawAndSwap','DirectRenderer::DrawFrame')}",flush=True)
    async def scroll():
      await pg.mouse.move(900,500)
      for i in range(26):await pg.mouse.wheel(0,170 if i<13 else -170);await pg.wait_for_timeout(70)
    nop=lambda:asyncio.sleep(0)
    await meas('静止',nop);await meas('滚动',scroll)
    for n,css in(('去固定背景','body{background-attachment:scroll!important}'),('去模糊','*,*::before,*::after{backdrop-filter:none!important}'),('去阴影','*{box-shadow:none!important}'),('去滤镜遮罩','*,*::before,*::after{filter:none!important;mask:none!important;mix-blend-mode:normal!important}')):
      for f in(pg,q):await f.add_style_tag(content=css)
      await meas('滚动 +'+n,scroll)
    await b.close()
asyncio.run(main())
