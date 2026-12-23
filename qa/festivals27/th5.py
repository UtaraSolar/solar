import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
from playwright.async_api import async_playwright
HIDE="()=>{const st=document.createElement('style');st.textContent='#vscene :is(button,label,input,h1,h2,p,span,small,time,b,kbd,strong,form,[class*=search],[class*=caption],[class*=line]){visibility:hidden!important}#vgift{display:none!important}';document.head.append(st)}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    for s in('merdeka','midautumn'):
      c=await fx.ctx(b,{'width':1180,'height':900});g=await c.new_page();await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#home');await g.wait_for_timeout(6500);await g.evaluate(HIDE);await g.wait_for_timeout(600);r=await g.evaluate("(()=>{const r=document.querySelector('#vscene').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");await g.screenshot(path=f'/tmp/cap_{s}.png',clip={'x':r[0],'y':r[1],'width':r[2],'height':r[3]})
      await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#quotation');await g.reload();await g.wait_for_timeout(5500);await g.screenshot(path=f'/tmp/q_{s}.png',clip={'x':0,'y':0,'width':1180,'height':330});await c.close()
    er={}
    for s in('original','christmas','countdown','cny','raya'):
      c=await fx.ctx(b,{'width':1180,'height':900});g=await c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)[:120]));await g.goto(f'{fx.O}/?lang=zh&previewSeason={s}#home');await g.wait_for_timeout(5000);await g.screenshot(path=f'/tmp/r_{s}.png',clip={'x':210,'y':230,'width':970,'height':290});er[s]=e;await c.close()
    print(er);await b.close()
asyncio.run(main())
