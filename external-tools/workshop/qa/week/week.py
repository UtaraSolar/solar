import asyncio,sys
exec(open('/tmp/lg/h.py').read().split('async def main')[0])
B0='https://workshop-beta.spower-tools.pages.dev';live='live' in sys.argv;W0='/home/claude/solar/external-tools/workshop/festival/'
async def r3(r):
  p=urlparse(r.request.url).path
  n=p.rsplit('/',1)[-1]
  if not live and p.startswith('/festival/') and n in('boot.js','week.js','scene.js','theme-preview.js') and p.count('/')==2:return await r.fulfill(status=200,content_type='text/javascript',body=open(W0+n).read())
  await r.continue_()
async def page(b,w,h,q,er,init='',**k):
  c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',**k);await c.route('**/*',r3)
  await c.add_init_script("try{localStorage.setItem('spower:ny2027','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}));localStorage.setItem('flow7:3.0:prompt','1')}catch{};(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(t==='webgl'&&o)o={...o,failIfMajorPerformanceCaveat:false};return g.call(this,t,o)}})();"+init)
  g=await c.new_page();g.on('pageerror',lambda x:er.append(str(x)[:200]));await g.goto(B0+q);return g
CARD="document.querySelector('spower-week')?.shadowRoot.querySelector('.card')"
async def main():
  async with async_playwright() as p:
    for e in(['chromium','webkit'] if 'all' in sys.argv else ['chromium']):
      b=await(chrome(p) if e=='chromium' else p.webkit.launch());er=[]
      for m,w,h,l,s in(('sat',1440,900,'zh','original'),('off',1440,900,'zh','original'),('rest',390,844,'ms','original'),('mon',390,844,'zh','original'),('mon',1280,800,'en','cny'),('sat',844,390,'en','christmas')):
        g=await page(b,w,h,f'/?lang={l}&previewSeason={s}&week={m}#home',er)
        await g.wait_for_function(f"()=>{CARD}",timeout=25000);await g.wait_for_timeout(4200);r=await g.evaluate(f"(()=>{{const r={CARD}.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round).concat({CARD}.innerText.replace(/\\n+/g,' | '),document.documentElement.scrollWidth-innerWidth)}})()")
        print(e,m,w,s,r);await g.screenshot(path=f'/tmp/wk_{e}_{m}_{w}.png');await g.context.close()
      print(er);await b.close()
asyncio.run(main())
