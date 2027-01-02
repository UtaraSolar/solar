import sys,os;os.environ.setdefault('OUT','/home/claude/v249/out/beta');os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
GO="([ph,br,n,d,d2])=>{const set=(k,v)=>{const e=document.querySelector('#'+k);if(!e)return;e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};[...document.querySelectorAll('fieldset button')].find(x=>x.textContent.trim()===(ph===1?'单相':'三相')).click();if(ph===3)[...document.querySelectorAll('.brand-picker button')].find(x=>x.textContent.includes(br))?.click();document.querySelector('[data-mode=manual]').click();set('bill',ph===3?1500:700);set('count',n);set('device',d);const s=document.querySelector('.q5-second select');if(s){s.value=d2;s.dispatchEvent(new Event('change',{bubbles:true}))}document.querySelector('.primary-action').click()}"
RD="()=>{const q=[...document.querySelectorAll('#results-slot>*')].find(x=>x.quoteResult)?.quoteResult;return q&&{ccc:q.table.ccc||null,kw:q.plans.map(p=>p.device.power),price:q.plans.map(p=>p.original),added:q.table.added,shown:[...document.querySelectorAll('.plan-card')].map(c=>{const e=c.querySelector('.q5-ccc');return e&&!e.hidden?e.textContent:''}),eight:!!document.querySelector('.q5-eight'),err:document.querySelector('.status-message')?.textContent}}"
n=bad=0
def ok(a,v,x=''):
  global n,bad;n+=1
  if not v:bad+=1;print('FAIL',a,x)
with sync_playwright() as p:
  b,c=ctx(p,'chromium',viewport={'width':1300,'height':1000});g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto(BASE+'/quotation/workbench?lang=zh');g.wait_for_selector('.primary-action');g.wait_for_timeout(3000)
  def go(*a):g.evaluate(GO,list(a));g.wait_for_timeout(1500);return g.evaluate(RD)
  for a in [(1,'',9,'auto',''),(1,'',12,'auto',''),(1,'',13,'auto',''),(1,'',11,'mg8',''),(1,'',12,'mg5','mg5'),(1,'',20,'auto',''),(3,'DEYE',20,'auto',''),(3,'DEYE',30,'auto',''),(3,'DEYE',36,'auto',''),(3,'DEYE',14,'deye8','deye8'),(3,'Sungrow',26,'auto',''),(3,'Sungrow',20,'mg10tl','mg10tl')]:
    r=go(*a);lim=5 if a[0]==1 else 15;want=[sum(map(float,str(k).split('+')))>lim for k in r['kw']] if r else None
    ok('flags %s'%(a,),r and ((r['ccc'] or {}).get('on') or [False]*5)==want,r);ok('text %s'%(a,),r and [bool(t) for t in r['shown']]==want[:len(r['shown'])] and all(t in('','另加 CCC 申请费 RM1,000，要等 TNB 批准') for t in r['shown']),r and r['shown']);ok('compare %s'%(a,),r and r['eight']==(a[0]==1 and 10<=a[2]<=12 and not a[4] and a[3] in('auto','mg5')),r and r['eight']);print(a,r and r['kw'],r and sum(map(bool,r['shown'])))
  p0=go(1,'',12,'mg8','')['price'][0];r=go(1,'',12,'auto','');g.click('.q5-eight button');g.wait_for_timeout(1500);print(g.inner_text('.q5-eight'));t=g.inner_text('.q5-eight');f='{:,.0f}'.format
  ok('8 kW price is the real one','RM'+f(p0) in t and 'RM'+f(p0+1000) in t and 'RM'+f(r['price'][0]) in t,p0)
  g.locator('.plan-grid').screenshot(path='/tmp/v249/ccc-zh.png')
  go(1,'',15,'auto','');g.evaluate("()=>{const e=document.querySelector('#name');e.value='示例 TAN';e.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('.primary-action').click()}");g.wait_for_timeout(1500)
  # an old record without the field stays without it
  g.evaluate("()=>document.querySelector('[data-action=save]').click()");g.wait_for_timeout(900);raw=json.loads(g.evaluate("()=>localStorage.getItem('spower-quotation-web-v1')"));ok('new record keeps it','"ccc"' in json.dumps(raw))
  def cut(o):
    if isinstance(o,dict):o.pop('ccc',None);[cut(v) for v in o.values()]
    elif isinstance(o,list):[cut(v) for v in o]
  for old in(False,True):
    if old:cut(raw)
    g.evaluate("s=>localStorage.setItem('spower-quotation-web-v1',s)",json.dumps(raw));g.reload();g.wait_for_timeout(3000);g.evaluate("()=>[...document.querySelectorAll('.top-tabs button')].find(b=>/记录/.test(b.textContent)).click()");g.wait_for_timeout(1000);g.locator('button:has-text("打开")').first.click();g.wait_for_timeout(2500);q=g.evaluate(RD);ok('reopened, old=%s'%old,q and any(q['shown'])!=old,q)
  g.evaluate("()=>[...document.querySelectorAll('.top-tabs button')].find(b=>/设置/.test(b.textContent)).click()");g.wait_for_timeout(900);t=g.inner_text('body');ok('old words gone','RM0' not in t and '取消' not in t);print([x for x in t.split('\n') if 'CCC' in x])
  for l,w in(('en','CCC application fee of RM1,000 is extra, subject to TNB approval'),('ms','Yuran permohonan CCC RM1,000 dikenakan berasingan, tertakluk pada kelulusan TNB')):
    g.goto(BASE+'/quotation/workbench?lang='+l);g.wait_for_timeout(3000);g.evaluate("()=>{const e=document.querySelector('#bill');e.value=900;e.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-mode=manual]').click();const c=document.querySelector('#count');c.value=15;for(const t of['input','change'])c.dispatchEvent(new Event(t,{bubbles:true}));document.querySelector('.primary-action').click()}");g.wait_for_timeout(1800);r=g.evaluate(RD);ok(l,r and w in r['shown'],r and r['shown'])
  print(n-bad,'/',n,er);b.close()
