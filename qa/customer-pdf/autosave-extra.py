import asyncio,sys
from playwright.async_api import async_playwright
LIVE='live' in sys.argv;O=next((a for a in sys.argv if a.startswith('http')),'https://workshop-beta.spower-tools.pages.dev');D='/home/claude/solar/external-tools/workshop/quotation/'
K="(()=>{const d=JSON.parse(localStorage.getItem('spower-quotation-web-v1')||'{}');return (d.quotes||[]).map(x=>[x.snapshot.input.name,x.snapshot.input.bill,x.revision])})()"
n=0
def ck(t,v,x=''):
  global n;n+=bool(v);print('PASS' if v else 'FAIL',t,'' if v else x)
async def main():
  async with async_playwright() as p:
    for e in('chromium','webkit'):
      b=await(p.webkit.launch() if e=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'));w=1400 if e=='chromium' else 390
      c=await b.new_context(viewport={'width':w,'height':900},service_workers='block');await c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:ny2027','1')}catch{}")
      async def rt(r):
        u=r.request.url.split('?')[0]
        if not LIVE and '/quotation/' in u:
          f=u.rsplit('/',1)[1];f={'workbench':'workbench.html'}.get(f,f)
          if f in('app.js','bm.mjs','quote-autosave.mjs','quote-cloud.mjs','backup-migration.mjs','workbench.html'):return await r.fulfill(path=D+f,content_type='text/html' if f.endswith('html') else 'text/javascript')
        await r.continue_()
      await c.route('**/*',rt)
      g=await c.new_page();er=[];g.on('pageerror',lambda x:er.append(str(x)[:200]));fr=lambda:next(f for f in g.frames if '/quotation/' in f.url)
      async def calc(bill,name=None):
        if name is not None:await q.fill('#name',name)
        await q.fill('#bill',bill);await q.locator('button.primary-action').evaluate('x=>x.click()');await g.wait_for_timeout(2200)
      await g.goto(O+'/?lang=zh#quotation');await g.wait_for_timeout(7500);q=fr();ck(e+' nothing before a calculation',await q.evaluate(K)==[],await q.evaluate(K))
      price="document.querySelector('#results-slot').innerText.match(/RM[\\d,]+/g)?.join()";await calc('850');r=await q.evaluate(K);ck('saved by itself',r==[['',850,1]],r);ck('line shown','已自动保存' in await q.evaluate("document.querySelector('.quote-autosaved')?.textContent||''"));p1=await q.evaluate(price)
      await g.screenshot(path=f'/tmp/pl/A_{e}.png')
      await q.fill('#name','Tan');await q.locator('#name').blur();await g.wait_for_timeout(1600);r=await q.evaluate(K);ck('name added to the same record',[x[:2] for x in r]==[['Tan',850]],r)
      await q.fill('#name','Tan Ah Kow');await q.locator('#name').blur();await g.wait_for_timeout(1600);r=await q.evaluate(K);ck('longer name, same record',[x[:2] for x in r]==[['Tan Ah Kow',850]],r)
      await calc('900');r=await q.evaluate(K);ck('same customer, new bill updates',[x[:2] for x in r]==[['Tan Ah Kow',900]],r)
      await calc('600','Lim');r=await q.evaluate(K);ck('another customer never overwrites the first',[x[:2] for x in r]==[['Lim',600],['Tan Ah Kow',900]],r)
      await q.locator('[data-action=save]').first.evaluate('x=>x.click()');await g.wait_for_timeout(1500);r2=await q.evaluate(K);ck('manual save still works',[x[:2] for x in r2]==[x[:2] for x in r] and r2[0][2]==r[0][2]+1,r2)
      await g.wait_for_timeout(1500);await q.locator('h1').first.click();ck('no needless saves',await q.evaluate(K)==r2)
      await g.reload();await g.wait_for_timeout(7500);q=fr();r=await q.evaluate(K);ck('still there after reload',len(r)==2,r)
      await q.locator('.top-tabs button').nth(2).evaluate('x=>x.click()');await g.wait_for_timeout(900);t=await q.evaluate("document.querySelector('.records-page').innerText");ck('records page lists both','Lim' in t and 'Tan Ah Kow' in t and '50份' in t,t[:200])
      await q.locator('.record-card button').nth(2).evaluate('x=>x.click()');await g.wait_for_timeout(1500);ck('reopen fills the form',await q.input_value('#name')=='Tan Ah Kow' and await q.input_value('#bill')=='900')
      await calc('950');r=await q.evaluate(K);ck('editing a reopened record updates it',[x[:2] for x in r]==[['Tan Ah Kow',950],['Lim',600]],r)
      await calc('850','Tan Ah Kow');ck('prices unchanged by saving',await q.evaluate(price)==p1,(p1,await q.evaluate(price)))
      for i in range(7):
        await g.reload();await g.wait_for_timeout(4500);q=fr();await calc(str(500+i*10))
      r=await q.evaluate(K);ck('at most five unnamed ones, named kept',sum(x[0]=='' for x in r)==5 and len(r)==7,r);print('  size of one record',await q.evaluate("Math.round(localStorage.getItem('spower-quotation-web-v1').length/JSON.parse(localStorage.getItem('spower-quotation-web-v1')).quotes.length)"))
      ck('no errors',not er,er);await b.close()
    print(n,'of 30')

async def extra():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');er=[]
    async def rt(r):
      u=r.request.url.split('?')[0];f=u.rsplit('/',1)[1];f={'workbench':'workbench.html'}.get(f,f)
      if not LIVE and '/quotation/' in u and f in('app.js','bm.mjs','quote-autosave.mjs','quote-cloud.mjs','backup-migration.mjs','workbench.html'):return await r.fulfill(path=D+f,content_type='text/html' if f.endswith('html') else 'text/javascript')
      await r.continue_()
    async def start(init,l='zh'):
      c=await b.new_context(viewport={'width':1400,'height':900},service_workers='block',accept_downloads=True);await c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:ny2027','1')}catch{};"+init);await c.route('**/*',rt)
      g=await c.new_page();g.on('pageerror',lambda x:er.append(str(x)[:200]));await g.goto(O+f'/?lang={l}#quotation');await g.wait_for_timeout(7500);return g,next(f for f in g.frames if '/quotation/' in f.url)
    calc=lambda q:q.locator('button.primary-action').evaluate('x=>x.click()')
    # a real record first, then 20 old-style copies of it (no id, no auto flag)
    g,q=await start('');await q.fill('#bill','700');await q.fill('#name','Lama');await calc(q);await g.wait_for_timeout(2200);raw=await q.evaluate("localStorage.getItem('spower-quotation-web-v1')");await g.context.close()
    old=json.loads(raw);s=old['quotes'][0]['snapshot'];old['quotes']=[]
    for i in range(20):
      x=json.loads(json.dumps(s));x['input']['name']=f'Lama {i}';x['input']['bill']=700+i;old['quotes'].append({'createdAt':'2026-12-20T00:00:00.000Z','snapshot':x})
    seed="try{if(!localStorage.getItem('spower-quotation-web-v1'))localStorage.setItem('spower-quotation-web-v1',%s)}catch{};"%json.dumps(json.dumps(old))
    for l,word in(('en','Saved to Quotation records'),('ms','Disimpan dalam rekod')):
      g,q=await start(seed,l);await q.fill('#bill','850');await q.fill('#name','Baru');await calc(q);await g.wait_for_timeout(2300);r=await q.evaluate(K);ck(l+' 20 old records all kept',len(r)==21 and r[0][0]=='Baru' and r[-1][0]=='Lama 19',r[:2]);ck('  wording',word in await q.evaluate("document.querySelector('.quote-autosaved').textContent"))
      await q.locator('#open-full-proposal').first.evaluate('x=>x.click()');await g.wait_for_timeout(2000);await q.locator('#proposal-save').evaluate('x=>x.click()');await g.wait_for_timeout(1800);ck('  saving from the proposal window, no duplicate',len(await q.evaluate(K))==21,len(await q.evaluate(K)));await g.context.close()
    g,q=await start(seed);await q.locator('.top-tabs button').nth(2).evaluate('x=>x.click()');await g.wait_for_timeout(900);await q.locator('[data-new-entry=direct]').first.evaluate('x=>x.click()');await g.wait_for_timeout(3500);r=await q.evaluate(K);ck('direct proposal is not saved unasked',len(r)==20,r[:2]);await g.context.close()
    g,q=await start("const S=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='spower-quotation-web-v1'&&window.__full)throw new DOMException('full','QuotaExceededError');return S.call(this,k,v)};");await q.evaluate('window.__full=1');await q.fill('#bill','850');await calc(q);await g.wait_for_timeout(2300);t=await q.evaluate("[document.querySelector('.quote-autosaved')?.textContent,/RM[\\d,]+/.test(document.querySelector('#results-slot').innerText)]");ck('full storage: says so, prices still shown','没有自动保存成功' in (t[0] or '') and t[1],t);await g.context.close()
    ck('no errors',not er,er);await b.close()
import json
asyncio.run(extra())
