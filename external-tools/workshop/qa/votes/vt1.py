exec(open('/tmp/vt.py').read())
GTA='5c7c6895-2eed-4e2d-96d7-9dc5938ec8a6';CALC='6d0b9758-73a8-4b21-a816-301f6f134b2c'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    get('/reset');c=await ctx(b,390,844);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]));g.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' and 'vot' in m.text else None)
    card=lambda:g.evaluate("document.getElementById('vote-card').shadowRoot?.firstElementChild.innerText.replace(/\\n+/g,' | ')")
    await g.goto(O+'/?lang=zh');await g.wait_for_timeout(5000);print('closed:',await card())
    await g.locator('#vote-card').scroll_into_view_if_needed();await g.screenshot(path='/tmp/v1.png')
    get('/v2/admin/round-open',{'after':1,'question':{'zh':'下一个先做什么？','en':'What should we build next?','ms':'Apa patut dibina dahulu?'},'options':[GTA,CALC],'maxPicks':1,'closesAt':'2026-12-31T15:59:00Z'})
    await g.reload();await g.wait_for_timeout(4500);print('open:',await card())
    await g.locator('#vote-card').scroll_into_view_if_needed();await g.screenshot(path='/tmp/v2.png')
    await g.locator('#vote-card button').first.click();await g.wait_for_timeout(500);await g.screenshot(path='/tmp/v3.png')
    print('send off:',await g.locator('#vote-card .go').is_disabled());await g.locator('#vote-card label.opt').nth(1).click();await g.locator('#vote-card .go').click();await g.wait_for_timeout(1200);print('msg:',await g.locator('#vote-card .msg').first.inner_text());await g.screenshot(path='/tmp/v4.png')
    await g.locator('#vote-card form input').fill('一键复制报价给客户');await g.locator('#vote-card form textarea').fill('不用再截图');await g.locator('#vote-card form button').click();await g.wait_for_timeout(1500);print('idea:',await g.locator('#vote-card form .msg').inner_text(),'|',await g.locator('#vote-card .line').first.inner_text());await g.screenshot(path='/tmp/v5.png')
    await g.keyboard.press('Escape');await g.wait_for_timeout(300);print('after:',await card())
    for l in('en','ms'):
      await g.goto(O+'/?lang='+l+'&votes=1');await g.wait_for_timeout(5000);print(l,await card(),'| opened',await g.locator('#vote-card dialog[open]').count());await g.screenshot(path=f'/tmp/v_{l}.png')
    get('/shift/'+str(10*86400000));await g.goto(O+'/?lang=zh');await g.wait_for_timeout(4500);print('10 days later, not shared:',await card())
    st=json.loads(get('/v2/admin/state'))['rounds'][0];get('/v2/admin/round-share',{'id':2,'base':st['stamp'],'shared':True});await g.reload();await g.wait_for_timeout(4500);print('shared:',await card());await g.locator('#vote-card button').first.click();await g.wait_for_timeout(700);await g.screenshot(path='/tmp/v6.png')
    print('overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"));get('/shift/0')
    print(errs);await b.close()
asyncio.run(main())
