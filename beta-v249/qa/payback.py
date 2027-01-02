import sys,os;os.environ.setdefault('OUT','/home/claude/v249/out/beta');os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
res=[]
def ok(n,v,x=''):res.append(bool(v));print(('PASS ' if v else 'FAIL ')+n,'' if v else x,flush=True)
R='()=>[...document.querySelectorAll("#results-slot>*")].find(n=>n.quoteResult)?.quoteResult'
with sync_playwright() as p:
  for eng,W in(('chromium',1440),('webkit',390)):
    b,c=ctx(p,eng,viewport={'width':W,'height':900});c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{}")
    pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]));pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);f=next(f for f in pg.frames if '/quotation/' in f.url);T=eng+' '
    def calc(**k):
        f.evaluate("k=>{const s=(q,v)=>{const e=document.querySelector(q);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};document.querySelector('[data-mode=manual]').click();for(const [q,v] of Object.entries(k))s('#'+q,v);document.querySelector('.primary-action').click()}",k);pg.wait_for_timeout(2000)
    face=lambda i=0:f.locator(f'.plan-card[data-plan="{i}"] .q5-face').inner_text()
    f.evaluate("()=>{const i=document.querySelector('.bill-field input,#bill');i.value='500';for(const t of['input','change'])i.dispatchEvent(new Event(t,{bubbles:true}))}")
    calc(count=13);q=f.evaluate(R);ok(T+'default: after the rebate, price unchanged','扣回扣后 4.9 年回本' in face() and q['table']['net'] and q['plans'][0]['final']==q['plans'][0]['original'],face())
    calc(count=15,area='perak',device='mg10');q=f.evaluate(R);v=[round(x['payback'],2) for x in q['plans'][:3]];ok(T+'same as the company page: 5.88, 6.09, 6.67',v==[5.88,6.09,6.67],(v,[x['original'] for x in q['plans'][:3]]))
    pg.screenshot(path=f'/tmp/v249/pb-{eng}.png')
    f.evaluate("()=>document.querySelector('.plan-card[data-plan=\"0\"] [data-carry=roi]').click()");pg.wait_for_timeout(5000);g=next(x for x in pg.frames if '/roi/' in x.url);ok(T+'payback tool gets the same base',g.locator('#price').input_value().replace(',','')==str(round(q['plans'][0]['original']-3000)) and '已先扣 SuRIA' in pg.locator('#carry-note').inner_text(),(g.locator('#price').input_value(),pg.locator('#carry-note').inner_text()))
    pg.evaluate("()=>{location.hash='quotation'}");pg.wait_for_timeout(700)
    f.evaluate("()=>{const x=document.querySelector('#payback-net');x.checked=false;x.dispatchEvent(new Event('change',{bubbles:true}))}");pg.wait_for_timeout(1800);q=f.evaluate(R);ok(T+'unticked: full price','扣回扣后' not in face() and q['table']['net'] is False and abs(q['plans'][0]['payback']-q['plans'][0]['original']/q['plans'][0]['annual'])<1e-9,face())
    f.evaluate("()=>{const x=document.querySelector('#payback-net');x.checked=true;x.dispatchEvent(new Event('change',{bubbles:true}));const y=document.querySelector('#rebate-enabled');y.checked=true;y.dispatchEvent(new Event('change',{bubbles:true}))}");pg.wait_for_timeout(1800);q=f.evaluate(R);ok(T+'rebate shown in the price: deducted once',round(q['plans'][0]['payback'],2)==5.88 and q['plans'][0]['original']-q['plans'][0]['final']==3000,q['plans'][0]['payback'])
    f.evaluate("()=>{const y=document.querySelector('#rebate-enabled');y.checked=false;y.dispatchEvent(new Event('change',{bubbles:true}))}");pg.wait_for_timeout(1500)
    note=lambda:f.locator('.price-note').inner_text() if f.locator('.price-note').count() else ''
    calc(count=26,device='auto');ok(T+'26 panels: no warning','上限' not in note() and '工程部' not in note(),note())
    calc(count=16,device='mg5');ok(T+'over the limit: quoted, asked to confirm','超过逆变器的上限' in note() and 'RM' in face(),note())
    ok(T+'no errors',not[e for e in er if 'ResizeObserver' not in e and 'access control' not in e],er);b.close()
print(sum(res),'/',len(res))
