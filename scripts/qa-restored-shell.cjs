const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/weiqi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..'),mock=fs.readFileSync(process.argv[2],'utf8');
const server=http.createServer((req,res)=>{try{
 let url=new URL(req.url,'http://local'),name=decodeURIComponent(url.pathname);if(name.endsWith('/'))name+='index.html';
 let data;
 if(name==='/qa-mock.js')data=mock;
 else if(name==='/qa.html')data=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script[^>]+src="https:\/\/www.gstatic.com\/firebasejs\/[^\"]+"[^>]*><\/script>/g,'').replace('<head>','<head><script src="/qa-mock.js"></script>');
 else{const file=path.resolve(root,'.'+name);if(!file.startsWith(root+path.sep))throw Error('path');data=fs.readFileSync(file);}
 res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'})[path.extname(name)]||'application/octet-stream');res.end(data);
 }catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,channel:'chrome'}),results=[];
 try{for(const width of [1440,390]){
 const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
 await context.addInitScript(()=>{for(const k of ['spower:global-rules:v1','spower:spotlight-workflow:v2','spower:first-run-workflow:v1','spower_tour_done'])localStorage.setItem(k,'1');});
 await context.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===origin||['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname)?r.continue():r.abort();});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/qa.html#home');
 await page.waitForSelector('#flowNavigation',{state:'attached'});
 await page.waitForFunction(()=>document.querySelector('.flow-photo')?.complete);
 await page.waitForTimeout(3500); // Let the first-use brand intro finish before visual assertions.
 for(const lang of ['cn','en','cn']){
 await page.evaluate(l=>applyLang(l),lang);await page.waitForTimeout(300);
 assert.equal(await page.locator('.flow-photo').count(),1);
 assert.equal(await page.locator('#invoiceNo').getAttribute('placeholder'),'SP2609/001');
 }
 // Route owner is unchanged; exercise visible navigation on desktop, menu on mobile.
 if(width<600)await page.locator('#flowMenu').click();
 await page.locator('#flowNavigation [data-flow-route="kb"]').click();
 await page.waitForSelector('#spcShell');
 assert.ok((await page.locator('#spcShell').innerText()).includes('QA Customer'));
 await page.waitForTimeout(800);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 assert.ok(overflow<=1,'Customer workspace overflows '+overflow);
 await page.screenshot({path:path.join(root,'qa-artifacts/restored-customers-'+width+'.png')});
 if(width<600)await page.locator('#flowMenu').click();
 await page.locator('#flowNavigation [data-flow-route="tools"]').click();
 await page.waitForSelector('#v41ToolSheet');
 assert.ok((await page.locator('#v41ToolSheet').innerText()).includes('分期'));
 await page.keyboard.press('Escape');await page.waitForSelector('#v41ToolSheet',{state:'detached'});
 await page.evaluate(()=>v2go('t1'));await page.waitForSelector('#invoiceNo');
 assert.equal(await page.locator('#companyCard').count(),0);
 if(await page.locator('#wizardToggle').getAttribute('aria-pressed')==='true')await page.locator('#wizardToggle').click();
 await page.locator('#custCard').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.waitForSelector('#custName',{state:'visible',timeout:5000});
 assert.ok(await page.locator('#custName').isVisible());
 await page.screenshot({path:path.join(root,'qa-artifacts/restored-ag-'+width+'.png')});
 await page.evaluate(()=>v2go('home'));await page.waitForSelector('.flow-photo');
 await page.waitForTimeout(1500);
 await page.waitForSelector('#v41Dashboard h1',{state:'visible'});
 assert.ok(await page.locator('#v41Dashboard h1').evaluate(el=>{let n=el;while(n){if(Number(getComputedStyle(n).opacity)<.9)return false;n=n.parentElement;}return true;}),'Homepage remains transparent after route animation');
 await page.screenshot({path:path.join(root,'qa-artifacts/restored-home-'+width+'.png')});
 assert.deepEqual(errors,[]);
 const card=await context.newPage();await card.goto(origin+'/instalment/?lang=en');
 await card.locator('#amount').fill('12000');
 const choices=await card.locator('#bank option').evaluateAll(nodes=>nodes.map(n=>({v:n.value,t:n.textContent})));
 const custom=choices.find(c=>/custom/i.test(c.t));assert.ok(custom);
 await card.locator('#bank').selectOption(custom.v);await card.locator('#custom-months').fill('12');await card.locator('#custom-rate').fill('0');
 assert.equal((await card.locator('#monthly').innerText()).replaceAll(',',''),'1000');
 results.push({width,errors,overflow,home:true,customers:true,tools:true,agreement:true,instalment:true});await context.close();
 }}finally{await browser.close();}
 fs.writeFileSync(path.join(root,'qa-artifacts/restored-shell-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
