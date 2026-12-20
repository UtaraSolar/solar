import {enabled,endpoint,translate as t} from './config.mjs?v=17023';
const reasonLabels={unsupported_characters:['文字无法显示','Unsupported characters'],original_field_overflow:['内容超出固定区域','Content exceeds fixed area'],preview_render_failed:['预览显示异常','Preview display failure'],output_text_mismatch:['成品文字核对未通过','Output text mismatch'],details_changed:['生成期间资料改变','Details changed'],pdf_verification_failed:['PDF 核对未完成','PDF verification failed'],pdf_download_failed:['PDF 下载异常','PDF download failed'],pdf_preview_failed:['PDF 预览异常','PDF preview failed'],document_generation_failed:['文件生成异常','Document generation failed'],unknown:['未分类／旧记录','Unclassified / older record']};
const safeReason=value=>Object.hasOwn(reasonLabels,value)?value:'unknown';
if(enabled) {
 const style=document.createElement('style');style.textContent=`
 #siteVisitsDialog{box-sizing:border-box;width:min(960px,calc(100% - 32px));max-height:88dvh;overflow:auto;padding:28px;background:#111819;color:#eef0ec;border:1px solid #343c38;border-radius:22px;font:15px/1.6 system-ui,sans-serif}
 #siteVisitsDialog::backdrop{background:rgba(0,0,0,.75)}#siteVisitsDialog h2{margin:0 0 12px;font-size:25px}#siteVisitsDialog>p,#siteVisitsDialog small{color:#a7b0aa}#siteVisitsDialog button{background:#242d29;color:#f0cc78;border:1px solid #485244;border-radius:10px;padding:9px 16px;cursor:pointer}#siteVisitsDialog>button:first-child{float:right}#siteVisitsDialog button:focus-visible,#siteVisitsDialog summary:focus-visible{outline:2px solid #efc668;outline-offset:3px}
 #siteVisitsDialog .visit-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0}#siteVisitsDialog .visit-card{padding:16px;background:#1a2420;border:1px solid #344136;border-radius:14px;margin:0}#siteVisitsDialog .visit-card b{display:block;color:#efd080;font-size:27px;font-weight:650}#siteVisitsDialog section{margin:24px 0}#siteVisitsDialog details{border-top:1px solid #344136;margin-top:20px;padding-top:16px}#siteVisitsDialog summary{cursor:pointer;color:#e7c877}#siteVisitsDialog .visit-bar{display:flex;justify-content:space-between;gap:16px;padding:8px 12px;margin:7px 0;border-radius:8px;background:linear-gradient(90deg,#374432 var(--bar),#1b2320 var(--bar));font-variant-numeric:tabular-nums}#siteVisitsDialog .visit-record{border-bottom:1px solid #28332c;padding:10px 0;color:#b8c0b9}
 @media(max-width:600px){#siteVisitsDialog{padding:18px;border-radius:16px}#siteVisitsDialog .visit-cards{grid-template-columns:repeat(2,minmax(0,1fr))}#siteVisitsDialog .visit-card{padding:12px}#siteVisitsDialog .visit-bar{font-size:13px;flex-wrap:wrap}}`;document.head.append(style);
 let visitor;
 try {visitor=localStorage.getItem('spower-visitor');if(!/^[a-f0-9-]{36}$/i.test(visitor||'')){visitor=crypto.randomUUID();localStorage.setItem('spower-visitor',visitor);}}
 catch {visitor=crypto.randomUUID();}
 let previous='',last=0;
 async function record(action='page_view',reason) {
  if(document.visibilityState==='hidden'||navigator.doNotTrack==='1'||navigator.globalPrivacyControl) return;
  const hash=location.hash.split('?')[0],page=location.pathname.startsWith('/agreement')?'agreement':location.pathname.includes('instalment')?'instalment':hash==='#home'||!hash?'home':hash==='#admin'?'admin':hash==='#kb'?'knowledge':/^#(qt|quotation)/.test(hash)?'quotation':'other';
  const user=window.__v2?.ME,key=page+':'+(user?.uid||'anonymous');
  if(action==='page_view'&&key===previous&&Date.now()-last<300000) return;
  if(action==='page_view'){previous=key;last=Date.now();}
  try {
   const token=user?await user.getIdToken():null;
   const version=page==='agreement'?document.querySelector('.topbar .badge')?.textContent.match(/\b(\d{1,4}\.\d{1,4})\b/)?.[1]:null;
   await fetch(endpoint+'/api/site/visit',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({event:crypto.randomUUID(),visitor,page,action,device:matchMedia('(max-width: 767px)').matches?'mobile':'desktop',...(version?{version}:{}),...(action.endsWith('_failure')?{reason:safeReason(reason)}:{})}),signal:AbortSignal.timeout(10000)});
  } catch {/* Analytics must never block a work tool. */}
 }
 const run=()=>{void record();};
 window.addEventListener('ag-generation-result',event=>{
  const action=event.detail?.action;
  if(location.pathname.startsWith('/agreement')&&['word_success','word_failure','pdf_success','pdf_failure','preview_success','preview_failure'].includes(action))void record(action,event.detail?.reason);
 });
 window.addEventListener('hashchange',run);window.addEventListener('spower-auth-change',run);run();
 window.openSpowerVisits=async()=>{
  if(!window.__v2?.ME||!window.__v2?.IS_ADMIN) return;
  const dialog=document.createElement('dialog');dialog.id='siteVisitsDialog';
  const close=document.createElement('button');close.textContent=t('关闭','Close');close.onclick=()=>dialog.close();
  const heading=document.createElement('h2');heading.textContent=t('访问与生成统计','Visits & generation statistics');
  const note=document.createElement('p');note.textContent=t('员工身份来自已验证账号；匿名编号仅代表设备。仅记录页面、动作与时间，不记录填写内容。生成成功不代表文件已保存，取消与未填完整不计失败；预览单独计数。统计可能因隐私设置或限流遗漏。','Verified staff or anonymous devices. Only page, action and time are recorded. Success does not confirm a saved download. Cancellation and incomplete forms are excluded; previews are separate. Privacy settings and limits may omit events.');
  const content=document.createElement('div');content.textContent=t('读取中…','Loading…');
  const refresh=document.createElement('button');refresh.textContent=t('刷新','Refresh');
  const controller=new AbortController();
  const filters=document.createElement('div');filters.style.cssText='display:flex;gap:12px;flex-wrap:wrap;margin:16px 0';
  const field=(label,el)=>{const host=document.createElement('label');host.textContent=label;host.style.cssText='display:grid;gap:6px;min-width:140px;flex:1';el.style.cssText='box-sizing:border-box;width:100%;min-width:0;padding:10px;background:#18201e;color:#eef0ec;border:1px solid #485244;border-radius:8px';host.append(el);filters.append(host);return el;};
  const day=time=>new Date(time+8*3600000).toISOString().slice(0,10),today=day(Date.now());
  const from=field(t('开始日期（马来西亚）','From (Malaysia)'),document.createElement('input'));from.type='date';from.id='visitFrom';from.value=day(Date.now()-29*86400000);from.max=today;
  const to=field(t('结束日期（马来西亚）','To (Malaysia)'),document.createElement('input'));to.type='date';to.id='visitTo';to.value=today;to.max=today;
  const version=field(t('AG 版本','AG version'),document.createElement('select'));version.id='visitVersion';version.add(new Option(t('全部版本','All versions'),''));
  const reason=field(t('失败原因','Failure reason'),document.createElement('select'));reason.id='visitReason';reason.add(new Option(t('全部记录','All records'),''));for(const [code,label]of Object.entries(reasonLabels))reason.add(new Option(t(...label),code));
  const rangeNote=document.createElement('small');rangeNote.textContent=t('仅提供最近 30 天；旧记录没有版本或原因时显示「未分类／旧记录」，不会推测。匿名记录不能证明具体使用者身份。','Only the last 30 days are available. Older records without version or cause remain unclassified, not inferred. Anonymous records cannot identify a person.');
  dialog.append(close,heading,note,filters,rangeNote,refresh,content);document.body.append(dialog);dialog.showModal();
  dialog.addEventListener('close',()=>{controller.abort();dialog.remove();},{once:true});
  const load=async()=>{
   refresh.disabled=true;
   try {
    if(!from.value||!to.value||from.value>to.value||Date.parse(to.value)-Date.parse(from.value)>30*86400000)throw Error(t('请选择有效的日期范围：起止日期最多相隔 30 天；仅能查询最近 30 天内保留的记录。','Choose valid start and end dates no more than 30 days apart. Only records retained within the last 30 days are available.'));
    content.textContent=t('读取中…','Loading…');
    const token=await window.__v2.ME.getIdToken();
    const query=new URLSearchParams({from:from.value,to:to.value});if(version.value)query.set('version',version.value);if(reason.value)query.set('reason',reason.value);
    const response=await fetch(endpoint+'/api/site/admin/visits?'+query,{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)])});
    if(!response.ok) throw Error(response.status===403?t('仅超级管理员可查看','Super Admin only'):t('暂时无法读取','Temporarily unavailable'));
    const data=await response.json();content.replaceChildren();
    const selectedVersion=version.value;version.replaceChildren(new Option(t('全部版本','All versions'),''));for(const row of data.versions||[])if(row.version==='unknown'||/^\d{1,4}\.\d{1,4}$/.test(row.version))version.add(new Option(row.version==='unknown'?t('未分类／旧记录','Unclassified / older record'):row.version,row.version));if(selectedVersion&&!Array.from(version.options).some(o=>o.value===selectedVersion))version.add(new Option(selectedVersion,selectedVersion));version.value=selectedVersion;
    const cards=document.createElement('div');cards.className='visit-cards';
    const card=(label,value)=>{const row=document.createElement('p');row.className='visit-card';const number=document.createElement('b');number.textContent=String(value);row.append(number,document.createTextNode(label));return row};
    cards.append(card(t('页面访问','Page views'),data.summary.views),card(t('访问设备','Devices'),data.summary.devices),card(t('员工账号','Staff accounts'),data.summary.staff));content.append(cards);
    const pageNames={agreement:t('协议生成','Agreement'),home:t('首页','Home'),instalment:t('信用卡计算器','Instalment calculator'),knowledge:t('知识库','Knowledge'),quotation:t('报价工具','Quotation'),admin:t('管理页面','Administration'),other:t('其他页面','Other')};
    const pages=document.createElement('details'),pagesTitle=document.createElement('summary');pagesTitle.textContent=t('各工具访问','Visits by tool');pages.append(pagesTitle);
    for(const page of data.pages){const row=document.createElement('p');row.textContent=(pageNames[page.page]||t('其他页面','Other'))+' · '+page.views;pages.append(row);}content.append(pages);
    const labels={word_success:t('Word 生成成功','Word success'),word_failure:t('Word 生成失败','Word failure'),pdf_success:t('PDF 生成成功','PDF success'),pdf_failure:t('PDF 生成失败','PDF failure'),preview_success:t('PDF 预览成功','Preview success'),preview_failure:t('PDF 预览失败','Preview failure'),page_view:t('页面访问','Page views')};
    const actions=document.createElement('section'),title=document.createElement('h3');title.textContent=t('AG 生成动作','AG generation actions');actions.append(title);
    if(!data.actions)actions.append(document.createTextNode(t('后台尚未接入动作统计','Action statistics are not yet available')));
    else{const actionCards=document.createElement('div');actionCards.className='visit-cards';for(const key of Object.keys(labels).filter(k=>k!=='page_view'))actionCards.append(card(labels[key],data.actions.find(r=>r.action===key)?.count??0));actions.append(actionCards);}
    const coverage=document.createElement('small');coverage.textContent=t('动作统计仅从接入后开始，旧访问记录无法推算生成次数。','Action counts begin after integration; historical page views cannot establish generation counts.');actions.append(coverage);content.append(actions);
    if(data.errors){const section=document.createElement('section'),title=document.createElement('h3');title.textContent=t('失败原因分类','Failure categories');section.append(title);if(!data.errors.length)section.append(document.createTextNode(t('所选范围没有失败记录。','No failures in the selected range.')));for(const row of data.errors){const item=document.createElement('p');item.textContent=t(...reasonLabels[safeReason(row.reason)])+' · '+row.count;section.append(item);}content.append(section);}
    const trend=document.createElement('details'),trendTitle=document.createElement('summary');trendTitle.textContent=t('每日趋势 · 马来西亚时间','Daily trend · Malaysia time');trend.append(trendTitle);
    if(!data.daily)trend.append(document.createTextNode(t('暂未提供','Not available')));
    else if(!data.daily.length)trend.append(document.createTextNode(t('此期间暂无记录','No recorded events in this period')));
    else{const days=[...new Set(data.daily.map(r=>r.day))],max=Math.max(1,...days.map(day=>data.daily.filter(r=>r.day===day).reduce((sum,r)=>sum+r.count,0)));for(const day of days){const rows=data.daily.filter(r=>r.day===day),total=rows.reduce((sum,r)=>sum+r.count,0),row=document.createElement('p');row.className='visit-bar';row.style.setProperty('--bar',100*total/max+'%');row.textContent=day+' · '+rows.map(r=>(labels[r.action]||r.action)+': '+r.count).join(' / ');trend.append(row);}}
    content.append(trend);
    const list=document.createElement('details'),listTitle=document.createElement('summary');listTitle.textContent=t('最近记录 · 最多 100 条','Recent records · up to 100');list.append(listTitle);list.style.cssText='max-height:55vh;overflow:auto;overflow-wrap:anywhere';
    for(const visit of data.recent){const row=document.createElement('p');row.className='visit-record';row.textContent=(visit.staff_uid?(visit.staff_name||visit.staff_uid):t('匿名设备 ','Anonymous device ')+visit.visitor_key.slice(0,8))+' · '+(pageNames[visit.page]||t('其他页面','Other'))+' · '+(labels[visit.action]||labels.page_view)+' · '+t(visit.device==='mobile'?'手机':'电脑',visit.device==='mobile'?'Mobile':'Desktop')+' · '+new Date(visit.created_at).toLocaleString('en-GB',{timeZone:'Asia/Kuala_Lumpur'})+(visit.page==='agreement'?' · AG '+(visit.tool_version||t('旧记录','older record')):'')+(visit.action?.endsWith('_failure')?' · '+t(...reasonLabels[safeReason(visit.error_code)]):'');list.append(row);}
    content.append(list);
   } catch(error){if(!controller.signal.aborted) content.textContent=error.message;}
   finally{refresh.disabled=false;}
  };
  refresh.onclick=()=>{void load();};await load();
 };
 window.addEventListener('spower-auth-change',()=>document.getElementById('siteVisitsDialog')?.close());
}
