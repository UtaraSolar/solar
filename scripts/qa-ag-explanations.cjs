const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.AG_QA_BROWSER});
 try{for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto((process.env.AG_QA_BASE||'https://68c284b5.spower-internal.pages.dev')+'/agreement/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('#clauseSection').options.length>10);
  await page.locator('#clauseExplanations').click();
  const dialog=page.locator('#clauseExplanationDialog');
  await dialog.locator('summary').filter({hasText:/2\s*\.\s*PAYMENT/}).click();
  await dialog.locator('summary').filter({hasText:/3\s*\.\s*CANCELLATION/}).click();
  assert.equal(await dialog.locator('details[open]').count(),2);
  assert.equal(await dialog.locator('details[open] h3').count(),6);
  assert.match(await dialog.innerText(),/条款含义/);
  assert.equal((await dialog.innerText()).split('依据公司 03.09.2026').length-1,1);
  await page.locator('#explainEnglish').click();
  assert.equal(await dialog.locator('details[open]').count(),2);
  assert.match(await dialog.innerText(),/What Sales should check/);
  assert.doesNotMatch(await dialog.innerText(),/条款含义/);
  await page.locator('#explainChinese').click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await dialog.evaluate(e=>e.scrollWidth>e.clientWidth),false);
  await page.screenshot({path:'output/explanations-'+width+'.png'});
  await dialog.getByRole('button',{name:'关闭',exact:true}).click();
  await dialog.waitFor({state:'detached'});
  assert.deepEqual(errors,[]);await page.close();console.log('PASS explanation dialog',width);
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
