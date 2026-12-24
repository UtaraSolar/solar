exec(open('/tmp/br2.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    c=await b.new_context(viewport={'width':1280,'height':720});await c.route('**/*',route);await c.add_init_script(clock('2026-12-26T00:01:00+08:00')+";try{localStorage.setItem('flow7:3.0:prompt','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{}")
    g=await c.new_page();await g.goto(P+'/?lang=zh');await g.wait_for_timeout(15000);print(await g.evaluate("[...document.querySelectorAll('dialog[open]')].map(d=>d.id)"))
    await g.evaluate("(()=>{const n=Date.now;Date.now=()=>n()+8*36e5})()")
    async with g.expect_navigation(timeout=6000): await g.mouse.move(200,200)
    await g.wait_for_timeout(2000);print('again',await g.evaluate("[!!document.querySelector('.bridge-say'),localStorage.getItem('spower:bridge26')]"));await g.mouse.move(400,400);print(await g.evaluate("localStorage.getItem('spower:bridge26')"))
    # frame times, slowed 4x, phone size
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);await c.route('**/*',route);await c.add_init_script(clock('2026-12-26T09:00:00+08:00')+";window.__f=[];(()=>{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>{const a=performance.now();f(t);__f.push([a,performance.now()-a])})})()")
    g=await c.new_page();s=await c.new_cdp_session(g);await s.send('Emulation.setCPUThrottlingRate',{'rate':4});await g.goto(P+'/?lang=zh');await g.wait_for_timeout(12000)
    print('draw ms at 4x slower cpu',await g.evaluate("(()=>{const a=__f.filter(x=>x[1]>.5).map(x=>x[1]).sort((a,b)=>a-b);return [a.length,a[a.length>>1].toFixed(1),a[Math.floor(a.length*.95)].toFixed(1)]})()"));await b.close()
asyncio.run(main())
