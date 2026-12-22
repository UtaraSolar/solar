import asyncio,sys
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev';ENG=sys.argv[1];VP={'pc':(1366,860),'wide':(1920,1080),'tablet':(820,1180),'phone':(390,844)}[sys.argv[2]];LANG=sys.argv[3];CASES=sys.argv[4:]
num=lambda s:float(str(s).replace(',','') or 0)
async def main():
  async with async_playwright() as p:
    E=getattr(p,ENG);b=await E.launch(**({'executable_path':'/usr/bin/google-chrome'} if ENG=='chromium' else {}))
    c=await b.new_context(viewport={'width':VP[0],'height':VP[1]},service_workers='block',**({'is_mobile':True,'has_touch':True} if ENG!='firefox' and VP[0]<900 else {}))
    await c.add_init_script("try{localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')}catch{}")
    async def r(x,_=None):
      import os
      k='/home/claude/rel31/f'+x.request.url.split('pages.dev')[-1].split('?')[0]
      if x.request.url.startswith(O) and os.path.isfile(k):return await x.fulfill(path=k,content_type='text/css' if k.endswith('css') else 'application/javascript')
      await x.continue_()
    await c.route('**/*',r)
    pg=await c.new_page();err=[];pg.on('pageerror',lambda x:err.append(str(x)[:140]))
    await pg.goto(O+f'/?lang={LANG}#quotation',wait_until='domcontentloaded')
    for _ in range(60):
      q=next((f for f in pg.frames if '/quotation/' in f.url),None)
      if q and await q.evaluate("!!document.querySelector('#payback-net')&&!document.documentElement.classList.contains('x')"):break
      await pg.wait_for_timeout(400)
    await pg.wait_for_function("!document.documentElement.classList.contains('brand-opening-active')",timeout=30000);await pg.wait_for_timeout(800)
    fr=lambda k:next(f for f in pg.frames if k in f.url)
    KEY={'roi':'/roi/','credit':'/instalment/','ag':'/ag-beta/agreement'}
    n=0;bad=[];asks=0;miss=set()
    for case in CASES:
      bill,phase,mode=case.split('/')
      await pg.evaluate("location.hash='quotation'");await pg.wait_for_function("document.body.dataset.activeTool==='quotation'")
      await q.fill('#bill',bill);await q.evaluate("p=>document.querySelector(`[data-phase='${p}']`).click()",phase)
      await q.evaluate("m=>{const r=document.querySelector('#rebate-enabled');if(r.checked!==(m!=='off'))r.click()}",mode);await q.evaluate("m=>{const r=document.querySelector('#payback-net');if(r.checked!==(m==='net'))r.click()}",mode)
      await q.evaluate("document.querySelector('button.primary-action').click()");await pg.wait_for_timeout(500)
      if case==CASES[0]:
        t=0
        while t<20 and not await q.evaluate("!!document.querySelector('[data-carry]')"):await pg.wait_for_timeout(300);t+=1
        print('按钮等了',t*.3,'秒')
      R=await q.evaluate("(()=>{const s=[...document.querySelectorAll('#results-slot > *')].find(n=>n.quoteResult);if(!s)return null;const r=s.quoteResult;return {kwp:r.kwp,count:r.count,inv:r.device.model,plans:r.plans.map(p=>({o:p.original,f:p.final,a:p.annual,pb:p.payback,b:p.batteries,ok:p.available})),btn:[...s.querySelectorAll('.plan-card')].map(c=>c.querySelectorAll('[data-carry]').length),txt:[...s.querySelectorAll('.plan-card .roi-row strong')].map(x=>x.innerText)}})()")
      if not R:print('  没结果',case,await q.evaluate("document.querySelector('#results-slot').innerText.slice(0,120)"));continue
      for i,P in enumerate(R['plans']):
        good=P['ok'] and P['a']>0
        if R['btn'][i]!=(3 if good else 0):bad.append((case,i,'按钮数',R['btn'][i],good))
        if not good:continue
        for tool in('roi','credit','ag'):
          await pg.evaluate("location.hash='quotation'");await pg.wait_for_function("document.body.dataset.activeTool==='quotation'")
          if not await q.evaluate("([i,t])=>!!document.querySelector(`.plan-card[data-plan='${i}'] [data-carry=${t}]`)",[i,tool]):
            print('按钮不见',case,i,tool,R['btn'],R['plans'][i],await q.evaluate("[document.querySelectorAll('.plan-card').length,document.querySelectorAll('[data-carry]').length,document.querySelector('#results-slot').innerText.slice(0,160),document.querySelector('#bill').value]"));bad.append((case,i,tool,'按钮不见'));continue
          await q.evaluate("([i,t])=>document.querySelector(`.plan-card[data-plan='${i}'] [data-carry=${t}]`).click()",[i,tool])
          try:await pg.wait_for_function("t=>document.body.dataset.activeTool===t&&(!document.querySelector('#carry-note').hidden||document.querySelector('#carry-ask').open)",arg=tool,timeout=15000)
          except Exception:bad.append((case,i,tool,'没带过去'));continue
          if await pg.evaluate("document.querySelector('#carry-ask').open"):asks+=1;await pg.evaluate("document.querySelector('#carry-ask [data-use]').click()");await pg.wait_for_timeout(300)
          await pg.wait_for_timeout(250);f=fr(KEY[tool]);n+=1;v=lambda k:f.evaluate("k=>{const e=document.getElementById(k)||document.querySelector(`[name='${k}']`);return e?e.value:null}",k)
          if tool=='roi':
            want=round(P['f'] if mode=='net' else P['o']);got=num(await v('price'));an=num(await v('annual'))
            if got!=want or abs(an-P['a'])>.51 or abs(got/an-P['pb'])>.01:bad.append((case,i,tool,want,got,an,P))
            if num(await v('quantity'))!=R['count'] or abs(num(await v('size'))-R['kwp'])>.001:bad.append((case,i,'roi配置',await v('quantity'),await v('size')))
          elif tool=='credit':
            got=num(await v('amount'));want=round(round(P['o'])*.95,2)
            if abs(got-want)>.006:bad.append((case,i,tool,want,got))
          else:
            g=[num(await v('sysPrice')),num(await v('panelQty')),num(await v('sysSize')),num(await v('batteryQty')) if P['b'] else 0]
            w=[round(P['o']),R['count'],round(R['kwp'],3),P['b']]
            if g!=w or not P['b'] and await v('batteryModelPicker')!='none':bad.append((case,i,tool,w,g))
            t=await pg.evaluate("document.querySelector('#carry-note small')?.innerText");
            for k in('没有对应','Not matched','Tiada padanan'):
              if t and k in t:miss.add((R['inv'],t[t.index(k):]))
          o=await pg.evaluate("(()=>{const n=document.querySelector('#carry-note').getBoundingClientRect();return [document.documentElement.scrollWidth-innerWidth,n.left<0||n.right>innerWidth||n.bottom>innerHeight]})()")
          if o[0]>0 or o[1]:bad.append((case,i,tool,'提示条超出',o))
    print(ENG,sys.argv[2],LANG,'带入次数',n,'| 意外询问',asks,'| 错',len(bad),'| JS错误',err[:4]);[print('   ',x) for x in bad[:14]];[print('    型号',x) for x in miss]
    await b.close()
asyncio.run(main())
