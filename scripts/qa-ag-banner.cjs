/* Opening/banner ordering and eligibility. Real unchanged campaign script, synthetic browser storage. */
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.env.AG_QA_ROOT||process.cwd()),external=process.env.AG_QA_ORIGIN;
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=external?null:http.createServer((req,res)=>{let file=new URL(req.url,'http://local').pathname;if(file.endsWith('/'))file+='index.html';const p=path.resolve(root,'.'+file);if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end();}try{res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.writeHead(404);res.end();}});
async function main(){if(server)await new Promise(r=>server.listen(18765,'127.0.0.1',r));const origin=external||'http://127.0.0.1:18765',browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const cases=process.env.AG_BANNER_QUICK?[{name:'opening precedes full banner',width:1191,preview:true}]:[
  {name:'desktop opening precedes full banner',width:1191,preview:true},
  {name:'mobile opening precedes full banner',width:390,preview:true},
  {name:'reduced motion keeps access',width:390,preview:true,reduced:true},
  {name:'before campaign',width:390,date:'2026-10-25T12:00:00+08:00',absent:true},
  {name:'after campaign',width:390,date:'2026-10-28T00:00:00+08:00',absent:true},
  {name:'seen on ordinary visit',width:390,date:'2026-10-27T12:00:00+08:00',seen:true,absent:true},
  {name:'storage unavailable is safe',width:390,storageBlocked:true,absent:true},
  {name:'missing animation events cannot strand opening',width:390,preview:true,noAnimation:true}
 ];
 for(const c of cases){const context=await browser.newContext({viewport:{width:c.width,height:850},reducedMotion:c.reduced?'reduce':'no-preference'});await context.route('**/api/site/visit',r=>r.fulfill({status:202,contentType:'application/json',headers:{'Access-Control-Allow-Origin':origin},body:'{"recorded":false}'}));
 await context.addInitScript(c=>{if(c.date)Date.now=()=>Date.parse(c.date);if(c.seen)localStorage.setItem('spower:team-return:20261026','seen');if(c.storageBlocked)Storage.prototype.getItem=function(){throw new DOMException('Blocked','SecurityError');};window.__bannerTrace=[];const observer=new MutationObserver(()=>{if(c.noAnimation){const opening=document.querySelector('.beta-opening');if(opening)opening.style.animation='none';}const host=document.getElementById('spower-team-return');if(host&&!window.__bannerTrace.length){const op=document.querySelector('.beta-opening'),s=op?getComputedStyle(op):null;window.__bannerTrace.push({at:performance.now(),openingVisible:!!s&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>.1});}});observer.observe(document,{childList:true,subtree:true});},c);
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/agreement/'+(c.preview?'?teamPreview=1':''),{waitUntil:'domcontentloaded'});
 if(c.absent){await page.waitForTimeout(3000);assert.equal(await page.locator('#spower-team-return').count(),0,c.name);}else{
 await page.locator('#spower-team-return').waitFor({state:'attached',timeout:8000});const trace=await page.evaluate(()=>__bannerTrace[0]);assert.equal(trace.openingVisible,false,c.name+': opening hides the beginning of the banner');
 const banner=page.locator('#spower-team-return');await page.evaluate(()=>scrollTo(0,150));assert.equal(await banner.count(),1,'scroll must not dismiss inline banner');
 if(c.preview&&c.width===1191){await page.waitForTimeout(9000);assert.equal(await banner.count(),1,'full ten-second playback must be retained');await page.waitForTimeout(1800);assert.equal(await banner.count(),0,'banner removes after its timer');}
 else{await banner.evaluate(el=>el.shadowRoot.querySelector('[data-close]').click());await page.waitForTimeout(350);assert.equal(await banner.count(),0,'close must work');}
 }
 assert.equal(await page.locator('body[inert]').count(),0);assert.deepEqual(errors,[],c.name);await context.close();console.log('PASS',c.name);
 }
}finally{await browser.close();server?.close();}}
main().catch(e=>{console.error(e.message);server?.close();process.exitCode=1;});
