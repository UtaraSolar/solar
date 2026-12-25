import asyncio,sys,os,hashlib
sys.path.insert(0,'/home/claude/qpdf')
import t
from e_lib import choose
from playwright.async_api import async_playwright
O=os.environ.get('O','https://spower-tools.pages.dev')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for who,lang in(('','zh'),('ALI','zh'),('QW','ms'),('late','en')):
      c=await b.new_context(viewport={'width':1400,'height':900},service_workers='block');await c.add_init_script(t.I)
      if who:await c.add_init_script("if(top===window){let n='%s';Object.defineProperty(window,'spowerApprovedName',{get:()=>n,set(){} });window.__n=v=>{n=v;document.dispatchEvent(new Event('spower-approved-name'))}}"%('' if who=='late' else who))
      if not os.environ.get('LIVE'):
        await c.route('**/quotation/customer-pdf.mjs*',lambda r:r.fulfill(path='/home/claude/qpdf/out/customer-pdf.mjs',content_type='application/javascript'))
      g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]));await g.goto(f'{O}/?lang={lang}#quotation');await g.wait_for_timeout(6500);q=next(f for f in g.frames if '/quotation/' in f.url);await q.fill('#bill','850');await q.locator('button.primary-action').click();await g.wait_for_timeout(2500)
      await q.locator('#open-full-proposal').first.evaluate('b=>b.click()');await g.wait_for_timeout(1500)
      n="[...document.querySelector('[data-proposal=edition]').options].map(o=>o.textContent)"
      print(repr(who),lang,await q.evaluate(n))
      if who=='late':await g.evaluate("__n('QW')");await g.wait_for_timeout(500);print('  after sign-in',await q.evaluate(n))
      if who in('QW','late'):
        await choose(g,q,'edition','QUI');await g.wait_for_timeout(3000)
        src="[...document.querySelectorAll('.sun-sheet img')].map(i=>i.src.slice(-6)).join()+' '+document.querySelector('.proposal-bar strong').textContent+' | '+document.querySelector('#proposal-export').textContent+' | '+document.querySelector('.sun-only button').textContent"
        print('  ',await q.evaluate(src))
        await q.locator('.sun-only .own-select-trigger').click();await g.wait_for_timeout(300);await q.locator('.selection-option:visible').nth(2).click();await g.wait_for_timeout(2500);print('   plan changed',await q.evaluate(src));await g.screenshot(path=f'g_{lang}.png')
      if who=='late':await g.evaluate("__n('')");await g.wait_for_timeout(1200);print('  after sign-out',await q.evaluate(n),await q.evaluate("[document.querySelectorAll('.sun-sheet').length,document.querySelector('#proposal-pages').innerText.length]"))
      print('  errors',er);await c.close()
    await b.close()
asyncio.run(main())
