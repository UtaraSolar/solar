// Explicit staging-only smoke test. Synthetic equipment, one inference, policy restored.
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const endpoint='https://spower-ai-gateway-staging.weiqianchan33.workers.dev';
const origin='http://127.0.0.1:18743';
const args=['ai-service/node_modules/wrangler/bin/wrangler.js','d1','execute','spower-ai-quota-staging','--config','ai-service/wrangler.jsonc','--env','staging','--remote','--json','--command'];
function sql(command){return JSON.parse(execFileSync(process.execPath,[...args,command],{encoding:'utf8',timeout:60000}));}
async function request(path,options={}){const r=await fetch(endpoint+path,{...options,headers:{Origin:origin,'Content-Type':'application/json',...options.headers},signal:AbortSignal.timeout(40000)});return {status:r.status,body:await r.json()};}
const report={environment:'staging',synthetic:true,inferenceAttempts:0};
const before=sql('SELECT paused,require_login,extract_enabled FROM ai_policy WHERE id=1')[0].results[0];
assert.deepEqual(before,{paused:0,require_login:0,extract_enabled:0});
try{
 report.disabled=await request('/api/ai/status?feature=ag_extract');assert.equal(report.disabled.body.state,'maintenance');
 report.anonymousPolicy=await request('/api/ai/admin/policy',{method:'PUT',body:JSON.stringify({paused:false,requireLogin:false,extractEnabled:true})});assert.equal(report.anonymousPolicy.status,403);
 sql('UPDATE ai_policy SET extract_enabled=1 WHERE id=1');
 report.ready=await request('/api/ai/status?feature=ag_extract');assert.equal(report.ready.body.state,'ready');
 report.inferenceAttempts++;
 report.extraction=await request('/api/ai/extract',{method:'POST',headers:{'Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({language:'en',consent:true,text:'LONGI 655W 22 PCS, 14.41 kWp\nDEYE Hybrid Inverter\nModel: SUN-12K-SG05LP3-EU-SM2\nDyness 16.076KW\nModel: PowerBrick Plus (LV) x 2 unit'})});
 assert.equal(report.extraction.status,200);assert.ok(report.extraction.body.fields.length>0);assert.equal(report.extraction.body.requiresHumanReview,true);
}finally{
 sql('UPDATE ai_policy SET extract_enabled=0 WHERE id=1');
 report.restored=await request('/api/ai/status?feature=ag_extract');
 report.metadata=sql("SELECT feature,state,count(*) AS requests,sum(reserved_units) AS reserved_units FROM ai_requests WHERE day=date('now') GROUP BY feature,state")[0].results;
 mkdirSync('qa-artifacts/phase3',{recursive:true});writeFileSync('qa-artifacts/phase3/live-ai.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 assert.equal(report.restored.body.state,'maintenance');
}
