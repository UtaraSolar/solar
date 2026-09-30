const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/weiqi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..','internal-site'),out=path.resolve(__dirname,'../qa-artifacts/phase3');fs.mkdirSync(out,{recursive:true});
const base=process.env.AG_QA_BASE_URL||'http://127.0.0.1:18743';
const production=base==='https://spower-internal.pages.dev';
assert.ok(['http://127.0.0.1:18743','https://ag-phase3.spower-internal.pages.dev'].includes(base)||(production&&process.env.AG_QA_PRODUCTION==='1'),'Explicit production opt-in required');
const gateway=production?'https://spower-ai-gateway.weiqianchan33.workers.dev':'https://spower-ai-gateway-staging.weiqianchan33.workers.dev';
const policy=fs.readFileSync(path.join(root,'agreement/index.html'),'utf8').match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
assert.ok(policy.includes('https://spower-ai-gateway.weiqianchan33.workers.dev'),'CSP must allow the production gateway');
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const source=`INVOICE\nName: QA PHASE CUSTOMER\nNRIC: 900101-01-0001\nHP No: 0100000000\nEmail: qa@example.invalid\nAddress:\n10 QA Road\n08000 QA Town, Kedah\n\nLongi 655w 14.41kWp 22pcs\nDEYE Hybrid Inverter\nModel: DEYE HYBRID\nSUN-12K-SG05LP3-EU-SM2\nDyness 16.076KW\nModel: PowerBrick Plus (LV) x 2 unit\nRM45,619`;
async function acknowledge(page){await page.locator('#agConfirm').waitFor();if(await page.locator('#agConfirmCheck').isVisible())await page.locator('#agConfirmCheck').check();await page.locator('#agConfirmAccept').click();}
async function download(page,id,file,confirmations=0){const pending=page.waitForEvent('download',{timeout:90000});await page.locator('#'+id).click();for(let i=0;i<confirmations;i++)await acknowledge(page);try{const dl=await pending;await dl.saveAs(path.join(out,file));}catch(e){console.log('OUTPUT STATUS',await page.locator('#status').innerText());await page.locator('#checkDetails').click();console.log(await page.locator('#changesList').innerText());throw e;}}
(async()=>{
 await new Promise(r=>server.listen(18743,'127.0.0.1',r));const browser=await chromium.launch({headless:true,channel:'chrome'});const report=[];
 try{for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());let aiState='ready',calls=0;
  await page.route(gateway+'/**',async route=>{
   const req=route.request(),url=new URL(req.url());requests.push({method:req.method(),path:url.pathname});
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'content-type,idempotency-key','Access-Control-Allow-Methods':'GET,POST'}});
   const headers={'Access-Control-Allow-Origin':base,'Content-Type':'application/json'};
   if(url.pathname.endsWith('status'))return route.fulfill({headers,body:JSON.stringify({provider:'cloudflare',available:aiState==='ready',state:aiState})});
   const body=req.postDataJSON();assert.equal(body.consent,true);assert.ok(!/QA PHASE CUSTOMER|900101|0100000000|example|Road|45,619/.test(body.text));calls++;
   return route.fulfill({headers,body:JSON.stringify({provider:'cloudflare',requiresHumanReview:true,fields:[{field:'inverterModel',value:'SUN-12K-SG05LP3-EU-SM2',evidence:'SUN-12K-SG05LP3-EU-SM2'}]})});
  });
  await page.goto(base+'/agreement/',{waitUntil:'networkidle'});await page.waitForFunction(()=>document.querySelector('#clauseSection').options.length>10);
  assert.equal(await page.locator('#importPdf').isDisabled(),true);assert.equal(await page.locator('#importPdfFile').count(),0);
  await page.locator('.import-box:has(#pasteText) summary').click();await page.locator('#pasteText').fill(source);await page.locator('#parseText').click();
  assert.equal(await page.locator('#importApply').isDisabled(),true);await page.locator('#agImportReview').getByRole('button',{name:'取消',exact:true}).click();assert.equal(await page.locator('#custName').inputValue(),'');
  await page.locator('#parseText').click();assert.match(await page.locator('#agImportReview').innerText(),/原文依据/);await page.locator('#importAcknowledge').check();await page.locator('#importApply').click();
  assert.equal(await page.locator('#custName').inputValue(),'QA PHASE CUSTOMER');assert.equal(await page.locator('#pasteText').inputValue(),'');assert.equal(await page.locator('#batteryQty').inputValue(),'2 UNIT');assert.match(await page.locator('#batteryModel').inputValue(),/KW/);
  await page.locator('[data-step="2"]').click();await page.locator('#salesName').fill('QA AUTHORISED SIGNER');await page.locator('#companySignerTitle').fill('MANAGER');await page.locator('#companyWitness').fill('QA COMPANY WITNESS');await page.locator('#companyWitnessIc').fill('910101-01-0002');await page.locator('#customerWitness').fill('QA CUSTOMER WITNESS');await page.locator('#customerWitnessIc').fill('920101-01-0003');
  await page.locator('[data-step="1"]').click();await page.locator('#sysSize').fill('14.42');await page.locator('#checkDetails').click();assert.match(await page.locator('#changesList').innerText(),/14.41 KWP/);assert.match(await page.locator('#changesList').innerText(),/14.42/);await page.locator('#closeChanges').click();await page.locator('#sysSize').fill('14.41');
  await download(page,'downloadWord','original-'+width+'.docx',1);
  await download(page,'downloadPdf','original-'+width+'.pdf');assert.match(await page.locator('#checkSummary').innerText(),/通过/);
  await page.locator('#previewPdf').click();await page.waitForFunction(()=>document.querySelector('#agPdfPages')?.dataset.ready==='true',null,{timeout:90000});assert.equal(await page.locator('#agPdfPages canvas').count(),18);
  const preview=await page.locator('#agPdfSave').getAttribute('href'),bytes=await page.evaluate(async u=>Array.from(new Uint8Array(await(await fetch(u)).arrayBuffer())),preview);assert.deepEqual(Buffer.from(bytes),fs.readFileSync(path.join(out,'original-'+width+'.pdf')));
  await page.locator('#agPdfDialog button').click();
  // New 740W preset supplements, never replaces, the legacy 720W model.
  await page.locator('[data-step="1"]').click();
  const model740='Trina TSM-NEG21C.20 (740W)',model720='Trina TSM-NEG21C.20 (720W)';
  assert.equal(await page.locator('#panelModelPicker option').filter({hasText:model720}).count(),1);
  await page.locator('#panelModelPicker').selectOption(model740);await page.locator('#panelQty').fill('16 PCS');
  assert.match(await page.locator('#capacityAdvice').innerText(),/11.84/);assert.equal(await page.locator('#sysSize').inputValue(),'14.41');
  await page.locator('#language').click();assert.equal(await page.locator('#panelModel').inputValue(),model740);await page.locator('#language').click();
  await page.locator('#sysSize').fill('11.84');
  await download(page,'downloadWord','740w-'+width+'.docx',1);await download(page,'downloadPdf','740w-'+width+'.pdf');
  const JSZip=require('../vendor/jszip.min.js'),modelZip=await JSZip.loadAsync(fs.readFileSync(path.join(out,'740w-'+width+'.docx')));
  assert.ok((await modelZip.file('word/document.xml').async('string')).includes(model740));
  await page.locator('#panelModelPicker').selectOption('custom');await page.locator('#panelModel').fill('LONGI 655W');await page.locator('#panelQty').fill('22 PCS');await page.locator('#sysSize').fill('14.41');
  await page.locator('[data-step="3"]').click();await acknowledge(page);await page.locator('#clauseSection').selectOption({label:'2. PAYMENT'});const clause=page.locator('#clauses textarea').first(),original=await clause.inputValue();await clause.fill(original+'\nQA CUSTOMER-SPECIFIC NOTE: agreed review before delivery.');
  await download(page,'downloadWord','custom-'+width+'.docx',2);await download(page,'downloadPdf','custom-'+width+'.pdf',2);
  // Verify exact outputs actually produced, then intentionally corrupt them.
  const faults=await page.evaluate(async()=>{const d=data(),zip=await AGCore.word(d);zip.file('word/document.xml',(await zip.file('word/document.xml').async('string')).replace('QA PHASE CUSTOMER','WRONG CUSTOMER'));const word=await AGCrossCheck.word(zip,d);const pdf=await AGCrossCheck.pdf(await buildAgOfficialPdf(AGCore.values({...d,custName:'WRONG CUSTOMER'})),d);return {word:word.state,pdf:pdf.state};});assert.equal(faults.word,'mismatch');assert.equal(faults.pdf,'unverified');
  await page.locator('[data-step="0"]').click();await page.locator('#language').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');
  // AI consent cancel never sends; accepted AI still requires a separate apply.
  await page.locator('#aiExtract').click();try{await page.locator('#agConfirm').getByRole('button',{name:'Cancel',exact:true}).click();}catch(error){console.log('AI CONSENT DIAGNOSTICS',JSON.stringify({status:await page.locator('#importStatus').innerText(),errors,requests}));await page.screenshot({path:path.join(out,'consent-failure-'+width+'.png'),fullPage:true});throw error;}assert.equal(calls,0);
  await page.locator('#aiExtract').click();await acknowledge(page);await page.locator('#agImportReview').waitFor();assert.equal(calls,1);assert.match(await page.locator('#inverterModel').inputValue(),/^DEYE/);await page.locator('#agImportReview').getByRole('button',{name:'Cancel',exact:true}).click();
  aiState='quota_exhausted';await page.locator('#aiExtract').click();await page.waitForFunction(()=>document.querySelector('#importStatus').textContent.includes('exhausted'));assert.equal(calls,1);assert.equal(await page.locator('#downloadWord').isDisabled(),false);
  await page.locator('#saveDraft').click();const stored=await page.evaluate(()=>localStorage.getItem('spower-ag-independent-beta-20260924'));assert.ok(!/HP No|900101-01-0001\\n|原文依据|sourceSnapshot|QA Road\\n.*INVOICE|qa@example.invalid/.test(stored));
  await page.screenshot({path:path.join(out,'workspace-'+width+'.png'),fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('#newDraft').click();await page.locator('#checkDetails').click();assert.match(await page.locator('#changesList').innerText(),/No confirmed pasted source/);assert.doesNotMatch(await page.locator('#changesList').innerText(),/QA PHASE CUSTOMER/);await page.locator('#closeChanges').click();
  assert.deepEqual(errors,[]);report.push({width,aiCallsMocked:calls,errors,passed:'local import, per-field review, source drift, real original/custom Word/PDF, original preview byte equality, corruption detection, bilingual, AI consent/cancel/quota, reset and privacy'});await context.close();console.log('PASS Phase 3 browser',width);
 }
 // Main-site AG maintenance controls and both translations, without login/data writes.
 const main=await browser.newPage();await main.goto(base+'/index.html#ag',{waitUntil:'domcontentloaded'});await main.waitForFunction(()=>typeof applyLang==='function');
 assert.equal(await main.locator('#ocrBtn').isDisabled(),true);assert.equal(await main.locator('#imgInput').isDisabled(),true);
 await main.evaluate(()=>applyLang('en'));assert.match(await main.locator('#ocrBtn').textContent(),/Maintenance/);
 await main.evaluate(()=>applyLang('cn'));assert.match(await main.locator('#ocrBtn').textContent(),/维护中/);await main.close();
 fs.writeFileSync(path.join(out,production?'production-report.json':base.startsWith('https:')?'preview-report.json':'report.json'),JSON.stringify({base,mainAgMaintenance:true,tests:report},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
