/* V41 interface layer. Does not replace V40 routes or business functions. */
(function(){'use strict';
  // Labels describe what each retained tool actually does; they do not imply an automatic "recommendation".
  const toolList=[['kb','◉',['客户跟进看板','Customer follow-up board']],['qg','💰',['报价中心','Quotation centre']],['t4old','🧾',['原版报价工具','Original quotation tool']],['qtc','📊',['商业提案生成','Commercial proposal generator']],['rq','📐',['AI 屋顶估算','AI roof estimate']],['atap','📋',['ATAP 资料清单','ATAP document checklist']],['t1','📄',['安装协议生成','Installation agreement']],['t2','⚡',['CCC 负载表','CCC load profile']],['t3','✦',['AI 业务助手','AI business assistant']],['lb','🏆',['团队业绩榜','Team performance board']]];
  const tx=(v)=>typeof curLang!=='undefined'&&curLang==='en'?v[1]:v[0];
  const toolGroups=[
    [['客户与日常','Customers & daily work'],['kb','lb']],
    [['销售方案','Sales & proposals'],['qg','t4old','qtc']],
    [['交付与工程','Delivery & engineering'],['atap','t1','t2','rq']],
    [['智能辅助','AI assistance'],['t3']]
  ];
  function openTools(){let s=document.getElementById('v41ToolSheet');if(s)return;const en=typeof curLang!=='undefined'&&curLang==='en',byKey=Object.fromEntries(toolList.map(t=>[t[0],t]));s=document.createElement('div');s.id='v41ToolSheet';s.innerHTML='<div class="v41-sheet"><div class="v41-sheet-head"><div><h2>'+ (en?'All tools':'全部工具') +'</h2><p>'+ (en?'Choose by the work you need to complete':'按你现在要完成的工作来找工具') +'</p></div><button>'+ (en?'Close':'关闭') +'</button></div><div class="v41-sheet-groups">'+toolGroups.map(([label,keys])=>'<section class="v41-sheet-group"><h3>'+tx(label)+'</h3><div class="v41-sheet-grid">'+keys.map(key=>{const t=byKey[key];return '<button data-go="'+t[0]+'"><span>'+t[1]+'</span><strong>'+tx(t[2])+'</strong></button>'}).join('')+'</div></section>').join('')+'</div></div>';s.querySelector('.v41-sheet-head button').onclick=()=>s.remove();s.addEventListener('click',e=>{if(e.target===s)s.remove()});s.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const k=b.dataset.go;s.remove();route(k)});document.body.appendChild(s)}
  const route=(key)=>{if(key!=='qg')try{window.__v2?.closeModal?.()}catch(e){} if(key==='tools'){openTools();return}if(typeof window.v2go==='function') window.v2go(key); };
  const rail=[['home','⌂','今日作战'],['kb','◉','客户中心'],['qg','▣','销售方案'],['atap','⌁','项目交付'],['lb','◈','团队经营'],['t3','✦','AI 与工具']];
  function makeRail(){if(document.getElementById('v41Rail'))return;const n=document.createElement('nav');n.id='v41Rail';n.setAttribute('aria-label','V41 主导航');rail.forEach(([key,icon,label])=>{const b=document.createElement('button');b.dataset.go=key;b.innerHTML='<i>'+icon+'</i><span>'+label+'</span>';b.onclick=()=>route(key);n.appendChild(b)});document.body.appendChild(n)}
  function mark(key){document.querySelectorAll('#v41Rail button').forEach(b=>b.classList.toggle('v41-on',b.dataset.go===key))}
  function addBrief(){const home=document.getElementById('v2Home');if(!home||document.getElementById('v41Dashboard'))return;const en=typeof curLang!=='undefined'&&curLang==='en';const T=en?{title:'Make today’s solar projects move.',sub:'Customers, proposals and delivery — one focused workspace.',cust:'＋ Customers',sale:'Create proposal',proj:'Project delivery',public:'☀ Customer solar check ↗',active:'Active customers',stale:'Need follow-up',install:'Projects to install',goal:'Monthly target',priority:'Priority now',tools:'Tools',late:'idle over 48 hours',phase:'delivery stage',login:'Sign in to see progress',a:'Open customer centre',b:'Check delivery and ATAP',c:'Team goals & leaderboard',contract:'Agreement',quote:'Sales proposal',ccc:'CCC load profile',ai:'AI assistant'}:{title:'今天，推进真正重要的事。',sub:'客户、报价、安装与团队任务，集中在一个工作台。',cust:'＋ 客户中心',sale:'创建销售方案',proj:'项目交付',public:'☀ 顾客方案小测 ↗',active:'跟进中客户',stale:'需要跟进',install:'待安装项目',goal:'本月目标',priority:'优先处理',tools:'全部工具',late:'超过 48 小时未更新',phase:'进入交付阶段',login:'登录后显示进度',a:'打开客户中心，处理待跟进客户',b:'检查项目交付与 ATAP 资料',c:'查看团队目标与风云榜',contract:'合同协议',quote:'销售方案',ccc:'CCC 负载表',ai:'AI 助手'};const cards=(window.__v2&&window.__v2.CARDS)||[];const active=cards.filter(c=>!c.archiveType),stale=active.filter(c=>Date.now()-(c.updatedAt||0)>172800000&&c.stage<8).length,install=active.filter(c=>c.stage===4).length;const dash=document.createElement('section');dash.id='v41Dashboard';dash.innerHTML='<div class="v41-hero"><div class="v41-kicker">SPOWER · DAILY WORKSPACE</div><h1>'+T.title+'</h1><p>'+T.sub+'</p><div class="v41-pills"><button data-route="kb">'+T.cust+'</button><button data-route="qg">'+T.sale+'</button><button data-route="atap">'+T.proj+'</button><button data-public="1">'+T.public+'</button></div></div><div class="v41-metrics"><div class="v41-metric"><small>'+T.active+'</small><b>'+active.length+'</b><em>Live</em></div><div class="v41-metric"><small>'+T.stale+'</small><b>'+stale+'</b><em>'+T.late+'</em></div><div class="v41-metric"><small>'+T.install+'</small><b>'+install+'</b><em>'+T.phase+'</em></div><div class="v41-metric"><small>'+T.goal+'</small><b>—</b><em>'+T.login+'</em></div></div><div class="v41-columns"><div class="v41-panel"><h2>'+T.priority+'</h2><div class="v41-task" data-route="kb"><i>◉</i><div><b>'+T.a+'</b><span>'+stale+' · '+T.late+'</span></div></div><div class="v41-task" data-route="atap"><i>⌁</i><div><b>'+T.b+'</b><span>'+install+' · '+T.phase+'</span></div></div><div class="v41-task" data-route="lb"><i>◈</i><div><b>'+T.c+'</b></div></div></div><div class="v41-panel"><h2>'+T.tools+'</h2><div class="v41-toolgrid"><button data-route="t1">📄<strong>'+T.contract+'</strong><small>Word / PDF</small></button><button data-route="qg">▣<strong>'+T.quote+'</strong></button><button data-route="t2">⚡<strong>'+T.ccc+'</strong></button><button data-route="t3">✦<strong>'+T.ai+'</strong></button></div></div></div>';dash.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>route(b.dataset.route));dash.querySelector('[data-public]').onclick=()=>window.open('https://spower-customer-explorer.pages.dev/','_blank','noopener');home.insertBefore(dash,home.firstChild)}
  function mountQuoteHub(){const q=document.getElementById('qgTab');if(!q||document.getElementById('v41QuoteHub'))return;const en=typeof curLang!=='undefined'&&curLang==='en',T=en?{eyebrow:'SPOWER · QUOTATION CENTRE',title:'Calculate first. Generate the quote when ready.',sub:'The sizing, customer detail, price and tariff tools stay at the front. Quote output is kept below when you need it.',core:'Core sizing & pricing',coreSub:'Use these four tools before issuing a proposal',calc:'Solar sizing calculator',calcSub:'TNB bill, generation, savings & payback',detail:'Customer hourly detail',detailSub:'Customer-facing generation / usage curve',price:'Price list',priceSub:'DEYE 655 / 620',tariff:'Tariff & settings',tariffSub:'AFA, tariff and discount settings',output:'Quotation output',outputSub:'Use only after the calculation is ready',text:'WhatsApp quotation',textSub:'BM / English / Chinese text',pdf:'Branded PDF quotation',pdfSub:'One-page customer proposal',legacy:'Original quotation tool',legacySub:'Retained legacy workflow',inst:'Instalment reference',instSub:'Bank fee-rate lookup'}:{eyebrow:'SPOWER · 报价中心',title:'先把方案算清楚，再生成报价。',sub:'测算、客户明细、价格与电价参数放在最前面；WhatsApp 与 PDF 报价需要时再往下开。',core:'核心测算与价格工具',coreSub:'报价前，先从这四项开始',calc:'太阳能配置测算',calcSub:'账单、发电、省电与回本',detail:'客户逐时明细',detailSub:'给客户看的发电／用电曲线',price:'价格表',priceSub:'DEYE 655 / 620',tariff:'电价与参数设置',tariffSub:'AFA、电价与折扣',output:'报价生成与旧工具',outputSub:'方案确认后再使用',text:'WhatsApp 报价',textSub:'BM／英文／中文文本',pdf:'品牌报价 PDF',pdfSub:'一页式客户方案',legacy:'原版报价工具',legacySub:'保留原有报价流程',inst:'分期费率参考',instSub:'查询银行手续费率'};const hub=document.createElement('section');hub.id='v41QuoteHub';hub.innerHTML='<div class="v41-qh-copy"><div class="v41-kicker">'+T.eyebrow+'</div><h2>'+T.title+'</h2><p>'+T.sub+'</p></div><div class="v41-qh-section"><div class="v41-qh-section-head"><div><b>'+T.core+'</b><small>'+T.coreSub+'</small></div><i>01</i></div><div class="v41-qh-grid v41-qh-primary"><button class="v41-qh-card v41-qh-focus" data-qh="calc"><i>🧮</i><span><b>'+T.calc+'</b><small>'+T.calcSub+'</small></span></button><button class="v41-qh-card" data-qh="detail"><i>📊</i><span><b>'+T.detail+'</b><small>'+T.detailSub+'</small></span></button><button class="v41-qh-card" data-qh="price"><i>💰</i><span><b>'+T.price+'</b><small>'+T.priceSub+'</small></span></button><button class="v41-qh-card" data-qh="tariff"><i>⚙</i><span><b>'+T.tariff+'</b><small>'+T.tariffSub+'</small></span></button></div></div><div class="v41-qh-section v41-qh-output"><div class="v41-qh-section-head"><div><b>'+T.output+'</b><small>'+T.outputSub+'</small></div><i>02</i></div><div class="v41-qh-grid v41-qh-secondary"><button class="v41-qh-card" data-qh="text"><i>✎</i><span><b>'+T.text+'</b><small>'+T.textSub+'</small></span></button><button class="v41-qh-card" data-qh="pdf"><i>▣</i><span><b>'+T.pdf+'</b><small>'+T.pdfSub+'</small></span></button><button class="v41-qh-card" data-qh="legacy"><i>🧾</i><span><b>'+T.legacy+'</b><small>'+T.legacySub+'</small></span></button><button class="v41-qh-card" data-qh="inst"><i>▤</i><span><b>'+T.inst+'</b><small>'+T.instSub+'</small></span></button></div></div>';hub.querySelectorAll('[data-qh]').forEach(b=>b.onclick=()=>{const a=b.dataset.qh;if(a==='text'){const i=document.getElementById('qgCust');i?.scrollIntoView({behavior:'smooth',block:'center'});i?.focus()}else if(a==='pdf'){const x=document.getElementById('qpdfToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='calc'){const x=document.getElementById('calcCard')||document.getElementById('calcToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='detail'){const x=document.getElementById('cvToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='price'){const x=document.getElementById('prcToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='tariff'){const x=document.getElementById('cfgToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='legacy')route('t4old');else if(a==='inst')window.openSpowerInstalmentRates?.()});q.insertBefore(hub,q.querySelector('header')?.nextSibling||q.firstChild)}
  function removeLegacyGate(){const gate=document.getElementById('lockScreen');if(gate)gate.remove();}
  function mobileTools(){const b=document.querySelector('#botNav [data-go="t3"]');if(!b)return;b.dataset.go='tools';b.innerHTML='<span class="ic">▦</span><span class="lbl">'+((typeof curLang!=='undefined'&&curLang==='en')?'Tools':'工具')+'</span>'}
  function greeting(){const v=window.__v2||{},n=(v.MEDOC&&v.MEDOC.displayName)||(v.ME&&v.ME.email||'').split('@')[0]||'';const h=new Date().getHours(),g=h<11?'早安':h<15?'午安':'晚上好';return n?g+'，'+n:g}
  function liveGreeting(){const en=typeof curLang!=='undefined'&&curLang==='en',now=new Date(),day=new Intl.DateTimeFormat(en?'en-MY':'zh-CN',{weekday:'short',month:'short',day:'numeric'}).format(now),clock=new Intl.DateTimeFormat(en?'en-MY':'zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}).format(now);return '👋 '+greeting()+' · '+day+' '+clock}
  function boot(){makeRail();removeLegacyGate();addBrief();mountQuoteHub();mobileTools();document.addEventListener('click',e=>{const b=e.target.closest('#botNav [data-go="tools"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();openTools()},true);setInterval(()=>{document.body.classList.toggle('v41-on-kb',!!document.querySelector('#kbTab.active'));const hero=document.querySelector('#v41Dashboard .v41-hero');if(hero&&!hero.querySelector('.v41-greeting')){const tag=document.createElement('span');tag.className='v41-greeting';hero.prepend(tag)}const greetEl=hero&&hero.querySelector('.v41-greeting');if(greetEl)greetEl.textContent=liveGreeting()},500);const cur=(location.hash||'#home').slice(1);document.body.classList.toggle('v41-on-kb',cur==='kb');mark(cur);const lang=document.getElementById('langBtn');if(lang&&!lang.dataset.v41){lang.dataset.v41='1';lang.addEventListener('click',()=>setTimeout(()=>{const d=document.getElementById('v41Dashboard'),q=document.getElementById('v41QuoteHub');if(d)d.remove();if(q)q.remove();addBrief();mountQuoteHub();mobileTools()},30))}}
  const old=window.v2go; if(typeof old==='function'&&!old.__v41){const wrapped=function(k){if(k!=='qg')try{window.__v2?.closeModal?.()}catch(e){}if(k==='tools'){openTools();return}const out=old.apply(this,arguments);setTimeout(()=>{document.body.classList.toggle('v41-on-kb',k==='kb');addBrief();mountQuoteHub();mark(k)},0);return out};wrapped.__v41=true;window.v2go=wrapped}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,100));else setTimeout(boot,100);
})();

/* First-use orientation: separate from the older optional guide.
   It completes once per browser and deliberately uses the real work routes. */
(function(){
  const KEY='spower:first-run-workflow:v1';
  const oldGuideKey='spower_tour_done';
  const tour={
    zh:[
      ['欢迎来到 SPOWER','先用 1 分钟熟悉团队的工作顺序。接下来会带你走过客户、测算和交付页面。','开始教学','home'],
      ['01 · 客户与跟进','所有新客户、跟进记录与负责人都从这里开始。请勿为方便而删除客户资料；有问题先交给负责人处理。','前往客户中心','kb'],
      ['02 · 测算与报价','先确认客户电费、系统与回本测算；只有核对结果后，才进入报价中心制作 WhatsApp 或 PDF。','前往方案测算','qg'],
      ['03 · 交付与资料','确认订单后，在这里准备协议、ATAP、CCC 与安装资料。对外发送前，请再核对姓名、金额与型号。','前往交付资料','atap'],
      ['规则与教学完成','<b>资料安全：</b>客户资料只用于公司工作，勿转发或外泄。<br><b>报价原则：</b>测算是参考，正式发出前必须核对。<br><b>协作原则：</b>客户有负责人，转交或修改前先沟通。','完成并开始使用','home']
    ],
    en:[
      ['Welcome to SPOWER','Take one minute to learn the team workflow. We will visit customers, sizing and delivery together.','Start guide','home'],
      ['01 · Customers & follow-up','Every new customer, follow-up record and owner starts here. Do not delete customer data for convenience; ask the owner first.','Open customer centre','kb'],
      ['02 · Sizing & quotation','Confirm the bill, system and savings first. Only after checking the result should you create WhatsApp or PDF quotations.','Open sizing workspace','qg'],
      ['03 · Delivery & documents','After confirmation, prepare the agreement, ATAP, CCC and installation documents here. Verify names, amounts and models before sending externally.','Open delivery documents','atap'],
      ['Rules & guide complete','<b>Data safety:</b> customer information is for company work only; do not forward or disclose it.<br><b>Quoting:</b> sizing is a reference; always verify before sending a formal quote.<br><b>Working together:</b> each customer has an owner; communicate before transferring or editing.','Finish and start','home']
    ]
  };
  let step=0, replay=false;
  const lang=()=>typeof curLang!=='undefined'&&curLang==='en'?'en':'zh';
  const root=()=>document.getElementById('v41FirstRun');
  const go=route=>{if(route&&typeof window.v2go==='function')window.v2go(route)};
  function render(){
    const host=root();if(!host)return;const en=lang()==='en',data=tour[en?'en':'zh'],s=data[step],last=step===data.length-1;
    host.innerHTML='<section class="v41-first-card" role="dialog" aria-modal="true" aria-labelledby="v41FirstTitle">'+
      '<div class="v41-first-orbit"><i></i><i></i><i></i></div><div class="v41-first-kicker">SPOWER · '+(en?'FIRST RUN':'首次使用')+'</div>'+
      '<div class="v41-first-progress">'+data.map((_,i)=>'<i class="'+(i<=step?'on':'')+'"></i>').join('')+'</div>'+
      '<p class="v41-first-count">'+String(step+1).padStart(2,'0')+' / 05</p><h2 id="v41FirstTitle">'+s[0]+'</h2><p class="v41-first-copy">'+s[1]+'</p>'+
      (last?'<label class="v41-first-check"><input type="checkbox" data-v41-rules> <span>'+(en?'I have read and will follow these rules.':'我已阅读并会遵守以上规则。')+'</span></label>':'')+
      '<div class="v41-first-actions">'+(step>0?'<button type="button" data-v41-back>'+ (en?'Back':'上一步') +'</button>':'')+'<button type="button" class="primary" data-v41-next '+(last?'disabled':'')+'>'+s[2]+' <b>→</b></button></div>'+
      (!replay?'<small class="v41-first-required">'+(en?'This first-use guide is required once.':'首次使用需完成本教学一次。')+'</small>':'')+'</section>';
    host.querySelector('[data-v41-back]')?.addEventListener('click',()=>{step--;go(tour[lang()][step][3]);render()});
    const next=host.querySelector('[data-v41-next]');
    host.querySelector('[data-v41-rules]')?.addEventListener('change',e=>{next.disabled=!e.target.checked});
    next.addEventListener('click',()=>{if(last){try{localStorage.setItem(KEY,'1')}catch(e){}host.remove();go('home');return}step++;go(tour[lang()][step][3]);setTimeout(render,70)});
  }
  function open(isReplay){
    if(root())return;replay=!!isReplay;step=0;
    /* Retire the old V34 skip-able prompt for this browser so guides never stack. */
    try{localStorage.setItem(oldGuideKey,'1')}catch(e){}
    const host=document.createElement('div');host.id='v41FirstRun';document.body.appendChild(host);go('home');setTimeout(render,100);
  }
  window.startSpowerFirstRun=open;
  function boot(){
    let done=false;try{done=localStorage.getItem(KEY)==='1'}catch(e){}
    if(!done)setTimeout(()=>open(false),700);
    const old=window.applyLang;if(typeof old==='function'&&!old.__v41FirstRun){const next=function(){const out=old.apply(this,arguments);if(root())setTimeout(render,0);return out};next.__v41FirstRun=true;window.applyLang=next;}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* The hero starts the day with one action; the workflow strip owns the full three-step journey. */
(function(){
  function simplify(){const hero=document.querySelector('#v41Dashboard .v41-hero');if(!hero)return;hero.querySelectorAll('.v41-pills [data-route]:not([data-route="kb"]),.v41-pills [data-public]').forEach(b=>b.remove())}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(simplify,500));else setTimeout(simplify,500);
  setInterval(simplify,1600);
})();

/* Home target mirrors the same Firestore personal_goals record displayed in Customer Centre. */
(function(){
  const rm=n=>'RM'+Math.round(Number(n)||0).toLocaleString('en-MY');
  let cached=null;
  function paint(data){
    const el=document.querySelector('#v41Dashboard .v41-metrics .v41-metric:nth-child(4)'); if(!el)return;
    const value=el.querySelector('b'),note=el.querySelector('em'),en=typeof curLang!=='undefined'&&curLang==='en';
    const target=Number(data&&data.target||0),revenue=Number(data&&data.revenue||0);
    if(!target){value.textContent='—';note.textContent=en?'Set target in Customer Centre':'到客户中心设定目标';return}
    value.textContent=rm(target);
    note.textContent=rm(revenue)+' / '+rm(target)+' · '+Math.min(100,Math.round(revenue/target*100))+'%';
  }
  async function refresh(){try{cached=await window.__v22Goal?.read?.();paint(cached)}catch(e){cached=null;paint(null)}}
  window.addEventListener('spower:goal',e=>{cached=e.detail;paint(cached)});
  setInterval(refresh,6000);setTimeout(refresh,900);
})();

/* V41 live priorities: an Eldora-style task feed powered by existing CRM data. */
(function(){
  let last='';
  const go=k=>typeof window.v2go==='function'&&window.v2go(k);
  function render(force){
    const dash=document.getElementById('v41Dashboard'),v=window.__v2||{};
    if(!dash||!Array.isArray(v.CARDS))return;
    const en=typeof curLang!=='undefined'&&curLang==='en';
    const cards=v.CARDS.filter(c=>!c.archiveType),stale=cards.filter(c=>Date.now()-(c.updatedAt||0)>172800000&&c.stage<8).length,install=cards.filter(c=>c.stage===4).length;
    const key=[en,stale,install,cards.length].join('|');if(!force&&key===last)return;last=key;
    const panel=dash.querySelector('.v41-columns .v41-panel:first-child');if(!panel)return;
    const T=en?{title:'Today’s live priorities',sub:'Updated from your current workspace',stale:'Follow up customers',staleSub:'idle over 48 hours',install:'Projects to install',installSub:'check installation readiness',calc:'Start solar sizing',calcSub:'bill, savings and payback',team:'Team goals & performance',teamSub:'view the leaderboard'}:{title:'今日动态',sub:'根据当前工作区实时更新',stale:'跟进客户',staleSub:'超过 48 小时未更新',install:'待安装项目',installSub:'检查安装准备进度',calc:'开始方案测算',calcSub:'账单、省电与回本',team:'团队目标与业绩',teamSub:'查看团队业绩榜'};
    const items=[['◉',T.stale,stale+' · '+T.staleSub,'kb','lime'],['⌁',T.install,install+' · '+T.installSub,'kb','mint'],['🧮',T.calc,T.calcSub,'qg','gold'],['◈',T.team,T.teamSub,'lb','violet']];
    const make=x=>'<button class="v41-live-item v41-live-'+x[4]+'" data-live-go="'+x[3]+'"><i>'+x[0]+'</i><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span><em>›</em></button>';
    panel.dataset.v41Priority='1';panel.innerHTML='<div class="v41-live-head"><div><h2>'+T.title+'</h2><small>'+T.sub+'</small></div><span class="v41-live-dot" aria-hidden="true"></span></div><div class="v41-live-window"><div class="v41-live-track">'+items.map(make).join('')+items.map(make).join('')+'</div></div>';
    panel.querySelectorAll('[data-live-go]').forEach(b=>b.onclick=()=>go(b.dataset.liveGo));
  }
  function start(){render(true);setInterval(()=>render(false),15000);const prev=window.applyLang;if(typeof prev==='function'&&!prev.__v41Live){const next=function(l){const r=prev(l);setTimeout(()=>render(true),0);return r};next.__v41Live=true;window.applyLang=next;}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,400));else setTimeout(start,400);
})();

/* Brand mark behaves like the GitHub logo: one click always returns to the workspace home. */
(function(){
  function bindBrand(){const logo=document.getElementById('topLogo');if(!logo||logo.dataset.v41Home)return;logo.dataset.v41Home='1';logo.title='SPOWER SOLAR · 返回首页';logo.setAttribute('role','button');logo.tabIndex=0;const home=()=>{if(typeof window.v2go==='function')window.v2go('home')};logo.addEventListener('click',home);logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();home()}})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindBrand);else bindBrand();
})();

/* V41 follow-up: show every retained legacy tool in the new workspace. */
(function(){
  const tools=[['qg','💰',['报价中心','Quotation centre'],['方案测算与报价','Sizing & quotation']],['public','☀',['顾客方案预检 ↗','Customer solar pre-check ↗'],['三语言公开计算器','Public 3-language calculator']],['qtc','📊',['商业提案生成','Commercial proposal generator'],['客户 PPTX 提案','Customer PPTX proposal']],['t1','📄',['安装协议生成','Installation agreement'],['Word / PDF']],['atap','📋',['ATAP 资料清单','ATAP document checklist'],['申请所需文件','Required documents']]];
  function mount(){const dash=document.getElementById('v41Dashboard');if(!dash||document.getElementById('v41AllTools'))return;const en=typeof curLang!=='undefined'&&curLang==='en',title=en?'Common tools':'常用工具',all=en?'View all tools':'查看全部工具',pick=v=>en&&v[1]?v[1]:v[0];const box=document.createElement('section');box.id='v41AllTools';box.className='v41-alltools';box.innerHTML='<div class="v41-alltools-head"><h2>'+title+'</h2><button class="v41-all-open" type="button">▦ '+all+'</button></div><div class="v41-toolgrid">'+tools.map(t=>'<button data-go="'+t[0]+'"'+(t[0]==='public'?' class="v41-public-tool"':'')+'>'+t[1]+'<strong>'+pick(t[2])+'</strong><small>'+pick(t[3])+'</small></button>').join('')+'</div>';box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>b.dataset.go==='public'?window.open('https://spower-solar-calculator.pages.dev/','_blank','noopener'):window.v2go&&window.v2go(b.dataset.go));box.querySelector('.v41-all-open').onclick=()=>window.v2go&&window.v2go('tools');dash.appendChild(box)}
  function sync(){mount();const d=document.getElementById('v41Dashboard'),v=window.__v2||{};if(!d||!v.ME||!Array.isArray(v.CARDS))return;const a=v.CARDS.filter(c=>!c.archiveType),s=a.filter(c=>Date.now()-(c.updatedAt||0)>172800000&&c.stage<8).length,i=a.filter(c=>c.stage===4).length,nums=d.querySelectorAll('.v41-metric b');if(nums.length>2){nums[0].textContent=a.length;nums[1].textContent=s;nums[2].textContent=i;if(!window.__v22Goal){const note=d.querySelectorAll('.v41-metric em')[3];if(note)note.textContent=(typeof curLang!=='undefined'&&curLang==='en')?'Set target in Customer Centre':'到客户中心设定目标'}}}
  setInterval(sync,1000);
  setTimeout(mount,600);
})();

/* Portfolio-inspired hierarchy for every retained internal tool. */
(function(){
  const meta={tab1:['01','文件与协议','Documents & agreement'],tab2:['02','负载与技术','Load & technical'],tab3:['03','AI 工作区','AI workspace'],tab4:['04','原版工具','Original tools'],kbTab:['05','客户工作区','Customer workspace'],qgTab:['06','销售方案','Sales proposal'],qtcTab:['07','商业提案','Commercial proposal'],rqTab:['08','屋顶评估','Roof assessment'],atapTab:['09','项目资料','Project documents'],lbTab:['10','团队业绩','Team performance'],dashTab:['11','经营总览','Business overview']};
  function decorate(){const en=typeof curLang!=='undefined'&&curLang==='en';Object.entries(meta).forEach(([id,[n,cn,eg]])=>{const tab=document.getElementById(id);if(!tab||tab.querySelector('.v41-tool-intro'))return;const d=document.createElement('div');d.className='v41-tool-intro';d.innerHTML='<span>'+n+'</span><b>'+(en?eg:cn)+'</b><i>·</i><small>'+(en?'SPOWER WORKSPACE':'SPOWER 工作台')+'</small>';tab.classList.add('v41-portfolio-tool');tab.insertBefore(d,tab.firstChild);});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(decorate,300));else setTimeout(decorate,300);
  setInterval(decorate,3000);
})();

/* Quote centre disclosure and shared asynchronous confirmation dialog. */
(function(){
  function isEN(){return typeof curLang!=='undefined'&&curLang==='en'}
  function quoteDisclosure(){const out=document.querySelector('#v41QuoteHub .v41-qh-output');if(!out||out.querySelector('.v41-qh-reveal'))return;const grid=out.querySelector('.v41-qh-secondary');if(!grid)return;const b=document.createElement('button');b.type='button';b.className='v41-qh-reveal';const paint=()=>{const open=out.classList.contains('v41-qh-open'),en=isEN();b.innerHTML='<span>'+ (en?'Generate quotation when ready':'方案确认后，再生成报价') +'</span><small>'+ (open?(en?'Hide WhatsApp, PDF and legacy tools':'收起 WhatsApp、PDF 与旧工具'):(en?'Open WhatsApp, PDF and legacy tools':'展开 WhatsApp、PDF 与旧工具')) +'</small><i>'+ (open?'−':'+') +'</i>'};paint();b.onclick=()=>{out.classList.toggle('v41-qh-open');paint()};out.insertBefore(b,grid)}
  window.v41Confirm=function(options){return new Promise(resolve=>{const old=document.getElementById('v41Confirm');if(old)old.remove();const o=options||{},en=isEN(),el=document.createElement('div');el.id='v41Confirm';el.innerHTML='<div class="v41-confirm-card" role="alertdialog" aria-modal="true"><div class="v41-confirm-media">'+(o.icon||'!')+'</div><div class="v41-confirm-copy"><h3></h3><p></p></div><div class="v41-confirm-actions"><button type="button" data-cancel>'+ (o.cancel||(en?'Cancel':'取消')) +'</button><button type="button" data-ok>'+ (o.action||(en?'Continue':'继续')) +'</button></div></div>';el.querySelector('h3').textContent=o.title||(en?'Are you sure?':'确定继续吗？');el.querySelector('p').textContent=o.description||'';const done=v=>{el.remove();document.removeEventListener('keydown',key);resolve(v)},key=e=>{if(e.key==='Escape')done(false)};el.addEventListener('click',e=>{if(e.target===el)done(false)});el.querySelector('[data-cancel]').onclick=()=>done(false);el.querySelector('[data-ok]').onclick=()=>done(true);document.addEventListener('keydown',key);document.body.appendChild(el);el.querySelector('[data-cancel]').focus()})};
  setInterval(quoteDisclosure,800);setTimeout(quoteDisclosure,500);
})();

/* Quote-centre cleanup: legacy forms remain available, but only when requested. */
(function(){
  function textForm(){const input=document.getElementById('qgCust');return input&&input.closest('.kb-card-ui')}
  function prepare(){const form=textForm();if(!form)return null;form.classList.add('v41-text-quote-form');if(!form.querySelector('.v41-qtext-close')){const b=document.createElement('button');b.type='button';b.className='v41-qtext-close';b.textContent='×';b.setAttribute('aria-label','收起 WhatsApp 报价表单');b.onclick=()=>form.classList.remove('v41-text-quote-open');form.prepend(b)}return form}
  function open(){const form=prepare();if(!form)return;form.classList.add('v41-text-quote-open');form.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>document.getElementById('qgCust')?.focus(),240)}
  document.addEventListener('click',e=>{const b=e.target.closest('#v41QuoteHub [data-qh="text"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();open()},true);
  setInterval(prepare,700);setTimeout(prepare,400);
})();

/* A self-contained fee reference dialog. It does not rely on the legacy modal chain. */
(function(){
  const fees=[['Public Bank',{12:'3.0%',24:'4.5%',36:'6.2%',48:'8.0%',60:'9.5%'}],['Hong Leong',{6:'3.5%',12:'3.8%',24:'4.5%',36:'5.2%',48:'6.2%',60:'7.2%'}],['CIMB',{6:'2.0%',12:'3.0%',24:'5.5%'}],['Maybank',{6:'3.0%',12:'4.0%',24:'5.5%',36:'6.5%'}],['AmBank',{3:'2.0%',6:'3.0%',12:'4.0%',18:'5.0%',24:'6.0%',30:'7.0%',36:'8.0%'}],['Standard Chartered',{6:'3.3%',12:'4.3%',18:'5.3%',24:'6.3%',36:'7.8%',48:'9.3%',60:'10.8%'}],['UOB',{6:'2.0%',12:'3.0%',18:'4.0%',24:'5.0%',36:'6.5%',48:'8.5%',68:'11.5%'}],['Alliance Bank',{6:'2.5%',12:'3.0%',24:'4.0%',36:'5.0%',60:'12.88%'}],['Affin Bank',{6:'3.5%',12:'4.5%',24:'5.5%',36:'7.0%',60:'9.5%'}],['RHB',{6:'3.6%',12:'4.8%',24:'7.0%'}],['BSN',{6:'3.6%',12:'4.8%',24:'7.0%'}],['HSBC',{6:'3.3%',12:'4.3%',18:'5.3%',24:'6.3%',36:'8.8%',48:'11.3%',60:'13.8%'}]],months=[3,6,12,18,24,30,36,48,60,68];
  function english(){return typeof curLang!=='undefined'&&curLang==='en'}
  function open(){const old=document.getElementById('v41InstDialog');if(old){old.querySelector('[data-v41-fee-close]')?.focus();return}const en=english(),el=document.createElement('div');el.id='v41InstDialog';el.innerHTML='<section class="v41-inst-card" role="dialog" aria-modal="true" aria-labelledby="v41InstTitle"><button type="button" class="v41-inst-close" data-v41-fee-close aria-label="'+(en?'Close':'关闭')+'">×</button><div class="v41-inst-kicker">SPOWER · FINANCE REFERENCE</div><h2 id="v41InstTitle">💳 '+(en?'Instalment fee reference':'分期费率参考')+'</h2><p>'+ (en?'Merchant processing fees from ALL MERCHANT PROCESSING FEE (22 Jul 2026). Confirm the latest bank terms before issuing a quote.':'依据《ALL MERCHANT PROCESSING FEE · 22.07.26》整理，供销售现场参考；正式报价前请以银行最新条款为准。') +'</p><div class="v41-inst-scroll"><table><thead><tr><th>'+ (en?'Bank':'银行') +'</th>'+months.map(m=>'<th>'+m+'m</th>').join('')+'</tr></thead><tbody>'+fees.map(([bank,row])=>'<tr><td>'+bank+'</td>'+months.map(m=>'<td>'+ (row[m]||'—') +'</td>').join('')+'</tr>').join('')+'</tbody></table></div><button type="button" class="v41-inst-done" data-v41-fee-close>'+ (en?'Done':'完成') +'</button></section>';
    const close=()=>{el.remove();document.removeEventListener('keydown',key)};const key=e=>{if(e.key==='Escape')close()};el.addEventListener('click',e=>{if(e.target===el)close()});el.querySelectorAll('[data-v41-fee-close]').forEach(b=>b.addEventListener('click',close));document.addEventListener('keydown',key);document.body.appendChild(el);el.querySelector('[data-v41-fee-close]').focus()}
  window.openSpowerInstalmentRates=open;
  document.addEventListener('click',e=>{const b=e.target.closest('#v7InstBtn2,#v7InstBtn1,#v41QuoteHub [data-qh="inst"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();open()},true);
})();

/* Home orientation: show a newcomer the established workflow without changing any existing route. */
(function(){
  const copy={
    zh:{kicker:'SPOWER · 工作顺序',title:'先处理客户，再做方案，最后推进交付。',sub:'所有工具仍然都在；这里先告诉你今天该从哪里开始。',steps:[['01','客户与跟进','新增、查找或处理待跟进客户','kb'],['02','测算与报价','先完成方案测算，确认后才生成报价','qg'],['03','交付与资料','协议、ATAP、CCC 与安装资料','atap']]},
    en:{kicker:'SPOWER · WORKFLOW',title:'Customers first. Proposal next. Delivery last.',sub:'Every tool is still here; this simply shows where today’s work begins.',steps:[['01','Customers & follow-up','Add, find or work through follow-up customers','kb'],['02','Sizing & quotation','Calculate first, then generate a quotation','qg'],['03','Delivery & documents','Agreement, ATAP, CCC and installation documents','atap']]}
  };
  function paint(){const dash=document.getElementById('v41Dashboard');if(!dash||dash.querySelector('#v41Workflow'))return;const t=copy[typeof curLang!=='undefined'&&curLang==='en'?'en':'zh'],el=document.createElement('section');el.id='v41Workflow';el.innerHTML='<div class="v41-workflow-head"><div><span>'+t.kicker+'</span><h2>'+t.title+'</h2><p>'+t.sub+'</p></div><button type="button" data-v41-all>▦ '+(typeof curLang!=='undefined'&&curLang==='en'?'All tools':'查看全部工具')+'</button></div><div class="v41-workflow-steps">'+t.steps.map((x,i)=>'<button type="button" class="v41-workflow-step" data-v41-go="'+x[3]+'"><i>'+x[0]+'</i><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span>'+(i<t.steps.length-1?'<em>→</em>':'')+'</button>').join('')+'</div>';el.querySelectorAll('[data-v41-go]').forEach(b=>b.onclick=()=>window.v2go?.(b.dataset.v41Go));el.querySelector('[data-v41-all]').onclick=()=>window.v2go?.('tools');dash.querySelector('.v41-hero')?.insertAdjacentElement('afterend',el)}
  function start(){paint();const old=window.applyLang;if(typeof old==='function'&&!old.__v41Flow){const next=function(l){const r=old.apply(this,arguments);document.getElementById('v41Workflow')?.remove();setTimeout(paint,0);return r};next.__v41Flow=true;window.applyLang=next;}setInterval(paint,1200)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,350));else setTimeout(start,350);
})();
