import asyncio,t
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    for n in('webkit','chromium'):
      b=await (p.webkit.launch() if n=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'));c=await b.new_context(viewport={'width':1300,'height':900},accept_downloads=True,service_workers='block');await c.add_init_script(t.I);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:90]))
      await g.goto('https://workshop-beta.spower-tools.pages.dev/?lang=zh#quotation');await g.wait_for_timeout(8000);q=next(f for f in g.frames if '/quotation/' in f.url);await q.fill('#bill','850');await q.locator('button.primary-action').click();await g.wait_for_timeout(2500)
      await q.locator('.customer-format').click()
      async with g.expect_download(timeout=20000) as d:await q.locator('.customer-panel .go').click()
      await (await d.value).save_as(f'c_{n}.pdf');print(n,er,await q.evaluate("[...document.querySelectorAll('.proposal-format-picker button')].map(b=>b.innerText.replace(/\\n/g,' '))"),await g.evaluate("typeof spowerApprovedName+':'+spowerApprovedName"))
      await b.close()
asyncio.run(main())
