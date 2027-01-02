import asyncio,sys,re
sys.path.insert(0,'/home/claude/qpdf')
src=open('/home/claude/solar/qa/customer-pdf/login.py').read()
exec('\n'.join(l for l in src.split('\n') if l.startswith(('APP=','AUTH=','FS='))))
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    for eng in('chrome','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chrome' else p.webkit.launch())
      for sw in('block','allow'):
        c=await b.new_context(**{k:v for k,v in p.devices['Pixel 7'].items() if k!='default_browser_type'} if eng=='chrome' else p.devices['iPhone 14'] if False else {'viewport':{'width':390,'height':844}},service_workers=sw)
        js=lambda s:(lambda r:r.fulfill(status=200,content_type='application/javascript',headers={'access-control-allow-origin':'*'},body=s))
        await c.route('**/firebase-app.js',js(APP));await c.route('**/firebase-auth.js',js(AUTH.replace('DELAY','300')));await c.route('**/firebase-firestore.js',js(FS))
        g=await c.new_page();lg=[]
        g.on('request',lambda r:lg.append(('->',r.method,r.url[-12:])) if 'sales-names' in r.url else None);g.on('response',lambda r:lg.append(('<-',r.status,r.url[-12:])) if 'sales-names' in r.url else None);g.on('requestfailed',lambda r:lg.append(('X',r.failure,r.url[-12:])) if 'sales-names' in r.url else None);g.on('console',lambda m:lg.append(('con',m.text[:160])) if 'sales-names' in m.text or 'policy' in m.text.lower() else None);g.on('pageerror',lambda e:lg.append(('err',str(e)[:120])))
        await g.goto('https://spower-tools.pages.dev/?lang=zh');await g.wait_for_timeout(5000);await g.evaluate("document.getElementById('my-account').click()");await g.wait_for_timeout(1500);print(eng,sw,lg);await c.close()
      await b.close()
asyncio.run(main())
