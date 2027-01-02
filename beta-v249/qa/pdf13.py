import sys,os;os.environ.setdefault('OUT','/home/claude/v249/out/beta');os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
S='/tmp/v249/';langs=(sys.argv[1] if len(sys.argv)>1 else 'zh,en,ms').split(',');opt=os.environ.get('OPT','new');CASE=os.environ.get('CASE','')
with sync_playwright() as p:
    b,c=ctx(p,'chromium',viewport={'width':1400,'height':900},accept_downloads=True)
    c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{};if(parent===window){Object.defineProperty(window,'spowerApprovedName',{get:()=>'QW',set(){},configurable:true});Object.defineProperty(window,'spowerOwner',{get:()=>true,set(){},configurable:true})}")
    pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:300]));pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);q=next(f for f in pg.frames if '/quotation/' in f.url)
    q.evaluate("()=>{const set=(k,v)=>{const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};set('name','示例顾客 Tan');set('address','12, Jalan Contoh 3, Taman Contoh, 05400 Alor Setar, Kedah');set('bill','500');set('area','perak');document.querySelector('[data-mode=manual]').click();set('count',15);set('device','mg10');document.querySelector('.primary-action').click()}");pg.wait_for_timeout(2500)
    if CASE=='full':
        q.evaluate("()=>{const e=document.querySelector('#sales-promotion');e.value=[...e.options].find(o=>o.value.startsWith('year')).value;e.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#rebate-enabled').click()}");pg.wait_for_timeout(1500)
        for k in ('RSD','RC Block'):q.evaluate("k=>[...document.querySelectorAll('.q5-add button')].find(b=>b.textContent.includes(k)).click()",k);pg.wait_for_timeout(1300)
        q.evaluate("()=>{const i=[...document.querySelectorAll('.q5-item')].at(-1).querySelector('input[type=number]');i.value=2;i.dispatchEvent(new Event('change',{bubbles:true}));}");pg.wait_for_timeout(1500);q.evaluate("()=>document.querySelector('.q5-extra')?.click()");pg.wait_for_timeout(300);q.evaluate("()=>document.querySelector('.plan-card[data-plan=\"3\"] .q5-tick').click()");pg.wait_for_timeout(700)
    if CASE=='one':[(q.evaluate('i=>document.querySelector(`.plan-card[data-plan="${i}"] .q5-tick`).click()',i),pg.wait_for_timeout(700)) for i in (0,2)]
    for l in langs:
        q.locator(f'#quote-app [data-language={l}]').first.evaluate('x=>x.click()');pg.wait_for_timeout(500);q.locator('#open-full-proposal').evaluate('x=>x.click()');pg.wait_for_timeout(1500)
        if l==langs[0]:print(q.evaluate("()=>[...document.querySelector('[data-proposal=edition]').options].filter(o=>!o.hidden).map(o=>o.value+': '+o.text)"),q.evaluate("()=>['deposit','before','after'].map(k=>document.querySelector('[data-proposal='+k+']').value)"))
        q.evaluate("([v])=>{for(const [k,t] of [['salesName','Quillan Wei'],['salesPhone','011-5133 8483']]){const x=document.querySelector('[data-proposal='+k+']');x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}))}const e=document.querySelector('[data-proposal=edition]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}",[opt])
        pg.wait_for_timeout(5000);print(q.evaluate("()=>['deposit','before','after'].map(k=>document.querySelector('[data-proposal='+k+']').value)"),q.locator('#proposal-state').inner_text())
        if l==langs[0]:pg.screenshot(path=S+'p13-ui.png')
        with pg.expect_download(timeout=90000) as d:q.locator('#proposal-export').click()
        d.value.save_as(S+f'p13-{l}.pdf');print(d.value.suggested_filename,os.path.getsize(S+f'p13-{l}.pdf'));q.locator('#proposal-close').evaluate('x=>x.click()');pg.wait_for_timeout(600)
    print(er[:6]);b.close()
