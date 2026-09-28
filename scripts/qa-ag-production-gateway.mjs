// Explicit production smoke: synthetic equipment only; no policy/customer writes.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
assert.equal(process.env.AG_QA_PRODUCTION,'1','Production opt-in required');
const endpoint='https://spower-ai-gateway.weiqianchan33.workers.dev';
const origin='https://spower-internal.pages.dev';
async function call(path,options={}){
  const response=await fetch(endpoint+path,{...options,headers:{Origin:origin,...options.headers},signal:AbortSignal.timeout(40000)});
  return {status:response.status,cors:response.headers.get('access-control-allow-origin'),body:await response.json()};
}
const report={environment:'production',synthetic:true,startedAt:new Date().toISOString()};
try {
  report.status=await call('/api/ai/status?feature=ag_extract');
  assert.equal(report.status.status,200);assert.equal(report.status.cors,origin);assert.equal(report.status.body.state,'ready');
  report.anonymousAdmin=await call('/api/ai/admin/usage');assert.equal(report.anonymousAdmin.status,403);
  report.invalidOrigin=await call('/api/ai/extract',{method:'POST',headers:{Origin:'https://example.invalid'}});assert.equal(report.invalidOrigin.status,403);
  report.extraction=await call('/api/ai/extract',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({language:'en',consent:true,text:'LONGI 655W 22 PCS, 14.41 kWp\nDEYE Hybrid Inverter\nModel: SUN-12K-SG05LP3-EU-SM2\nDyness 16.076KW\nModel: PowerBrick Plus (LV) x 2 unit'})});
  assert.equal(report.extraction.status,200);assert.ok(report.extraction.body.fields.length>0);assert.equal(report.extraction.body.requiresHumanReview,true);
  console.log('PASS production gateway: CORS, public status, anonymous admin denied, foreign origin denied, one real synthetic extraction requiring human review');
} finally {
  mkdirSync('qa-artifacts/phase3',{recursive:true});
  writeFileSync('qa-artifacts/phase3/production-gateway.json',JSON.stringify(report,null,2));
}
