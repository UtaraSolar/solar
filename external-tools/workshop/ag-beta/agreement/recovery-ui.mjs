
import {RECOVERY,createRecoveryStore,memberPrefix,recoverable,useful} from './recovery-store.mjs?v=20261225-cloud1';
const enabled=()=>parent!==window&&location.pathname.startsWith('/ag-beta/agreement/')&&
 ['https://spower-tools.pages.dev','https://workshop-beta.spower-tools.pages.dev','http://127.0.0.1:18806'].includes(location.origin);
function verifiedParent(){
 try{if(parent===window||parent!==top||parent.location.origin!==location.origin||!['/','/index.html'].includes(parent.location.pathname))return null;
  const f=window.frameElement;
  if(!f||f.tagName!=='IFRAME'||f.contentWindow!==window||!new URL(f.src,parent.location.href).pathname.startsWith('/ag-beta/agreement/'))return null;
  return parent.document;
 }catch{return null;}
}
// Visitors and each signed-in account keep separate copies and settings on this device.
const prefixOf=v=>v?.mode==='guest'?RECOVERY.prefix:v?.mode==='member'?memberPrefix(v.space):null;
export function mountRecovery({getSnapshot,fields,revision,replace,go,getStep,dirty,tr,resetForIdentity}){
 if(!enabled())return null;
 const parentDoc=verifiedParent();if(!parentDoc)return null;
 let binding=new AbortController();
 let prefix=null,pauseKey='',seenKey='',guestEnabled=false,locked=false,scopeMode='checking',generation=null,confirmedMode=null;
 function identity(){
  if(verifiedParent()!==parentDoc)return null;
  try{
   const v=parent.getWorkshopAgRecoveryScope?.();
   return v&&['checking','unavailable','guest','member'].includes(v.mode)&&Number.isSafeInteger(v.generation)&&v.generation>=0?v:null;
  }catch{return null;}
 }
 const sameGuest=(at=generation)=>{const current=identity();return !locked&&guestEnabled&&!!current&&prefixOf(current)===prefix&&current.generation===at;};
 const member=()=>scopeMode==='member';
 const text=(name,value='',cls='')=>{const e=document.createElement(name);if(value)e.textContent=value;if(cls)e.className=cls;return e};
 const control=(value,handle,id)=>{const button=text('button',value);button.type='button';button.onclick=handle;if(id)button.id=id;return button};
 const writer=crypto.randomUUID();let storage,store,paused=false;
 function initStore(next){prefix=next;pauseKey=prefix+'pause';seenKey=prefix+'seen';store=undefined;try{storage=window.localStorage;paused=storage.getItem(pauseKey)==='1';store=createRecoveryStore({storage,fields,revision,prefix,...(prefix===RECOVERY.prefix?{}:{max:30,keepNewest:true})});mode='idle';}catch{mode='error';}}
 // A copy the person turned down, or already made the document from, is not offered again. It stays in the list.
 const seen=()=>{try{return Number(storage.getItem(seenKey))||0;}catch{return 0;}};
 const settle=time=>{try{storage.setItem(seenKey,String(Math.max(seen(),time)));}catch{}};
 let active=null,covered=null,pending=false,timer=0,openingSeen=false,showing=false,loading=false,lastStage=null,lastTime=0,mode=store?'idle':'error';
 let visible=false;
 const strip=text('div','','ag-recovery-strip'),status=text('span');status.id='agRecoveryStatus';status.setAttribute('role','status');
 const listBtn=control('',()=>open('list'),'agRecoveryOpen');strip.append(status,listBtn);
 document.querySelector('.topbar').after(strip);
 // Signed-in colleagues with an approved name: the same drafts on every device, through the account page that holds this one.
 let cloud='off',syncing=false,again=false,syncTimer=0,tries=0,lastSync=0,firstLook=false,held={};
 const note=(name,value)=>{try{if(value===undefined)return JSON.parse(storage.getItem(prefix+name)||'{}')||{};storage.setItem(prefix+name,JSON.stringify(value));}catch{}return {};};
 const canSync=()=>member()&&!!store&&sameGuest()&&typeof parent.syncWorkshopAgDrafts==='function';
 const soon=(ms=2500)=>{if(!canSync())return;clearTimeout(syncTimer);syncTimer=setTimeout(sync,ms);};
 const looked=()=>{if(!firstLook){firstLook=true;request();}};
 function dropped(r){const all=note('drops');all[r.id]=Math.max(all[r.id]||0,r.savedAt);note('drops',all);soon(300);}
 async function sync(){
  clearTimeout(syncTimer);
  if(!canSync()){if(!member())firstLook=true;return;}
  if(syncing){again=true;return;}
  const at=generation,from=store,drop=note('drops');
  if(paused&&!Object.keys(drop).length){looked();return;}
  syncing=true;let fresh=0;
  try{
   const have={},put=[];let size=0;
   if(!paused)for(const r of from.list().data){
    if(drop[r.id]>=r.savedAt)continue;
    const raw=held[r.id]===r.savedAt?'':JSON.stringify(r);
    if(raw&&size+raw.length<2400000){put.push(raw);size+=raw.length;}else if(raw)again=true;else have[r.id]=r.savedAt;
   }
   const answer=await parent.syncWorkshopAgDrafts(JSON.stringify({have,put,drop}),at);
   if(!sameGuest(at)||from!==store)return;
   const now=note('drops');for(const id of Object.keys(drop))if(now[id]===drop[id])delete now[id];note('drops',now);
   if(!paused){
    for(const raw of answer.drafts){try{const id=JSON.parse(raw).id;if(!now[id]&&id!==active?.id&&from.adopt(raw))fresh++;}catch{}}
    for(const r of from.list().data)if(answer.gone[r.id]>=r.savedAt&&r.id!==active?.id)from.remove(r.id,r);
    held=answer.kept;
   }
   cloud='on';tries=0;lastSync=Date.now();
   const list=document.getElementById('agRecoveryDialog');if(list?.dataset.kind==='list')list.dispatchEvent(new Event('ag-drafts-changed'));
  }catch(e){
   if(sameGuest(at)){cloud=e.message==='name_not_approved'?'name':'offline';if(cloud==='offline'&&tries<5)soon([5e3,15e3,45e3,12e4,3e5][tries++]);}
  }finally{
   syncing=false;update();
   if(fresh&&!dirty()&&!active&&!covered)openingSeen=false;
   if(firstLook)request();else looked();
   if(again){again=false;soon(400);}
  }
 }
 const localTime=t=>new Intl.DateTimeFormat(document.documentElement.lang.startsWith('en')?'en-MY':'zh-MY',{hour:'2-digit',minute:'2-digit',hour12:false}).format(t);
 function update(){
  strip.hidden=locked||(member()&&!guestEnabled);
  listBtn.hidden=!sameGuest();
  if(!sameGuest()){
   status.dataset.state=scopeMode==='unavailable'?'unavailable':'checking';
   status.textContent=scopeMode==='unavailable'?tr('暂时不能确认登录状态，自动保存未开启','Sign-in status unavailable; autosave is off'):tr('正在确认登录状态…','Checking sign-in status…');
   return;
  }
  const pair=paused?['已暂停此浏览器的自动保存','Autosave paused in this browser']:({
   idle:member()?cloud==='on'?['自动保存已开启 · 跟着你的账号 · 7 天','Autosave on · Follows your account · 7 days']:cloud==='name'?['自动保存已开启 · 只存在这台设备（名称审核通过后会同步）· 7 天','Autosave on · This device only (syncs once your name is approved) · 7 days']:['自动保存已开启 · 这台设备 · 7 天','Autosave on · This device · 7 days']:['访客自动保存 · 本浏览器 · 7 天','Guest autosave · This browser · 7 days'],
   pending:['等待自动保存…','Waiting to autosave…'],
   saved:active&&member()&&held[active.id]===active.savedAt?['已自动保存并同步 · '+localTime(lastTime),'Autosaved and synced · '+localTime(lastTime)]:['已自动保存 · '+localTime(lastTime),'Autosaved · '+localTime(lastTime)],
   manual:['手动草稿已保存 · 独立版本','Manual draft saved · separate history'],
   error:['自动保存失败，请手动保存','Autosave failed. Please save manually.']
  }[mode]);
  const msg=tr(...pair);status.dataset.state=paused?'paused':mode;if(status.textContent!==msg)status.textContent=msg;
  listBtn.textContent=tr('恢复草稿','Recovery drafts');
 }
 const snapshot=()=>recoverable(getSnapshot(),fields,revision);
 const fingerprint=s=>JSON.stringify(s);
 function cancel(){clearTimeout(timer);timer=0}
 function queue(){
  // Details just arrived from a quotation: they win over the offer to continue an older agreement.
  if(!loading)document.querySelector('#agRecoveryDialog[data-kind=offer]')?.close();
  if(loading||paused||!sameGuest())return;
  if(!store){mode='error';update();return;}
  pending=true;mode='pending';update();cancel();timer=setTimeout(()=>flush(),RECOVERY.debounce);
 }
 function flush({stepChanged=false,departingGuest=false}={}){
  cancel();
  if(!sameGuest()&&!departingGuest)return false;
  if(paused)return false;
  if(!store){mode='error';update();return false;}
  if(!pending&&(!stepChanged||(!active&&!covered)))return !dirty()||!!covered;
  try{
   const snap=snapshot(), sig=fingerprint(snap),step=getStep();
   if(!pending&&covered?.sig===sig&&!active)return true; // compare only, no new revision merely by navigating on restored draft
   if(!useful(snap)){pending=false;mode='idle';update();return !dirty();}
   if(covered?.sig===sig&&(!active||lastStage===step)){
    pending=false;mode='saved';update();return true;
   }
   const id=active?.id||crypto.randomUUID();
   const saved=store.put({id,writer,step,snapshot:snap});
   active=saved;covered={sig,saved};lastStage=step;lastTime=saved.savedAt;pending=false;mode='saved';update();soon();return true;
  }catch{
   pending=true;mode='error';update();return false;
  }
 }
 function boundary(){
  if(!loading&&pending)flush();
  cancel();active=covered=null;pending=false;lastStage=null;lastTime=0;mode=store?'idle':'error';update();
 }
 function manualSaved(){
  // For an account the automatic copy stays: it is the one that reaches the person's other devices.
  if(member()&&canSync()&&!paused){flush();if(active)settle(active.savedAt);mode='manual';update();soon(300);return;}
  cancel();const previous=active;active=covered=null;pending=false;
  if(previous&&store&&sameGuest())try{store.remove(previous.id,previous);}catch{}
  mode='manual';update();
 }
 function validVisible(){return visible&&!document.hidden&&!document.documentElement.classList.contains('brand-opening-active')&&!document.querySelector('dialog[open]');}
 function request(){
  if(!sameGuest()||!store||paused||openingSeen||!validVisible()||dirty())return;
  if(canSync()&&!firstLook)return; // a newer copy may be on its way from another device
  try{const {data}=store.list();if(data.length&&data[0].savedAt>seen())open('offer',data[0]);else openingSeen=true;}catch{mode='error';update();}
 }
 const displayName=n=>String(n||'').trim().split(/\s+/).slice(0,3).map(w=>Array.from(w)[0]+'•••').join(' ');
 const factNumber=(s,label)=>{const cleaned=String(s||'').trim();return /^\d[\d,. ]{0,14}(?:\s*kWp)?$/i.test(cleaned)?(label==='size'?cleaned.replace(/\s*kWp$/i,'')+' kWp':'RM '+cleaned):'—'};
 const size=r=>factNumber(r.snapshot.data.sysSize,'size');
 const price=r=>factNumber(r.snapshot.data.sysPrice,'price');
 function summary(r){
  const row=text('dl','','ag-recovery-facts');
  for(const [label,value] of [[tr('顾客（已隐藏部分）','Customer (masked)'),displayName(r.snapshot.data.custName)||tr('未命名','Unnamed')],[tr('系统','System'),size(r)],[tr('价格','Price'),price(r)],[tr('最后保存','Last saved'),new Date(r.savedAt).toLocaleString()]])row.append(text('dt',label),text('dd',value));
  return row;
 }
 async function use(record,dialog,error){
  if(showing||!store||!sameGuest())return;
  const activeGeneration=generation;
  showing=true;error.textContent='';
  try{
   const live=store.read(record.id);
   if(!live||live.savedAt!==record.savedAt){error.textContent=tr('该副本已更新或过期，请重新查看。','This recovery changed or expired. Open the list again.');return;}
   if(dirty()&&!confirm(tr('用这份恢复草稿替换当前表单？未保存内容会先尝试自动保存。','Replace current entries with this recovery? Unsaved entries will be autosaved if possible.')))return;
   if(pending&&!flush()){
    error.textContent=tr('无法安全保留目前表单，请先手动保存或导出。','The current entries could not be preserved. Save them manually or export them first.');return;}
   loading=true;
   const done=await replace(live.snapshot,()=>sameGuest(activeGeneration));
   if(done===false||!sameGuest(activeGeneration))return;
   // The restored copy has a separate immutable key. New edits get their
   // own working version instead of racing a second browser tab.
   cancel();active=null;pending=false;lastStage=live.step;lastTime=live.savedAt;
   covered={sig:fingerprint(snapshot()),saved:live};mode='saved';update();
   dialog.close();
   void go(Math.min(2,live.step));
   const field=document.querySelector('[data-panel="'+Math.min(2,live.step)+'"] input, [data-panel="'+Math.min(2,live.step)+'"] select');field?.focus({preventScroll:true});
  }catch{error.textContent=tr('无法恢复这份副本。原有草稿与表单不会被覆盖。','This copy could not be restored. Existing drafts and entries were not overwritten.');}
  finally{loading=false;showing=false;}
 }
 function open(kind,pick=null){
  if(!sameGuest()||document.getElementById('agRecoveryDialog')||!validVisible())return;
  openingSeen=true;
  const dialog=text('dialog','','ag-recovery-dialog');dialog.id='agRecoveryDialog';dialog.dataset.kind=kind;dialog.setAttribute('aria-labelledby','agRecoveryTitle');
  const title=text('h2',kind==='offer'?tr('继续上次的协议？','Continue the last agreement?'):canSync()&&cloud!=='name'?tr('我的草稿','My drafts'):tr('本机恢复草稿','Local recovery drafts'));title.id='agRecoveryTitle';
  const synced=canSync()&&cloud!=='name';
  const about=text('p',synced?tr('这个账号的草稿会加密后同步到云端。用同一个 Google 账号登录，换电脑或手机都能接着填，7 天后自动删除。只同步你填写的内容，不会上传原始文件。共用设备用完请退出登录并删除副本。','Drafts for this account are encrypted and synced. Sign in with the same Google account on another computer or phone to carry on. They are deleted after 7 days. Only what you typed is synced, never original files. On shared devices, delete copies and sign out when done.'):tr((member()?'这个账号的自动保存副本':'访客恢复副本')+'只保存在此设备的浏览器，保留 7 天。换设备或清除浏览器资料后无法恢复。不会上传或保存原始文件。共用设备请删除副本或暂停自动保存。',(member()?'Copies for this account stay':'Guest recovery stays')+' in this browser on this device for 7 days. It cannot follow you to another device or survive cleared browser data. No uploads or original files are saved. On shared devices, delete copies or pause autosave.'));
  const error=text('p','','ag-recovery-error');error.setAttribute('role','alert');
  const actions=text('div','','ag-recovery-actions'),items=text('div','','ag-recovery-items');const scroll=text('div','','ag-recovery-scroll');
  scroll.append(about,items);dialog.append(title,scroll,error,actions);
  const dismiss=()=>{dialog.close();if(kind==='offer')document.getElementById('custName')?.focus({preventScroll:true});};
  if(kind==='offer'&&pick){
   items.append(summary(pick));actions.append(control(tr('继续填写','Restore'),()=>use(pick,dialog,error),'agRecoveryRestore'),control(tr('开始新协议','Start a new agreement'),()=>{settle(pick.savedAt);dismiss();},'agRecoveryNew'),control(tr('查看草稿','View drafts'),()=>{dialog.close();dialog.remove();open('list')},'agRecoveryView'));
  }else{
   function render(){
    items.replaceChildren();error.textContent='';
    if(!store){error.textContent=tr('浏览器存储不可用，请手动保存或导出。','Browser storage is unavailable. Save manually or export.');return;}
    try{
     const {data,invalid}=store.list();
     if(invalid)error.textContent=tr('部分副本无法读取，未被覆盖。','Some copies could not be read and were not overwritten.');
     if(!data.length)items.append(text('p',tr('没有未过期的恢复副本。','No unexpired recovery copies.')));
     // The store returns newest first. Never group by the masked label.
     const keyOf=r=>(r.snapshot.data.custName||'').trim().replace(/\s+/g,' ').toLowerCase();
     const counts=new Map(),seen=new Set();
     for(const r of data){const key=keyOf(r);if(key)counts.set(key,(counts.get(key)||0)+1);}
     for(const r of data){
      const card=text('article');card.dataset.recoveryItem=r.id;const btns=text('div','','ag-recovery-actions');
      btns.append(control(tr('恢复这份','Restore this draft'),()=>use(r,dialog,error)),control(tr('删除恢复副本','Delete recovery copy'),()=>{
       if(!sameGuest()||!confirm(synced?tr('删除这份副本？你其他设备上的同一份也会删除。手动版本不受影响。','Delete this copy? It is also removed from your other devices. Manual versions are unaffected.'):tr('仅删除这份自动恢复副本？手动版本不受影响。','Delete only this automatic recovery copy? Manual versions are unaffected.')))return;
       try{if(!store.remove(r.id,r)){render();return;}
        if(member())dropped(r);
        if(active?.id===r.id){active=covered=null;pending=false;cancel();mode='idle';update();}
        if(covered?.saved?.id===r.id)covered=null;render();
       }catch{error.textContent=tr('浏览器拒绝删除，资料保持原样。','Browser storage refused to delete the copy. It was left intact.');}
      }));
      const key=keyOf(r);
      if(counts.get(key)>1&&!seen.has(key)){
       seen.add(key);
       card.append(text('span',tr('最新版本','Latest version'),'ag-recovery-latest'));
      }
      card.append(summary(r),btns);items.append(card);
     }
    }catch{error.textContent=tr('无法读取本机恢复副本。','Cannot read local recovery copies.');}
   }
   const toggle=control(paused?tr('开启自动保存','Enable autosave'):tr('暂停自动保存','Pause autosave'),()=>{
    if(!store||!sameGuest())return;
    try{
     if(paused)storage.removeItem(pauseKey);else storage.setItem(pauseKey,'1');
     paused=!paused;cancel();pending=false;mode='idle';update();if(!paused)soon(0);
     toggle.textContent=paused?tr('开启自动保存','Enable autosave'):tr('暂停自动保存','Pause autosave');
    }catch{error.textContent=tr('无法修改此浏览器的设置。','Unable to update the browser preference.');}
   },'agRecoveryPause');
   actions.append(toggle,control(tr('关闭','Close'),dismiss,'agRecoveryClose'));render();
   dialog.addEventListener('ag-drafts-changed',render);if(synced)soon(0);
  }
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();(dialog.querySelector('#agRecoveryNew,#agRecoveryClose')||dialog.querySelector('button'))?.focus({preventScroll:true});
 }
 let wasReview=document.body.classList.contains('reviewing');
 const observe=new MutationObserver(()=>{
  const isReview=document.body.classList.contains('reviewing');
  if(isReview!==wasReview){wasReview=isReview;if(!loading)flush({stepChanged:true});}
  request();
 });
 observe.observe(document.body,{attributes:true,attributeFilter:['class'],subtree:false});
 observe.observe(document.documentElement,{attributes:true,attributeFilter:['class','lang']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();if(syncTimer)sync();}else{if(Date.now()-lastSync>15000)soon(0);request();}});
 addEventListener('pagehide',()=>{flush();binding.abort();});
 addEventListener('online',()=>{tries=0;soon(500);});
 addEventListener('storage',e=>{if(!pauseKey||e.key!==pauseKey)return;paused=e.newValue==='1';if(paused){pending=false;cancel();}update();});
 addEventListener('ag-generation-result',e=>{if(/^(?:pdf|word)_success$/.test(e.detail?.action||'')&&sameGuest()){flush();settle(Date.now());}});
 addEventListener('message',e=>{
  if(parent===window||e.source!==parent||e.origin!==location.origin||e.data?.type!=='spower-workspace-season'||typeof e.data.visible!=='boolean')return;
  visible=e.data.visible;if(visible){if(Date.now()-lastSync>15000)soon(0);request();}else flush();
 });
 // The parent may have committed navigation before the deferred import ran.
 try{visible=!!frameElement&&!frameElement.hidden&&parentDoc.body.dataset.activeTool==='ag';}catch{}
 function applyScope(){
  if(locked)return;
  const next=identity();
  if(!next){scopeMode='checking';guestEnabled=false;document.getElementById('agRecoveryDialog')?.close();update();return;}
  const confirmed=['member','guest'].includes(next.mode);
  let carried=false;
  if(generation!==null&&confirmedMode==='guest'&&next.mode==='member'&&next.generation!==generation){
   // The visitor signed in while editing. It is the same person at the same
   // form, so keep it on screen. Any pending edit is first kept as a guest copy;
   // from here on it is saved under the account, never in the guest store.
   if(guestEnabled&&pending)flush({departingGuest:true});
   cancel();active=covered=null;pending=false;lastStage=null;generation=next.generation;carried=true;
  }else if(generation!==null&&confirmed&&next.generation!==generation){
   // A confirmed identity boundary, not just transient checking. Flush the
   // departing person's typed record to their own space, then discard old in-memory DOM, OCR,
   // preview and form by reloading only the AG child. No previous-account form
   // is auto-filled.
   if(guestEnabled&&pending)flush({departingGuest:true});
   locked=true;guestEnabled=false;cancel();document.getElementById('agRecoveryDialog')?.close();update();resetForIdentity();return;
  }
  if(confirmed){generation=next.generation;confirmedMode=next.mode;}
  scopeMode=next.mode;
  const space=prefixOf(next);guestEnabled=!!space;
  if(space&&space!==prefix){initStore(space);held={};cloud='off';firstLook=false;lastSync=0;tries=0;if(canSync()){soon(0);setTimeout(looked,5000);}else firstLook=true;}
  // Entries typed before the account was known, or carried over at sign-in, are saved too.
  if(guestEnabled&&!pending&&!paused&&!active&&!covered&&(carried||dirty()))pending=true;
  if(!guestEnabled){cancel();document.getElementById('agRecoveryDialog')?.close();}
  else if(pending&&!paused){cancel();timer=setTimeout(()=>flush(),RECOVERY.debounce);}
  update();request();
 }
 function subscribe(){if(binding.signal.aborted)binding=new AbortController();parentDoc.addEventListener('spower-workshop-ag-scope',applyScope,{signal:binding.signal});}
 window.addEventListener('pageshow',()=>{subscribe();applyScope();});
 subscribe();applyScope();
 return {queue,flush,boundary,manualSaved,language:update,step:()=>{if(!loading)flush({stepChanged:true});}};
}

