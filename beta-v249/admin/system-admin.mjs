// System maintenance, AI usage & controls, and visitor stats — moved from the internal workstation.
// Uses the admin page's own sign-in (spower-crm). The gateway verifies the token and the live
// Super Admin role server-side; nothing here grants access. Tokens stay in memory only.
import {endpoint,translate as t} from './config.mjs';
const editor=document.getElementById('editor');
const section=document.createElement('section');section.id='system-admin';
section.innerHTML=`<h2></h2><p class="sys-scope"></p>
<div class="sys-panel" hidden><p class="sys-who"></p><div class="sys-grid">
<button type="button" data-act="maint"><b></b><small></small></button>
<button type="button" data-act="ai"><b></b><small></small></button>
<button type="button" data-act="visits"><b></b><small></small></button>
<button type="button" data-act="names"><b></b><small></small></button>
<button type="button" data-act="prices"><b></b><small></small></button></div></div>
<p class="sys-status" role="status"></p>`;
editor.append(section);
const $=s=>section.querySelector(s),panel=$('.sys-panel'),status=$('.sys-status');
let session=null,loaded=null;
async function idToken(){if(!session||Date.now()>=session.expires)throw Error('signed_out');return session.token}
function render(){
 $('h2').textContent=t('系统维修与 AI','System & AI');
 $('.sys-scope').textContent=session?t('维修、AI 用量、访问统计与同事名字。','Maintenance, AI usage, visitors and colleagues.'):t('这个账号没有系统管理权限。','This account has no system access.');
 const c=[['maint','维修控制','Maintenance controls','全站或仅 AG 的维修通知','Site-wide or AG-only notice'],['ai','AI 用量与开关','AI usage & controls','额度、用量与开关','Quota, usage and switches'],['visits','访问统计','Visitors','最近 30 天访问与 AG 生成','Last 30 days, AG generation'],['names','同事名字','Colleagues','可疑的名字、Block 和同事名单','Doubtful names, blocks and staff list'],['prices','价钱表','Price list','全部型号、附加费、电缆、AFA，直接改','All models, surcharges, cable and AFA, edit in place']];
 for(const [k,zh,en,dz,de] of c){const b=$(`[data-act=${k}]`);b.querySelector('b').textContent=t(zh,en);b.querySelector('small').textContent=t(dz,de)}
 if(session)$('.sys-who').textContent=t('已登录：','Signed in: ')+session.email;
}
async function load(){
 window.__v2={ME:{uid:session.uid,email:session.email,getIdToken:force=>idToken(!!force)},IS_ADMIN:true};
 loaded??=Promise.all([import('./maint.mjs'),import('./ai.mjs'),import('./visits.mjs'),import('./names.mjs?v=2'),import('./prices.mjs?v=1')]);
 await loaded;
}
window.spowerSystem={
 async start(next){
  const r=await fetch(endpoint+'/api/ai/admin/usage',{headers:{Authorization:'Bearer '+next.token},cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(r.status===401||r.status===403)return false;if(!r.ok)throw Error('service');
  session=next;await load();panel.hidden=false;status.textContent='';render();window.countSpowerNames?.();window.dispatchEvent(new Event('spower-auth-change'));return true;
 },
 stop(){if(!session)return;session=null;window.__v2=undefined;panel.hidden=true;render();window.dispatchEvent(new Event('spower-auth-change'))}
};
section.addEventListener('click',e=>{
 const act=e.target.closest('[data-act]')?.dataset.act;
 if(act&&session){status.textContent='';({maint:window.openSpowerMaintenanceAdmin,ai:window.openSpowerAIAdmin,visits:window.openSpowerVisits,names:window.openSpowerNames,prices:window.openSpowerPrices})[act]?.()}
});
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render();
