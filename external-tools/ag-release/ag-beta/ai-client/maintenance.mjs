import {endpoint,translate as t} from './config.mjs';
const ag=/^\/(?:ag-beta\/)?agreement\//.test(location.pathname);
const layer=document.createElement('section');layer.id='agMaintenance';layer.hidden=true;layer.setAttribute('role','alert');
const box=document.createElement('div'),icon=document.createElement('div'),title=document.createElement('h2'),message=document.createElement('p'),action=document.createElement('button'),dismiss=document.createElement('button');
icon.textContent='⚙';icon.className='maintenance-gear';action.type='button';
box.append(icon,title,message,action,dismiss);layer.append(box);document.body.append(layer);
let state=null,busy=false,delay=15000,timer,last=0,dialog;
const admin=()=>!!window.__v2?.ME&&!!window.__v2?.IS_ADMIN;
// Old persistent state is not authoritative and must never lock a new page.
try{localStorage.removeItem('spower-maintenance-state-v2')}catch{}
let dismissed='';
try{dismissed=sessionStorage.getItem('spower-maintenance-dismissed-v3')||''}catch{}
const revisionKey=()=>state?state.scope+':'+state.revision:'';
function valid(s){return s&&['off','all','agreement'].includes(s.scope)&&typeof s.message==='string'&&s.message.length<=500&&Number.isSafeInteger(s.revision)&&s.revision>=0}
function render(){
 const active=state?.scope==='all'||state?.scope==='agreement'&&(ag||location.hash==='#t1');
 title.textContent=t('系统正在维修','System maintenance in progress');
 message.textContent=state?.message||t('部分服务可能暂时不可用；你仍可继续填写和使用本机工具。发送前请核对成品。','Some services may be unavailable. You can continue filling in details and using local tools. Review the output before sending.');
 layer.hidden=!active||dismissed===revisionKey();action.hidden=!admin();action.textContent=t('维修控制','Maintenance controls');
 dismiss.textContent=t('知道了，继续使用','Got it, continue');
 // This is a notice, not an access-control mechanism. Never inert the AG.
}
async function refresh(force=false){
 if(busy||document.hidden||!force&&Date.now()-last<15000)return;busy=true;last=Date.now();
 try{
  const response=await fetch(endpoint+'/api/site/maintenance',{credentials:'omit',signal:AbortSignal.timeout(8000),cache:force?'no-store':'default'});
  if(!response.ok)throw Error();const next=await response.json();if(!valid(next))throw Error();
  state=next;delay=15000;
  render();return true;
 }catch{state=null;render();delay=Math.min(delay*2,120000);return false}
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
 note.textContent=t('这是可关闭的维修通知，不会封锁本机工具或清空资料。仅超级管理员可修改全站状态。','This is a dismissible maintenance notice, not a local-tool lock. Only Super Admins can change the site-wide state.');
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
dismiss.onclick=()=>{dismissed=revisionKey();try{sessionStorage.setItem('spower-maintenance-dismissed-v3',dismissed)}catch{}render()};
window.addEventListener('hashchange',render);window.addEventListener('spower-auth-change',()=>{dialog?.close();render()});
window.addEventListener('focus',()=>{void refresh()});document.addEventListener('visibilitychange',()=>{void refresh()});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render();void refresh();
