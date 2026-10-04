const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(__dirname,'../qa-artifacts/commercial-ag');fs.mkdirSync(out,{recursive:true});
const server=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const source=`Name: QA COMMERCIAL CUSTOMER
NRIC: QA-COMPANY-001
Address: 10 QA Industrial Road
14.41 kWp
Trina Solar MONO-BIFACIAL MODULE N-Type
(655 W) Half-cell layout Monocrystalline
22 Pcs
String Inverter - (Sungrow String Inverter SG15T-CN) 1 Unit RM 44,985
Hybrid String Inverter - ( )
Battery:
Battery Energy Storage System - ( )
Power Control System - (xxxxx) X Unit
SBDU200 X Unit RM X
Rapid Shutdown Device (RSD): AP RSD-D-20(TS4) 11 Unit RM 1980
Grand Total: RM 50,000`;
async function confirm(page){await page.locator('#agConfirm').waitFor();const dialog=await page.locator('#agConfirm').elementHandle();await page.locator('#agConfirmCheck').check();await page.locator('#agConfirmAccept').click();await page.waitForFunction(el=>!el.isConnected,dialog);}
async function download(page,id,file){const pending=page.waitForEvent('download',{timeout:60000});pending.catch(()=>{});try{await page.locator('#'+id).click();await confirm(page);await confirm(page);const dl=await pending;await dl.saveAs(path.join(out,file));assert.match(await page.locator('#checkSummary').innerText(),/passed|通过/);console.log('Downloaded',file);}catch(e){console.log('EXPORT ERROR',file,await page.locator('#status').innerText(),await page.locator('#agConfirm').textContent().catch(()=>''));await page.screenshot({path:path.join(out,'export-failure.png'),fullPage:true});throw e;}}
(async()=>{
 await new Promise(r=>server.listen(18744,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:process.env.AG_QA_BROWSER,args:process.env.AG_QA_ARGS_MODULE?(await import(process.env.AG_QA_ARGS_MODULE)).default.args.filter(a=>a!=='--single-process'):[]});const report=[];
 try{for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto((process.env.AG_QA_BASE||'http://127.0.0.1:18744')+'/agreement/',{waitUntil:'networkidle'});await page.waitForFunction(()=>document.querySelector('#clauseSection').options.length>10);
  const catalogChecks=await page.evaluate(()=>{
   let checked=0;for(const entry of AGCatalog.entries){const picker=document.getElementById(entry.field+'Picker');if(!picker||![...picker.options].some(o=>o.value===entry.value))throw Error('Missing catalog option '+entry.code);picker.value=entry.value;picker.dispatchEvent(new Event('change',{bubbles:true}));if(document.getElementById(entry.field).value!==entry.value)throw Error('Selection mismatch '+entry.code);checked++;}return checked;
  });assert.equal(catalogChecks,117);
  await page.evaluate(()=>{if(!document.getElementById('equipmentGuidance')||!document.getElementById('clauseGuidance'))throw Error('Missing guidance');for(const o of document.getElementById('clauseSection').options){const s=document.getElementById('clauseSection');s.value=o.value;s.dispatchEvent(new Event('change'));if(!document.getElementById('clauseGuidance').textContent.includes('03.09.2026'))throw Error('Missing source version');}if(!AGGuidance.section('2. PAYMENT',true,true).includes('may no longer apply'))throw Error('Missing changed-clause warning');});
  await page.locator('#newDraft').click();await page.locator('#agreeDateIso').fill('2026-10-04');
  await page.locator('.import-box:has(#pasteText) summary').click();await page.locator('#pasteText').fill(source);await page.locator('#parseText').click();
  assert.equal(await page.locator('[data-field="rsdQty"]').count(),1);assert.equal(await page.locator('[data-field="sbduQty"]').count(),1);
  await page.locator('#importAcknowledge').check();await page.locator('#importApply').click();
  assert.equal(await page.locator('#systemType').inputValue(),'string');assert.equal(await page.locator('#batteryQty').inputValue(),'');assert.equal(await page.locator('#rsdQty').inputValue(),'11 UNIT');
  await page.locator('[data-step="2"]').click();await page.locator('#salesName').fill('QA AUTHORISED SIGNER');await page.locator('#companySignerTitle').fill('MANAGER');
  // Screenshot example: download both actual outputs; no test price used as source total.
  await download(page,'downloadWord','sample-'+width+'.docx');await download(page,'downloadPdf','sample-'+width+'.pdf');
  await page.locator('[data-step="1"]').click();
  for(const [id,value]of Object.entries({hybridModel:'DEYE SUN-12K-SG05LP3-EU-SM2',hybridQty:'1',pcsModel:'QA PCS MODEL',pcsQty:'2',pcsAmount:'500',sbduModel:'SBDU200',sbduQty:'3',sbduAmount:'600',rsdModel:'QA-RSD-01',equipmentNotes:'QA additional monitoring device, 1 UNIT.'})){if(await page.locator('#'+id+'Picker').count())await page.locator('#'+id+'Picker').selectOption('custom');await page.locator('#'+id).fill(value);}
  assert.equal(await page.locator('#sysPrice').inputValue(),'50,000.00');
  await page.locator('#language').click();assert.match(await page.locator('#commercialSection summary').innerText(),/Factory/);assert.equal(await page.locator('#rsdQty').inputValue(),'11 UNIT');
  await page.screenshot({path:path.join(out,'form-'+width+'.png'),fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('#saveDraft').click();await page.locator('#rsdQty').fill('99');await page.locator('#loadDraft').click();assert.equal(await page.locator('#rsdQty').inputValue(),'11 UNIT');
  // Both confirmation cancellations must prevent downloading.
  let downloads=0;page.on('download',()=>downloads++);await page.locator('#downloadPdf').click();await page.locator('#agConfirm').getByRole('button',{name:'Back to editing',exact:true}).click();assert.equal(downloads,0);
  await page.locator('#downloadPdf').click();await confirm(page);await page.locator('#agConfirm').getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(downloads,0);
  await download(page,'downloadWord','full-'+width+'.docx');await download(page,'downloadPdf','full-'+width+'.pdf');
  await page.locator('#previewPdf').click();await confirm(page);await confirm(page);await page.waitForFunction(()=>document.querySelector('#agPdfPages')?.dataset.ready==='true',null,{timeout:90000});
  const href=await page.locator('#agPdfSave').getAttribute('href'),bytes=await page.evaluate(async u=>Array.from(new Uint8Array(await(await fetch(u)).arrayBuffer())),href);assert.deepEqual(Buffer.from(bytes),fs.readFileSync(path.join(out,'full-'+width+'.pdf')));await page.locator('#agPdfDialog button').click();
  // An edited quantity regenerates, rather than using a stale cached supplement.
  await page.locator('[data-step="1"]').click();await page.locator('#rsdQty').fill('12');assert.match(await page.locator('#commercialSummary').innerText(),/Qty: 12 UNIT/);
  await page.locator('#newDraft').click();assert.equal(await page.locator('#rsdQty').inputValue(),'');assert.equal(await page.locator('#hybridModel').inputValue(),'');assert.equal(await page.locator('#summaryMode').innerText(),'Company original');
  assert.deepEqual(errors,[]);report.push({width,errors,passed:'commercial import, blanks, form, bilingual, real Word/PDF, preview bytes, drafts, both cancellations, reset, no overflow'});await context.close();console.log('PASS commercial browser',width);
 }
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());

