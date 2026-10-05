const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}}),events=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/ai-client/config.mjs',route=>route.fulfill({contentType:'text/javascript',body:"export const enabled=true,endpoint='https://spower-ai-gateway-staging.weiqianchan33.workers.dev';export const language=()=> 'zh';export const translate=(zh,en)=>zh;"}));
  await page.route('https://spower-ai-gateway-staging.weiqianchan33.workers.dev/**',async route=>{
   const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
   if(route.request().method()==='OPTIONS') return route.fulfill({status:204,headers});
   if(route.request().method()==='POST'){events.push(route.request().postDataJSON());await route.fulfill({headers,json:{recorded:true}});}
   else await route.fulfill({headers,json:{summary:{views:2,devices:1,staff:1},pages:[{page:'agreement',views:2}],recent:[{staff_uid:'qa',staff_name:'<img src=x onerror=alert(1)>',visitor_key:'anonymous',page:'agreement',device:'mobile',created_at:Date.now()}]}});
  });
  await page.goto('http://127.0.0.1:18747/agreement/',{waitUntil:'networkidle'});
  assert.equal(events.length,1);assert.equal(events[0].page,'agreement');
  assert.deepEqual(Object.keys(events[0]).sort(),['device','event','page','visitor']);
  await page.evaluate(()=>{window.__v2={ME:{uid:'qa',getIdToken:async()=>'qa-token'},IS_ADMIN:true};window.dispatchEvent(new Event('spower-auth-change'));});
  await page.waitForTimeout(100);assert.equal(events.length,2);
  await page.evaluate(()=>window.openSpowerVisits());
  assert.equal(await page.locator('#siteVisitsDialog img').count(),0);
  assert.ok(await page.locator('#siteVisitsDialog').innerText().then(t=>t.includes('<img')));
  assert.equal(await page.evaluate(()=>document.querySelector('#siteVisitsDialog').getBoundingClientRect().right<=innerWidth),true);
  await page.evaluate(()=>window.dispatchEvent(new Event('spower-auth-change')));
  await page.locator('#siteVisitsDialog').waitFor({state:'detached'});
  assert.equal(await page.locator('#siteVisitsDialog').count(),0);assert.deepEqual(errors,[]);
  await page.close();console.log('PASS visitor UI',width);
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
