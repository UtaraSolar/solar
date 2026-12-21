/* SPOWER Sales Command Center — visual/workflow shell over the retained board. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id),v2=()=>window.__v2||{},ai=()=>window.SpAI||{};
  const isEn=()=>window.curLang==='en',say=(zh,en)=>isEn()?en:zh;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const dateMs=value=>{if(!value)return null;if(typeof value==='number')return value;if(typeof value?.toMillis==='function')return value.toMillis();if(/^\d{4}-\d{2}-\d{2}$/.test(String(value))){const [y,m,d]=String(value).split('-').map(Number);return new Date(y,m-1,d,9).getTime()}const n=Date.parse(value);return Number.isFinite(n)?n:null};
  const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
  const fmt=value=>{const n=dateMs(value);return n?new Date(n).toLocaleDateString(isEn()?'en-MY':'zh-CN',{month:'short',day:'numeric'}):'—'};
  const ago=value=>{const n=dateMs(value);if(!n)return say('未联系','No contact');const d=Math.max(0,Math.floor((Date.now()-n)/86400000));return d===0?say('今天','Today'):say(`${d} 天前`,`${d}d ago`)};
  const stages=()=>v2().STAGES||[];
  const stageText=card=>{const s=stages()[Number(card?.stage||0)]||{};return isEn()?s.en:s.zh};
  const outcomeText=key=>({interested:["有兴趣","Interested"],considering:["考虑中","Considering"],price_concern:["价格问题","Price concern"],no_reply:["没回复","No reply"],contact_later:["稍后联系","Contact later"],rejected:["已拒绝","Rejected"]}[key]||["未记录","Not recorded"])[isEn()?1:0];
  const statusText=card=>{const due=dateMs(card?.nextFollowAt);if(due&&due<=Date.now())return say('今天应跟进','Due today');return ({needs_reply:["需回复","Needs reply"],awaiting_customer:["等客户回复","Waiting customer"],follow_up_scheduled:["已安排","Scheduled"],follow_up_due:["应跟进","Follow-up due"],closed:["已结束","Closed"]}[card?.followUpStatus]||["需回复","Needs reply"])[isEn()?1:0]};
  const memory=card=>ai().salesMemoryForCard?.(card)||card?.salesMemory||{};
  const ownerName=card=>{const user=(v2().USERS||[]).find(u=>u.uid===card?.ownerUid);return user?.displayName||card?.ownerName||'—'};
  const validViews=['work','pipeline','nurture','aftercare'];
  let selectedId='',stageFilter=-1,view=validViews.includes(localStorage.getItem('spower_command_view'))?localStorage.getItem('spower_command_view'):'work',mine=false,branch='',sales='',pending=false,lastSignature='',filterSignature='',toolsReturnFocus=null,quickReturnFocus=null,activeTool='wa',toolActivity=[];
  const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function activeCards(){
    const q=($('spcSearch')?.value||'').trim().toLowerCase(),digits=/^[+\d\s().-]+$/.test(q)?q.replace(/\D/g,''):'';
    return (v2().CARDS||[]).filter(c=>!c.archiveType&&!c.doNotContact&&memory(c).lastOutcome!=='rejected')
      .filter(c=>stageFilter<0||Number(c.stage||0)===stageFilter)
      .filter(c=>!branch||c.branch===branch)
      .filter(c=>!sales||c.ownerUid===sales)
      .filter(c=>!mine||c.ownerUid===v2().ME?.uid)
      .filter(c=>!q||[c.name,c.address,c.branch,c.ownerName].some(x=>String(x||'').toLowerCase().includes(q))||(digits&&(c.phone||'').replace(/\D/g,'').includes(digits)));
  }
  function archiveCards(type){
    const q=($('spcSearch')?.value||'').trim().toLowerCase(),digits=/^[+\d\s().-]+$/.test(q)?q.replace(/\D/g,''):'';
    return (v2().CARDS||[]).filter(c=>c.archiveType===type)
      .filter(c=>!branch||c.branch===branch)
      .filter(c=>!sales||c.ownerUid===sales)
      .filter(c=>!mine||c.ownerUid===v2().ME?.uid)
      .filter(c=>!q||[c.name,c.address,c.branch,c.ownerName].some(x=>String(x||'').toLowerCase().includes(q))||(digits&&(c.phone||'').replace(/\D/g,'').includes(digits)))
      .sort((a,b)=>(dateMs(a.lastContactAt||a.updatedAt)||0)-(dateMs(b.lastContactAt||b.updatedAt)||0));
  }
  function bucket(card){
    const due=dateMs(card.nextFollowAt),today=dayStart(),tomorrow=today+86400000,last=dateMs(card.lastContactAt||card.updatedAt||card.createdAt)||0;
    if(due&&due<tomorrow)return 'today';
    if(!due&&(card.followUpStatus==='needs_reply'||Date.now()-last>3*86400000))return 'today';
    if(due&&due>=tomorrow)return 'upcoming';
    return 'waiting';
  }
  function priority(card){const due=dateMs(card.nextFollowAt),m=memory(card),last=dateMs(card.lastContactAt||card.updatedAt||card.createdAt)||0;return (due&&due<=Date.now()?1000:0)+(m.lastOutcome==='price_concern'?300:0)+(m.lastOutcome==='interested'?250:0)+Math.floor((Date.now()-last)/86400000)}
  function grouped(){const out={today:[],waiting:[],upcoming:[]};activeCards().forEach(c=>out[bucket(c)].push(c));out.today.sort((a,b)=>priority(b)-priority(a));out.waiting.sort((a,b)=>(dateMs(a.lastContactAt||a.updatedAt)||0)-(dateMs(b.lastContactAt||b.updatedAt)||0));out.upcoming.sort((a,b)=>(dateMs(a.nextFollowAt)||Infinity)-(dateMs(b.nextFollowAt)||Infinity));return out}
  function viewCards(){return view==='nurture'||view==='aftercare'?archiveCards(view):activeCards()}
  function current(){const cards=viewCards(),preferred=cards.find(c=>c.id===selectedId);if(view==='nurture'||view==='aftercare')return preferred||cards[0]||null;const ranked=ai().nextSalesActions?.(cards)||[];return preferred||ranked[0]?.card||cards[0]||null}

  function makeShell(){
    const main=$('kbMain');if(!main||$('spcShell'))return;
    document.body.classList.add('spc-on-kb');
    const quick=$('kbQuickTa')?.closest('.kb-card-ui');if(quick){quick.classList.add('spc-quick-card');const ov=document.createElement('div');ov.id='spcQuickOverlay';ov.className='spc-overlay';ov.hidden=true;ov.innerHTML='<div class="spc-overlay-card" role="dialog" aria-modal="true" aria-label="Quick import"><button type="button" class="spc-overlay-close" data-spc="close-import" aria-label="Close">×</button><div class="spc-overlay-slot"></div></div>';document.body.appendChild(ov);ov.querySelector('.spc-overlay-slot').appendChild(quick)}
    const shell=document.createElement('section');shell.id='spcShell';shell.innerHTML=`
      <header class="spc-commandbar">
        <div class="spc-title"><small>SPOWER</small><b>${say('销售指挥台','Sales Command Center')}</b></div>
        <label class="spc-search"><i class="weui-icon-search" aria-hidden="true"></i><input id="spcSearch" type="search" placeholder="${say('搜索姓名、电话或地区','Search name, phone or location')}" autocomplete="off"></label>
        <select id="spcBranch" aria-label="${say('分行','Branch')}"></select>
        <select id="spcSales" aria-label="${say('销售','Sales')}"></select>
        <button type="button" id="spcMine" class="spc-toggle" aria-pressed="false"><span></span>${say('我的客户','My customers')}</button>
        <button type="button" data-spc="import" class="spc-btn">${say('极速导入','Quick import')}</button>
        <button type="button" data-spc="new" class="spc-btn primary">${say('新增客户','New customer')}</button>
        <button type="button" id="spcToolsBtn" data-spc="tools" class="spc-tools-btn" aria-haspopup="dialog" aria-expanded="false"><span aria-hidden="true">+</span>${say('工具','Tools')}</button>
      </header>
      <div id="spcMetrics" class="spc-metrics"></div>
      <div class="spc-workspace">
        <nav id="spcStages" class="spc-stages" aria-label="${say('客户阶段','Customer stages')}"></nav>
        <main class="spc-center">
          <div class="spc-viewbar"><div><small id="spcViewEyebrow">SPOWER · ${say('每日工作清单','DAILY WORKLIST')}</small><h2 id="spcViewTitle">${say('今天先处理这些客户','Start with these customers')}</h2></div><div class="spc-view-switch"><button data-view="work">${say('工作清单','Worklist')}</button><button data-view="pipeline">Pipeline</button><button data-view="nurture">${say('潜在仓库','Nurture')}</button><button data-view="aftercare">${say('售后维护','Aftercare')}</button></div></div>
          <div id="spcLists"></div>
        </main>
        <aside id="spcDetail" class="spc-detail"></aside>
      </div>
      <div id="spcToolsBackdrop" class="spc-tools-backdrop" hidden>
        <aside id="spcToolsDrawer" class="spc-tools-drawer" role="dialog" aria-modal="true" aria-labelledby="spcToolsTitle" tabindex="-1">
          <header class="spc-tools-header"><div><small>SPOWER · MISSION CONTROL</small><h2 id="spcToolsTitle">${say('工具中心','Tools Center')}</h2></div><div class="spc-tools-header-state"><span>${say('内部工作台','Internal workspace')}</span><button type="button" data-spc="close-tools" class="spc-tools-close" aria-label="${say('关闭工具中心','Close tools center')}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div></header>
          <div class="spc-tools-layout">
            <nav class="spc-tools-rail" aria-label="${say('工具中心导航','Tools navigation')}">
              <div class="spc-tools-brand"><img src="/spower-logo.svg" alt=""><b>SPOWER</b><small>INTERNAL</small></div>
              <button class="on" type="button" data-tool-home><i class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i><span>${say('工具中心','Tools center')}</span></button>
              <button type="button" data-spc="worklist"><i class="fa-regular fa-address-card" aria-hidden="true"></i><span>${say('客户工作区','Customer workspace')}</span></button>
              <button type="button" data-spc="pipeline"><i class="fa-solid fa-chart-column" aria-hidden="true"></i><span>${say('销售指挥台','Sales command')}</span></button>
              <small>${say('团队与权限','TEAM & ACCESS')}</small>
              <button type="button" data-select-tool="admin"><i class="fa-solid fa-users-gear" aria-hidden="true"></i><span>${say('团队管理','Team admin')}</span></button>
              <button type="button" data-select-tool="special"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i><span>${say('权限管理','Access control')}</span></button>
              <small>${say('个人设置','PERSONAL')}</small>
              <button type="button" data-select-tool="profile"><i class="fa-regular fa-user" aria-hidden="true"></i><span>${say('我的资料','My profile')}</span></button>
              <div class="spc-tools-support"><b>${say('权限原则','Access policy')}</b><p>${say('工具按账号权限开放，受限功能不会提升权限。','Tools follow account permissions and never elevate access.')}</p></div>
            </nav>
            <section class="spc-tools-browser">
              <label class="spc-tool-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input id="spcToolSearch" type="search" autocomplete="off" placeholder="${say('搜索工具或动作','Search tools or actions')}"><kbd>Ctrl K</kbd></label>
              <div class="spc-tool-keyhelp"><span>↑↓ ${say('选择','Select')}</span><span>Enter ${say('打开','Open')}</span><span>Esc ${say('关闭','Close')}</span></div>
              <div class="spc-tools-list" role="group" aria-label="${say('工具列表','Tool list')}">
                <button type="button" data-select-tool="admin"><span class="spc-tool-index">01</span><span><b>${say('管理','Admin')}</b><small>${say('用户、团队与系统设置','Users, team and system settings')}</small></span><em data-tool-state></em></button>
                <button type="button" data-select-tool="special"><span class="spc-tool-index">02</span><span><b>${say('特殊授权','Special grant')}</b><small>${say('高级权限与操作授权','Advanced permissions and grants')}</small></span><em data-tool-state></em></button>
                <button type="button" data-select-tool="backup"><span class="spc-tool-index">03</span><span><b>${say('备份','Backup')}</b><small>${say('导出本机草稿与偏好','Export local drafts and preferences')}</small></span><em data-tool-state></em></button>
                <button type="button" data-select-tool="restore"><span class="spc-tool-index">04</span><span><b>${say('恢复','Restore')}</b><small>${say('从备份文件恢复本机数据','Restore local data from a backup')}</small></span><em data-tool-state></em></button>
                <button type="button" data-select-tool="wa"><span class="spc-tool-index">05</span><span><b>${say('WA：商业版','WA: Business')}</b><small>${say('切换 WhatsApp 打开方式','Switch WhatsApp opening mode')}</small></span><em data-tool-state></em></button>
                <button type="button" data-select-tool="compact"><span class="spc-tool-index">06</span><span><b>${say('紧凑视图','Compact view')}</b><small>${say('切换客户清单显示密度','Change customer list density')}</small></span><em class="spc-tool-switch" data-tool-state><i></i></em></button>
                <button type="button" data-select-tool="profile"><span class="spc-tool-index">07</span><span><b>${say('我的资料','My profile')}</b><small>${say('修改 Sales 显示姓名与电话号码','Edit Sales display name and phone')}</small></span><em data-tool-state></em></button>
              </div>
              <footer><small>${say('快速路线','QUICK ROUTES')}</small><div><button data-spc="worklist">${say('工作清单','Worklist')}</button><button data-spc="pipeline">Pipeline</button><button data-spc="nurture">${say('潜在仓库','Nurture')}</button><button data-spc="aftercare">${say('售后维护','Aftercare')}</button><button data-proxy="kbExportXlsBtn">${say('导出 Excel','Export Excel')}</button><button data-proxy="kbLogoutBtn">${say('退出','Sign out')}</button></div></footer>
            </section>
            <main id="spcToolWorkspace" class="spc-tool-workspace" aria-live="polite"></main>
            <aside id="spcToolRail" class="spc-tool-status"></aside>
          </div>
          <div id="spcToolToast" class="spc-tool-toast" role="status" aria-live="polite" hidden></div>
        </aside>
      </div>
    `;
    main.prepend(shell);document.body.appendChild($('spcToolsBackdrop'));bind(shell);renderFilters();schedule();
  }
  function renderFilters(){
    const b=$('spcBranch'),s=$('spcSales');if(!b||!s)return;const users=(v2().USERS||[]).filter(u=>u.active!==false),branches=[...new Set(users.map(u=>u.branch).filter(Boolean))].sort();
    const sig=[isEn(),branch,sales,branches.join('|'),users.map(u=>`${u.uid}:${u.displayName||u.email||''}:${u.active!==false}`).join('|')].join('~');if(sig===filterSignature)return;filterSignature=sig;
    b.innerHTML=`<option value="">${say('全部分行','All branches')}</option>${branches.map(x=>`<option ${branch===x?'selected':''}>${esc(x)}</option>`).join('')}`;
    s.innerHTML=`<option value="">${say('全部销售','All sales')}</option>${users.sort((a,z)=>(a.displayName||'').localeCompare(z.displayName||'')).map(u=>`<option value="${esc(u.uid)}" ${sales===u.uid?'selected':''}>${esc(u.displayName||u.email||'?')}</option>`).join('')}`;
  }
  function animateNumber(el,to){
    if(!el)return;const from=Number(el.dataset.value||0);el.dataset.value=String(to);
    if(reduceMotion()||from===to){el.textContent=to;return}
    const start=performance.now(),duration=460;function tick(now){const p=Math.min(1,(now-start)/duration),eased=1-Math.pow(1-p,3);el.textContent=String(Math.round(from+(to-from)*eased));if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick);
  }
  function renderMetrics(cards){
    const now=new Date(),monthStart=new Date(now.getFullYear(),now.getMonth(),1).getTime(),newCount=cards.filter(c=>(dateMs(c.createdAt)||0)>=monthStart).length,won=cards.filter(c=>Number(c.stage||0)>=2).length,install=cards.filter(c=>[3,4,5].includes(Number(c.stage||0))).length,done=cards.filter(c=>Number(c.stage||0)>=6).length;
    const host=$('spcMetrics'),values=[[say('本月新增','New this month'),newCount],[say('已确认','Confirmed'),won],[say('安装流程','Installation'),install],[say('已完成','Completed'),done]];
    if(host.children.length!==values.length)host.innerHTML=values.map(([k],i)=>`<div style="--spc-i:${i}"><small>${k}</small><b data-value="0">0</b></div>`).join('');
    [...host.children].forEach((item,i)=>{item.querySelector('small').textContent=values[i][0];animateNumber(item.querySelector('b'),values[i][1])});
  }
  function renderStages(cards){
    const all=(v2().CARDS||[]).filter(c=>!c.archiveType&&!c.doNotContact),ss=stages();$('spcStages').innerHTML=`<div class="spc-stage-head"><b>${say('全部阶段','All stages')}</b><span>${all.length}</span></div><button class="spc-stage ${stageFilter<0?'on':''}" data-stage="-1"><span class="spc-stage-no">•</span><b>${say('全部客户','All customers')}</b><em>${all.length}</em></button>`+ss.map((s,i)=>`<button class="spc-stage ${stageFilter===i?'on':''}" data-stage="${i}"><span class="spc-stage-no">${i+1}</span><b>${esc(isEn()?s.en:s.zh)}</b><em>${all.filter(c=>Number(c.stage||0)===i).length}</em></button>`).join('')+`<button class="spc-manage" data-proxy="kbAdminBtn">${say('管理客户与团队','Manage customers & team')}</button>`;
  }
  function row(card,index){const due=dateMs(card.nextFollowAt),today=dayStart(),dueClass=due&&due<today+86400000?'due':'',m=memory(card),owner=ownerName(card);return `<button type="button" class="spc-row ${selectedId===card.id?'on':''}" style="--spc-i:${index}" data-card="${esc(card.id)}"><span class="spc-star" aria-hidden="true">${dueClass?'●':'○'}</span><span class="spc-customer"><b>${esc(card.name||card.phone||say('未命名客户','Unnamed customer'))}</b><small>${esc(card.phone||'—')}${card.address?' · '+esc(card.address):card.branch?' · '+esc(card.branch):''}</small></span><span class="spc-stage-pill s${Number(card.stage||0)}">${esc(stageText(card)||'—')}<small>${esc(statusText(card))}</small></span><span class="spc-owner"><i>${esc(owner.slice(0,2).toUpperCase())}</i>${esc(owner)}</span><span class="spc-contact"><b>${fmt(card.lastContactAt||card.updatedAt)}</b><small>${ago(card.lastContactAt||card.updatedAt)}</small></span><span class="spc-follow ${dueClass}"><b>${fmt(card.nextFollowAt)}</b><small>${m.lastOutcome?esc(outcomeText(m.lastOutcome)):esc(statusText(card))}</small></span><span class="spc-chevron">›</span></button>`}
  function renderLists(groups){
    const sections=[['today',say('今天','Today')],['waiting',say('等待中','Waiting')],['upcoming',say('即将跟进','Upcoming')]];
    $('spcLists').innerHTML=sections.map(([key,label],sectionIndex)=>`<section class="spc-list" style="--spc-section:${sectionIndex}"><header><b>${label}</b><span>${groups[key].length}</span></header><div class="spc-table-head"><span>${say('客户','Customer')}</span><span>${say('阶段','Stage')}</span><span>${say('负责人','Owner')}</span><span>${say('最近联系','Last contact')}</span><span>${say('下次跟进','Next follow-up')}</span></div>${groups[key].length?groups[key].map((card,index)=>row(card,index)).join(''):`<p class="spc-empty">${say('这里暂时没有客户。','No customers here right now.')}</p>`}</section>`).join('');
  }
  function archiveReminder(card,type){const gap=type==='nurture'?7:30,last=dateMs(card.lastContactAt||card.updatedAt||card.createdAt)||0,days=Math.max(0,Math.floor((Date.now()-last)/86400000));return days>=gap?say(`已 ${days} 天，建议现在联系`,`${days} days — contact now`):say(`${days} 天前联系`,`Contacted ${days}d ago`)}
  function renderArchiveLists(type){
    const cards=archiveCards(type),title=type==='nurture'?say('潜在客户仓库','Nurture pool'):say('售后客户维护','Aftercare'),hint=type==='nurture'?say('暂时不占主看板；系统按 7 天节奏提醒回访。','Off the main board; revisit reminders use a 7-day rhythm.'):say('维系关系、处理售后问题并寻找转介绍机会。','Maintain relationships, handle issues and find referral opportunities.');
    $('spcLists').innerHTML=`<section class="spc-list spc-archive-list"><header><b>${title}</b><span>${cards.length}</span></header><p class="spc-archive-hint">${hint}</p><div class="spc-table-head"><span>${say('客户','Customer')}</span><span>${say('区域','Region')}</span><span>${say('负责人','Owner')}</span><span>${say('最近联系','Last contact')}</span><span>${say('提醒','Reminder')}</span></div>${cards.length?cards.map((card,index)=>{const owner=ownerName(card),open=(card.afterSalesReports||[]).filter(r=>!r.resolved).length;return `<button type="button" class="spc-row spc-archive-row ${selectedId===card.id?'on':''}" style="--spc-i:${index}" data-card="${esc(card.id)}"><span class="spc-star" aria-hidden="true">${archiveReminder(card,type).includes('现在')||archiveReminder(card,type).includes('now')?'●':'○'}</span><span class="spc-customer"><b>${esc(card.name||card.phone||say('未命名客户','Unnamed customer'))}</b><small>${esc(card.phone||'—')}${open?` · ${open} ${say('项待处理','open issue(s)')}`:''}</small></span><span class="spc-stage-pill">${type==='nurture'?say('潜在客户','Nurture'):say('售后客户','Aftercare')}<small>${esc(card.branch||'—')}</small></span><span class="spc-owner"><i>${esc(owner.slice(0,2).toUpperCase())}</i>${esc(owner)}</span><span class="spc-contact"><b>${fmt(card.lastContactAt||card.updatedAt)}</b><small>${ago(card.lastContactAt||card.updatedAt)}</small></span><span class="spc-follow"><b>${esc(archiveReminder(card,type))}</b><small>${type==='aftercare'?say('关系维护','Relationship care'):say('回访机会','Revisit opportunity')}</small></span><span class="spc-chevron">›</span></button>`}).join(''):`<p class="spc-empty">${say('这里暂时没有客户。','No customers here right now.')}</p>`}</section>`;
  }
  function actionLabel(value){const key=String(value||'');const labels={answer_interest:['回应客户意向','Respond to interest'],wait_for_decision:['等待客户决定','Wait for decision'],address_price_concern:['回应价格疑问','Address pricing concerns'],retry_follow_up:['再次跟进','Follow up again'],follow_up_later:['稍后联系','Contact later'],close:['停止跟进','Closed'],wait_for_reply:['等待客户回复','Wait for reply']};if(labels[key])return say(...labels[key]);if(/^follow_up_\d{4}-\d{2}-\d{2}$/.test(key))return say('按计划跟进','Follow up as scheduled');return key?key.replaceAll('_',' '):say('等待下一步','Waiting for next step')}
  function renderDetail(card){
    const host=$('spcDetail');if(!card){host.innerHTML=`<div class="spc-detail-empty"><b>${say('选择客户','Select a customer')}</b><p>${say('从工作清单选择客户，在这里查看下一步与操作。','Choose a customer from the worklist to view next steps and actions.')}</p></div>`;return}
    if(card.archiveType){const type=card.archiveType,owner=ownerName(card),open=(card.afterSalesReports||[]).filter(r=>!r.resolved).length;host.innerHTML=`<div class="spc-detail-content"><button class="spc-detail-close" data-spc="close-detail" aria-label="Close">×</button><div class="spc-detail-top"><span class="spc-status">${type==='nurture'?say('潜在客户','Nurture'):say('售后维护','Aftercare')}</span></div><h2>${esc(card.name||card.phone||say('未命名客户','Unnamed customer'))}</h2><p class="spc-detail-contact">${esc(card.phone||'—')}${card.address?' · '+esc(card.address):card.branch?' · '+esc(card.branch):''}</p><div class="spc-detail-facts"><div><small>${say('负责人','Owner')}</small><b>${esc(owner)}</b></div><div><small>${say('最近联系','Last contact')}</small><b>${fmt(card.lastContactAt||card.updatedAt)}</b></div><div><small>${say('待处理报备','Open issues')}</small><b>${open}</b></div></div><section class="spc-next"><small>${say('维护提醒','CARE REMINDER')}</small><h3>${esc(archiveReminder(card,type))}</h3><p>${type==='nurture'?say('适合重新确认客户意向。','Reconfirm the customer’s interest.'):say('维系关系并关注转介绍机会。','Maintain the relationship and referral opportunity.')}</p></section><section class="spc-primary"><small>${say('联系客户','CONTACT')}</small><div><button data-card-ai="${esc(card.id)}">AI Reply</button><button data-card-wa="${esc(card.id)}">WhatsApp</button></div></section><div class="spc-confirm"><b>${say('发送前需由 Sales 确认','Sales confirmation required')}</b><p>${say('打开 WhatsApp 不等于已发送，确认后才更新客户状态。','Opening WhatsApp does not mark the message as sent.')}</p></div><section class="spc-secondary"><small>${say('客户维护','CUSTOMER CARE')}</small><div><button data-card-open="${esc(card.id)}">${say('打开资料','Open details')}</button><button data-card-asr="${esc(card.id)}">${say('售后报备','Report issue')}</button><button data-card-unarchive="${esc(card.id)}">${say('移回看板','Back to board')}</button></div></section></div>`;return}
    const m=memory(card),due=dateMs(card.nextFollowAt),status=statusText(card),owner=ownerName(card);host.innerHTML=`<div class="spc-detail-content"><button class="spc-detail-close" data-spc="close-detail" aria-label="Close">×</button><div class="spc-detail-top"><div><span class="spc-status">${esc(status)}</span>${due&&due<=Date.now()?`<span class="spc-status due">${say('今天到期','Due today')}</span>`:''}</div><button data-spc="more-card" class="spc-more">•••</button></div><h2>${esc(card.name||card.phone||say('未命名客户','Unnamed customer'))}</h2><p class="spc-detail-contact">${esc(card.phone||'—')}${card.address?' · '+esc(card.address):card.branch?' · '+esc(card.branch):''}</p><div class="spc-detail-facts"><div><small>${say('负责人','Owner')}</small><b>${esc(owner)}</b></div><div><small>${say('阶段','Stage')}</small><b>${esc(stageText(card)||'—')}</b></div><div><small>${say('最近联系','Last contact')}</small><b>${fmt(card.lastContactAt||card.updatedAt)}</b></div></div><section class="spc-next"><small>${say('下一步','NEXT ACTION')}</small><h3>${esc(actionLabel(m.nextAction))}</h3><p>${card.nextFollowAt?say(`安排于 ${fmt(card.nextFollowAt)}`,`Scheduled for ${fmt(card.nextFollowAt)}`):say('尚未安排日期','No date scheduled')}</p></section><section class="spc-primary"><small>${say('主要操作','PRIMARY ACTIONS')}</small><div><button data-card-ai="${esc(card.id)}">AI Reply</button><button data-card-wa="${esc(card.id)}">WhatsApp</button></div></section><div class="spc-confirm"><b>${say('发送前需由 Sales 确认','Sales confirmation required')}</b><p>${say('打开 WhatsApp 不等于已发送，确认后才更新客户状态。','Opening WhatsApp does not mark the message as sent.')}</p></div><section class="spc-secondary"><small>${say('其他操作','OTHER ACTIONS')}</small><div><button data-card-open="${esc(card.id)}">${say('打开资料','Open details')}</button><button data-card-move="-1" data-id="${esc(card.id)}" ${Number(card.stage||0)<=0?'disabled':''}>${say('上一阶段','Previous')}</button><button data-card-move="1" data-id="${esc(card.id)}" ${Number(card.stage||0)>=8?'disabled':''}>${say('下一阶段','Next')}</button><button data-card-copy="${esc(card.id)}">${say('安装交接','Install copy')}</button></div></section><section class="spc-recent"><small>${say('最近状态','RECENT STATE')}</small><dl><div><dt>${say('最近结果','Recent outcome')}</dt><dd>${esc(outcomeText(m.lastOutcome))}</dd></div><div><dt>Sales Memory</dt><dd>${[m.priceConcern?say('价格问题','Price concern'):'',m.batteryInterest?say('关注电池','Battery interest'):'',m.waitingDecision?say('等待决定','Waiting decision'):''].filter(Boolean).join(' · ')||say('尚未补充','Not added yet')}</dd></div><div><dt>${say('最后更新','Last update')}</dt><dd>${fmt(card.updatedAt)}</dd></div></dl></section></div>`;
  }
  function render(){
    const shell=$('spcShell');if(!shell)return;const all=activeCards(),visible=viewCards(),groups=grouped(),card=current();if(card)selectedId=card.id;const query=($('spcSearch')?.value||'').trim();const sig=[isEn(),view,stageFilter,mine,branch,sales,query,visible.map(c=>`${c.id}:${c.updatedAt}:${c.followUpStatus}:${c.nextFollowAt}:${c.archiveType}:${(c.afterSalesReports||[]).length}`).join('|'),selectedId].join('~');if(sig===lastSignature)return;lastSignature=sig;
    if(!shell.dataset.spcAnimated&&all.length){shell.dataset.spcAnimated='1';shell.classList.add('spc-first-render');setTimeout(()=>shell.classList.remove('spc-first-render'),560)}
    document.body.classList.toggle('spc-pipeline',view==='pipeline');document.body.classList.toggle('spc-archive-view',view==='nurture'||view==='aftercare');shell.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===view));const labels=view==='nurture'?[say('客户培育','NURTURE'),say('潜在客户仓库','Nurture pool')]:view==='aftercare'?[say('长期关系','AFTERCARE'),say('售后客户维护','Aftercare')]:[say('每日工作清单','DAILY WORKLIST'),say('今天先处理这些客户','Start with these customers')];if($('spcViewEyebrow'))$('spcViewEyebrow').textContent=`SPOWER · ${labels[0]}`;if($('spcViewTitle'))$('spcViewTitle').textContent=labels[1];renderMetrics((v2().CARDS||[]).filter(c=>!c.archiveType));renderStages(all);if(view==='nurture'||view==='aftercare')renderArchiveLists(view);else renderLists(groups);renderDetail(view==='pipeline'?null:card);
  }
  function hostMobileDetail(open){$('spcDetail')?.classList.toggle('mobile-open',!!open)}
  function syncLegacyFilters(){const br=$('v9Br'),sl=$('v9Sl');if(br){br.value=branch;br.dispatchEvent(new Event('change',{bubbles:true}))}if(sl){sl.value=sales;sl.dispatchEvent(new Event('change',{bubbles:true}))}}
  function openWa(card){if(!card)return;try{ai().openSalesWhatsAppBeta?.(card,'');ai().confirmSalesSentBeta?.(card)}catch(err){alert(err.message||say('无法打开 WhatsApp','Could not open WhatsApp'))}}
  function proxy(id){const target=$(id);if(target&&!target.classList.contains('v2-hide'))target.click();else if(target)target.click()}
  function toolAllowed(key){const role=window.__v5Role?.()||'sales';if(key==='admin')return !!v2().IS_ADMIN;if(key==='special')return !!v2().IS_ADMIN||role==='vice';return true}
  function toolInfo(key){
    const data={
      admin:{icon:'fa-users-gear',title:["管理","Admin"],sub:["用户、团队与系统设置","Users, team and system settings"],body:["集中管理团队成员、账号状态与系统级设置。所有变更继续沿用现有权限检查。","Manage team members, account status and system settings with the existing permission checks."],action:["打开管理","Open admin"]},
      special:{icon:'fa-shield-halved',title:["特殊授权","Special grant"],sub:["高级权限与操作授权","Advanced permissions and grants"],body:["查看与处理高级操作授权。进入后仍由原有角色规则决定可见和可执行范围。","Review advanced action grants. Existing role rules still control visibility and access."],action:["查看授权","View grants"]},
      backup:{icon:'fa-box-archive',title:["备份","Backup"],sub:["导出本机草稿与偏好","Export local drafts and preferences"],body:["下载本机保存的工作草稿与个人偏好，用于迁移或保留当前工作环境。","Download locally stored drafts and preferences for migration or safekeeping."],action:["开始备份","Start backup"]},
      restore:{icon:'fa-file-arrow-up',title:["恢复","Restore"],sub:["从备份文件恢复本机数据","Restore local data from a backup"],body:["选择由 SPOWER 产生的备份文件。系统会先读取文件，再由原有恢复流程处理。","Choose a SPOWER backup file. The existing restore flow validates it before applying data."],action:["选择备份文件","Choose backup file"]},
      wa:{icon:'fa-whatsapp',brand:true,title:["WA：商业版","WA: Business"],sub:["切换 WhatsApp 打开方式","Switch WhatsApp opening mode"],body:["选择 WhatsApp 的打开模式。商业版适合团队工作流程；普通版适合个人装置。这里只改变打开方式，不会自动发送消息。","Choose how WhatsApp opens. Business suits team workflows; Personal suits individual devices. This never sends a message automatically."],action:["应用设置","Apply setting"]},
      compact:{icon:'fa-table-list',title:["紧凑视图","Compact view"],sub:["切换客户清单显示密度","Change customer list density"],body:["让工作清单在同一屏显示更多客户，同时保留客户、阶段、负责人和跟进状态。","Fit more customers on one screen while preserving customer, stage, owner and follow-up status."],action:["应用显示密度","Apply density"]},
      profile:{icon:'fa-user-pen',title:["我的资料","My profile"],sub:["修改 Sales 显示姓名与电话号码","Edit Sales display name and phone"],body:["姓名与电话号码会用于团队识别与客户负责人显示。首次缺失时必须填写，之后可随时更新。","Your name and phone identify you across the team and customer ownership. Missing details are required once and remain editable."],action:["编辑我的资料","Edit my profile"]}
    };const item=data[key]||data.wa;return {key,...item,title:item.title[isEn()?1:0],sub:item.sub[isEn()?1:0],body:item.body[isEn()?1:0],action:item.action[isEn()?1:0]}
  }
  function toolStateText(key){const allowed=toolAllowed(key),waBiz=(localStorage.getItem('spower_wa_mode')||'biz')==='biz',compact=document.body.classList.contains('v16-compact'),profileOk=v2().MEDOC?.displayName&&v2().MEDOC?.phone;if(!allowed)return say('需权限','Locked');if(key==='admin'||key==='special')return say('可使用','Available');if(key==='wa')return waBiz?say('商业版','Business'):say('普通版','Personal');if(key==='compact')return compact?say('已开启','On'):say('标准','Standard');if(key==='profile')return profileOk?say('已完成','Complete'):say('需填写','Required');return say('就绪','Ready')}
  function addToolActivity(key,textValue){toolActivity.unshift({key,text:textValue||toolStateText(key),time:new Date().toLocaleTimeString(isEn()?'en-MY':'zh-CN',{hour:'2-digit',minute:'2-digit'})});toolActivity=toolActivity.slice(0,6)}
  function showToolToast(message){const toast=$('spcToolToast');if(!toast)return;toast.innerHTML=`<i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>${esc(message)}</span><button type="button" data-spc="dismiss-tool-toast" aria-label="${say('关闭提示','Dismiss')}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;toast.hidden=false;requestAnimationFrame(()=>toast.classList.add('show'));clearTimeout(showToolToast.timer);showToolToast.timer=setTimeout(()=>{toast.classList.remove('show');setTimeout(()=>toast.hidden=true,180)},3200)}
  function renderToolWorkspace(){
    const host=$('spcToolWorkspace'),rail=$('spcToolRail');if(!host||!rail)return;const t=toolInfo(activeTool),allowed=toolAllowed(activeTool),waBiz=(localStorage.getItem('spower_wa_mode')||'biz')==='biz',compact=document.body.classList.contains('v16-compact'),profile=v2().MEDOC||{};
    let control='';
    if(activeTool==='wa')control=`<div class="spc-tool-options" role="radiogroup"><button type="button" data-tool-choice="biz" class="${waBiz?'on':''}" aria-checked="${waBiz}"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i><b>${say('商业版（推荐）','Business (recommended)')}</b><small>${say('功能更完整，适合团队销售流程','Full team sales workflow')}</small></button><button type="button" data-tool-choice="personal" class="${!waBiz?'on':''}" aria-checked="${!waBiz}"><i class="fa-regular fa-message" aria-hidden="true"></i><b>${say('普通版','Personal')}</b><small>${say('基础聊天与群组功能','Basic chat and group use')}</small></button></div>`;
    else if(activeTool==='compact')control=`<div class="spc-density-preview"><div><span></span><span></span><span></span><span></span></div><section><b>${compact?say('紧凑密度','Compact density'):say('标准密度','Standard density')}</b><small>${compact?say('同屏显示更多客户','More customers per screen'):say('阅读空间更宽松','More comfortable spacing')}</small><em class="spc-tool-switch ${compact?'on':''}"><i></i></em></section></div>`;
    else if(activeTool==='profile')control=`<div class="spc-profile-summary"><i class="fa-regular fa-user" aria-hidden="true"></i><div><small>${say('当前显示姓名','Current display name')}</small><b>${esc(profile.displayName||say('尚未填写','Not provided'))}</b><span>${esc(profile.phone||say('电话号码尚未填写','Phone not provided'))}${profile.branch?' · '+esc(profile.branch):''}</span></div></div>`;
    else control=`<div class="spc-tool-summary"><i class="fa-solid ${t.icon}" aria-hidden="true"></i><div><b>${t.sub}</b><small>${activeTool==='restore'?say('仅支持 SPOWER 备份文件','SPOWER backup files only'):say('继续使用现有安全流程','Uses the existing safe workflow')}</small></div></div>`;
    host.innerHTML=`<button type="button" class="spc-tool-mobile-back" data-spc="tool-list"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i>${say('返回工具列表','Back to tools')}</button><div class="spc-tool-heading"><span class="spc-tool-hero-icon"><i class="${t.brand?'fa-brands':'fa-solid'} ${t.icon}" aria-hidden="true"></i></span><div><small>SPOWER · ${String(activeTool).toUpperCase()}</small><h3>${esc(t.title)}</h3><p>${esc(t.sub)}</p></div></div><p class="spc-tool-description">${esc(t.body)}</p><section class="spc-tool-control"><small>${say('当前设置','CURRENT SETTING')}</small>${control}</section><button type="button" class="spc-tool-apply" data-tool="${esc(activeTool)}" ${allowed?'':'disabled'}><span>${allowed?esc(t.action):say('当前账号无权限','Not available for this account')}</span><kbd>Enter</kbd></button><p class="spc-tool-local-note"><i class="fa-solid fa-circle-info" aria-hidden="true"></i>${activeTool==='wa'?say('打开 WhatsApp 不等于已发送，仍需由 Sales 确认。','Opening WhatsApp never marks a message as sent; Sales confirmation is still required.'):say('所有操作继续遵守原有账号权限与数据规则。','Every action continues to follow existing account permissions and data rules.')}</p>`;
    const activity=toolActivity.length?toolActivity.map(x=>{const m=toolInfo(x.key);return `<li><i class="${m.brand?'fa-brands':'fa-solid'} ${m.icon}" aria-hidden="true"></i><span><b>${esc(m.title)}</b><small>${esc(x.text)}</small></span><time>${esc(x.time)}</time></li>`}).join(''):`<li class="empty"><i class="fa-regular fa-clock" aria-hidden="true"></i><span>${say('本次尚无工具操作','No tool activity this session')}</span></li>`;
    rail.innerHTML=`<section><small>${say('访问状态','ACCESS STATUS')}</small><div class="spc-access-row"><span>${say('工具访问','Tool access')}</span><b class="${allowed?'ok':'locked'}">${allowed?say('已授权','Authorized'):say('受限制','Restricted')} <i class="fa-solid ${allowed?'fa-circle-check':'fa-lock'}" aria-hidden="true"></i></b></div><div class="spc-access-row"><span>${say('当前状态','Current state')}</span><b>${esc(toolStateText(activeTool))}</b></div></section><section><div class="spc-status-title"><small>${say('最近工具活动','RECENT ACTIVITY')}</small><button type="button" data-spc="clear-tool-activity">${say('清除','Clear')}</button></div><ul class="spc-tool-activity">${activity}</ul></section><section class="spc-permission-card"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i><div><b>${say('权限提示','Access note')}</b><p>${say('工具会按账号权限开放；受限功能不会提升权限。','Tools follow account permissions; restricted features never elevate access.')}</p></div></section>`;
    if(activeTool==='admin'&&!allowed&&['pending','error'].includes(v2().adminAccessState)){
      const pending=v2().adminAccessState==='pending',label=pending?say('正在核对管理员身份…','Checking administrator access…'):say('权限读取失败，请重新核对','Access check failed. Please retry');
      const caption=host.querySelector('[data-tool="admin"] span');if(caption)caption.textContent=label;
      if(!pending){const retry=document.createElement('button');retry.type='button';retry.className='spc-tool-apply';retry.textContent=say('重新核对权限','Recheck access');retry.onclick=()=>void v2().refreshAdminAccess?.();host.append(retry);}
    }
    host.querySelectorAll('[data-tool-choice]').forEach(btn=>btn.setAttribute('role','radio'));
    host.tabIndex=-1;
    $('spcToolsDrawer')?.querySelectorAll('[data-select-tool]').forEach(btn=>{btn.classList.toggle('on',btn.dataset.selectTool===activeTool);btn.setAttribute('aria-current',String(btn.dataset.selectTool===activeTool))});
  }
  function selectTool(key,focusWorkspace=false){if(!['admin','special','backup','restore','wa','compact','profile'].includes(key))return;activeTool=key;renderToolsState();renderToolWorkspace();if(innerWidth<=820){$('spcToolsDrawer')?.classList.add('show-workspace');if(focusWorkspace)$('spcToolWorkspace')?.focus?.()}}
  function renderToolsState(){
    const drawer=$('spcToolsDrawer');if(!drawer)return;const waBiz=(localStorage.getItem('spower_wa_mode')||'biz')==='biz',compact=document.body.classList.contains('v16-compact');
    drawer.querySelectorAll('[data-select-tool]').forEach(btn=>{const key=btn.dataset.selectTool,allowed=toolAllowed(key),state=btn.querySelector('[data-tool-state]');btn.disabled=false;btn.classList.toggle('locked',!allowed);btn.setAttribute('aria-disabled',String(!allowed));if(!state)return;
      if(!allowed)state.textContent=say('需权限','Locked');else if(key==='admin'||key==='special')state.textContent=say('可使用','Available');else if(key==='wa'){state.textContent=waBiz?say('商业版','Business'):say('普通版','Personal');btn.setAttribute('aria-pressed',String(waBiz))}else if(key==='compact'){state.classList.toggle('on',compact);btn.setAttribute('aria-pressed',String(compact))}else if(key==='profile'){state.textContent=v2().MEDOC?.displayName&&v2().MEDOC?.phone?say('已完成','Complete'):say('需填写','Required');state.dataset.tone=v2().MEDOC?.displayName&&v2().MEDOC?.phone?'ok':''}
    });
  }
  window.addEventListener('spower-admin-access',()=>{renderToolsState();if($('spcToolsBackdrop')&&!$('spcToolsBackdrop').hidden)renderToolWorkspace();});
  function openTools(trigger){
    clearTimeout(closeTools.timer);
    const ov=$('spcToolsBackdrop'),drawer=$('spcToolsDrawer');if(!ov||!drawer)return;toolsReturnFocus=trigger||document.activeElement;renderToolsState();renderToolWorkspace();drawer.classList.remove('show-workspace');ov.hidden=false;document.body.classList.add('spc-tools-open','spb-modal-open');$('spcToolsBtn')?.setAttribute('aria-expanded','true');requestAnimationFrame(()=>{ov.classList.add('open');drawer.focus()});
  }
  function closeTools(restoreFocus=true){
    const ov=$('spcToolsBackdrop');if(!ov||ov.hidden)return;clearTimeout(closeTools.timer);ov.classList.remove('open');document.body.classList.remove('spc-tools-open','spb-modal-open');$('spcToolsBtn')?.setAttribute('aria-expanded','false');const done=()=>{ov.hidden=true;if(restoreFocus)toolsReturnFocus?.focus?.()};if(reduceMotion()||!restoreFocus)done();else closeTools.timer=setTimeout(done,220);
  }
  function setToolState(key,textValue,tone){$('spcToolsDrawer')?.querySelectorAll(`[data-select-tool="${key}"] [data-tool-state]`).forEach(state=>{state.textContent=textValue;state.dataset.tone=tone||''})}
  function runTool(key){
    if(!toolAllowed(key))return;
    if(key==='admin'){closeTools(false);proxy('kbAdminBtn');return}
    if(key==='special'){closeTools(false);if($('v16SgBtn'))proxy('v16SgBtn');else window.openSpecialGrantPanel?.();return}
    if(key==='backup'){setToolState(key,say('正在准备','Preparing'));setTimeout(()=>{proxy('kbBackupBtn');setToolState(key,say('已开始下载','Download started'),'ok');addToolActivity(key,say('已开始下载','Download started'));renderToolWorkspace();showToolToast(say('备份下载已开始','Backup download started'))},90);return}
    if(key==='restore'){setToolState(key,say('等待选择','Choose file'));proxy('kbRestoreBtn');return}
    if(key==='wa'){const choice=$('spcToolWorkspace')?.querySelector('[data-tool-choice].on')?.dataset.toolChoice,current=(localStorage.getItem('spower_wa_mode')||'biz')==='biz'?'biz':'personal';if(choice&&choice!==current)proxy('v10Wa');setTimeout(()=>{renderToolsState();addToolActivity(key,toolStateText(key));renderToolWorkspace();showToolToast(say('WhatsApp 打开方式已更新','WhatsApp opening mode updated'))},0);return}
    if(key==='compact'){proxy('kbDensityBtn');setTimeout(()=>{renderToolsState();addToolActivity(key,toolStateText(key));renderToolWorkspace();showToolToast(say('客户清单密度已更新','Customer list density updated'))},0);return}
    if(key==='profile'){closeTools(false);window.openSalesProfile?.()}
  }
  function closeQuick(restoreFocus=true){const ov=$('spcQuickOverlay');if(!ov)return;clearTimeout(closeQuick.timer);ov.classList.remove('open');document.body.classList.remove('spb-modal-open');const done=()=>{ov.hidden=true;if(restoreFocus)quickReturnFocus?.focus?.()};if(!restoreFocus||reduceMotion())done();else closeQuick.timer=setTimeout(done,180)}
  function bind(shell){
    window.addEventListener('spower-before-modal',()=>{if(!$('spcQuickOverlay')?.hidden)closeQuick(false)});
    $('spcSearch').addEventListener('input',e=>{const old=$('kbSearch');if(old){old.value=e.target.value;old.dispatchEvent(new Event('input',{bubbles:true}))}lastSignature='';schedule()});
    $('spcBranch').onchange=e=>{branch=e.target.value;syncLegacyFilters();schedule()};$('spcSales').onchange=e=>{sales=e.target.value;syncLegacyFilters();schedule()};
    const handleClick=e=>{const hit=e.target.closest('button,[data-card]');if(!hit)return;
      if(hit.dataset.spc==='import')clearTimeout(closeQuick.timer);
      if(hit.dataset.spc==='more-card'){const card=current();if(card)v2().openCardModal?.(card);return}
      if(hit.dataset.stage!=null){stageFilter=Number(hit.dataset.stage);if(view==='nurture'||view==='aftercare')view='work';lastSignature='';schedule();return}
      if(hit.dataset.card){selectedId=hit.dataset.card;lastSignature='';render();if(innerWidth<=820)hostMobileDetail(true);return}
      if(hit.dataset.view){view=hit.dataset.view;selectedId='';localStorage.setItem('spower_command_view',view);lastSignature='';schedule();return}
      if(hit.dataset.selectTool){selectTool(hit.dataset.selectTool,true);return}
      if(hit.dataset.tool){runTool(hit.dataset.tool);return}
      if(hit.hasAttribute('data-tool-home')){$('spcToolsDrawer')?.classList.remove('show-workspace');$('spcToolSearch')?.focus();return}
      if(hit.dataset.toolChoice){$('spcToolWorkspace')?.querySelectorAll('[data-tool-choice]').forEach(btn=>{btn.classList.toggle('on',btn===hit);btn.setAttribute('aria-checked',String(btn===hit))});return}
      if(hit.dataset.proxy){proxy(hit.dataset.proxy);if(hit.closest('#spcToolsDrawer'))closeTools(false);return}
      const act=hit.dataset.spc;if(act==='import'){quickReturnFocus=hit;const ov=$('spcQuickOverlay');ov.hidden=false;document.body.classList.add('spb-modal-open');requestAnimationFrame(()=>{ov.classList.add('open');ov.querySelector('.spc-overlay-close')?.focus()})}else if(act==='close-import')closeQuick();else if(act==='new')proxy('kbAddBtn');else if(act==='tools')openTools(hit);else if(act==='close-tools')closeTools();else if(act==='tool-list')$('spcToolsDrawer')?.classList.remove('show-workspace');else if(act==='dismiss-tool-toast'){const toast=$('spcToolToast');toast?.classList.remove('show');if(toast)setTimeout(()=>toast.hidden=true,180)}else if(act==='clear-tool-activity'){toolActivity=[];renderToolWorkspace()}else if(['worklist','pipeline','nurture','aftercare'].includes(act)){view=act==='worklist'?'work':act;selectedId='';localStorage.setItem('spower_command_view',view);closeTools(false);lastSignature='';schedule()}else if(act==='close-detail')hostMobileDetail(false);
      if(hit.id==='spcMine'){mine=!mine;hit.classList.toggle('on',mine);hit.setAttribute('aria-pressed',String(mine));schedule()}
      const card=(v2().CARDS||[]).find(c=>c.id===(hit.dataset.cardAi||hit.dataset.cardWa||hit.dataset.cardOpen||hit.dataset.cardAsr||hit.dataset.cardUnarchive||hit.dataset.cardCopy||hit.dataset.id));
      if(hit.dataset.cardAi)ai().openSalesReplyBeta?.(card);else if(hit.dataset.cardWa)openWa(card);else if(hit.dataset.cardOpen)v2().openCardModal?.(card);else if(hit.dataset.cardAsr)window.openAsrModal?.(card);else if(hit.dataset.cardUnarchive)v2().updCard?.(card.id,{archiveType:null});else if(hit.dataset.cardCopy)document.querySelector(`#kbBoard .kb-card[data-id="${CSS.escape(card.id)}"] [data-act="copy"]`)?.click();else if(hit.dataset.cardMove){document.querySelector(`#kbBoard .kb-card[data-id="${CSS.escape(card.id)}"] [data-act="mv"][data-d="${hit.dataset.cardMove}"]`)?.click()}
    };
    shell.addEventListener('click',handleClick);
    $('spcToolsBackdrop')?.addEventListener('click',e=>{if(e.target===$('spcToolsBackdrop'))closeTools();else handleClick(e)});
    $('spcQuickOverlay')?.addEventListener('click',e=>{const ov=$('spcQuickOverlay');if(e.target===ov||e.target.closest?.('[data-spc="close-import"]')){e.preventDefault();e.stopPropagation();closeQuick()}});
    $('spcToolSearch')?.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();$('spcToolsDrawer')?.querySelectorAll('.spc-tools-list>[data-select-tool]').forEach(btn=>{btn.hidden=!!q&&!btn.textContent.toLowerCase().includes(q)})});
    document.addEventListener('keydown',e=>{
      const toolsOpen=!$('spcToolsBackdrop')?.hidden,quickOpen=!$('spcQuickOverlay')?.hidden;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!toolsOpen)openTools($('spcToolsBtn'));setTimeout(()=>$('spcToolSearch')?.focus(),0);return}if(e.key==='Escape'){if(toolsOpen&&innerWidth<=820&&$('spcToolsDrawer')?.classList.contains('show-workspace')){$('spcToolsDrawer').classList.remove('show-workspace')}else if(toolsOpen){e.preventDefault();closeTools()}else if(quickOpen){e.preventDefault();closeQuick()}else if(innerWidth<=820)hostMobileDetail(false);return}
      if(toolsOpen&&['ArrowDown','ArrowUp'].includes(e.key)){const items=[...$('spcToolsDrawer').querySelectorAll('.spc-tools-list>[data-select-tool]:not([hidden])')];if(items.length){e.preventDefault();const at=items.indexOf(document.activeElement),next=e.key==='ArrowDown'?(at+1)%items.length:(at<=0?items.length-1:at-1);items[next].focus()}return}
      if(toolsOpen&&e.key==='Enter'&&document.activeElement===$('spcToolSearch')){const first=$('spcToolsDrawer')?.querySelector('.spc-tools-list>[data-select-tool]:not([hidden])');if(first){e.preventDefault();selectTool(first.dataset.selectTool,true)}return}
      if(e.key==='Tab'&&toolsOpen){const focusable=[...$('spcToolsDrawer').querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&(document.activeElement===first||!focusable.includes(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!focusable.includes(document.activeElement))){e.preventDefault();first.focus()}}
    });
    $('kbRestoreFile')?.addEventListener('change',e=>{if(e.target.files?.length)setToolState('restore',say('正在恢复','Restoring'))});
  }
  function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;render()})}
  function syncRoute(){const on=$('kbTab')?.classList.contains('active')&&!!v2().ME;document.body.classList.toggle('spc-on-kb',on);if(on){makeShell();schedule()}}
  function boot(){makeShell();syncRoute();const board=$('kbBoard');if(board)new MutationObserver(schedule).observe(board,{childList:true,subtree:true});new MutationObserver(syncRoute).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});document.addEventListener('spower:customer-focus',e=>{selectedId=e.detail?.id||selectedId;lastSignature='';schedule()});const old=window.applyLang;if(typeof old==='function'&&!old.__spc){const next=function(){const out=old.apply(this,arguments);filterSignature='';lastSignature='';setTimeout(()=>{renderFilters();renderToolsState();schedule()},0);return out};next.__spc=true;window.applyLang=next}setInterval(()=>{if($('kbTab')?.classList.contains('active')){makeShell();renderFilters();renderToolsState();schedule()}},2500)}
  window.SpCommand=Object.assign(window.SpCommand||{},{bucketForCard:bucket,priorityForCard:priority,refresh:()=>{lastSignature='';schedule()}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,2200));else setTimeout(boot,2200);
})();
