import sys;sys.argv.append('live')
exec(open('/tmp/fb1.py').read())
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[]
      def watch(g):g.on('pageerror',lambda e:errs.append(str(e)[:160]) if 'ResizeObserver' not in str(e) else None);g.on('console',lambda m:errs.append(m.text[:220]) if 'Security' in m.text or 'Refused' in m.text else None)
      for w,h in((1280,800),(390,844)):
        c=await ctx(b,w,h);g=await c.new_page();watch(g);await g.goto(B+'/?lang=zh');await g.wait_for_timeout(5500)
        await g.evaluate("document.querySelector('.feedback-entry').click()");await g.wait_for_timeout(500);F=g.locator('spower-feedback');await F.locator('textarea').fill('测试一下新表格');await F.locator('.send').click();await g.wait_for_timeout(1300);print(eng,w,await F.locator('.ok').inner_text());await F.locator('.x').click();await g.wait_for_timeout(400)
        await g.evaluate("SpowerNotices.open()");await g.wait_for_timeout(500);print('  notices',await g.locator('spower-notice-box .item').count());await g.locator('spower-notice-box dialog .x').click();await g.wait_for_timeout(400);await g.evaluate("document.getElementById('vote-card').shadowRoot.querySelector('button').click()");await g.wait_for_timeout(500);print('  votes',await g.locator('#vote-card dialog[open]').count());await c.close()
      c=await ctx(b,390,844);g=await c.new_page();watch(g);await g.goto(B+'/feedback/?lang=ms');await g.wait_for_timeout(1500);print('  page',await g.locator('.fb .send').inner_text());
      for path in('/roi/','/quotation/workbench','/ag-beta/agreement/','/admin/'):
        await g.goto(B+path);await g.wait_for_timeout(2200)
      print('  errors',errs);await b.close()
asyncio.run(main())
