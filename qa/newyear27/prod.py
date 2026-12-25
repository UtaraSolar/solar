import asyncio,sys,os,datetime
sys.path.insert(0,'/home/claude/qpdf')
from playwright.async_api import async_playwright
R='/home/claude/solar/external-tools/workshop/';O='https://spower-tools.pages.dev';LIVE=len(sys.argv)>1
A=[l for l in '''ag-beta/agreement/christmas.mjs festival/boot.js festival/festivals.css festival/festivals.js festival/joy/companion.js festival/joy/launch.js festival/opening31.js festival/scene.js season21.css workspace.mjs xmas26/inside.css xmas26/joy/companion.js xmas26/live.mjs xmas26/season-pack.mjs festival/art/newyear-open.svg festival/festive-zh2.woff2 festival/newyear.js festival/newyear27-zh.woff2'''.split()]+[f'festival/art/{s}{x}.svg' for s in('merdeka','midautumn') for x in('','-ag','-card','-energy','-fx','-open','-quotation','-roi','-snapdoc')]
CT={'js':'application/javascript','mjs':'application/javascript','css':'text/css','svg':'image/svg+xml','woff2':'font/woff2'}
GL="const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(o)delete o.failIfMajorPerformanceCaveat;return G.call(this,t,o)};localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')"
S="[document.documentElement.dataset.season,!!document.querySelector('#ny-film[open]'),document.querySelector('#ny-film .say')?.innerText||'',!!document.querySelector('#theme-peek'),localStorage.getItem('spower:ny2027'),document.documentElement.classList.contains('scene-live')]"
def shift(iso):
  t=int(datetime.datetime.fromisoformat(iso+'+08:00').timestamp()*1000)
  return f"(()=>{{const D=Date,k='__t0';let s;try{{s=sessionStorage.getItem(k)}}catch{{}}const off=s?+s:{t}-D.now();try{{sessionStorage.setItem(k,off)}}catch{{}}class X extends D{{constructor(...a){{a.length?super(...a):super(D.now()+off)}}static now(){{return D.now()+off}}}}window.Date=X}})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
    async def pg(iso,h='',vp=(1400,900),q='?lang=zh'):
      c=await b.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers='block');await c.add_init_script(GL);await c.add_init_script(shift(iso))
      if not LIVE:
        async def s(r):
          f=r.request.url.split('?')[0].split('.dev/')[-1]
          if f in A:await r.fulfill(path=R+f,content_type=CT[f.split('.')[-1]])
          else:await r.continue_()
        await c.route(O+'/**',s)
      g=await c.new_page();g.on('pageerror',lambda e:er.append(iso+str(e)[:150]) if 'access control' not in str(e) else None);await g.goto(O+'/'+q+h);return c,g
    async def live():
      c,g=await pg('2026-12-31T23:59:35')
      for i in range(6):await g.wait_for_timeout(9000);print('live',i*9+9,await g.evaluate(S))
      await g.mouse.move(300,300);await g.wait_for_timeout(1000);await g.reload();await g.wait_for_timeout(3000);print('reload',await g.evaluate(S));await c.close()
    async def late():
      c,g=await pg('2027-01-05T09:00:00');await g.wait_for_timeout(5500);print('5 Jan',await g.evaluate(S));await g.mouse.move(300,300);await g.wait_for_timeout(2000);await g.mouse.move(400,300);await g.wait_for_timeout(6500);print('5 Jan end',await g.evaluate(S));await g.reload();await g.wait_for_timeout(2500);print('5 Jan reload',await g.evaluate(S));await c.close()
      c,g=await pg('2026-12-31T23:59:30','#quotation',(390,844));await g.wait_for_timeout(9000);print('tool',await g.evaluate("document.querySelector('#ny-pill')?.innerText"),(await g.evaluate(S))[:2]);await c.close()
    async def days():
      for iso in('2026-12-24T10:00:00','2026-12-28T10:00:00','2026-12-31T15:00:00','2027-01-31T10:00:00','2027-03-10T10:00:00','2027-05-01T10:00:00','2027-08-25T10:00:00','2027-09-15T20:00:00'):
        c,g=await pg(iso,'#home');await g.wait_for_timeout(3500);print(iso[:10],await g.evaluate(S));await c.close()
      c,g=await pg('2026-12-31T23:00:00','',(1400,900),'?lang=zh&nyAt=-5');await g.wait_for_timeout(3000);print('nyAt ignored',await g.evaluate("nyShift"));await c.close()
    await asyncio.gather(live(),late(),days());print('errors',er);await b.close()
asyncio.run(main())
