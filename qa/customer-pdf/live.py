import asyncio,sys
sys.path.insert(0,'/home/claude/qpdf')
import t
from playwright.async_api import async_playwright
O='https://spower-tools.pages.dev'
async def one(b,who,detail,lang,vp,tag):
  c=await b.new_context(viewport=vp,accept_downloads=True,service_workers='block');await c.add_init_script(t.I)
  if who:await c.add_init_script("if(top===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'%s',set(){}})"%who)
  g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:80]))
  await g.goto(f'{O}/?lang={lang}#quotation');await g.wait_for_timeout(7000);q=next(f for f in g.frames if '/quotation/' in f.url);await q.fill('#bill','850');await q.locator('button.primary-action').click();await g.wait_for_timeout(2500)
  n=await q.locator('.customer-format').count();out=''
  if n:
    await q.locator('.customer-format').click();pass
    if detail:
      if tag=='zh5':print(await q.evaluate("document.querySelector('.customer-panel label.kind').outerHTML.slice(0,900)"))
      await q.locator('.customer-panel label.kind button, .customer-panel label.kind [role=combobox]').first.click();await g.wait_for_timeout(500)
      await q.locator('[role=option]:visible').nth(1).click();await g.wait_for_timeout(300)
      print('  choice',await q.evaluate("[document.querySelector('.customer-panel label.kind select').value,document.querySelector('.customer-panel label.kind').innerText]"));await g.screenshot(path=f'/home/claude/qpdf/live_{tag}.png')
    async with g.expect_download(timeout=30000) as d:await q.locator('.customer-panel .go').click()
    v=await d.value;out=v.suggested_filename;await v.save_as(f'/home/claude/qpdf/live_{tag}.pdf')
  print(tag,repr(who),'button',n,out,er,await g.evaluate("typeof spowerApprovedName"));await c.close()
async def main():
  async with async_playwright() as p:
    D={'width':1400,'height':900};M={'width':390,'height':844}
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    await one(b,'',0,'zh',D,'guest');await one(b,'QW QUILLAN WEI',1,'zh',D,'zh5');await one(b,'QW QUILLAN WEI',0,'ms',M,'ms2');await b.close()
    b=await p.webkit.launch();await one(b,'QW QUILLAN WEI',1,'en',M,'safari5');await b.close()
asyncio.run(main())
