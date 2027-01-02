exec(open('/tmp/fb1.py').read())
import uuid,datetime
R='spower-tools-rates'
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[];posts=[];mode={'v':500}
      async def api(r):
        H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
        if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
        d=r.request.post_data_json;posts.append(d)
        await r.fulfill(status=mode['v'],headers=H,content_type='application/json',body=json.dumps({'id':d['id'],'submitted':True} if mode['v']<300 else {'error':'x'}))
      # real address, faked service
      c=await ctx(b,390,844,has_touch=True);await c.route('**/api/feedback',api);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:160]))
      await g.goto(P+'/?lang=zh#quotation');await g.wait_for_timeout(3500);await g.evaluate("document.querySelector('.feedback-entry').click()");await g.wait_for_timeout(500)
      F=g.locator('spower-feedback');print(eng,'tool picked',await F.locator('.tools input:checked').get_attribute('value'))
      await F.locator('.send').click();print(' short:',await F.locator('.bad').inner_text())
      await F.locator('textarea').fill('导出没有反应，试了两次。');await F.locator('.kinds label').nth(0).click();await F.locator('.fold summary').click();await F.locator('.fold input').first.fill('测试')
      await F.locator('.send').click();await g.wait_for_timeout(700);print(' failed:',await F.locator('.bad').inner_text(),'| kept:',await F.locator('textarea').input_value())
      await F.locator('.x').click();await g.wait_for_timeout(400);print(' closed',not await F.locator('dialog').evaluate('d=>d.open'))
      await g.reload();await g.wait_for_timeout(3000);await g.evaluate("document.querySelector('.feedback-entry').click()");await g.wait_for_timeout(500);print(' after reload:',await F.locator('textarea').input_value(),await F.locator('.fold input').first.input_value())
      await g.evaluate("document.documentElement.dataset.locale='en'");await g.wait_for_timeout(200);print(' english:',await F.locator('h2').inner_text(),'|',await F.locator('.send').inner_text(),'|',await F.locator('textarea').input_value())
      mode['v']=201;await F.locator('.send').click();await g.wait_for_timeout(900);print(' done:',await F.locator('.ok h3').inner_text());await g.screenshot(path=f'/tmp/ok_{eng}.png')
      print(' post',{k:v for k,v in posts[-1].items() if k!='id'},'same id',posts[0]['id']==posts[-1]['id'])
      # pull down
      bx=await F.locator('header').bounding_box();await g.mouse.move(120,bx['y']+30);await g.mouse.down();await g.mouse.move(120,bx['y']+120,steps=4);await g.mouse.move(120,bx['y']+200,steps=4);await g.mouse.up();await g.wait_for_timeout(500);print(' pulled closed',not await F.locator('dialog').evaluate('d=>d.open'))
      await g.evaluate("document.querySelector('.feedback-entry').click()");await g.wait_for_timeout(500);print(' opens again',await F.locator('dialog').evaluate("d=>d.open&&d.getBoundingClientRect().top<200"));await g.keyboard.press('Escape');await g.wait_for_timeout(400);print(' esc closes',not await F.locator('dialog').evaluate('d=>d.open'));await c.close()
      # page by itself
      for w,l,q in((1280,'en','&tool=ag'),(360,'ms','')):
        c=await ctx(b,w,800);g=await c.new_page();g.on('pageerror',lambda e:errs.append('page '+str(e)[:160]));await g.goto(P+f'/feedback/?lang={l}{q}');await g.wait_for_timeout(1500);print(' page',w,await g.title(),await g.locator('.tools input:checked').get_attribute('value'),'overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"));await g.screenshot(path=f'/tmp/pg_{eng}_{w}.png');await c.close()
      print(errs);await b.close()
asyncio.run(main())
