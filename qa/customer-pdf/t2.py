import asyncio,base64,os
from playwright.async_api import async_playwright
import t
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for who in('访客','别人','QUI','QW QUILLAN WEI','Qw  Quillan Wei'):
      c=await b.new_context(viewport={'width':1500,'height':900},service_workers='block');await c.add_init_script(t.I);await t.patch(c)
      if who!='访客':await c.add_init_script("if(top===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'%s',set(){}})"%('ALI' if who=='别人' else who))
      g=await c.new_page();await g.goto('https://spower-tools.pages.dev/?lang=zh#quotation');await g.wait_for_timeout(7000);q=next(f for f in g.frames if '/quotation/' in f.url);await q.fill('#bill','850');await q.locator('button.primary-action').click();await g.wait_for_timeout(2500)
      print('正式版',who,await q.evaluate("[!!document.querySelector('.customer-format'),!!document.querySelector('.customer-panel')]"))
      if who=='QW QUILLAN WEI':
        s=await q.evaluate("""async()=>{const m=await import('/quotation/customer-pdf.mjs?v=1');const r=structuredClone([...document.querySelectorAll('#results-slot>*')].find(n=>n.quoteResult).quoteResult);r.count=22;r.kwp=14.41;r.panelPromotion={paid:20,free:2,discount:2200};r.input.rebateEnabled=true;r.settings.rebate=3000;r.input.paybackNet=true;r.plans.forEach(p=>{p.final=p.original-3000;p.payback=p.final/p.annual});const f=await m.make(r,{detail:true,star:1,adviser:{},name:'Tan Contoh'});const a=new Uint8Array(await f.arrayBuffer());let o='';for(let i=0;i<a.length;i+=32768)o+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(o)}""");open('c_p.pdf','wb').write(base64.b64decode(s))
      await c.close()
    await b.close()
asyncio.run(main())
