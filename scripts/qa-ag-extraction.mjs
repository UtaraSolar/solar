import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import {extractInput,extractOutput,EXTRACT_TOKENS,EXTRACT_UNITS} from '../ai-service/extract.mjs';
import {createGateway} from '../ai-service/worker.mjs';
import {QuotaStore} from '../ai-service/quota.mjs';
let passed=0;const check=async(name,fn)=>{await fn();passed++;console.log('PASS',name);};
const context={window:{}};for(const file of ['ag-core.js','agreement/commercial.js','agreement/import-model.js']){vm.runInNewContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),context);Object.assign(context,context.window);}
const imp=context.window.AGImportModel;
await check('duplicate customer values need an explicit choice',()=>{const p=imp.parse('Name: FIRST TEST\nName: SECOND TEST');assert.equal(p.fields.custName,undefined);assert.equal(p.conflicts.custName.length,2);});
await check('source units and quantities compare without silently changing capacity',()=>{assert.equal(imp.equal('batteryQty','2','2 UNIT'),true);assert.equal(imp.equal('sysSize','9.915','9.92'),false);assert.equal(imp.equal('panelQty','12','2'),false);});
await check('equipment excerpt omits identity, address, contact and price',()=>{const text=imp.equipmentExcerpt('Name: QA CUSTOMER\nNRIC: 900101-01-0001\nEmail: qa@example.invalid\nAddress: 10 Road\nLongi 655W 22 PCS RM 45000\nDEYE Hybrid Inverter\nModel:\nSUN-12K-SG05LP3-EU-SM2');assert.ok(!/QA CUSTOMER|900101|example|Road|45000/.test(text));assert.match(text,/SUN-12K/);});
await check('schema rejects PII, oversize and inferred numbers',()=>{
 assert.match(imp.equipmentExcerpt('DEYE Hybrid Inverter\nModel: DEYE HYBRID\nSUN-12K-SG05LP3-EU-SM2'),/SUN-12K/);
 for(const x of ['Name: QA CUSTOMER','qa@example.invalid','900101-01-0001','RM 45000','a'.repeat(3501)])assert.throws(()=>extractInput(x));
 const wrap=fields=>({response:JSON.stringify({fields})});
 assert.throws(()=>extractOutput(wrap([{field:'panelQty',value:'2 PCS',evidence:'12 PCS'}]),'12 PCS'));
 assert.throws(()=>extractOutput(wrap([{field:'sysPrice',value:'45000',evidence:'45000'}]),'45000'));
 assert.throws(()=>extractOutput(wrap([{field:'panelModel',value:'LONGI 660W',evidence:'LONGI 655W'}]),'LONGI 655W'));
 assert.throws(()=>extractOutput(wrap([{field:'panelQty',value:'22 PCS',evidence:'22 PCS'}]),'20 PCS'));
 assert.equal(extractOutput(wrap([{field:'panelQty',value:'22 PCS',evidence:'LONGI 655W 22 PCS'}]),'LONGI 655W 22 PCS').fields[0].value,'22 PCS');
 const recovered=extractOutput(wrap([{field:'panelModel',value:'LONGI 655W',evidence:'longi 655w'},{field:'panelQty',value:'200 PCS',evidence:'22 PCS'}]),'LONGI\n655W 22 PCS');
 assert.equal(recovered.fields[0].evidence,'LONGI\n655W');assert.equal(recovered.fields.length,1);assert.equal(recovered.rejectedFields,1);
 assert.throws(()=>extractOutput(wrap([{field:'panelQty',value:'22 PCS',evidence:'22 PCS'},{field:'panelQty',value:'20 PCS',evidence:'20 PCS'}]),'22 PCS or 20 PCS'));
});
const raw=new DatabaseSync(':memory:');for(const file of ['0001_quota.sql','0002_extract.sql'])raw.exec(fs.readFileSync(new URL('../ai-service/migrations/'+file,import.meta.url),'utf8'));
const db={withSession(){return this;},prepare(sql){let args=[];const s={bind(...v){args=v;return s;},execute(){return{results:raw.prepare(sql).all(...args).map(r=>({...r}))};},async all(){return s.execute();},async first(){return s.execute().results[0]||null;}};return s;},async batch(statements){raw.exec('BEGIN');try{const v=statements.map(s=>s.execute());raw.exec('COMMIT');return v;}catch(e){raw.exec('ROLLBACK');throw e;}}};
const now=Date.parse('2026-09-27T10:00:00Z');let identity=null,calls=0,bad=false;
const env={DB:db,AI:{async run(model,payload){calls++;assert.equal(payload.max_tokens,EXTRACT_TOKENS);if(bad)return{response:'{"fields":[{"field":"panelQty","value":"200 PCS","evidence":"22 PCS"}]}'};return{response:'{"fields":[{"field":"panelQty","value":"22 PCS","evidence":"22 PCS"}]}'};}},CLIENT_HASH_SECRET:'synthetic-only-long-secret-for-local-tests',FREE_PLAN_CONFIRMED:'true',AI_ENABLED:'true',DAILY_UNITS:'2000',DAILY_REQUESTS:'8',CLIENT_PER_MINUTE:'10',CLIENT_PER_DAY:'10',ALLOWED_ORIGINS:'https://qa.invalid'};
const config={freePlanConfirmed:true,dailyUnits:2000,dailyRequests:8,clientPerMinute:10,clientPerDay:10},store=new QuotaStore(db,config),handle=createGateway({authenticate:async()=>identity,now:()=>now});
const req=(url='/api/ai/extract',body={consent:true,language:'en',text:'LONGI 655W 22 PCS'},method='POST')=>new Request('https://worker'+url,{method,headers:{origin:'https://qa.invalid','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.20','Idempotency-Key':crypto.randomUUID()},...(method==='GET'?{}:{body:JSON.stringify(body)})});
try{
 await check('new extraction defaults disabled at server and status',async()=>{assert.equal((await(await handle(req(),env)).json()).state,'maintenance');assert.equal(calls,0);assert.equal((await(await handle(req('/api/ai/status?feature=ag_extract',null,'GET'),env)).json()).state,'maintenance');});
 await check('public and ordinary staff cannot enable extraction',async()=>{for(const user of [null,{uid:'staff',active:true,superAdmin:false}]){identity=user;assert.equal((await handle(req('/api/ai/admin/policy',{paused:false,requireLogin:false,extractEnabled:true},'PUT'),env)).status,403);}assert.equal(calls,0);});
 await check('verified super enables; public extraction requires consent and valid schema',async()=>{identity={uid:'super',active:true,superAdmin:true};assert.equal((await handle(req('/api/ai/admin/policy',{paused:false,requireLogin:false,extractEnabled:true},'PUT'),env)).status,200);identity=null;assert.equal((await handle(req(undefined,{consent:false,language:'en',text:'22 PCS'}),env)).status,400);assert.equal((await handle(req(),env)).status,200);assert.equal(calls,1);});
 await check('login switch blocks anonymous calls; active staff remains permitted',async()=>{await store.setPolicy({paused:false,requireLogin:true},'super',now);assert.equal((await handle(req(),env)).status,401);assert.equal(calls,1);identity={uid:'staff',active:true,superAdmin:false};assert.equal((await handle(req(),env)).status,200);});
 await check('unsupported AI output is rejected and usage is retained',async()=>{bad=true;const result=await handle(req(),env);assert.equal(result.status,503);assert.equal((await result.json()).state,'failed');const stats=await store.adminStats(now);assert.equal(stats.usage.failed,1);assert.equal(stats.usage.reservedUnits,EXTRACT_UNITS*3);});
 await check('shared quota stops extraction before another provider call',async()=>{bad=false;assert.equal((await(await handle(req(),env)).json()).state,'site_limit');assert.equal(calls,3);const stats=await store.adminStats(now);assert.equal(stats.features[0].feature,'ag_extract');assert.ok(!/LONGI|655W|192.0.2|Bearer/.test(JSON.stringify(raw.prepare('SELECT * FROM ai_requests').all())));});
 console.log(JSON.stringify({passed,mockedCalls:calls,realCalls:0}));
}finally{raw.close();}
