import asyncio
from playwright.async_api import async_playwright
I="localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}');for(const s of ['christmas','countdown','cny','raya','original'])sessionStorage.setItem('spower-intro-tab-'+s,'1');const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(o)delete o.failIfMajorPerformanceCaveat;return G.call(this,t,o)}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for s in ('original','christmas','countdown','cny','raya'):
      c=await b.new_context(viewport={'width':1180,'height':900},service_workers='block');await c.add_init_script(I);await c.add_init_script("{const D=Date,o=D.parse('2026-12-24T10:30:00+08:00')-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}}") if s=='original' else None;g=await c.new_page();await g.goto(f'https://workshop-beta.spower-tools.pages.dev/?lang=zh&previewSeason={s}');await g.wait_for_timeout(16000 if s=='original' else 11000)
      await g.evaluate('''()=>{const st=document.createElement('style');st.textContent='#vscene :is(button,label,input,h1,h2,p,span,small,time,b,kbd,strong,form,[class*=search],[class*=caption],[class*=line]){visibility:hidden!important}.season-controls{display:none!important}';document.head.append(st);for(const e of document.querySelectorAll('body *'))if(e.children.length===0&&/Mochi 送/.test(e.textContent))(e.closest('button,a')||e).style.setProperty('display','none','important')}''');r=await g.evaluate("(()=>{const r=document.querySelector('#vscene').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()");print(s,r);await g.screenshot(path=f'/tmp/cap_{s}.png',clip={'x':r[0],'y':r[1],'width':r[2],'height':r[3]});await c.close()
    await b.close()
asyncio.run(main())
