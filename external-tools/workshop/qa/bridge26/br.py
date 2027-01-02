import asyncio,sys,os,mimetypes
from playwright.async_api import async_playwright
W='/home/claude/solar/external-tools/workshop/'
O='https://workshop-beta.spower-tools.pages.dev'
LOC={'/festival/boot.js','/festival/bridge.js','/festival/bridge-zh.woff2','/festival/theme-preview.js','/xmas26/season-pack.mjs'}
async def route(r):
  from urllib.parse import urlparse
  p=urlparse(r.request.url).path
  if p in LOC and os.path.exists(W+p[1:]): await r.fulfill(path=W+p[1:],content_type='font/woff2' if p.endswith('2') else 'application/javascript')
  else: await r.continue_()
STEP="""(()=>{let q=[],now=0,id=0;const real=performance.now.bind(performance);window.__raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
window.__step=t=>{now=t;const a=q;q=[];for(const[,f]of a)try{f(t)}catch(e){console.error('RAF '+e.message)}}})()"""
async def film(b,w,h,lang,times,tag):
  c=await b.new_context(viewport={'width':w,'height':h});g=await c.new_page();errs=[]
  g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.on('console',lambda m:errs.append(m.text[:200]) if 'RAF' in m.text else None)
  await g.route('**/*',route);await g.add_init_script(STEP)
  await g.goto(O+f'/?previewSeason=countdown&bridge=1&lang={lang}',wait_until='domcontentloaded');await g.wait_for_timeout(1500)
  await g.evaluate("__step(1000)")
  for t in times:
    await g.evaluate(f"__step({1000+t*1000});for(const a of document.getAnimations()){{a.pause();a.currentTime={t*1000}}}")
    await g.wait_for_timeout(60);await g.screenshot(path=f'/tmp/br_{tag}_{t}.jpg',type='jpeg',quality=80)
  print(tag,errs);await c.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    T=[1.0,2.4,4.3,8.0]
    await film(b,1360,765,'zh',T,'d');await film(b,390,844,'ms',T,'m');await b.close()
if __name__=='__main__':asyncio.run(main())
