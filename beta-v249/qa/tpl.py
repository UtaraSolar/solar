import sys
from common import *
TYPES['.webp']='image/webp'
L=sys.argv[1:] or ['zh','en','ms'];S='/tmp/v249/';W=1400
with sync_playwright() as p:
    b,c=ctx(p,'chromium',viewport={'width':W,'height':900},accept_downloads=True);qw=os.environ.get('QW')
    c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{};"+("if(parent===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'QW',set(){},configurable:true})" if qw else ''))
    pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and er.append(m.text[:200]));pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);q=next(f for f in pg.frames if '/quotation/' in f.url)
    q.evaluate("()=>{const set=(k,v)=>{const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};set('name','示例顾客 Tan');set('address','12, Jalan Contoh 3, Taman Contoh, 05400 Alor Setar, Kedah');set('bill','700');document.querySelector('.primary-action').click()}");pg.wait_for_timeout(2500)
    if os.environ.get('REB'):q.evaluate("()=>document.querySelector('#rebate-enabled').click()");pg.wait_for_timeout(1500)
    if os.environ.get('EXTRA'):
        q.evaluate("()=>{const e=document.querySelector('#device2');e.value=[...e.options].at(-1).value;e.dispatchEvent(new Event('change',{bubbles:true}))}");pg.wait_for_timeout(1500)
        for k in ('RSD','RC Block'):q.evaluate("k=>[...document.querySelectorAll('.q5-add button')].find(b=>b.textContent.includes(k)).click()",k);pg.wait_for_timeout(1300)
        q.evaluate("()=>{const i=[...document.querySelectorAll('.q5-item')].at(-1).querySelector('input[type=number]');i.value=2;i.dispatchEvent(new Event('change',{bubbles:true}))}");pg.wait_for_timeout(1500);print(q.evaluate("()=>document.querySelector('.q5-charges')?.innerText"))
    for l in L:
        q.locator(f'#quote-app [data-language={l}]').first.evaluate('x=>x.click()');pg.wait_for_timeout(500);q.locator('#open-full-proposal').evaluate('x=>x.click()');pg.wait_for_timeout(1500)
        print('menu',q.evaluate("()=>[...document.querySelector('[data-proposal=edition]').options].map(o=>o.text)"))
        q.evaluate("(v)=>{const e=document.querySelector('[data-proposal=edition]');for(const [k,t] of [['salesName','Quillan Wei'],['salesPhone','011-5133 8483']]){const x=document.querySelector('[data-proposal='+k+']');x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('.own-select-trigger[data-select-for=edition]').click()}",0);pg.wait_for_timeout(400)
        q.locator('.selection-option:visible',has_text=('QUI' if qw else {'zh':'新的公司模板'}.get('zh'))).first.click();pg.wait_for_timeout(1500)
        if qw:q.evaluate("()=>{const e=document.querySelector('[data-proposal=qLength]');e.value='detail';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}")
        pg.wait_for_timeout(6000);pg.screenshot(path=S+f'tpl-ui-{l}.png')
        with pg.expect_download(timeout=90000) as d:q.locator('#proposal-export').click()
        n='qui7' if qw else 'new';d.value.save_as(S+f'{n}-{l}.pdf');print(d.value.suggested_filename,os.path.getsize(S+f'{n}-{l}.pdf'));q.locator('#proposal-close').evaluate('x=>x.click()');pg.wait_for_timeout(600)
    print(er[:6]);b.close()
