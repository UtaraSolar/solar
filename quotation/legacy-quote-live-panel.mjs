import {attachLegacyQuoteLive} from './legacy-live-quote.mjs';
import {isQuoteLivePage,prepareQuoteLive} from './quote-live-firebase.mjs';

export function installLegacyQuoteLive(wrap){
 if(!isQuoteLivePage()||location.origin!=='https://spower-internal.pages.dev'||location.pathname!=='/quotation/'||document.getElementById('spower-quote-live-panel'))return;
 const el=(tag)=>document.createElement(tag);
 const panel=el('details'),head=el('summary'),description=el('p'),label=el('label'),check=el('input'),consentCopy=el('span'),opts=el('div'),connect=el('button'),stop=el('button'),msg=el('p');
 panel.id='spower-quote-live-panel';check.type='checkbox';connect.type=stop.type='button';msg.setAttribute('role','status');
 label.append(check,consentCopy);opts.append(connect,stop);panel.append(head,description,label,opts,msg);wrap.append(panel);
 const t=(zh,en)=>document.documentElement.lang.startsWith('en')?en:zh;
 let client,sender,unsubscribe,token=0,phase='idle',report='idle';
 const line={
  idle:['尚未开启同步。','Sync is off.'],
  waiting:['正在连接授权 Google 账号…','Connecting to the authorized Google account…'],
  starting:['连接成功。正在检查本机已保存的报价…','Connected. Checking saved quotes on this browser…'],
  synced:['已核对可同步的报价。之后保存的新版本会自动同步。','Eligible quotes were verified. New saved versions will sync automatically.'],
  partial:['部分报价格式不适用或超过 250 KiB，已跳过；原记录仍保留。','Some quotes were skipped due to unsupported format or size over 250 KiB. Originals are unchanged.'],
  paused:['未能确认同步。保留原报价，连接恢复后会重试。','Sync was not verified. Originals are unchanged; it will retry when the connection returns.'],
  failure:['未能连接。请用获授权的 Google 账号允许弹窗后重试。','Could not connect. Allow popups and retry using the authorized Google account.'],
  lost:['Google 会话已结束。同步已停止；原记录仍保留。','The Google session ended. Sync has stopped; originals are unchanged.'],
  stopped:['已停止同步。旧报价与已同步版本仍保留。','Sync stopped. Local originals and previously synced versions are unchanged.']
 };
 function paint(){
  head.textContent=t('私人报价同步','Private quote sync');
  description.textContent=t('只同步本浏览器里已保存的报价到你获授权的私人账号，报价可能包含客户姓名、电话和地址。不会传送未保存的草稿、设置或独立方案。此浏览器须保持开启且 Google 会话有效。','Sync saved quotes from this browser to your authorized private account. Quotes may include customer names, phone numbers and addresses. Unsaved drafts, settings and standalone proposals are excluded. Keep this browser open and your Google session active.');
  consentCopy.textContent=t(' 我同意同步这些已保存的报价',' I agree to sync these saved quotes');
  connect.textContent=t('用 Google 开启同步','Enable sync with Google');
  stop.textContent=t('停止同步并退出','Stop sync and sign out');
  connect.disabled=!check.checked||phase!=='idle';check.disabled=phase!=='idle';stop.hidden=phase==='idle';
  msg.textContent=t(...line[report]);
 }
 function show(next){report=next;paint();}
 check.onchange=paint;
 connect.onclick=async()=>{
  if(!check.checked||phase!=='idle')return;
  const id=++token;phase='starting';show('waiting');
  try{
   client=await prepareQuoteLive();if(id!==token)return;
   const {uid}=await client.connect({consent:true,rememberDevice:false,reuseSignedInOwner:true});
   if(id!==token)return;
   sender=attachLegacyQuoteLive({auth:client.auth,ownerUid:uid,putVerified:input=>client.putVerified({...input,record:input.record.payload}),status:state=>{if(id===token)show(state);}});
   sender.enable();phase='active';show('starting');
   unsubscribe=client.auth.subscribe(user=>{
    if(id!==token||user?.uid===uid)return;
    token++;unsubscribe?.();unsubscribe=null;sender?.close();sender=null;phase='idle';check.checked=false;show('lost');
   });
  }catch{
   if(id!==token)return;
   sender?.close();sender=null;phase='idle';check.checked=false;show('failure');
   void client?.disconnect().catch(()=>{});
  }
 };
 stop.onclick=async()=>{
  token++;unsubscribe?.();unsubscribe=null;phase='stopping';
  try{sender?.revoke();}catch{}finally{sender?.close();sender=null;}
  try{await client?.disconnect();}catch{}
  phase='idle';check.checked=false;show('stopped');
 };
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 paint();
}

