# The live sign-in path end to end: only Google/Firebase and the name service answers are stand-ins.
import asyncio,sys,json
sys.path.insert(0,'/home/claude/qpdf')
import t
from playwright.async_api import async_playwright
APP="export const initializeApp=()=>({});"
AUTH="const u={uid:'test',email:'test@example.com',displayName:'T',getIdToken:async()=>'x'.repeat(30)};const A={currentUser:null};let cb;export const getAuth=()=>A;export const onAuthStateChanged=(a,f)=>{cb=f;setTimeout(()=>{A.currentUser=u;f(u)},DELAY)};export class GoogleAuthProvider{setCustomParameters(){}};export const signInWithPopup=async()=>{};export const signOut=async()=>{A.currentUser=null;cb(null)};"
FS="const snap=d=>({exists:()=>!!d,data:()=>d,metadata:{fromCache:false,hasPendingWrites:false}});export const getFirestore=()=>({});export const doc=(d,n)=>({n});export const onSnapshot=(r,o,f)=>{setTimeout(()=>f(snap({favorites:[],language:'zh'})),50);return()=>{}};export const getDoc=async()=>snap(null);export const runTransaction=async()=>{};export const updateDoc=async()=>{};export const arrayUnion=x=>x;export const arrayRemove=x=>x;"
async def one(b,tag,me,delay,vp):
  c=await b.new_context(viewport=vp,accept_downloads=True,service_workers='block');await c.add_init_script(t.I)
  js=lambda s:(lambda r:r.fulfill(status=200,content_type='application/javascript',headers={'access-control-allow-origin':'*'},body=s))
  await c.route('**/firebase-app.js',js(APP));await c.route('**/firebase-auth.js',js(AUTH.replace('DELAY',str(delay))));await c.route('**/firebase-firestore.js',js(FS))
  await c.route('https://spower-sales-names.weiqianchan33.workers.dev/**',lambda r:r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'https://spower-tools.pages.dev','access-control-allow-headers':'authorization,content-type'},body=json.dumps(me)))
  g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:80]))
  await g.goto('https://spower-tools.pages.dev/?lang=zh#quotation');await g.wait_for_timeout(6000);q=next(f for f in g.frames if '/quotation/' in f.url);await q.fill('#bill','850');await q.locator('button.primary-action').click();await g.wait_for_timeout(max(2500,delay-5000))
  n=await q.locator('.customer-format').count();name=await g.evaluate("spowerApprovedName");out='';after=''
  if n:
    await q.locator('.customer-format').click()
    async with g.expect_download(timeout=30000) as d:await q.locator('.customer-panel .go').click()
    out=(await d.value).suggested_filename
  print(tag,'| name',repr(name),'| button',n,out,er);await c.close()
async def main():
  async with async_playwright() as p:
    M={'width':390,'height':844};b=await p.chromium.launch(executable_path='/usr/bin/google-chrome');ok={'status':'approved','name':'QW','reason':''}
    await one(b,'QW phone',ok,300,M);await one(b,'QW signs in after the quote',ok,12000,M);await one(b,'QW desktop',ok,300,{'width':1400,'height':900})
    await one(b,'other colleague',{'status':'approved','name':'ALI','reason':''},300,M);await one(b,'QW still pending',{'status':'pending','name':'QW','reason':''},300,M);await b.close()
asyncio.run(main())
