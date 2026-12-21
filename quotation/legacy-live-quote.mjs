const KEY='spower-quotation-web-v1',CONSENT='spower-quote-live-consent-v1',PATH=/^\/quotation\/?$/;
export const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
const enc=new TextEncoder();
const makeMetadata=r=>({id:r.id,createdAt:r.createdAt,updatedAt:r.updatedAt??r.createdAt,revision:r.revision??1});
export function attachLegacyQuoteLive({win=window,auth,ownerUid,putVerified,status=()=>{}}){
 if(!ownerUid||win.location.origin!=='https://spower-internal.pages.dev'||!PATH.test(win.location.pathname))throw Error('scope');
 const doc=win.document,storage=win.localStorage;let generation=0,timer,poll,busy=false,queued=false,disposed=false,lastRaw=null;
 const verified=new Set();
 const active=()=>!disposed&&auth.currentUser?.uid===ownerUid&&storage.getItem(CONSENT)===ownerUid&&doc.visibilityState==='visible';
 function invalidate(){generation++;queued=false;lastRaw=null;verified.clear();win.clearTimeout(timer);}
 function schedule(){try{if(!active())return;queued=true;win.clearTimeout(timer);timer=win.setTimeout(flush,150);}catch{status('paused');}}
 async function flush(){
  if(busy)return;busy=true;
  try{
   while(queued&&active()){
    queued=false;const gen=generation;
    const raw=storage.getItem(KEY)||'{}';if(raw===lastRaw)continue;
    const parsed=JSON.parse(raw);const rows=Array.isArray(parsed?.quotes)?parsed.quotes.slice(0,20):[];
    let incomplete=false;
    for(const r of rows){
     if(gen!==generation||!active())return;
     if(!r||typeof r.id!=='string'||!r.id||r.id.length>128||typeof r.createdAt!=='string'||r.createdAt.length>64||!r.snapshot||typeof r.snapshot!=='object'||Array.isArray(r.snapshot)){incomplete=true;continue;}
     const meta=makeMetadata(r);
     if(typeof meta.updatedAt!=='string'||meta.updatedAt.length>64||!Number.isSafeInteger(meta.revision)||meta.revision<1){incomplete=true;continue;}
     const payload=canonical({...meta,snapshot:r.snapshot});
     if(enc.encode(payload).length>250*1024){incomplete=true;continue;}
     const hash=Array.from(new Uint8Array(await win.crypto.subtle.digest('SHA-256',enc.encode(payload))),x=>x.toString(16).padStart(2,'0')).join('');
     if(gen!==generation||!active())return;
     if(verified.has(hash))continue;
     const ack=await putVerified({uid:ownerUid,hash,record:{version:1,...meta,payload},isActive:()=>gen===generation&&active()});
     if(gen!==generation||!active())return;
     if(ack?.verified!==true||ack.hash!==hash)throw Error('unverified');
     verified.add(hash);if(verified.size>200)verified.delete(verified.values().next().value);
    }
    lastRaw=raw;status(incomplete?'partial':'synced');
   }
  }catch{status('paused');}finally{busy=false;if(queued)schedule();}
 }
 function onStorage(e){if(e.storageArea&&e.storageArea!==storage)return;if(e.key===CONSENT||e.key===null){invalidate();schedule();}else if(e.key===KEY)schedule();}
 function onVisibility(){if(doc.visibilityState!=='visible')invalidate();else schedule();}
 const unsub=auth.subscribe(()=>{invalidate();schedule();});
 win.addEventListener('spower-quote-saved',schedule);
 win.addEventListener('storage',onStorage);
 doc.addEventListener('visibilitychange',onVisibility);
 poll=win.setInterval(schedule,10000);
 return {
  enable(){if(disposed||auth.currentUser?.uid!==ownerUid)throw Error('auth');storage.setItem(CONSENT,ownerUid);invalidate();schedule();},
  revoke(){invalidate();if(storage.getItem(CONSENT)===ownerUid)storage.removeItem(CONSENT);status('paused');},
  close(){disposed=true;invalidate();win.clearInterval(poll);unsub();win.removeEventListener('spower-quote-saved',schedule);win.removeEventListener('storage',onStorage);doc.removeEventListener('visibilitychange',onVisibility);}
 };
}

