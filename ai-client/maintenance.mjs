import {endpoint,translate as t} from './config.mjs';
const ag=location.pathname.startsWith('/agreement/');
const layer=document.createElement('section');layer.id='agMaintenance';layer.hidden=true;layer.setAttribute('role','alert');
const box=document.createElement('div'),icon=document.createElement('div'),title=document.createElement('h1'),message=document.createElement('p'),action=document.createElement('button');
icon.textContent='⚙';icon.className='maintenance-gear';action.type='button';
box.append(icon,title,message,action);layer.append(box);document.body.append(layer);
let state=null,busy=false,delay=15000,timer,last=0,dialog;
const admin=()=>!!window.__v2?.ME&&!!window.__v2?.IS_ADMIN;
try{const saved=JSON.parse(localStorage.getItem('spower-maintenance-state-v2'));if(valid(saved))state=saved}catch{}
function valid(s){return s&&['off','all','agreement'].includes(s.scope)&&typeof s.message==='string'&&s.message.length<=500&&Number.isSafeInteger(s.revision)&&s.revision>=0}
function render(){
 const active=state?.scope==='all'||state?.scope==='agreement'&&(ag||location.hash==='#t1');
 title.textContent=t('系统正在维修','System maintenance in progress');
 message.textContent=state?.message||t('维修完成后将恢复使用。已填写资料不会被清空。','Access will resume after maintenance. Existing form entries have not been cleared.');
 layer.hidden=!active;action.hidden=!admin();action.textContent=t('维修控制','Maintenance controls');
 for(const el of document.querySelectorAll(ag?'body > header,body > main':'#appWrap,#v7Splash,#v2Home,#kbTab,.wrap'))el.inert=!!active;
}
async function refresh(force=false){
 if(busy||document.hidden||!force&&Date.now()-last<15000)return;busy=true;last=Date.now();
 try{
  const response=await fetch(endpoint+'/api/site/maintenance',{credentials:'omit',signal:AbortSignal.timeout(8000),cache:force?'no-store':'default'});
  if(!response.ok)throw Error();const next=await response.json();if(!valid(next))throw Error();
  state=next;delay=15000;try{localStorage.setItem('spower-maintenance-state-v2',JSON.stringify(state))}catch{}
  render();return true;
 }catch{delay=Math.min(delay*2,120000);return false}
 finally{busy=false;clearTimeout(timer);timer=setTimeout(()=>{void refresh()},delay)}
}
window.openSpowerMaintenanceAdmin=async()=>{
 if(!admin())return;
 if(!await refresh(true)||!state){alert(t('暂时无法读取维修状态，请稍后再试。','Maintenance status is unavailable. Please try later.'));return}
 if(dialog?.open)return;
 dialog=document.createElement('dialog');dialog.id='maintenanceAdminDialog';
 const heading=document.createElement('h2'),select=document.createElement('select'),input=document.createElement('textarea'),note=document.createElement('p'),save=document.createElement('button'),close=document.createElement('button');
 heading.textContent=t('维修控制','Maintenance controls');
 for(const [value,zh,en]of[['off','正常使用','Normal access'],['all','全站维修','Whole site maintenance'],['agreement','仅 AG 维修','Agreement maintenance only']]){const option=document.createElement('option');option.value=value;option.textContent=t(zh,en);select.append(option)}
 select.value=state.scope;select.setAttribute('aria-label',t('维修范围','Maintenance scope'));input.value=state.message;input.maxLength=500;input.setAttribute('aria-label',t('维修通知（选填）','Maintenance message (optional)'));
 note.textContent=t('保存后约 30 秒内生效，不会清空填写资料。仅超级管理员可修改。','Changes take effect in about 30 seconds without clearing form entries. Only Super Admins can change settings.');
 save.textContent=t('保存设置','Save settings');close.textContent=t('取消','Cancel');close.onclick=()=>dialog.close();
 const revision=state.revision;
 save.onclick=async()=>{
  if(!admin()){dialog.close();return}
  if(!confirm(t('确认更改维修状态？','Confirm maintenance change?')))return;save.disabled=true;
  try{const token=await window.__v2.ME.getIdToken();const response=await fetch(endpoint+'/api/site/admin/maintenance',{method:'PUT',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({scope:select.value,message:input.value,revision}),signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error(response.status===409?'conflict':'failed');
   dialog.close();await refresh(true);
  }catch(e){note.textContent=e.message==='conflict'?t('状态已被其他管理员更改，请关闭后重新打开。','Another admin changed the status. Close and reopen this panel.'):t('保存失败：权限或服务暂时不可用；原状态没有被本页解除。','Save failed: permissions or service unavailable. This page has not cleared the previous state.')}finally{save.disabled=false}
 };
 dialog.append(heading,select,input,note,close,save);dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
};
action.onclick=()=>window.openSpowerMaintenanceAdmin();
window.addEventListener('hashchange',render);window.addEventListener('spower-auth-change',()=>{dialog?.close();render()});
window.addEventListener('focus',()=>{void refresh()});document.addEventListener('visibilitychange',()=>{void refresh()});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render();void refresh();
