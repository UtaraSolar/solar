
const PREFIX='spower-workshop-beta-ag-visitor-recovery-v2:';
export const RECOVERY={prefix:PREFIX,ttl:7*24*60*60*1000,max:12,debounce:2000};
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const validID=id=>typeof id==='string'&&uuid.test(id);
const map=(obj)=>obj&&typeof obj==='object'&&!Array.isArray(obj);
const format='spower-ag-beta', nativeTemplate='2026-09-03';
// Unsaved work begun on an earlier master stays recoverable; restore() asks before moving it to the current one.
const earlier=['2026-09-03','2026-11-12'];
export function recoverable(input,fields,revision){
 if(!input||input.format!==format||input.version!==1||input.template!==nativeTemplate||(input.templateRevision!==revision&&!earlier.includes(input.templateRevision))||!map(input.data)||!map(input.changes))throw Error('invalid native recovery snapshot');
 const data=Object.create(null),changes=Object.create(null);
 for(const id of fields){const v=input.data[id]??'';if(typeof v!=='string'||v.length>10000)throw Error('recovery field exceeds limit');data[id]=v;}
 if(!['hybrid','string','micro'].includes(data.systemType))throw Error('invalid inverter type');
 for(const [k,v] of Object.entries(input.changes)){if(!/^p\d{1,4}$/.test(k)||typeof v!=='string'||v.length>20000)throw Error('invalid clause edit');changes[k]=v;}
 const snapshot={format,version:1,template:nativeTemplate,templateRevision:input.templateRevision,data,changes};
 if(JSON.stringify(snapshot).length>270000)throw Error('recovery exceeds local limit');
 return snapshot;
}
export function useful(snapshot){
 return Object.keys(snapshot.changes).length>0||Object.entries(snapshot.data).some(([k,v])=>!['agreementTemplateVersion','systemType','apStorageMode','agreeDateIso'].includes(k)&&v.trim().length>0);
}
/** A signed-in colleague's copies live under their own space on this device, apart from visitors and other accounts. */
export const memberPrefix=space=>/^[0-9a-f]{16}$/.test(space||'')?'spower-workshop-ag-member-recovery-v1:'+space+':':null;
// keepNewest: drop the oldest copy when full instead of refusing to save.
export function createRecoveryStore({storage,fields,revision,clock=()=>Date.now(),prefix=PREFIX,max=RECOVERY.max,keepNewest=false}){
 const clean=value=>recoverable(value,fields,revision);
 const readRaw=(raw,id)=>{if(typeof raw!=='string'||raw.length>280000)throw Error('invalid recovery encoding');
  const r=JSON.parse(raw),now=clock();
  if(!r||r.version!==1||r.id!==id||!validID(r.writer)||!Number.isSafeInteger(r.savedAt)||r.savedAt<=0||r.savedAt>now+300000||![0,1,2,3,4].includes(r.step))throw Error('invalid recovery record');
  if(now-r.savedAt>=RECOVERY.ttl)return null;
  return {...r,snapshot:clean(r.snapshot)};
 };
 const key=id=>{if(!validID(id))throw Error('invalid recovery id');return prefix+id};
 function entries(){
  const keys=[];for(let i=0,n=storage.length;i<n;i++){const k=storage.key(i);if(k?.startsWith(prefix)&&validID(k.slice(prefix.length)))keys.push(k)}
  const data=[];let invalid=0;
  for(const k of keys){const raw=storage.getItem(k);if(raw===null)continue;
   try{const v=readRaw(raw,k.slice(prefix.length));if(v)data.push(v);else if(storage.getItem(k)===raw)storage.removeItem(k);}catch{invalid++;}
  }
  return {data:data.sort((a,b)=>b.savedAt-a.savedAt),invalid};
 }
 return {
  list:entries,
  read(id){const raw=storage.getItem(key(id));return raw?readRaw(raw,id):null;},
  // Each editing instance uses its own key. A recover-and-edit forks before
  // writing, so two tabs reading the same former copy cannot overwrite one another.
  put({id,writer,snapshot,step}){
   if(!validID(writer)||![0,1,2,3,4].includes(step))throw Error('invalid writer');
   const k=key(id),old=storage.getItem(k);
   if(old){const known=readRaw(old,id);if(known&&known.writer!==writer)throw Error('another editor owns recovery');}
   else{const kept=entries().data;if(kept.length>=max){if(!keepNewest)throw Error('all recovery slots in use');for(const r of kept.slice(max-1))storage.removeItem(key(r.id));}}
   const item={version:1,id,writer,savedAt:clock(),step,snapshot:clean(snapshot)},raw=JSON.stringify(item);
   storage.setItem(k,raw);
   if(storage.getItem(k)!==raw)throw Error('unable to verify saved recovery');
   return item;
  },
  // A copy made on another device of the same account. The newer one stays; it is checked like any local record.
  adopt(raw){
   const id=JSON.parse(raw)?.id,k=key(id),r=readRaw(raw,id);if(!r)return false;
   let old=null;try{old=readRaw(storage.getItem(k)??'',id);}catch{}
   if(old&&old.savedAt>=r.savedAt)return false;
   if(!old)for(const x of entries().data.slice(max-1)){if(x.savedAt>=r.savedAt)return false;storage.removeItem(key(x.id));}
   storage.setItem(k,raw);return storage.getItem(k)===raw;
  },
  remove(id,expected=null){const k=key(id),raw=storage.getItem(k);if(!raw)return true;const item=readRaw(raw,id);
   if(expected&&item&&(item.writer!==expected.writer||item.savedAt!==expected.savedAt))return false;
   if(storage.getItem(k)!==raw)return false;storage.removeItem(k);return storage.getItem(k)===null;
  }
 };
}

