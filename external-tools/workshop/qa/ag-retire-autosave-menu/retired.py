import asyncio,sys,os,json
from playwright.async_api import async_playwright
O='https://spower-internal.pages.dev';live=len(sys.argv)>1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for n,w,h in(('pc',1360,820),('ph',390,844)):
      c=await b.new_context(viewport={'width':w,'height':h},accept_downloads=True);dls=[];errs=[]
      phase={'new':live}
      async def rt(r):
        u=r.request.url.split('?')[0]
        f='index.html' if u.endswith('/agreement/') else u.split('/agreement/')[-1]
        if phase['new'] and not live and u.startswith(O+'/agreement/') and os.path.exists('/tmp/old/out/'+f):
          return await r.fulfill(status=200,content_type={'html':'text/html','js':'text/javascript','css':'text/css','son':'application/json'}[f.split('.')[-1][-4:].replace('json','son')],body=open('/tmp/old/out/'+f,'rb').read())
        await r.continue_()
      await c.route('**/*',rt)
      g=await c.new_page();g.on('dialog',lambda d:asyncio.ensure_future(d.accept()));g.on('download',lambda d:dls.append(d));g.on('pageerror',lambda e:errs.append(str(e)[:160]))
      async def go():
        await g.goto(O+'/agreement/?lang=zh');await g.locator('#draftWorkbenchOpen').wait_for(state='attached',timeout=15000);await g.wait_for_timeout(5500)
      if not live:
        await go();await g.evaluate("()=>{const e=document.getElementById('custName');e.value='QA OLD PAGE';e.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('saveDraft').click()}");await g.wait_for_timeout(400);phase['new']=True
      await go();await g.screenshot(path=f'/tmp/old/new_{n}.png')
      print(n,'generators',await g.evaluate("[typeof PDFLib,typeof __AG_PDF_TEMPLATE__,typeof showAgPdfPreview]"),'visible',await g.evaluate("['previewPdf','downloadPdf','downloadWord'].map(i=>!!document.getElementById(i).offsetParent)"))
      for i in('previewPdf','downloadPdf','downloadWord'):
        await g.evaluate("i=>document.getElementById(i).click()",i);await g.wait_for_timeout(1200)
      print(' forced:',await g.evaluate("async()=>{const o=[];for(const f of [()=>AGCore.word({}),()=>buildAgOfficialPdf({}),()=>AGCustomPdf.build({}),()=>AGCustomWord.packageFor({})])try{await f();o.push('MADE')}catch(e){o.push('refused')}return o}"),'downloads',len(dls),'errors',errs)
      if not live:
        await g.evaluate("document.getElementById('draftWorkbenchOpen').click()");l=g.locator('#draftWorkbenchDialog [data-load-draft]').first;await l.wait_for();await l.evaluate('e=>e.click()');await g.wait_for_timeout(700);print(' draft opens:',await g.locator('#custName').input_value())
      else: await g.evaluate("()=>{const e=document.getElementById('custName');e.value='QA OLD PAGE';e.dispatchEvent(new Event('input',{bubbles:true}))}")
      await g.locator('[data-retired-export]').first.evaluate('e=>e.click()');await g.wait_for_timeout(1200)
      f='/tmp/old/exp.json';await dls[-1].save_as(f);print(' exported',dls[-1].suggested_filename,json.load(open(f))['data']['custName'],json.load(open(f))['templateRevision'],'n',len(dls))
      await g.locator('aside.summary').scroll_into_view_if_needed() if n=='pc' else None
      if n=='ph':await g.evaluate("document.getElementById('agExportToggle')?.click()")
      await g.wait_for_timeout(700);await g.screenshot(path=f'/tmp/old/new2_{n}.png');await g.evaluate("document.getElementById('language').click()");await g.wait_for_timeout(300);print(' en:',await g.locator('#agRetiredTitle').inner_text())
      q=await c.new_page();await q.goto('https://spower-tools.pages.dev/ag-beta/agreement/?lang=zh') if n=='pc' else None
      if n=='pc':
        q.on('dialog',lambda d:asyncio.ensure_future(d.accept()));await q.locator('#draftWorkbenchOpen').wait_for(state='attached');await q.locator('#draftFile').set_input_files(f);await q.wait_for_timeout(1500);print(' imported in new AG:',await q.locator('#custName').input_value())
      await c.close()
    await b.close()
asyncio.run(main())
