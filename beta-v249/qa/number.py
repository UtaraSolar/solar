# Two devices, one counter. usage: number.py [chromium|webkit]
import sys,os,re;os.environ.setdefault('OUT','/home/claude/v249/out/beta');os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium';res=[];B0='https://workshop-beta.spower-tools.pages.dev'
def ok(n,v,x=''):res.append(bool(v));print('PASS' if v else 'FAIL',n,'' if v else x,flush=True)
class Dev:
  def __init__(s,p,who,name,delay=0):
    s.down=False;s.calls=[];s.b,s.c=ctx(p,eng,viewport={'width':1300,'height':850});s.c.add_init_script("try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}));localStorage.setItem('spower:sales-tip','1')}catch{}")
    g=s.g=s.c.new_page();s.er=[];g.on('pageerror',lambda e:s.er.append(str(e)[:200]))
    def num(id,seen):
      s.calls.append((id,seen))
      if s.down:raise Exception('down')
      r=urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request('http://127.0.0.1:18951/next',data=json.dumps({'id':id,'seen':seen}).encode(),headers={'Origin':B0,'Authorization':'Bearer '+who*24},method='POST'));return json.loads(r.read())['no']
    g.expose_function('__num',num);g.goto(BASE+'/?lang=zh#quotation');g.wait_for_timeout(8000);s.f=next(x for x in g.frames if '/quotation/' in x.url)
    g.evaluate("n=>{Object.defineProperty(window,'spowerApprovedName',{get:()=>n,set(){},configurable:true});window.nextQuoteNumber=(f,id,seen)=>window.__num(id,seen);document.dispatchEvent(new Event('spower-approved-name'))}",name);g.wait_for_timeout(900)
  def make(s,cust,bill=500):
    f=s.f;f.evaluate("()=>{const b=[...document.querySelectorAll('.top-tabs button')][0];b.click()}");s.g.wait_for_timeout(300)
    f.evaluate("([n,b])=>{const set=(k,v)=>{const e=document.querySelector('#'+k);e.value=v;for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};set('name',n);set('bill',b);document.querySelector('.primary-action').click()}",[cust,bill]);s.g.wait_for_timeout(3000)
    f.evaluate("()=>document.querySelector('[data-action=save]').click()");s.g.wait_for_timeout(900);return s.no()
  def no(s):return (s.f.evaluate("()=>[...document.querySelectorAll('#results-slot>*')].find(n=>n.quoteResult)?.quoteResult.input.quoteNo") or '').split('-',3)[-1]
  def stored(s):return [x['snapshot']['input'].get('quoteNo','').split('-',3)[-1] for x in json.loads(s.f.evaluate("()=>localStorage.getItem('spower-quotation-web-v1')")or'{"quotes":[]}')['quotes']]
with sync_playwright() as p:
  a=Dev(p,'a','MUHAMMADALI');b=Dev(p,'b','MUHAMMADABU')
  n=[a.make('甲'),b.make('乙'),a.make('丙',700),b.make('丁',800)];print(n)
  ok('four quotations, two phones, no number twice',len(set(n))==4 and all(re.match(r'^MUHAMMAD-\d{3}$',x) for x in n),n)
  k=a.make('丙',700);ok('same quotation keeps its number',k==n[2],(k,n[2]))
  a.down=True;x=a.make('戊',900);y=a.make('己',950);ok('service down: the one kept ready, then T',re.match(r'^MUHAMMAD-\d{3}$',x) and x not in n and re.match(r'^MUHAMMAD-T\d{5}$',y),(x,y))
  a.down=False;a.f.evaluate("()=>dispatchEvent(new Event('online'))");a.g.wait_for_timeout(1200);z=a.make('庚',1000);ok('back again: ordinary number',re.match(r'^MUHAMMAD-\d{3}$',z) and z not in n+[x],z)
  st=a.stored();ok('records keep what was given',set([n[0],n[2],x,y,z])<=set(st),st);
  ok('no number or name sent but the id and a count',all(re.match(r'^[a-f0-9-]{36}$',i) and isinstance(q,int) for i,q in a.calls),a.calls[:3])
  a.g.evaluate("()=>{Object.defineProperty(window,'spowerApprovedName',{get:()=>'',set(){},configurable:true});document.dispatchEvent(new Event('spower-approved-name'))}");c=len(a.calls);g=a.make('辛',650);ok('signed out: own mark, service not asked',re.match(r'^SP\w+-501$',g) and len(a.calls)==c,(g,len(a.calls)-c))
  ok('no errors',not[e for e in a.er+b.er if 'ResizeObserver' not in e],a.er+b.er);a.b.close();b.b.close()
print(sum(res),'/',len(res))
