import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {verifyPackage,verifyFreshPackage} from './check-site-release.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
async function fixture(t){const root=await fs.mkdtemp(path.join(os.tmpdir(),'ag-guard-'));t.after(()=>fs.rm(root,{recursive:true,force:true}));await fs.writeFile(path.join(root,'index.html'),'current');await fs.writeFile(path.join(root,'stats.js'),'protected');await fs.writeFile(path.join(root,'_headers'),'secure');return {root,baseline:{id:'baseline',files:[{path:'index.html',sha256:sha('current')},{path:'stats.js',sha256:sha('protected')},{path:'_headers',sha256:sha('secure')}]},allowlist:['index.html'],canonicalId:'baseline'};}
test('only explicitly approved edits pass',async t=>{const f=await fixture(t);await fs.writeFile(path.join(f.root,'index.html'),'new');assert.deepEqual((await verifyPackage(f)).changed,['index.html']);});
test('missing protected statistics blocks release',async t=>{const f=await fixture(t);await fs.unlink(path.join(f.root,'stats.js'));await assert.rejects(verifyPackage(f),/missing/i);});
test('protected file edits block release',async t=>{const f=await fixture(t);await fs.writeFile(path.join(f.root,'stats.js'),'old');await assert.rejects(verifyPackage(f),/protected/i);});
test('unapproved added files block release',async t=>{const f=await fixture(t);await fs.writeFile(path.join(f.root,'secret.txt'),'not public');await assert.rejects(verifyPackage(f),/unapproved/i);});
test('deployment drift blocks promotion',async t=>{const f=await fixture(t);f.canonicalId='other';await assert.rejects(verifyPackage(f),/baseline moved/i);});
test('path traversal is rejected',async t=>{const f=await fixture(t);f.allowlist.push('../outside');await assert.rejects(verifyPackage(f),/unsafe/i);});
test('changed headers require explicit approval',async t=>{const f=await fixture(t);await fs.writeFile(path.join(f.root,'_headers'),'open');await assert.rejects(verifyPackage(f),/protected/i);});
test('fresh release validation detects deployment changed during verification',async t=>{const f=await fixture(t);let reads=0;await assert.rejects(verifyFreshPackage({...f,readCanonical:async()=>++reads===1?'baseline':'concurrent'}),/baseline moved/i);assert.equal(reads,2);});
