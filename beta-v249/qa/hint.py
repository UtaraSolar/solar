from common import *
with sync_playwright() as p:
    for eng,w in(('chromium',1360),('webkit',390)):
        b,c=ctx(p,eng,viewport={'width':w,'height':900});c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{}")
        pg=c.new_page();pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(9000);f=next(f for f in pg.frames if '/quotation/' in f.url)
        def go(js):f.evaluate(js);pg.wait_for_timeout(400);f.locator('.primary-action').evaluate('e=>e.click()');pg.wait_for_timeout(2200);print(eng,f.locator('.q5-count').inner_text() if f.locator('.q5-count').count() else '',f.locator('.q5-sum>p').inner_text())
        S="const set=(q,v)=>{const e=document.querySelector(q);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};"
        go("()=>{"+S+"document.querySelector('[data-phase=\"1\"]').click();set('#bill','300')}")
        go("()=>{"+S+"document.querySelector('[data-mode=manual]').click();set('#count','8')}")
        go("()=>{"+S+"set('#count','10')}")
        pg.screenshot(path=f'/tmp/v249/hint-{eng}.png');b.close()
