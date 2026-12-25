import asyncio,sys
from playwright.async_api import async_playwright
O='https://workshop-beta.spower-tools.pages.dev';LIVE=len(sys.argv)>1
OV={'/quotation/app.js':'app.js','/quotation/workbench.mjs':'workbench.mjs','/workspace.mjs':'workspace.mjs','/quotation/carry-buttons.mjs':'carry-buttons.mjs','/carry.mjs':'carry.mjs','/quotation/workbench.css':'workbench.css','/ag-beta/agreement/release-layout.css':'release-layout.css'}
G="try{localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')}catch{}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for m in (1,0):
      c=await b.new_context(viewport={'width':390 if m else 1366,'height':844 if m else 768},is_mobile=bool(m),has_touch=bool(m),service_workers='block');await c.add_init_script(G)
      if not LIVE:
        async def r(x):
          k=x.request.url[len(O):].split('?')[0]
          if x.request.url.startswith(O) and k in OV:return await x.fulfill(path=OV[k],content_type='application/javascript')
          await x.continue_()
        await c.route('**/*',r)
      pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)[:160]))
      F=lambda s:next(f for f in pg.frames if s in f.url)
      val=lambda f,ks:f.evaluate("ks=>Object.fromEntries(ks.map(k=>[k,(document.getElementById(k)||document.querySelector('[name=\"'+k+'\"]'))?.value]))",ks)
      note=lambda:pg.evaluate("(()=>{const n=document.querySelector('#carry-note');return n.hidden?null:n.innerText.replace(/\\n/g,' ')})()")
      async def quote(bill='850'):
        await pg.evaluate("location.hash='quotation'");await pg.wait_for_timeout(2500);q=F('/quotation/');await q.fill('#bill',bill);await q.click('button.primary-action');await pg.wait_for_timeout(900);return q
      K='手机' if m else '电脑'
      await pg.goto(O+'/?lang=zh#quotation');await pg.wait_for_timeout(5000);q=F('/quotation/');await q.fill('#name','Test Lim');await q.fill('#address','1 Jalan Test');q=await quote()
      print(K,'按钮排数',await q.evaluate("document.querySelectorAll('.carry-row').length"),await q.evaluate("[...document.querySelectorAll('.plan-card')].slice(0,2).map(c=>[c.querySelector('.price-box div strong').innerText,c.querySelector('.final-price').innerText,c.querySelector('.saving-box div span').innerText,c.querySelector('.roi-row strong').innerText])"))
      await q.evaluate("document.querySelectorAll('.plan-card')[1].scrollIntoView({block:'center'})");await pg.wait_for_timeout(300);await pg.screenshot(path=f'c{m}_1.jpg',type='jpeg')
      await q.click('.plan-card[data-plan="1"] [data-carry=roi]');await pg.wait_for_timeout(4000);f=F('/roi/');print('回本',await val(f,['price','annual','customer','size','quantity','panel','inverter','battery']),await f.evaluate("document.body.innerText.match(/[\\d.]+ 年/)?.[0]"),'|',await note());await pg.screenshot(path=f'c{m}_2.jpg',type='jpeg')
      await pg.click('#carry-note button');await pg.wait_for_timeout(300);print('  复原',await val(f,['price','annual','customer','battery']))
      q=await quote();await q.click('.plan-card[data-plan="1"] [data-carry=credit]');await pg.wait_for_timeout(3500);f=F('/instalment/');print('分期',await val(f,['amount']),'|',await note())
      # user edits, then carries another plan -> must ask
      await f.fill('#amount','12,345');q=await quote();await q.click('.plan-card[data-plan="0"] [data-carry=credit]');await pg.wait_for_timeout(1500);print('  问?',await pg.evaluate("document.querySelector('#carry-ask').open&&document.querySelector('#carry-ask').innerText.replace(/\\n+/g,' ')"));await pg.screenshot(path=f'c{m}_3.jpg',type='jpeg')
      await pg.keyboard.press('Escape');await pg.wait_for_timeout(400);print('  Esc 后保留',await val(f,['amount']),await note())
      q=await quote();await q.click('.plan-card[data-plan="1"] [data-carry=ag]');await pg.wait_for_timeout(5000);f=F('/ag-beta/');A=['custName','address','sysSize','sysPrice','panelModelPicker','panelModel','panelQty','systemType','inverterModel','inverterQty','batteryModel','batteryQty'];print('协议',await val(f,A),'|',await note());await pg.screenshot(path=f'c{m}_4.jpg',type='jpeg')
      q=await quote();await q.click('.plan-card[data-plan="0"] [data-carry=ag]');await pg.wait_for_timeout(2500);print('  换无电池 不问',await pg.evaluate("document.querySelector('#carry-ask').open"),await val(f,['sysPrice','batteryModelPicker','batteryModel','batteryQty']))
      await pg.click('#carry-note button');await pg.wait_for_timeout(300);print('  复原',await val(f,['sysPrice','batteryModel','batteryQty']))
      print('  溢出',await pg.evaluate("document.documentElement.scrollWidth-innerWidth"),'错误',e);await c.close()
    await b.close()
asyncio.run(main())
