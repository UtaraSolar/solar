import {createRecoveryStore as O} from './recovery-store.mjs';import {createRecoveryStore as N} from './out/recovery-store.mjs';
const m=new Map(),storage={get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
const f=['custName','systemType','agreementTemplateVersion'],id=crypto.randomUUID(),w=crypto.randomUUID();
const s=r=>({format:'spower-ag-beta',version:1,template:'2026-09-03',templateRevision:r,data:{custName:'QA',systemType:'hybrid'},changes:{}});
O({storage,fields:f,revision:'2026-11-12'}).put({id,writer:w,step:1,snapshot:s('2026-11-12')});
const n=N({storage,fields:f,revision:'2026-12-24'});console.log('old store alone with new rev:',O({storage,fields:f,revision:'2026-12-24'}).list().data.length,'| fixed:',n.list().data.length,n.read(id).snapshot.templateRevision,n.read(id).snapshot.data.custName);
n.put({id:crypto.randomUUID(),writer:w,step:1,snapshot:s('2026-12-24')});console.log(n.list().data.length);try{n.put({id:crypto.randomUUID(),writer:w,step:1,snapshot:s('2030-01-01')});console.log('BAD')}catch{console.log('unknown refused')}
