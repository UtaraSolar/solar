// System maintenance, AI usage & controls, and visitor stats — moved from the internal workstation.
// Signs in with the spower-crm (internal workstation) account. The gateway verifies the token and the
// live Super Admin role server-side; nothing here grants access. Tokens stay in memory only.
import {endpoint,translate as t} from './config.mjs';
const KEY='AIzaSyCLVRqhcxcMm8I9CswOvcUsDbKObfFjLOQ'; // spower-crm public web key (same as the gateway's)
const editor=document.getElementById('editor');
const section=document.createElement('section');section.id='system-admin';
section.innerHTML=`<h2></h2><p class="sys-scope"></p>
<form class="sys-login"><label for="sysEmail"></label><input id="sysEmail" type="email" required autocomplete="username">
<label for="sysPassword"></label><input id="sysPassword" type="password" required autocomplete="current-password">
<button class="gold" type="submit"></button></form>
<div class="sys-panel" hidden><p class="sys-who"></p><div class="sys-grid">
<button type="button" data-act="maint"><b></b><small></small></button>
<button type="button" data-act="ai"><b></b><small></small></button>
<button type="button" data-act="visits"><b></b><small></small></button>
<button type="button" data-act="names"><b></b><small></small></button></div>
<button type="button" class="sys-out"></button></div>
<p class="sys-status" role="status"></p>`;
// Reachable without the tools-centre admin login (beta login may be unavailable): shown under the
// login card while signed out, moved into the admin desk once the editor is visible.
const place=()=>{if(editor.hidden){if(section.parentElement!==editor.parentElement||section.previousElementSibling?.id!=='login'){delete section.dataset.group;section.classList.remove('desk-away');document.getElementById('login').after(section)}}else if(section.parentElement!==editor)editor.append(section)};
place();new MutationObserver(place).observe(editor,{attributes:true,attributeFilter:['hidden']});
const $=s=>section.querySelector(s),form=$('.sys-login'),panel=$('.sys-panel'),status=$('.sys-status');
let session=null,loaded=null;
async function post(url,body,type='application/json'){
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':type},body,signal:AbortSignal.timeout(12000)});
 const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data?.error?.message||'auth_failed');return data;
}
async function idToken(force=false){
 if(!session)throw Error('signed_out');
 if(force||Date.now()>session.expires-120000){
  const d=await post('https://securetoken.googleapis.com/v1/token?key='+KEY,new URLSearchParams({grant_type:'refresh_token',refresh_token:session.refresh}),'application/x-www-form-urlencoded');
  session.token=d.id_token;session.refresh=d.refresh_token;session.expires=Date.now()+Number(d.expires_in||3600)*1000;
 }
 return session.token;
}
function render(){
 $('h2').textContent=t('系统维修与 AI','System & AI');
 $('.sys-scope').textContent=t('原内部工作站的超级管理员功能。请用内部工作站（spower-crm）的超级管理员帐号登录；权限由服务器核对，登录只保留在此页面，关闭即失效。','Super Admin tools moved from the internal workstation. Sign in with your internal workstation (spower-crm) Super Admin account. The server checks permissions; the sign-in lasts only while this page is open.');
 $('label[for=sysEmail]').textContent=t('内部工作站邮箱','Internal workstation email');
 $('label[for=sysPassword]').textContent=t('密码','Password');
 form.querySelector('button').textContent=t('登录','Sign in');
 const c=[['maint','维修控制','Maintenance controls','全站或仅 AG 的维修通知','Site-wide or AG-only notice'],['ai','AI 用量与开关','AI usage & controls','额度、用量与开关','Quota, usage and switches'],['visits','访问统计','Visitors','最近 30 天访问与 AG 生成','Last 30 days, AG generation'],['names','名称审核','Name review','同事提交的 Sales 名称：通过或不通过','Approve or decline Sales names']];
 for(const [k,zh,en,dz,de] of c){const b=$(`[data-act=${k}]`);b.querySelector('b').textContent=t(zh,en);b.querySelector('small').textContent=t(dz,de)}
 $('.sys-out').textContent=t('退出内部帐号','Sign out internal account');
 if(session)$('.sys-who').textContent=t('已登录：','Signed in: ')+session.email;
}
async function load(){
 window.__v2={ME:{uid:session.uid,email:session.email,getIdToken:force=>idToken(!!force)},IS_ADMIN:true};
 loaded??=Promise.all([import('./maint.mjs'),import('./ai.mjs'),import('./visits.mjs'),import('./names.mjs?v=1')]);
 await loaded;
}
form.onsubmit=async e=>{
 e.preventDefault();const btn=form.querySelector('button');btn.disabled=true;status.textContent=t('登录中…','Signing in…');
 try{
  const d=await post('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+KEY,JSON.stringify({email:$('#sysEmail').value.trim(),password:$('#sysPassword').value,returnSecureToken:true}));
  session={uid:d.localId,email:d.email,token:d.idToken,refresh:d.refreshToken,expires:Date.now()+Number(d.expiresIn||3600)*1000};
  $('#sysPassword').value='';
  const r=await fetch(endpoint+'/api/ai/admin/usage',{headers:{Authorization:'Bearer '+session.token},cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(r.status===403||r.status===401){session=null;throw Error('not_super')}
  if(!r.ok)throw Error('service');
  await load();form.hidden=true;panel.hidden=false;status.textContent='';render();window.countSpowerNames?.();
  window.dispatchEvent(new Event('spower-auth-change'));
 }catch(err){
  session=null;window.__v2=undefined;
  status.textContent=err.message==='not_super'?t('此帐号不是超级管理员。','This account is not a Super Admin.'):err.message==='service'?t('服务暂时不可用，请稍后再试。','Service unavailable. Please try later.'):t('登录失败：请检查邮箱和密码。','Sign-in failed. Check the email and password.');
 }finally{btn.disabled=false}
};
section.addEventListener('click',e=>{
 const act=e.target.closest('[data-act]')?.dataset.act;
 if(act&&session){status.textContent='';({maint:window.openSpowerMaintenanceAdmin,ai:window.openSpowerAIAdmin,visits:window.openSpowerVisits,names:window.openSpowerNames})[act]?.()}
});
$('.sys-out').onclick=()=>{session=null;window.__v2=undefined;window.dispatchEvent(new Event('spower-auth-change'));panel.hidden=true;form.hidden=false;status.textContent=t('已退出内部帐号。','Signed out.')};
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render();
