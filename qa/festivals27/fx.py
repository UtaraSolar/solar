# Serves the changed files over the live test site and films a theme. usage: fx.py season d|m mode...
import asyncio,sys,os,subprocess
sys.path.insert(0,'/home/claude/qpdf')
from playwright.async_api import async_playwright
R='/home/claude/solar/external-tools/workshop/';O=os.environ.get('O','https://workshop-beta.spower-tools.pages.dev')
CH=[l[3:].strip().replace('external-tools/workshop/','') for l in subprocess.check_output(['git','-C',R,'status','--short','-uall','.']).decode().splitlines()] if not os.environ.get('LIVE') else []
CT={'js':'application/javascript','mjs':'application/javascript','css':'text/css','svg':'image/svg+xml','woff2':'font/woff2','webp':'image/webp'}
GL="const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(o)delete o.failIfMajorPerformanceCaveat;return G.call(this,t,o)};localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}');localStorage.setItem('workshop-lang',new URLSearchParams(location.search).get('lang')||'zh')"
async def ctx(b,vp,extra=''):
  c=await b.new_context(viewport=vp,service_workers='block');await c.add_init_script(GL+';'+extra)
  async def serve(r):
    p=r.request.url.split('?')[0].split('.dev/')[-1]
    if p in CH and os.path.exists(R+p):await r.fulfill(path=R+p,content_type=CT.get(p.split('.')[-1],'text/plain'))
    else:await r.continue_()
  if CH:await c.route(O+'/**',serve)
  return c
ARGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def home(season,dev='d',lang='zh',waits=(9000,),tag='',hash='#home',extra=''):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);c=await ctx(b,{'width':1400,'height':900} if dev=='d' else {'width':390,'height':844},extra);g=await c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:er.append(m.text[:200]) if m.type in('error','warning') and 'CORS' not in m.text and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text else None)
    await g.goto(f'{O}/?lang={lang}&previewSeason={season}{hash}')
    for i,w in enumerate(waits):
      await g.wait_for_timeout(w);await g.screenshot(path=f'/tmp/f_{season}_{dev}{tag}{i}.png')
    print(season,dev,lang,await g.evaluate("[document.documentElement.dataset.season,document.documentElement.classList.contains('scene-live'),document.querySelectorAll('.scene-live-art').length,document.querySelector('.scene-lines')?.innerText,document.querySelector('.scene-lines')?.hidden]"),er[:6]);await b.close()
if __name__=='__main__':
  async def main():
    await asyncio.gather(*[home(s) for s in('merdeka','midautumn')])
  asyncio.run(main())
