import sys,os;os.environ.setdefault('OUT','/home/claude/v249/out/beta');os.environ.setdefault('BASE','https://workshop-beta.spower-tools.pages.dev');sys.path.insert(0,'/home/claude/v249/qa')
from common import *
import re
S='/tmp/v249/';n=bad=0
def ok(a,v,x=''):
  global n,bad;n+=1
  if not v:bad+=1;print('FAIL',a,str(x)[:500])
def local(q,role):
  r=urllib.request.Request('http://127.0.0.1:18952/quote',data=json.dumps(q).encode(),method='POST',headers={'content-type':'application/json','origin':os.environ.get('ENG','https://workshop-beta.spower-tools.pages.dev'),'authorization':'Bearer '+role});return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r).read())
SH="document.querySelector('#ci-box').shadowRoot"
def T(g,q):return g.evaluate(f"q=>{SH}.querySelector(q)?.innerText",q)
def click(g,q):g.evaluate(f"q=>{SH}.querySelector(q).click()",q)
def put(g,k,v):g.evaluate(f"([k,v])=>{{const e={SH}.querySelector(`[data-k=${{k}}]`);e.value=v;e.dispatchEvent(new Event('input',{{bubbles:true}}))}}",[k,v])
def radio(g,k,v):g.evaluate(f"([k,v])=>{SH}.querySelector(`[name=${{k}}][value='${{v}}']`).click()",[k,str(v)])
def ci(g):g.evaluate("()=>document.querySelector('#ci-switch').shadowRoot.querySelector('[data-k=ci]').click()");g.wait_for_timeout(3500)
with sync_playwright() as p:
  for w,h,l in((1400,900,'zh'),(390,844,'zh'),(1400,900,'en'),(390,844,'ms')):
    b,c=ctx(p,'chromium',viewport={'width':w,'height':h},accept_downloads=True);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and er.append(m.text[:200]))
    g.goto(BASE+'/quotation/workbench?lang='+l);g.wait_for_selector('.primary-action');g.wait_for_timeout(2500);ok('home first',g.is_visible('.input-card') and not g.is_visible('#ci-box'));
    if w==1400 and l=='zh':g.screenshot(path=S+'ci-home.png')
    ci(g);ok('commercial shown',not g.is_visible('.input-card') and g.is_visible('#ci-box'));g.wait_for_timeout(1500);ok('prices',re.search(r'RM\d',T(g,'#big')),T(g,'#big'));ok('no overflow',g.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"))
    ok('guest sees no company words',not re.search('commission|只给自己|For you only|Untuk anda',T(g,'#new')))
    if l!='zh':ok('no Chinese '+l,not re.search('[\u4e00-\u9fff]',re.sub('中文','',T(g,'#new'))),re.findall('[^\n]*[\u4e00-\u9fff][^\n]*',T(g,'#new')))
    g.screenshot(path=S+f'ci-{w}-{l}.png',full_page=True)
    if l=='zh' and w==1400:
      put(g,'bill','20000');g.wait_for_timeout(1800);put(g,'batteries','8');g.wait_for_timeout(1800);print(T(g,'#cards'));put(g,'batteries','2');g.wait_for_timeout(1500);ok('two batteries: how many to add','加 2 粒（共 4 粒）' in T(g,'#cards')+T(g,'#msg'),T(g,'#cards'));put(g,'batteries','0');put(g,'roof','90');g.wait_for_timeout(1800);ok('roof limit',all(int(x)<=90 for x in re.findall(r'· (\d+) 片',T(g,'#cards'))),T(g,'#cards'));put(g,'roof','')
      put(g,'bill','8000');g.wait_for_timeout(1800);put(g,'count','30');g.wait_for_timeout(1500);ok('30 panels explained','加一片' in T(g,'#msg'));click(g,'[data-a=more]');g.wait_for_timeout(1500);ok('31 works',T(g,'#msg')=='' and 'RM' in T(g,'#rows'))
      put(g,'count','161');g.wait_for_timeout(1500);put(g,'name','示例工厂 Sdn Bhd');put(g,'address','Lot 12, Kawasan Perindustrian Contoh, 08000 Sungai Petani, Kedah');click(g,'[data-a=pdf]');g.wait_for_timeout(500);ok('warranty asked first','5 年还是 10 年' in T(g,'#say'));radio(g,'years',10)
      for k in('zh','en','ms'):
        radio(g,'pdf',k);g.wait_for_timeout(200)
        with g.expect_download(timeout=90000) as d:click(g,'[data-a=pdf]')
        d.value.save_as(S+f'ci-{k}.pdf');print(d.value.suggested_filename);g.wait_for_timeout(600)
      raw=g.evaluate("()=>localStorage.getItem('spower-quotation-ci-v1')");rec=json.loads(raw);ok('one record for three PDFs',len(rec)==1,len(rec));ok('record without company figures',not re.search('cost|floor|commission|lines',raw));print(rec[0]['quoteNo'],rec[0]['quoteRev'])
      ok('home records untouched','示例工厂' not in (g.evaluate("()=>localStorage.getItem('spower-quotation-web-v1')") or ''))
      # the saved price stays: change it in the store, reopen
      rec[0]['plan']['total']=123456.78;g.evaluate("s=>localStorage.setItem('spower-quotation-ci-v1',s)",json.dumps(rec));g.reload();g.wait_for_timeout(4500);ok('choice remembered',g.is_visible('#ci-box'))
      g.evaluate("()=>[...document.querySelectorAll('.top-tabs button')].find(b=>/记录/.test(b.textContent)).click()");g.wait_for_timeout(900);ok('list','示例工厂' in T(g,'#recs') and 'RM123,456.78' in T(g,'#recs'),T(g,'#recs'));g.screenshot(path=S+'ci-recs.png');click(g,'[data-a=open]');g.wait_for_timeout(1500);ok('opened with its own price','123,456.78' in T(g,'#rows') and '价钱没有变' in T(g,'#old'),T(g,'#rows'));ok('back on new tab',g.is_visible('#ci-box') and T(g,'#new'))
      click(g,'[data-a=fresh]');g.wait_for_timeout(1800);ok('fresh price','123,456' not in T(g,'#rows') and 'RM' in T(g,'#rows'));click(g,'[data-a=save]');g.wait_for_timeout(400);ok('second version','-R2' in T(g,'#say'),T(g,'#say'))
      g.evaluate("()=>[...document.querySelectorAll('.top-tabs button')].find(b=>/设置/.test(b.textContent)).click()");g.wait_for_timeout(700);ok('settings tab is shared',not g.is_visible('#ci-box') and not g.is_visible('#ci-switch') and g.is_visible('.workspace'))
      g.evaluate("()=>[...document.querySelectorAll('.top-tabs button')][0].click()");g.wait_for_timeout(500);g.evaluate("()=>document.querySelector('#ci-switch').shadowRoot.querySelector('[data-k=home]').click()");g.wait_for_timeout(500);ok('home back',g.is_visible('.input-card') and not g.is_visible('#ci-box'));g.evaluate("()=>document.querySelector('.primary-action').click()");g.wait_for_timeout(2000);ok('home calculates',g.is_visible('.plan-card'))
      with c.expect_event('page',timeout=1) if False else __import__('contextlib').nullcontext():pass
    ok('no errors',not er,er);b.close()
  # batteries: the words in three languages, a saved quotation with the old rule, and the PDF
  for l,w,old in(('zh','减 1 粒（共 14 粒），或加 1 粒（共 16 粒）','旧的电池算法'),('en','remove 1 (14 in total) or add 1 (16 in total)','old battery rule'),('ms','kurangkan 1 (jumlah 14) atau tambah 1 (jumlah 16)','kaedah bateri lama')):
    b,c=ctx(p,'chromium',viewport={'width':390,'height':844},accept_downloads=True);g=c.new_page();g.goto(BASE+'/quotation/workbench?lang='+l);g.wait_for_selector('.primary-action');g.wait_for_timeout(2500);ci(g);put(g,'bill','20000');put(g,'batteries','15');g.wait_for_timeout(1800);put(g,'count','60');g.wait_for_timeout(1800);ok('stack words '+l,w in T(g,'#msg'),T(g,'#msg'));g.screenshot(path=S+f'ci-stack-{l}.png')
    put(g,'count','60');put(g,'batteries','16');g.wait_for_timeout(1500);put(g,'count','60');g.wait_for_timeout(1800);t=T(g,'#rows');ok('16 batteries '+l,'SUN-30K-SG01HP3-EU-BM3' in t and 'STACK314 × 16' in t,t);radio(g,'years',10);radio(g,'pdf',l)
    with g.expect_download(timeout=90000) as d:click(g,'[data-a=pdf]')
    d.value.save_as(S+f'ci-bat-{l}.pdf');raw=json.loads(g.evaluate("()=>localStorage.getItem('spower-quotation-ci-v1')"));ok('limits kept with the record',raw[0]['plan']['run']['cap']>200)
    del raw[0]['plan']['run'];before=json.dumps(raw[0]['plan'],sort_keys=True);g.evaluate("s=>localStorage.setItem('spower-quotation-ci-v1',s)",json.dumps(raw));g.reload();g.wait_for_timeout(4500);g.evaluate("()=>document.querySelectorAll('.top-tabs button')[2].click()");g.wait_for_timeout(900);ok('list says so '+l,old.lower() in T(g,'#recs').lower(),T(g,'#recs'));click(g,'[data-a=open]');g.wait_for_timeout(1500);ok('reminder '+l,old in T(g,'#old'),T(g,'#old'));g.screenshot(path=S+f'ci-stale-{l}.png');ok('old one unchanged',json.dumps(json.loads(g.evaluate("()=>localStorage.getItem('spower-quotation-ci-v1')"))[0]['plan'],sort_keys=True)==before)
    click(g,'[data-a=fresh]');g.wait_for_timeout(1800);ok('recalculated',not g.evaluate(f"()=>{SH}.querySelector('#old').offsetHeight"));b.close()
  for role in('sales','owner'):
    b,c=ctx(p,'chromium',viewport={'width':1400,'height':900});c.expose_function('ciLocal',lambda q:local(q,role))
    c.add_init_script("try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{};if(parent===window){Object.defineProperty(window,'spowerApprovedName',{get:()=>'QW',set(){},configurable:true});Object.defineProperty(window,'readSalesPrice',{get:()=>async(f,q,k)=>{if(k!=='ci')throw Error('x');return window.ciLocal(q)},set(){},configurable:true})}")
    pg=c.new_page();pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);g=next(f for f in pg.frames if '/quotation/' in f.url);ci(g);g.wait_for_timeout(1500)
    ok(role+' lines','太阳板 655W' in T(g,'#rows'),T(g,'#rows'));ok(role+' hidden at first','commission' not in T(g,'#new'));click(g,'[data-a=eye]');g.wait_for_timeout(300);t=T(g,'#own');ok(role+' commission','commission' in t);ok(role+' owner only',('公司收' in t)==(role=='owner') and ('最多可以减' in t)==(role=='owner'),t);print(role,t.replace('\n',' | '))
    put(g,'discount','2000');g.wait_for_timeout(1500);ok(role+' discount','优惠' in T(g,'#rows'),T(g,'#rows'));pg.screenshot(path=S+f'ci-{role}.png');put(g,'discount','60000');g.wait_for_timeout(1500);ok(role+' refused','最低可卖价' in T(g,'#msg') and g.evaluate(f"()=>{SH}.querySelector('[data-a=pdf]').disabled"),T(g,'#msg'));print(T(g,'#msg'))
    put(g,'discount','500');g.wait_for_timeout(1500);click(g,'[data-a=save]');g.wait_for_timeout(600);raw=g.evaluate("()=>Object.keys(localStorage).filter(k=>k.startsWith('spower-quotation-ci-v1')).map(k=>localStorage.getItem(k)).join()");ok(role+' record clean',raw and not re.search('cost|floor|commission|lines',raw),raw[:300]);b.close()
  print(n-bad,'/',n)
