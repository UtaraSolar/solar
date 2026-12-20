import {version} from './quote-versions.mjs';
const MAX=256*1024, WIDTH=50, enc=new TextEncoder();
const hex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const safeUid=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(value);
const error=code=>new Error(code);
function count(n){if(!Number.isInteger(n)||n<1||n>WIDTH)throw error('INVALID_WINDOW');return n;}
async function canonical(record,hash){
 try{
  if(!hex(hash))throw Error();
  if(typeof record==='string'&&enc.encode(record).length>MAX)throw Error();
  const v=await version(typeof record==='string'?JSON.parse(record):record), payload=JSON.stringify(v.record);
  if(v.key!==hash||(typeof record==='string'&&record!==payload))throw Error();
  return {value:v,payload};
 }catch{throw error('INVALID_QUOTE_VERSION');}
}
function stale(a,b){return !a||!b||a.uid!==b.uid||a.epoch!==b.epoch;}
export function createQuoteLiveCore(authPort,adapter){
 let disposed=false, listeners=new Set(),watches=new Set();
 const cursors=new WeakMap();
 const active=()=>disposed?null:authPort.current();
 const notify=(fn,...args)=>{try{fn?.(...args)}catch{}};
 function scope(uid,isActive=()=>true){
  const captured=active();
  if(!safeUid(uid)||captured?.uid!==uid||typeof isActive!=='function')throw error('SCOPE_LOST');
  const check=()=>{
   let caller=false;try{caller=isActive()===true}catch{}
   if(!caller||stale(captured,active()))throw error('SCOPE_LOST');
  };
  check();return {captured,check};
 }
 const offAuth=authPort.subscribe(()=>{
  for(const w of [...watches])if(stale(w.captured,active()))w.stop('scope_lost');
  for(const fn of listeners){const a=active();notify(fn,a&&Object.freeze({uid:a.uid}));}
 });
 const present=()=>{const a=active();return a?Object.freeze({uid:a.uid}):null;};
 const auth=Object.freeze({
  get currentUser(){return present();},
  subscribe(fn){if(typeof fn!=='function'||disposed)throw error('SCOPE_LOST');listeners.add(fn);notify(fn,present());return()=>listeners.delete(fn);}
 });
 async function verified(hash,row,expected){
  if(!row||Object.keys(row).sort().join(',')!=='createdAt,hash,payload,schema'||row.schema!==1||row.hash!==hash||typeof row.payload!=='string'||!adapter.validTime(row.createdAt)||(expected!==undefined&&row.payload!==expected))throw error('INTEGRITY');
  try{return (await canonical(row.payload,hash)).value}catch{throw error('INTEGRITY');}
 }
 async function putVerified({uid,hash,record,isActive}={}){
  if(typeof isActive!=='function')throw error('SCOPE_LOST');
  const {check}=scope(uid,isActive);
  const {payload}=await canonical(record,hash);check();
  // Firestore retries transaction conflicts. It never updates a previously existing record.
  try{await adapter.putIfAbsent(uid,hash,{schema:1,hash,payload},check);}catch{check();}
  // A failing, racing, or retried create is acknowledged only if the server returns the exact row now.
  check();let row;
  try{row=await adapter.readOne(uid,hash);}catch{check();throw error('SYNC_UNVERIFIED');}
  check();if(!row)throw error('SYNC_UNVERIFIED');
  await verified(hash,row,payload);check();
  return Object.freeze({verified:true,hash});
 }
 async function listPage({uid,count:number=25,cursor}={}){
  const limit=count(number),{captured,check}=scope(uid);let last;
  if(cursor!==undefined){
   if(!cursor||typeof cursor!=='object')throw error('INVALID_CURSOR');
   const meta=cursors.get(cursor);if(!meta||stale(meta.captured,captured))throw error('INVALID_CURSOR');
   last=meta.last;
  }
  let results;try{results=await adapter.page(uid,limit,last);}catch{check();throw error('SYNC_UNVERIFIED');}
  check();if(!results||results.cached||results.pending||!Array.isArray(results.rows)||results.rows.length>limit)throw error('SYNC_UNVERIFIED');
  const rows=await Promise.all(results.rows.map(([hash,row])=>verified(hash,row)));check();
  let next;
  if(results.last&&results.rows.length===limit){next=Object.freeze({});cursors.set(next,{last:results.last,captured});}
  return Object.freeze({rows:Object.freeze(rows),next});
 }
 function watch({uid,count:number=25,onRows,onState}={}){
  const limit=count(number),{captured,check}=scope(uid);
  if(typeof onRows!=='function')throw error('INVALID_WINDOW');
  let live=true,serial=0,stopFeed=()=>{};
  const rec={captured,stop(reason){if(!live)return;live=false;serial++;watches.delete(rec);try{stopFeed()}catch{};if(reason){notify(onRows,[]);notify(onState,reason);}}};
  watches.add(rec);
  try{
   const unsub=adapter.watch(uid,limit,snapshot=>{
    const turn=++serial;if(!live)return;
    try{check();}catch{rec.stop('scope_lost');return;}
    if(!snapshot||snapshot.cached||snapshot.pending){notify(onState,'waiting_for_server');return;}
    if(!Array.isArray(snapshot.rows)||snapshot.rows.length>limit){notify(onRows,[]);notify(onState,'sync_unverified');return;}
    Promise.all(snapshot.rows.map(([hash,row])=>verified(hash,row))).then(rows=>{
     if(!live||turn!==serial)return;
     try{check();}catch{rec.stop('scope_lost');return;}
     notify(onRows,Object.freeze(rows));notify(onState,'verified');
    }).catch(()=>{if(live&&turn===serial){notify(onRows,[]);notify(onState,'integrity_error');}});
   },()=>rec.stop('sync_unverified'));
   stopFeed=typeof unsub==='function'?unsub:()=>{};
   if(!live)stopFeed();
  }catch{rec.stop('sync_unverified');}
  return ()=>rec.stop();
 }
 function dispose(){
  if(disposed)return;
  disposed=true;for(const w of [...watches])w.stop('scope_lost');
  for(const fn of listeners)notify(fn,null);
  listeners.clear();offAuth();
 }
 return Object.freeze({auth,get ownerUid(){return active()?.uid??null;},putVerified,listPage,watch,dispose});
}

