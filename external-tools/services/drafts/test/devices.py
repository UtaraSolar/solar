# Two devices, one account, real service code (local-service.mjs on :18931), stand-in sign-in. usage: devices.py <origin> <prod|beta> [chromium|webkit]
import asyncio,sys,base64,json,urllib.request,urllib.error
from playwright.async_api import async_playwright
O=sys.argv[1];K=sys.argv[2];E=sys.argv[3] if len(sys.argv)>3 else 'chromium';W='/home/claude/solar/external-tools/workshop/';A='ag-beta/agreement/'
rd=lambda p:open(W+p).read()
acc=rd('release-310/account.mjs' if K=='prod' else 'account.mjs')
acc=acc.replace("agRecoveryScope(u?'member':'guest',u?.uid??null)","0").replace("agRecoveryScope('unavailable')","0").replace(" function agRecoveryScope(mode,identity){"," window.__ag=(m,i)=>{known=true;user=i?{uid:i,email:'qa'}:null;auth={currentUser:user&&{uid:i,getIdToken:async()=>'h.'+btoa(JSON.stringify({sub:i})).replace(/=/g,'')+'.good'}};agRecoveryScope(m,i)};\n function agRecoveryScope(mode,identity){",1)
MAP={'account.mjs':acc,'home-app.mjs':rd('release-310/home-app.mjs' if K=='prod' else 'home-app.mjs'),A:rd(A+'index.html'),**{A+f:rd(A+f) for f in('workspace.js','recovery-ui.mjs','recovery-store.mjs')}}
CT={'':'text/html','mjs':'text/javascript','js':'text/javascript'};down=False;calls=[]
def post(h,b):
  try:
    with urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:18931/v1/sync',b,{k:v for k,v in h.items() if k.lower() in('authorization','origin')}))as r:return r.status,r.read()
  except urllib.error.HTTPError as e:return e.code,e.read()
async def rt(r):
  u=r.request.url
  if 'gstatic.com/firebasejs' in u:return await r.abort()
  if 'spower-agreement-drafts' in u:
    H={'access-control-allow-origin':O,'access-control-allow-headers':'authorization,content-type'}
    if r.request.method=='OPTIONS':return await r.fulfill(status=204,headers=H)
    if down:return await r.abort()
    h=dict(r.request.headers);h['origin']=O;s,b=await asyncio.to_thread(post,h,r.request.post_data_buffer);calls.append((s,len(r.request.post_data_buffer)));return await r.fulfill(status=s,headers={**H,'content-type':'application/json'},body=b)
  if u.startswith(O):
    p=u[len(O)+1:].split('?')[0].split('#')[0]
    if p in MAP:return await r.fulfill(status=200,content_type=CT[p.split('.')[-1] if '.' in p.split('/')[-1] else ''],body=MAP[p])
  await r.continue_()
ok=bad=0
def check(n,v,x=''):
  global ok,bad;ok+=bool(v);bad+=not v;print('PASS' if v else 'FAIL',n,'' if v else x)
async def main():
  global down
  async with async_playwright() as p:
    b=await(p.webkit.launch() if E=='webkit' else p.chromium.launch(executable_path='/usr/bin/google-chrome'));errs=[]
    async def device(w,h):
      c=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',service_workers='block');await c.route('**/*',rt);await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}");return c
    async def pg(c,mode,uid):
      g=await c.new_page();g.on('dialog',lambda d:asyncio.ensure_future(d.accept()));g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await g.goto(O+'/?lang=zh#ag');await g.wait_for_function("()=>window.__ag",timeout=30000);await g.evaluate("([m,u])=>__ag(m,u)",[mode,uid])
      await g.wait_for_function("()=>document.querySelector('iframe[src*=ag-beta]')?.contentDocument?.getElementById('agRecoveryStatus')",timeout=30000);await g.wait_for_timeout(7000);return g
    ev=lambda g,s:next(f for f in g.frames if '/ag-beta/agreement' in f.url).evaluate('()=>{'+s+'}' if s.startswith('{') else s)
    status=lambda g:ev(g,"document.getElementById('agRecoveryStatus').textContent");name=lambda g:ev(g,"document.getElementById('custName').value")
    dlg=lambda g:ev(g,"(document.getElementById('agRecoveryDialog')?.innerText||'')")
    ty=lambda g,t:ev(g,"{const e=document.getElementById('custName');e.value='%s';e.dispatchEvent(new Event('input',{bubbles:true}))}"%t)
    cl=lambda g,s:ev(g,"document.querySelector('%s').click()"%s)
    items=lambda g:ev(g,"document.querySelectorAll('[data-recovery-item]').length")
    pc,ph=await device(1360,900),await device(390,844);U='qa'+str(__import__('time').time_ns())
    a=await pg(pc,'member',U);check('1 empty account says it follows the account','跟着你的账号' in await status(a),await status(a))
    await ty(a,'QA ALPHA ONE');await a.wait_for_timeout(6500);check('2 computer saved and synced','已自动保存并同步' in await status(a),await status(a))
    m=await pg(ph,'member',U);d=await dlg(m);check('3 phone offers it','继续上次的协议' in d and 'Q•••' in d,d);await m.screenshot(path='/tmp/dr-offer.png')
    await cl(m,'#agRecoveryRestore');await m.wait_for_timeout(1500);check('4 phone has the text',await name(m)=='QA ALPHA ONE',await name(m))
    await ty(m,'QA ALPHA TWO');await m.wait_for_timeout(6500);check('5 phone synced','并同步' in await status(m),await status(m))
    await cl(a,'#agRecoveryOpen');await a.wait_for_timeout(2500);check('6 computer list shows both without reload',await items(a)==2,await items(a));check('  form on the computer untouched',await name(a)=='QA ALPHA ONE');await a.screenshot(path='/tmp/dr-list.png')
    t=await dlg(a);check('  tells where drafts go','加密后同步' in t,t[:80])
    # delete the first (newest) on the computer
    await cl(a,'[data-recovery-item] button:last-child');await a.wait_for_timeout(2500);check('7 deleted here',await items(a)==1);await m.close();m=await pg(ph,'member',U);await cl(m,'#agRecoveryClose,#agRecoveryView') if await dlg(m) else None;await m.wait_for_timeout(600)
    if not await dlg(m):await cl(m,'#agRecoveryOpen')
    await m.wait_for_timeout(1500);check('8 deleted on the phone too',await items(m)==1,await items(m));await m.close()
    s=await pg(ph,'member',U+'x');check('9 another account on the phone sees nothing','跟着' in await status(s) and not await dlg(s),await dlg(s));await s.close()
    s=await pg(ph,'member','new'+U);await ty(s,'QA NEW');await s.wait_for_timeout(6000);await ty(s,'QA NEW2');check('10 no approved name: still saved here','自动保存' in await status(s),await status(s));await s.close()
    n=len(calls);s=await pg(ph,'guest',None);await ty(s,'QA GUEST');await s.wait_for_timeout(6500);check('11 guest: saved here, nothing sent','已自动保存 ·' in await status(s) and len(calls)==n,(await status(s),len(calls)-n));await s.close()
    await cl(a,'#agRecoveryClose');down=True;await ty(a,'QA OFFLINE');await a.wait_for_timeout(6500);x=await status(a);check('12 offline: saved here, says so','已自动保存 ·' in x,x);down=False;await a.wait_for_timeout(9000);x=await status(a);check('13 back online: synced by itself','并同步' in x,x)
    await ev(a,"document.getElementById('saveDraft').click()");await a.wait_for_timeout(2500);await a.close();s=await pg(ph,'member',U);d=await dlg(s);check('14 after a manual save the phone still gets it','继续上次' in d,d)
    await cl(s,'#agRecoveryRestore');await s.wait_for_timeout(1500);check('   right text',await name(s)=='QA OFFLINE',await name(s));await s.close()
    check('no page errors',not errs,errs);print(E,ok,'ok',bad,'bad; calls',len(calls),'max bytes',max(c[1] for c in calls),{c[0] for c in calls});await b.close()
asyncio.run(main())
