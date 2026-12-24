import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1];LIVE=len(sys.argv)>2;new=open('/tmp/fc_new.mjs').read()
async def main():
  async with async_playwright() as p:
    for e in('chromium','webkit'):
      b=await(p.webkit.launch() if e=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'));c=await b.new_context(service_workers='block',viewport={'width':1280,'height':850})
      if not LIVE:await c.route('**/firebase-config.mjs*',lambda r:r.fulfill(status=200,content_type='text/javascript',body=new))
      await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}")
      g=await c.new_page();er=[];g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else None);g.on('pageerror',lambda x:er.append(str(x)[:200]))
      await g.goto(O+'/?lang=zh#home');await g.wait_for_timeout(6000);await g.evaluate("document.getElementById('my-account').click()");await g.wait_for_timeout(800)
      async with c.expect_page(timeout=20000) as w:await g.click('#account-sheet #sign')
      q=await w.value;seen=[];q.on('framenavigated',lambda f:seen.append(f.url.split('?')[0]) if f==q.main_frame else None)
      await q.wait_for_timeout(9000);print(e,seen,'| now',q.url.split('?')[0],'|',(await q.inner_text('body'))[:160].replace('\n',' '),'| state:',await g.evaluate("document.querySelector('#account-sheet #note').textContent"),er)
      await q.screenshot(path=f'/tmp/popup_{e}.png');await q.close();await g.wait_for_timeout(9000);print('  after closing:',await g.evaluate("document.querySelector('#account-sheet #note').textContent"));await b.close()
asyncio.run(main())
