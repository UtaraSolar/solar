import asyncio,sys,json
from playwright.async_api import async_playwright
O='https://spower-internal.pages.dev';live=len(sys.argv)>1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for n,w,h in(('pc',1360,900),('ph',390,844)):
      c=await b.new_context(viewport={'width':w,'height':h},accept_downloads=True,service_workers='block');errs=[];dls=[]
      if not live:
        async def rt(r):await r.fulfill(status=200,content_type='text/html',body=open('/tmp/old/mout/index.html','rb').read())
        await c.route(O+'/',rt)
      g=await c.new_page();g.on('dialog',lambda d:asyncio.ensure_future(d.accept()));g.on('download',lambda d:dls.append(d));g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await g.goto(O+'/');await g.wait_for_timeout(6000)
      await g.evaluate("window.v2go?window.v2go('t1'):document.getElementById('tabBtn1').click()");await g.wait_for_timeout(1500);await g.screenshot(path=f'/tmp/old/m_{n}.png')
      print(n,'visible gens',await g.evaluate("['genBtn','agOfficialPdfBtn','agOfficialPdfPreviewBtn','pdfBtn','livePreviewToggle','agMoved'].map(i=>i+':'+!!document.getElementById(i)?.offsetParent).join(' ')"))
      await g.evaluate("()=>{const v={invoiceNo:'SP2612/001',agreeDate:'2026-12-24',custName:'Qa Main Site',icNo:'900101-02-5555',address:'10 QA Road',sysSize:'10.48',sysPrice:'33800',panelModel:'LONGI 655W',panelQty:'16',inverterModel:'DEYE 8K',batteryModel:'EVE',batteryQty:'1',salesName:'QA SIGNER',companySignerTitle:'BM',companyWitness:'W1',customerWitness:'W2'};for(const[k,x]of Object.entries(v)){const e=document.getElementById(k);if(e)e.value=x}}")
      for i in('agOfficialPdfBtn','agOfficialPdfPreviewBtn','pdfBtn'):await g.evaluate("i=>document.getElementById(i).click()",i);await g.wait_for_timeout(700)
      print(' forced',await g.evaluate("async()=>{const o=[];for(const f of [()=>AGCore.word(getFormData()),()=>buildAgOfficialPdf({}),()=>generate('pdf').then(x=>{if(!x)throw 0})])try{await f();o.push('MADE')}catch(e){o.push('refused')}return o}"),'downloads',len(dls))
      await g.evaluate("document.getElementById('genBtn').scrollIntoView({block:'center'})");await g.locator('#genBtn').click();await g.wait_for_timeout(2000);await g.screenshot(path=f'/tmp/old/m2_{n}.png')
      f='/tmp/old/mexp.json';await dls[-1].save_as(f);print(' ',[x.suggested_filename for x in dls],await g.locator('#status').inner_text())
      print('  others',await g.evaluate("['t2','qg','t3'].map(k=>{try{v2go(k);return k+' ok'}catch(e){return k+' '+e.message}}).join()"),'errors',errs)
      if n=='pc':
        q=await c.new_page();q.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await q.goto('https://spower-tools.pages.dev/ag-beta/agreement/?lang=zh');await q.locator('#draftWorkbenchOpen').wait_for(state='attached');await q.locator('#draftFile').set_input_files(f);await q.wait_for_timeout(1500)
        print(' new AG:',await q.evaluate("['invoiceNo','custName','icNo','address','sysSize','sysPrice','panelModel','panelQty','systemType','inverterModel','batteryModel','batteryQty','salesName','companySignerTitle','companyWitness'].map(i=>document.getElementById(i).value).join(' | ')"),await q.locator('#status').inner_text())
      await c.close()
    await b.close()
asyncio.run(main())
