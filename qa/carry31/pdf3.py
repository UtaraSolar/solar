import asyncio,re,subprocess
from playwright.async_api import async_playwright
src=open('edge.py').read();i=src.index("    async def r(x");j=src.index("    await c.add_init_script")
O='https://spower-tools.pages.dev'
exec("async def setup(c):\n"+src[i:j])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await b.new_context(viewport={'width':1366,'height':860},service_workers='block',accept_downloads=True);await setup(c);await c.add_init_script("try{localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')}catch{}")
    pg=await c.new_page();pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await pg.goto(O+'/?lang=zh#quotation',wait_until='domcontentloaded');await pg.wait_for_timeout(7000);q=next(f for f in pg.frames if '/quotation/' in f.url)
    await q.fill('#name','UJIAN CONTOH');await q.fill('#address','12 Jalan Contoh, Alor Setar');await q.fill('#bill','850');await q.click('button.primary-action');await q.check('#rebate-enabled');await pg.wait_for_timeout(700)
    # simple quotation PDF: the carry buttons must not be printed
    try:
      async with pg.expect_download(timeout=60000) as d:await q.evaluate("document.querySelector('[data-action=pdf]').click()")
      await (await d.value).save_as('quote.pdf')
    except Exception as e:print('quote pdf',str(e)[:90])
    await q.evaluate("document.querySelector(`.plan-card[data-plan='1'] [data-carry=ag]`).click()");await pg.wait_for_function("document.body.dataset.activeTool==='ag'&&!document.querySelector('#carry-note').hidden",timeout=25000);await pg.wait_for_timeout(800)
    f=next(f for f in pg.frames if '/ag-beta/agreement' in f.url)
    await f.evaluate("(()=>{for(const [k,v] of Object.entries({icNo:'QA-REG-001',icAddress:'12 Jalan Contoh',agreeDateIso:'2026-12-23',companySigner:'QA SIGNER',companySignerTitle:'QA TITLE'})){const e=document.getElementById(k);if(e){e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}}})()")
    print('',end='') or print(await f.evaluate("[...document.querySelectorAll('input[required],[aria-required=true]')].filter(e=>!e.value).map(e=>e.id)"));await f.evaluate("(()=>{for(const l of document.querySelectorAll('label'))if(/公司授权签署人|签署人职位/.test(l.innerText)){const e=l.control||l.parentElement.querySelector('input');e.value='QA SIGNER';for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}})()")
    async with pg.expect_download(timeout=80000) as d:
      await f.evaluate("document.querySelector('#downloadPdf').click()")
      for _ in range(12):
        await pg.wait_for_timeout(500)
        await f.evaluate("(()=>{const d=document.querySelector('#agConfirm');if(d?.open){const c=document.querySelector('#agConfirmCheck');if(c&&!c.checked)c.click();document.querySelector('#agConfirmAccept').click()}})()")
    await (await d.value).save_as('ag.pdf')
    V=await f.evaluate("[...document.querySelectorAll('#agForm input,#agForm select,#agForm textarea')].filter(e=>e.id&&!['file','button'].includes(e.type)).map(e=>[e.id,['checkbox','radio'].includes(e.type)?e.checked:e.value,e.type])")
    c2=await b.new_context(viewport={'width':1366,'height':860},service_workers='block',accept_downloads=True);p2=await c2.new_page();p2.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await p2.goto(O+'/ag-beta/agreement/?lang=zh');await p2.wait_for_timeout(4000)
    await p2.evaluate("V=>{const go=(k,v,t)=>{const e=document.getElementById(k);if(!e)return;if(['checkbox','radio'].includes(t)){if(e.checked!==v)e.click();return}e.value=v;for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))};for(const x of V.filter(x=>/Picker/.test(x[0])))go(...x);for(const x of V.filter(x=>!/Picker/.test(x[0])))go(...x)}",V);await p2.wait_for_timeout(800)
    async with p2.expect_download(timeout=60000) as d:
      await p2.evaluate("document.querySelector('#downloadPdf').click()")
      for _ in range(8):
        await p2.wait_for_timeout(500);await p2.evaluate("(()=>{const d=document.querySelector('#agConfirm');if(d?.open){const c=document.querySelector('#agConfirmCheck');if(c&&!c.checked)c.click();document.querySelector('#agConfirmAccept').click()}})()")
    await (await d.value).save_as('ag_prod.pdf');print(len(V),'个栏位');await b.close()
asyncio.run(main())
