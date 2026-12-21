import {watchAccess} from './access.mjs';
import {REBATE_RETIRED} from './retired.mjs';
import {reminderView} from './reminder.mjs';
const en=()=>document.documentElement.lang==='en',tr=(zh,english)=>en()?english:zh;
const container=document.querySelector('.export-actions');
if(!REBATE_RETIRED&&container&&!document.querySelector('#rebateEntry')){
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./entry.css',import.meta.url).href;document.head.append(style);
 const group=document.createElement('section');group.id='rebateEntryGroup';group.hidden=true;group.setAttribute('aria-labelledby','rebateEntryTitle');
 const title=document.createElement('strong');title.id='rebateEntryTitle';title.textContent='RM3,000 Rebate Agreement';
 const hint=document.createElement('p');hint.id='rebateEntryHint';
 const button=document.createElement('button');button.id='rebateEntry';button.type='button';button.hidden=true;button.setAttribute('aria-describedby',hint.id);group.append(title,hint,button);container.append(group);
 const render=()=>{button.textContent=tr('打开 RM3,000 回扣协议','Open RM3,000 Rebate Agreement');hint.textContent=tr('上方下载的是安装协议，不包含 RM3,000 回扣协议。如需回扣协议，请在此另行填写并生成。','The downloads above are for the installation agreement only. They do not include the RM3,000 Rebate Agreement. If needed, complete and generate it separately here.');};render();
 const language=new MutationObserver(render);language.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 let lastAccess=null;
 const announceAccess=()=>{if(lastAccess)window.dispatchEvent(new CustomEvent('ag-rebate-access',{detail:{allowed:!!lastAccess.allowed,unavailable:!!lastAccess.unavailable}}));};
 const reminder=reminderView();const watcher=watchAccess({onChange:state=>{lastAccess=state;group.hidden=button.hidden=!state.allowed;render();announceAccess();void reminder.update(state);}});
 const onAccessRequest=()=>{if(lastAccess)announceAccess();else void watcher.refresh();};window.addEventListener('ag-rebate-access-request',onAccessRequest);
 const onOpenRequest=()=>void button.onclick();window.addEventListener('ag-open-rebate',onOpenRequest);
 button.onclick=async()=>{
  if(!(await watcher.refresh()).allowed)return;
  if(document.querySelector('#rebateCarryDialog'))return;
  const dialog=document.createElement('dialog');dialog.id='rebateCarryDialog';dialog.className='ag-confirm';
  const title=document.createElement('h2');title.textContent='Guarantee RM3,000 Rebate Agreement';
  const note=document.createElement('p');note.textContent=tr('这是一份独立协议，不会随安装协议自动生成，也不会从系统总价扣减 RM3,000。可带入当前客户资料后逐项核对，或从空白开始；发票日期须另行填写。请先核对回扣条件与公司授权，再检查生成的文件。现有安装协议和草稿不会被修改。','This is a separate agreement. It is not generated automatically with the installation agreement and does not deduct RM3,000 from the system price. Carry over and review the customer details, or start blank; enter the invoice date separately. Check the rebate conditions, company authorisation and generated document. Your installation agreement and draft will not be changed.');
  const actions=document.createElement('div');actions.className='confirmation-actions';
  const choice=(id,zh,english)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=tr(zh,english);actions.append(b);return b;};
  const cancel=choice('rebateCancel','取消','Cancel'),blank=choice('rebateStartBlank','空白填写','Start blank'),carry=choice('rebateCarry','带入并核对','Carry over and review');
  cancel.onclick=()=>dialog.close();
  async function launch(useCurrent){
   let initial={};if(useCurrent)for(const key of ['invoiceNo','agreeDateIso','custName','icNo','address'])initial[key]=document.getElementById(key)?.value||'';
   const context=crypto.randomUUID();window.dispatchEvent(new CustomEvent('ag-rebate-progress',{detail:{phase:'opened',context}}));
   dialog.close();const {openWorkspace}=await import('./ui.mjs');await openWorkspace({initial,onProgress:progress=>{const name=document.getElementById('custName')?.value.trim().toUpperCase()||'',ic=document.getElementById('icNo')?.value.trim()||'';const {customer,...safe}=progress;window.dispatchEvent(new CustomEvent('ag-rebate-progress',{detail:{...safe,context,sameCustomer:!!name&&!!ic&&customer?.name===name&&customer?.ic===ic}}));}});
  }
  blank.onclick=()=>void launch(false);carry.onclick=()=>void launch(true);dialog.append(title,note,actions);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();cancel.focus();
 };
 void watcher.refresh();window.addEventListener('pagehide',()=>{watcher.stop();language.disconnect();window.removeEventListener('ag-rebate-access-request',onAccessRequest);window.removeEventListener('ag-open-rebate',onOpenRequest);reminder.destroy();},{once:true});
}
