// Guest state is deliberately empty. The auth port verifies Google before emitting a UID.
const fields=new Set('agreementTemplateVersion invoiceNo agreeDateIso custName icNo address icAddress sysSize sysPrice panelModel panelQty systemType inverterModel pcsModel apStorageMode inverterQty microModel2 microQty2 hybridModel hybridQty pcsQty pcsAmount sbduModel sbduQty sbduAmount rsdModel rsdQty rsdAmount equipmentNotes batteryModel batteryQty salesName companySignerTitle companyWitness companyWitnessIc customerWitness customerWitnessIc'.split(' '));
const idOK=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{16,128}$/.test(v);
const own=(o,p)=>Object.prototype.hasOwnProperty.call(o,p);
const map=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const error=s=>new Error(s);
const safeString=(s,n)=>typeof s==='string'&&s.length<=n&&!/^\s*(data|blob):/i.test(s);
export function encodeSnapshot(raw){
 if(!map(raw)||raw.format!=='spower-ag-beta'||raw.version!==1||raw.template!=='2026-09-03'||raw.templateRevision!=='2026-11-12'||!map(raw.data)||!['hybrid','micro','string'].includes(raw.data.systemType)||!map(raw.changes))throw error('INVALID_SNAPSHOT');
 const data={},changes={};
 for(const key of fields)if(own(raw.data,key)){const s=raw.data[key];if(!safeString(s,10000))throw error('INVALID_SNAPSHOT');data[key]=s;}
 for(const [key,s]of Object.entries(raw.changes)){if(!/^p[0-9]{1,5}$/.test(key)||!safeString(s,20000))throw error('INVALID_SNAPSHOT');changes[key]=s;}
 const json=JSON.stringify({format:raw.format,version:1,template:raw.template,templateRevision:raw.templateRevision,data,changes});
 if(new TextEncoder().encode(json).length>150000)throw error('INVALID_SNAPSHOT');
 return json;
}
export function decodeSnapshot(json){
 if(typeof json!=='string'||json.length>150000)throw error('INVALID_SNAPSHOT');
 let o;try{o=JSON.parse(json);}catch{throw error('INVALID_SNAPSHOT');}
 return JSON.parse(encodeSnapshot(o));
}
const cleanName=v=>{
 if(typeof v!=='string')throw error('INVALID_NAME');
 const s=v.trim();
 if(!s||s.length>80||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s))throw error('INVALID_NAME');
 return s;
};
export function createPrivateAgHistory(port){
 let uid=null, epoch=0, disposed=false;
 const listeners=new Set();
 const unsubscribe=port.subscribe(value=>{
  const next=typeof value==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(value)?value:null;
  if(disposed||next===uid)return;
  uid=next;epoch++;
  for(const f of listeners)f(uid);
 });
 const capture=()=>{if(!uid||disposed||port.isCurrent?.(uid)===false)throw error('AUTH_REQUIRED');return Object.freeze({uid,epoch});};
 const isCurrent=scope=>!disposed&&!!uid&&scope?.uid===uid&&scope?.epoch===epoch&&port.isCurrent?.(uid)!==false;
 async function run(scope,action){
  if(!isCurrent(scope))throw error('ACCOUNT_CHANGED');
  const result=await action(scope.uid,()=>{if(!isCurrent(scope))throw error('ACCOUNT_CHANGED');});
  if(!isCurrent(scope))throw error('ACCOUNT_CHANGED');
  return result;
 }
 return Object.freeze({get uid(){return uid},capture,isCurrent,
  subscribe(f){listeners.add(f);f(uid);return ()=>listeners.delete(f);},
  async save(name,snapshot,scope=capture()){
   const row={name:cleanName(name),payload:encodeSnapshot(snapshot)};
   const id=await run(scope,(u,check)=>port.create(u,row,check));
   if(!idOK(id))throw error('WRITE_NOT_CONFIRMED');
   return id;
  },
  async list(scope=capture()){
   const rows=await run(scope,u=>port.list(u));
   return rows.slice(0,30).map(row=>{
    if(!idOK(row?.id)||!Number.isFinite(row?.updatedAt))throw error('INVALID_RECORD');
    return Object.freeze({id:row.id,name:cleanName(row.name),updatedAt:row.updatedAt});
   });
  },
  async open(id,scope=capture()){
   if(!idOK(id))throw error('INVALID_ID');
   const row=await run(scope,u=>port.read(u,id));
   if(!row)throw error('RECORD_NOT_FOUND');
   return decodeSnapshot(row.payload);
  },
  dispose(){disposed=true;uid=null;epoch++;listeners.clear();unsubscribe();}
 });
}
