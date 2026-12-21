import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Explicitly refuse any host except this isolated local Firestore emulator.
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:18080'){
 throw Error('Use tests/firebase.ag-cloud-emulator.json on 127.0.0.1:18080 with the demo project only.');
}
const {initializeTestEnvironment,assertSucceeds,assertFails}=await import('@firebase/rules-unit-testing');
const f=await import('firebase/firestore');
test('private records require verified Google ownership even on direct and queried access',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-spower-ag-private-history',firestore:{
  host:'127.0.0.1',port:18080,rules:readFileSync(new URL('./ag-cloud.firestore.rules',import.meta.url),'utf8')
 }});
 const claims={email_verified:true,firebase:{sign_in_provider:'google.com'}};
 const owner=env.authenticatedContext('ownerA',claims).firestore();
 const other=env.authenticatedContext('ownerB',claims).firestore();
 const anon=env.unauthenticatedContext().firestore();
 const unverified=env.authenticatedContext('ownerA',{...claims,email_verified:false}).firestore();
 const nonGoogle=env.authenticatedContext('ownerA',{...claims,firebase:{sign_in_provider:'password'}}).firestore();
 const key='ag_fixture_record01';
 const records=(db,uid='ownerA')=>f.collection(db,'agPrivateHistory',uid,'records');
 const refs=(db,uid='ownerA',id=key)=>{
  const meta=f.doc(records(db,uid),id);return [meta,f.doc(meta,'private','content')];
 };
 const write=(db,uid,id,extra={})=>{
  const [meta,content]=refs(db,uid,id),batch=f.writeBatch(db);
  batch.set(meta,{version:1,name:'Synthetic draft',updatedAt:f.serverTimestamp()}); 
  batch.set(content,{payload:'{"synthetic":true}',...extra});return batch.commit();
 };
 try{
  await assertSucceeds(write(owner,'ownerA',key));
  const [meta,body]=refs(owner);
  assert.equal((await assertSucceeds(f.getDoc(meta))).data().name,'Synthetic draft');
  assert.equal((await assertSucceeds(f.getDoc(body))).data().payload,'{"synthetic":true}');
  const page=db=>f.query(records(db),f.orderBy('updatedAt','desc'),f.limit(30));
  for(const db of [other,anon,unverified,nonGoogle]){
   const [foreignMeta,foreignBody]=refs(db);
   await assertFails(f.getDoc(foreignMeta));await assertFails(f.getDoc(foreignBody));await assertFails(f.getDocs(page(db)));
   await assertFails(write(db,'ownerA','ag_fixture_disallowed'));
  }
  assert.equal((await assertSucceeds(f.getDocs(page(owner)))).size,1);
  await assertFails(f.getDocs(records(owner)));
  await assertFails(write(owner,'ownerB','ag_fixture_disallowed'));
  await assertFails(write(owner,'ownerA','ag_fixture_extra0001',{extra:true}));
  await assertFails(write(owner,'ownerA','ag_fixture_toolong01',{payload:'x'.repeat(150001)}));
  await assertFails(f.setDoc(refs(owner,'ownerA','ag_fixture_partial1')[0],{version:1,name:'Partial',updatedAt:f.serverTimestamp()}));
  await assertFails(f.updateDoc(meta,{name:'Unsafe update'}));await assertFails(f.deleteDoc(body));
 }finally{await env.cleanup();}
});
