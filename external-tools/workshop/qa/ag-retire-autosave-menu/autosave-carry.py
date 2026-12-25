import sys
src=open('/tmp/rec/t.py').read()
head=src[:src.index("    g=await pg('member','uidA');print('1 A")]
body='''    g=await pg('member','uidA');await ty(g,'QA OLDER');await g.wait_for_timeout(2700);await g.close()
    g=await c.new_page();g.on('dialog',lambda d:asyncio.ensure_future(d.accept()));g.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await g.goto(O+'/?lang=zh#quotation');await g.wait_for_function("()=>window.__ag",timeout=20000);await g.evaluate("__ag('member','uidA')");await g.wait_for_timeout(6000)
    q=next(f for f in g.frames if '/quotation/' in f.url)
    await q.evaluate("()=>{for(const [k,v] of [['bill','850'],['name','QA FROM QUOTE']]){const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}document.querySelector('button.primary-action').click()}");await g.wait_for_timeout(1200)
    await q.evaluate("document.querySelector(`.plan-card[data-plan='1'] [data-carry=ag]`).click()");await g.wait_for_timeout(9000);print('carry:',await st(g),'| price',await ev(g,"document.getElementById('sysPrice').value"));await g.screenshot(path='/tmp/rec/carry.png')
    await ev(g,"document.getElementById('agRecoveryOpen').click()");await g.wait_for_timeout(400);print('copies kept',await ev(g,"document.querySelectorAll('[data-recovery-item]').length"));print(errs);await b.close()
asyncio.run(main())
'''
exec(compile(head+body,'c','exec'))
