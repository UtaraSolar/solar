// One versioned draft per browser profile. Never writes quote history or sends data to a server.
const KEY='spower-quotation-autosave-v1', LIMIT=350000;
const formFields='#name,#phone,#address,#bill,#area,#dayShare,#count,#device,#markup,#sales-promotion,#quote-afa,#quote-afa-mode,#rebate-enabled';
const presets='[data-version],[data-phase],[data-brand],[data-mode],[data-plan-toggle],[data-new-entry],.primary-action';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function startQuoteAutosave({root,capture,restore}){
 const lang=()=>document.documentElement.lang.startsWith('en')?'en':'zh';
 const txt=(zh,en)=>lang()==='zh'?zh:en;
 function fromDisk(){
  const raw=localStorage.getItem(KEY);if(!raw||raw.length>LIMIT)return null;
  const d=JSON.parse(raw);return d?.version===1&&typeof d.updatedAt==='string'&&obj(d.snapshot?.input)&&obj(d.snapshot?.raw)&&obj(d.snapshot?.proposal)?d:null;
 }
 let disk=null;try{disk=fromDisk();}catch{}
 let updatedAt=disk?.updatedAt??'', timer,dirty=false,promptOpen=false,lastSignature=null;
 const status=document.createElement('p');status.className='quote-autosave-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 root.querySelector('main')?.prepend(status);
 const setStatus=(zh,en)=>{status.textContent=txt(zh,en);};
 function flush(){
  if(!dirty||promptOpen)return;clearTimeout(timer);dirty=false;
  try{
   const snapshot=capture();if(!snapshot?.input)return;
   const signature=JSON.stringify(snapshot);if(signature===lastSignature)return;
   const current=fromDisk();
   if(current&&current.updatedAt!==updatedAt){setStatus('另一个标签页有更新的草稿，这次未覆盖。','A newer draft exists in another tab. It was not overwritten.');return;}
   const next=new Date().toISOString(),payload=JSON.stringify({version:1,updatedAt:next,snapshot});
   if(payload.length>LIMIT)throw Error('capacity');
   localStorage.setItem(KEY,payload);updatedAt=next;lastSignature=signature;
   setStatus('草稿已自动存到这台浏览器。','Draft auto-saved in this browser.');
  }catch{setStatus('草稿没存成功，请用原本的保存按钮。','Draft could not be saved. Use the regular Save button.');}
 }
 function edit(e){
  if(!e.isTrusted||promptOpen||!root.contains(e.target))return;
  if(e.type==='click'?!e.target.closest(presets):!e.target.matches(formFields))return;
  dirty=true;clearTimeout(timer);timer=setTimeout(flush,420);
 }
 for(const name of ['input','change','click'])root.addEventListener(name,edit);
 const onHide=()=>{if(document.hidden)flush();};
 document.addEventListener('visibilitychange',onHide);addEventListener('pagehide',flush);
 if(!disk)return;
 const box=document.createElement('dialog');box.className='quote-autosave-dialog';box.setAttribute('aria-labelledby','quote-auto-title');
 const title=document.createElement('h2');title.id='quote-auto-title';title.textContent=txt('继续上次报价？','Continue your last quote?');
 const info=document.createElement('p');info.textContent=txt('这台浏览器有一份自动保存的草稿，尚未写进报价记录。','This browser has an auto-saved draft. It has not been added to quote records.');
 const group=document.createElement('div'), resume=document.createElement('button'), fresh=document.createElement('button');
 resume.type=fresh.type='button';resume.className='primary';resume.textContent=txt('继续上次草稿','Continue draft');fresh.textContent=txt('开始新报价','Start a new quote');
 group.append(resume,fresh);box.append(title,info,group);document.body.append(box);promptOpen=true;
 const close=()=>{promptOpen=false;box.close();box.remove();};
 fresh.onclick=close;
 resume.onclick=()=>{try{if(restore(disk.snapshot)===false)throw Error('view');lastSignature=JSON.stringify(disk.snapshot);setStatus('已恢复本机草稿。','Local draft restored.');close();}catch{info.textContent=txt('这份草稿暂时无法恢复，原稿未改。','This draft could not be restored. The original was kept.');}};
 box.addEventListener('cancel',e=>{e.preventDefault();close();});
 box.showModal();resume.focus();
 return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',onHide);removeEventListener('pagehide',flush);box.remove();};
}
