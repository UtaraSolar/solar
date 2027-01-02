import asyncio,sys,os,subprocess,json
from urllib.parse import urlparse
from playwright.async_api import async_playwright
W='/home/claude/solar/external-tools/workshop/';B='https://workshop-beta.spower-tools.pages.dev'
L=set(l[3:].strip().replace('external-tools/workshop/','') for l in subprocess.check_output(['git','-C','/home/claude/solar','status','--short','-uall'],text=True).splitlines() if 'external-tools/workshop/' in l)
CT={'js':'text/javascript','mjs':'text/javascript','css':'text/css','svg':'image/svg+xml','woff2':'font/woff2','webp':'image/webp','html':'text/html'}
LIVE='live' in sys.argv
async def rt(r):
  u=urlparse(r.request.url);p=u.path[1:]
  if not LIVE and u.netloc.endswith('spower-tools.pages.dev') and (p in L or p==''):return await r.fulfill(status=200,content_type=CT[(p or 'x.html').split('.')[-1]],headers={'access-control-allow-origin':'*'},body=open(W+p if p else '/tmp/si_beta.html','rb').read())
  await r.continue_()
async def ctx(b,w,h,**k):
  c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',**k);await c.route('**/*',rt)
  # software drawing is refused by the page on purpose; allow it here so the moving scene can be seen
  await c.add_init_script("(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(t==='webgl'&&o)o={...o,failIfMajorPerformanceCaveat:false};return g.call(this,t,o)};try{localStorage.setItem('spower:ny2027','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}));localStorage.setItem('flow7:3.0:prompt','1')}catch{}})()");return c
def chrome(p):return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
