import sys,os;os.environ.setdefault('OUT','/home/claude/v249/out/beta');os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
N="n=>{Object.defineProperty(window,'spowerApprovedName',{get:()=>n,set(){},configurable:true});document.dispatchEvent(new Event('spower-approved-name'))}"
def ok(n,v,x=''):print('PASS' if v else 'FAIL',n,x)
with sync_playwright() as p:
  for eng,w,dark in (('chromium',1400,0),('chromium',390,0),('webkit',390,1)):
    b,c=ctx(p,eng,viewport={'width':w,'height':850},color_scheme='dark' if dark else 'light')
    c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}));localStorage.setItem('spower:sales-tip','1')}catch{}")
    g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
    g.goto(BASE+'/?lang=zh#quotation');g.wait_for_timeout(9000);f=next(x for x in g.frames if '/quotation/' in x.url);T=f'{eng}{w} '
    ok(T+'signed out: nothing',f.locator('.name-mark').count()==0)
    g.evaluate(N,'Ahmad & 小明 <b>');g.wait_for_timeout(700);m=f.locator('.name-mark');ok(T+'name shown',m.count()==1 and 'Ahmad' in m.evaluate("e=>decodeURIComponent(e.style.backgroundImage)"))
    f.evaluate("()=>{const set=(k,v)=>{const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};set('bill','500')}")
    f.evaluate("()=>document.querySelector('.primary-action').click()");g.wait_for_timeout(3500);ok(T+'buttons work under it',f.locator('.plan-card').count()>2)
    ok(T+'press goes through',f.evaluate("()=>!document.elementFromPoint(innerWidth/2,innerHeight/2).closest('.name-mark')"))
    f.locator('.plan-card').first.scroll_into_view_if_needed();g.wait_for_timeout(500);g.screenshot(path=f'/tmp/v249/mk-{eng}{w}.png')
    f.evaluate("()=>{const d=document.createElement('dialog');d.id='zz';d.textContent='x';document.body.append(d);d.showModal()}");g.wait_for_timeout(300);ok(T+'above a dialog',m.evaluate("e=>e.matches(':popover-open')"));f.evaluate("()=>{const d=document.querySelector('#zz');d.close();d.remove()}")
    g.evaluate(N,'');g.wait_for_timeout(300);ok(T+'gone after sign-out',m.count()==0);ok(T+'no errors',not[e for e in er if 'ResizeObserver' not in e and 'access control' not in e],er[:4]);b.close()
