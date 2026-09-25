const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require('C:/Users/weiqi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa-artifacts');
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+new URL(req.url,'http://qa').pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{const file=fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port+'/agreement/');await page.waitForFunction(()=>window.AGCustomWord);
  const result=await page.evaluate(async()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const d={invoiceNo:'QA-ONLY',agreeDateIso:'2026-09-25',custName:'QA CUSTOMER',icNo:'900101-01-0001',address:'10 QA Road',sysSize:'10.48',sysPrice:'33800',panelModel:'LONGi 655W',panelQty:'16 PCS',inverterModel:'DEYE 8kW',systemType:'hybrid',salesName:'QA SIGNER',companySignerTitle:'MANAGER'};
   const entries=await AGClauses.entries(),first=entries.find(c=>c.id==='p64'),table=entries.find(c=>c.id==='p295');check(first?.editable&&table?.editable,'Fixture targets');
   const fixtures={unchanged:{},short:{p64:first.text+' QA review note.'},long:{p64:first.text+' '+('QA layout verification sentence. '.repeat(35)),p295:table.text+' QA table note.'},multiline:{p64:first.text+'\nQA line two & <check>\tend.'},deleted:{p64:''}};
   fixtures.all=Object.fromEntries(entries.map(c=>[c.id,c.text.replace(/\{\{(\w+)\}\}/g,(_,key)=>AGCore.values(d)[key]||'')+' QA ALL TEXT']));
   const baseline=await AGCore.word(d),original=await baseline.file('word/document.xml').async('string');
   const ps=s=>[...s.matchAll(/<w:p\b[^>]*\/>|<w:p\b[^>]*>[\s\S]*?<\/w:p>/g)].map(m=>m[0]);
   const props=s=>s.match(/<w:(?:pPr|rPr|sectPr|tblPr|trPr|tcPr)\b[^>]*\/>|<w:(pPr|rPr|sectPr|tblPr|trPr|tcPr)\b[^>]*>[\s\S]*?<\/w:\1>/g)||[];
   const basePs=ps(original),files={};
   for(const [name,edits]of Object.entries(fixtures)){
    const zip=await AGCustomWord.packageFor(d,edits),body=await zip.file('word/document.xml').async('string'),afterPs=ps(body);
    check(afterPs.length===basePs.length,'Paragraph count changed '+name);
    check(JSON.stringify(props(body))===JSON.stringify(props(original)),'Formatting changed '+name);
    for(let i=0;i<basePs.length;i++)if(!Object.hasOwn(edits,'p'+i))check(basePs[i]===afterPs[i],'Unrelated paragraph changed '+name+' '+i);
    for(const file of Object.keys(baseline.files).filter(n=>!baseline.files[n].dir&&n!=='word/document.xml'))check(await zip.file(file).async('base64')===await baseline.file(file).async('base64'),'Unrelated part changed '+file);
    check(!body.includes('NOT FOR SIGNATURE'),'Stamp inserted');files[name]=await zip.generateAsync({type:'base64'});
   }
   const p='<w:p><w:pPr><w:keepNext/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>Bold clause </w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>original text.</w:t></w:r></w:p>';
   const patched=AGCustomWord.patchParagraph(p,'Bold clause revised text.');check(patched.includes('<w:b/>')&&patched.includes('<w:i/>')&&patched.includes('Bold clause '),'Mixed styles lost');
   const schedule=entries.filter(c=>c.section==='SCHEDULE I');check(schedule.length>10&&schedule.every(c=>c.editable),'Schedule not fully editable');
   let rejected=false;try{await AGCustomWord.packageFor(d,{p99999:'bad'});}catch{rejected=true;}check(rejected,'Unknown paragraph accepted');
   return files;
  });
  for(const [name,b64]of Object.entries(result))fs.writeFileSync(path.join(out,'master-custom-'+name+'.docx'),Buffer.from(b64,'base64'));
  console.log('PASS custom Word: short, long, multiline, deleted, unchanged and all text including Schedule; exact untouched paragraphs/parts; styles and page rules unchanged; unknown targets rejected.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
