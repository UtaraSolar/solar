const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),vm=require('vm');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa-artifacts'),ctx={window:{}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'ag-validation.js'),'utf8'),ctx);ctx.AGValidation=ctx.window.AGValidation;
vm.runInContext(fs.readFileSync(path.join(root,'agreement/local-check.js'),'utf8'),ctx);
const check=ctx.window.AGLocalCheck.inspect;
assert.ok(check({panelModel:'LONGi 655W',panelQty:'16 PCS',sysSize:'7.86'}).some(i=>i.field==='sysSize'&&i.level==='warning'));
assert.ok(!check({panelModel:'QA 661W',panelQty:'15 PCS',sysSize:'9.92'}).some(i=>i.field==='sysSize'));
assert.ok(!check({}).some(i=>i.field==='invoiceNo'&&i.level==='required'));
assert.ok(check({companyWitness:'QA'}).some(i=>i.field==='companyWitness'&&i.level==='warning'));
assert.ok(check({batteryModel:'QA',batteryQty:'-2'}).some(i=>i.field==='batteryQty'&&i.level==='warning'));
assert.ok(check({},1).some(i=>i.field==='clauses'));
const {chromium}=require('C:/Users/weiqi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {PDFDocument,StandardFonts}=require('../vendor/pdf-lib.min.js');
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://qa').pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{const file=fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;res.setHeader('Content-Type',/\.m?js$/.test(file)?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),sheet=pdf.addPage();
 for(const [i,line]of ['Name: QA IMPORT CUSTOMER','NRIC: 900101-01-0001','Address: 10 QA Road','Invoice: SP2609/001','Solar System: 10.48 kWp'].entries())sheet.drawText(line,{x:50,y:740-i*30,font,size:12});
 fs.writeFileSync(path.join(out,'local-import-fixture.pdf'),await pdf.save());const blank=await PDFDocument.create();blank.addPage();fs.writeFileSync(path.join(out,'local-import-empty.pdf'),await blank.save());
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=process.env.AG_QA_ORIGIN||'http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,channel:'chrome'});
 try{for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))external.push(r.url());});
  await page.goto(origin+'/agreement/?lang=en');await page.waitForFunction(()=>window.AGLocalCheck);
  await page.locator('#checkDetails').click();assert.match(await page.locator('#changesList').innerText(),/not AI approval/);await page.locator('#closeChanges').click();
  let dialogText='';page.on('dialog',d=>{dialogText=d.message();return d.dismiss();});
  await page.locator('#importPdfFile').setInputFiles(path.join(out,'local-import-fixture.pdf'));await page.waitForFunction(()=>!document.querySelector('#importPdf').disabled);
  assert.match(dialogText,/QA IMPORT CUSTOMER/);assert.equal(await page.locator('#custName').inputValue(),'','Cancelled import changed form');
  page.removeAllListeners('dialog');page.on('dialog',d=>d.accept());await page.locator('#importPdfFile').setInputFiles(path.join(out,'local-import-fixture.pdf'));
  await page.waitForFunction(()=>document.querySelector('#custName').value==='QA IMPORT CUSTOMER');assert.equal(await page.locator('#pasteText').inputValue(),'');
  await page.locator('#importPdfFile').setInputFiles(path.join(out,'local-import-empty.pdf'));await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Scanned PDF'));
  assert.equal(await page.locator('#custName').inputValue(),'QA IMPORT CUSTOMER');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await page.close();console.log('PASS local checks / PDF import / cancel / scanned fallback '+width);
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
