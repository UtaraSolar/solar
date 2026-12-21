// This module augments the legacy quote page only. It never submits forms, writes storage,
// calls network APIs, or imports the quotation engine. Two explicit local downloads:
// "For Beta" filters inputs; "Full backup" preserves the two known quote storage keys.
const QUOTES='spower-quotation-web-v1';
const PROPOSAL='spower-personal-proposal-v1';
const AUTOSAVE='spower-quotation-autosave-v1';
const LEGACY_ORIGIN='https://spower-internal.pages.dev';
const VAULT_ORIGIN='https://quote-vault.spower-tools.pages.dev';
const VAULT_CAP=6*1024*1024;
export function readRawSources(storage){
 const items={};
 for(const key of [QUOTES,PROPOSAL,AUTOSAVE]){
  const value=storage.getItem(key);
  if(value!==null){if(typeof value!=='string')throw Error('bad_local_value');items[key]=value;}
 }
 return items;
}
export function startVaultBridge({win,storage,status,finish}){
 const nonce=Array.from(win.crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 let popup=null,timer,active=true,offered=false,byteLength=0;
 const clear=()=>{if(!active)return;active=false;win.removeEventListener('message',receive);if(timer!==undefined)win.clearTimeout(timer);finish();};
 const done=(code)=>{clear();status(code);};
 function receive(e){
  if(!active||!popup||e.origin!==VAULT_ORIGIN||e.source!==popup||e.data?.nonce!==nonce)return;
  if(e.data.type==='spower-vault-ready'&&!offered){
   offered=true;
   try{
    const sources=readRawSources(storage);
    if(!Object.keys(sources).length){done('empty');return;}
    byteLength=new TextEncoder().encode(JSON.stringify({format:'spower-private-quote-backup-v1',sources})).byteLength;
    if(byteLength>VAULT_CAP){done('limit');return;}
    popup.postMessage({type:'spower-vault-offer',nonce,sources},VAULT_ORIGIN);
    status('confirm');
   }catch{done('failed');}
   return;
  }
  if(e.data.type==='spower-vault-complete'&&offered&&byteLength>0&&e.data.verified===true&&e.data.bytes===byteLength)done('saved');
 }
 if(win.location.origin!==LEGACY_ORIGIN||!/^\/quotation\/?$/.test(win.location.pathname)){done('origin');return;}
 win.addEventListener('message',receive);
 try{popup=win.open(VAULT_ORIGIN+'/#'+nonce,'_blank','popup,width=600,height=790');}catch{done('blocked');return;}
 if(!popup){done('blocked');return;}
 timer=win.setTimeout(()=>done('expired'),600000);
 status('login');
}
const LIMITS={bill:[0.01,1000000],phase:[1,3],count:[0,2000],dayShare:[0,100],markup:[-1000000,1000000]};
const isObject=(x)=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function read(key){
 const value=localStorage.getItem(key);
 if(value===null)return null;
 const parsed=JSON.parse(value);
 if(!isObject(parsed))throw Error('invalid storage');
 return parsed;
}
function exportParameters(rows){
 const records=[];
 for(const row of rows.slice(0,20)){
  const input=row?.snapshot?.input;if(!isObject(input))continue;
  const numbers={};
  for(const [key,[lo,hi]] of Object.entries(LIMITS)){
   let val=input[key];
   if(typeof val==='string'&&/^-?\d+(\.\d+)?$/.test(val.trim()))val=Number(val);
   // The legacy quote engine stores dayShare as a fraction; Beta expects percent.
   if(key==='dayShare')val=typeof val==='number'&&Number.isFinite(val)&&val>=0&&val<=1?Math.round(val*10000)/100:undefined;
   if(typeof val==='number'&&Number.isFinite(val)&&val>=lo&&val<=hi&&(key!=='phase'||[1,3].includes(val))&&(key!=='count'||Number.isInteger(val)))numbers[key]=val;
  }
  if(!Object.hasOwn(numbers,'bill'))continue;
  const id=typeof row.id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(row.id)?row.id.toLowerCase():'';
  records.push({id,numbers});
 }
 return {kind:'spower-quote-pilot',records};
}
function download(data,name){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const anchor=document.createElement('a');anchor.href=url;anchor.download=name;
 anchor.hidden=true;document.body.append(anchor);anchor.click();anchor.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function attach(){
 const nav=document.querySelector('.standalone-nav');
 if(!nav||document.getElementById('legacy-quotation-backup'))return;
 const wrap=document.createElement('div'),actions=document.createElement('div');
 const vault=document.createElement('button'),direct=document.createElement('button'),beta=document.createElement('button'),full=document.createElement('button'),message=document.createElement('small');
 wrap.id='legacy-quotation-backup';wrap.className='legacy-quotation-backup';
 vault.type=direct.type=beta.type=full.type='button';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
 // Keep only the authorized full backup mounted on the standalone page.
 actions.append(vault,message);wrap.append(actions);nav.after(wrap);
 const t=(zh,en)=>new URLSearchParams(location.search).get('lang')==='en'||document.documentElement.lang.startsWith('en')?en:zh;
 function paint(){vault.textContent=t('用 Google 保存完整私人备份','Save full private backup with Google');beta.textContent=t('导出给 Beta（不含客户资料）','Export for Beta (no customer data)');full.textContent=t('下载完整备份（仅本机）','Download full backup (device only)');}
 beta.onclick=()=>{
  try{
   const saved=read(QUOTES);const rows=Array.isArray(saved?.quotes)?saved.quotes:[];
   const data=exportParameters(rows);
   if(!data.records.length){message.textContent=t('找不到已保存的报价。先用原本的方法保存，再回来备份。','No saved quotation found. Save your quotation first, then return here.');return;}
   download(data,'SPOWER-quote-parameters.json');
   message.textContent=data.records.length+t(' 份参数已准备下载，可到 Beta 的「账号 → 报价草稿」导入。',' input records ready to download. Import through Account → Quote drafts in Beta.');
  }catch{message.textContent=t('备份未完成，原来资料没有更改。','Backup was not completed. Your originals were not changed.');}
 };
 full.onclick=()=>{
  try{
   const rawStorage=readRawSources(localStorage);
   if(!Object.keys(rawStorage).length){message.textContent=t('这个浏览器没有找到已保存的报价。','No saved quotation data was found in this browser.');return;}
   if(!confirm(t('完整备份可能包含客户的姓名、电话和地址。文件只下载到这台设备，请妥善保管。继续？','This backup may contain names, phone numbers and addresses. It is downloaded to this device only. Continue?')))return;
   const storage=Object.fromEntries(Object.entries(rawStorage).map(([k,v])=>{try{return [k,JSON.parse(v)]}catch{return [k,v]}}));
   download({kind:'spower-legacy-quote-full-backup',version:1,storage,rawStorage},'SPOWER-quote-full-backup-private.json');
   message.textContent=t('完整备份已准备下载，仅保存在这台设备。请妥善保管。','Full backup ready to download, on this device only. Keep it private.');
  }catch{message.textContent=t('备份未完成，原来资料没有更改。','Backup was not completed. Your originals were not changed.');}
 };
 vault.onclick=()=>{
  vault.disabled=true;
  const labels={
   origin:['请从正式旧报价页打开私人备份。','Open private backup from the official legacy quotation page.'],
   blocked:['登录窗口被拦截。请允许弹窗后重试。','Popup blocked. Allow popups and try again.'],
   login:['请用获授权的 Google 账号登录。未获权限请联系管理员；报价还没上传。','Sign in with an authorized Google account. Contact your administrator if you need access. No quote data has been uploaded.'],
   empty:['本机没有找到报价或草稿。','No quotes or drafts were found on this device.'],
   limit:['完整资料超过云端容量上限。请保留原浏览器资料并联系管理员。','Full backup exceeds the cloud limit. Keep your original browser data and contact your administrator.'],
   confirm:['请在私人备份窗口检查账号，再确认保存。','Check the account in the private vault and confirm Save.'],
   saved:['私人云端备份已保存并通过读取核对；本机原资料未更改。','Private cloud backup saved and verified; local originals are unchanged.'],
   failed:['无法读取资料；本机原资料未更改。','Could not read the data. Local originals are unchanged.'],
   expired:['本次连接已结束，未确认云端保存；请查私人备份记录或重试。','Connection expired without a verified receipt. Check the vault or retry.']
  };
  try{startVaultBridge({win:window,storage:localStorage,status:code=>{message.textContent=t(...labels[code]);},finish:()=>{vault.disabled=false;}});}
  catch{vault.disabled=false;message.textContent=t(...labels.failed);}
 };
 // Read only this origin's known saved drafts, and send only sanitized numbers to the exact Beta origin.
 direct.textContent=t('用 Google 保存到 Beta','Save to Beta with Google');
 direct.onclick=()=>{
  if(location.origin!=='https://spower-internal.pages.dev'){message.textContent=t('请在正式旧报价页使用这个入口。','Open the official legacy quotation page to use this option.');return;}
  try{
   const a=read(QUOTES),data=exportParameters(Array.isArray(a?.quotes)?a.quotes:[]);
   if(!data.records.length){message.textContent=t('当前浏览器没有可同步的已保存报价。请回到原来的电脑和浏览器 profile，先保存报价，再试一次。','No saved quotes here. Re-open the original device and browser profile, save the quote, then try again.');return;}
   const target='https://beta3.spower-tools.pages.dev';
   const nonce=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
   let pop,offered=false;
   const cleanup=()=>{removeEventListener('message',receive);clearTimeout(timer);direct.disabled=false;};
   const receive=e=>{
    if(e.origin!==target||e.source!==pop||e.data?.nonce!==nonce)return;
    if(e.data.type==='spower-quote-ready'&&!offered){offered=true;pop.postMessage({type:'spower-quote-offer',nonce,records:data.records},target);}
    if(e.data.type==='spower-quote-complete'&&offered&&Number.isInteger(e.data.added)&&Number.isInteger(e.data.existing)){message.textContent=t('Beta 已确认保存；旧报价仍在本机。','Beta confirmed the save. The original stays on this device.');cleanup();}
   };
   addEventListener('message',receive);
   const timer=setTimeout(()=>{message.textContent=t('这次连接已结束。可重试，或改用导出 JSON。','This connection expired. Retry or export a JSON backup.');cleanup();},600000);
   pop=open(target+'/quote-transfer.html#'+nonce,'_blank','popup,width=576,height=760');
   if(!pop){cleanup();message.textContent=t('登录窗口被拦截。允许弹窗后重试，或用导出 JSON。','Popup blocked. Allow popups and retry, or export JSON.');return;}
   direct.disabled=true;
   message.textContent=data.records.length+t(' 份可同步；请在 Google 窗口确认接收账号并保存。',' ready. Confirm the receiving account and save in the Google window.');
  }catch{message.textContent=t('没有读取到本机报价，资料未更改。','Local quotes could not be read. No data changed.');}
 };
 paint();new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 if(location.origin===LEGACY_ORIGIN&&location.pathname==='/quotation/')import('./legacy-quote-live-panel.mjs').then(m=>m.installLegacyQuoteLive(wrap)).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();


