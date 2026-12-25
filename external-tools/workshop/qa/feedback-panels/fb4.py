exec(open('/tmp/fb1.py').read())
import datetime
now=datetime.datetime.now(datetime.timezone.utc)
DB=[{'id':f'{i:08x}-0000-4000-8000-000000000000','created_at':(now-datetime.timedelta(hours=9*i)).isoformat().replace('+00:00','Z'),'tool':['centre','roi','credit','ag'][i%4],'category':['bug','suggestion','other'][i%3],'message':('【太阳能报价】\n' if i%8==0 else '')+f'意见第 {i} 条 <b>x</b>'+('。很长的内容\n'*8 if i==5 else ''),'name':'阿明' if i==1 else '','contact':{1:'012-345 6789',2:'someone at example'}.get(i,''),'status':'resolved' if i>=8 else 'read' if i in(3,4) else 'new'} for i in range(73)]
posts=[];fail={'on':False}
async def fake(r):
  u=r.request.url;H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
  if 'identitytoolkit' in u or 'securetoken' in u:return await r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps({'idToken':'a.b.c','localId':'x','expiresIn':'3600'}))
  if 'spower-tools-rates' in u:
    if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
    J=lambda d,s=200:r.fulfill(status=s,headers=H,content_type='application/json',body=json.dumps(d))
    if u.endswith('/session'):return await J({'authorized':True})
    if u.endswith('/rates'):return await J({'history':[{'version':1,'updated_at':'x','metadata':{},'banks':[{'name':'B%d'%k,'rates':{'12':5}} for k in range(12)]}]})
    if '/feedback' in u:
      if r.request.method=='POST':
        d=r.request.post_data_json;posts.append(d)
        if fail['on']:return await J({'error':'x'},503)
        next(x for x in DB if x['id']==d['id'])['status']=d['status'];return await J({'updated':True})
      o=int(u.split('offset=')[1]);return await J({'items':DB[o:o+50],'nextOffset':o+50 if len(DB)>o+50 else None})
  if 'spower-ai' in u or 'spower-monitor' in u or 'spower-announcements' in u or 'spower-update-voting' in u:return await r.fulfill(status=503,headers=H,body='{"error":"backend"}')
  await r.fallback()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');errs=[]
    for o,w,h in((P,1280,900),(P,390,844),(B,1280,900)):
      c=await ctx(b,w,h,reduced_motion='reduce');await c.route('**/*',fake);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      if o==B:
        async def no(r):
          if 'spower-tools-rates' in r.request.url:return await r.abort()
          await r.fallback()
        await c.route('**/*',no);
      await g.goto(o+'/admin/?lang=zh');await g.wait_for_timeout(1500);
      if o==B:await g.evaluate("window.spowerSystem={start:async()=>true,stop(){}}")
      await g.locator('#email').fill('a@b.c');await g.locator('#password').fill('stand-in');await g.locator('#signIn').click();await g.wait_for_timeout(2500)
      print(o[8:20],w,'tabs',await g.evaluate("[...document.querySelectorAll('#deskNav [data-tab]')].map(x=>x.dataset.tab+(x.dataset.away?'↗':'')).join()"),'|',await g.evaluate("document.getElementById('loginStatus').textContent"))
      if not await g.locator('[data-tab=feedback]').count():await g.screenshot(path=f'/tmp/c_{o==B}_{w}.png');continue
      await g.locator('[data-tab=feedback]').click();await g.wait_for_timeout(500);A=g.locator('.feedback-admin')
      print(' ',await A.locator('.fa-sum').inner_text() if await A.locator('.fa-sum').count() else await A.inner_text(),'| groups',await A.evaluate("e=>[...e.querySelectorAll('.fa-group')].map(d=>d.querySelector('summary').innerText.replace('\\n',' ')+(d.open?' open':' folded')).join(' / ')"),'| overflow',await g.evaluate("document.documentElement.scrollWidth>innerWidth"))
      await g.screenshot(path=f'/tmp/c_{o==B}_{w}.png',full_page=False)
      if o==P and w==1280:
        await A.locator('.fa-card .gold').first.click();await g.wait_for_timeout(300);print('  done:',await A.locator('.na-say').inner_text(),posts[-1]);await A.locator('.fa-undo').click();await g.wait_for_timeout(300);print('  undo:',posts[-1]['status'])
        fail['on']=True;await A.locator('.fa-card .gold').first.click();await g.wait_for_timeout(400);print('  fails:',await A.locator('.na-say').inner_text(),'| still there',await A.locator('.fa-card.new').count());fail['on']=False
        await A.locator('input[type=search]').click();await g.keyboard.type('第 5',delay=30);print('  search',await A.locator('.fa-card').count(),await A.locator('input[type=search]').input_value());await A.locator('.fa-more').first.click();print('  long text open',await A.locator('.fa-text.cut').count()==0)
        await A.locator('input[type=search]').fill('');await A.get_by_text('按工具').click();print('  by tool',await A.evaluate("e=>[...e.querySelectorAll('.fa-group summary')].map(d=>d.innerText.replace('\\n',' ')).join(' / ')"));await A.locator('.fa-done summary').click();await g.wait_for_timeout(200);print('  months',await A.locator('.fa-done h4').all_inner_texts(),'raw html shown as text',await A.locator('.fa-text b').count()==0,'WhatsApp',await A.locator('a.na-btn').first.get_attribute('href'))
        await g.locator('#lang').click();await g.wait_for_timeout(300);print('  english',await A.locator('.fa-sum').inner_text());await g.locator('#logout').click();await g.wait_for_timeout(300);print('  after sign-out',repr(await A.inner_text()) if await A.count() else '')
      await c.close()
    print(errs);await b.close()
asyncio.run(main())
