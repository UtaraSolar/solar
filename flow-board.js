/* Presentation only: reuse the original nodes so delegated actions and filters survive. */
(()=>{'use strict';
 const $=s=>document.querySelector(s);
 function mount(){
  // Legacy navigation can use replaceState, which does not emit hashchange.
  const route=(location.hash||'#home').slice(1);
  document.querySelectorAll('#flowNavigation [data-flow-route]').forEach(b=>b.setAttribute('aria-current',b.dataset.flowRoute===route?'page':'false'));
  const shell=$('#spcShell');if(!shell)return;
  document.body.classList.add('flow170');
  if(!$('#flowStageFilter')){
   const stages=$('#spcStages'),workspace=shell.querySelector('.spc-workspace');
   if(stages&&workspace){const box=document.createElement('details');box.id='flowStageFilter';const summary=document.createElement('summary');summary.innerHTML='<i class="fa-solid fa-filter" aria-hidden="true"></i><span></span>';box.append(summary,stages);workspace.before(box);}
  }
  const en=$('#langBtn')?.textContent.trim()==='中文';
  const labels=[['[data-view="work"]','工作清单','Worklist'],['[data-view="nurture"]','潜在仓库','Nurture'],['[data-view="aftercare"]','售后维护','Aftercare'],['[data-spc="import"]','极速导入','Quick import'],['[data-spc="new"]','新增客户','New customer'],['#spcMine','我的客户','My customers'],['#spcToolsBtn','工具','Tools']];
  for(const [selector,zh,english] of labels){const node=shell.querySelector(selector);if(!node)continue;const value=en?english:zh;const text=Array.from(node.childNodes).find(n=>n.nodeType===3&&n.textContent.trim());if(text&&text.textContent!==value)text.textContent=value;}
  $('#spcSearch')?.setAttribute('placeholder',en?'Search name, phone or location':'搜索姓名、电话或地区');
  $('#spcBranch')?.setAttribute('aria-label',en?'Branch':'分行');
  $('#spcSales')?.setAttribute('aria-label',en?'Sales':'销售');
  const title=shell.querySelector('.spc-title b'),titleText=en?'Customer workspace':'客户工作区';if(title&&title.textContent!==titleText)title.textContent=titleText;
  const metricLabels=en?['New this month','Confirmed','Install flow','Completed']:['本月新增','已确认','安装流程','已完成'];
  shell.querySelectorAll('#spcMetrics small').forEach((node,i)=>{if(metricLabels[i]&&node.textContent!==metricLabels[i])node.textContent=metricLabels[i]});
  const view=shell.querySelector('.spc-view-switch .on')?.dataset.view;
  if(view==='pipeline'){const heading=$('#spcViewTitle'),label=en?'Customer pipeline':'客户流程看板';if(heading&&heading.textContent!==label)heading.textContent=label;}
  const selected=$('#spcStages .spc-stage.on b')?.textContent|| (en?'All customers':'全部客户');
  const label=$('#flowStageFilter summary span'),labelText=(en?'Stage filter · ':'阶段筛选 · ')+selected;if(label&&label.textContent!==labelText)label.textContent=labelText;
 }
 let queued=false;
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;observer.disconnect();mount();observer.observe(document.body,{childList:true,subtree:true})})}
 const observer=new MutationObserver(schedule);
 observer.observe(document.body,{childList:true,subtree:true});schedule();
 document.addEventListener('click',e=>{if(e.target.closest('#spcStages .spc-stage')){const box=$('#flowStageFilter');if(box)box.open=false;schedule()}});
 // Escape belongs to the visible child modal, not the customer panel behind it.
 // Delegate dismissal to the existing close control; required profile gates stay locked.
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!document.body.classList.contains('flow170'))return;
  const modal=$('#kbModalOv');if(!modal)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(modal.dataset.profileRequired!=='1')modal.querySelector('#kbModalX')?.click();
 },true);
})();
