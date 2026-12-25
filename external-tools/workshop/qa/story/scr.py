import asyncio,time
from playwright.async_api import async_playwright
U='https://workshop-beta.spower-tools.pages.dev/?lang=zh&previewSeason=countdown&bridge=1'
SHIM="""(()=>{let V=0,q=[],n=1,T=[];performance.now=()=>V;const D0=Date.now();const D=Date;class F extends D{constructor(...a){a.length?super(...a):super(D0+V)}static now(){return D0+V}};window.Date=F;
window.requestAnimationFrame=f=>{q.push([n,f]);return n++};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
const st=(f,ms,rep,a)=>{T.push({id:n,due:V+(+ms||0),f,rep:rep&&Math.max(+ms||0,16),a});return n++};window.setTimeout=(f,ms,...a)=>st(f,ms,0,a);window.setInterval=(f,ms,...a)=>st(f,ms,1,a);window.clearTimeout=window.clearInterval=i=>{T=T.filter(x=>x.id!==i)};
const born=new WeakMap();
window.__go=t=>{const to=t*1000;for(let g=0;g<400;g++){const x=T.filter(x=>x.due<=to).sort((a,b)=>a.due-b.due)[0];if(!x)break;V=Math.max(V,x.due);if(x.rep)x.due+=x.rep;else T=T.filter(y=>y!==x);try{typeof x.f==='function'&&x.f(...x.a)}catch(e){}}
V=to;const r=q;q=[];for(const [,f] of r)try{f(V)}catch(e){}for(const a of document.getAnimations()){if(!born.has(a))born.set(a,V);a.pause();const at=V-born.get(a),end=a.effect?.getComputedTiming().endTime;if(at>=end)a.finish();else a.currentTime=at}};
const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(t==='webgl')o={...(o||{}),failIfMajorPerformanceCaveat:false,preserveDrawingBuffer:true};return g.call(this,t,o)};
try{localStorage.setItem('spower:ny2027','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}));localStorage.setItem('flow7:3.0:prompt','1')}catch{}})()"""
CSS=".opening-skip,#theme-peek,spower-notice-demo,spower-notices,spower-notice-box,spower-week,#soft-login-invite{display:none!important}"
N=int(16.4*30)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);c=await b.new_context(viewport={'width':1440,'height':900},device_scale_factor=1.25,service_workers='block');await c.add_init_script(SHIM)
    g=await c.new_page();await g.goto(U,wait_until='load');await g.add_style_tag(content=CSS);await g.evaluate("document.fonts.load('40px \"Bridge Zh\"','晚安迎接圣诞')");await asyncio.sleep(2)
    a=time.time()
    for i in range(N):
      await g.evaluate(f"__go({i/30})");await g.screenshot(path=f'f/{i:04d}.jpg',type='jpeg',quality=92)
      if i==60:print('per frame',(time.time()-a)/60,flush=True)
    print(await g.evaluate("document.documentElement.className"));await b.close()
asyncio.run(main())
