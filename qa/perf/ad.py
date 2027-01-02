import asyncio,ov
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev'
S="try{localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}')}catch{};window.__e=0;window.__load=0;if(top===window){const R=requestAnimationFrame.bind(window);(function f(){const t=performance.now();while(performance.now()-t<window.__load);R(f)})()}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    P=p.devices['iPhone 13'];P.pop('default_browser_type',None)
    async def one(n,o,load,seq):
      c=await b.new_context(**o,service_workers='block');await c.add_init_script(S);await ov.patch(c,O);pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)[:150]))
      await pg.goto(O+'/?lang=zh');await pg.wait_for_function("!document.documentElement.classList.contains('brand-opening-active')",timeout=60000)
      out=[]
      for load,sec in seq:
        await pg.evaluate("v=>window.__load=v",load);prev=None
        for i in range(sec):
          await pg.wait_for_timeout(1000);v=await pg.evaluate("document.documentElement.dataset.perf+' 影片'+(document.querySelector('video.xmas26-background')?.paused?'停':'播')+' 粒子'+[...document.querySelectorAll('.workshop-snow i')].filter(e=>getComputedStyle(e).display!='none').length")
          if v!=prev:out.append(f'负载{load} 第{i+1}秒 {v}');prev=v
      print(n,e,*out,sep='\n   ',flush=True);await c.close()
    await one('手机',P,0,[(0,3),(60,30),(0,85)])
    await b.close()
asyncio.run(main())
