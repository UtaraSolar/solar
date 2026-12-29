import sys,os,json,urllib.request
from playwright.sync_api import sync_playwright
LIVE=os.environ.get('LIVE');BASE=os.environ.get('BASE','https://spower-tools.pages.dev');OUT=os.environ.get('OUT','/home/claude/v249/out/prod')
TYPES={'.txt':'text/plain','.webp':'image/webp','.js':'text/javascript','.mjs':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css'}
def ctx(p,engine='chromium',**k):
    b=getattr(p,engine).launch(**({'executable_path':'/usr/bin/google-chrome'} if engine=='chromium' else {}))
    c=b.new_context(ignore_https_errors=True,service_workers='block',**k)
    if not LIVE:
        for root,_,fs in os.walk(OUT):
            for f in fs:
                path=os.path.join(root,f);u=path[len(OUT):]
                if u.endswith('.html'):u=u[:-5]
                body=open(path,'rb').read();t=TYPES[os.path.splitext(f)[1]]
                c.route((lambda u:lambda url:url.split('?')[0].split('#')[0] in(BASE+u,BASE+u+'.html',BASE+(u[:-5] if u.endswith('/index') else u),BASE+(u[:-6] if u.endswith('/index') else u)))(u),(lambda body,t:lambda r:r.fulfill(body=body,content_type=t))(body,t))
        def plans(r):
            if r.request.method=='OPTIONS':return r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type'},body='{}')
            try:
                d=urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request('http://127.0.0.1:18949/'+r.request.url.split('/')[-1],data=r.request.post_data.encode(),method='POST')).read();r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},content_type='application/json',body=d)
            except Exception as e:r.fulfill(status=400,headers={'Access-Control-Allow-Origin':'*'},body='{}')
        c.route('https://spower-price-desk.weiqianchan33.workers.dev/plans',plans);c.route('https://spower-price-desk.weiqianchan33.workers.dev/fees',plans)
    return b,c
