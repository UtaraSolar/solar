# Quotation records on two devices. Real service code (local-service.mjs on :18931), stand-in sign-in. usage: quotes.py <origin> <prod|beta> [chromium|webkit] [live]
import asyncio,sys,urllib.request,urllib.error,time,re
from playwright.async_api import async_playwright
O=sys.argv[1];K=sys.argv[2];E='webkit' if 'webkit' in sys.argv else 'chromium';LIVE='live' in sys.argv;W='/home/claude/solar/external-tools/workshop/'
rd=lambda p:open(W+p).read()
acc=rd('release-310/account.mjs' if K=='prod' else 'account.mjs')
acc=acc.replace("agRecoveryScope(u?'member':'guest',u?.uid??null)","0").replace("agRecoveryScope('unavailable')","0").replace(" function agRecoveryScope(mode,identity){"," window.__ag=(m,i)=>{known=true;user=i?{uid:i,email:'qa'}:null;auth={currentUser:user&&{uid:i,getIdToken:async()=>'h.'+btoa(JSON.stringify({sub:i})).replace(/=/g,'')+'.good'}};agRecoveryScope(m,i)};\n function agRecoveryScope(mode,identity){",1)
Q='quotation/';MAP={'account.mjs':acc}
if not LIVE:MAP.update({**{Q+f:rd(Q+f) for f in('app.js','quote-autosave.mjs','quote-cloud.mjs','backup-migration.mjs','bm.mjs')},Q+'workbench':rd(Q+'workbench.html'),Q+'workbench.html':rd(Q+'workbench.html')})
down=False;calls=[]
def post(path,h,b):
  try:
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:18931'+path,b,{k:v for k,v in h.items() if k.lower() in('authorization','origin')}))as r:return r.status,r.read()
  except urllib.error.HTTPError as e:return e.code,e.read()
async def rt(r):
  u=r.request.url
  if 'gstatic.com/firebasejs' in u:return await r.abort()
  if 'spower-agreement-drafts' in u:
    H={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type'}
    if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
    if down:return await r.abort()
    path='/v1/'+u.rsplit('/',1)[1];h=dict(r.request.headers);h['origin']=O;s,b=await asyncio.to_thread(post,path,h,r.request.post_data_buffer);calls.append((path,s));return await r.fulfill(status=s,headers={**H,'content-type':'application/json'},body=b)
  if u.startswith(O):
    p=u[len(O)+1:].split('?')[0].split('#')[0]
    if p in MAP:return await r.fulfill(status=200,content_type='text/html' if 'workbench' in p else 'text/javascript',body=MAP[p])
  await r.continue_()
ok=bad=0
def ck(n,v,x=''):
  global ok,bad;ok+=bool(v);bad+=not v;print('PASS' if v else 'FAIL',n,'' if v else x)
async def main():
  global down
  async with async_playwright() as p:
    b=await(p.webkit.launch() if E=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'));errs=[]
    async def device(w,h):
      c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block');await c.route('**/*',rt);await c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box,spower-week{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:ny2027','1')}catch{}");return c
    async def pg(c,mode,uid):
      g=await c.new_page();g.on('dialog',lambda d:asyncio.ensure_future(d.accept()));g.on('pageerror',lambda e:errs.append(str(e)[:200]) if 'ResizeObserver' not in str(e) else None)
      await g.goto(O+'/?lang=zh#quotation');await g.wait_for_function("()=>window.__ag",timeout=30000);await g.evaluate("([m,u])=>__ag(m,u)",[mode,uid]);await g.wait_for_timeout(6500);return g
    fr=lambda g:next(f for f in g.frames if '/quotation/' in f.url)
    async def calc(g,bill,name=''):
      q=fr(g);await q.fill('#name',name);await q.fill('#bill',bill);await q.locator('button.primary-action').evaluate('x=>x.click()');await g.wait_for_timeout(4500)
    async def rows(g):
      q=fr(g);await q.locator('.top-tabs button').nth(2).evaluate('x=>x.click()');await g.wait_for_timeout(2300);return await q.evaluate("[...document.querySelectorAll('.record-card')].map(c=>[c.querySelector('h3').textContent,!!c.dataset.onDevice])")
    note=lambda g:fr(g).evaluate("document.querySelector('.quote-cloud p')?.textContent||''");line=lambda g:fr(g).evaluate("document.querySelector('.quote-autosaved')?.textContent||''")
    back=lambda g:fr(g).locator('.top-tabs button').nth(0).evaluate('x=>x.click()')
    pc,ph=await device(1360,900),await device(390,844);U='qa'+str(time.time_ns())
    a=await pg(pc,'guest',None);n=len(calls);await calc(a,'700','GUEST ONE');ck('visitor: saved here, nothing sent','已自动保存到' in await line(a) and len(calls)==n,(await line(a),calls[n:]));r=await rows(a);ck('  records page invites to sign in',r==[['GUEST ONE',False]] and '登录后' in await note(a),(r,await note(a)));await back(a)
    await a.evaluate("u=>__ag('member',u)",U);await a.wait_for_timeout(2500);await calc(a,'850','TAN SYNC');ck('signed in: saved and synced','并同步' in await line(a),await line(a))
    r=await rows(a);ck('  own first, device one marked',r==[['TAN SYNC',False],['GUEST ONE',True]],r);await a.screenshot(path=f'/tmp/pl/Q_{E}.png')
    m=await pg(ph,'member',U);r=await rows(m);ck('phone shows the account record only',r==[['TAN SYNC',False]],r);ck('  says synced','已同步' in await note(m),await note(m));await m.screenshot(path=f'/tmp/pl/Qm_{E}.png')
    q=fr(m);await q.locator('.record-card button').first.evaluate('x=>x.click()');await m.wait_for_timeout(1500);ck('  reopens with the numbers',await q.input_value('#bill')=='850' and await q.input_value('#name')=='TAN SYNC')
    await calc(m,'990','TAN SYNC');await a.wait_for_timeout(500);await back(a);await a.evaluate("0");await fr(a).evaluate("dispatchEvent(new Event('online'))");await a.wait_for_timeout(3000);r=await fr(a).evaluate("Object.keys(localStorage).filter(k=>k.includes(':m:')).map(k=>JSON.parse(localStorage[k]).quotes.map(x=>[x.snapshot.input.name,x.snapshot.input.bill]))");ck('edit on the phone reaches the computer',r==[[['TAN SYNC',990]]],r)
    await fr(a).locator('h1').first.click();await fr(a).locator('[data-action=library],.top-tabs button').first.evaluate('x=>x.click()');await a.wait_for_timeout(4500);r=await fr(a).evaluate("Object.keys(localStorage).filter(k=>k.includes(':m:')).map(k=>JSON.parse(localStorage[k]).quotes.map(x=>x.snapshot.input.bill))");ck('  an old form left open does not put its old price back',r==[[990]],r)
    await rows(a);await fr(a).locator('.quote-cloud button').evaluate('x=>x.click()');await a.wait_for_timeout(2500);r=await rows(a);ck('device records moved into the account',sorted(r)==[['GUEST ONE',False],['TAN SYNC',False]],r)
    await m.close();m=await pg(ph,'member',U);r=await rows(m);ck('  and reach the phone',len(r)==2,r)
    await fr(m).evaluate("[...document.querySelectorAll('.record-card')].find(c=>c.textContent.includes('GUEST ONE')).querySelector('.record-remove').click()");await m.wait_for_timeout(2500);ck('deleted on the phone',await rows(m)==[['TAN SYNC',False]])
    await a.close();a=await pg(pc,'member',U);r=await rows(a);ck('  and on the computer',r==[['TAN SYNC',False]],r);await back(a)
    await calc(a,'640','LEAVING NOW');await a.evaluate("__ag('guest',null)");await a.wait_for_timeout(2000);q=fr(a);ck('sign out: form cleared',await q.input_value('#name')=='',await q.input_value('#name'));r=await rows(a);ck('  records hidden',r==[],r);await back(a)
    await calc(a,'500','VISITOR');await a.evaluate("u=>__ag('member',u)",U+'x');await a.wait_for_timeout(2500);r=await rows(a);ck('another account: only the device one, marked',r==[['VISITOR',True]],r);await back(a)
    await a.evaluate("u=>__ag('member',u)",U);await a.wait_for_timeout(3000);r=await rows(a);ck('first account again: its own are back',['LEAVING NOW',False] in r and ['TAN SYNC',False] in r,r);await back(a)
    down=True;await calc(a,'777','OFFLINE');x=await line(a);ck('no connection: saved here','已自动保存到' in x,x);down=False;await a.wait_for_timeout(9000);x=await line(a);ck('  synced by itself afterwards','并同步' in x,x);await a.close()
    s=await pg(ph,'member','new'+U);await calc(s,'600','PENDING');ck('name not approved: stays here','已自动保存到' in await line(s));await rows(s);ck('  says why','审核通过后' in await note(s),await note(s));await s.close()
    s=await pg(await device(1200,850),'member',U+'z');await calc(s,'610','');n=len(calls);await s.wait_for_timeout(3500);r=await fr(s).evaluate("Object.keys(localStorage).filter(k=>k.includes(':m:')).length");s2=await pg(ph,'member',U+'z');ck('an unnamed trial is not sent',await rows(s2)==[],await rows(s2))
    ck('no page errors',not errs,errs);print(E,ok,'ok',bad,'bad',{c for c in calls});await b.close()
asyncio.run(main())
