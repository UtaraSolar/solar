import sys,re
from common import *
eng=sys.argv[1];w=int(sys.argv[2]);S='/tmp/v249/';tag=('beta' if 'beta' in BASE else 'prod')+f'-{eng}-{w}';res=[]
def ok(n,v,x=''):res.append(bool(v));print(('PASS ' if v else 'FAIL ')+n,x if not v else '')
num=lambda s:float(re.sub(r'[^\d.]','',str(s)) or 0)
R='()=>[...document.querySelectorAll("#results-slot>*")].find(n=>n.quoteResult)?.quoteResult'
with sync_playwright() as p:
    b,c=ctx(p,eng,viewport={'width':w,'height':880},has_touch=w<700,accept_downloads=True)
    c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:ny2027','1');localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{};if(parent===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'QW',set(){},configurable:true}),Object.defineProperty(window,'spowerOwner',{get:()=>true,set(){},configurable:true})")
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000)
    fr=lambda k:next(f for f in pg.frames if k in f.url);q=fr('/quotation/')
    q.wait_for_selector('.primary-action')
    def setv(s,v):q.locator(s).first.evaluate("(e,v)=>{e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",v)
    def calc(n,phase='1',brand=None):
        q.locator(f'[data-phase="{phase}"]').evaluate("e=>e.classList.contains('selected')||e.click()")
        if brand:q.locator(f'[data-brand={brand}]').evaluate("e=>e.classList.contains('selected')||e.click()")
        q.locator('[data-mode=manual]').evaluate("e=>e.classList.contains('selected')||e.click()");setv('#name','测试 请忽略');setv('#count',str(n));q.locator('.primary-action').evaluate('e=>e.click()');q.wait_for_function('n=>('+R+')()?.count==n',arg=n);pg.wait_for_timeout(500)
    val=lambda t,k:fr(t).evaluate("k=>{const e=document.getElementById(k)||document.querySelector(`[name='${k}']`);return e?(e.tagName==='SELECT'?e.selectedOptions[0]?.text+'|'+e.value:e.value):null}",k)
    def carry(i,t):
        pg.evaluate("location.hash='quotation'");pg.wait_for_timeout(500);q.locator(f".plan-card[data-plan='{i}'] [data-carry={t}]").evaluate('e=>e.click()');pg.wait_for_function("t=>document.body.dataset.activeTool===t&&(!document.querySelector('#carry-note').hidden||document.querySelector('#carry-ask').open)",arg=t,timeout=25000);pg.wait_for_timeout(300)
        if pg.evaluate("document.querySelector('#carry-ask').open"):pg.evaluate("document.querySelector('[data-use]').click()");pg.wait_for_timeout(400)
    calc(12)
    for i,inv,price in [(0,'MG8RL',20330),(1,'MG5RL',26414)]:
        carry(i,'ag');v=val('/ag-beta/','inverterModelPicker');ok(f'agreement plan {i}: {inv}',inv in (v or '') and num(val('/ag-beta/','sysPrice'))==price,(v,val('/ag-beta/','sysPrice')))
    carry(0,'roi');v=[val('/roi/','inverter'),val('/roi/','price')];ok('payback uses its own inverter and price','MG8RL' in v[0] and num(v[1])==20330,v)
    carry(1,'credit');ok('instalments 95%',abs(num(val('/instalment/','amount'))-26414*.95)<.01,val('/instalment/','amount'))
    pg.evaluate("location.hash='quotation'");pg.wait_for_timeout(500)
    calc(9,'3','DEYE');r=q.evaluate(R);ok('three-phase DEYE 9 panels',[x['original'] for x in r['plans'][:2]]==[19159,27354] and r['plans'][0]['device']['key']=='deye8',[x['original'] for x in r['plans']])
    carry(1,'ag');v=val('/ag-beta/','inverterModelPicker');ok('agreement DEYE 8K','8K' in (v or ''),v);pg.evaluate("location.hash='quotation'");pg.wait_for_timeout(500)
    calc(12)
    q.locator('[data-mode=manual]').first.scroll_into_view_if_needed() if w>700 else None
    q.locator('.plan-grid').scroll_into_view_if_needed();pg.wait_for_timeout(500);pg.screenshot(path=S+f'sh-{tag}.png')
    ok('nothing wider than the screen',q.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"),q.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]"))
    for l,word in [('zh','不装电池'),('en','No battery'),('ms','Tanpa bateri')]:
        q.locator(f'#quote-app [data-language={l}]').first.evaluate('x=>x.click()');pg.wait_for_timeout(500);q.locator('#open-full-proposal').first.evaluate('x=>x.click()');pg.wait_for_timeout(2200)
        if q.evaluate("!document.querySelector('.proposal-editor.sun-mode')"):
            q.locator('.own-select-trigger[data-select-for="edition"]').click();pg.wait_for_timeout(300);q.locator('.selection-option:visible',has_text='QUI').first.click()
        pg.wait_for_timeout(3500)
        with pg.expect_download(timeout=60000) as d:(q.locator('.mobile-export') if w<700 else q.locator('#proposal-export')).click()
        d.value.save_as(S+f'qui-{tag}-{l}.pdf');ok(f'QUI edition {l}',os.path.getsize(S+f'qui-{tag}-{l}.pdf')>50000);q.locator('#proposal-close').evaluate('x=>x.click()');pg.wait_for_timeout(600)
    ok('no page errors',not errs,errs);b.close()
print(tag,sum(res),'/',len(res))
