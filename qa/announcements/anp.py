import asyncio,sys,os,json,urllib.request;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev';W=fx.R;API='https://spower-announcements.weiqianchan33.workers.dev'
F=['admin/notice-admin.mjs','admin/notice-admin.css','admin/desk.mjs','notice-client.mjs','notices/view.mjs','ag-beta/notice-client.mjs']
def local(path,method='GET',body=None,origin=O):
  q=urllib.request.Request('http://localhost:8791'+path,data=body,method=method,headers={'origin':origin})
  try:r=urllib.request.urlopen(q);return r.status,dict(r.headers),r.read()
  except urllib.error.HTTPError as e:return e.code,dict(e.headers),e.read()
async def setup(c,live=False):
  if not live:
    async def files(r):
      f=r.request.url.split('?')[0].split('.dev/')[-1];ext=f.rsplit('.',1)[-1]
      await r.fulfill(path=W+f,content_type={'mjs':'application/javascript','css':'text/css'}[ext])
    for f in F:await c.route(f'{O}/{f}*',files)
  async def api(r):
    q=r.request
    if q.method=='OPTIONS':await r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST'});return
    s,h,b=await asyncio.to_thread(local,q.url[len(API):],q.method,q.post_data_buffer);await r.fulfill(status=s,headers={'content-type':'application/json','access-control-allow-origin':h.get('Access-Control-Allow-Origin') or h.get('access-control-allow-origin') or ''},body=b)
  await c.route(API+'/**',api)
async def admin(c):
  H={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type'}
  async def ident(r):await r.fulfill(status=200,headers=H,content_type='application/json',body=json.dumps({'idToken':'a.b.c','expiresIn':'3600','localId':'x','email':'t@example.test'}))
  async def rates(r):
    if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
    d={'history':[{'version':1,'updated_at':'x','banks':[{'name':'Test','rates':{'12':3}}],'metadata':{}}],'items':[],'nextOffset':None}
    await r.fulfill(status=200,headers=H,content_type='application/json',body=json.dumps(d))
  await c.route('https://identitytoolkit.googleapis.com/**',ident);await c.route('https://spower-tools-rates.weiqianchan33.workers.dev/**',rates)
async def login(c,lang='zh'):
  g=await c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)[:200]));g.on('console',lambda m:g.errs.append(m.text[:200]) if m.type=='error' and ('notice' in m.text or 'Content Security' in m.text) else None)
  await g.goto(O+'/admin/?lang='+lang);await g.wait_for_timeout(1200);await g.fill('#email','t@example.test');await g.fill('#password','x');await g.click('#signIn');await g.wait_for_timeout(2500);return g
