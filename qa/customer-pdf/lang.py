import asyncio,sys
from playwright.async_api import async_playwright
LIVE='live' in sys.argv;O='https://spower-tools.pages.dev'
async def main():
  async with async_playwright() as p:
    for e in('chromium','webkit'):
      b=await(p.webkit.launch() if e=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'))
      for w in(1400,390):
        c=await b.new_context(viewport={'width':w,'height':880},accept_downloads=True,service_workers='block',has_touch=w<700);await c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:ny2027','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{};if(parent===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'QW',set(){},configurable:true})")
        if not LIVE:await c.route('**/quotation/customer-pdf.mjs*',lambda r:r.fulfill(path='/home/claude/solar/external-tools/workshop/quotation/customer-pdf.mjs',content_type='text/javascript'))
        g=await c.new_page();er=[];g.on('pageerror',lambda x:er.append(str(x)[:150]));await g.goto(O+'/?lang=zh#quotation');await g.wait_for_timeout(7500);q=next(f for f in g.frames if '/quotation/' in f.url);await g.screenshot(path=f'/tmp/pl/first_{e}_{w}.png');await q.evaluate("document.querySelector('spower-notice-box')?.shadowRoot.querySelector('dialog[open]')?.close()")
        await q.fill('#bill','850');await q.fill('#name','Tan Contoh');await q.locator('button.primary-action').click();await g.wait_for_timeout(2000);out=[]
        for l in('ms','en','zh'):
          await q.locator(f'#quote-app [data-language={l}]').first.evaluate('x=>x.click()');await g.wait_for_timeout(500)
          await q.locator('#open-full-proposal').first.evaluate('x=>x.click()');await g.wait_for_timeout(2200)
          if await q.evaluate("!document.querySelector('.proposal-editor.sun-mode')"):
            await q.locator('.own-select-trigger[data-select-for="edition"]').click();await g.wait_for_timeout(300);await q.locator('.selection-option:visible',has_text='QUI').first.click()
          await g.wait_for_timeout(3800)
          async with g.expect_download(timeout=40000) as d:await (q.locator('.mobile-export') if w<700 else q.locator('#proposal-export')).click()
          v=await d.value;await v.save_as(f'/tmp/pl/L_{l}.pdf');out.append(v.suggested_filename)
          if l=='ms':await g.screenshot(path=f'/tmp/pl/L_{e}_{w}.png')
          if l=='zh' and w>700:
            t=q.locator('.sun-only .own-select-trigger:visible').first;print('  picker shows',await q.locator('.sun-only .own-select-trigger').all_inner_texts());await t.click();await g.wait_for_timeout(300);await q.locator('.selection-option:visible',has_text='English').first.click();await g.wait_for_timeout(3500)
            async with g.expect_download(timeout=40000) as d:await q.locator('#proposal-export').click()
            out.append('chosen in the window: '+(await d.value).suggested_filename)
          await q.locator('#proposal-close').evaluate('x=>x.click()');await g.wait_for_timeout(600)
        print(e,w,out,er);await c.close()
      await b.close()
asyncio.run(main())
