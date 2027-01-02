import asyncio,sys,os,re,io,json,zipfile,subprocess
from playwright.async_api import async_playwright
BASE=sys.argv[1];NEW=sys.argv[2]  # overlay|live
OLD='/tmp/agm/';OUT='/tmp/agm/out/'
T="BysigningabovE".lower();SENT="By signing above, I, the Customer, authorize Sun Power Industries Sdn. Bhd. to collect and use my personal information and supporting documents to prepare and submit my solar PV application on my behalf."
n=lambda s:re.sub(r'\s','',s)
CH=['ag-pdf-lazy.js','agreement/draft-library.mjs','agreement/recovery-store.mjs','agreement/recovery-ui.mjs','agreement/workbench.mjs','agreement/workspace.js','agreement/release-notes.js','agreement/index.html','ag-template-20261224.js','ag-pdf-template-20261224.js']
mode={'v':'old'}
CT={'html':'text/html','js':'text/javascript','mjs':'text/javascript'}
async def route(r):
  u=r.request.url;
  if not u.startswith(BASE):
    return await (r.continue_() if u.startswith(('blob:','data:')) else r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body='{}'))
  p=u[len(BASE):].split('?')[0].replace('/ag-beta/','')
  if p=='agreement/':p='agreement/index.html'
  src=OLD if mode['v']=='old' else OUT if NEW=='overlay' else None
  if src and p in CH and os.path.exists(src+os.path.basename(p)):
    h={}
    return await r.fulfill(status=200,content_type=CT[p.split('.')[-1]],body=open(src+os.path.basename(p),'rb').read())
  await r.continue_()
VAL={'custName':'QA SOLAR TEST','icNo':'900101-02-5555','address':'10 QA Test Road','icAddress':'10 QA Test Road','agreeDateIso':'2026-12-24','sysSize':'10.48','sysPrice':'33800','panelModel':'LONGI 655W','panelQty':'16 PCS','inverterModel':'DEYE 8K','systemType':'hybrid','salesName':'QA SIGNER','companySignerTitle':'SALES','companyWitness':'QA WIT','companyWitnessIc':'000000-00-0000','customerWitness':'QA WIT2','customerWitnessIc':'000000-00-0001'}
async def fill(g):
  await g.evaluate("v=>{for(const[k,x]of Object.entries(v)){const e=document.getElementById(k);if(e){e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}}}",VAL)
async def exports(g,tag,must=True):
  async def dl(sel):
    async with g.expect_download(timeout=25000) as d:
      await g.locator(sel).evaluate('e=>e.click()')
      await g.wait_for_timeout(1500)
      for _ in range(3):
        c=g.locator('#agConfirm')
        if not await c.is_visible():break
        k=g.locator('#agConfirmCheck')
        if await k.count():await k.check()
        await g.locator('#agConfirmAccept').evaluate('e=>e.click()');await g.wait_for_timeout(900)
    f='/tmp/agm/dl_'+tag+('.docx' if 'Word' in sel else '.pdf');await (await d.value).save_as(f);return f
  w=await dl('#downloadWord');x=zipfile.ZipFile(w).read('word/document.xml').decode();wt=n(''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>',x)))
  p=await dl('#downloadPdf');pt=subprocess.run(['pdftotext',p,'-'],capture_output=True,text=True).stdout;pg=pt.count('\f')
  print(tag,'word',n(SENT) in wt,'pdf',n(SENT) in n(pt),'times',n(pt).count(n(SENT)),'pages',pg,'name',pt.count('QA SOLAR TEST'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');c=await b.new_context(accept_downloads=True,service_workers='block');await c.route('**/*',route)
    msgs=[];errs=[]
    async def pg():
      g=await c.new_page();g.on('dialog',lambda d:(msgs.append(d.message[:150]),asyncio.ensure_future(d.accept())));g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await g.goto(BASE+'/ag-beta/agreement/?lang=zh');await g.locator('#draftWorkbenchOpen').wait_for(state='attached',timeout=15000);return g
    g=await pg();print('old rev',await g.evaluate('AGTemplateRevision'));await fill(g);await g.evaluate("document.getElementById('saveDraft').click()");await g.wait_for_timeout(500)
    async with g.expect_download() as d:await g.evaluate("document.getElementById('exportDraft').click()")
    await (await d.value).save_as('/tmp/agm/old-draft.json')
    # unsaved work left in old page
    await g.locator('#custName').evaluate("e=>{e.value='QA UNSAVED OLD';e.dispatchEvent(new Event('input',{bubbles:true}))}");await g.wait_for_timeout(3500)
    print('recovery kept',await g.evaluate("Object.keys(localStorage).filter(k=>k.includes('recovery-v2')).length"));await g.close()
    mode['v']='new';msgs.clear();g=await pg();await g.wait_for_timeout(2500)
    print('new rev',await g.evaluate('AGTemplateRevision'),await g.locator('.template-stamp strong').inner_text(),'errors',errs)
    print('recovery offered',await g.evaluate("(document.body.innerText.match(/.{0,30}QA UNSAVED OLD.{0,30}/)||[''])[0]+' | '+[...document.querySelectorAll('[id*=ecover],[class*=ecover]')].map(e=>e.innerText).join('|').slice(0,160)"))
    await g.screenshot(path='/tmp/agm/s_new.png')
    btn=g.locator('button:visible',has_text=re.compile('恢复|继续填写|继续上次'));print('recovery buttons',await btn.all_inner_texts())
    if await btn.count():
      await btn.first.click();await g.wait_for_timeout(1500);print('after recover:',await g.locator('#custName').input_value(),msgs)
    msgs.clear();await g.locator('#draftWorkbenchOpen').evaluate('e=>e.click()');l=g.locator('#draftWorkbenchDialog [data-load-draft]').first;await l.wait_for();await l.evaluate('e=>e.click()');await g.wait_for_timeout(1200)
    print('old saved draft ->',await g.locator('#custName').input_value(),msgs)
    await exports(g,'official')
    await g.evaluate("document.getElementById('newDraft').click()");await g.wait_for_timeout(500)
    await g.locator('#draftFile').set_input_files('/tmp/agm/old-draft.json');await g.wait_for_timeout(1500);print('old file ->',await g.locator('#custName').input_value())
    raw=json.load(open('/tmp/agm/old-draft.json'));raw['changes']={'p163':'15.2 QA CUSTOM CLAUSE TEXT.'};json.dump(raw,open('/tmp/agm/old-custom.json','w'))
    await g.locator('#draftFile').set_input_files('/tmp/agm/old-custom.json');await g.wait_for_timeout(1500);await exports(g,'custom')
    print('errors',errs);await b.close()
asyncio.run(main())
