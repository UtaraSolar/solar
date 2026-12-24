import asyncio,sys,json,re
sys.path.insert(0,'/home/claude/qpdf')
src=open('/home/claude/solar/qa/customer-pdf/login.py').read()
import t
exec('\n'.join(l for l in src.split('\n') if l.startswith(('APP=','AUTH=','FS='))))
from playwright.async_api import async_playwright
LIVE='live' in sys.argv;HOST=[('https://spower-tools.pages.dev','prod2'),('https://workshop-beta.spower-tools.pages.dev','beta2')]
S="[document.querySelector('#alias').closest('form').hidden,[...document.querySelectorAll('#account-sheet p,#account-sheet small,#account-sheet [role=status]')].map(e=>e.textContent).filter(x=>/名称|连|送/.test(x)).join(' | '),spowerApprovedName]"
def mk(f):
  async def h(r):await r.fulfill(path=f'/tmp/acct/{f}.mjs',content_type='application/javascript')
  return h
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for O,f in HOST:
      st={'m':'ok','me':{'status':'approved','name':'QW','reason':''}}
      c=await b.new_context(viewport={'width':390,'height':844},service_workers='block');await c.add_init_script(t.I)
      js=lambda s:(lambda r:r.fulfill(status=200,content_type='application/javascript',headers={'access-control-allow-origin':'*'},body=s))
      await c.route('**/firebase-app.js',js(APP));await c.route('**/firebase-auth.js',js(AUTH.replace('DELAY','300')));await c.route('**/firebase-firestore.js',js(FS))
      if not LIVE:await c.route(O+'/account.mjs*',mk(f))
      async def nm(r):
        if st['m']=='down':return await r.abort()
        H={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type'}
        if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
        if r.request.method=='POST':st['me']={'status':'pending','name':json.loads(r.request.post_data)['name'],'reason':''}
        await r.fulfill(status=200,headers=H,content_type='application/json',body=json.dumps(st['me']))
      await c.route('https://spower-sales-names.weiqianchan33.workers.dev/**',nm)
      g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:100]))
      async def go(n,w=5000):
        await g.goto(O+'/?lang=zh#home');await g.wait_for_timeout(w);await g.evaluate("document.getElementById('my-account').click()");await g.wait_for_timeout(700);print(f,n,await g.evaluate(S))
      await go('approved');st['m']='down';await g.goto('about:blank');await go('approved then offline')
      if f=='prod2':await g.screenshot(path='/tmp/acct/off.png')
      st['m']='ok';await g.wait_for_timeout(16000);print(f,'back online',await g.evaluate(S))
      await g.evaluate("localStorage.removeItem('spower-name:test')");st['m']='down';await g.goto('about:blank');await go('first time offline');st['me']={'status':'none'};st['m']='ok';await g.goto('about:blank');await go('new colleague')
      print('form',await g.evaluate("[document.querySelector('#account-sheet form').hidden,document.querySelector('#account-sheet').open,document.querySelector('#alias').offsetWidth,[...document.querySelectorAll('dialog[open]')].map(d=>d.id+d.className).join()]"));await g.screenshot(path='/tmp/acct/new.png');await g.fill('#account-sheet form input','ali',timeout=3000);st['m']='down';await g.click('#account-sheet form:has(#alias) button');await g.wait_for_timeout(700);print(f,'send fails',await g.evaluate(S));st['m']='ok';await g.fill('#account-sheet form input','ali');await g.click('#account-sheet form:has(#alias) button');await g.wait_for_timeout(700);print(f,'sent',await g.evaluate(S),er);await c.close()
    await b.close()
asyncio.run(main())
