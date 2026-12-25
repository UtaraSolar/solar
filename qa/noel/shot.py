import asyncio,sys
from playwright.async_api import async_playwright
from PIL import Image
O='https://workshop-beta.spower-tools.pages.dev';M={}
async def patch(c):
  await c.add_init_script("{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(o)delete o.failIfMajorPerformanceCaveat;return g.call(this,t,o)}}")
  async def r(x,_=None):
    k=x.request.url[len(O):].split('?')[0]
    if k in M:return await x.fulfill(path='/home/claude/v2/'+M[k],content_type='text/css' if k.endswith('css') else 'font/woff2' if k.endswith('2') else 'application/javascript')
    await x.continue_()
  await c.route('**/*',r)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for tag,w,h,l in(('pc',1280,720,'zh'),('ph',390,844,'ms')):
      c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=w<500,has_touch=w<500);await c.add_init_script("""try{localStorage.setItem('spower:tour:3.0','{"step":-1,"later":1,"second":0,"done":false}')}catch{}const S=setTimeout;window.setTimeout=(f,t,...a)=>t===8500?0:S(f,t,...a);""");await patch(c)
      pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:200]));pg.on('console',lambda m:print('C',m.text[:300]) if m.type=='error' else None)
      await pg.goto(O+'/?lang='+l+'&previewSeason=christmas');await pg.wait_for_timeout(300);print(tag,await pg.evaluate("[!!window.NoelTree,!!NoelTree?.play.still,document.querySelector('.brand-opening')?.className]"))
      T=[.5,1.0,1.3,1.8,2.3,2.8,3.3,3.7,4.6];ims=[]
      for t in T:
        await pg.evaluate("t=>NoelTree.play.still(t)",t);await pg.wait_for_timeout(1000 if t in(3.3,) else 80);await pg.evaluate("t=>NoelTree.play.still(t)",t);await pg.screenshot(path=f'{tag}_{t}.jpg',type='jpeg',quality=90);ims.append(Image.open(f'{tag}_{t}.jpg'))
      s=(640,360) if w>500 else (260,563);n=3 if w>500 else 9;o=Image.new('RGB',(s[0]*n,s[1]*-(-9//n)));[o.paste(i.resize(s),((k%n)*s[0],k//n*s[1])) for k,i in enumerate(ims)];o.save(f'K_{tag}.jpg',quality=90);await c.close()
    await b.close()
if __name__=='__main__':asyncio.run(main())
