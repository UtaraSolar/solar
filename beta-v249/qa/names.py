# The console view and the sign-in sheet with stand-ins for Google and the name service.
from common import *
ME={'status':'none'};LOG=[];ITEMS=[dict(uid='a',email='farid@example.com',name='FARID',status='watch',why='unlisted',owner=0,updated_at=1798500000000),dict(uid='b',email='x9@example.com',name='ASDFGH',status='watch',why='unlisted\nodd',owner=0,updated_at=1798501000000),dict(uid='c',email='j2@example.com',name='JAS0N',status='watch',why='like|JASON\nunlisted',owner=0,updated_at=1798502000000),dict(uid='d',email='jason@example.com',name='JASON',status='approved',why='',owner=0,updated_at=1798400000000),dict(uid='w',email='owner@example.com',name='QW',status='approved',why='',owner=1,updated_at=1798300000000)]
PEOPLE=['JASON\nALEX TAN / AT']
def svc(r):
    q=r.request;H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type'}
    if q.method=='OPTIONS':return r.fulfill(status=204,headers=H)
    path=q.url.split('.dev')[1];d=json.loads(q.post_data) if q.post_data else None;LOG.append((path,d and {k:v for k,v in d.items() if k!='text'}));st=200
    if path=='/me':o=ME
    elif path=='/request':
        if d['name']=='QW':o,st={'error':'reserved'},409
        else:ME.clear();ME.update(status='approved',name=d['name'],commission=False,owner=False);o=ME
    elif path=='/admin/list':o={'items':ITEMS,'people':PEOPLE[0]}
    elif path=='/admin/decide':
        for x in ITEMS:
            if x['uid']==d['uid']:x['status']={'ok':'approved','block':'blocked'}[d['action']]
        o={'ok':True}
    else:PEOPLE[0]=d['text'];o={'people':len(d['text'].split('\n')),'passed':1}
    r.fulfill(status=st,headers=H,content_type='application/json',body=json.dumps(o))
FB={'app':"export const initializeApp=()=>({})",'auth':"let cb;const a={currentUser:null};export const getAuth=()=>a;export const onAuthStateChanged=(x,f)=>{cb=f;f(null)};export class GoogleAuthProvider{setCustomParameters(){}};export const signInWithPopup=async()=>{a.currentUser={uid:'u1',email:'farid@example.com',getIdToken:async()=>'t.t.t'};cb(a.currentUser)};export const signOut=async()=>{a.currentUser=null;cb(null)}",'firestore':"export const getFirestore=()=>({}),doc=(d,n)=>n,arrayUnion=x=>x,arrayRemove=x=>x,updateDoc=async()=>{},runTransaction=async()=>{},getDoc=async()=>({exists:()=>false});export const onSnapshot=(r,o,f)=>{setTimeout(()=>f({metadata:{},exists:()=>true,data:()=>({favorites:[],language:'zh'})}),50);return()=>{}}"}
with sync_playwright() as p:
    for eng,w in(('chromium',1360),('webkit',390)):
        ME.clear();ME.update(status='none');b,c=ctx(p,eng,viewport={'width':w,'height':860});c.route('https://spower-sales-names-beta.weiqianchan33.workers.dev/**',svc)
        for k,v in FB.items():c.route(f'https://www.gstatic.com/firebasejs/11.10.0/firebase-{k}.js',(lambda v:lambda r:r.fulfill(content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'},body=v))(v))
        c.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='spower-notice-box{display:none!important}';document.head.append(s)});try{localStorage.setItem('spower:tour:3.0',JSON.stringify({done:true}))}catch{}")
        pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:200]))
        pg.goto(BASE+'/?lang=zh#quotation');pg.wait_for_timeout(8000);pg.evaluate("()=>document.querySelector('#my-account').click()");pg.wait_for_timeout(500);pg.evaluate("()=>document.querySelector('#sign').click()");pg.wait_for_timeout(1500)
        note=lambda:pg.locator('#account-sheet #note').inner_text()
        print(eng,'form shown',pg.locator('#sales').is_visible(),pg.locator('#sales button').inner_text(),'|',pg.locator('#sales label').inner_text())
        pg.fill('#alias','Q.W.');pg.locator('#sales button').click();pg.wait_for_timeout(500);print(' reserved:',note())
        pg.fill('#alias','Farid');pg.locator('#sales button').click();pg.wait_for_timeout(600);print(' after:',note(),'| form',pg.locator('#sales').is_visible(),'| waiting',pg.evaluate('spowerNameWaiting'),'owner',pg.evaluate('spowerOwner'));pg.screenshot(path=f'/tmp/v249/names-sheet-{eng}.png')
        pg.evaluate("()=>document.querySelector('#account-sheet').close()");f=next(f for f in pg.frames if '/quotation/' in f.url);f.locator('.primary-action').evaluate('e=>e.click()');pg.wait_for_timeout(2500);f.locator('.sales-only').click();pg.wait_for_timeout(400);print(' sales mode:',f.locator('.price-private').inner_text().replace('\n',' '));pg.screenshot(path=f'/tmp/v249/names-wait-{eng}.png');f.locator('.price-private button').click()
        ME.clear();ME.update(status='blocked');pg.evaluate("()=>document.querySelector('#my-account').click()");pg.wait_for_timeout(700);print(' blocked:',note(),'| name now',repr(pg.evaluate('spowerApprovedName')),'form',pg.locator('#sales').is_visible())
        ad=c.new_page();ad.on('pageerror',lambda e:er.append(str(e)[:200]));ad.route('**/api/ai/admin/usage',lambda r:r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'},content_type='application/json',body='{}'))
        ad.goto(BASE+'/admin/?lang=zh');ad.wait_for_timeout(2500);ad.evaluate("async()=>{document.getElementById('login').hidden=true;document.getElementById('editor').hidden=false;document.documentElement.dataset.adminLimited='';return spowerSystem.start({token:'t.t.t',expires:Date.now()+3e6,uid:'z',email:'owner@example.com'})}");ad.wait_for_timeout(1500)
        print(' tab:',ad.locator('#deskNav [data-tab=system]').inner_text().replace('\n',' '));ad.evaluate("()=>openSpowerNames()");ad.wait_for_timeout(900);ad.screenshot(path=f'/tmp/v249/names-admin-{eng}.png')
        ad.locator('#namesDialog li',has_text='ASDFGH').get_by_role('button',name='Block').click();ad.wait_for_timeout(700);ad.locator('#namesDialog li',has_text='FARID').get_by_role('button',name='没问题').click();ad.wait_for_timeout(700)
        print(' now:',ad.locator('#namesDialog h3').all_inner_texts(),'tab',ad.locator('#deskNav [data-tab=system]').inner_text().replace('\n',' '))
        ad.evaluate("()=>document.querySelector('#namesDialog details').open=true");ad.fill('#namesDialog textarea','JASON\nFARID');ad.get_by_role('button',name='保存名单').click();ad.wait_for_timeout(700);print(' list:',ad.locator('#namesDialog [role=status]').inner_text(),ad.locator('#namesDialog summary').inner_text());ad.evaluate("()=>document.querySelector('#namesDialog').scrollTo(0,9999)");ad.screenshot(path=f'/tmp/v249/names-admin2-{eng}.png')
        print(er[:4]);
        for x,s in((0,'watch'),(1,'watch'),(2,'watch')):ITEMS[x]['status']=s
        b.close()
