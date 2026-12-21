import test from 'node:test';
import assert from 'node:assert/strict';
import { createPrivateAgHistory, encodeSnapshot, decodeSnapshot } from '../ag-beta/agreement/ag-cloud-core.mjs';

const snapshot={format:'spower-ag-beta',version:1,template:'2026-09-03',templateRevision:'2026-11-12',data:{custName:'DEMO CUSTOMER',systemType:'hybrid'},changes:{}};
const uidA='fixtureOwnerA',uidB='fixtureOwnerB';
function rig(){
 let listener;const rows=new Map();const calls=[];
 let delay=null;
 const change=uid=>listener(uid);
 const port={subscribe(fn){listener=fn;fn(null);return()=>{}}, async create(uid,row){
 calls.push(['create',uid]);const id='newRecord00000000';rows.set(uid+'/'+id,{...row,id,updatedAt:1700000000000});
 return id;
 },async list(uid){calls.push(['list',uid]);if(delay)await delay;return [...rows].filter(([key])=>key.startsWith(uid+'/')).map(([,r])=>({id:r.id,name:r.name,updatedAt:r.updatedAt}));},
 async read(uid,id){calls.push(['read',uid]);return rows.get(uid+'/'+id)??null;}};
 return {c:createPrivateAgHistory(port),change,calls,rows,pause(){let finish;delay=new Promise(ok=>finish=ok);return finish}};
}
test('guest room makes zero private calls, local/export independent',async()=>{
 const {c,calls}=rig();assert.equal(c.uid,null);await assert.rejects(c.list(),/AUTH_REQUIRED/);await assert.rejects(c.save('test',snapshot),/AUTH_REQUIRED/);assert.deepEqual(calls,[]);
});
test('named snapshots are explicit and separate per UID; missing direct lookup does not cross owners',async()=>{
 const {c,change,calls}=rig();change(uidA);assert.deepEqual(calls,[]);
 const id=await c.save('  First draft  ',snapshot);assert.equal((await c.list())[0].name,'First draft');
 assert.equal((await c.open(id)).data.custName,'DEMO CUSTOMER');
 change(uidB);assert.deepEqual(await c.list(),[]);await assert.rejects(c.open(id),/RECORD_NOT_FOUND/);
 assert.equal((await c.save('B draft',snapshot)),id);
 assert.equal((await c.list())[0].name,'B draft');
 change(uidA);assert.equal((await c.list())[0].name,'First draft');
});
test('stale results cannot return after sign-out then re-login with the same account',async()=>{
 const {c,change,pause}=rig();change(uidA);const release=pause();const pending=c.list();
 change(null);change(uidA);release();await assert.rejects(pending,/ACCOUNT_CHANGED/);
});
test('snapshot strips non-ag fields and rejects unexpected attachment/oversize/foreign version',()=>{
 const encoded=encodeSnapshot({...snapshot,attachment:'file:test',data:{...snapshot.data,secretBlob:'data:image/png;base64,abc',signature:'example'}});
 assert.equal(decodeSnapshot(encoded).data.custName,'DEMO CUSTOMER');
 assert.ok(!encoded.includes('signature')&&!encoded.includes('secretBlob')&&!encoded.includes('attachment'));
 assert.throws(()=>encodeSnapshot({...snapshot,data:{...snapshot.data,address:'x'.repeat(10001)}}),/INVALID_SNAPSHOT/);
 assert.throws(()=>encodeSnapshot({...snapshot,version:2}),/INVALID_SNAPSHOT/);
 assert.throws(()=>encodeSnapshot({...snapshot,data:{...snapshot.data,address:'data:image/png;base64,abc'}}),/INVALID_SNAPSHOT/);
 assert.throws(()=>encodeSnapshot({...snapshot,changes:{__proto__:null,foo:'x'.repeat(10001)}}),/INVALID_SNAPSHOT/);
});
test('no records on login by itself; name is validated before any write; malformed IDs rejected',async()=>{
 const {c,calls,change}=rig();change(uidA);
 await assert.rejects(c.save('  ',snapshot),/INVALID_NAME/);
 await assert.rejects(c.open('../bad'),/INVALID_ID/);
 assert.deepEqual(calls,[]);
});
