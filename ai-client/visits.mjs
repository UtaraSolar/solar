import {enabled,endpoint,translate as t} from './config.mjs?v=17023';
if(enabled) {
 let visitor;
 try {visitor=localStorage.getItem('spower-visitor');if(!/^[a-f0-9-]{36}$/i.test(visitor||'')){visitor=crypto.randomUUID();localStorage.setItem('spower-visitor',visitor);}}
 catch {visitor=crypto.randomUUID();}
 let previous='',last=0;
 async function record() {
  if(document.visibilityState==='hidden'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl) return;
  const hash=location.hash.split('?')[0],page=location.pathname.startsWith('/agreement')?'agreement':location.pathname.includes('instalment')?'instalment':hash==='#home'||!hash?'home':hash==='#admin'?'admin':hash==='#kb'?'knowledge':/^#(qt|quotation)/.test(hash)?'quotation':'other';
  const user=window.__v2?.ME,key=page+':'+(user?.uid||'anonymous');
  if(key===previous&&Date.now()-last<300000) return;
  previous=key;last=Date.now();
  try {
   const token=user?await user.getIdToken():null;
   await fetch(endpoint+'/api/site/visit',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({event:crypto.randomUUID(),visitor,page,device:matchMedia('(max-width: 767px)').matches?'mobile':'desktop'}),signal:AbortSignal.timeout(10000)});
  } catch {/* Analytics must never block a work tool. */}
 }
 const run=()=>{void record();};
 window.addEventListener('hashchange',run);window.addEventListener('spower-auth-change',run);run();
 window.openSpowerVisits=async()=>{
  if(!window.__v2?.ME||!window.__v2?.IS_ADMIN) return;
  const dialog=document.createElement('dialog');dialog.id='siteVisitsDialog';
  const close=document.createElement('button');close.textContent=t('关闭','Close');close.onclick=()=>dialog.close();
  const heading=document.createElement('h2');heading.textContent=t('访问统计 · 最近 30 天','Visits · last 30 days');
  const note=document.createElement('p');note.textContent=t('员工身份来自已验证账号；匿名编号仅代表设备。只记录页面和时间，不记录填写内容。统计可能因隐私设置或限流而遗漏。','Staff identity is verified; anonymous IDs represent devices only. No form content is recorded. Privacy settings and throttling may omit visits.');
  const content=document.createElement('div');content.textContent=t('读取中…','Loading…');
  const refresh=document.createElement('button');refresh.textContent=t('刷新','Refresh');
  const controller=new AbortController();
  dialog.append(close,heading,note,refresh,content);document.body.append(dialog);dialog.showModal();
  dialog.addEventListener('close',()=>{controller.abort();dialog.remove();},{once:true});
  const load=async()=>{
   refresh.disabled=true;
   try {
    const token=await window.__v2.ME.getIdToken();
    const response=await fetch(endpoint+'/api/site/admin/visits',{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)])});
    if(!response.ok) throw Error(response.status===403?t('仅超级管理员可查看','Super Admin only'):t('暂时无法读取','Temporarily unavailable'));
    const data=await response.json();content.replaceChildren();
    const stats=document.createElement('p');stats.textContent=t('访问次数 / 匿名及员工设备 / 员工账号：','Page views / devices / staff accounts: ')+[data.summary.views,data.summary.devices,data.summary.staff].join(' / ');content.append(stats);
    for(const page of data.pages){const row=document.createElement('p');row.textContent=page.page+' · '+page.views;content.append(row);}
    const list=document.createElement('div');list.style.cssText='max-height:55vh;overflow:auto;overflow-wrap:anywhere';
    for(const visit of data.recent){const row=document.createElement('p');row.textContent=(visit.staff_uid?(visit.staff_name||visit.staff_uid):t('匿名设备 ','Anonymous device ')+visit.visitor_key.slice(0,8))+' · '+visit.page+' · '+visit.device+' · '+new Date(visit.created_at).toLocaleString();list.append(row);}
    content.append(list);
   } catch(error){if(!controller.signal.aborted) content.textContent=error.message;}
   finally{refresh.disabled=false;}
  };
  refresh.onclick=()=>{void load();};await load();
 };
 window.addEventListener('spower-auth-change',()=>document.getElementById('siteVisitsDialog')?.close());
}
