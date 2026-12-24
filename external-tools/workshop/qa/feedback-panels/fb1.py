import asyncio,sys,os,json
from urllib.parse import urlparse
from playwright.async_api import async_playwright
W='/home/claude/solar/external-tools/workshop/'
B='https://workshop-beta.spower-tools.pages.dev';P='https://spower-tools.pages.dev'
L=['notices/demo.mjs','festival/theme-preview.js','festival/boot.js','season21.css','festival/art/panel-christmas.svg','festival/art/panel-sun.svg','feedback/form.mjs','feedback/feedback.mjs','feedback/feedback.css','feedback-entry.mjs','notices/view.mjs','notice-client.mjs','votes/view.mjs','votes/client.mjs','admin/admin.mjs','admin/desk.mjs','admin/feedback-admin.mjs','admin/feedback-admin.css','admin/notice-admin.mjs','admin/vote-admin.mjs']
CT={'html':'text/html','mjs':'text/javascript','css':'text/css','svg':'image/svg+xml','js':'text/javascript'}
LIVE='live' in sys.argv;sent=[]
async def rt(r):
  u=urlparse(r.request.url);p=u.path[1:];o=u.scheme+'://'+u.netloc
  if o in(B,P) and not LIVE:
    f={'':'/tmp/dm_beta.html' if o==B else '/tmp/fb_prod.html','feedback/':W+'feedback/index.html','admin/':W+'admin/index.html'}.get(p) or(W+p if p in L else None)
    if f:return await r.fulfill(status=200,content_type=CT[f.split('.')[-1]],body=open(f,'rb').read())
  await r.continue_()
async def ctx(b,w,h,**k):
  c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',**k);await c.route('**/*',rt);await c.add_init_script("try{localStorage.setItem('spower:ny2027','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}));localStorage.setItem('flow7:3.0:prompt','1')}catch{}");return c
