exec(open('/tmp/week.py').read().split('\nasync def main')[0])
def at(iso):return f"(()=>{{const D=Date,shift=D.parse('{iso}+08:00')-D.now();class F extends D{{constructor(...a){{a.length?super(...a):super(D.now()+shift+(window.__jump||0))}}static now(){{return D.now()+shift+(window.__jump||0)}}}};window.Date=F}})();"
ok=0
def ck(n,v,x=''):
  global ok;ok+=bool(v);print('PASS' if v else 'FAIL',n,'' if v else x)
eye="(()=>{const c="+CARD+";return c?c.dataset.moment:''})()"
async def main():
  async with async_playwright() as p:
    for e in('chromium','webkit'):
      b=await(chrome(p) if e=='chromium' else p.webkit.launch());er=[];Q='/?lang=zh#home'
      g=await page(b,1280,850,Q,er,at('2027-01-16T10:00:00'));await g.wait_for_timeout(9000);ck(e+' Saturday 10 am shows',await g.evaluate(eye)=='sat',await g.evaluate(eye))
      await g.evaluate(CARD+".querySelector('.go').click()");await g.wait_for_timeout(700);ck('  closes',await g.evaluate(eye)=='')
      await g.evaluate("window.__jump=3*3600e3");await g.wait_for_timeout(5000);ck('  1 pm on the open page',await g.evaluate(eye)=='off',await g.evaluate(eye))
      await g.reload();await g.wait_for_timeout(9000);r=await g.evaluate(eye);ck('  once per day after reload (earlier hour, seen later card)',r in('','sat'),r);await g.context.close()
      g=await page(b,1280,850,Q,er,at('2027-01-17T10:00:00'));await g.wait_for_timeout(8000);ck('Sunday rests',await g.evaluate(eye)=='rest');await g.wait_for_timeout(14500);ck('  leaves by itself',await g.evaluate(eye)=='');await g.reload();await g.wait_for_timeout(8000);ck('  not twice',await g.evaluate(eye)=='');await g.context.close()
      g=await page(b,1280,850,'/?lang=zh#credit',er,at('2027-01-18T09:00:00'));await g.wait_for_timeout(8000);ck('Monday inside a tool: nothing',await g.evaluate(eye)=='',await g.evaluate(eye));await g.evaluate("location.hash='#home'");await g.wait_for_timeout(6000);ck('  shows after coming home',await g.evaluate(eye)=='mon',[await g.evaluate(eye),await g.evaluate('document.body.className+location.hash')])
      await g.evaluate(CARD+".querySelector('.alt').click()");await g.wait_for_timeout(3000);ck('  the button opens its tool',await g.evaluate("document.body.classList.contains('workspace-active')"),await g.evaluate('location.hash'));await g.context.close()
      g=await page(b,1280,850,Q,er,at('2027-01-18T09:00:00')+"try{localStorage.setItem('spower-workshop-beta-ag-visitor-recovery-v2:00000001-0000-4000-8000-000000000000',JSON.stringify({savedAt:Date.now()-864e5}))}catch{}");await g.wait_for_timeout(9000);t=await g.evaluate(CARD+"?.innerText||''");ck('Monday mentions the unfinished agreement','1 份协议' in t and '接着填' in t,t);await g.context.close()
      g=await page(b,1280,850,Q,er,at('2027-01-19T09:00:00'));await g.wait_for_timeout(7000);ck('Tuesday: nothing',await g.evaluate(eye)=='');await g.context.close()
      g=await page(b,1280,850,'/?lang=zh',er,at('2026-12-26T09:00:00'));seen=[]
      for i in range(26):
        await g.wait_for_timeout(1000);seen.append((await g.evaluate(eye),await g.evaluate("!!document.querySelector('dialog[open]')||/brand-opening-active|playing/.test(document.documentElement.className)")))
        if seen[-1][0]:break
      ck('26 Dec: film first, card after',seen[-1][0]=='sat' and not any(a and f for a,f in seen) ,seen);print('   waited',len(seen),'s, film seen',any(f for _,f in seen));await g.context.close()
      print(e,er);await b.close()
    print(ok,'of 26')
asyncio.run(main())
