import asyncio,sys
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev';ENG=sys.argv[1]
num=lambda s:float(str(s).replace(',','') or 0)
async def main():
  async with async_playwright() as p:
    b=await getattr(p,ENG).launch(**({'executable_path':'/usr/bin/google-chrome'} if ENG=='chromium' else {}))
    c=await b.new_context(viewport={'width':1366,'height':860},service_workers='block',accept_downloads=True)
    async def r(x,_=None):
      import os
      k='/home/claude/rel31/f'+x.request.url.split('pages.dev')[-1].split('?')[0]
      if x.request.url.startswith(O) and os.path.isfile(k):return await x.fulfill(path=k,content_type='text/css' if k.endswith('css') else 'application/javascript')
      await x.continue_()
    await c.route('**/*',r)
    await c.add_init_script("try{localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')}catch{}")
    pg=await c.new_page();err=[];pg.on('pageerror',lambda x:err.append(str(x)[:140]))
    res=[];ok=lambda n,v,x='':(res.append(v),print(' ','OK ' if v else '错 ',n,x))
    async def boot():
      await pg.goto(O+'/?lang=zh#quotation',wait_until='domcontentloaded');await pg.wait_for_timeout(1500);await pg.wait_for_function("!document.documentElement.classList.contains('brand-opening-active')",timeout=30000);await pg.wait_for_timeout(4500);return next(f for f in pg.frames if '/quotation/' in f.url)
    fr=lambda k:next(f for f in pg.frames if {'roi':'/roi/','credit':'/instalment/','ag':'/ag-beta/agreement'}[k] in f.url)
    val=lambda t,k:fr(t).evaluate("k=>{const e=document.getElementById(k)||document.querySelector(`[name='${k}']`);return e&&e.value}",k)
    async def go(t):await pg.evaluate("t=>location.hash=t",t);await pg.wait_for_function("t=>document.body.dataset.activeTool===t",arg=t);await pg.wait_for_timeout(500)
    async def calc(bill):
      await go('quotation');await q.evaluate("v=>{const e=document.querySelector('#bill');e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}));document.querySelector('button.primary-action').click()}",str(bill));await pg.wait_for_timeout(700)
    async def press(i,t,wait=True):
      await go('quotation');await q.evaluate("([i,t])=>document.querySelector(`.plan-card[data-plan='${i}'] [data-carry=${t}]`).click()",[i,t])
      if wait:await pg.wait_for_function("t=>document.body.dataset.activeTool===t&&(!document.querySelector('#carry-note').hidden||document.querySelector('#carry-ask').open)",arg=t,timeout=20000);await pg.wait_for_timeout(300)
    asking=lambda:pg.evaluate("document.querySelector('#carry-ask').open")
    q=await boot()
    # own entries are protected
    await go('roi');await pg.wait_for_timeout(1500);await fr('roi').fill('#price','50,000');await calc(850);await press(1,'roi')
    ok('自己填过会先问',await asking());await pg.evaluate("document.querySelector('#carry-ask button:not([data-use])').click()");await pg.wait_for_timeout(300);ok('保留原来的',num(await val('roi','price'))==50000,await val('roi','price'))
    await press(1,'roi');await pg.evaluate("document.querySelector('[data-use]').click()");await pg.wait_for_timeout(500);ok('换成报价的',num(await val('roi','price'))==36500)
    await pg.evaluate("document.querySelector('#carry-note [data-undo]').click()");await pg.wait_for_timeout(300);ok('复原',num(await val('roi','price'))==50000 and await pg.evaluate("document.querySelector('#carry-note').hidden"))
    await press(1,'roi');await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);ok('按 Esc 等于保留',num(await val('roi','price'))==50000)
    # instalments
    await press(1,'credit');ok('分期 95%',num(await val('credit','amount'))==34675,await val('credit','amount'))
    t=await fr('credit').evaluate("document.body.innerText");ok('分期结果有跟着算',any(x in t for x in('34,675',)),'')
    M=await fr('credit').evaluate("(document.body.innerText.match(/RM\\s?[\\d,.]+/g)||[]).slice(0,12).join(' ')");print('      ',M)
    await pg.evaluate("document.querySelector('#carry-note button').click()");await pg.wait_for_timeout(300);ok('改用全额',num(await val('credit','amount'))==36500)
    await pg.evaluate("document.querySelector('#carry-note [data-undo]').click()");await pg.wait_for_timeout(300);ok('全额后复原',num(await val('credit','amount'))==30000,await val('credit','amount'))
    # agreement, fast double press, name typed later
    await go('quotation');await q.evaluate("(()=>{for(const [k,v] of [['name','Ujian Bin Contoh <b>&'],['address','12, Jalan Contoh, 05400 Alor Setar']]){const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}})()")
    ok('改姓名后结果还在',await q.evaluate("document.querySelectorAll('[data-carry]').length")==15)
    await q.evaluate("(()=>{const x=document.querySelector(`.plan-card[data-plan='2'] [data-carry=ag]`);x.click();x.click()})()");await pg.wait_for_function("document.body.dataset.activeTool==='ag'&&!document.querySelector('#carry-note').hidden",timeout=25000);await pg.wait_for_timeout(600)
    A=[await val('ag',k) for k in('custName','address','sysPrice','sysSize','panelQty','batteryQty')];ok('协议（连点两下）',A[0].startswith('Ujian Bin Contoh') and num(A[2])==44000 and A[5]=='2',A)
    print('      ',await pg.evaluate("document.querySelector('#carry-note').innerText.replace(/\\s+/g,' ')"))
    # language switch with the note open, then the browser back button
    await pg.evaluate("(()=>{const s=document.querySelector('#vlang');s.value='ms';s.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(2500);ok('切语言后资料还在',num(await val('ag','sysPrice'))==44000)
    await go('quotation');ok('按钮变马来文',await q.evaluate("document.querySelector('[data-carry=ag]')?.innerText")=='Perjanjian →',await q.evaluate("document.querySelector('[data-carry=ag]')?.innerText"));await pg.evaluate("(()=>{const s=document.querySelector('#vlang');s.value='zh';s.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(1500)
    await press(0,'ag');ok('没电池的方案',await val('ag','batteryModelPicker')=='none' and num(await val('ag','sysPrice'))==29000,[await val('ag','batteryModelPicker'),await val('ag','sysPrice')])
    await pg.go_back();await pg.wait_for_timeout(1200);ok('返回键回报价',await pg.evaluate("document.body.dataset.activeTool")=='quotation' and await q.evaluate("document.querySelectorAll('[data-carry]').length")==15)
    # leaving straight away must not write into the wrong tool
    await press(3,'roi',False);await pg.evaluate("location.hash='credit'");await pg.wait_for_timeout(2500);ok('按了又马上换页，不会乱填分期',num(await val('credit','amount'))==30000,[await pg.evaluate("document.body.dataset.activeTool"),await val('credit','amount')])
    # promotion and manual configuration
    await calc(850)
    await q.evaluate("(()=>{const s=document.querySelector('#sales-promotion');s.value='year-end';s.dispatchEvent(new Event('change',{bubbles:true}))})()");await pg.wait_for_timeout(800)
    P=await q.evaluate("(()=>{const s=[...document.querySelectorAll('#results-slot > *')].find(n=>n.quoteResult)?.quoteResult;return s&&[s.plans[1].original,s.plans[1].final,s.count,s.input.salesPromotion]})()")
    await press(1,'credit');
    if await asking():await pg.evaluate("document.querySelector('[data-use]').click()");await pg.wait_for_timeout(300)
    ok('年终优惠',P and abs(num(await val('credit','amount'))-round(P[0])*.95)<.01,[P,await val('credit','amount')])
    # saved, reloaded, reopened
    await go('quotation');await q.evaluate("document.querySelector('[data-action=save]').click()");await pg.wait_for_timeout(1500);q=await boot()
    await q.evaluate("[...document.querySelectorAll('.top-tabs button')][2].click()");await pg.wait_for_timeout(1200);await q.evaluate("[...document.querySelectorAll('.records-list button')].find(b=>/重新打开/.test(b.innerText)).click()");await pg.wait_for_timeout(1500)
    n=await q.evaluate("document.querySelectorAll('[data-carry]').length");await press(1,'credit') if n else None;ok('重新打开旧报价再带',n>0 and abs(num(await val('credit','amount'))-round(P[0])*.95)<.01,n)
    ok('没有网站错误',not err,err[:3]);print(ENG,'通过',sum(res),'/',len(res));await b.close()
asyncio.run(main())
