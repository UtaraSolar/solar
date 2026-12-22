import asyncio,sys
from playwright.async_api import async_playwright
O=sys.argv[1];D=[('1226','2026-12-26T23:30:00'),('1227','2026-12-27T10:00:00'),('0101','2027-01-01T10:00:00'),('0104','2027-01-04T10:00:00'),('0130','2027-01-30T10:00:00'),('0206','2027-02-06T10:00:00'),('0310','2027-03-10T10:00:00')]
if len(sys.argv)>2:D=[d for d in D if d[0] in sys.argv[2].split(',')]
G="localStorage.setItem('spower:tour:3.0','{\"step\":-1,\"later\":1,\"second\":0,\"done\":false}');"
def clk(iso):return "(()=>{const R=Date,o=R.parse('"+iso+"+08:00')-R.now();class D extends R{constructor(...a){a.length?super(...a):super(R.now()+o)}static now(){return R.now()+o}}window.Date=D})();"
XM="""()=>{const r=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement;if(/圣诞|christmas|xmas|noel/i.test(n.data)&&e.getClientRects().length&&!/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName))r.push('T:'+n.data.trim().slice(0,40))}for(const e of document.querySelectorAll('*')){if(!e.getClientRects().length)continue;for(const p of [null,'::before','::after']){const b=getComputedStyle(e,p).backgroundImage;if(/christmas|xmas|winter-|village|noel/i.test(b))r.push('BG:'+b.replace(/.*\\/([^\\/"]+)"?\\).*/,'$1').slice(0,40)+'@'+(e.id||String(e.className)).slice(0,24)+(p||''))}if(e.tagName==='IMG'&&/christmas|xmas|winter|village/i.test(e.src))r.push('IMG:'+e.src.split('/').pop());if(e.tagName==='VIDEO')r.push('V:'+e.src.split('/').pop())}return [document.documentElement.dataset.season||'',[...new Set(r)].slice(0,14)]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    async def one(tag,iso):
      for m in (1,0):
        c=await b.new_context(viewport={'width':390 if m else 1366,'height':844 if m else 768},is_mobile=bool(m),has_touch=bool(m),service_workers='block');await c.add_init_script(G+clk(iso));pg=await c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)[:100]));pg.on('response',lambda r:e.append(str(r.status)+r.url[-60:]) if r.status>=400 else None)
        await pg.goto(O+'/?lang=zh',wait_until='domcontentloaded');t=0
        while t<30 and (t<1 or await pg.evaluate("document.documentElement.classList.contains('brand-opening-active')")):
          await pg.wait_for_timeout(500);t+=.5
          if t==2:await pg.screenshot(path=f'{tag}_{"m" if m else "d"}_open.jpg',type='jpeg',quality=75)
        await pg.wait_for_timeout(2500);print(tag,'手机' if m else '电脑','开场',t,'秒',await pg.evaluate(XM),e,flush=True);await pg.screenshot(path=f'{tag}_{"m" if m else "d"}_home.jpg',type='jpeg',quality=80)
        if m:
          for k,fr in (('quotation','/quotation/'),('roi','/roi/'),('credit','/instalment/'),('ag','/ag-beta/')):
            await pg.goto('about:blank');await pg.goto(O+'/?lang=zh#'+k);await pg.wait_for_timeout(5000);f=next((f for f in pg.frames if fr in f.url),None);print('   ',k,await f.evaluate(XM) if f else None,await pg.evaluate("[...document.querySelectorAll('video')].map(v=>v.src.split('/').pop())"),e,flush=True);await pg.screenshot(path=f'{tag}_{k}.jpg',type='jpeg',quality=80)
        await c.close()
    for i in range(0,len(D),2):await asyncio.gather(*[one(*d) for d in D[i:i+2]])
    await b.close()
asyncio.run(main())
