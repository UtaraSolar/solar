import asyncio,sys,os,ov,json
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev'
INIT="""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}')}catch{}
window.__ev=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__ev.push(Math.round(e.duration)))).observe({type:'event',durationThreshold:16,buffered:true})}catch{};window.__lt=[];try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push(Math.round(e.duration)))).observe({type:'longtask'})}catch{}"""
PROF=os.environ.get('PROF')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');c=await b.new_context(viewport={'width':1600,'height':900},service_workers='block');await c.add_init_script(INIT)
    if os.environ.get('NEW'):await ov.patch(c,O)
    pg=await c.new_page();cd=await c.new_cdp_session(pg);await cd.send('Performance.enable')
    await pg.goto(O+'/?lang=zh#quotation');await pg.wait_for_timeout(9000);q=next(f for f in pg.frames if '/quotation/' in f.url)
    await cd.send('Emulation.setCPUThrottlingRate',{'rate':4});await cd.send('Profiler.enable');await cd.send('Profiler.setSamplingInterval',{'interval':500})
    async def m():return {x['name']:x['value'] for x in (await cd.send('Performance.getMetrics'))['metrics']}
    async def step(n,act,wait=1800):
      await q.evaluate("__ev.length=0;__lt.length=0");a=await m();await cd.send('Profiler.start');await act();await pg.wait_for_timeout(wait);r=(await cd.send('Profiler.stop'))['profile'];z=await m()
      e,l=await q.evaluate("[__ev,__lt]");d=lambda k:round((z[k]-a[k])*1000)
      print(f"{n:16s} 反应最慢{max(e,default=0):5d}ms 长任务{len(l):3d} 最长{max(l,default=0):4d} | JS{d('ScriptDuration'):5d} 样式{d('RecalcStyleDuration'):5d} 排版{d('LayoutDuration'):5d} 总{d('TaskDuration'):5d} 样式次{int(z['RecalcStyleCount']-a['RecalcStyleCount'])} 排版次{int(z['LayoutCount']-a['LayoutCount'])}",flush=True)
      if PROF:
        N={x['id']:x for x in r['nodes']};T={}
        for i,dt in zip(r['samples'],r['timeDeltas']):
          f=N[i]['callFrame'];k=f"{f['functionName'] or '?'} {f['url'].split('/')[-1].split('?')[0]}:{f['lineNumber']+1}:{f['columnNumber']}";T[k]=T.get(k,0)+dt/1000
        for k,v in sorted(T.items(),key=lambda x:-x[1])[:9]:
          if v>12 and '(idle)' not in k and '(program)' not in k:print(f"      {v:6.0f}ms {k}")
    async def scroll():
      await pg.mouse.move(800,500)
      for i in range(30):await pg.mouse.wheel(0,150 if i<15 else -150);await pg.wait_for_timeout(50)
    async def typ(s,v):
      l=q.locator(s);await l.click();await pg.keyboard.press('Control+A');await pg.keyboard.type(v,delay=100)
    print(await q.evaluate("[document.querySelectorAll('*').length,[...document.querySelectorAll('nav button,.app-header button,[role=tab]')].map(e=>e.innerText+'|'+e.className).slice(0,14)]"))
    await step('静止',lambda:asyncio.sleep(0),3000)
    await step('滚动',scroll)
    await step('打电费',lambda:typ('#bill','850'))
    await step('打姓名',lambda:typ('#name','Ujian Contoh'))
    await step('计算',lambda:q.locator('button.primary-action').click(),4000)
    print(await q.evaluate("document.querySelectorAll('*').length"))
    await step('结果后滚动',scroll)
    await step('结果后打姓名',lambda:typ('#name','Tan Contoh'))
    await step('结果后改电费',lambda:typ('#bill','1200'))
    await step('再计算',lambda:q.locator('button.primary-action').click(),4000)
    sel=await q.evaluate("[...document.querySelectorAll('button')].filter(e=>e.offsetWidth).map(e=>e.innerText.trim().slice(0,16)+'|'+e.className.slice(0,30))");print(sel)
    await pg.screenshot(path='q.jpg',type='jpeg')
    for n in('三相','单相','报价记录','新报价','产品资料','新报价'):
      async def cl(n=n):await q.evaluate("n=>[...document.querySelectorAll('button,[role=tab],a')].find(e=>e.offsetWidth&&e.innerText.trim().includes(n))?.click()",n)
      await step('点 '+n,cl)
    await b.close()
asyncio.run(main())
