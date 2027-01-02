exec(open('/tmp/fb1.py').read())
import datetime
I=lambda h:(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=h)).isoformat().replace('+00:00','Z')
N=lambda i,l,t,b:{'id':i,'revision':1,'kind':'notice','level':l,'title':{'zh':t},'body':{'zh':b},'startAt':I(-3),'endAt':I(50),'targets':['centre','roi','credit','ag','quotation']}
async def main():
  async with async_playwright() as p:
    for eng in('chromium','webkit'):
      b=await (p.chromium.launch(executable_path='/usr/bin/google-chrome') if eng=='chromium' else p.webkit.launch());errs=[]
      for s,w,h in(('cny',1280,800),('countdown',390,844)):
        c=await ctx(b,w,h,**({'reduced_motion':'reduce'} if 0 else {}))
        async def ann(r): await r.fulfill(status=200,headers={'access-control-allow-origin':B},content_type='application/json',body=json.dumps({'schemaVersion':2,'serverTime':I(0),'past':[],'notices':[N('m1','must','新年假期安排','1 月 1 日办公室休息。\n\n请先做好这几件事：\n1. 已签的协议今天交上来\n2. 送板日期跟客户确认\n\n- 急事找 HQ\n- <b>不是代码</b>'),N('m2','must','第二条必读','看完就好。'),N('i1','important','重要：费率更新','银行费率已更新。')]}))
        await c.route('**spower-announcements**',ann);g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:160]));await g.goto(B+f'/?previewSeason={s}&lang=zh#home')
        M=g.locator('spower-notice-box dialog.mustbox');await M.wait_for(timeout=25000);await g.wait_for_timeout(700);await g.screenshot(path=f'/tmp/m_{eng}_{w}.png');print(eng,w,await M.locator('h2').inner_text(),'|',await M.locator('.gold').inner_text(),'| lists',await M.locator('ol li').count(),await M.locator('ul li').count(),'html as text',await M.locator('.full b').count()==0)
        await g.keyboard.press('Escape');await g.wait_for_timeout(300);print('  esc ignored',await M.count()==1);await M.locator('.gold').click();await g.wait_for_timeout(900);print('  then',await M.locator('h2').inner_text(),'|',await M.locator('.gold').inner_text());await M.locator('.gold').click();await g.wait_for_timeout(900);print('  left',await M.count(),'bar',await g.locator('spower-notices .bar b').inner_text());await c.close()
      print(errs);await b.close()
asyncio.run(main())
