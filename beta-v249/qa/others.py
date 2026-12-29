# Export every other PDF edition in one language and make a contact sheet of the pages with prices.
import sys,subprocess,glob
from common import *
TYPES['.webp']='image/webp';l=sys.argv[1];S='/tmp/v249/oth/';os.makedirs(S,exist_ok=True)
with sync_playwright() as p:
    b,c=ctx(p,'chromium',viewport={'width':1400,'height':900},accept_downloads=True)
    c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{};if(parent===window)Object.defineProperty(window,'spowerApprovedName',{get:()=>'QW',set(){},configurable:true})")
    pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]));pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);q=next(f for f in pg.frames if '/quotation/' in f.url)
    q.evaluate("()=>{const set=(k,v)=>{const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};set('name','示例顾客 Tan');set('address','12, Jalan Contoh 3, Taman Contoh, 05400 Alor Setar, Kedah');set('bill','700');document.querySelector('.primary-action').click()}");pg.wait_for_timeout(2500)
    q.locator(f'#quote-app [data-language={l}]').first.evaluate('x=>x.click()');pg.wait_for_timeout(500)
    names=q.evaluate("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.id?'#'+b.id+' ':'')+b.textContent.trim().slice(0,30))");print(names)
    q.locator('#open-full-proposal').evaluate('x=>x.click()');pg.wait_for_timeout(1500)
    eds=q.evaluate("()=>[...document.querySelector('[data-proposal=edition]').options].map(o=>[o.value,o.text])");sty=q.evaluate("()=>[...document.querySelector('[data-proposal=style]')?.options||[]].map(o=>[o.value,o.text])");print(eds,sty)
    jobs=[(e,None) for e,t in eds if e!='personal' and 'new' not in e]+[('personal',s) for s,_ in sty]
    def pick(k,v):q.evaluate("([k,v])=>{const e=document.querySelector('[data-proposal='+k+']');e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",[k,v]);pg.wait_for_timeout(700)
    for k,v in(('salesName','Quillan Wei'),('salesPhone','011-5133 8483')):pick(k,v)
    for e,s in jobs:
        try:
            pick('edition',e)
            if s:pick('style',s)
            pg.wait_for_timeout(3500);n=f'{l}-{e}-{s or ""}'
            with pg.expect_download(timeout=90000) as d:q.locator('#proposal-export').click()
            d.value.save_as(S+n+'.pdf');print(n,d.value.suggested_filename);pg.wait_for_timeout(500)
            if q.locator('#proposal-export').count()==0:q.locator('#open-full-proposal').evaluate('x=>x.click()');pg.wait_for_timeout(1500)
        except Exception as x:print('FAIL',e,s,str(x)[:160])
    print(er[:4]);b.close()
