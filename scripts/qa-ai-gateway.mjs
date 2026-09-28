import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { firebaseAuthenticator } from '../ai-service/firebase-auth.mjs';
import { createGateway } from '../ai-service/worker.mjs';
import { QuotaStore } from '../ai-service/quota.mjs';
import { reviewInput, reviewOutput, MODEL, RESERVED_UNITS } from '../ai-service/review.mjs';
const now = Date.parse('2026-09-25T10:00:00Z'), seconds = now / 1000;
const baseClaims = { aud: 'spower-crm', iss: 'https://securetoken.google.com/spower-crm', sub: 'qa-user', exp: seconds+3600, iat: seconds-10, auth_time: seconds-100 };
const encode = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (claims = {}, header = {}) => encode({ alg:'RS256',kid:'test-key',...header }) + '.' + encode({ ...baseClaims,...claims }) + '.invalid-signature';
const reqAuth = text => new Request('https://test/', { headers: { authorization:'Bearer '+text } });
let count = 0;
async function check(name, fn) { await fn(); count++; console.log('PASS',name); }

await check('untrusted JWT claims cannot bypass Google signature validation', async () => {
  let calls = 0;
  const auth = firebaseAuthenticator({ projectId:'spower-crm', webApiKey:'qa-public-key', now:()=>now,
    fetcher:async () => { calls++; return new Response('{}',{status:400}); } });
  assert.equal(await auth(reqAuth(token())),null); assert.equal(calls,1);
  for (const claims of [{aud:'wrong'},{iss:'wrong'},{exp:seconds},{iat:seconds+1},{auth_time:seconds+1},{sub:'../admins/other'}]) assert.equal(await auth(reqAuth(token(claims))),null);
  assert.equal(await auth(reqAuth(token({}, {alg:'none'}))),null); assert.equal(calls,1);
});
await check('live-role adapter ignores browser role and rejects disabled/revoked identities', async () => {
  for (const condition of ['staff','super','inactive','disabled','revoked','uid-mismatch','admin-malformed']) {
    const auth = firebaseAuthenticator({ projectId:'spower-crm', webApiKey:'qa-public-key', now:()=>now,
      fetcher:async (url, init) => {
        assert.equal(init.redirect,'manual'); // workerd rejects redirect:error.
        if (url.includes('accounts:lookup')) { assert.equal(init.method,'POST'); return Response.json({users:[{localId:condition==='uid-mismatch'?'other':'qa-user',disabled:condition==='disabled',validSince:condition==='revoked'?String(seconds):'0'}]}); }
        assert.ok(init.headers.Authorization.startsWith('Bearer '));
        if (url.includes('/users/')) return Response.json({fields:{active:{booleanValue:condition!=='inactive'}}});
        if (condition==='super') return Response.json({name:'projects/spower-crm/databases/(default)/documents/admins/qa-user'});
        return condition==='admin-malformed' ? Response.json({}) : new Response('{}',{status:404});
      } });
    const identity = await auth(reqAuth(token({superAdmin:true,role:'super'})));
    if (['inactive','disabled','revoked','uid-mismatch'].includes(condition)) assert.equal(identity,null);
    else assert.deepEqual(identity,{uid:'qa-user',active:true,superAdmin:condition==='super'});
  }
});
await check('auth/role service outages are errors, not anonymous or elevated access', async () => {
  const auth = firebaseAuthenticator({projectId:'spower-crm',webApiKey:'qa-public-key',now:()=>now,fetcher:async()=>new Response('{}',{status:503})});
  await assert.rejects(auth(reqAuth(token())));
  for (const stage of ['identity','role']) {
    let calls=0;
    const redirectAuth=firebaseAuthenticator({projectId:'spower-crm',webApiKey:'qa-public-key',now:()=>now,fetcher:async(_url,init)=>{
      calls++; assert.equal(init.redirect,'manual');
      if(stage==='role'&&calls===1)return Response.json({users:[{localId:'qa-user'}]});
      return new Response('',{status:302,headers:{location:'https://untrusted.example/'}});
    }});
    await assert.rejects(redirectAuth(reqAuth(token())),e=>e.supportCode===stage+'_http_302');
    assert.equal(calls,stage==='identity'?1:2);
  }
});
await check('equipment schema rejects customer fields, NRIC and oversized data', async () => {
  for (const value of [{custName:'QA CUSTOMER'}, {panelModel:'900101-01-0001'},{panelModel:'name@example.com'}, {panelModel:'x'.repeat(181)}, {}]) assert.throws(()=>reviewInput(value));
  assert.equal(reviewInput({panelModel:'LONGi 655W'}).batteryModel,'');
  assert.throws(()=>reviewOutput({response:'not-json'}));
  assert.throws(()=>reviewOutput({response:{findings:[{field:'price',note:'Change price'}]}}));
  assert.deepEqual(reviewOutput({response:{findings:[{field:'batteryModel',note:'Verify battery'}]}},{batteryModel:''}).findings,[]);
});

const raw = new DatabaseSync(':memory:');
raw.exec(await readFile(new URL('../ai-service/migrations/0001_quota.sql',import.meta.url),'utf8'));
raw.exec(await readFile(new URL('../ai-service/migrations/0002_extract.sql',import.meta.url),'utf8'));
const db = {
  withSession(){return this;}, prepare(sql){let args=[]; const s={bind(...v){args=v;return s;},execute(){return{results:raw.prepare(sql).all(...args).map(row=>({...row}))};},async all(){return s.execute();},async first(){return s.execute().results[0]||null;}};return s;},
  async batch(statements){raw.exec('BEGIN');try{const result=statements.map(s=>s.execute());raw.exec('COMMIT');return result;}catch(e){raw.exec('ROLLBACK');throw e;}},
};
let modelCalls=0, fault=null, identity=null;
const env={DB:db,AI:{async run(model, payload){modelCalls++;assert.equal(model,MODEL);assert.equal(payload.max_tokens,512);if(fault)throw fault;return{response:'{"findings":[]}'};}},
  CLIENT_HASH_SECRET:'local-test-secret-not-for-deployment-0123456789',FREE_PLAN_CONFIRMED:'true',AI_ENABLED:'true',
  DAILY_UNITS:'2000',DAILY_REQUESTS:'8',CLIENT_PER_MINUTE:'2',CLIENT_PER_DAY:'6',ALLOWED_ORIGINS:'https://test'};
const config={freePlanConfirmed:true,dailyUnits:2000,dailyRequests:8,clientPerMinute:2,clientPerDay:6};
const store=new QuotaStore(db,config), handle=createGateway({authenticate:async()=>identity,now:()=>now});
const goodBody={consent:true,language:'en',equipment:{panelModel:'QA 655W',inverterModel:'QA 8kW'}};
const req=(options={})=>new Request('https://gateway/api/ai/review',{method:'POST',headers:{origin:'https://test','content-type':'application/json','CF-Connecting-IP':'192.0.2.1','Idempotency-Key':options.id||crypto.randomUUID(),...options.headers},body:JSON.stringify(options.body||goodBody)});
try {
 await check('public call works only after consent, valid shape, origin and edge IP',async()=>{
  for(const options of [{body:{...goodBody,consent:false}},{headers:{origin:'https://evil'}},{headers:{'CF-Connecting-IP':''}},{body:{...goodBody,units:1}},{body:{...goodBody,equipment:{custName:'QA'}}}]) assert.notEqual((await handle(req(options),env)).status,200);
  assert.equal(modelCalls,0);
  const response=await handle(req(),env);assert.equal(response.status,200);assert.equal((await response.json()).requiresHumanReview,true);assert.equal(modelCalls,1);
 });
 await check('replays and rate limits never call the AI twice',async()=>{
  const id=crypto.randomUUID();assert.equal((await handle(req({id}),env)).status,200);
  assert.equal((await (await handle(req({id}),env)).json()).state,'duplicate');
  assert.equal((await (await handle(req(),env)).json()).state,'rate_limited');assert.equal(modelCalls,2);
 });
 await check('no-login default can be switched to staff-only at the backend',async()=>{
  await store.setPolicy({paused:false,requireLogin:true},'qa-super',now);
  assert.equal((await (await handle(req(),env)).json()).state,'login_required');assert.equal(modelCalls,2);
  identity={uid:'staff',active:true,superAdmin:false};
  const response=await handle(req({headers:{'CF-Connecting-IP':'192.0.2.2'}}),env);assert.equal(response.status,200);
 });
 await check('maintenance and invalid identity never spend quota',async()=>{
  await store.setPolicy({paused:true,requireLogin:false},'qa-super',now);const before=modelCalls;
  assert.equal((await (await handle(req(),env)).json()).state,'maintenance');assert.equal(modelCalls,before);
  identity=null;assert.equal((await handle(req({headers:{authorization:'Bearer invalid'}}),env)).status,401);
 });
 await check('quota exhaustion stops other tools without paid fallback or retry',async()=>{
  await store.setPolicy({paused:false,requireLogin:false},'qa-super',now);fault=new Error('3036: Daily free allocation exhausted');
  const before=modelCalls;assert.equal((await (await handle(req({headers:{'CF-Connecting-IP':'192.0.2.3'}}),env)).json()).state,'quota_exhausted');
  assert.equal((await (await handle(req({headers:{'CF-Connecting-IP':'192.0.2.4'}}),env)).json()).state,'quota_exhausted');assert.equal(modelCalls,before+1);
 });
 await check('stored metadata contains no IP, equipment, document or bearer token',async()=>{
  const rows=await db.prepare('SELECT * FROM ai_requests').all();const text=JSON.stringify(rows);
  assert.ok(!/192\.0\.2|655W|8kW|Bearer|CUSTOMER/.test(text));
  assert.equal(rows.results.reduce((sum,row)=>sum+row.reserved_units,0),modelCalls*RESERVED_UNITS);
 });
 await check('status stops offering a review when remaining budget cannot fit one call',async()=>{
  const sized=new QuotaStore(db,{...config,minimumRequestUnits:RESERVED_UNITS});
  const snapshot=await store.snapshot(now);snapshot.providerExhausted=false;snapshot.usage.requests=5;
  snapshot.usage.reservedUnits=1700;assert.equal(sized.state(snapshot,true),'site_limit');
  snapshot.usage.reservedUnits=1600;assert.equal(sized.state(snapshot,true),'ready');
 });
 console.log(JSON.stringify({passed:count,modelCallsMocked:modelCalls,cloudAICalls:0}));
}finally{raw.close();}
