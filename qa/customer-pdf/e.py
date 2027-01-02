import asyncio,sys,os
sys.path.insert(0,'/home/claude/qpdf')
import t
from playwright.async_api import async_playwright
O=os.environ.get('O','https://workshop-beta.spower-tools.pages.dev')
async def choose(g,q,key,text):
  await q.locator(f'.own-select-trigger[data-select-for="{key}"]').click();await g.wait_for_timeout(300)
  opts=await q.locator('.selection-option:visible').all_inner_texts();sel=await q.locator('[aria-selected=true]:visible').all_inner_texts()
  await q.locator('.selection-option:visible',has_text=text).first.click();return opts,sel
async def main():
  async with async_playwright() as p:
    for eng in sys.argv[1:]:
      b=await (p.webkit.launch() if eng=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'))
      for tag,vp in(('d',{'width':1400,'height':900}),('m',{'width':390,'height':844})):
        c=await b.new_context(viewport=vp,accept_downloads=True,service_workers='block',has_touch=tag=='m',device_scale_factor=2 if tag=='m' else 1);await c.add_init_script(t.I)
        if not os.environ.get('LIVE'):await c.route('**/quotation/customer-pdf.mjs*',lambda r:r.fulfill(path='/home/claude/qpdf/out/customer-pdf.mjs',content_type='application/javascript'))
        g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:120]));g.on('console',lambda m:er.append(m.text[:140]) if m.type=='error' and 'CORS' not in m.text and 'ERR_FAILED' not in m.text and 'access control' not in m.text else None)
        await g.goto(O+'/?lang=zh#quotation');await g.wait_for_timeout(6500);q=next(f for f in g.frames if '/quotation/' in f.url);await q.fill('#bill','850');await q.fill('#name','Tan Contoh');await q.locator('button.primary-action').click();await g.wait_for_timeout(2500)
        print(eng,tag,'old button',await q.locator('.customer-format').count())
        await q.locator('#open-full-proposal').first.evaluate('b=>b.click()');await g.wait_for_timeout(2500)
        before=await q.evaluate("document.querySelector('#proposal-pages').innerText.length")
        print('  options',await choose(g,q,'edition','QUI'));await g.wait_for_timeout(3500)
        info="[document.querySelectorAll('#proposal-pages .sun-sheet img').length,document.querySelector('.proposal-bar strong').textContent,document.querySelector('#proposal-export').textContent,document.querySelector('.own-select-trigger[data-select-for=edition]').textContent,document.querySelectorAll('#proposal-pages .qsheet').length]"
        print('  simple',await q.evaluate(info));await g.screenshot(path=f'e_{eng}_{tag}1.png')
        await choose(g,q,'qLength','详细');await q.fill('[data-proposal=salesName]','Qui Contoh');await q.fill('[data-proposal=salesPhone]','012-345 6789');await g.wait_for_timeout(4500);print('  detail',await q.evaluate(info))
        if tag=='m':
          await q.locator('.proposal-mobile-bar button').nth(1).click();await g.wait_for_timeout(800);await g.screenshot(path=f'e_{eng}_m2.png');await q.locator('.paper-tools button').nth(1).click();await g.wait_for_timeout(500);print('  pager',await q.locator('.paper-tools output').inner_text());await g.screenshot(path=f'e_{eng}_m3.png')
        async with g.expect_download(timeout=40000) as d:await (q.locator('.mobile-export') if tag=='m' else q.locator('#proposal-export')).click()
        v=await d.value;await v.save_as(f'e_{tag}.pdf');print('  file',v.suggested_filename)
        if tag=='d':
          await g.wait_for_timeout(600);await g.screenshot(path=f'e_{eng}_d2.png')
          await q.locator('#proposal-close').click();await q.locator('#open-full-proposal').first.evaluate('b=>b.click()');await g.wait_for_timeout(4000);print('  reopened',await q.evaluate(info))
          print('  picker',(await choose(g,q,'edition','个人版'))[1]);await g.wait_for_timeout(1200);print('  personal back',await q.evaluate(info),before,await q.evaluate("document.querySelector('#proposal-pages').innerText.length"),await q.evaluate("JSON.parse(localStorage.getItem('spower-personal-proposal-v1')||'{}').edition"))
          await choose(g,q,'edition','母版');await g.wait_for_timeout(2500);print('  master',await q.evaluate(info),await q.evaluate("document.querySelector('.proposal-editor').className"))
          await choose(g,q,'edition','QUI');await g.wait_for_timeout(4000);print('  from master',await q.evaluate(info),await q.evaluate("document.querySelector('.proposal-editor').className"))
        print('  errors',er);await c.close()
      await b.close()
asyncio.run(main())
