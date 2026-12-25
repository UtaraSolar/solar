import asyncio,sys;sys.path.insert(0,'/tmp')
from anp import *
import time
LIVE='live' in sys.argv
BAR="(()=>{const r=document.querySelector('spower-notices')?.shadowRoot,o=document.querySelector('spower-notice-box')?.shadowRoot;return {bar:r?.querySelector('.bar b')?.textContent||null,more:r?.querySelector('.more')?.textContent||null,must:o?.querySelector('.mustbox[open] h2')?.textContent||null,pop:o?.querySelector('.pop b')?.textContent||null,badge:document.querySelector('#notice-bell i')?.hidden?0:document.querySelector('#notice-bell i')?.textContent,login:!!document.querySelector('#soft-login-invite')?.offsetHeight}})()"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=fx.ARGS)
    A=await b.new_context(viewport={'width':1360,'height':900},service_workers='block',bypass_csp=True);await setup(A);await admin(A);g=await login(A)
    async def reader(vp=(1400,900),h='#home',lang='zh'):
      c=await b.new_context(viewport={'width':vp[0],'height':vp[1]},service_workers='block',bypass_csp=True);await c.add_init_script(fx.GL);await setup(c);r=await c.new_page();r.errs=[];r.on('pageerror',lambda e:r.errs.append(str(e)[:200]));await r.goto(f'{O}/?lang={lang}{h}');await r.wait_for_timeout(5000);return r
    async def write(title,body,level,more=None,go='发布'):
      await g.get_by_role('button',name='写公告').click();await g.locator('.na-form input[maxlength="90"]').fill(title);await g.locator('.na-form textarea').fill(body);await g.locator('.na-pick label').nth(level).click()
      if more:await more()
      await g.locator('.na-foot button.gold').click();await g.wait_for_timeout(300);await g.screenshot(path=f'/tmp/b_ask{level}.png');await g.locator('.na-ask .gold').click();await g.wait_for_timeout(900);print('  ->',await g.locator('.na-say').inner_text(),'|',await g.locator('.na-tabs').inner_text())
    r=await reader();print('1 start',await r.evaluate(BAR));await r.screenshot(path='/tmp/b1.png')
    await r.locator('#notice-bell').click();await r.wait_for_timeout(700);await r.screenshot(path='/tmp/b2.png');await r.keyboard.press('Escape')
    await write('新年期间送货时间','1月1日没有送货，1月2日照常。',1);await r.evaluate("Date.now");await r.reload();await r.wait_for_timeout(4500);print('2 important',await r.evaluate(BAR))
    await write('明天下午系统维护，请先存好资料','12月25日下午 3 点到 4 点会更新系统。\n\n请先存好做到一半的报价和协议。',2)
    await r.reload();await r.wait_for_timeout(4500);print('3 must',await r.evaluate(BAR));await r.screenshot(path='/tmp/b3.png')
    t=await reader(h='#credit');print('3 in tool',await t.evaluate(BAR));await t.screenshot(path='/tmp/b4.png');m=await reader((390,844));print('3 phone',await m.evaluate(BAR));await m.screenshot(path='/tmp/b5.png')
    await m.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelector('.mustbox .gold').click()");await m.wait_for_timeout(500);print('3 phone after ok',await m.evaluate(BAR));await m.screenshot(path='/tmp/b6.png');await m.locator('#notice-bell').click();await m.wait_for_timeout(600);await m.screenshot(path='/tmp/b7.png')
    await r.evaluate("document.querySelector('spower-notice-box').shadowRoot.querySelector('.mustbox .gold').click()");await r.wait_for_timeout(400);print('4 after ok',await r.evaluate(BAR));await r.evaluate("document.querySelector('spower-notices').shadowRoot.querySelector('.x').click()");await r.wait_for_timeout(300);print('4 closed important',await r.evaluate(BAR));await r.evaluate("document.querySelector('spower-notices').shadowRoot.querySelector('.x').click()");await r.wait_for_timeout(300);print('4 closed all',await r.evaluate(BAR))
    # correct a word quietly
    async def fix(again):
      await g.locator('.na-card',has_text='送货时间').get_by_role('button',name='编辑').click();await g.wait_for_timeout(300);v=await g.locator('.na-form input[maxlength="90"]').input_value();await g.locator('.na-form input[maxlength="90"]').fill(v+'改');
      if again:await g.locator('.na-chk',has_text='再提醒').locator('input').check()
      await g.locator('.na-foot button.gold').click();await g.locator('.na-ask .gold').click();await g.wait_for_timeout(900);await r.reload();await r.wait_for_timeout(4500);print('5 fix again=',again,await r.evaluate(BAR))
    await fix(False);await fix(True)
    async def later():
      await g.locator('.na-seg button',has_text='选时间').first.click();await g.wait_for_timeout(200)
    await write('排期测试','明天才出现',0,later);await g.screenshot(path='/tmp/b8.png')
    # draft
    await g.get_by_role('button',name='写公告').click();await g.locator('.na-form input[maxlength="90"]').fill('写到一半');await g.get_by_role('button',name='返回').click();await g.wait_for_timeout(200);print('6 kept:',await g.locator('.na-keep').inner_text());await g.get_by_role('button',name='继续写').click();await g.get_by_role('button',name='存草稿').click();await g.wait_for_timeout(700);print('6 draft',await g.locator('.na-say').inner_text(),await g.locator('.na-tabs').inner_text())
    await g.locator('.na-tabs button').first.click();await g.locator('.na-card',has_text='系统维护').get_by_role('button',name='撤下').click();await g.locator('.na-ask .warn').click();await g.wait_for_timeout(800);print('7 withdraw',await g.locator('.na-tabs').inner_text())
    # missing text
    await g.get_by_role('button',name='写公告').click();await g.locator('.na-foot button.gold').click();print('8',await g.locator('.na-say').inner_text());await g.get_by_role('button',name='返回').click()
    await g.get_by_role('button',name='节日祝福').click();await g.wait_for_timeout(300);await g.screenshot(path='/tmp/b9.png');await g.get_by_role('button',name='存起来').click();await g.wait_for_timeout(600);await g.get_by_role('button',name='发布记录').click();await g.wait_for_timeout(300);await g.screenshot(path='/tmp/b10.png')
    print('errors',g.errs,r.errs,t.errs,m.errs);await b.close()
asyncio.run(main())
