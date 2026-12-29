from common import *
import sys
from PIL import Image
with sync_playwright() as p:
    for w in (1360,390):
        b,c=ctx(p,'chromium',viewport={'width':w,'height':900},has_touch=w<700);c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{}")
        pg=c.new_page();pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);f=next(f for f in pg.frames if '/quotation/' in f.url)
        for n,bill in [('测试 请忽略','600'),('示例顾客','850')]:
            f.evaluate("([n,b])=>{for(const [k,v] of [['name',n],['bill',b]]){const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}document.querySelector('.primary-action').click()}",[n,bill]);pg.wait_for_timeout(1800);f.evaluate("()=>document.querySelector('[data-action=save]').click()");pg.wait_for_timeout(500)
        out=[]
        for i,n in [(2,'rec'),(3,'set'),(1,'lib')]:
            f.locator('.top-tabs button').nth(i).evaluate('e=>e.click()');pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/v249/t-{n}.png');out.append(f'/tmp/v249/t-{n}.png')
        f.locator('.top-tabs button').nth(0).evaluate('e=>e.click()');pg.wait_for_timeout(700);f.evaluate("()=>document.querySelector('.primary-action').click()");pg.wait_for_timeout(1800);f.evaluate("()=>document.querySelector('#open-full-proposal').click()");pg.wait_for_timeout(2500);pg.screenshot(path='/tmp/v249/t-prop.png');out.append('/tmp/v249/t-prop.png')
        ims=[Image.open(x) for x in out];W=sum(x.width for x in ims[:2])+10 if w>700 else sum(x.width+10 for x in ims);o=Image.new('RGB',(W,1810 if w>700 else 900))
        x=0
        for k,im in enumerate(ims):o.paste(im,((k%2)*1370,(k//2)*910) if w>700 else (k*400,0))
        o.save(f'/tmp/v249/tabs-{w}.png');b.close()
