import sys;sys.argv.append('live')
exec(open('/tmp/fb1.py').read())
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[];posts=[]
      async def api(r):
        H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
        if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
        d=r.request.post_data_json;posts.append(d);await r.fulfill(status=201,headers=H,content_type='application/json',body=json.dumps({'id':d['id'],'submitted':True}))
      for w,h,l in((1280,800,'zh'),(390,844,'ms')):
        c=await ctx(b,w,h);await c.route('**/api/feedback',api);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:160]) if 'ResizeObserver' not in str(e) else None);g.on('console',lambda m:errs.append(m.text[:200]) if 'Security' in m.text else None)
        await g.goto(P+'/?lang='+l);await g.wait_for_timeout(5500);await g.evaluate("document.querySelector('.feedback-entry').click()");await g.wait_for_timeout(500);F=g.locator('spower-feedback');await F.locator('textarea').fill('stand-in only');await F.locator('.send').click();await g.wait_for_timeout(1200);print(eng,w,(await F.locator('.ok h3').inner_text()));await F.locator('.x').click();await g.wait_for_timeout(300)
        await g.evaluate("SpowerNotices.open()");await g.wait_for_timeout(400);print('  notices',await g.locator('spower-notice-box .item').count(),'demo button',await g.locator('spower-notice-demo').count());await c.close()
      c=await ctx(b,390,844);g=await c.new_page();g.on('console',lambda m:errs.append(m.text[:200]) if 'Security' in m.text else None)
      for path in('/feedback/?lang=en','/roi/','/quotation/workbench','/ag-beta/agreement/','/admin/'):
        await g.goto(P+path);await g.wait_for_timeout(1800)
      print('  sent (stand-in)',len(posts),errs);await b.close()
asyncio.run(main())
