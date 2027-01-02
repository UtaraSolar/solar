import asyncio,sys,os,re
from playwright.async_api import async_playwright
O=sys.argv[1];K=sys.argv[2];LIVE=len(sys.argv)>3 # K p|b
N='/tmp/nav/out/';R='/tmp/rec/'
MAP={'app-shell.mjs':N+'app-shell.mjs','app-shell.css':N+'app-shell.css','quote-sheet.mjs':N+'quote-sheet.mjs','dashboard.mjs':N+K+'-dashboard.mjs','home-app.mjs':N+K+'-home-app.mjs','ag-beta/agreement/':R+'index.html',**{'ag-beta/agreement/'+f:R+f for f in('index.html','workspace.js','recovery-ui.mjs','recovery-store.mjs','release-notes.js')}}
acc=open(N+K+'-account.mjs').read();acc=acc.replace("agRecoveryScope(u?'member':'guest',u?.uid??null)","0").replace(" function agRecoveryScope(mode,identity){"," window.__ag=(m,i)=>agRecoveryScope(m,i);\n function agRecoveryScope(mode,identity){").replace("agRecoveryScope('unavailable')","0")
CT={'html':'text/html','js':'text/javascript','mjs':'text/javascript','css':'text/css'}
async def rt(r):
  u=r.request.url
  if u.startswith(O):
    p=u[len(O)+1:].split('?')[0]
    if p=='account.mjs':return await r.fulfill(status=200,content_type='text/javascript',body=acc)
    if not LIVE and p in MAP:return await r.fulfill(status=200,content_type=CT[MAP[p].split('.')[-1]],body=open(MAP[p],'rb').read())
  await r.continue_()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');c=await b.new_context(viewport={'width':1360,'height':900},reduced_motion='reduce',service_workers='block');await c.route('**/*',rt)
    await c.add_init_script("try{localStorage.setItem('spower:ny2027','1')}catch{}")
    errs=[]
    async def pg(mode,uid):
      g=await c.new_page();g.on('dialog',lambda d:asyncio.ensure_future(d.accept()));g.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await g.goto(O+'/?lang=zh#ag');await g.wait_for_function("()=>window.__ag",timeout=20000);await g.evaluate("([m,u])=>__ag(m,u)",[mode,uid])
      await g.wait_for_function("()=>document.querySelector('iframe[src*=ag-beta]')?.contentDocument?.getElementById('agRecoveryStatus')",timeout=25000);await g.wait_for_timeout(5500);return g
    ev=lambda g,s,a=None:next(f for f in g.frames if '/ag-beta/agreement' in f.url).evaluate('()=>{'+s+'}' if s.startswith('{') else s)
    st=lambda g:ev(g,"(document.getElementById('agRecoveryStatus').textContent+' | dialog:'+(document.getElementById('agRecoveryDialog')?.innerText||'').replace(/\\n+/g,' ').slice(0,60)+' | name:'+document.getElementById('custName').value+' | hidden:'+document.querySelector('.ag-recovery-strip').hidden)")
    ty=lambda g,t:ev(g,"{const e=document.getElementById('custName');e.value='%s';e.dispatchEvent(new Event('input',{bubbles:true}))}"%t)
    keys=lambda g:g.evaluate("Object.keys(localStorage).filter(k=>k.includes('recovery-v')).map(k=>k.replace(/^spower-workshop-/,'').slice(0,46)+(k.endsWith('seen')?' seen':''))")
    g=await pg('member','uidA');print('1 A opens  ',await st(g));await ty(g,'QA ALPHA');await g.wait_for_timeout(3000);print('  typed     ',await st(g));await g.close()
    g=await pg('member','uidA');print('2 A again  ',await st(g));await g.screenshot(path='/tmp/rec/offer.png');await ev(g,"document.getElementById('agRecoveryRestore').click()");await g.wait_for_timeout(1500);print('  restored  ',await st(g));await g.close()
    g=await pg('member','uidB');print('3 B opens  ',await st(g));await g.close()
    g=await pg('guest',None);print('4 guest    ',await st(g));await ty(g,'QA GUEST');await g.wait_for_timeout(600);await g.evaluate("__ag('member','uidB')");await g.wait_for_timeout(3500);print('  signs in B',await st(g));print('  keys',await keys(g))
    await ty(g,'QA BETA');await g.wait_for_timeout(400);await g.evaluate("__ag('guest',null)");await g.wait_for_timeout(7000);print('5 B out    ',await st(g));await g.close()
    g=await pg('member','uidB');print('6 B back   ',await st(g));await ev(g,"document.getElementById('agRecoveryRestore').click()");await g.wait_for_timeout(1200);print('            ',await st(g));await g.close()
    g=await pg('member','uidA');await ev(g,"document.getElementById('agRecoveryNew').click()");await g.close();g=await pg('member','uidA');print('7 A said new',await st(g));await ty(g,'QA DONE');await g.wait_for_timeout(2600);await ev(g,"window.dispatchEvent(new CustomEvent('ag-generation-result',{detail:{action:'pdf_success'}}))");await g.close();g=await pg('member','uidA');print('8 after PDF ',await st(g));await ev(g,"document.getElementById('agRecoveryOpen').click()");await g.wait_for_timeout(500);print('  list',await ev(g,"document.querySelectorAll('[data-recovery-item]').length+' copies · '+document.getElementById('agRecoveryDialog').querySelector('p').textContent.slice(0,40)"))
    print('errors',errs);await b.close()
asyncio.run(main())
