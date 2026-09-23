const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('C:/Users/weiqi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(root,'qa-artifacts'),{recursive:true});
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://local').pathname);
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.pdf':'application/pdf'})[ext]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.AG_QA_ORIGIN||'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{for(const [width,lang,invoice] of [[1440,'cn',''],[390,'en',''],[1440,'en','SP2609/001'],[390,'cn','SP2609.002']]){
  const tag=width+'-'+lang+'-'+(invoice?'invoice':'blank');
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const page=await context.newPage();
  await page.goto(origin+'/#t1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.buildAgOfficialPdf==='function'&&typeof generate==='function');
  await page.waitForFunction(()=>typeof window.applyAgLanguage==='function');
  await page.evaluate(lang=>applyLang(lang),lang);
  if(await page.locator('#companyCard').count())throw Error('Obsolete letterhead panel remains');
  const initial=await page.evaluate(()=>({label:document.querySelector('label[for="invoiceNo"]').textContent,hint:document.querySelector('#agInvoiceHint').textContent,ph:document.querySelector('#invoiceNo').placeholder,sp:parsePastedText('Invoice: SP2609.000').invoiceNo,legacy:parsePastedText('QT2607/001').invoiceNo}));
  if(!initial.label.includes(lang==='en'?'optional':'选填')||initial.ph!=='SP2609/001'||initial.sp!=='SP2609.000'||initial.legacy!=='QT2607/001')throw Error('Language or SP mapping failed '+JSON.stringify(initial));
  const values={invoiceNo:'QA2609/001',agreeDate:'2026-09-08',custName:'QA CUSTOMER',icNo:'900101-01-0001',address:'10 QA Road, Alor Setar',icAddress:'20 QA Road, Alor Setar',sysSize:'9.92',sysPrice:'33800',panelModel:'LONGI 655W',panelQty:'16',inverterModel:'DEYE 8K',batteryModel:'',batteryQty:'',salesName:'QA AUTHORISED SIGNER',companySignerTitle:'HEAD OF SALES',companyWitness:'QA COMPANY WITNESS',companyWitnessIc:'910101-01-0002',customerWitness:'QA CUSTOMER WITNESS',customerWitnessIc:'920101-01-0003'};
  values.invoiceNo=invoice;
  await page.evaluate(values=>{for(const [id,value]of Object.entries(values)){const el=document.getElementById(id);if(!el)throw Error(id);el.value=value;}},values);
  await page.evaluate(lang=>{applyLang(lang==='en'?'cn':'en');applyLang(lang);},lang);
  if(await page.locator('#custName').inputValue()!==values.custName)throw Error('Language switch lost form values');
  const wordDownload=page.waitForEvent('download');
  await page.locator('#genBtn').dispatchEvent('click');
  await (await wordDownload).saveAs(path.join(root,'qa-artifacts/browser-word-'+tag+'.docx'));
  const download=page.waitForEvent('download');
  await page.locator('#agOfficialPdfBtn').dispatchEvent('click');
  await (await download).saveAs(path.join(root,'qa-artifacts/browser-pdf-'+tag+'.pdf'));
  await page.locator('#agOfficialPdfPreviewBtn').dispatchEvent('click');
  await page.waitForFunction(()=>document.getElementById('agPdfDialog')?.open);
  await page.waitForFunction(()=>document.getElementById('agPdfPages')?.dataset.ready==='true');
  const count=await page.locator('#agPdfPages canvas').count();
  if(count!==18)throw Error('PDF preview did not render all 18 pages');
  await page.screenshot({path:path.join(root,'qa-artifacts/pdf-dialog-'+tag+'.png')});
  if((await page.locator('#agPdfDialog strong').textContent())!==(lang==='en'?'Official PDF':'官方 PDF'))throw Error('PDF dialog language mismatch');
  await page.locator('#agPdfDialog button').click();
  await page.evaluate(()=>document.getElementById('custName').value='');
  const invalid=await page.evaluate(()=>generate('pdf'));
  if(invalid!==false)throw Error('Required customer name no longer validated');
  console.log('PASS '+tag+': Word/PDF exports, 18 preview pages, bilingual switching, SP parsing, required-field guard');
  await context.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
