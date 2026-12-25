// One person's drafts. `sql` is a Durable Object's SQL storage (or the stand-in used by the tests).
export const LIMITS={body:3_000_000,record:280_000,count:30,ttl:7*864e5};
// Quotation records: kept longer, and large enough for one with a site picture in it.
export const QUOTES={body:3_000_000,record:900_000,count:50,ttl:90*864e5};
const ID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,time=v=>Number.isSafeInteger(v)&&v>0;
const hex=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
export function createDrafts({sql,secret,clock=Date.now,limits=LIMITS}){
 if(typeof secret!=='string'||secret.length<32)throw Error('no key');
 const setup=()=>sql.exec('CREATE TABLE IF NOT EXISTS drafts(id TEXT PRIMARY KEY,saved_at INTEGER NOT NULL,gone INTEGER NOT NULL,iv BLOB,body BLOB)');setup();
 const rows=(q,...a)=>[...sql.exec(q,...a)];let key;
 // A key of its own for every person: the same text never looks the same twice, and one store cannot be read as another.
 const open=owner=>key??=hex(secret+'|'+owner).then(k=>crypto.subtle.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']));
 const aad=(owner,id,at)=>new TextEncoder().encode(owner+'|'+id+'|'+at);
 const sweep=()=>{const old=clock()-limits.ttl;rows('DELETE FROM drafts WHERE saved_at<=?',old);return rows('SELECT COUNT(*) AS n FROM drafts')[0].n};
 /** {have:{id:savedAt}, put:[text], drop:{id:savedAt}} → {drafts:[text], gone:{id:savedAt}, kept:{id:savedAt}} */
 async function sync(owner,input){
  const now=clock(),map=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.entries(o):null,have=map(input?.have),drop=map(input?.drop),put=input?.put;
  if(!have||!drop||!Array.isArray(put)||have.length>200||drop.length>200||put.length>limits.count||[...have,...drop].some(([id,at])=>!ID.test(id)||!time(at)))return{error:'bad_request'};
  const fresh=[];for(const text of put){if(typeof text!=='string'||text.length>limits.record)return{error:'bad_request'};let r;try{r=JSON.parse(text)}catch{return{error:'bad_request'}}if(r?.version!==1||!ID.test(r.id||'')||!ID.test(r.writer||'')||!time(r.savedAt)||!r.snapshot||typeof r.snapshot!=='object')return{error:'bad_request'};/* a device whose clock runs ahead only loses its own draft, not the whole call */ if(now-r.savedAt<limits.ttl&&r.savedAt<=now+3e5)fresh.push([r.id,r.savedAt,text])}
  setup();sweep();const k=await open(owner),at=id=>rows('SELECT saved_at,gone FROM drafts WHERE id=?',id)[0];
  for(const [id,when,text] of fresh){const old=at(id);if(old&&old.saved_at>=when)continue;const iv=crypto.getRandomValues(new Uint8Array(12)),body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(owner,id,when)},k,new TextEncoder().encode(text));rows('INSERT INTO drafts VALUES(?,?,0,?,?) ON CONFLICT(id) DO UPDATE SET saved_at=excluded.saved_at,gone=0,iv=excluded.iv,body=excluded.body',id,when,iv.buffer,body)}
  // Deleting leaves only the id and time, so the other devices know to delete it too.
  for(const [id,when] of drop){const old=at(id);if(old&&!old.gone&&old.saved_at<=when)rows('UPDATE drafts SET gone=1,iv=NULL,body=NULL WHERE id=?',id)}
  rows('UPDATE drafts SET gone=1,iv=NULL,body=NULL WHERE gone=0 AND id NOT IN (SELECT id FROM drafts WHERE gone=0 ORDER BY saved_at DESC LIMIT ?)',limits.count);
  const known=Object.fromEntries([...have,...fresh.map(([id,when])=>[id,when])]),drafts=[],gone={},kept={};
  for(const r of rows('SELECT * FROM drafts ORDER BY saved_at DESC')){if(r.gone){if(known[r.id])gone[r.id]=r.saved_at;continue}kept[r.id]=r.saved_at;if((known[r.id]||0)>=r.saved_at)continue;
   try{drafts.push(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:aad(owner,r.id,r.saved_at)},k,r.body)))}catch{delete kept[r.id]}}
  return{drafts,gone,kept}}
 return{sync,sweep}}
