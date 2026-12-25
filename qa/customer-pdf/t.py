import asyncio,sys,json,os,subprocess
from playwright.async_api import async_playwright
I="""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}');sessionStorage.setItem('spower-intro-tab-christmas','1')}catch{}"""
O=os.environ.get('O','https://spower-tools.pages.dev')
async def patch(c):
  async def r(x,_=None):
    p=x.request.url[len(O):].split('?')[0]
    if p.startswith('/quotation/customer'):
      f='/home/claude/qpdf/out/'+p[len('/quotation/'):]
      return await x.fulfill(path=f,content_type={'mjs':'application/javascript','png':'image/png'}.get(f.rsplit('.')[-1],'image/webp'))
    if p=='/quotation/workbench':
      a=await x.fetch();t=await a.text();return await x.fulfill(response=a,body=t.replace('</body>','<script type="module" src="customer-pdf.mjs?v=1"></script></body>') if '</body>' in t else t+'<script type="module" src="customer-pdf.mjs?v=1"></script>')
    await x.continue_()
  if os.environ.get('NAME'):await c.add_init_script("if(top===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'QUI',set(){}})")
  if not os.environ.get('LIVE'):await c.route(O+'/**',r)
async def run(b,tag,lang='zh',bill='850',name='Tan Contoh',plans=None,phase=1,rec=None,setup=None,mobile=False):
  c=await b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1500,'height':900},accept_downloads=True,service_workers='block',is_mobile=mobile,has_touch=mobile);await c.add_init_script(I+";try{localStorage.setItem('spower.quote.adviser',JSON.stringify({name:'Qui Contoh',phone:'012-345 6789',detail:"+('true' if os.environ.get('D') else 'false')+"}))}catch{}");await patch(c);g=await c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:200]));g.on('console',lambda m:e.append(m.text[:200]) if m.type=='error' and 'customer' in m.text else None)
  await g.goto(O+f'/?lang={lang}#quotation');await g.wait_for_timeout(7000);q=next(f for f in g.frames if '/quotation/' in f.url)
  if phase==3:await q.evaluate("[...document.querySelectorAll('button')].find(e=>/三相|Three|Tiga/.test(e.innerText)).click()")
  await q.fill('#bill',bill);await q.fill('#name',name)
  if setup:await q.evaluate(setup)
  await q.locator('button.primary-action').click();await g.wait_for_timeout(2500)
  if plans is not None:
    for i in range(5):
      on=await q.evaluate("i=>document.querySelector(`[data-plan-toggle='${i}']`)?.classList.contains('selected')",i)
      if on!=(i in plans):await q.evaluate("i=>document.querySelector(`[data-plan-toggle='${i}']`).click()",i);await g.wait_for_timeout(200)
  if rec is not None:await q.evaluate("v=>{const e=document.querySelector('#recommended-plan');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}",str(rec));await g.wait_for_timeout(300)
  await q.locator('.customer-format').click();await g.wait_for_timeout(300)
  if tag in('a','m'):await q.locator('.customer-panel').scroll_into_view_if_needed();await g.screenshot(path=f'ui_{tag}.png')
  async with g.expect_download(timeout=30000) as d:await q.locator('.customer-panel .go').click()
  x=await d.value;await x.save_as(f'c_{tag}{os.environ.get("D","")}.pdf');await g.wait_for_timeout(300)
  print(tag,x.suggested_filename,os.path.getsize(f'c_{tag}{os.environ.get("D","")}.pdf')//1024,'KB',await q.evaluate("document.querySelector('.customer-panel small').textContent"),e);await c.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for a in sys.argv[1:]:
      if a=='e':await run(b,'e','en','1500','Encik Ahmad Bin Contoh Panjang Nama',plans=[0,1,2,3,4],phase=3,rec=2)
      if a=='r':await run(b,'r','zh','600','',plans=[1,2],setup=os.environ.get('SETUP'))
      if a=='s':await run(b,'s','en','400','Ms Lee',plans=[0])
      if a=='m':await run(b,'m','ms','850','Puan Contoh',mobile=True)
      if a=='a':await run(b,'a')
    await b.close()
if __name__=='__main__':asyncio.run(main())
