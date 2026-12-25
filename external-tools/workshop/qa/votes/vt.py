import asyncio,sys,os,json,urllib.request
from playwright.async_api import async_playwright
O='https://workshop-beta.spower-tools.pages.dev';W='/home/claude/solar/external-tools/workshop/';S='http://127.0.0.1:8792'
FILES={'':'/tmp/votes_index.html','home-app.mjs':W+'home-app.mjs',**{f:W+f for f in('votes/view.mjs','votes/client.mjs','admin/vote-admin.mjs','admin/vote-admin.css','admin/admin.mjs','admin/desk.mjs','admin/notice-admin.mjs')},'admin/':W+'admin/index.html'}
CT={'html':'text/html','mjs':'text/javascript','css':'text/css'}
LIVE='live' in sys.argv
def get(p,b=None):return urllib.request.urlopen(urllib.request.Request(S+p,data=json.dumps(b).encode() if b else None,headers={'origin':O})).read().decode()
async def rt(r):
  u=r.request.url
  if 'spower-update-voting' in u and not LIVE:
    p=u.split('.dev',1)[1];h={k:v for k,v in r.request.headers.items() if k in('origin','x-voter','x-ideas','content-type')};h['origin']=O
    if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type,x-voter,x-ideas','access-control-allow-methods':'GET,POST,OPTIONS'})
    def go():
      try:x=urllib.request.urlopen(urllib.request.Request(S+p,data=r.request.post_data_buffer,headers=h,method=r.request.method));return x.status,x.read()
      except urllib.error.HTTPError as e:return e.code,e.read()
    st,b=await asyncio.to_thread(go);return await r.fulfill(status=st,body=b,headers={'content-type':'application/json','access-control-allow-origin':O})
  if u.startswith(O) and not LIVE:
    p=u[len(O)+1:].split('?')[0].split('#')[0]
    if p in FILES:
      return await r.fulfill(status=200,content_type=CT[FILES[p].split('.')[-1]],body=open(FILES[p],'rb').read())
  await r.continue_()
async def ctx(b,w,h,**k):
  c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block',**k);await c.route('**/*',rt);await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}");return c
