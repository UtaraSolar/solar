const MAX=256*1024, enc=new TextEncoder(), keys=['createdAt','id','revision','snapshot','updatedAt'];
const forbidden=new Set(['__proto__','prototype','constructor']);
function fail(){throw new TypeError('INVALID_QUOTE_VERSION')}
function clean(x, depth=0, budget={n:0,b:0}){
 if(depth>30||++budget.n>24000)fail();
 if(x===null||typeof x==='boolean')return x;
 if(typeof x==='string'){if(x.length>MAX||(budget.b+=enc.encode(x).length)>MAX)fail();return x;}
 if(typeof x==='number'){if(!Number.isFinite(x))fail();return x;}
 if(typeof x!=='object')fail();
 const array=Array.isArray(x), desc=Object.getOwnPropertyDescriptors(x);
 if(array?Object.getPrototypeOf(x)!==Array.prototype:![Object.prototype,null].includes(Object.getPrototypeOf(x)))fail();
 if(Object.getOwnPropertySymbols(x).length)fail();
 if(array){const n=desc.length.value;if(n>24000||Object.keys(desc).length!==n+1)fail();const a=[];for(let i=0;i<n;i++){const d=desc[i];if(!d||!Object.hasOwn(d,'value')||!d.enumerable)fail();a.push(clean(d.value,depth+1,budget));}return Object.freeze(a);}
 const out=Object.create(null);
 for(const k of Object.keys(desc).sort()){const d=desc[k];if(forbidden.has(k)||k.length>256||enc.encode(k).length>256||(budget.b+=enc.encode(k).length)>MAX||!Object.hasOwn(d,'value')||!d.enumerable)fail();out[k]=clean(d.value,depth+1,budget);}
 return Object.freeze(out);
}
function time(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s}
export function qualify(value){
 const v=clean(value);
 if(!v||Object.keys(v).join(',')!==keys.join(',')||typeof v.id!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9_-]{11,95}$/.test(v.id)||!Number.isSafeInteger(v.revision)||v.revision<1||!time(v.createdAt)||!time(v.updatedAt)||v.updatedAt<v.createdAt||!v.snapshot||Object.getPrototypeOf(v.snapshot)!==null)fail();
 if(enc.encode(JSON.stringify(v)).length>MAX)fail();
 return v;
}
const digest=async text=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',enc.encode(text))), b=>b.toString(16).padStart(2,'0')).join('');
export async function version(value){
 const record=qualify(value), body=JSON.stringify(record);
 return Object.freeze({key:await digest(body),record});
}
// Inputs are already scoped to the same authenticated owner. Keep every unique version,
// including divergent branches with identical revision, and never write deletes.
export async function union(...sources){
 const out=new Map();
 for(const source of sources)for(const value of source){const v=await version(value);out.set(v.key,v);}
 return [...out.values()].sort((a,b)=>a.record.id.localeCompare(b.record.id)||a.record.revision-b.record.revision||a.key.localeCompare(b.key));
}

