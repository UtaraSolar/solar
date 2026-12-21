import {isNewAgCloudRoute,prepareAgCloud} from './ag-cloud-firebase.mjs';
const words={
 zh:['Google 草稿库','登录后才可查看。只有点击「保存到 Google」才会同步当前表单；不会搬运已有草稿。','用 Google 账号连接','切换／登出账号','在独立页登录','草稿名称','保存到 Google','刷新列表','打开','关闭','连接中…','没有已保存的 Google 草稿。','已保存到 Google。','云端操作未完成。访客本机保存、导出仍可用。','Google 草稿库未开放。'],
 en:['Google draft history','Sign in to see your drafts. Only Save to Google syncs this form; existing drafts will not be migrated.','Connect with Google','Sign out / switch account','Sign in on standalone AG','Draft name','Save to Google','Refresh records','Open','Close','Connecting…','No Google drafts yet.','Saved to Google.','Cloud action did not finish. Local saving and export are still available.','Google draft history is not enabled.'],
 ms:['Sejarah draf Google','Log masuk untuk melihat draf. Hanya Simpan ke Google menyegerakkan borang ini; draf yang sedia ada tidak dipindahkan.','Sambung dengan Google','Log keluar / tukar akaun','Log masuk di AG berasingan','Nama draf','Simpan ke Google','Muat semula rekod','Buka','Tutup','Sedang menyambung…','Belum ada draf Google.','Disimpan ke Google.','Tindakan awan belum selesai. Simpanan tempatan dan eksport masih boleh digunakan.','Sejarah draf Google belum diaktifkan.']
};
export function mountAgCloudHistory({toolbar,getSnapshot,restoreSnapshot,clearCloudForm}){
 // The review build is inert. An approved Beta candidate supplies this build-time flag; no query can enable it.
 if(!toolbar||!isNewAgCloudRoute(window.location)||!document.querySelector('meta[name="spower-ag-cloud-history"][content="beta"]'))return;
 const result=mountAgCloudPanel({toolbar,getSnapshot,restoreSnapshot,clearCloudForm,
  makeClient:()=>import('/firebase-config.mjs').then(m=>prepareAgCloud({config:m.default})),
  embedded:window.top!==window.self
 });
 if(new URLSearchParams(window.location.search).get('view')==='cloud-history'){
   const entry=document.getElementById('agCloudHistoryOpen');
   if(entry){entry.scrollIntoView({block:'nearest'});entry.focus({preventScroll:true});}
 }
 return result;
}
// No routes or query strings can choose this factory's dependency in production; fixture passes it directly.
export function mountAgCloudPanel({toolbar,getSnapshot,restoreSnapshot,clearCloudForm,makeClient,embedded=false}){
 const lang=()=>document.documentElement.lang.toLowerCase().split('-')[0];
 const tr=i=>(words[lang()]??words.en)[i];
 const el=(tag)=>document.createElement(tag),button=i=>{const b=el('button');b.type='button';b.dataset.agCloudCopy=i;b.textContent=tr(i);return b;};
 const opener=button(0);opener.className='secondary';opener.id='agCloudHistoryOpen';toolbar.append(opener);
 const dialog=el('dialog');dialog.className='wb-dialog';dialog.setAttribute('aria-labelledby','agCloudHistoryTitle');
 const title=el('h2');title.id='agCloudHistoryTitle';title.dataset.agCloudCopy=0;
 const intro=el('p');intro.dataset.agCloudCopy=1;
 const form=el('form');form.hidden=true;
 const field=el('label'),fieldText=el('span'),name=el('input');fieldText.dataset.agCloudCopy=5;name.required=true;name.maxLength=80;name.autocomplete='off';
 field.append(fieldText,name);
 const save=button(6);save.type='submit';form.append(field,save);
 const login=button(2),logout=button(3),reload=button(7),close=button(9),link=el('a');
  link.href='/ag-beta/agreement/?lang='+encodeURIComponent(lang()||'zh');link.target='_blank';link.rel='noopener noreferrer';link.dataset.agCloudCopy=4;
 const list=el('ul'),status=el('p');status.setAttribute('role','status');
 dialog.append(title,intro,embedded?link:login,logout,form,reload,list,status,close);document.body.append(dialog);
 let instance,pending,unsub,busy=false,seq=0,loaded=null;
 const controls=()=>{const signed=Boolean(instance?.history.uid);
   form.hidden=!signed;login.hidden=signed;link.hidden=signed;logout.hidden=!signed;reload.hidden=!signed;
   login.disabled=logout.disabled=save.disabled=reload.disabled=busy;
 };
 function translate(){for(const e of [opener,...dialog.querySelectorAll('[data-ag-cloud-copy]')])e.textContent=tr(Number(e.dataset.agCloudCopy));}
 translate();controls();
 new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 function forget(){
  list.replaceChildren();name.value='';status.textContent='';
  if(loaded&&!instance?.history.isCurrent(loaded)){loaded=null;clearCloudForm();}
 }
 function showRecords(records,scope){
  list.replaceChildren();
  if(!records.length){status.textContent=tr(11);return;}
  for(const entry of records){
   const li=el('li'),label=el('span'),open=button(8);
   const date=new Intl.DateTimeFormat(lang()||'en',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kuala_Lumpur'}).format(entry.updatedAt);
   label.textContent=entry.name+' · '+date;
   open.onclick=()=>operation(async()=>{const h=instance.history,snapshot=await h.open(entry.id,scope);
    const guard=()=>h.isCurrent(scope);
    if(guard()&&await restoreSnapshot(snapshot,guard)){loaded=scope;if(!guard()){loaded=null;clearCloudForm();}dialog.close();}
   });
   li.append(label,' ',open);list.append(li);
  }
 }
 async function populate(){
  const h=instance.history,scope=h.capture(),s=seq;
  const rows=await h.list(scope);
  if(s!==seq||!dialog.open||!h.isCurrent(scope))return;
  showRecords(rows,scope);
 }
 async function operation(run){
  if(busy)return;busy=true;status.textContent=tr(10);controls();const s=seq;
  try{await run();if(s===seq&&status.textContent===tr(10))status.textContent='';}
  catch{if(s===seq&&dialog.open)status.textContent=tr(13);}
  finally{busy=false;controls();}
 }
 async function initialise(){
  if(!pending){pending=Promise.resolve().then(makeClient).then(x=>{
    instance=x;
    unsub=x.history.subscribe(uid=>{seq++;forget();controls();if(uid&&dialog.open)void populate().catch(()=>{if(dialog.open&&x.history.uid===uid)status.textContent=tr(13);});});
    return x;
   }).catch(e=>{pending=null;throw e;});}
  return pending;
 }
 opener.onclick=()=>{
   if(dialog.open)return;dialog.showModal();
   void operation(async()=>{const existing=instance;await initialise();if(existing&&instance.history.uid)await populate();});
 };
 login.onclick=()=>operation(async()=>{if(instance)await instance.signIn();});
 logout.onclick=()=>operation(async()=>{if(instance)await instance.signOut();});
 reload.onclick=()=>operation(populate);
 form.onsubmit=e=>{e.preventDefault();void operation(async()=>{
  const h=instance.history,scope=h.capture();
  await h.save(name.value,getSnapshot(),scope);
  if(dialog.open&&h.isCurrent(scope)){name.value='';await populate();if(h.isCurrent(scope)&&dialog.open)status.textContent=tr(12);}
 });};
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{seq++;list.replaceChildren();name.value='';status.textContent='';opener.focus();});
 return {dispose(){unsub?.();instance?.history.dispose();dialog.remove();opener.remove();}};
}
