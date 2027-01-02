import asyncio,shot,sys
from playwright.async_api import async_playwright
from perf import I
A=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
OV="""()=>{const b=document.querySelector('.scene-lines');if(!b||b.hidden)return '无字幕';const r=[...b.querySelectorAll('p,small')].map(e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect()});const hit=[...document.querySelectorAll('#vdate,#vtitle,.library-search,#vgift,.sun')].filter(e=>e.offsetWidth).filter(e=>{const q=document.createRange();q.selectNodeContents(e);const t=/vdate|vtitle/.test(e.id)?q.getBoundingClientRect():e.getBoundingClientRect();return r.some(x=>x.right>t.left+1&&x.left<t.right-1&&x.bottom>t.top&&x.top<t.bottom)}).map(e=>e.id||e.className);return b.innerText.replace(/\\n+/g,'｜')+' 碰到:'+JSON.stringify(hit)}"""
C="(d)=>{const c=d.querySelector('.scene-sky');if(!c)return null;const g=c.getContext('webgl');if(!g.__n){const f=g.drawArrays.bind(g);g.__n=1;g.drawArrays=(...a)=>{g.__n++;f(...a)}}return g.__n}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    async def new(w,h,u,at=None,**k):
      m=w<900;c=await b.new_context(viewport={'width':w,'height':h},service_workers='block',is_mobile=m,has_touch=m,**k);await c.add_init_script(I)
      if at:await c.add_init_script("{const D=Date,o=D.parse('%s')-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}}"%at)
      await shot.patch(c);g=await c.new_page();g.e=[];g.on('pageerror',lambda x:g.e.append(str(x)[:140]));await g.goto(shot.O+u);return c,g
    if sys.argv[1]=='size':
      for s,at in(('original','2027-01-12T10:00:00+08:00'),('countdown','2026-12-29T10:00:00+08:00')):
        for w,h,l in((1920,950,'zh'),(1440,810,'en'),(1366,700,'ms'),(1024,768,'zh'),(820,1180,'en'),(390,844,'zh'),(360,740,'ms')):
          c,g=await new(w,h,f'/?lang={l}&previewSeason={s}',at);await g.wait_for_timeout(1200);await g.keyboard.press('Escape');await g.wait_for_timeout(2600);print(s,w,l,await g.evaluate(OV),g.e,flush=True);await g.screenshot(path=f'Z_{s}_{w}.jpg',type='jpeg');await c.close()
    else:
      for s in('original','countdown'):
        c,g=await new(1440,810,'/?lang=zh&previewSeason='+s);await g.wait_for_function("document.documentElement.classList.contains('brand-opening-active')",timeout=9000);await g.wait_for_function("!document.documentElement.classList.contains('brand-opening-active')",timeout=30000);await g.wait_for_timeout(1500);print(s,'开场播完',await g.evaluate("[document.documentElement.classList.contains('scene-live'),!!document.querySelector('.scene-sky.on'),[...document.body.children].filter(e=>e.inert).length]"))
        await g.evaluate("location.hash='quotation'");await g.wait_for_timeout(4500);q=next(f for f in g.frames if '/quotation/' in f.url);T="()=>("+C+")(document)"
        async def rate(n,act):
          x=await q.evaluate(T);h0=await g.evaluate(T);await act();print('  ',n,'工具',(await q.evaluate(T))-x,'首页',(await g.evaluate(T))-h0)
        await rate('静止2秒',lambda:g.wait_for_timeout(2000));await q.click('#name');await rate('打字2秒',lambda:g.keyboard.type('Ujian Contoh Pelanggan',delay=95))
        await g.emulate_media(media='print');print('   打印',await q.evaluate("[getComputedStyle(document.querySelector('.scene-sky')).display]"));await g.emulate_media(media='screen')
        await g.evaluate("location.hash=''");await g.wait_for_timeout(1500);await rate('回首页2秒',lambda:g.wait_for_timeout(2000));print('  ',g.e);await c.close()
      c,g=await new(1440,810,'/?lang=zh&previewSeason=original',reduced_motion='reduce');await g.wait_for_timeout(3500);print('减少动画',await g.evaluate(T),await g.evaluate("(async()=>{await new Promise(r=>setTimeout(r,1500));return 1})()"),await g.evaluate(T));await c.close()
      c,g=await new(1440,810,'/?lang=zh&previewSeason=christmas');await g.wait_for_timeout(9000);print('圣诞不受影响',await g.evaluate("[!!document.querySelector('.noel-hero'),!document.querySelector('.scene-sky')]"),g.e);await c.close();await b.close()
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-gpu','--disable-3d-apis'])
      for s in('original','countdown'):
        c,g=await new(1440,810,'/?lang=zh&previewSeason='+s);await g.wait_for_timeout(1000);await g.keyboard.press('Escape');await g.wait_for_timeout(2500);print('没有显卡',s,await g.evaluate("[document.documentElement.classList.contains('scene-live'),getComputedStyle(document.querySelector('#vscene'),'::after').display]"),g.e);await c.close()
    await b.close()
asyncio.run(main())
