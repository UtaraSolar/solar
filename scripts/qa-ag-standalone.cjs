const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/weiqi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa-artifacts');fs.mkdirSync(out,{recursive:true});
const equipment=require('../ag-equipment.js'),main=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [field,list]of Object.entries({panelModel:'qgPanelModels',inverterModel:'qgInverterModels',batteryModel:'qgBatteryModels'})){
 const body=main.match(new RegExp('<datalist id="'+list+'">([\\s\\S]*?)</datalist>'))[1];
 const models=[...body.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]).filter(v=>v!=='No battery');
 assert.deepEqual(equipment[field],models,'Catalog drift: '+field);
}
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://local'),file=path.resolve(root,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
const values={invoiceNo:'',agreeDateIso:'2026-09-24',custName:'QA CUSTOMER',icNo:'900101-01-0001',address:'10 QA Road, Alor Setar',icAddress:'20 QA Road, Alor Setar',sysSize:'9.92',sysPrice:'33800',panelModel:'LONGI 655W',panelQty:'16',inverterModel:'DEYE 8K',batteryModel:'',batteryQty:'',salesName:'QA AUTHORISED SIGNER',companySignerTitle:'HEAD OF SALES',companyWitness:'QA COMPANY WITNESS',companyWitnessIc:'910101-01-0002',customerWitness:'QA CUSTOMER WITNESS',customerWitnessIc:'920101-01-0003',systemType:'hybrid'};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.AG_QA_ORIGIN||'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,channel:'chrome'}),report=[];
 try{for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))external.push(r.url());});
  page.on('dialog',d=>d.accept());
  await page.goto(origin+'/agreement/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('#clauseSection').options.length>3);
  await page.screenshot({path:path.join(out,'ag-beta-'+width+'.png'),fullPage:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow');
  await page.locator('#downloadPdf').click();assert.equal(await page.locator('#custName').getAttribute('aria-invalid'),'true');
  for(const [group,ids]of [[0,['invoiceNo','agreeDateIso','custName','icNo','address','icAddress']],[1,['sysSize','sysPrice','panelModel','panelQty','inverterModel']],[2,['salesName','companySignerTitle','companyWitness','companyWitnessIc','customerWitness','customerWitnessIc']]]){
   await page.locator('[data-step="'+group+'"]').click();
   for(const id of ids){if(equipment[id])await page.locator('#'+id+'Picker').selectOption('custom');await page.locator('#'+id).fill(values[id]);}
  }
  await page.locator('#language').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('#custName').inputValue(),values.custName);
  await page.locator('[data-step="1"]').click();
  for(const [id,models]of Object.entries(equipment)){
   const model=models.at(-1);await page.locator('#'+id+'Picker').selectOption(model);
   assert.equal(await page.locator('#'+id).inputValue(),model);
   assert.equal(await page.locator('#'+id).isVisible(),false,'Preset duplicates text box');
   await page.locator('#language').click();assert.equal(await page.locator('#'+id).inputValue(),model);
   assert.equal(await page.locator('#'+id+'Picker').inputValue(),model);await page.locator('#language').click();
   await page.locator('#'+id+'Picker').selectOption('custom');assert.equal(await page.locator('#'+id).inputValue(),model,'Custom must not clear current model');
   assert.equal(await page.locator('#'+id).evaluate(el=>el===document.activeElement),true);
   await page.locator('#'+id).fill('QA CUSTOM MODEL');assert.equal(await page.locator('#'+id+'Picker').inputValue(),'custom');
   await page.locator('#'+id).fill(values[id]||'');
  }
  await page.locator('#batteryModelPicker').selectOption(equipment.batteryModel[0]);await page.locator('#batteryQty').fill('2');
  await page.locator('#saveDraft').click();await page.locator('#batteryModelPicker').selectOption('none');
  assert.equal(await page.locator('#batteryModel').inputValue(),'');assert.equal(await page.locator('#batteryQty').inputValue(),'');
  assert.equal(await page.locator('#batteryQty').evaluate(el=>el.required),false);
  await page.locator('#loadDraft').click();assert.equal(await page.locator('#batteryModelPicker').inputValue(),equipment.batteryModel[0]);
  assert.equal(await page.locator('#batteryQty').inputValue(),'2 UNIT');
  await page.locator('[data-step="1"]').click();await page.locator('#batteryModelPicker').selectOption('none');
  assert.equal(await page.locator('#sysPrice').inputValue(),values.sysPrice);assert.equal(await page.locator('#sysSize').inputValue(),values.sysSize);assert.equal(await page.locator('#panelQty').inputValue(),values.panelQty);
  await page.locator('#panelModelPicker').selectOption(equipment.panelModel[0]);
  await page.locator('#sysSize').fill('7.86');assert.match(await page.locator('#capacityAdvice').innerText(),/10.48/);
  assert.equal(await page.locator('#sysSize').inputValue(),'7.86','Suggestion must not force value');
  assert.match(await page.locator('#capacityAdvice').getAttribute('class'),/capacity-warning/);
  await page.locator('#applyCapacity').click();assert.equal(await page.locator('#sysSize').inputValue(),'10.48');
  await page.locator('#panelModelPicker').selectOption('custom');await page.locator('#panelModel').fill('QA 661W');await page.locator('#panelQty').fill('15 PCS');await page.locator('#sysSize').fill('9.92');
  assert.match(await page.locator('#capacityAdvice').innerText(),/9.915/);assert.doesNotMatch(await page.locator('#capacityAdvice').getAttribute('class'),/capacity-warning/);
  await page.locator('#panelModel').fill(values.panelModel);await page.locator('#panelQty').fill(values.panelQty);await page.locator('#sysSize').fill(values.sysSize);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'equipment overflow');
  await page.screenshot({path:path.join(out,'ag-beta-equipment-'+width+'.png'),fullPage:true});
  assert.match(await page.locator('#salesReminder').innerText(),/responsible/);
  page.removeAllListeners('dialog');page.once('dialog',d=>d.dismiss());
  await page.locator('#downloadWord').click();assert.match(await page.locator('#status').innerText(),/cancelled/);
  page.on('dialog',d=>d.accept());
  const downloadWord=page.waitForEvent('download');await page.locator('#downloadWord').click();await(await downloadWord).saveAs(path.join(out,'standalone-'+width+'.docx'));
  const downloadPdf=page.waitForEvent('download');await page.locator('#downloadPdf').click();await(await downloadPdf).saveAs(path.join(out,'standalone-'+width+'.pdf'));
  await page.locator('#previewPdf').click();await page.waitForFunction(()=>document.querySelector('#agPdfPages')?.dataset.ready==='true');
  assert.equal(await page.locator('#agPdfPages canvas').count(),18);
  const same=await page.locator('#agPdfSave').getAttribute('href');assert.match(same,/^blob:/);
  const preview=page.waitForEvent('download');await page.locator('#agPdfSave').click();await(await preview).saveAs(path.join(out,'standalone-preview-'+width+'.pdf'));
  assert.deepEqual(fs.readFileSync(path.join(out,'standalone-'+width+'.pdf')),fs.readFileSync(path.join(out,'standalone-preview-'+width+'.pdf')),'preview not same download');
  await page.locator('#agPdfDialog button').click();
  // Verify the chosen presets reach the actual downloaded Word, not only the UI.
  await page.locator('[data-step="1"]').click();
  for(const [id,models]of Object.entries(equipment))await page.locator('#'+id+'Picker').selectOption(models.at(-1));
  await page.locator('#batteryQty').fill('2');
  await page.screenshot({path:path.join(out,'ag-clean-presets-'+width+'.png'),fullPage:true});
  const modelDownload=page.waitForEvent('download');await page.locator('#downloadWord').click();
  const modelFile=path.join(out,'standalone-models-'+width+'.docx');await(await modelDownload).saveAs(modelFile);
  const JSZip=require('../vendor/jszip.min.js'),zip=await JSZip.loadAsync(fs.readFileSync(modelFile)),xml=await zip.file('word/document.xml').async('string');
  for(const models of Object.values(equipment))assert.ok(xml.includes(models.at(-1)),'Selected model missing in Word');
  assert.ok(xml.includes('2 UNIT'),'Missing battery UNIT in Word');
  const modelPdf=page.waitForEvent('download');await page.locator('#downloadPdf').click();await(await modelPdf).saveAs(path.join(out,'standalone-models-'+width+'.pdf'));
  for(const id of ['panelModel','inverterModel']){await page.locator('#'+id+'Picker').selectOption('custom');await page.locator('#'+id).fill(values[id]);}
  await page.locator('#batteryModelPicker').selectOption('none');
  page.removeAllListeners('dialog');let entryMessage='';page.once('dialog',d=>{entryMessage=d.message();return d.dismiss();});
  await page.locator('[data-step="3"]').click();assert.equal(await page.locator('[data-panel="3"]').isVisible(),false);assert.match(entryMessage,/responsible/);
  page.on('dialog',d=>d.accept());await page.locator('[data-step="3"]').click();await page.locator('#clauseSection').selectOption({label:'SCHEDULE I'});
  assert.equal(await page.locator('#clauses textarea').count(),await page.locator('#clauses article').count(),'Schedule must all be editable');
  const dynamic=page.locator('#clauses article').filter({hasText:'This paragraph includes form data'}).first();
  assert.ok(await dynamic.count());assert.doesNotMatch(await dynamic.locator('textarea').inputValue(),/\{\{/);
  await page.locator('#clauseSection').selectOption({label:'2. PAYMENT'});
  const clause=page.locator('#clauses textarea').first();await clause.fill('QA CUSTOM TERMS\nOnly for this test customer.');
  assert.equal(await page.locator('#downloadPdf').isDisabled(),true);assert.equal(await page.locator('#downloadWord').isDisabled(),false);
  assert.match(await page.locator('#exportGuard').innerText(),/Custom enabled/);
  let cancelledDownloads=0;const countDownload=()=>cancelledDownloads++;page.on('download',countDownload);
  page.removeAllListeners('dialog');let exportMessage='';page.on('dialog',d=>{exportMessage=d.message();return /changed paragraphs/.test(d.message())?d.dismiss():d.accept();});
  await page.locator('#downloadWord').click();await page.waitForTimeout(250);assert.match(exportMessage,/company authorisation/);assert.equal(cancelledDownloads,0);page.removeListener('download',countDownload);
  page.removeAllListeners('dialog');page.on('dialog',d=>d.accept());
  const customDownload=page.waitForEvent('download');await page.locator('#downloadWord').click();
  const customPath=path.join(out,'custom-ui-'+width+'.docx');await(await customDownload).saveAs(customPath);
  const customZip=await JSZip.loadAsync(fs.readFileSync(customPath)),customXml=await customZip.file('word/document.xml').async('string');
  assert.ok(customXml.includes('QA CUSTOM TERMS'));assert.ok(!customXml.includes('NOT FOR SIGNATURE'));
  await page.locator('#reviewChanges').click();assert.match(await page.locator('#changesList').innerText(),/QA CUSTOM TERMS/);await page.locator('#closeChanges').click();
  await page.locator('#saveDraft').click();
  const draftDownload=page.waitForEvent('download');await page.locator('#exportDraft').click();const draftPath=path.join(out,'standalone-draft-'+width+'.json');await(await draftDownload).saveAs(draftPath);
  const draft=JSON.parse(fs.readFileSync(draftPath));assert.equal(Object.keys(draft.changes).length,1);
  await page.locator('#language').click();assert.equal(await clause.inputValue(),'QA CUSTOM TERMS\nOnly for this test customer.');
  await page.locator('#newDraft').click();assert.equal(await page.locator('#custName').inputValue(),'');assert.equal(await page.locator('#changeCount').innerText(),'0');
  await page.locator('#loadDraft').click();assert.equal(await page.locator('#custName').inputValue(),values.custName);assert.equal(await page.locator('#changeCount').innerText(),'1');
  await page.locator('#newDraft').click();await page.locator('#draftFile').setInputFiles(draftPath);assert.equal(await page.locator('#changeCount').innerText(),'1');
  await page.locator('[data-step="3"]').click();await page.locator('#resetChanges').click();assert.equal(await page.locator('#changeCount').innerText(),'0');assert.equal(await page.locator('#downloadPdf').isDisabled(),false);
  // Reload restores nothing without the user's explicit choice.
  await page.locator('#saveDraft').click();await page.reload({waitUntil:'networkidle'});assert.equal(await page.locator('#custName').inputValue(),'');
  await page.locator('#loadDraft').click();assert.equal(await page.locator('#custName').inputValue(),values.custName);
  await page.locator('[data-step="1"]').click();await page.locator('#systemType').selectOption('micro');await page.locator('#downloadPdf').click();assert.equal(await page.locator('#pcsModel').getAttribute('aria-invalid'),'true');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  report.push({width,errors,external,passed:'main-site equipment parity, custom models, no battery, preserved prices/capacity, real button exports, exact preview download, bilingual state, required fields, no overflow, draft reset/load/import, clause guards'});
  await context.close();console.log('PASS standalone '+width);
 }
 fs.writeFileSync(path.join(out,'standalone-report.json'),JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
