/* Fictitious scenarios based on sample equipment only. No customer data or AI calls. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const server=require('node:http').createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const out=path.resolve(__dirname,'../qa-artifacts/scenarios-17010');fs.mkdirSync(out,{recursive:true});
const cases=[
 {id:'residential-battery',body:'11.79 kWp\nLONGi LR8-66HYD-655M (655W) 18 PCS\nDEYE Hybrid Inverter\nModel: SUN-12K-SG05LP3-EU-SM2\nDyness 16.076 KW PowerBrick Plus (LV) 1 Unit\nGrand Total RM 33,616.56',price:'33,616.56',qty:'18 PCS',model:'SUN-12K',battery:'1 UNIT'},
 {id:'factory-rsd',body:'14.41 kWp\nLONGi LR8-66HYD-655M (655W) 22 PCS\nString Inverter: Sungrow SG15T-CN 1 Unit\nRapid Shutdown Device (RSD): AP RSD-D-20(TS4) 11 Unit\nBattery Energy Storage System - ( )\nGrand Total RM 33,277.54',price:'33,277.54',qty:'22 PCS',model:'SG15T-CN',battery:'',rsd:'11 UNIT'},
 {id:'shoplot-micro',body:'11.79 kWp\nLONGi 655W 18 PCS\nMicro Inverter APsystems DS3-L 9 Unit\nPCS APstorage ELS-5K 1 Unit\nBattery GENIXGREEN ES-BOX12 MAX+ 2 Unit\nGrand Total RM 52,000',price:'52,000.00',qty:'18 PCS',model:'DS3-L',battery:'2 UNIT',pcs:'1 UNIT'},
 {id:'factory-mixed',body:'59.2 kWp\nTrina TSM-NEG21C.20 (740W) 80 PCS\nString Inverter Sungrow SG50CX 1 Unit\nHybrid String Inverter DEYE SUN-25K-SG01HP3-EU-AM2 2 Unit\nPCS APstorage ELT-12 1 Unit\nSBDU200 1 Unit RM 800\nRSD QA-RSD-01 40 Unit RM 4000\nBattery Energy Storage System - ( )\nGrand Total including SST: RM 180,000',price:'180,000.00',qty:'80 PCS',model:'SG50CX',battery:'',pcs:'1 UNIT',hybrid:'2 UNIT'}
];
cases.push({...cases[3],id:'factory-mixed-battery',body:cases[3].body.replace('Battery Energy Storage System - ( )','Dyness STACK314 8 Unit'),battery:'8 UNIT'});
for(const code of ['SUN-5K-SG04LP1-EU-SM2','SUN-8K-SG05LP1-EU-SM2','SUN-10K-SG02LP1-EU-AM3'])cases.push({...cases[0],id:'legacy-'+code,body:cases[0].body.replace('SUN-12K-SG05LP3-EU-SM2',code),model:code});
async function confirm(page){await page.locator('#agConfirm').waitFor();const dialog=await page.locator('#agConfirm').elementHandle();await page.locator('#agConfirmCheck').check();await page.locator('#agConfirmAccept').click();await page.waitForFunction(el=>!el.isConnected,dialog);}
(async()=>{if(!process.env.AG_QA_BASE)await new Promise(r=>server.listen(18748,'127.0.0.1',r));const browser=await chromium.launch({headless:true,executablePath:process.env.AG_QA_BROWSER});const report=[];try{
 for(const width of [1440,390])for(const sample of cases.filter(c=>!process.env.QA_CASE||c.id===process.env.QA_CASE)){
  const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.AG_QA_BASE||'http://127.0.0.1:18748')+'/agreement/?lang=en',{waitUntil:'networkidle'});await page.waitForFunction(()=>document.querySelector('#clauseSection').options.length>10);
  const source='Name: QA '+sample.id.toUpperCase()+'\nNRIC: QA-TEST-ONLY\nAddress: 10 Fictional QA Road\nDate: 04/10/2026\n'+sample.body;
  await page.locator('.import-box summary').first().click();await page.locator('#pasteText').fill(source);await page.locator('#parseText').click();await page.locator('#importAcknowledge').check();await page.locator('#importApply').click();
  const d=await page.evaluate(()=>Object.fromEntries(['sysPrice','panelQty','inverterModel','batteryQty','pcsQty','hybridQty','rsdQty','batteryModel'].map(id=>[id,document.getElementById(id).value])));
  const problems=[];for(const [key,expected]of Object.entries({sysPrice:sample.price,panelQty:sample.qty,batteryQty:sample.battery,...(sample.pcs?{pcsQty:sample.pcs}:{}),...(sample.hybrid?{hybridQty:sample.hybrid}:{}),...(sample.rsd?{rsdQty:sample.rsd}:{})}))if(d[key]!==expected)problems.push(key+': '+JSON.stringify(d[key])+' expected '+JSON.stringify(expected));
  if(!d.inverterModel.includes(sample.model))problems.push('inverter model mismatch');
  if(sample.id==='residential-battery'&&!/\(LV\)/i.test(d.batteryModel))problems.push('Battery LV suffix was not preserved');
  assert.deepEqual(problems,[],sample.id+' '+width);
  await page.locator('[data-step="2"]').click();await page.locator('#salesName').fill('QA AUTHORISED SIGNER');await page.locator('#companySignerTitle').fill('MANAGER');
  const custom=await page.locator('#summaryMode').innerText()==='Custom draft';console.log('EXPORT START',sample.id,width,JSON.stringify(d),custom);
  for(const [id,extension,count]of [['downloadWord','docx',custom?2:1],['downloadPdf','pdf',custom?2:0]]){const pending=page.waitForEvent('download',{timeout:60000});pending.catch(()=>{});await page.locator('#'+id).click();try{for(let i=0;i<count;i++)await confirm(page);const dl=await pending;await dl.saveAs(path.join(out,sample.id+'-'+width+'.'+extension));}catch(e){console.log('EXPORT STATUS',await page.locator('#status').innerText());throw e;}}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  report.push({case:sample.id,width,fields:d,problems,custom});console.log(JSON.stringify({case:sample.id,width,problems,custom}));await context.close();
 }
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
}finally{await browser.close();server.close();}})().catch(e=>{server.close();console.error(e);process.exitCode=1;});
