import {mountAgCloudPanel} from '../ag-beta/agreement/ag-cloud-ui.mjs';
import {createPrivateAgHistory} from '../ag-beta/agreement/ag-cloud-core.mjs';
const $=id=>document.getElementById(id);
let live=null, emit,count=0,local=null;
const rows=new Map(), owner=()=>live;
const set=u=>{live=u;emit?.(u);};
const records=uid=>rows.get(uid)??new Map();
const snapshot=()=>({format:'spower-ag-beta',version:1,template:'2026-09-03',templateRevision:'2026-11-12',data:{custName:$('customer').value,systemType:'hybrid'},changes:{}});
mountAgCloudPanel({toolbar:$('toolbar'),getSnapshot:snapshot,
 async restoreSnapshot(value,guard){if(!guard())return false;$('customer').value=value.data.custName;return true;},
 clearCloudForm(){$('customer').value='';},
 async makeClient(){
  const pending=++count;let writes=0;
  const history=createPrivateAgHistory({
   subscribe(f){emit=f;f(owner());return()=>{emit=null;};},isCurrent:u=>u===owner(),
   async create(uid,row,check){check();const next=records(uid), id='fixtureRecord'+String(++writes).padStart(8,'0');next.set(id,{...row,id,updatedAt:Date.now()});rows.set(uid,next);return id;},
   async list(uid){return [...records(uid).values()];},
   async read(uid,id){return records(uid).get(id)??null;}
  });
  return {history,async signIn(){set((window.__fixtureNext===2?'ownerB':'ownerA')+pending);},async signOut(){set(null);}};
 }
});
$('lang').onchange=()=>{document.documentElement.lang=$('lang').value;};
$('localSave').onclick=()=>{local=snapshot();$('localStatus').textContent='Saved locally in fixture: '+local.data.custName;};
$('localExport').onclick=()=>{$('localStatus').textContent=JSON.stringify(snapshot());};
window.__fixtureUseAccountB=()=>{window.__fixtureNext=2;};
document.body.append(Object.assign(document.createElement('button'),{textContent:'Next sign-in uses fixture Account B',id:'fixtureUseB',onclick:window.__fixtureUseAccountB}));
