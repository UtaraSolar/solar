exec(open('/tmp/vt.py').read())
# Stand-in sign-in: the real login is Wei's; the page's own login code runs against faked answers.
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    get('/reset');post=lambda **k:get('/v2/idea',k)
    import uuid
    for n,(t,h) in enumerate((('一键复制报价给客户','不用再截图'),('Dark mode for PDF preview',''))):
      get('/v2/idea',{'id':str(uuid.uuid4()),'title':{'zh' if n==0 else 'en':t},'note':{'zh' if n==0 else 'en':h} if h else {}})
    for w,hh in((1280,900),(390,844)):
      c=await ctx(b,w,hh)
      async def fake(r):
        u=r.request.url
        if 'identitytoolkit' in u or 'securetoken' in u:return await r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'idToken':'a.b.c','localId':'x','expiresIn':'3600'}))
        if 'spower-tools-rates' in u or 'spower-ai' in u or 'spower-monitor' in u:return await r.fulfill(status=503,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body='{"error":"backend"}')
        await r.fallback()
      await c.route('**/*',fake)
      async def ann(r):
        u=r.request.url;p=u.split('.dev',1)[1]
        if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type'})
        x=await asyncio.to_thread(lambda:urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8791'+p,data=r.request.post_data_buffer,headers={'origin':O},method=r.request.method)).read());await r.fulfill(status=200,body=x,headers={'content-type':'application/json','access-control-allow-origin':O})
      await c.route('**/spower-announcements-beta.weiqianchan33.workers.dev/**',ann)
      # the rates service is not answering here, so open the desk directly
      async def adm(r):
        s=open(W+'admin/admin.mjs').read();s+="\n;token='a.b.c';expires=Date.now()+36e5;document.getElementById('login').hidden=true;document.getElementById('editor').hidden=false;\n";await r.fulfill(status=200,content_type='text/javascript',body=s)
      await c.route('**/admin/admin.mjs*',adm)
      g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await g.goto(O+'/admin/?lang=zh');await g.wait_for_timeout(2500);await g.locator('#deskNav [data-tab=votes]').click();await g.wait_for_timeout(700)
      V=g.locator('.vote-admin');say=lambda:V.locator('.na-say').inner_text();btn=lambda t:V.get_by_role('button',name=t,exact=True)
      await g.screenshot(path=f'/tmp/a1_{w}.png',full_page=False)
      if w==1280:
        print('tabs',await V.locator('.na-tabs').inner_text());await btn('通过，放进候选').first.click();await g.wait_for_timeout(500);print(await say())
        await btn('这次不做').first.click();await g.locator('.vote-ask textarea').fill('Already possible');await g.locator('.vote-ask').get_by_role('button',name='确定').click();await g.wait_for_timeout(500);print(await say())
        await btn('开新一轮').click();await g.wait_for_timeout(500);await g.screenshot(path='/tmp/a2.png');await btn('开始投票').click();await g.wait_for_timeout(300);await g.screenshot(path='/tmp/a3.png');await g.locator('.na-ask').get_by_role('button',name='开始').click();await g.wait_for_timeout(600);print(await say())
        await btn('候选3').click() if await btn('候选3').count() else await V.locator('.na-tabs button').nth(1).click();await g.wait_for_timeout(300);print('accept hidden while voting:',await btn('采纳').count(),'take off:',await btn('从投票拿掉').count());await g.screenshot(path='/tmp/a4.png')
        r=json.loads(get('/v2/admin/state'))['rounds'][0];get('/v2/vote',{'voter':str(uuid.uuid4()),'round':r['id'],'picks':[r['options'][0]['idea']]})
        await btn('写一条公告告诉同事').click();await g.wait_for_timeout(1500);print('notice editor:',await g.locator('.notice-admin:not(.vote-admin) h2').first.inner_text(),'|',await g.evaluate("[...document.querySelectorAll('.notice-admin:not(.vote-admin) .na-set input')].slice(0,1).map(i=>i.value)[0]||''"));await g.screenshot(path='/tmp/a5.png')
        await g.locator('#deskNav [data-tab=votes]').click();await btn('提早结束').click();await g.locator('.na-ask').get_by_role('button',name='结束').click();await g.wait_for_timeout(500);print(await say());await btn('公布结果').click();await g.locator('.na-ask').get_by_role('button',name='公布').click();await g.wait_for_timeout(500);print(await say());await btn('采纳').first.click();await g.wait_for_timeout(400);print(await say())
        await btn('记录').click();await g.wait_for_timeout(300);await g.screenshot(path='/tmp/a6.png');await btn('返回').click()
        await g.locator('#lang').click();await g.wait_for_timeout(500);print('en:',(await V.locator('.na-top').inner_text()).replace('\n',' '))
      print(w,'overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"));await c.close()
    print(errs);await b.close()
asyncio.run(main())
