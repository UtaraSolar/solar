/* V41 interface layer. Does not replace V40 routes or business functions. */
(function(){'use strict';
  // Labels describe what each retained tool actually does; they do not imply an automatic "recommendation".
  const toolList=[['instalment','💳',['顾客分期计算器 ↗','Customer instalment calculator ↗']],['kb','◉',['客户跟进看板','Customer follow-up board']],['qg','💰',['报价中心','Quotation centre']],['t4old','🧾',['原版报价工具','Original quotation tool']],['qtc','📊',['商业提案生成','Commercial proposal generator']],['rq','📐',['AI 屋顶估算','AI roof estimate']],['atap','📋',['ATAP 资料清单','ATAP document checklist']],['ops','▤',['项目运营中心','Project operations centre']],['t1','📄',['安装协议生成','Installation agreement']],['t2','⚡',['CCC 负载表','CCC load profile']],['t3','✦',['AI 业务助手','AI business assistant']],['lb','🏆',['团队业绩榜','Team performance board']]];
  const tx=(v)=>typeof curLang!=='undefined'&&curLang==='en'?v[1]:v[0];
  toolList.push(['agreement','📄',['独立协议填写 · Beta ↗','Standalone Agreement · Beta ↗']]);
  const toolGroups=[
    [['客户与日常','Customers & daily work'],['kb','lb']],
    [['销售方案','Sales & proposals'],['qg','t4old','qtc','instalment']],
    [['交付与工程','Delivery & engineering'],['ops','atap','t1','agreement','t2','rq']],
    [['智能辅助','AI assistance'],['t3']]
  ];
  function openTools(){let s=document.getElementById('v41ToolSheet');if(s)return;const en=typeof curLang!=='undefined'&&curLang==='en',byKey=Object.fromEntries(toolList.map(t=>[t[0],t]));s=document.createElement('div');s.id='v41ToolSheet';s.innerHTML='<div class="v41-sheet"><div class="v41-sheet-head"><div><h2>'+ (en?'All tools':'全部工具') +'</h2><p>'+ (en?'Choose by the work you need to complete':'按你现在要完成的工作来找工具') +'</p></div><button>'+ (en?'Close':'关闭') +'</button></div><div class="v41-sheet-groups">'+toolGroups.map(([label,keys])=>'<section class="v41-sheet-group"><h3>'+tx(label)+'</h3><div class="v41-sheet-grid">'+keys.map(key=>{const t=byKey[key];return '<button data-go="'+t[0]+'"><span>'+t[1]+'</span><strong>'+tx(t[2])+'</strong></button>'}).join('')+'</div></section>').join('')+'</div></div>';s.querySelector('.v41-sheet-head button').onclick=()=>s.remove();s.addEventListener('click',e=>{if(e.target===s)s.remove()});s.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const k=b.dataset.go;s.remove();route(k)});document.body.appendChild(s)}
  const route=(key)=>{if(key==='instalment'||key==='agreement'){window.open('./'+key+'/?lang='+(typeof curLang!=='undefined'&&curLang==='en'?'en':'zh'),'_blank','noopener');return}if(key!=='qg')try{window.__v2?.closeModal?.()}catch(e){} if(key==='tools'){openTools();return}if(typeof window.v2go==='function') window.v2go(key); };
  const rail=[['home','⌂','今日作战'],['kb','◉','客户中心'],['qg','▣','销售方案'],['atap','⌁','项目交付'],['lb','◈','团队经营'],['t3','✦','AI 与工具']];
  function makeRail(){if(document.getElementById('v41Rail'))return;const n=document.createElement('nav');n.id='v41Rail';n.setAttribute('aria-label','V41 主导航');rail.forEach(([key,icon,label])=>{const b=document.createElement('button');b.dataset.go=key;b.innerHTML='<i>'+icon+'</i><span>'+label+'</span>';b.onclick=()=>route(key);n.appendChild(b)});document.body.appendChild(n)}
  function mark(key){document.querySelectorAll('#v41Rail button').forEach(b=>b.classList.toggle('v41-on',b.dataset.go===key))}
  function addBrief(){const home=document.getElementById('v2Home');if(!home||document.getElementById('v41Dashboard'))return;const en=typeof curLang!=='undefined'&&curLang==='en';const T=en?{title:'Make today’s solar projects move.',sub:'Customers, proposals and delivery — one focused workspace.',cust:'＋ Customers',sale:'Create proposal',proj:'Project delivery',public:'☀ Customer solar check ↗',active:'Active customers',stale:'Need follow-up',install:'Projects to install',goal:'Monthly target',priority:'Priority now',tools:'Tools',late:'idle over 48 hours',phase:'delivery stage',login:'Sign in to see progress',a:'Open customer centre',b:'Check delivery and ATAP',c:'Team goals & leaderboard',contract:'Agreement',quote:'Sales proposal',ccc:'CCC load profile',ai:'AI assistant'}:{title:'今天，推进真正重要的事。',sub:'客户、报价、安装与团队任务，集中在一个工作台。',cust:'＋ 客户中心',sale:'创建销售方案',proj:'项目交付',public:'☀ 顾客方案小测 ↗',active:'跟进中客户',stale:'需要跟进',install:'待安装项目',goal:'本月目标',priority:'优先处理',tools:'全部工具',late:'超过 48 小时未更新',phase:'进入交付阶段',login:'登录后显示进度',a:'打开客户中心，处理待跟进客户',b:'检查项目交付与 ATAP 资料',c:'查看团队目标与风云榜',contract:'合同协议',quote:'销售方案',ccc:'CCC 负载表',ai:'AI 助手'};const cards=(window.__v2&&window.__v2.CARDS)||[];const active=cards.filter(c=>!c.archiveType),stale=active.filter(c=>Date.now()-(c.updatedAt||0)>172800000&&c.stage<8).length,install=active.filter(c=>c.stage===4).length;const dash=document.createElement('section');dash.id='v41Dashboard';dash.innerHTML='<div class="v41-hero"><div class="v41-lightfield" aria-hidden="true"><i class="v41-light-disc"></i><i class="v41-light-ring"></i><i class="v41-light-beam b1"></i><i class="v41-light-beam b2"></i><i class="v41-light-glint g1"></i><i class="v41-light-glint g2"></i></div><div class="v41-kicker">SPOWER · DAILY WORKSPACE</div><h1>'+T.title+'</h1><p>'+T.sub+'</p><div class="v41-pills"><button data-route="kb">'+T.cust+'</button><button data-route="qg">'+T.sale+'</button><button data-route="atap">'+T.proj+'</button><button data-public="1">'+T.public+'</button></div></div><div class="v41-metrics"><div class="v41-metric"><small>'+T.active+'</small><b>'+active.length+'</b><em>Live</em></div><div class="v41-metric"><small>'+T.stale+'</small><b>'+stale+'</b><em>'+T.late+'</em></div><div class="v41-metric"><small>'+T.install+'</small><b>'+install+'</b><em>'+T.phase+'</em></div><div class="v41-metric"><small>'+T.goal+'</small><b>—</b><em>'+T.login+'</em></div></div><div class="v41-columns"><div class="v41-panel"><h2>'+T.priority+'</h2><div class="v41-task" data-route="kb"><i>◉</i><div><b>'+T.a+'</b><span>'+stale+' · '+T.late+'</span></div></div><div class="v41-task" data-route="atap"><i>⌁</i><div><b>'+T.b+'</b><span>'+install+' · '+T.phase+'</span></div></div><div class="v41-task" data-route="lb"><i>◈</i><div><b>'+T.c+'</b></div></div></div><div class="v41-panel"><h2>'+T.tools+'</h2><div class="v41-toolgrid"><button data-route="t1">📄<strong>'+T.contract+'</strong><small>Official Word</small></button><button data-route="qg">▣<strong>'+T.quote+'</strong></button><button data-route="t2">⚡<strong>'+T.ccc+'</strong></button><button data-route="t3">✦<strong>'+T.ai+'</strong></button></div></div></div>';dash.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>route(b.dataset.route));dash.querySelector('[data-public]').onclick=()=>window.open('https://spower-customer-explorer.pages.dev/','_blank','noopener');home.insertBefore(dash,home.firstChild)}
  function mountQuoteHub(){const q=document.getElementById('qgTab');if(!q||document.getElementById('v41QuoteHub'))return;const en=typeof curLang!=='undefined'&&curLang==='en',T=en?{eyebrow:'SPOWER · QUOTATION CENTRE',title:'Calculate first. Generate the quote when ready.',sub:'The sizing, customer detail, price and tariff tools stay at the front. Quote output is kept below when you need it.',core:'Core sizing & pricing',coreSub:'Use these four tools before issuing a proposal',calc:'Solar sizing calculator',calcSub:'TNB bill, generation, savings & payback',detail:'Customer hourly detail',detailSub:'Customer-facing generation / usage curve',price:'Price list',priceSub:'DEYE 655 / 620',tariff:'Tariff & settings',tariffSub:'AFA, tariff and discount settings',output:'Quotation output',outputSub:'Use only after the calculation is ready',text:'WhatsApp quotation',textSub:'BM / English / Chinese text',pdf:'Branded PDF quotation',pdfSub:'One-page customer proposal',legacy:'Original quotation tool',legacySub:'Retained legacy workflow',inst:'Instalment reference',instSub:'Bank fee-rate lookup'}:{eyebrow:'SPOWER · 报价中心',title:'先把方案算清楚，再生成报价。',sub:'测算、客户明细、价格与电价参数放在最前面；WhatsApp 与 PDF 报价需要时再往下开。',core:'核心测算与价格工具',coreSub:'报价前，先从这四项开始',calc:'太阳能配置测算',calcSub:'账单、发电、省电与回本',detail:'客户逐时明细',detailSub:'给客户看的发电／用电曲线',price:'价格表',priceSub:'DEYE 655 / 620',tariff:'电价与参数设置',tariffSub:'AFA、电价与折扣',output:'报价生成与旧工具',outputSub:'方案确认后再使用',text:'WhatsApp 报价',textSub:'BM／英文／中文文本',pdf:'品牌报价 PDF',pdfSub:'一页式客户方案',legacy:'原版报价工具',legacySub:'保留原有报价流程',inst:'分期费率参考',instSub:'查询银行手续费率'};const hub=document.createElement('section');hub.id='v41QuoteHub';hub.innerHTML='<div class="v41-qh-copy"><div class="v41-kicker">'+T.eyebrow+'</div><h2>'+T.title+'</h2><p>'+T.sub+'</p></div><div class="v41-qh-section"><div class="v41-qh-section-head"><div><b>'+T.core+'</b><small>'+T.coreSub+'</small></div><i>01</i></div><div class="v41-qh-grid v41-qh-primary"><button class="v41-qh-card v41-qh-focus" data-qh="calc"><i>🧮</i><span><b>'+T.calc+'</b><small>'+T.calcSub+'</small></span></button><button class="v41-qh-card" data-qh="detail"><i>📊</i><span><b>'+T.detail+'</b><small>'+T.detailSub+'</small></span></button><button class="v41-qh-card" data-qh="price"><i>💰</i><span><b>'+T.price+'</b><small>'+T.priceSub+'</small></span></button><button class="v41-qh-card" data-qh="tariff"><i>⚙</i><span><b>'+T.tariff+'</b><small>'+T.tariffSub+'</small></span></button></div></div><div class="v41-qh-section v41-qh-output"><div class="v41-qh-section-head"><div><b>'+T.output+'</b><small>'+T.outputSub+'</small></div><i>02</i></div><div class="v41-qh-grid v41-qh-secondary"><button class="v41-qh-card" data-qh="text"><i>✎</i><span><b>'+T.text+'</b><small>'+T.textSub+'</small></span></button><button class="v41-qh-card" data-qh="pdf"><i>▣</i><span><b>'+T.pdf+'</b><small>'+T.pdfSub+'</small></span></button><button class="v41-qh-card" data-qh="legacy"><i>🧾</i><span><b>'+T.legacy+'</b><small>'+T.legacySub+'</small></span></button><button class="v41-qh-card" data-qh="inst"><i>▤</i><span><b>'+T.inst+'</b><small>'+T.instSub+'</small></span></button></div></div>';hub.querySelectorAll('[data-qh]').forEach(b=>b.onclick=()=>{const a=b.dataset.qh;if(a==='text'){const i=document.getElementById('qgCust');i?.scrollIntoView({behavior:'smooth',block:'center'});i?.focus()}else if(a==='pdf'){const x=document.getElementById('qpdfToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='calc'){const x=document.getElementById('calcCard')||document.getElementById('calcToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='detail'){const x=document.getElementById('cvToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='price'){const x=document.getElementById('prcToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='tariff'){const x=document.getElementById('cfgToggle');x?.click();x?.scrollIntoView({behavior:'smooth',block:'start'})}else if(a==='legacy')route('t4old');else if(a==='inst')window.openSpowerInstalmentRates?.()});q.insertBefore(hub,q.querySelector('header')?.nextSibling||q.firstChild)}
  function removeLegacyGate(){const gate=document.getElementById('lockScreen');if(gate)gate.remove();}
  function mobileTools(){const b=document.querySelector('#botNav [data-go="t3"]');if(!b)return;b.dataset.go='tools';b.innerHTML='<span class="ic">▦</span><span class="lbl">'+((typeof curLang!=='undefined'&&curLang==='en')?'Tools':'工具')+'</span>'}
  function greeting(){const v=window.__v2||{},n=(v.MEDOC&&v.MEDOC.displayName)||(v.ME&&v.ME.email||'').split('@')[0]||'',h=new Date().getHours(),en=typeof curLang!=='undefined'&&curLang==='en',g=en?(h<11?'Good morning':h<15?'Good afternoon':'Good evening'):(h<11?'早安':h<15?'午安':'晚上好');return n?(en?g+', '+n:g+'，'+n):g}
  function liveGreeting(){const en=typeof curLang!=='undefined'&&curLang==='en',now=new Date(),day=new Intl.DateTimeFormat(en?'en-MY':'zh-CN',{weekday:'short',month:'short',day:'numeric'}).format(now),clock=new Intl.DateTimeFormat(en?'en-MY':'zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}).format(now);return '👋 '+greeting()+' · '+day+' '+clock}
  function boot(){makeRail();removeLegacyGate();addBrief();mountQuoteHub();mobileTools();document.body.classList.add('spower-shell-ready');document.addEventListener('click',e=>{const b=e.target.closest('#botNav [data-go="tools"]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();openTools()},true);const refreshHome=()=>{const en=typeof curLang!=='undefined'&&curLang==='en';document.body.classList.toggle('v41-on-kb',!!document.querySelector('#kbTab.active'));const home=document.getElementById('v2HomeBtn'),brand=document.querySelector('.topbar .brand small');if(home)home.textContent=en?'🏠 Home':'🏠 首页';if(brand)brand.textContent=en?'INTERNAL WORKSPACE':'INTERNAL SYSTEM · 内部系统';const hero=document.querySelector('#v41Dashboard .v41-hero');if(hero&&!hero.querySelector('.v41-greeting')){const tag=document.createElement('span');tag.className='v41-greeting';hero.prepend(tag)}const greetEl=hero&&hero.querySelector('.v41-greeting');if(greetEl)greetEl.textContent=liveGreeting()};refreshHome();setInterval(refreshHome,30000);const cur=(location.hash||'#home').slice(1);document.body.classList.toggle('v41-on-kb',cur==='kb');mark(cur);const lang=document.getElementById('langBtn');if(lang&&!lang.dataset.v41){lang.dataset.v41='1';lang.addEventListener('click',()=>setTimeout(()=>{const d=document.getElementById('v41Dashboard'),q=document.getElementById('v41QuoteHub');if(d)d.remove();if(q)q.remove();addBrief();mountQuoteHub();mobileTools();refreshHome();document.dispatchEvent(new Event('spower:homeRebuilt'))},30))}}
  const old=window.v2go; if(typeof old==='function'&&!old.__v41){const wrapped=function(k){if(k!=='qg')try{window.__v2?.closeModal?.()}catch(e){}if(k==='tools'){openTools();return}const out=old.apply(this,arguments);setTimeout(()=>{document.body.classList.toggle('v41-on-kb',k==='kb');addBrief();mountQuoteHub();mark(k)},0);return out};wrapped.__v41=true;window.v2go=wrapped}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,100));else setTimeout(boot,100);
})();

/* V92 liquid interaction layer / V92 丝滑交互层。
   English: GSAP adds motion after a retained route has finished; no business handler is replaced.
   中文：GSAP 只在原路由完成后添加动效，不替换任何业务事件。 */
(()=>{
  'use strict';
  const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const motion=()=>window.gsap||globalThis.gsap||null;
  function restoreHomeMotion(tries=0){
    const gsap=motion(),dash=document.getElementById('v41Dashboard'),hero=dash?.querySelector('.v41-hero'),field=hero?.querySelector('.v83-hero-field'),sun=hero?.querySelector('.v83-hero-sun');
    if(!gsap||reduced()||!dash||!hero||!field||!sun){if(tries<5)setTimeout(()=>restoreHomeMotion(tries+1),110);return}
    /* Language switching rebuilds the homepage DOM. Reclaim the real motion
       elements here rather than leaving the new hero on a CSS fallback frame. */
    dash.setAttribute('data-v86-gsap','1');gsap.killTweensOf([field,sun]);gsap.set([field,sun],{force3D:true});
    gsap.to(sun,{rotation:360,duration:16,ease:'none',repeat:-1});
    gsap.to(sun,{y:9,scale:1.025,opacity:.17,duration:4.6,ease:'sine.inOut',repeat:-1,yoyo:true});
    gsap.to(field,{x:-16,y:10,rotation:13,scale:1.055,opacity:.72,duration:7.2,ease:'sine.inOut',repeat:-1,yoyo:true});
  }
  function animate(){
    const gsap=motion(),page=document.querySelector('.tab-content.active');
    if(!gsap||reduced()||!page)return;
    const lead=[...page.querySelectorAll(':scope>header,:scope>.pagehead,:scope>.v42-sizing-shell,:scope>.qg-workbench,:scope>.ag-shell,:scope>.atap-wrap,:scope>.ops-shell')].filter(x=>x.offsetParent!==null).slice(0,2);
    const cards=[...page.querySelectorAll(':scope>.card,:scope>section,.v42-sizing-step,.qg-plan-section,.kb-card-ui')].filter(x=>x.offsetParent!==null).slice(0,7);
    gsap.killTweensOf([...lead,...cards]);
    /* Keep type crisp while it enters. Blur looked cinematic in isolation, but can
       briefly make dense legacy headings look like they are protruding. */
    if(lead.length)gsap.fromTo(lead,{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:.5,stagger:.06,ease:'power3.out',clearProps:'transform,opacity,visibility'});
    if(cards.length)gsap.fromTo(cards,{autoAlpha:0,y:13},{autoAlpha:1,y:0,duration:.42,stagger:.035,delay:.08,ease:'power2.out',clearProps:'transform,opacity,visibility'});
  }
  function install(){
    document.body.classList.add('v92-glass');
    if(!document.querySelector('.v92-ambient')){const a=document.createElement('div');a.className='v92-ambient';a.setAttribute('aria-hidden','true');document.body.prepend(a)}
    const old=window.v2go;
    if(typeof old==='function'&&!old.__v92Glass){const next=function(){const result=old.apply(this,arguments);requestAnimationFrame(()=>requestAnimationFrame(animate));return result};next.__v92Glass=true;window.v2go=next}
    document.addEventListener('pointerdown',e=>{const b=e.target.closest('button:not(:disabled),[role="button"]');if(!b)return;b.classList.add('v92-pressed');const clear=()=>b.classList.remove('v92-pressed');b.addEventListener('pointerup',clear,{once:true});b.addEventListener('pointercancel',clear,{once:true})},{capture:true});
    requestAnimationFrame(animate);requestAnimationFrame(()=>restoreHomeMotion());
    document.addEventListener('spower:homeRebuilt',()=>{requestAnimationFrame(animate);setTimeout(restoreHomeMotion,150)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,180),{once:true});else setTimeout(install,180);
})();

/* Agreement PDF signature station / 协议 PDF 签名台。
   English: The sales signature is device-local and is rendered only into a newly generated PDF.
   中文：销售签名仅保存在当前设备；只嵌入新生成的 PDF，不改变公司 Word 模板。 */
(()=>{
  'use strict';
  const KEY='spower:agreement-pdf-signatures:v1';
  /* curLang lives in a legacy closure, so external modules must read the visible
     language state instead.  This keeps the signature station bilingual. */
  const lang=()=>document.documentElement.lang?.toLowerCase().startsWith('en')||document.getElementById('langBtn')?.textContent.trim()==='中文'?'en':'zh';
  const copy=()=>lang()==='en'?{
    kicker:'SPOWER · PDF SIGNATURE',title:'Add the sales signature here',sub:'Use the large signing pad with a finger, mouse or stylus. The signature is embedded only in the generated PDF.',sales:'Sales representative signature',sign:'Signature preview',expand:'Open large signing pad',undo:'Undo',clear:'Clear',cancel:'Cancel',use:'Use this signature',preview:'Preview signature',download:'Download signed PDF',note:'Preview the signature first. The PDF keeps both original signature lines equal and layers your mark only above the sales line.',saved:'Sales signature is ready to preview.',empty:'Add the sales signature before downloading.',previewTitle:'Check your sales signature',previewSub:'It will be layered above the company signature line. The customer signature line stays unchanged.',edit:'Back to edit',confirm:'Confirm and download PDF'
  }:{
    kicker:'SPOWER · PDF 签名',title:'直接加入销售签名',sub:'使用放大签名板，以手指、鼠标或触控笔签名；只会嵌入新生成的 PDF。',sales:'销售代表签名',sign:'签名预览',expand:'打开放大签名板',undo:'撤销一笔',clear:'清除',cancel:'取消',use:'使用此签名',preview:'预览签名效果',download:'下载已签署 PDF',note:'请先预览确认；PDF 会保持双方签名线等宽，只在公司销售签名线上方叠加笔迹。',saved:'销售签名已准备好，可先预览确认。',empty:'请先完成销售签名后再下载。',previewTitle:'确认销售签名效果',previewSub:'签名会叠加在公司销售签名线上方；顾客签名线保持原样。',edit:'返回修改',confirm:'确认并下载 PDF'
  };
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
  const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
  async function makeFormalInk(src){
    /* A blank canvas also serializes as a PNG.  Treat it as empty so an old
       empty local draft can never masquerade as a real signature. */
    if(!src)return null;
    const img=new Image();
    await new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;img.src=src});
    if(!img.naturalWidth)return null;
    const paper=document.createElement('canvas');paper.width=img.naturalWidth;paper.height=img.naturalHeight;
    const ctx=paper.getContext('2d');ctx.drawImage(img,0,0);
    try{
      const pixels=ctx.getImageData(0,0,paper.width,paper.height);let inkPixels=0,minX=paper.width,minY=paper.height,maxX=-1,maxY=-1;
      for(let i=0;i<pixels.data.length;i+=4){
        if(pixels.data[i+3]>12){const p=i/4,x=p%paper.width,y=Math.floor(p/paper.width);inkPixels++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);pixels.data[i]=24;pixels.data[i+1]=31;pixels.data[i+2]=42}
      }
      if(inkPixels<3)return null;
      ctx.putImageData(pixels,0,0);
      const pad=6,sx=Math.max(0,minX-pad),sy=Math.max(0,minY-pad),sw=Math.min(paper.width-sx,maxX-minX+1+pad*2),sh=Math.min(paper.height-sy,maxY-minY+1+pad*2),scale=3;
      const out=document.createElement('canvas');out.width=Math.max(1,Math.round(sw*scale));out.height=Math.max(1,Math.round(sh*scale));
      out.getContext('2d').drawImage(paper,sx,sy,sw,sh,0,0,out.width,out.height);
      return out.toDataURL('image/png');
    }catch(e){return src}
  }
  function mountPad(canvas,key,clear,initial){
    const ctx=canvas.getContext('2d'),svgNS='http://www.w3.org/2000/svg';let drawing=false,last=null,dirty=false,segments=[];
    canvas.parentElement.style.position='relative';const overlay=document.createElementNS(svgNS,'svg');overlay.classList.add('v92-sign-ink');overlay.setAttribute('aria-hidden','true');overlay.style.cssText='position:absolute;left:12px;right:12px;top:42px;width:calc(100% - 24px);height:120px;pointer-events:none;overflow:visible;z-index:2';canvas.insertAdjacentElement('afterend',overlay);
    const redraw=()=>{const r=canvas.getBoundingClientRect();overlay.style.top=canvas.offsetTop+'px';overlay.style.height=canvas.offsetHeight+'px';overlay.setAttribute('viewBox','0 0 '+Math.max(1,r.width)+' '+Math.max(1,r.height));overlay.innerHTML=segments.map(d=>'<path d="'+d+'" fill="none" stroke="#181f2a" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>').join('')};
    const svgData=()=>{
      const r=canvas.getBoundingClientRect();
      /* Crop transparent canvas space.  A small real signature then stays crisp and
         fills the official signature line in both preview and exported PDF. */
      let minX=r.width,minY=r.height,maxX=0,maxY=0;
      segments.forEach(d=>{for(const hit of d.matchAll(/(?:M|L)\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)){const x=Number(hit[1]),y=Number(hit[2]);if(!Number.isFinite(x)||!Number.isFinite(y))continue;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}});
      const pad=7,hasInk=maxX>=minX&&maxY>=minY;
      const x=hasInk?Math.max(0,minX-pad):0,y=hasInk?Math.max(0,minY-pad):0,w=hasInk?Math.min(r.width-x,maxX-minX+pad*2):Math.max(1,r.width),h=hasInk?Math.min(r.height-y,maxY-minY+pad*2):Math.max(1,r.height);
      const svg='<svg xmlns="'+svgNS+'" width="'+Math.max(1,Math.round(w))+'" height="'+Math.max(1,Math.round(h))+'" viewBox="'+x+' '+y+' '+Math.max(1,w)+' '+Math.max(1,h)+'">'+segments.map(d=>'<path d="'+d+'" fill="none" stroke="#181f2a" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>').join('')+'</svg>';
      return 'data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)));
    };
    const resize=()=>{const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2),old=dirty?canvas.toDataURL('image/png'):null;canvas.width=Math.max(1,Math.round(rect.width*ratio));canvas.height=Math.max(1,Math.round(rect.height*ratio));ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#181f2a';ctx.lineWidth=2.25;if(old){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,rect.width,rect.height);img.src=old}};
    /* Pointer events from touch, pen and desktop browsers do not all expose
       the same coordinate field.  Falling back to offset coordinates prevents
       a signature from being "saved" as an invisible NaN path. */
    const point=e=>{const r=canvas.getBoundingClientRect(),px=Number.isFinite(e.clientX)?e.clientX-r.left:NaN,py=Number.isFinite(e.clientY)?e.clientY-r.top:NaN,ox=Number.isFinite(e.offsetX)?e.offsetX:NaN,oy=Number.isFinite(e.offsetY)?e.offsetY:NaN;return{x:px>=0&&px<=r.width?px:ox>1&&ox<r.width-1?ox:r.width/2,y:py>=0&&py<=r.height?py:oy>1&&oy<r.height-1?oy:r.height/2}};
    const commit=()=>{if(!dirty)return;const all=load();all[key]=segments.length?svgData():canvas.toDataURL('image/png');save(all);document.querySelector('#v92SignatureCard .v92-sign-status').textContent=copy().saved};
    canvas.addEventListener('pointerdown',e=>{drawing=true;last=point(e);canvas.setPointerCapture?.(e.pointerId);ctx.beginPath();ctx.fillStyle='#181f2a';ctx.arc(last.x,last.y,1.5,0,Math.PI*2);ctx.fill();segments.push('M '+last.x.toFixed(2)+' '+last.y.toFixed(2)+' l .01 .01');redraw();dirty=true;e.preventDefault()});
    canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();segments[segments.length-1]+=' L '+p.x.toFixed(2)+' '+p.y.toFixed(2);redraw();last=p;dirty=true});
    const end=()=>{if(!drawing)return;drawing=false;commit()};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    clear.addEventListener('click',()=>{dirty=false;segments=[];overlay.replaceChildren();ctx.clearRect(0,0,canvas.width,canvas.height);const all=load();delete all[key];save(all);const status=document.querySelector('#v92SignatureCard .v92-sign-status');if(status)status.textContent=''});
    resize();
    if(initial){
      makeFormalInk(initial).then(ink=>{
        if(!ink)return;
        const img=new Image();img.onload=()=>{const r=canvas.getBoundingClientRect();ctx.drawImage(img,0,0,r.width,r.height);dirty=true;const status=document.querySelector('#v92SignatureCard .v92-sign-status');if(status)status.textContent=copy().saved};img.src=ink;
      });
    }
  }
  function openSignatureEditor(card){
    const t=copy();document.getElementById('v94SignatureEditor')?.remove();
    const modal=document.createElement('div');modal.id='v94SignatureEditor';modal.className='v92-sign-editor';
    const panel=document.createElement('section');panel.className='v92-sign-editor-card';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    panel.innerHTML='<button type="button" class="v92-sign-preview-close" aria-label="'+(lang()==='en'?'Close':'关闭')+'">×</button><div class="v92-sign-kicker">'+t.kicker+'</div><h3>'+t.expand+'</h3><p>'+t.sub+'</p><div class="v92-sign-editor-surface"><canvas></canvas><span>'+t.sign+'</span></div><div class="v92-sign-editor-actions"><button type="button" data-v94-cancel>'+t.cancel+'</button><button type="button" data-v94-undo>'+t.undo+'</button><button type="button" data-v94-clear>'+t.clear+'</button><button type="button" data-v94-use>'+t.use+'</button></div>';
    const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d');let strokes=[],current=null,drawing=false;
    const redraw=()=>{const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);ctx.beginPath();strokes.forEach(points=>{points.forEach((p,i)=>{if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)});if(points.length===1){ctx.moveTo(points[0].x,points[0].y);ctx.lineTo(points[0].x+.1,points[0].y+.1)}});ctx.stroke()};
    const resize=()=>{const r=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*ratio));canvas.height=Math.max(1,Math.round(r.height*ratio));ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#181f2a';ctx.lineWidth=2.5;redraw()};
    const point=e=>{const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(r.width,e.clientX-r.left)),y:Math.max(0,Math.min(r.height,e.clientY-r.top))}};
    canvas.onpointerdown=e=>{drawing=true;current=[point(e)];strokes.push(current);canvas.setPointerCapture?.(e.pointerId);redraw();e.preventDefault()};
    canvas.onpointermove=e=>{if(!drawing)return;current.push(point(e));redraw();e.preventDefault()};
    canvas.onpointerup=canvas.onpointercancel=()=>{drawing=false;current=null};
    const close=()=>modal.remove();panel.querySelector('.v92-sign-preview-close').onclick=close;panel.querySelector('[data-v94-cancel]').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
    panel.querySelector('[data-v94-undo]').onclick=()=>{strokes.pop();redraw()};panel.querySelector('[data-v94-clear]').onclick=()=>{strokes=[];redraw()};
    panel.querySelector('[data-v94-use]').onclick=async()=>{if(!strokes.some(s=>s.length)){card.querySelector('.v92-sign-status').textContent=t.empty;return}const ink=await makeFormalInk(canvas.toDataURL('image/png'));if(!ink){card.querySelector('.v92-sign-status').textContent=t.empty;return}const all=load();all.sales=ink;save(all);const preview=card.querySelector('.v92-sign-inline-preview');preview.src=ink;preview.hidden=false;card.querySelector('.v92-sign-status').textContent=t.saved;close()};
    modal.append(panel);document.body.append(modal);requestAnimationFrame(resize);
  }
  function requiredFields(){return [['custName',lang()==='en'?'Customer Name':'客户名称'],['agreeDate',lang()==='en'?'Agreement Date':'协议日期'],['sysSize',lang()==='en'?'System Size':'系统大小']]}
  function checkReady(card){
    const d=load(),t=copy(),missing=requiredFields().filter(([id])=>!document.getElementById(id)?.value.trim());
    if(!d.sales){card.querySelector('.v92-sign-status').textContent=t.empty;return null}
    if(missing.length){card.querySelector('.v92-sign-status').textContent=lang()==='en'?'Complete '+missing.map(x=>x[1]).join(', ')+' before generating the PDF.':'请先填写'+missing.map(x=>x[1]).join('、')+'，再生成 PDF。';document.getElementById(missing[0][0])?.focus();return null}
    card.querySelector('.v92-sign-status').textContent=t.saved;
    return d.sales;
  }
  async function openPreview(card,src){
    const ink=await makeFormalInk(src);if(!ink){card.querySelector('.v92-sign-status').textContent=copy().empty;return}
    const t=copy();document.getElementById('v92SignaturePreview')?.remove();
    const modal=document.createElement('div');modal.id='v92SignaturePreview';modal.className='v92-sign-preview';
    const panel=document.createElement('section');panel.className='v92-sign-preview-card';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    panel.innerHTML='<button type="button" class="v92-sign-preview-close" aria-label="'+(lang()==='en'?'Close':'关闭')+'">×</button><div class="v92-sign-kicker">'+t.kicker+'</div><h3>'+t.previewTitle+'</h3><p>'+t.previewSub+'</p><div class="v92-sign-preview-paper"><span>Signature :</span><i></i><img alt="Sales signature preview"></div><div class="v92-sign-preview-actions"><button type="button" data-v92-edit>'+t.edit+'</button><button type="button" data-v92-confirm>'+t.confirm+'</button></div>';
    const preview=panel.querySelector('img');panel.dataset.v92Ink=ink;preview.src=ink;
    const close=()=>modal.remove();panel.querySelector('.v92-sign-preview-close').onclick=close;panel.querySelector('[data-v92-edit]').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};panel.querySelector('[data-v92-confirm]').onclick=async()=>{const ink=panel.dataset.v92Ink||await makeFormalInk(src);close();window.__v92PendingSalesSignature=ink;document.getElementById('pdfBtn')?.click()};modal.append(panel);document.body.append(modal);
  }
  function mount(){
    if(window.__AG_FULL_20260903__) return;
    const anchor=document.getElementById('v42TermsCard')||document.getElementById('companyCard');
    if(!anchor||document.getElementById('v92SignatureCard'))return;
    const t=copy(),data=load(),card=document.createElement('section');card.id='v92SignatureCard';card.className='v92-sign-card';
    card.innerHTML='<div class="v92-sign-head"><div><div class="v92-sign-kicker">'+t.kicker+'</div><h3>'+t.title+'</h3><p>'+t.sub+'</p></div><span class="v92-sign-status"></span></div><div class="v92-sign-grid">'+
      '<div class="v92-sign-pad"><label><span>'+t.sales+'</span><small>'+t.sign+'</small></label><button type="button" class="v92-sign-open" data-v92-open><img class="v92-sign-inline-preview" alt="Sales signature preview"'+(data.sales?' src="'+data.sales+'"':' hidden')+'><span>'+t.expand+'</span></button><div class="v92-sign-actions"><button type="button" data-clear="sales">'+t.clear+'</button></div></div></div>'+
      '<div class="v92-sign-actions"><small>'+t.note+'</small><div class="v92-sign-action-buttons"><button type="button" data-v92-preview>'+t.preview+'</button><button type="button" data-v92-download>'+t.download+'</button></div></div>';
    anchor.insertAdjacentElement('afterend',card);
    if(data.sales)card.querySelector('.v92-sign-status').textContent=t.saved;
    card.querySelector('[data-v92-open]').addEventListener('click',()=>openSignatureEditor(card));
    card.querySelector('[data-clear="sales"]').addEventListener('click',()=>{const all=load();delete all.sales;save(all);const preview=card.querySelector('.v92-sign-inline-preview');preview.removeAttribute('src');preview.hidden=true;card.querySelector('.v92-sign-status').textContent=''});
    card.querySelector('[data-v92-preview]').addEventListener('click',()=>{const src=checkReady(card);if(src)openPreview(card,src)});
    card.querySelector('[data-v92-download]').addEventListener('click',()=>{const src=checkReady(card);if(src)openPreview(card,src)});
  }
  function install(){
    mount();document.addEventListener('spower:homeRebuilt',mount);new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
    const old=window.applyLang;if(typeof old==='function'&&!old.__v92Sign){const next=function(){const result=old.apply(this,arguments);document.getElementById('v92SignatureCard')?.remove();setTimeout(mount,120);return result};next.__v92Sign=true;window.applyLang=next}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,1000),{once:true});else setTimeout(install,1000);
})();

/* V87 full guide: a proper in-app reference, not a plain PDF-link card. / 完整手册：独立阅读体验，不使用普通 PDF 链接卡。 */
(function(){
  const isEn=()=>typeof curLang!=='undefined'&&curLang==='en';
  const route=(key)=>window.v2go?.(key);
  const guideCopy=()=>isEn()?{
    open:'Open complete guide',kicker:'SPOWER · USER GUIDE',title:'How to work in Spower',sub:'A clear reference for new starters and day-to-day work. Choose a chapter or jump into the relevant workspace.',close:'Close',chapters:['Start here','Customers','Work flow','Tools','Roles & data'],items:[
      ['01','Start here','Install the app, use your invite code and complete your profile before using customer data.','Account, sign-in and device setup.'],
      ['02','Customers & follow-up','Paste customer-service details to create a card, then record each follow-up and move the customer only when the next step is confirmed.','Open customer centre','kb'],
      ['03','Size, quote & deliver','Verify electricity usage and sizing first. Generate customer output only after the proposal is confirmed; then complete agreement, ATAP and CCC.','Open quotation centre','qg'],
      ['04','Tools that protect accuracy','Use the agreement checklist, tariff settings and instalment reference as supporting tools. They do not replace a final review.','Open delivery tools','atap'],
      ['05','Roles & data rules','Only work with the customer and documents assigned to your role. Never forward, screenshot or disclose internal pricing or customer data.','View rules','']
    ]}:{
    open:'打开完整使用指南',kicker:'SPOWER · 使用指南',title:'如何在 Spower 工作',sub:'给新同事与日常使用准备的清晰参考。选择章节，或直接跳到对应工作区。',close:'关闭',chapters:['从这里开始','客户跟进','工作流程','工具使用','身份与资料'],items:[
      ['01','从这里开始','安装 App、使用推荐码注册并完成个人资料后，才开始处理客户资料。','账号、登录与设备设置。'],
      ['02','客户与跟进','粘贴客服资料建立客户卡；每次跟进后更新记录，确认下一步才推进阶段。','打开客户中心','kb'],
      ['03','测算、报价与交付','先核对用电资料与方案；确认后才生成给客户的报价，再处理协议、ATAP 与 CCC。','打开报价中心','qg'],
      ['04','确保资料准确的工具','协议清单、电价参数与分期费率都用于辅助核对，不能取代正式复查。','打开交付工具','atap'],
      ['05','身份与资料规则','只处理自己身份获准的客户和文件。不得转发、截图或外泄客户资料与内部价格。','查看资料规则','']
    ]};
  function close(){document.getElementById('v87UserGuide')?.remove()}
  function open(){close();const t=guideCopy(),overlay=document.createElement('section');overlay.id='v87UserGuide';overlay.innerHTML='<article class="v87-guide-shell" role="dialog" aria-modal="true" aria-label="'+t.title+'"><header><div><span>'+t.kicker+'</span><h2>'+t.title+'</h2><p>'+t.sub+'</p></div><button class="v87-guide-close" aria-label="'+t.close+'">×</button></header><div class="v87-guide-body"><nav>'+t.chapters.map((x,i)=>'<button data-chapter="'+i+'"><i>0'+(i+1)+'</i>'+x+'</button>').join('')+'</nav><main>'+t.items.map((x,i)=>'<section class="v87-guide-chapter" data-panel="'+i+'"><div class="v87-guide-number">'+x[0]+'</div><div><h3>'+x[1]+'</h3><p>'+x[2]+'</p><small>'+x[3]+'</small>'+ (x[4]?'<button data-go="'+x[4]+'">'+x[3]+' <b>→</b></button>':'') +'</div></section>').join('')+'</main></div><footer><span>☀ SPOWER SOLAR</span><small>'+ (isEn()?'Read the complete guide here; the original offline PDF remains available in the app cache.':'完整指引集中在这里；原始离线 PDF 仍保留在 App 缓存中。') +'</small></footer></article>';overlay.querySelector('.v87-guide-close').onclick=close;overlay.onclick=e=>{if(e.target===overlay)close()};overlay.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{const n=b.dataset.chapter;overlay.querySelectorAll('[data-chapter]').forEach(x=>x.classList.toggle('on',x===b));overlay.querySelectorAll('[data-panel]').forEach(x=>x.classList.toggle('on',x.dataset.panel===n))});overlay.querySelector('[data-chapter="0"]')?.click();overlay.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{close();route(b.dataset.go)});document.body.append(overlay)}
  function attach(){const card=document.querySelector('#v72RulesGuide .v72-rules-card');if(!card||card.querySelector('[data-v87-user-guide]'))return;const t=guideCopy(),button=document.createElement('button');button.type='button';button.className='v87-guide-entry';button.dataset.v87UserGuide='1';button.innerHTML='<span>◈</span><div><b>'+t.open+'</b><small>'+t.sub+'</small></div><i>→</i>';button.onclick=open;card.querySelector('.v72-rules-actions')?.before(button)}
  document.addEventListener('click',event=>{if(event.target.closest?.('[data-v72-guide]'))setTimeout(attach,0)},true);
  window.openSpowerUserGuide=open;
})();

/* V87 language-safe guide mount. / 双语切换后由首页重绘时，保证规则入口不会消失。 */
(function(){
  const mount=function(){
    const flow=document.getElementById('v41Workflow'),all=flow?.querySelector('[data-v41-all]');
    if(!flow||!all||flow.querySelector('[data-v72-guide]'))return;
    const english=document.getElementById('langBtn')?.textContent?.trim()==='中文';
    const group=document.createElement('div'),button=document.createElement('button');
    group.className='v41-workflow-actions';button.type='button';button.dataset.v72Guide='1';button.textContent=english?'◎ Guide & rules':'◎ 新手指南与规则';
    button.onclick=()=>window.openSpowerRulesGuide?.();all.replaceWith(group);group.append(button,all);
  };
  const later=()=>[80,260,800,1400].forEach(delay=>setTimeout(mount,delay));
  document.addEventListener('click',event=>{if(event.target.closest?.('#langBtn'))later()},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',later);else later();
})();

/* V86 shared interaction layer / V86 全站交互层。
   English: It progressively enhances retained V40 routes; it never replaces a route's business action.
   中文：只为保留的 V40 路由增加交互反馈，不替换任何业务动作。 */
(()=>{
  'use strict';
  const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const lang=()=>typeof curLang!=='undefined'&&curLang==='en'?'en':'zh';
  const copy=(zh,en)=>lang()==='en'?en:zh;
  const native=window.spowerNativeUI=window.spowerNativeUI||{};
  // English: Resolve from either browser global shape; some Android WebViews expose globals differently.
  // 中文：兼容不同浏览器全局对象写法，避免 Android WebView 误判第三方库未加载。
  const gsapLib=()=>window.gsap||globalThis.gsap||(typeof gsap!=='undefined'?gsap:null);
  const weuiLib=()=>window.weui||globalThis.weui||(typeof weui!=='undefined'?weui:null);

  // English: Completion feedback uses a quiet bottom confirmation. It never blocks a route.
  // 中文：保存／完成才使用底部轻提示；页面跳转不再弹出居中确认框。
  native.toast=(text,type='success')=>{
    if(!text)return;
    const old=document.getElementById('spowerNativeToast');old?.remove();
    const node=document.createElement('div');node.id='spowerNativeToast';node.className='spower-native-toast spower-native-toast-'+type;node.textContent=text;
    document.body.appendChild(node);
    requestAnimationFrame(()=>node.classList.add('is-on'));
    setTimeout(()=>node.classList.remove('is-on'),1450);
    setTimeout(()=>node.remove(),1710);
  };

  function mountMotion(){
    const hero=document.querySelector('#v41Dashboard .v41-hero');
    const field=hero?.querySelector('.v83-hero-field'),sun=hero?.querySelector('.v83-hero-sun');
    const gsap=gsapLib();
    if(!hero||!field||!sun||reduced()||!gsap)return false;
    hero.closest('#v41Dashboard')?.setAttribute('data-v86-gsap','1');
    // English: Kill prior tweens on a re-render to prevent stacking motion. 中文：首页重绘时先清旧动画，避免多层叠加。
    gsap.killTweensOf([field,sun]);
    gsap.set([field,sun],{force3D:true});
    gsap.to(sun,{rotation:360,duration:16,ease:'none',repeat:-1});
    gsap.to(sun,{y:9,scale:1.025,opacity:.17,duration:4.6,ease:'sine.inOut',repeat:-1,yoyo:true});
    gsap.to(field,{x:-16,y:10,rotation:13,scale:1.055,opacity:.72,duration:7.2,ease:'sine.inOut',repeat:-1,yoyo:true});
    return true;
  }
  function animateRoute(key){
    const gsap=gsapLib();
    if(reduced()||!gsap)return;
    const active=document.querySelector('.tab-content.active');
    if(!active)return;
    gsap.killTweensOf(active);
    gsap.fromTo(active,{opacity:.72,y:10},{opacity:1,y:0,duration:.38,ease:'power2.out',clearProps:'transform,opacity'});
    const cards=[...active.querySelectorAll('button,.card,.v2-card,.v41-qh-card,.v41-panel')]
      .filter(node=>node.offsetParent!==null).slice(0,8);
    if(cards.length){
      gsap.killTweensOf(cards);
      gsap.fromTo(cards,{opacity:.82,y:8},{opacity:1,y:0,duration:.32,stagger:.035,ease:'power2.out',clearProps:'transform,opacity'});
    }
    if(key==='home'){
      setTimeout(mountMotion,0);
      setTimeout(mountMotion,240);
    }
  }
  function decorateWorkspaces(){
    // English: Add presentation-only hooks to retained pages; no markup or business events are replaced.
    // 中文：只为保留页面加展示钩子，不替换原本标签、数据或业务事件。
    document.querySelectorAll('.tab-content').forEach(tab=>{
      if(!tab.id||tab.id==='v2Home')return;
      tab.classList.add('v86-workspace');
      tab.querySelectorAll(':scope > section,:scope > .qg-workbench,:scope > .qg-output-shell,:scope > .kb-card-ui,:scope > .atap-wrap,:scope > .calc-wrap')
        .forEach(section=>section.classList.add('v86-section'));
    });
  }
  function install(){
    document.documentElement.dataset.spowerV86Runtime=(gsapLib()?'gsap':'css')+'-'+(weuiLib()?'weui':'fallback');
    const setViewportMode=()=>document.body.classList.toggle('v86-desktop',window.innerWidth>=761);
    setViewportMode();
    window.addEventListener('resize',setViewportMode,{passive:true});
    decorateWorkspaces();
    mountMotion();
    // English: The legacy dashboard can mount just after its shell, so retry once without a permanent observer.
    // 中文：旧首页可能比壳层稍晚生成；只补一次延迟重试，不保留常驻观察器影响性能。
    setTimeout(mountMotion,700);
    // English: Routes receive an iOS-like press state; no toast is shown while a page opens.
    // 中文：页面跳转只使用按压回弹和顺滑进场，不再显示会挡住内容的“正在打开”弹窗。
    // English: Listen at window capture level because a few retained modules stop document clicks.
    // 中文：少数旧模块会截断 document click，所以在 window 捕获阶段先添加纯视觉反馈。
    window.addEventListener('click',event=>{
      const button=event.target.closest('#v41Dashboard [data-route],#v41ToolSheet [data-go]');
      if(!button||button.dataset.v86Feedback)return;
      button.dataset.v86Feedback='1';
      button.classList.add('v91-opening');
      setTimeout(()=>{button.classList.remove('v91-opening');delete button.dataset.v86Feedback;},520);
    },true);
    const prior=window.v2go;
    if(typeof prior==='function'&&!prior.__v86Gsap){
      const wrapped=function(key){const result=prior.apply(this,arguments);setTimeout(()=>animateRoute(key),0);return result;};
      wrapped.__v86Gsap=true;window.v2go=wrapped;
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,120),{once:true});
  else setTimeout(install,120);
})();

/* V83 home motion engine / 首页真实动画层：避免部分 WebView 冻结伪元素动画。 */
(()=>{
  'use strict';
  function mountHomeMotion(){
    const hero=document.querySelector('#v41Dashboard .v41-hero');
    if(!hero||hero.querySelector('.v83-hero-motion'))return !!hero;
    const visual=document.createElement('div');
    visual.className='v83-hero-motion';visual.setAttribute('aria-hidden','true');
    visual.innerHTML='<i class="v83-hero-field"></i><i class="v83-hero-sun">☀</i>';
    hero.appendChild(visual);return true;
  }
  function schedule(attempt=0){
    requestAnimationFrame(()=>{
      if(mountHomeMotion()||attempt>=18)return;
      /* English: The dashboard is rendered asynchronously after login. Retry briefly, then stop. */
      /* 中文：首页看板会在登录后异步生成；短暂重试，成功后立即停止。 */
      setTimeout(()=>schedule(attempt+1),180);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule,{once:true});else schedule();
  // English: Changing language rebuilds the dashboard shell. Re-mount the real motion DOM after it.
  // 中文：语言切换会重建首页壳层；重建后要再次挂回真实太阳动画元素。
  document.addEventListener('spower:homeRebuilt',()=>{schedule();setTimeout(schedule,90)});
  const priorLang=window.applyLang;
  if(typeof priorLang==='function'&&!priorLang.__v83HomeMotion){
    const nextLang=function(){const result=priorLang.apply(this,arguments);setTimeout(schedule,70);return result;};
    nextLang.__v83HomeMotion=true;window.applyLang=nextLang;
  }
  const go=window.v2go;
  if(typeof go==='function'&&!go.__v83HomeMotion){
    const next=function(key){const result=go.apply(this,arguments);if(key==='home')setTimeout(schedule,0);return result;};
    next.__v83HomeMotion=true;window.v2go=next;
  }
})();

/* V75 first-use rules. / V75 首次登录强制规则确认：先知道边界，再开始操作教学。 */
(function(){
  const KEY='spower:global-rules:v1';
  const lang=()=>typeof curLang!=='undefined'&&curLang==='en'?'en':'zh';
  const signedIn=()=>!!window.__v2?.ME;
  function close(){document.getElementById('v75GlobalRules')?.remove()}
  function open(){
    let done=false;try{done=localStorage.getItem(KEY)==='1'}catch(e){}
    if(done||!signedIn()||document.getElementById('v75GlobalRules'))return;
    const en=lang()==='en',t=en?{
      k:'SPOWER · WORKSPACE RULES',title:'Confirm these rules before you begin',sub:'One required confirmation protects customer records, pricing and team work.',
      items:['Use customer records, prices and internal files only for company work. Do not forward or expose them.','Check every proposal before sending. Do not promise an unconfirmed price or date.','Update important follow-up, installation and outstanding work in the customer record, not only in chat.'],
      agree:'I have read and will follow these workspace rules.',go:'Confirm and start',note:'Each signed-in account confirms this once.'
    }:{
      k:'SPOWER · 全站规则',title:'开始工作前，请先确认这些规则',sub:'首次确认一次，保护客户资料、价格与团队协作。',
      items:['客户资料、价格与内部文件只限公司工作使用，不转发、不截图外泄。','方案与报价发给客户前必须核对；未确认的价格与日期不可承诺。','重要跟进、安装与手尾要更新回客户记录，不能只留在聊天里。'],
      agree:'我已阅读并会遵守以上全站规则。',go:'确认并开始使用',note:'每个已登录账号首次使用时需确认一次。'
    },el=document.createElement('div');
    el.id='v75GlobalRules';el.innerHTML='<section role="dialog" aria-modal="true" aria-labelledby="v75RulesTitle"><div class="v75-rules-kicker">'+t.k+'</div><h2 id="v75RulesTitle">'+t.title+'</h2><p>'+t.sub+'</p><ol>'+t.items.map(x=>'<li>'+x+'</li>').join('')+'</ol><label><input type="checkbox" data-v75-agree> <span>'+t.agree+'</span></label><button type="button" data-v75-go disabled>'+t.go+' <b>→</b></button><small>'+t.note+'</small></section>';
    const go=el.querySelector('[data-v75-go]');el.querySelector('[data-v75-agree]').onchange=e=>{go.disabled=!e.target.checked};go.onclick=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}close();setTimeout(()=>window.startSpowerFirstRun?.(false),220)};document.body.append(el);
  }
  window.openSpowerGlobalRules=open;
  window.addEventListener('spower-auth-change',()=>setTimeout(open,1700));
})();


/* Stable status codes with bilingual legacy-value compatibility. */
(function(){
  const defs={
    install:{not_scheduled:['未排期','Not scheduled'],scheduled:['已排期','Scheduled'],installed:['已安装','Installed'],on_hold:['暂停','On hold']},
    insurance:{not_started:['未开始','Not started'],pending:['处理中','Pending'],active:['已生效','Active'],not_required:['不需要','Not required']},
    afterSales:{no_ticket:['无工单','No ticket'],monitoring:['观察中','Monitoring'],open:['处理中','Open ticket'],resolved:['已解决','Resolved']},
    tech:{assigned:['待接手','Assigned'],on_site:['现场处理中','On site'],completed:['已完成','Completed'],needs_support:['需要支援','Needs support']}
  };
  const norm=v=>String(v==null?'':v).trim().toLowerCase().replace(/[\s-]+/g,'_');
  function normalize(type,value){const group=defs[type]||{},raw=String(value==null?'':value).trim(),key=norm(raw);if(group[key])return key;for(const [code,labels] of Object.entries(group)){if(labels.some(x=>norm(x)===key))return code}return Object.keys(group)[0]||raw}
  function label(type,value,isEnglish){const group=defs[type]||{},code=normalize(type,value),labels=group[code];return labels?labels[isEnglish?1:0]:String(value||'—')}
  function options(type,current,isEnglish,esc){const group=defs[type]||{},selected=normalize(type,current);return Object.entries(group).map(([code,labels])=>'<option value="'+code+'"'+(code===selected?' selected':'')+'>'+esc(labels[isEnglish?1:0])+'</option>').join('')}
  window.SpStatus={defs,normalize,label,options};
})();


/* 中文：项目运营内的 Tech 分配器。先保存项目，再分配现场账号；避免销售端直接指派。
   English: Assign a field account only from Operations after the Invoice project has been saved. */
(function(){
  const db=()=>window.__v2?.db,me=()=>window.__v2?.ME;
  const tags=()=>Array.isArray(window.__v2?.MEDOC?.tags)?window.__v2.MEDOC.tags:[];
  const allowed=()=>!!window.__v2?.IS_ADMIN||tags().some(x=>['ops','vice'].includes(x));
  const en=()=>typeof curLang!=='undefined'&&curLang==='en';
  const cleanTech=tech=>({status:window.SpStatus.normalize('tech',tech?.status||'assigned'),note:String(tech?.note||'').slice(0,1500),updatedAt:Number(tech?.updatedAt)||Date.now(),updatedBy:String(tech?.updatedBy||me()?.uid||'')});
  let users=[];
  async function loadUsers(){if(users.length||!db()||!me())return;try{const s=await db().collection('users').where('tags','array-contains','tech').get();users=s.docs.map(d=>Object.assign({uid:d.id},d.data()));mount()}catch(e){/* Firestore rules will keep the assignment control unavailable. */}}
  async function mount(){
    const editor=document.querySelector('#v43OpsHub.active .v43-ops-editor');
    if(!editor||editor.querySelector('#v45TechAssign')||!allowed())return;
    const invoice=editor.querySelector('[data-ops-invoice]')?.value.trim(),id=String(invoice||'').toUpperCase().replace(/[^A-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'');
    const box=document.createElement('section');box.id='v45TechAssign';box.className='v45-tech-assign';
    box.innerHTML='<div><b>'+ (en()?'Field assignment':'现场团队分配') +'</b><small>'+ (en()?'Save the Invoice project first, then assign its on-site owner. Only the Invoice and field task are copied to Tech Jobs.':'请先保存 Invoice 项目，再指定现场账号；Tech Jobs 只会同步 Invoice 与现场任务。') +'</small></div><select '+(!id?'disabled':'')+'><option value="">'+(en()?'Unassigned':'尚未分配')+'</option>'+users.map(u=>'<option value="'+u.uid+'">'+String(u.displayName||u.email||u.uid).replace(/[&<>"']/g,'')+'</option>').join('')+'</select><button '+(!id?'disabled':'')+'>'+ (en()?'Save assignment':'保存分配') +'</button>';
    editor.querySelector('[data-ops-save]')?.before(box);
    let project=null,job=null;
    if(id&&db()){try{const [projectSnap,jobSnap]=await Promise.all([db().collection('project_records').doc(id).get(),db().collection('tech_jobs').doc(id).get()]);project=projectSnap.exists?projectSnap.data():null;job=jobSnap.exists?jobSnap.data():null;if(project?.techUid)box.querySelector('select').value=project.techUid}catch(e){/* The button remains available and reports the real save error. */}}
    box.querySelector('button').onclick=async()=>{
      if(!id)return;const uid=box.querySelector('select').value,u=users.find(x=>x.uid===uid),projectRef=db().collection('project_records').doc(id),jobRef=db().collection('tech_jobs').doc(id);
      try{
        const snap=await projectRef.get();if(!snap.exists)throw new Error(en()?'Save the project record before assigning Tech.':'请先保存项目记录，再分配 Tech。');project=snap.data();
        const updatedAt=Date.now(),batch=db().batch();let nextJob=null;batch.set(projectRef,{techUid:uid||null,techName:uid?(u?.displayName||u?.email||'Tech'):null,updatedAt},{merge:true});
        if(uid){const changed=job?.techUid&&job.techUid!==uid;nextJob={projectId:id,invoiceNo:String(project.invoiceNo||invoice),techUid:uid,techName:String(u?.displayName||u?.email||'Tech'),install:{date:project.install?.date||null,status:(()=>{const v=String(project.install?.status||'').toLowerCase();if(v==='scheduled'||project.install?.status==='已排期'||project.install?.status==='Scheduled')return 'scheduled';if(v==='installed'||project.install?.status==='已安装'||project.install?.status==='Installed')return 'installed';if(v==='on_hold'||project.install?.status==='暂停'||project.install?.status==='On hold')return 'on_hold';return 'not_scheduled'})()},tech:changed?{status:'assigned',note:'',updatedAt,updatedBy:me().uid}:(job?.tech||{status:'assigned',note:'',updatedAt,updatedBy:me().uid}),createdAt:job?.createdAt||updatedAt,updatedAt};batch.set(jobRef,nextJob,{merge:false})}else batch.delete(jobRef);
        await batch.commit();job=nextJob;box.querySelector('small').textContent=en()?(uid?'Field assignment saved to isolated Tech Jobs.':'Assignment removed and Tech Job deleted.'):(uid?'已保存到独立 Tech Jobs。':'已取消分配并删除 Tech Job。');
      }catch(e){alert(e.message||String(e))}
    };
  }
  new MutationObserver(()=>{mount();loadUsers()}).observe(document.documentElement,{childList:true,subtree:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadUsers);else loadUsers();
})();

/*
  中文：Tech 现场工作台只读取独立 tech_jobs；客户项目、价格、保修、保险、
  售后和运营备注不会进入现场集合。现场人员只能回写 tech 进度。
  English: The field workspace reads isolated tech_jobs only. Customer, pricing,
  warranty, insurance, after-sales and operations notes never enter this collection.
*/
(function(){
  const pageId='v45TechHub'; let unsub=null,records=[];
  const db=()=>window.__v2?.db, me=()=>window.__v2?.ME;
  const tags=()=>Array.isArray(window.__v2?.MEDOC?.tags)?window.__v2.MEDOC.tags:[];
  const en=()=>typeof curLang!=='undefined'&&curLang==='en';
  const manager=()=>!!window.__v2?.IS_ADMIN||tags().some(x=>['ops','scheduler','vice'].includes(x));
  const canUpdateTech=()=>!!window.__v2?.IS_ADMIN||tags().some(x=>['ops','vice','tech'].includes(x));
  const canEnter=()=>!!me()&&(manager()||tags().includes('tech'));
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function ensure(){let p=document.getElementById(pageId);if(p)return p;p=document.createElement('section');p.id=pageId;p.className='tab-content v45-tech';document.body.appendChild(p);return p}
  function query(){const c=db().collection('tech_jobs');return manager()?c:c.where('techUid','==',me().uid)}
  function subscribe(){if(unsub||!db()||!me())return;unsub=query().onSnapshot(s=>{records=s.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>(String(a.install?.date||'9999')).localeCompare(String(b.install?.date||'9999')));render()},()=>{records=[];render()})}
  function render(){
    const p=ensure(),zh=!en(),editable=canUpdateTech();if(!canEnter()){p.innerHTML='<div class="v45-lock"><b>'+ (zh?'需要 Tech 或项目运营身份':'Tech or Operations access required') +'</b><p>'+ (zh?'请由管理员授予 Tech 身份，或由项目运营分配现场 Job。':'Ask an administrator to grant Tech access or have Operations assign a field job.') +'</p><button data-tech-home>'+ (zh?'返回首页':'Back home') +'</button></div>';p.querySelector('[data-tech-home]').onclick=()=>window.v2go?.('home');return}
    const cards=records.map(r=>{const status=window.SpStatus.normalize('tech',r.tech?.status),install=window.SpStatus.label('install',r.install?.status,en());return '<article class="v45-tech-card"><div><small>INVOICE NO.</small><h3>'+esc(r.invoiceNo||r.id)+'</h3><p>'+ (zh?'安装日期：':'Install date: ')+esc(r.install?.date||'—')+' · '+(zh?'安装状态：':'Install status: ')+esc(install)+'</p></div><div class="v45-tech-state"><b>'+esc(window.SpStatus.label('tech',status,en()))+'</b><select data-tech-status data-id="'+esc(r.id)+'" '+(!editable?'disabled':'')+'>'+window.SpStatus.options('tech',status,en(),esc)+'</select><textarea data-tech-note data-id="'+esc(r.id)+'" '+(!editable?'disabled':'')+' placeholder="'+(zh?'现场备注／缺件／照片说明（仅内部）':'Site note / missing item / photo note (internal only)')+'">'+esc(r.tech?.note||'')+'</textarea>'+(editable?'<button data-tech-save data-id="'+esc(r.id)+'">'+(zh?'保存现场进度':'Save field update')+'</button>':'')+'</div></article>'}).join('')||'<div class="v45-empty">'+(zh?'暂时没有分配给你的现场 Job。':'No field jobs are assigned to you yet.')+'</div>';
    p.innerHTML='<header><div><small>SPOWER · TECH WORKSPACE</small><h1>'+ (zh?'Tech 现场工作台':'Tech field workspace') +'</h1><p>'+ (manager()?(zh?'只查看 Invoice No.、安装安排与现场任务。':'Review Invoice No., installation schedule and field work only.'):(zh?'这里只显示你的现场 Job，不包含客户、价格、保修、保险、售后或内部运营备注。':'Only your field jobs appear here. Customer, pricing, warranty, insurance, after-sales and operations notes are excluded.')) +'</p></div><button data-tech-home>'+ (zh?'首页':'Home') +'</button></header><div class="v45-tech-list">'+cards+'</div>';p.querySelector('[data-tech-home]').onclick=()=>window.v2go?.('home');p.querySelectorAll('[data-tech-save]').forEach(b=>b.onclick=async()=>{const id=b.dataset.id,r=records.find(x=>x.id===id);if(!r)return;b.disabled=true;try{const status=window.SpStatus.normalize('tech',p.querySelector('[data-tech-status][data-id="'+id+'"]').value),note=p.querySelector('[data-tech-note][data-id="'+id+'"]').value.trim(),updatedAt=Date.now();await db().collection('tech_jobs').doc(id).update({tech:{status,note,updatedAt,updatedBy:me().uid},updatedAt});b.textContent=zh?'已保存':'Saved'}catch(e){alert(e.message||String(e))}finally{setTimeout(()=>{b.disabled=false;b.textContent=zh?'保存现场进度':'Save field update'},900)}})
  }
  function show(){const p=ensure();subscribe();document.querySelectorAll('.tab-content').forEach(x=>x.classList.remove('active'));p.classList.add('active');if(location.hash!=='#tech')history.replaceState(null,'','#tech');render();window.scrollTo({top:0,behavior:'smooth'})}
  const old=window.v2go;if(typeof old==='function'&&!old.__v45Tech){const wrapped=function(k){const out=old.apply(this,arguments);if(k==='tech')show();return out};wrapped.__v45Tech=true;window.v2go=wrapped}
  // 中文：把 Tech 放入现有工具总览，并隐藏无权限的运营入口；不重写旧工具面板。
  // English: Extend the existing tool sheet safely instead of replacing legacy navigation.
  function decorateTools(){const sheet=document.getElementById('v41ToolSheet');if(!sheet||sheet.dataset.v45Tech)return;sheet.dataset.v45Tech='1';const hasTech=canEnter(),opsAllowed=!!me()&&(manager()||tags().some(x=>['rm'].includes(x)));sheet.querySelectorAll('[data-go="ops"]').forEach(b=>{if(!opsAllowed)b.closest('button')?.remove()});if(hasTech){const group=[...sheet.querySelectorAll('.v41-sheet-group')].find(x=>/Delivery|工程|交付/.test(x.textContent));const grid=group?.querySelector('.v41-sheet-grid');if(grid){const b=document.createElement('button');b.dataset.go='tech';b.innerHTML='<span>🛠️</span><strong>'+(en()?'Tech field workspace':'Tech 现场工作台')+'</strong>';b.onclick=()=>{sheet.remove();window.v2go?.('tech')};grid.prepend(b)}}}
  new MutationObserver(decorateTools).observe(document.documentElement,{childList:true,subtree:true});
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
    /* Superseded by the authenticated spotlight guide below. Keep this legacy
       renderer dormant so a fresh browser never gets two overlapping tours. */
    const old=window.applyLang;if(typeof old==='function'&&!old.__v41FirstRun){const next=function(){const out=old.apply(this,arguments);if(root())setTimeout(render,0);return out};next.__v41FirstRun=true;window.applyLang=next;}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* V90 final visual motion / 最终视觉动效层。
   English: This is presentation-only. It calls the retained route chain first and never changes data, permissions or tool actions.
   中文：这是纯展示层；永远先执行既有路由链，不修改数据、权限或工具动作。 */
(()=>{
  'use strict';
  const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const gsap=()=>window.gsap||globalThis.gsap||(typeof window.gsap!=='undefined'?window.gsap:null);
  const current=()=>document.querySelector('.tab-content.active');
  function animate(route){
    const lib=gsap(),active=current();
    if(!lib||!active||reduced())return;
    const lead=[...active.querySelectorAll(':scope > header,:scope > #v41QuoteHub,:scope > #v42SizingStudioPanel,:scope > #kbMain,:scope > .card,:scope > section')]
      .filter(node=>node.offsetParent!==null).slice(0,7);
    lib.killTweensOf(lead);
    if(lead.length)lib.fromTo(lead,{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.46,stagger:.045,ease:'power3.out',clearProps:'transform,opacity,visibility'});
    if(route==='home'){
      const metrics=[...document.querySelectorAll('#v41Dashboard .v41-metric')].filter(node=>node.offsetParent!==null);
      lib.killTweensOf(metrics);
      lib.fromTo(metrics,{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.42,stagger:.055,delay:.12,ease:'power2.out',clearProps:'transform,opacity,visibility'});
    }
  }
  function install(){
    document.body.classList.add('v90-command');
    const syncQuotationHeading=()=>{
      const header=document.querySelector('#qgTab > header');
      if(!header)return;
      const en=typeof curLang!=='undefined'&&curLang==='en';
      const kicker=header.querySelector('.v42-kicker'),title=header.querySelector('h1'),sub=header.querySelector('p');
      if(kicker)kicker.textContent=en?'Quotation & sizing centre':'报价与测算中心';
      if(title)title.textContent=en?'💰 Quotation text generator':'💰 报价文本生成';
      if(sub)sub.textContent=en?'WhatsApp quotation text · amounts are entered manually':'WhatsApp 报价文本 · 金额由你手动确认填写';
    };
    syncQuotationHeading();
    const old=window.v2go;
    if(typeof old==='function'&&!old.__v90SkinMotion){
      const wrapped=function(key){
        const result=old.apply(this,arguments);
        requestAnimationFrame(()=>requestAnimationFrame(()=>animate(key)));
        return result;
      };
      wrapped.__v90SkinMotion=true;
      window.v2go=wrapped;
    }
    document.addEventListener('spower:homeRebuilt',()=>requestAnimationFrame(()=>animate('home')));
    const apply=window.applyLang;
    if(typeof apply==='function'&&!apply.__v90SkinCopy){
      const wrappedApply=function(){const result=apply.apply(this,arguments);setTimeout(syncQuotationHeading,0);return result;};
      wrappedApply.__v90SkinCopy=true;
      window.applyLang=wrappedApply;
    }
    requestAnimationFrame(()=>animate((location.hash||'#home').slice(1)));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(install,160),{once:true});
  else setTimeout(install,160);
})();
/* 中文：全局维修状态保存在 Firestore；仅超级管理员与副超管可控制。
   English: Global maintenance state lives in Firestore; only Super Admins and Vice Admins can control it. */
(function(){
  const ID='maintenance';let source=null,active=false,message='',toastTimer=0;
  // The current page owns maintenance via the dismissible gateway controller.
  // Never subscribe to or write the legacy Firestore switch in that mode.
  if(document.querySelector('script[data-maintenance-controller="gateway"]'))return;
  const en=()=>typeof curLang!=='undefined'&&curLang==='en';
  const isMaintenanceAdmin=()=>!!window.__v2?.IS_ADMIN||Array.isArray(window.__v2?.MEDOC?.tags)&&window.__v2.MEDOC.tags.includes('vice');
  const store=()=>window.__v2?.db;
  const words=()=>en()?{button:'🛠 Maintenance',title:'System maintenance in progress',body:'SPOWER is being maintained. Please try again shortly.',tap:'Maintenance is still in progress.',on:'Start maintenance mode',off:'Return system to normal',warn:'This will block the workspace for every visitor until you turn it off.',admin:'Maintenance admin: controls'}:{button:'🛠 维修模式',title:'系统正在维修',body:'SPOWER 正在维护，请稍后再试。',tap:'系统仍在维修中，请稍后。',on:'开启维修模式',off:'恢复系统',warn:'开启后，所有访客将只能看到维修页面，直到你关闭为止。',admin:'维修管理员：维修控制'};
  function render(){const t=words();let el=document.getElementById('spowerMaintenance');if(!el){el=document.createElement('div');el.id='spowerMaintenance';el.innerHTML='<section role="dialog" aria-modal="true"><div class="maintenance-icon" aria-hidden="true">⚙</div><h1></h1><p></p><div class="maintenance-progress" aria-hidden="true"><i></i></div><small></small><button type="button" class="maintenance-admin" data-maintenance-admin hidden></button><b class="maintenance-brand">SPOWER SOLAR</b></section><div id="spowerMaintenanceToast" aria-live="polite"></div>';document.body.appendChild(el);el.addEventListener('click',notice);el.querySelector('[data-maintenance-admin]').addEventListener('click',e=>{e.stopPropagation();openAdminControl()});}el.hidden=!active;if(active){el.querySelector('h1').textContent=t.title;el.querySelector('p').textContent=message||t.body;el.querySelector('small').textContent=en()?'Access will resume when maintenance is complete.':'维修完成后将恢复访问。';const admin=el.querySelector('[data-maintenance-admin]');admin.hidden=!isMaintenanceAdmin();admin.textContent=t.admin;}}
  function notice(){const x=document.getElementById('spowerMaintenanceToast');if(!x)return;x.textContent=words().tap;x.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>x.classList.remove('on'),1800);}
  async function setState(next){const db=store();if(!db||!isMaintenanceAdmin())return;try{await db.collection('settings').doc(ID).set({active:next,message:'',updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:firebase.auth().currentUser?.uid||''},{merge:true});}catch(err){window.alert(en()?'Could not update maintenance mode.':'无法更新维修模式。');}}
  async function openAdminControl(){if(!isMaintenanceAdmin())return;const t=words(),turnOn=!active,title=turnOn?t.on:t.off,description=turnOn?t.warn:(en()?'Everyone can use the workspace again immediately.':'会立即恢复所有人的工作区访问。');/* The maintenance layer sits above custom dialogs, so use the native confirmation while it is active. */const approved=active?window.confirm(title+'\n\n'+description):(window.v41Confirm?await window.v41Confirm({icon:turnOn?'🛠':'✓',title,description,action:title,cancel:en()?'Cancel':'取消'}):window.confirm(title+'\n\n'+description));if(approved)await setState(turnOn);}
  window.openSpowerMaintenanceAdmin=openAdminControl;
  function subscribe(){const db=store();if(!db||source===db)return;source=db;db.collection('settings').doc(ID).onSnapshot(s=>{const d=s.exists?s.data():{};active=!!d.active;message=typeof d.message==='string'?d.message:'';render();},()=>{active=false;render();});}
  function boot(){subscribe();render();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
  window.addEventListener('spower-auth-change',boot);window.addEventListener('storage',boot);
})();
/* V72 clean home scene and full rules guide. / V72 干净首页动效与完整规则指南。 */
(function(){
  const css=`body .v41-hero{min-height:252px!important;padding:31px 34px!important;isolation:isolate!important;background:radial-gradient(520px 260px at 86% 50%,rgba(86,174,144,.11),transparent 70%),radial-gradient(470px 290px at 43% 108%,rgba(190,61,70,.16),transparent 74%),linear-gradient(118deg,#181b1b 0%,#111316 53%,#17211d 100%)!important}body .v41-hero:before,body .v41-hero:after{display:none!important;content:none!important;animation:none!important}.v41-lightfield{position:absolute;z-index:0;right:4%;top:50%;width:330px;height:245px;pointer-events:none;transform:translateY(-50%);overflow:hidden}.v41-light-disc{position:absolute;right:43px;top:47px;width:126px;height:126px;border-radius:50%;background:radial-gradient(circle at 34% 31%,rgba(255,246,193,.48),rgba(232,199,105,.16) 22%,rgba(147,215,178,.07) 52%,transparent 72%);opacity:.72;will-change:transform,opacity;animation:v72DiscDrift 8s ease-in-out infinite}.v41-light-ring{position:absolute;right:1px;top:1px;width:235px;height:235px;border:1px solid rgba(206,239,183,.13);border-radius:50%;box-shadow:inset 0 0 46px rgba(103,232,183,.035);will-change:transform;animation:v72RingTurn 28s linear infinite}.v41-light-ring:before,.v41-light-ring:after{content:'';position:absolute;border:1px solid rgba(245,210,117,.08);border-radius:50%;inset:31px}.v41-light-ring:after{inset:72px;border-color:rgba(103,232,183,.09)}.v41-light-beam{position:absolute;right:-12px;top:121px;width:334px;height:1px;transform-origin:right center;background:linear-gradient(90deg,transparent,rgba(255,220,126,.05) 20%,rgba(255,239,172,.36) 67%,transparent);will-change:transform,opacity;animation:v72BeamSweep 10s ease-in-out infinite}.v41-light-beam.b1{--v72-angle:-21deg}.v41-light-beam.b2{--v72-angle:27deg;opacity:.5;animation-delay:-5.2s}.v41-light-glint{position:absolute;width:4px;height:4px;border-radius:50%;background:#ffe49a;box-shadow:0 0 11px rgba(255,217,111,.88);will-change:transform,opacity;animation:v72Glint 5.7s ease-in-out infinite}.v41-light-glint.g1{right:242px;top:39px}.v41-light-glint.g2{right:15px;bottom:41px;animation-delay:-2.7s}body .v41-hero .v41-kicker,body .v41-hero h1,body .v41-hero p,body .v41-hero .v41-pills{position:relative;z-index:2!important;max-width:min(65%,690px)}@keyframes v72DiscDrift{0%,100%{transform:translate3d(0,-3px,0);opacity:.64}50%{transform:translate3d(-8px,6px,0);opacity:.88}}@keyframes v72RingTurn{to{transform:rotate(360deg)}}@keyframes v72BeamSweep{0%,100%{transform:rotate(var(--v72-angle)) scaleX(.9);opacity:.24}50%{transform:rotate(var(--v72-angle)) scaleX(1.07);opacity:.86}}@keyframes v72Glint{0%,100%{transform:translateY(0) scale(.7);opacity:.18}48%{transform:translateY(-8px) scale(1.25);opacity:1}}@media(max-width:760px){body .v41-hero{min-height:245px!important;padding:24px 20px!important}.v41-lightfield{right:-90px;width:260px;height:220px;opacity:.55}.v41-light-disc{right:50px;top:50px;width:110px;height:110px}.v41-light-ring{right:7px;top:5px;width:205px;height:205px;animation-duration:38s}.v41-light-beam{display:none}.v41-light-glint.g1{right:212px}body .v41-hero .v41-kicker,body .v41-hero h1,body .v41-hero p,body .v41-hero .v41-pills{max-width:100%}.v41-light-disc{animation-duration:10s}}@media(prefers-reduced-motion:reduce){.v41-light-disc,.v41-light-ring,.v41-light-beam,.v41-light-glint{animation:none!important}}`;
  function injectStyle(){if(document.getElementById('v72CleanHeroStyle'))return;const el=document.createElement('style');el.id='v72CleanHeroStyle';el.textContent=css;document.head.append(el)}
  const copy={zh:{button:'◎ 新手指南与规则',kicker:'SPOWER · 新手指南',title:'工作流程与资料规则',sub:'先了解工作顺序；需要时可直接跳到对应页面。',shown:'已演示',items:[['01','客户与跟进','新客户、跟进与客户资料只在客户中心处理。','kb'],['02','方案测算','先输入用电资料并核对结果，再决定是否报价。','qg'],['03','报价输出','WhatsApp 与 PDF 只在方案确认后生成。','qg'],['04','交付与资料','协议、ATAP、CCC 与安装资料在交付流程核对。','atap']],safety:'资料规则：客户资料、价格与内部文件只限公司工作使用。不要转发、截图或外泄；转交客户与修改资料前先确认负责人。',replay:'播放互动教学',close:'关闭'},en:{button:'◎ Guide & rules',kicker:'SPOWER · GETTING STARTED',title:'Workflow & data rules',sub:'Understand the working order first, then jump directly to the right place when needed.',shown:'Shown',items:[['01','Customers & follow-up','Handle new customers, follow-ups and customer information in Customer centre.','kb'],['02','System sizing','Enter energy details and verify the result before deciding to quote.','qg'],['03','Quotation output','Generate WhatsApp and PDF only after the system proposal is confirmed.','qg'],['04','Delivery & documents','Check agreement, ATAP, CCC and installation documents in Delivery.','atap']],safety:'Data rule: customer information, pricing and internal documents are for company work only. Do not forward, screenshot or disclose them; confirm the owner before transferring or editing a customer.',replay:'Play interactive guide',close:'Close'}};
  const lang=()=>typeof curLang!=='undefined'&&curLang==='en'?'en':'zh';
  function close(){document.getElementById('v72RulesGuide')?.remove()}
  const showGuide=function(){close();const t=copy[lang()],shown=new Set(window.getSpowerGuideDemos?.()||[]),modal=document.createElement('section');modal.id='v72RulesGuide';modal.innerHTML='<article class="v72-rules-card" role="dialog" aria-modal="true"><button class="v72-rules-close" aria-label="'+t.close+'">×</button><div class="v72-rules-kicker">'+t.kicker+'</div><h2>'+t.title+'</h2><p>'+t.sub+'</p><div class="v72-rules-grid">'+t.items.map(x=>'<button class="v72-rules-item" data-route="'+x[3]+'"><i>'+x[0]+'</i><b>'+x[1]+' '+(shown.has(x[3])?'<em class="v72-demo-tag">'+t.shown+'</em>':'')+'</b><small>'+x[2]+'</small></button>').join('')+'</div><p class="v72-rules-safety">'+t.safety+'</p><div class="v72-rules-actions"><button data-close>'+t.close+'</button><button class="primary" data-replay>'+t.replay+'</button></div></article>';modal.querySelector('.v72-rules-close').onclick=close;modal.querySelector('[data-close]').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};modal.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{close();window.v2go?.(b.dataset.route)});modal.querySelector('[data-replay]').onclick=()=>{close();window.startSpowerFirstRun?.(true)};document.body.append(modal)};window.openSpowerRulesGuide=showGuide;
  function addEntry(){injectStyle();const flow=document.getElementById('v41Workflow');if(!flow)return;flow.querySelector('[data-v41-guide]')?.remove();if(flow.querySelector('[data-v72-guide]'))return;const all=flow.querySelector('[data-v41-all]');if(!all)return;const group=document.createElement('div'),b=document.createElement('button');group.className='v41-workflow-actions';b.type='button';b.dataset.v72Guide='1';b.textContent=copy[lang()].button;b.onclick=showGuide;all.replaceWith(group);group.append(b,all)}
  function restoreAfterLanguageChange(){[90,260,800].forEach(delay=>setTimeout(addEntry,delay))}
  function boot(){addEntry();window.__spowerRulesEntry=addEntry;const old=window.applyLang;if(typeof old==='function'&&!old.__v72Rules){const next=function(){const out=old.apply(this,arguments);restoreAfterLanguageChange();return out};next.__v72Rules=true;window.applyLang=next;}document.addEventListener('click',e=>{if(e.target.closest?.('#langBtn'))restoreAfterLanguageChange()},true);setTimeout(addEntry,350);setTimeout(addEntry,1300)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/*
   中文：项目运营中心以 Invoice No. 为唯一键，把安装、保修、保险与售后记录关联到同一项目；
   不改动原有客户看板、合同或报价逻辑。
   English: The Project Operations Centre uses Invoice No. as the unique key for
   installation, warranty, insurance and after-sales records. Existing customer,
   agreement and quotation flows remain unchanged.
*/
(function(){
  const pageId='v43OpsHub',records=[];
  const requestedOpsAtStart=(window.__spowerInitialHash||location.hash||'').slice(1)==='ops';
  let unsubscribe=null,selected='',accessError='';
  const en=()=>typeof curLang!=='undefined'&&curLang==='en';
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const role=()=>window.__v5Role?.()||'sales';
  const blocked=()=>['tech','hr'].includes(role());
  const canCreate=()=>!['scheduler','admin','hr','tech'].includes(role());
  const scheduler=()=>role()==='scheduler';
  const db=()=>window.__v2?.db;
  const me=()=>window.__v2?.ME;
  // 中文：Firestore 查询必须先按权限范围过滤，避免销售人员读取到其他人的项目。
  // English: Scope the Firestore query first, so sales staff cannot query other owners' projects.
  const tags=()=>Array.isArray(window.__v2?.MEDOC?.tags)?window.__v2.MEDOC.tags:[];
  const canReadAll=()=>!!window.__v2?.IS_ADMIN||tags().some(t=>['vice','ops','scheduler'].includes(t));
  const projectQuery=()=>{const col=db().collection('project_records');if(canReadAll())return col;if(tags().includes('rm'))return col.where('branch','==',window.__v2?.MEDOC?.branch||'');return col.where('ownerUid','==',me().uid)};
  const cards=()=>Array.isArray(window.__v2?.CARDS)?window.__v2.CARDS.filter(c=>!c.archiveType):[];
  const key=v=>String(v||'').trim().toUpperCase().replace(/[^A-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
  const STATUS={
    install:{not_scheduled:['Not scheduled','未排期'],scheduled:['Scheduled','已排期'],installed:['Installed','已安装'],on_hold:['On hold','暂停']},
    insurance:{not_started:['Not started','未开始'],pending:['Pending','处理中'],active:['Active','已生效'],not_required:['Not required','不需要']},
    after:{no_ticket:['No ticket','无工单'],monitoring:['Monitoring','观察中'],open:['Open ticket','处理中'],resolved:['Resolved','已解决']}
  };
  function statusCode(group,value){const raw=String(value||'').trim(),low=raw.toLowerCase().replace(/[\s-]+/g,'_');for(const [code,labels] of Object.entries(STATUS[group]))if(low===code||labels.some(x=>x.toLowerCase()===raw.toLowerCase()))return code;return Object.keys(STATUS[group])[0]}
  const statusLabel=(group,value)=>STATUS[group][statusCode(group,value)][en()?0:1];
  async function syncTechJob(old,id,invoice,install,updatedAt){
    if(!old?.techUid)return;const ref=db().collection('tech_jobs').doc(id),snap=await ref.get();
    if(snap.exists){await ref.update({install,updatedAt});return}
    if(['super','vice','ops'].includes(role()))await ref.set({projectId:id,invoiceNo:String(invoice||old.invoiceNo||id),techUid:String(old.techUid),techName:String(old.techName||'Tech'),install,tech:{status:'assigned',note:'',updatedAt,updatedBy:me().uid},createdAt:updatedAt,updatedAt});
  }
  const copy=()=>en()?{
    k:'SPOWER · PROJECT OPERATIONS',title:'One project record for every Invoice No.',sub:'Installation, warranty, insurance and after-sales stay connected to the same customer project.',new:'New / select project',invoice:'Invoice No.',customer:'Linked customer',date:'Install date',install:'Installation status',insurance:'Insurance status',warranty:'Warranty expiry',after:'After-sales',note:'Operations note',save:'Save project record',saving:'Saving…',all:'All project records',empty:'No project records yet. Create one from an existing customer and Invoice No.',signin:'Sign in to view operational projects.',scheduler:'Scheduler mode: only installation details can be updated.',created:'Project record saved.',need:'Enter an Invoice No. first.',select:'Select an existing customer (optional)'
  }:{
    k:'SPOWER · 项目运营中心',title:'每个 Invoice No. 对应一条完整项目记录。',sub:'安装、保修、保险与售后都关联到同一位客户项目，不再分散在聊天或表格。',new:'新建／选择项目',invoice:'Invoice No.',customer:'关联客户',date:'安装日期',install:'安装状态',insurance:'保险状态',warranty:'保修到期日',after:'售后状态',note:'运营备注',save:'保存项目记录',saving:'保存中…',all:'全部项目记录',empty:'目前没有项目记录。请从现有客户和 Invoice No. 开始建立。',signin:'请先登录，才能查看项目运营资料。',scheduler:'排期模式：只能更新安装日期与安装状态。',created:'项目记录已保存。',need:'请先填写 Invoice No.。',select:'选择现有客户（可选）'
  };
  function ensure(){
    let p=document.getElementById(pageId);if(p)return p;
    p=document.createElement('section');p.id=pageId;p.className='tab-content v42-tool-page';p.innerHTML='<header class="v43-ops-head"></header><div class="v43-ops-body"></div>';document.body.appendChild(p);return p;
  }
  function statusOptions(group,current){const selected=statusCode(group,current);return Object.entries(STATUS[group]).map(([code,labels])=>'<option value="'+code+'"'+(code===selected?' selected':'')+'>'+esc(labels[en()?0:1])+'</option>').join('')}
  function selectedRecord(){return records.find(r=>r.id===selected)||null}
  function render(){
    const p=ensure(),t=copy(),body=p.querySelector('.v43-ops-body'),record=selectedRecord()||{},isSched=scheduler(),can=canCreate()||!!record;
    p.querySelector('.v43-ops-head').innerHTML='<div><div class="v42-kicker">'+t.k+'</div><h1>'+t.title+'</h1><p>'+t.sub+'</p></div><button type="button" class="v43-ops-home" data-ops-home>'+ (en()?'Home':'返回首页') +'</button>';
    if(blocked()){body.innerHTML='<div class="v45-lock"><b>'+(en()?'Project Operations access is not available for this role.':'当前身份不能进入项目运营资料。')+'</b><p>'+(en()?'Tech uses the isolated Field Workspace; HR manages staff profiles only.':'Tech 请使用独立现场工作台；HR 只管理员工资料。')+'</p></div>';p.querySelector('[data-ops-home]').onclick=()=>window.v2go?.('home');return}
    const list=records.map(r=>'<button type="button" class="v43-ops-record '+(r.id===selected?'on':'')+'" data-ops-record="'+esc(r.id)+'"><b>'+esc(r.invoiceNo||r.id)+'</b><small>'+esc(r.customerName||'—')+'</small><em>'+esc(statusLabel('install',r.install?.status))+'</em></button>').join('');
    const customerOptions=cards().map(c=>'<option value="'+esc(c.id)+'"'+(c.id===(record.cardId||'')?' selected':'')+'>'+esc((c.name||c.phone||'Customer')+(c.linkedInvoice?' · '+c.linkedInvoice:''))+'</option>').join('');
    const accessNote=accessError?'<div class="v43-ops-notice v43-ops-warning">'+(en()?'Project access is not enabled yet. An administrator needs to publish the new Firestore project-record rules before saving can begin.':'项目权限尚未启用。管理员需要先发布新的 Firestore 项目记录规则，才能开始保存。')+'</div>':'';
    body.innerHTML='<aside class="v43-ops-list"><div class="v43-ops-list-head"><b>'+t.all+'</b><button type="button" data-ops-new>＋</button></div><div class="v43-ops-records">'+(list||'<p>'+t.empty+'</p>')+'</div></aside><section class="v43-ops-editor">'+accessNote+(!me()?'<div class="v43-ops-notice">'+t.signin+'</div>':(isSched?'<div class="v43-ops-notice">'+t.scheduler+'</div>':''))+'<div class="v43-ops-section"><h2>'+t.new+'</h2><div class="v43-ops-grid"><label><span>'+t.invoice+'</span><input data-ops-invoice value="'+esc(record.invoiceNo||'')+'" placeholder="e.g. INV-2026-001" '+(isSched?'disabled':'')+'></label><label><span>'+t.customer+'</span><select data-ops-customer '+(isSched?'disabled':'')+'><option value="">'+t.select+'</option>'+customerOptions+'</select></label><label><span>'+t.date+'</span><input type="date" data-ops-date value="'+esc(record.install?.date||'')+'"></label><label><span>'+t.install+'</span><select data-ops-install>'+statusOptions('install',record.install?.status)+'</select></label><label><span>'+t.insurance+'</span><select data-ops-insurance '+(isSched?'disabled':'')+'>'+statusOptions('insurance',record.insurance?.status)+'</select></label><label><span>'+t.warranty+'</span><input type="date" data-ops-warranty value="'+esc(record.warranty?.expiresAt||'')+'" '+(isSched?'disabled':'')+'></label><label><span>'+t.after+'</span><select data-ops-after '+(isSched?'disabled':'')+'>'+statusOptions('after',record.afterSales?.status)+'</select></label><label class="wide"><span>'+t.note+'</span><textarea data-ops-note '+(isSched?'disabled':'')+'>'+esc(record.note||'')+'</textarea></label></div><button type="button" class="v43-ops-save" data-ops-save '+(!can||!!accessError?'disabled':'')+'>'+t.save+'</button></div></section>';
    p.querySelector('[data-ops-home]').onclick=()=>window.v2go?.('home');p.querySelectorAll('[data-ops-record]').forEach(b=>b.onclick=()=>{selected=b.dataset.opsRecord;render()});p.querySelector('[data-ops-new]').onclick=()=>{selected='';render()};p.querySelector('[data-ops-save]')?.addEventListener('click',save);
  }
  async function save(){
    const p=ensure(),t=copy(),button=p.querySelector('[data-ops-save]'),invoice=p.querySelector('[data-ops-invoice]')?.value.trim(),id=key(invoice);if(!id){alert(t.need);return}if(!db()||!me()){alert(t.signin);return}button.disabled=true;button.textContent=t.saving;
    try{
      const customerId=p.querySelector('[data-ops-customer]')?.value||'',card=cards().find(c=>c.id===customerId),old=selectedRecord();
      const install={date:p.querySelector('[data-ops-date]').value||null,status:statusCode('install',p.querySelector('[data-ops-install]').value)};
      if(scheduler()){
        if(!old)throw new Error(en()?'A scheduler can update an existing project only.':'排期人员只能更新已有项目。');
        const updatedAt=Date.now();await db().collection('project_records').doc(old.id).update({install,updatedAt});
        await syncTechJob(old,old.id,old.invoiceNo,install,updatedAt);
      }else{
        /* 中文：项目资料与逐项保修计划同一次保存，避免员工误以为只按了其中一个按钮。
           English: Save the project profile and itemised warranty plan together, so there is one clear completion action. */
        const warrantyPlan=window.__v44WarrantyPlan?.read?.(p.querySelector('#v44WarrantyPlan'))||null;
        const updatedAt=Date.now(),data={invoiceNo:invoice,invoiceKey:id,cardId:customerId||old?.cardId||null,customerName:card?.name||old?.customerName||'',ownerUid:card?.ownerUid||old?.ownerUid||me().uid,ownerName:card?.ownerName||old?.ownerName||'',branch:card?.branch||old?.branch||'',install,insurance:{status:statusCode('insurance',p.querySelector('[data-ops-insurance]').value)},warranty:{expiresAt:p.querySelector('[data-ops-warranty]').value||null},...(warrantyPlan?{warrantyPlan}:{}),afterSales:{status:statusCode('after',p.querySelector('[data-ops-after]').value)},note:p.querySelector('[data-ops-note]').value.trim(),updatedAt,createdAt:old?.createdAt||updatedAt};
        await db().collection('project_records').doc(id).set(data,{merge:true});selected=id;
        await syncTechJob(old,id,invoice,install,updatedAt);
      }
      alert(t.created);
    }catch(e){alert(e.message||String(e))}finally{button.disabled=false;button.textContent=t.save}
  }
  function subscribe(){if(unsubscribe||!db()||!me())return;unsubscribe=db().collection('project_records').onSnapshot(s=>{accessError='';records.splice(0,records.length,...s.docs.map(d=>Object.assign({id:d.id},d.data())));records.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));if(selected&&!records.some(r=>r.id===selected))selected='';if(document.getElementById(pageId)?.classList.contains('active'))render()},e=>{accessError=e?.code||'permission';if(document.getElementById(pageId)?.classList.contains('active'))render()});}
  // 中文：按当前身份订阅可见项目；销售只能读取本人，区域经理只能读取本分行。
  // English: Subscribe only to the records visible to the current role.
  function subscribeScoped(){if(unsubscribe||!db()||!me())return;unsubscribe=projectQuery().onSnapshot(s=>{accessError='';records.splice(0,records.length,...s.docs.map(d=>Object.assign({id:d.id},d.data())));records.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));if(selected&&!records.some(r=>r.id===selected))selected='';if(document.getElementById(pageId)?.classList.contains('active'))render()},e=>{accessError=e?.code||'permission';if(document.getElementById(pageId)?.classList.contains('active'))render()});}
  function show(){const p=ensure();if(!blocked())subscribeScoped();document.querySelectorAll('.tab-content').forEach(x=>x.classList.remove('active'));p.classList.add('active');if(location.hash!=='#ops')history.replaceState(null,'','#ops');render();window.scrollTo({top:0,behavior:'smooth'});}
  const oldRoute=window.v2go;if(typeof oldRoute==='function'&&!oldRoute.__v43Ops){const wrapped=function(k){const out=oldRoute.apply(this,arguments);if(k==='ops')show();return out};wrapped.__v43Ops=true;window.v2go=wrapped;}
  const oldLang=window.applyLang;if(typeof oldLang==='function'&&!oldLang.__v43Ops){const wrapped=function(l){const out=oldLang.apply(this,arguments);if(document.getElementById(pageId)?.classList.contains('active'))render();return out};wrapped.__v43Ops=true;window.applyLang=wrapped;}
  // 中文：支持分享给同事的 #ops 直达链接，不会被旧首页初始化覆盖。
  // English: Keep shared #ops links working after the legacy home initialiser runs.
  /* 中文：延迟启动前再次确认仍在 #ops，避免用户已点进工具后被强制跳回运营中心。
     English: Recheck the active hash before delayed opening, so a user who moved to Tools is never redirected back to Operations. */
  function openInitialRoute(){if(requestedOpsAtStart)setTimeout(()=>{if(location.hash==='#ops')show()},3600)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',openInitialRoute);else openInitialRoute();
})();

/*
   中文：项目保修计划扩展。它读取协议页面已有的默认年限，按安装日期计算到期日；
   每个项目仍可逐项改为自定义日期，并保存回同一个 Invoice No. 记录。
   English: Project warranty schedule extension. It reads existing Agreement defaults,
   calculates expiries from the install date, and allows per-item overrides saved
   to the same Invoice No. record.
*/
(function(){
  const hub=()=>document.getElementById('v43OpsHub');
  const db=()=>window.__v2?.db,me=()=>window.__v2?.ME;
  const en=()=>typeof curLang!=='undefined'&&curLang==='en';
  const role=()=>window.__v5Role?.()||'sales';
  const editable=()=>!!me()&&!['scheduler','admin','hr'].includes(role());
  const key=v=>String(v||'').trim().toUpperCase().replace(/[^A-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels=()=>en()?{title:'Warranty schedule',sub:'Agreement defaults are calculated from the installation date. Override only when this project has a different written commitment.',reset:'Use Agreement defaults',save:'Save warranty schedule',saved:'Warranty schedule saved.',signin:'Sign in and save the project record first.',need:'Enter the install date and Invoice No. first.',custom:'Custom expiry',auto:'Auto',item:'Coverage',term:'Term (months)',expiry:'Expiry',note:'The original agreement terms are kept as the default; a saved custom date applies only to this project.'}:{title:'保修到期计划',sub:'按安装日期自动计算协议默认期限；只有该项目有书面不同承诺时，才逐项改为自定义日期。',reset:'使用协议默认条款',save:'保存保修计划',saved:'保修计划已保存。',signin:'请先登录并保存项目记录。',need:'请先填写安装日期和 Invoice No.。',custom:'自定义到期日',auto:'自动',item:'保障项目',term:'期限（月）',expiry:'到期日',note:'协议原有条款会保留为默认值；保存后的自定义日期只影响当前项目。'};
  const parseMonths=(v,fallback)=>{const n=Number(String(v||'').match(/\d+(?:\.\d+)?/)?.[0]);if(!n)return fallback;return /month/i.test(String(v))?Math.round(n):Math.round(n*12)};
  const defaults=()=>[
    ['panelProduct',en()?'Panel product warranty':'面板产品质保',parseMonths(document.getElementById('qpWPanelP')?.value,180)],
    ['panelPerformance',en()?'Panel performance warranty':'面板效能质保',parseMonths(document.getElementById('qpWPanelE')?.value,360)],
    ['inverter',en()?'Inverter warranty':'逆变器质保',parseMonths(document.getElementById('qpWInv')?.value,120)],
    ['battery',en()?'Battery warranty':'电池质保',parseMonths(document.getElementById('qpWBatt')?.value,120)],
    ['mounting',en()?'Mounting structure':'支架质保',parseMonths(document.getElementById('qpWMount')?.value,120)],
    ['workmanship',en()?'Workmanship':'施工质保',parseMonths(document.getElementById('qpWWork')?.value,36)],
    ['leak',en()?'Water leakage':'防漏水质保',parseMonths(document.getElementById('qpWLeak')?.value,12)]
  ];
  const addMonths=(date,months)=>{if(!date)return '';const d=new Date(date+'T00:00:00');if(Number.isNaN(d.getTime()))return '';d.setMonth(d.getMonth()+Number(months||0));return d.toISOString().slice(0,10)};
  const isActive=()=>hub()?.classList.contains('active');
  function populate(host,plan){
    const current=Object.fromEntries((plan?.items||[]).map(x=>[x.id,x]));
    host.querySelectorAll('[data-warranty-row]').forEach(row=>{const old=current[row.dataset.warrantyRow];if(!old)return;row.querySelector('[data-warranty-months]').value=old.months||row.querySelector('[data-warranty-months]').value;row.querySelector('[data-warranty-custom]').value=old.customExpiry||'';});recalc(host);
  }
  function recalc(host){
    const date=host.closest('.v43-ops-editor')?.querySelector('[data-ops-date]')?.value||'';
    host.querySelectorAll('[data-warranty-row]').forEach(row=>{const months=row.querySelector('[data-warranty-months]').value,custom=row.querySelector('[data-warranty-custom]').value,expiry=custom||addMonths(date,months);row.querySelector('[data-warranty-expiry]').textContent=expiry||'—';row.classList.toggle('custom',!!custom);});
  }
  async function load(host){const editor=host.closest('.v43-ops-editor'),invoice=editor?.querySelector('[data-ops-invoice]')?.value||'',id=key(invoice);if(!id||!db()||!me())return;try{const snap=await db().collection('project_records').doc(id).get();if(snap.exists)populate(host,snap.data().warrantyPlan)}catch(e){/* Existing project form already displays the access state. */}}
  function read(host){
    const editor=host?.closest('.v43-ops-editor'),date=editor?.querySelector('[data-ops-date]')?.value||'';
    if(!host||!date)return null;
    const items=[...host.querySelectorAll('[data-warranty-row]')].map(row=>({id:row.dataset.warrantyRow,label:row.querySelector('[data-warranty-label]').textContent,months:Number(row.querySelector('[data-warranty-months]').value||0),customExpiry:row.querySelector('[data-warranty-custom]').value||null,expiresAt:row.querySelector('[data-warranty-expiry]').textContent==='—'?null:row.querySelector('[data-warranty-expiry]').textContent}));
    return {installDate:date,items,updatedAt:Date.now(),updatedBy:me()?.uid||null};
  }
  window.__v44WarrantyPlan={read};
  function mount(){const root=hub(),editor=root?.querySelector('.v43-ops-editor');if(!root||!editor||!isActive()||editor.querySelector('#v44WarrantyPlan'))return;const t=labels(),can=editable(),holder=document.createElement('section');holder.id='v44WarrantyPlan';holder.className='v44-warranty-plan';holder.innerHTML='<div class="v44-warranty-head"><div><h2>'+t.title+'</h2><p>'+t.sub+'</p></div><button type="button" data-warranty-reset '+(!can?'disabled':'')+'>'+t.reset+'</button></div><div class="v44-warranty-table"><div class="v44-warranty-row v44-warranty-labels"><span>'+t.item+'</span><span>'+t.term+'</span><span>'+t.custom+'</span><span>'+t.expiry+'</span></div>'+defaults().map(([id,label,months])=>'<div class="v44-warranty-row" data-warranty-row="'+id+'"><b data-warranty-label>'+label+'</b><label class="v44-warranty-field"><span>'+t.term+'</span><input type="number" min="1" data-warranty-months value="'+months+'" '+(!can?'disabled':'')+'></label><label class="v44-warranty-field"><span>'+t.custom+'</span><input type="date" data-warranty-custom '+(!can?'disabled':'')+'></label><div class="v44-warranty-expiry"><span>'+t.expiry+'</span><output data-warranty-expiry>—</output></div></div>').join('')+'</div><p class="v44-warranty-note">'+t.note+'</p><p class="v44-warranty-save-note">'+(en()?'Changes are saved together with “Save project record” below.':'保修计划会随下方「保存项目记录」一起保存。')+'</p>';
    const anchor=editor.querySelector('[data-ops-save]');anchor?.before(holder);holder.addEventListener('input',()=>recalc(holder));editor.querySelector('[data-ops-date]')?.addEventListener('input',()=>recalc(holder));editor.querySelector('[data-ops-invoice]')?.addEventListener('change',()=>load(holder));holder.querySelector('[data-warranty-reset]').onclick=()=>{holder.querySelectorAll('[data-warranty-row]').forEach((row,i)=>{row.querySelector('[data-warranty-months]').value=defaults()[i][2];row.querySelector('[data-warranty-custom]').value=''});recalc(holder)};recalc(holder);load(holder);
  }
  let queued=false;const observe=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount()})};new MutationObserver(observe).observe(document.documentElement,{childList:true,subtree:true});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe);else observe();
})();

/*
   中文：按角色显示的更新说明。更新内容先写在前端清单中，后续可无缝换成
   Firebase app_updates 集合；已阅读状态只属于当前登录帐号与当前浏览器。
   English: Role-aware release notes. Entries live in this client list for now and
   can later move to a Firebase app_updates collection. Read state is per user/browser.
*/
(function(){
  const en=()=>typeof curLang!=='undefined'&&curLang==='en';
  const tags=()=>Array.isArray(window.__v2?.MEDOC?.tags)?window.__v2.MEDOC.tags:[];
  const uid=()=>window.__v2?.ME?.uid||'visitor';
  const roleMatch=roles=>roles.includes('all')||roles.some(r=>tags().includes(r))||!!window.__v2?.IS_ADMIN;
  const entries=()=>[
    {id:'project-ops-1',roles:['super','vice','ops','scheduler','rm','sales'],zh:{title:'项目运营中心上线',body:'以 Invoice No. 串联安装、保险、保修与售后。销售只能看自己项目；区域经理按分行查看；排期只更新安装资料。'},en:{title:'Project Operations Centre is live',body:'Invoice No. links installation, insurance, warranty and after-sales. Sales see their own projects; regional managers use branch scope; schedulers update installation details only.'}},
    {id:'warranty-plan-1',roles:['super','vice','ops','rm','sales'],zh:{title:'保修到期自动计划',body:'填写安装日期后，会按协议默认期限算出各项到期日。每一项都可只为该项目改成自定义日期。'},en:{title:'Automatic warranty schedule',body:'After entering the install date, expiry dates are calculated from Agreement defaults. Each item can be overridden for this project only.'}},
    {id:'scheduler-scope-1',roles:['scheduler'],zh:{title:'排期权限说明',body:'排期人员只需更新安装日期与状态；保修、保险、售后与商业资料仍由对应部门负责。'},en:{title:'Scheduler permission scope',body:'Schedulers update installation dates and status only. Warranty, insurance, after-sales and commercial data remain with the responsible teams.'}}
  ].filter(x=>roleMatch(x.roles));
  const key=()=>`spower:release-notes:${uid()}:v1`;
  function open(){let old=document.getElementById('v44ReleaseNotes');if(old){old.remove();return}const t=en()?{k:'SPOWER · RELEASE NOTES',title:'What changed for your workspace',sub:'Only updates relevant to your current role are shown.',done:'Mark as read',close:'Close',none:'There are no role-specific updates at the moment.'}:{k:'SPOWER · 更新说明',title:'与你当前岗位相关的更新',sub:'这里只显示你现在需要知道的内容。',done:'标记为已阅读',close:'关闭',none:'目前没有需要特别告知的岗位更新。'};const notes=entries(),el=document.createElement('div');el.id='v44ReleaseNotes';el.innerHTML='<section class="v44-release-card" role="dialog" aria-modal="true"><button class="v44-release-close" data-release-close>×</button><div class="v44-release-kicker">'+t.k+'</div><h2>'+t.title+'</h2><p>'+t.sub+'</p><div class="v44-release-list">'+(notes.length?notes.map(n=>'<article><b>'+n[en()?'en':'zh'].title+'</b><span>'+n[en()?'en':'zh'].body+'</span></article>').join(''):'<article><span>'+t.none+'</span></article>')+'</div><button class="v44-release-done" data-release-done>'+t.done+'</button></section>';const close=()=>el.remove();el.querySelector('[data-release-close]').onclick=close;el.onclick=e=>{if(e.target===el)close()};el.querySelector('[data-release-done]').onclick=()=>{try{localStorage.setItem(key(),'1')}catch(e){}document.getElementById('v44UpdatesButton')?.classList.remove('unread');close()};document.body.appendChild(el)}
  function mount(){if(document.getElementById('v44UpdatesButton'))return;const bar=document.querySelector('.topbar'),lang=document.getElementById('langBtn');if(!bar||!lang)return;const b=document.createElement('button');b.id='v44UpdatesButton';b.type='button';b.textContent=en()?'Updates':'更新说明';try{if(!localStorage.getItem(key()))b.classList.add('unread')}catch(e){}b.onclick=open;bar.insertBefore(b,lang)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(mount,300));else setTimeout(mount,300);
})();

/* V73 role-aware update centre. / V73 按身份显示的更新说明中心。
   中文：以后新增更新只需在 updates 清单加入一条；scope='all' 为全员完整通知，
   roles 只给相关岗位完整内容，summary 则给其他岗位显示不泄露细节的概括。
   English: Add future entries to updates. scope='all' is a full team notice;
   roles receive full detail, while summary is the safe high-level notice for other roles. */
(function(){
  const getLang=()=>typeof curLang!=='undefined'&&curLang==='en'?'en':'zh';
  const currentRoles=()=>Array.isArray(window.__v2?.MEDOC?.tags)?window.__v2.MEDOC.tags:[];
  const isAdmin=()=>!!window.__v2?.IS_ADMIN||currentRoles().some(x=>['super','vice'].includes(x));
  const uid=()=>window.__v2?.ME?.uid||'visitor';
  const readKey=()=>`spower:update-centre:${uid()}:v2`;
  const updates=[
    {id:'ag-17007',version:'170.07',date:'2026-09-30',scope:'all',zh:{title:'工厂／店屋 AG 设备填写',body:'独立 AG 增加工厂／店屋附加设备：组串逆变器及数量、同时使用的 Hybrid String Inverter、PCS、SBDU 与 RSD 的型号、数量和选填金额。粘贴报价文字后可逐项核对填入；空白、X 与 xxxxx 不会当成设备，RSD 数量不会误填成电池。附加设备写入本次客户的 Schedule I，导出 Word／PDF 前双重确认；金额不自动改动合约总价。发送前逐页检查成品。'},en:{title:'Factory and shoplot agreement equipment',body:'Standalone AG now accepts string inverter quantity and additional hybrid inverter, PCS, SBDU and RSD models, quantities and optional amounts. Review each value extracted from pasted quotation text. Blank and placeholder rows are not equipment, and RSD units are not battery units. Confirm additions to this customer’s Schedule I twice before exporting Word or PDF. Equipment amounts do not recalculate the contract total. Review every page before sending.'}},
    {id:'ag-17006',version:'170.06',date:'2026-09-28',scope:'all',zh:{title:'协议粘贴导入、三方核对与可选 AI',body:'新增 Trina TSM-NEG21C.20 740W，保留 720W 选项。复制 Quotation / Invoice 内容即可识别，逐项核对确认后填入；新增原文、确认表单及实际 Word/PDF 成品核对。不规则设备文字可选择 Cloudflare AI 辅助，发送前展示内容并征求确认，结果不会自动填入。PDF/图片识别暂时维护中。超管可查看本站 AI 用量、暂停服务及设置登录要求；额度不足时手动工具仍可用。原版母版、18 页 PDF 与报价计算不变，销售发送前仍须逐页检查。'},en:{title:'Paste import, cross-checks and optional AI for agreements',body:'Added Trina TSM-NEG21C.20 740W while retaining 720W. Paste Quotation / Invoice text, review each field and confirm before applying. Cross-check copied data, the confirmed form and actual Word/PDF output. Optional Cloudflare AI helps with irregular equipment text only after an explicit content review; suggestions never apply automatically. PDF/image import is under maintenance. Super Admin can view gateway usage, pause AI or require login. Manual tools remain available when AI allowance runs out. The company master, original 18-page PDF and quotation calculations are unchanged. Sales must inspect every page before sending.'}},
    {id:'ag-17005',version:'170.05',date:'2026-09-26',scope:'all',zh:{title:'协议自定义 PDF 与单据识别',body:'独立 AG 去除 Beta 标签和黄色测试说明。自定义条款及 SCHEDULE I 可免费预览、下载 PDF，生成前须两次确认。自定义 PDF 的页数、分页和间距可能变化；需要公司 Word 排版请下载 Word，原版 18 页 PDF 不变。改进分行型号、数量、地址和总价识别，识别结果核对后才填入。发送前仍需销售逐页检查。'},en:{title:'Custom agreement PDFs and invoice extraction',body:'Removed standalone AG Beta labels and the test banner. Edited clauses and SCHEDULE I can be previewed and downloaded as free local PDFs after two confirmations. Custom PDF page count, breaks and spacing may differ; use Word for company Word formatting. Original 18-page PDFs are unchanged. Improved multiline model, quantity, address and total extraction with review before applying. Sales must still inspect every page before sending.'}},
    {id:'ag-17003',version:'170.03',date:'2026-09-25',scope:'all',zh:{title:'协议自定义与双重确认',body:'AG Beta 开放全部协议文字及 SCHEDULE I 的本次客户自定义、对照、恢复和 Word 下载。进入与导出前双重确认，提醒使用者核对改动并对确认发出的内容负责。公司母版不覆盖；自定义 PDF 请在 Word 中检查后另存。新增本机资料检查和文字 PDF 单据读取，云端 AI 尚未接入。'},en:{title:'Custom agreements with two confirmations',body:'AG Beta now supports customer-specific editing, comparison, reset and Word download for all agreement text including SCHEDULE I. Entry and export confirmations remind users to review and take responsibility for confirmed changes. The company master is unchanged. Review Custom Word before saving as PDF in Word. Added local checks and text-PDF import; cloud AI is not connected yet.'}},
    {id:'ag-17002',version:'170.02',date:'2026-09-25',scope:'all',zh:{title:'独立协议填写 Beta',body:'新增可独立打开的 AG Beta 入口；常用型号不再重复显示，自定义才展开输入。新增可选 kWp 建议，电池数量统一 UNIT，导出前提醒销售核对并承担所确认资料的责任。原版工具保留，自定义条款导出及母版上传暂未开放。'},en:{title:'Standalone Agreement Beta',body:'New direct AG Beta entry. Preset models show once; custom models reveal manual input. Optional kWp suggestions, UNIT battery quantities and a sales review/responsibility reminder before export. Existing tools remain. Custom clause export and template uploads are not yet available.'}},
    {id:'v170-01-interface-ag',version:'170.01',date:'2026-09-23',scope:'all',zh:{title:'恢复新版界面，完善协议填写',body:'恢复新版首页、导航与客户工作区，保留最新信用卡分期费率。协议 Invoice Number 可留空，示例改为 SP；完善中英文提示，移除无用的公司抬头填写区，成品官方抬头不变。Word 与 PDF 保留原版 18 页。'},en:{title:'Restored interface and clearer agreement form',body:'Restored the newer homepage, navigation and customer workspace while retaining the latest instalment rates. Agreement Invoice Number is optional and examples use SP. Improved bilingual guidance and removed the unused letterhead form; the official document header and 18-page Word/PDF layout remain unchanged.'}},
{"id":"flow-170-customer-workspace","version":"170","date":"2026-09-21","scope":"all","zh":{"title":"客户工作区、跟进与工具整合","body":"桌面清单与详情双栏，阶段筛选可折叠；手机调整筛选、指标和四种客户视图。修复客户切换旧详情闪现、手机关闭遮挡、AI 弹窗 Esc 关闭错层、姓名含数字误匹配电话与测算引导语言不同步。工具更新：管理、授权、备份、恢复、WhatsApp 模式、紧凑视图、个人资料及顾客分期计算器保留。三语草稿、发送确认、跟进日期和售后维护已回归验证；V23.6 计算与账号权限规则不变。"},"en":{"title":"Customer workspace, follow-up and tools integration","body":"Desktop list and detail layout with collapsible stages; responsive mobile filters, metrics and four customer views. Fixes stale detail flashes, mobile close overlap, Escape dismissing the wrong layer, mixed name/phone search and sizing guide language sync. Tools update: Admin, grants, backup, restore, WhatsApp mode, compact density, profile and the public instalment calculator remain available. Three-language drafts, send confirmation, follow-up dates and aftercare were regression-tested. V23.6 calculations and account permission rules remain unchanged."}},
{"id":"v96-6-flow-home","version":"V96.6 · 169","date":"2026-09-12","scope":"all","zh":{"title":"首页与导航更新","body":"电脑首页移除跑马灯与重复动态展示，压紧主图、流程及指标区，常用工具入口前移。手机导航采用半透明背景并优化布局；保留减少动态效果设置。全部工具保留原有入口，修复导航遮挡关闭按钮，支持 Esc 退出。本次仅更新首页与导航，V23.6 计算、权限与业务数据逻辑不变。"},"en":{"title":"Homepage and navigation update","body":"Desktop home removes the marquee and duplicate activity display, reduces hero and metrics height, and brings common tools forward. Mobile navigation uses a translucent surface with responsive layout and reduced-motion support. Existing tools remain available; the tools overlay now appears above navigation and supports Escape. This release covers home and navigation only; V23.6 calculations, permissions and business data logic are unchanged."}},
    {id:'v96-5-tools-integration',version:'V96.5',date:'2026-09-09',scope:'all',zh:{title:'工具中心与客户工作区整合更新',body:'工具中心统一管理、特殊授权、备份、恢复、WhatsApp 模式、紧凑视图及我的资料入口。修复手机关闭按钮被导航遮挡、导入弹窗叠层及 Pipeline 返回入口；保留潜在客户、售后维护与官方 18 页协议。导入增加电话校验，Puter 授权增加超时反馈。V23.6 测算来源不变。'},en:{title:'Tools Center and customer workspace integration',body:'Unified tools for admin, grants, backup, restore, WhatsApp mode, density and profile. Fixed mobile close-button layering, overlapping import dialogs and Pipeline return navigation. Nurture, Aftercare and the official 18-page agreement remain available. Added import phone validation and AI authorization timeout feedback. V23.6 calculations are unchanged.'}},
    {id:'v96-01-ag-pdf',version:'V96.01',date:'2026-09-08',scope:'all',zh:{title:'安装协议可直接下载 PDF',body:'新增官方 18 页 PDF 下载与逐页预览，手机与电脑使用同一份成品。原版黄色填写项已逐项对应，导出不留黄色提示；移除旧电池示例。报价与测算不变。'},en:{title:'Download the official agreement as PDF',body:'AG now offers the official 18-page PDF and page-by-page preview on desktop and mobile. Original highlighted fields are mapped to the form and highlights are removed on export. The old battery example is removed. Quotations and calculations are unchanged.'}},
    {id:'v96-ag-full-20260903',version:'V96',date:'2026-09-07',scope:'all',zh:{title:'新版完整安装协议',body:'安装协议更新为 03.09.2026 公司完整版本。新增注册地址、授权签署人和双方见证人资料；下载自动去除黄色提示。可查看完整内容，正式文件下载 Word 后另存为 PDF。旧草稿载入时会提醒重新确认签署人。'},en:{title:'Full Installation Agreement 03.09.2026',body:'AG now uses the full official Agreement dated 03.09.2026, covering payment, cancellation and refund, warranty, DO/CPC, termination, confidentiality, limitation of liability, PDPA, execution and Schedule I. Customer, system and authorised-signatory data are inserted into the official Word output; the old six-page PDF is disabled to prevent outdated terms from being sent.'}},
    {id:'v96-4-tools-mission-control',version:'V96.4',date:'2026-09-04',scope:'all',zh:{title:'工具中心升级为完整工作台',body:'工具不再挤在小抽屉里。新版工具中心加入搜索、键盘选择、工具说明、当前状态、明确执行按钮与本次活动提示；电脑使用完整多栏工作台，手机使用“工具清单→单项操作页”。管理、特殊授权、备份、恢复、WA 商业版、紧凑视图、我的资料及六个快速入口全部保留，并继续遵守原有账号权限。'},en:{title:'Tools Center becomes a full workspace',body:'Tools no longer sit inside a cramped drawer. The new Tools Center adds search, keyboard selection, clear tool descriptions, current state, explicit action buttons and session feedback. Desktop uses a full multi-column workspace; mobile uses a focused list-to-tool flow. Admin, Special grant, Backup, Restore, WA Business, Compact view, My profile and all six quick routes remain available under the existing account permissions.'}},
    {id:'v96-3-archive-workspaces',version:'V96.3',date:'2026-09-04',scope:'all',zh:{title:'潜在客户与售后维护工作区恢复',body:'新版销售指挥台已完整恢复“潜在客户仓库”和“售后客户维护”。两者现在拥有独立入口、客户清单、回访提醒、AI Reply、WhatsApp、客户资料、售后报备与移回看板操作；工具中心快捷入口也会直接进入对应工作区。'},en:{title:'Nurture and aftercare workspaces restored',body:'The new Sales Command Center now fully restores Nurture and Aftercare with dedicated views, customer lists, revisit reminders, AI Reply, WhatsApp, customer details, issue reporting and Back to board. Tools shortcuts now open the matching workspace directly.'}},
    {id:'v96-2-sales-profile',version:'V96.2',date:'2026-09-04',scope:'all',zh:{title:'Sales 姓名与电话号码资料',body:'工具中心新增“我的资料”，每位 Sales 可自行修改显示姓名、电话号码与分行。未填写姓名或电话号码的账号，登录后必须先完成资料才能继续；保存后仍可随时修改。客户负责人会优先显示账号的最新姓名，登录邮箱、岗位权限与历史客户资料不变。'},en:{title:'Sales name and phone profile',body:'My Profile is now available in Tools so each Sales user can edit their display name, phone number and branch. Accounts missing a name or phone must complete the profile after sign-in before continuing, and can still edit it later. Customer ownership displays the latest account name while sign-in email, role permissions and historical customer data remain unchanged.'}},
    {id:'v96-1-auth-modal-command',version:'V96.1',date:'2026-09-02',scope:'all',zh:{title:'登录、弹窗与客户看板体验更新',body:'登录入口升级为完整的 SPOWER 内部工作台界面，原有登录、邀请码注册与邮箱重置功能保持不变。工具抽屉、极速导入、新增客户、客户详情、AI Reply、管理与特殊授权统一弹窗外观和关闭方式；客户看板不再周期性重绘闪烁；紧凑视图现在明显增加单屏客户容量，Pipeline 已移除重复摘要并统一界面。忘记密码入口也改为明确的可点击操作。工具仍按账号权限开放，受限功能不会提升权限。'},en:{title:'Login, dialogs & customer board experience',body:'The sign-in entry is now a complete SPOWER internal workspace while keeping login, invite registration and email reset unchanged. Tools, quick import, new customer, customer detail, AI Reply, admin and special access now share consistent dialog styling and close behaviour. The customer board no longer redraws periodically. Compact view now fits substantially more customers, Pipeline removes its duplicate summary and uses the unified interface, and password reset is now clearly interactive. Tools remain account-permission based and restricted features never elevate access.'}},
    {id:'v95-8-sales-reply-copilot',version:'V95.8',date:'2026-09-01',scope:'all',zh:{title:'Sales WhatsApp Reply Copilot',body:'客户看板现提供 AI Reply：客服文字先在本机解析并预览，确认后才建卡；回复按 BM、English、中文分别生成和编辑。AI 只接收匿名业务事实，WhatsApp 打开不会自动记为已发送，必须由使用者确认后才更新跟进。'},en:{title:'Sales WhatsApp Reply Copilot',body:'The customer board now includes AI Reply: CS text is parsed locally and previewed before a card is created; BM, English and Chinese replies are generated and edited separately. AI receives anonymous business facts only. Opening WhatsApp never marks a message as sent; follow-up changes only after user confirmation.'}},
    {id:'v95-7-ai-guidance-compact',version:'V95.7',date:'2026-08-31',scope:'all',zh:{title:'AI 工作引导改为紧凑摘要',body:'太阳业务副驾驶的“当前工作”和起步引导现改为低优先级单行摘要，桌面与手机都不会遮挡对话和输入区。需要详情时，点击“当前工作”即可在对话内查看；既有工具、隐私提示和权限不变。'},en:{title:'AI guidance compacted',body:'Business Copilot current-work and start guidance are now low-priority single-line summaries on both desktop and phone, leaving more room for chat and input. Select Current work to see details in the conversation; existing tools, privacy notices and permissions remain unchanged.'}},
    {id:'v95-6-ai-mobile-response',version:'V95.6',date:'2026-08-31',scope:'all',zh:{title:'AI 回复等待与手机操作优化',body:'AI 回复期间会清楚显示理解、隐私检查与整理答案的过程，并防止重复发送；回复成功或未完成都会正确收口。手机输入时会自动让出键盘空间，快捷操作更易单手点击。预览优先、隐私脱敏与原有岗位权限不变。'},en:{title:'AI response wait & mobile controls',body:'While AI is replying, the workspace clearly shows understanding, privacy-checking and answer-shaping states while preventing duplicate sends; both success and failure close cleanly. On phones, the panel makes room for the keyboard and quick actions are easier to use one-handed. Preview-first behaviour, privacy redaction and existing role permissions remain unchanged.'}},
    {id:'v95-9-guide-navigation',version:'V95.9',date:'2026-09-01',scope:'all',zh:{title:'教学自动导航不再重复打扰',body:'自动教学现在只会在同一帐号首次演示一次；中途关闭去工作也不会在下次登录重新抢走页面。已看过的客户、测算、报价与交付路径会在「新手指南与规则」内显示「已演示」标签，需要时仍可手动重看。'},en:{title:'Guide navigation no longer repeats',body:'Automatic teaching now runs only once for the same account in this browser. Closing it to work will not take over the page on the next login. Shown customer, sizing, quotation and delivery paths carry a “Shown” tag in Guide & rules, and can still be replayed manually.'}},
    {id:'v95-5-ag-signature-scale',version:'V95.5',date:'2026-08-31',scope:'all',zh:{title:'协议销售签名比例修正',body:'销售签名不再为填满签名框而放大。预览和 PDF 现使用同一自然笔迹比例；官方签名线、客户栏与未签名版式保持不变。'},en:{title:'Agreement sales signature scale corrected',body:'Sales ink no longer enlarges to fill the signature slot. Preview and PDF now use the same natural scale; the official line, client column and unsigned layout are unchanged.'}},
    {id:'v95-4-ag-six-page-pdf',version:'V95.4',date:'2026-08-31',scope:'all',zh:{title:'协议 PDF 恢复为正式 6 页',body:'已修复导出时跨页合并的问题。第 4 页为保修与 General Provisions；第 5 页为 Non-Disclosure 与 Customer Responsibilities；第 6 页保留 Other Terms 与签署。'},en:{title:'Agreement PDF restored to six pages',body:'Export no longer merges sections across pages. Page 4 contains Warranty and General Provisions; page 5 contains Non-Disclosure and Customer Responsibilities; page 6 retains Other Terms and signatures.'}},
    {id:'v95-3-ag-pdf-layout',version:'V95.3',date:'2026-08-31',scope:'all',zh:{title:'协议 PDF 已修复',body:'时间线和付款方式不再重复；客户责任的空白行已移除；手机和电脑导出的销售签名已与顾客栏对齐。'},en:{title:'Agreement PDF repaired',body:'Timeline and payment options no longer repeat; blank rows in customer responsibilities are removed; signed PDF alignment is corrected on phone and desktop.'}},
    {id:'v95-2-ai-guidance-visible',version:'V95.2',date:'2026-08-29',scope:'all',zh:{title:'业务副驾驶工作引导修正',body:'AI 浮动工作台的「今天想推进哪一件事？」引导现已在桌面、平板和手机都正常显示。现有隐私检查、预览优先、确认开关与岗位权限保持不变。'},en:{title:'Business Copilot guidance fix',body:'The “What shall we move forward today?” guide now displays correctly in the floating AI workspace on desktop, tablet and phone. Existing privacy checks, preview-first behaviour, confirmation preference and role permissions remain unchanged.'}},
    {id:'v95-ai-workspace-120',version:'V95.1',date:'2026-08-29',scope:'all',zh:{title:'业务副驾驶对话体验升级',body:'AI 工作台减少内部实现说明，改为更清楚的工作引导。提问或生成三语话术时，会显示“理解问题、检查安全边界、整理答案”的动态状态；回复更自然、有温度，但仍保持简洁。隐私脱敏、预览确认和原有岗位权限不变。'},en:{title:'Business Copilot conversation upgrade',body:'The AI workspace now removes internal implementation language in favour of clearer work guidance. Asking a question or generating trilingual follow-up shows a live “understand, safety-check, shape answer” state. Replies are warmer and more natural while staying concise. Privacy redaction, preview confirmation and existing role permissions are unchanged.'}},
    {id:'v95-commercial-proposal-builder',version:'V95',date:'2026-08-28',scope:'all',zh:{title:'商业 Proposal Builder',body:'商业提案新增 Builder 模式：正式结果由使用者手动填写，可管理 A／B／C 方案、本机设备库、页面顺序、完整预览及缺资料检查。可导入结构相同、Panel 型号不同的商业 PPTX，原 Panel 型号会保留。工具只负责输入与初步生成，输出后仍建议用 PowerPoint 人工修改并逐页核对。Classic Mode 继续保留。'},en:{title:'Commercial Proposal Builder',body:'Commercial Proposal now includes Builder mode with manually entered formal results, A/B/C options, a local device library, page ordering, full preview and missing-data checks. You may import a structurally compatible Commercial PPTX with a different Panel model; that model is retained. The tool is for data entry and first-pass generation, so manually edit and review every slide in PowerPoint afterward. Classic Mode remains available.'}},
    {id:'v94-2-ag-step-guide',version:'V94.2',date:'2026-08-24',scope:'all',zh:{title:'AG 分步引导修复',body:'安装协议的分步引导现可完整开启、前后切换、完成并关闭；关闭后会恢复全部原表单。修复预览关闭时遗留的空白绿色控件，并补齐首次进入及中英切换后的按钮语言。协议资料、草稿、OCR、Word、PDF 与销售签名逻辑均不改变。'},en:{title:'AG step-by-step guide repaired',body:'The installation-agreement guide now opens, moves backward and forward, finishes and closes cleanly, restoring the complete original form. The empty green control left by a hidden preview status is removed, and button language is correct on first entry and after language changes. Agreement data, drafts, OCR, Word, PDF and sales-signature logic are unchanged.'}},
    {id:'v94-1-ag-sales-signature',version:'V94.1',date:'2026-08-24',scope:'all',zh:{title:'AG 销售签名工作台完成',body:'安装协议新增放大签名板，支持鼠标、触控笔和手机手写、撤销、清除及确认预览。正式 PDF 会使用同一份深色高清笔迹；销售与顾客签名线保持完全等宽，未签名的官方版式及 Word 模板不变。'},en:{title:'AG sales signature workspace completed',body:'The installation agreement now includes a large signing pad with mouse, pen and touch input, undo, clear and confirmation preview. The official PDF uses the same dark high-resolution ink; sales and client signature lines remain exactly equal, while the unsigned official layout and Word template stay unchanged.'}},
    {id:'v94-ai-copilot',version:'V94',date:'2026-08-24',scope:'all',zh:{title:'太阳业务副驾驶与隐私保护',body:'AI 助手、小太阳、话术与快捷工具已整理为同一个业务副驾驶。发送给外部 AI 前会隐藏电话、地址、证件、文件编号、客户备注与商业金额；日报改为本机计算。AI 只可预览阶段或安装日期动作，价格、节省与回本仍完全来自 V23.6。'},en:{title:'Solar Business Copilot & privacy protection',body:'AI Assistant, the Solar helper, snippets and shortcuts now work through one Business Copilot. Phone numbers, addresses, IDs, document references, customer notes and commercial amounts are removed before external AI use. AI can preview stage or installation-date actions only; price, savings and payback still come exclusively from V23.6.'}},
    {id:'v94-tech-isolation',version:'V94',date:'2026-08-24',roles:['super','vice','ops','scheduler','tech'],zh:{title:'Tech Jobs 独立现场资料',body:'Tech 工作台改用独立 tech_jobs，只显示 Invoice No.、安装安排与现场任务。客户姓名、电话、地址、价格、付款、保修、保险、售后和运营备注不会复制给 Tech；安装、保险、售后与 Tech 状态统一保存稳定代码并兼容旧中英文值。',summary:'现场协作与状态显示已完成资料隔离维护；你的原有工作入口保持不变。'},en:{title:'Isolated Tech Jobs field data',body:'The Tech workspace now uses isolated tech_jobs containing only Invoice No., installation scheduling and field tasks. Customer identity, address, pricing, payment, warranty, insurance, after-sales and operations notes are never copied. Installation, insurance, after-sales and Tech statuses now use stable codes with legacy Chinese/English compatibility.',summary:'Field collaboration and status display received a privacy maintenance update; your normal workspace remains unchanged.'}},
    {id:'v94-role-hardening',version:'V94',date:'2026-08-24',roles:['super','vice'],zh:{title:'身份权限与 AI 审计加强',body:'HR 账号更新范围限制为姓名、分行与启用状态；普通员工不能批量枚举电话索引。AI 本机审计只保留功能、时间、帐号身份、状态和版本，不保存客户原文、路由、图片、脱敏细节或回答。',summary:'系统完成资料保护与权限维护；你原有的可用工具和工作范围不变。'},en:{title:'Role controls & AI audit hardening',body:'HR profile updates are limited to display name, branch and active status, while ordinary staff cannot enumerate the phone index. Local AI audit stores only feature, time, account identity, status and version — never customer prompts, routes, images, redaction details or replies.',summary:'Data protection and access controls were maintained. Your available tools and normal work scope are unchanged.'}},
    {id:'v94-1-copilot-workspace',version:'V94.1',date:'2026-08-28',scope:'all',zh:{title:'业务副驾驶工作台整理',body:'AI 页现在是清晰的桌面双栏工作台：左侧显示当前工作、隐私状态和原有工具，右侧集中显示建议、预览与提问。手机继续使用单列。AI 写入始终先给预览；「每次操作都要确认」只决定是否增加确认弹窗，不会改变你原有的岗位权限。'},en:{title:'Business Copilot workspace refined',body:'The AI page is now a clear desktop two-column workspace: current work, privacy state and retained tools on the left; suggestions, previews and questions on the right. Mobile remains single-column. Every AI write still starts with a preview; “Confirm every action” only adds a confirmation dialog and never changes your existing role permission.'}},
    {id:'v94-1-tech-data-boundary',version:'V94.1',date:'2026-08-28',roles:['super','vice','ops','scheduler','tech'],zh:{title:'Tech 现场资料独立与状态码统一',body:'现场工作台已改读独立 tech_jobs，只包含 Invoice No.、安装安排和现场任务；不会提供客户、价格、保修、保险、售后或运营备注。安装、保险、售后与现场状态均使用稳定代码，并兼容已有中文／英文旧项目。',summary:'系统已完成部门资料保护与状态兼容维护；你现有可用工具和工作范围保持不变。'},en:{title:'Isolated Tech data & stable status codes',body:'The field workspace now reads isolated tech_jobs containing only Invoice No., installation scheduling and site work. Customer, pricing, warranty, insurance, after-sales and operations notes are excluded. Installation, insurance, after-sales and field statuses now use stable codes while existing Chinese/English records remain compatible.',summary:'Department data protection and status compatibility were maintained. Your existing tools and work scope are unchanged.'}},
    {id:'v93-3-signature-scale',version:'V93.3',date:'2026-08-24',scope:'all',zh:{title:'销售签名等宽与放大',body:'已签署 PDF 的销售签名线现与顾客原签名线等宽；签名会裁去透明边缘后清晰放大，仅叠在销售签名线上方。未签名的官方双栏版面不变。'},en:{title:'Sales signature scale & equal line width',body:'The signed sales line now matches the original client line exactly. Ink is cropped to its real bounds and enlarged only above the sales line; unsigned official two-column layout remains unchanged.'}},
    {id:'v93-2-signature-proof-and-alignment',version:'V93.2',date:'2026-08-24',scope:'all',zh:{title:'销售签名显示与原版对齐验证',body:'修复旧空白签名被误判为已签名的问题；销售签名现在有即时可见笔迹层、放大预览和 PDF 使用同一份深色笔迹。未签名时公司与顾客双栏维持官方原版完全对齐；签名只叠在销售原签名线上方。'},en:{title:'Sales signature visibility & original alignment',body:'Blank legacy signature data is no longer treated as signed. New sales ink is visible instantly, and preview and PDF use the same dark mark. Without a signature, the official company and client columns stay fully aligned; with one, it layers only above the original sales signature line.'}},
    {id:'v93-1-signature-and-board-lens',version:'V93.1',date:'2026-08-24',scope:'all',zh:{title:'协议签名可见性与看板容器修复',body:'销售签名改用正式深色笔迹，并在预览和 PDF 中统一显示；无签名时双方原本签名栏完全不变，有签名时只叠在公司栏原签名线上方。看板流程标题改为独立容器，避免与脚本模块重名而偶发不显示。'},en:{title:'Agreement signature visibility & board container repair',body:'Sales ink now uses a formal dark mark visible in both preview and PDF. With no signature, both original signature columns remain unchanged; with a signature, only the company line receives the overlay. The board flow header now uses its own container, preventing an occasional rendering failure caused by a duplicate module ID.'}},
    {id:'v93-dual-board-workspace',version:'V93',date:'2026-08-24',scope:'all',zh:{title:'看板分端工作流与流畅度修复',body:'电脑继续使用完整客户流程看板和右侧详情面板；手机改为先选阶段、再看该阶段客户，不再横向挤压桌面看板。看板标题与详情不再每几秒强制重绘，减少闪烁与卡顿；客户阶段、卡片、权限和 Firebase 资料均保持不变。'},en:{title:'Board workflows by device & smoother updates',body:'Desktop retains the full customer-flow board with its detail inspector. Phone now starts with a stage selector and shows that stage’s customers instead of squeezing the desktop board sideways. Board headers and details no longer force a redraw every few seconds, reducing flicker while cards, stages, permissions and Firebase data remain unchanged.'}},
    {id:'v92-2-sales-signature-preview',version:'V92.2',date:'2026-08-24',scope:'all',zh:{title:'销售签名预览与 PDF 对齐修复',body:'协议签名现会先显示放大预览，确认后才下载 PDF。公司栏与客户栏保留原本签名线；销售手写签名只叠加在公司销售签名线上方，不会改动客户栏或 Word 官方模板。'},en:{title:'Sales signature preview & PDF alignment',body:'Agreement signing now shows an enlarged preview before download. Both original signature lines stay aligned; the handwritten sales mark is layered only above the company sales line, without changing the customer section or official Word template.'}},
    {id:'v92-1-display-signature-repair',version:'V92.1',date:'2026-08-24',scope:'all',zh:{title:'桌面显示、签名与语言动效修复',body:'修复部分旧页面在玻璃外观下的文字和控件显示问题；协议页销售签名现在直接进入官方下载 PDF，缺少资料会明确提示。切换中英后，首页太阳与光场会自动继续动态显示。Word 官方模板不会改动。'},en:{title:'Desktop display, signature & language-motion fixes',body:'Fixed legacy text and control display issues under the glass skin. The agreement Sales Signature now goes directly into the downloaded official PDF, with clear missing-field guidance. The home sun and light field continue moving after language changes. The official Word template is unchanged.'}},
    {id:'v92-liquid-workspace-signature',version:'V92',date:'2026-08-24',scope:'all',zh:{title:'全站流体玻璃工作台与销售签名',body:'桌面工作区升级为层叠玻璃、柔和景深、按压回弹与顺滑页面进入；手机继续保持轻量单列。安装协议新增销售代表签名台：直接手写后生成官方 PDF，签名会嵌入 PDF，下载后可直接发送给顾客；Word 官方模板不会改动。'},en:{title:'Liquid-glass workspace & sales signature',body:'Desktop workspaces now use layered glass, soft depth, press feedback and smooth page entry, while mobile stays focused and lightweight. The agreement now has a Sales Representative signature station: sign directly, generate the official PDF with the signature embedded, then send the downloaded file to the customer. The official Word template is unchanged.'}},
    {id:'v90-final-command-skin',version:'V90',date:'2026-08-23',scope:'all',zh:{title:'全站玻璃工作台重构',body:'桌面核心工作区现使用统一的深色玻璃 Command Skin：顶栏、导航、页面标题、卡片、表单、工具中心与首页层级重新整理。页面跳转改为按压回弹与顺滑进场，不再在中央弹出“正在打开”；只有保存或完成才使用底部轻提示。语言切换后首页太阳会自动重新挂载。手机保留单列与必要反馈，避免增加负担。所有工具、数据、权限与原有操作保持不变。'},en:{title:'Liquid-glass workspace reskin',body:'Desktop workspaces now share one dark liquid-glass Command Skin across the top bar, navigation, page headers, cards, forms, tool hub and homepage hierarchy. Navigation now uses press feedback and a smooth entrance instead of a central “Opening” toast; only save and completion actions use a quiet bottom confirmation. The home sun is re-mounted after language changes. Mobile remains single-column and focused. Tools, data, permissions and retained actions are unchanged.'}},
    {id:'v89-1-live-priority-feed',version:'V89.1',date:'2026-08-23',scope:'all',zh:{title:'首页今日动态滚动恢复',body:'恢复纵向连续滚动，保留首页的实时节奏。循环部分仅作视觉衔接，真实事项只保留一组可点击项目；手机继续使用静态单组显示。'},en:{title:'Homepage priority feed restored',body:'Vertical continuous motion is back to retain the live workspace rhythm. The looping pass is visual-only, while one real actionable set remains; mobile keeps one static set.'}},
    {id:'v89-workspace-skin-and-flow',version:'V89',date:'2026-08-23',scope:'all',zh:{title:'工作台视觉与报价流程整理',body:'全站核心工作区换为统一深色 Solar Command Center 外观：卡片、表单、焦点与按钮层级一致；首页动态不再重复显示同一组事项；报价中心的 WhatsApp 编排器现在会随「生成报价」明确收起或展开。'},en:{title:'Workspace visual and quotation-flow refinement',body:'Core workspaces now use one Solar Command Center visual system: cards, forms, focus states and buttons share a clearer hierarchy. Home priorities no longer repeat, and the WhatsApp composer now expands and collapses with the quotation-output control.'}},
    {id:'v88-splash-brand-fix',version:'V88',date:'2026-08-23',scope:'all',zh:{title:'开屏品牌显示修复',body:'修复首次开启时加载文字与开屏品牌重叠的问题。现在太阳上方不会再出现重复文字，开屏保留原有太阳、SPOWER SOLAR 与标语构图。'},en:{title:'Splash brand display fixed',body:'Fixed the overlapping boot label and splash brand on first launch. The original sun, SPOWER SOLAR and tagline composition is retained without duplicate text.'}},
    {id:'v85-elegant-home-sun',version:'V85',date:'2026-08-15',scope:'all',zh:{title:'首页太阳位置与动效细修',body:'太阳下移至右侧中段；改为 16 秒优雅转动与轻微浮动，减少过快、过硬的视觉感。'},en:{title:'Home sun placement and motion refined',body:'The sun is lowered into the right-side middle area and now uses a 16-second elegant rotation with a subtle float.'}},
    {id:'v84-soft-home-light',version:'V84',date:'2026-08-15',scope:'all',zh:{title:'首页背景光层柔化',body:'移除会产生尖角的青红扇形渐变，改成柔和的红绿漫反射光团；太阳动效保留。'},en:{title:'Home background light softened',body:'The sharp red-green wedge gradient was replaced with soft diffused light, while the animated sun remains.'}},
    {id:'v82-visible-home-motion',version:'V82',date:'2026-08-15',scope:'all',zh:{title:'首页太阳与背景动效加强',body:'太阳改为更容易观察到的 9 秒旋转与浮动；青红背景层改为 12 秒缓慢旋转。手机保持较低强度，减少动态效果时会自动静止。'},en:{title:'Home sun and background motion strengthened',body:'The sun now has an easier-to-notice 9-second rotation and float, while the red-green background layer rotates slowly every 12 seconds. Mobile remains restrained and reduced-motion turns both off.'}},
    {id:'v81-backup-sun-return',version:'V81',date:'2026-08-15',scope:'all',zh:{title:'首页备份太阳动效恢复',body:'按旧版首页构图把右侧太阳重新加入：缓慢旋转并轻微浮动；仍保留备份的柔和背景，不使用近期的大太阳／轨道效果。'},en:{title:'Backup home sun motion restored',body:'The right-side sun from the earlier home composition is back with a slow rotation and gentle float. The soft backup ambience remains, without the recent large-sun or orbit treatment.'}},
    {id:'v80-backup-home-ambience',version:'V80',date:'2026-08-15',scope:'all',zh:{title:'首页恢复备份原版氛围',body:'首页视觉改回备份中的柔和浮动光斑、细网格与低密度金色光点；不再使用大太阳、轨道或硬斜切。工具、客户资料与权限没有改动。'},en:{title:'Home restored to the backup ambience',body:'The home now uses the backup’s soft floating light, fine grid and low-density gold glints. Large solar, orbit and hard diagonal treatments have been removed. Tools, customer data and permissions are unchanged.'}},
    {id:'v79-home-atmosphere',version:'V79',date:'2026-08-15',scope:'all',zh:{title:'首页日照氛围调整',body:'取消硬斜切背景；以柔和红绿环境光、轻光粒和缓慢呼吸旋转的日照作为首页焦点。'},en:{title:'Home solar atmosphere refined',body:'Hard diagonal bands were removed. Soft red-green ambience, light glints and a slow breathing solar mark now form the home focal point.'}},
    {id:'v78-update-centre',version:'V78',date:'2026-08-15',scope:'all',zh:{title:'更新说明已整理',body:'现在只展示一条真正最新更新；今天稍早与历史版本统一折叠，需要时再展开查看。'},en:{title:'Update centre simplified',body:'Only one truly latest update is shown. Earlier updates from today and previous versions are now collapsed until needed.'}},
    {id:'v77-original-hero',version:'V77',date:'2026-08-15',scope:'all',zh:{title:'首页原版构图恢复',body:'首页恢复红绿斜切与简洁日照背景；保留一个低干扰、支持减少动态效果的慢速旋转动效。'},en:{title:'Original home composition restored',body:'The home page returns to the red-green diagonal composition with a simple solar background and one reduced-motion-friendly slow rotation.'}},
    {id:'v76-light-league',version:'V76',date:'2026-08-15',scope:'all',zh:{title:'首页光场与小游戏排行榜',body:'首页日照光场调整为更轻、更不抢内容的动态层；小游戏加入可随时查看的阳光捕手团队排行榜，并保留每人最佳成绩。'},en:{title:'Home light field & mini-game ranking',body:'The home solar light field is now lighter and less distracting. Mini Games now includes an always-available Sun Catcher team ranking that keeps one best score per player.'}},
    {id:'v75-guidance-and-visuals',version:'V75',date:'2026-08-15',scope:'all',zh:{title:'首次规则确认与首页体验更新',body:'首次登录会先完成全站规则确认，再进入操作教学；常用工具与首页光场也已重新整理。'},en:{title:'First-use rules & home experience update',body:'On first sign-in, complete the workspace rules before the guided walkthrough begins. Common tools and the home light field were also refined.'}},
    {id:'v74-2-maintenance-vice',version:'V74.2',date:'2026-08-15',roles:['super','vice'],zh:{title:'维修恢复权限补齐',body:'超级管理员与副超管都可在维护页直接恢复系统；恢复确认不会再被维护遮罩盖住。',summary:'系统后台恢复机制已优化；你的日常工作方式不受影响。'},en:{title:'Maintenance recovery permission completed',body:'Both Super Admins and Vice Admins can restore the system directly from the maintenance page. The confirmation is no longer hidden behind the maintenance layer.',summary:'A system recovery mechanism was improved. Your day-to-day workspace is unchanged.'}},
    {id:'v74-1-maintenance-recovery-games',version:'V74.1',date:'2026-08-15',scope:'all',zh:{title:'维护恢复与小游戏更新',body:'维修期间，维修管理员可直接在维护页恢复系统；小游戏新增「猜单词」，不涉及客户或项目资料。'},en:{title:'Maintenance recovery & mini-game update',body:'During maintenance, a maintenance admin can restore the system directly from the maintenance screen. Word Guess was added to Mini Games and never uses customer or project data.'}},
    {id:'v74-admin-maintenance',version:'V74',date:'2026-08-15',roles:['super'],zh:{title:'维修控制已收进团队管理',body:'维修模式开关已移到「客户中心 → 管理」内，仅超级管理员可见；需要时仍会向所有访客显示完整维护页面。',summary:'系统后台维护入口已优化；你的日常工作方式不受影响。'},en:{title:'Maintenance control moved into Team Management',body:'The maintenance switch is now inside Customer Centre → Admin and visible only to Super Admins. When needed, visitors still receive the full maintenance page.',summary:'A system administration entry was refined. Your day-to-day workspace is unchanged.'}},
    {id:'v72-home-guide',version:'V72',date:'2026-08-15',scope:'all',zh:{title:'首页体验与新手指南更新',body:'首页动效与工作流程入口已优化；「新手指南与规则」可随时重新打开查看。'},en:{title:'Home experience & guide update',body:'Homepage motion and workflow entry have been refined. Guide & rules can be reopened at any time.'}},
    {id:'project-operations',version:'V46',date:'2026-08-14',roles:['super','vice','ops','scheduler','tech'],zh:{title:'项目运营与现场工作台更新',body:'项目资料以 Invoice No. 关联；相关岗位可按职责更新安装进度、保修与现场事项。',summary:'系统已完成部门工作台维护；你当前无需额外操作。'},en:{title:'Project operations & field workspace update',body:'Project records are linked by Invoice No.; relevant teams can update installation progress, warranty and field work within their responsibilities.',summary:'A department workspace update was completed. No action is needed from you.'}},
    {id:'access-boundary',version:'V46',date:'2026-08-14',roles:['super','vice'],zh:{title:'权限与资料保护调整',body:'已复核项目、现场与管理入口的访问范围；管理员可继续在身份管理中按职责授予权限。',summary:'系统已完成后台安全维护；你的现有工作权限不受影响。'},en:{title:'Access and data-protection adjustment',body:'Project, field and management access boundaries were reviewed. Administrators can continue assigning roles by responsibility.',summary:'A background security update was completed. Your current work access is unchanged.'}}
  ];
  function visibleUpdates(){const roles=currentRoles(),admin=isAdmin();return updates.map(item=>{const full=item.scope==='all'||admin||(item.roles||[]).some(role=>roles.includes(role));const text=item[getLang()];if(full)return {...item,view:text,audience:item.scope==='all'?(getLang()==='en'?'All roles':'所有身份'):(getLang()==='en'?'Your role':'与你的岗位')};const safe=text.summary;if(!safe)return null;return {...item,view:{title:getLang()==='en'?'System maintenance notice':'系统维护通知',body:safe},audience:getLang()==='en'?'General notice':'通用通知'};}).filter(Boolean)}
  const published=Array.isArray(window.AGReleaseNotes)?window.AGReleaseNotes:[];
  const merged=[...published,...updates.filter(item=>!published.some(note=>note.id===item.id))];
  updates.splice(0,updates.length,...merged);
  function seen(){try{return new Set(JSON.parse(localStorage.getItem(readKey())||'[]'))}catch(e){return new Set()}}
  function unread(){const done=seen();return visibleUpdates().some(item=>!done.has(item.id))}
  function close(){document.getElementById('v44ReleaseNotes')?.remove()}
  function open(){close();const l=getLang(),t=l==='en'?{k:'SPOWER · UPDATES',title:'What changed',sub:'The latest release is shown first. Open history only when you need it.',latest:'Latest',earlier:'Update history',done:'Mark these updates as read',close:'Close',none:'There are no updates for your workspace.'}:{k:'SPOWER · 更新说明',title:'这次更新了什么',sub:'最新更新在最前；需要时再展开历史记录。',latest:'最新',earlier:'更新历史',done:'标记这些更新为已阅读',close:'关闭',none:'目前没有需要告知的更新。'},items=visibleUpdates(),latest=items.slice(0,1),earlier=items.slice(1),render=n=>'<article><small>'+n.version+' · '+n.date+' · '+n.audience+'</small><b>'+n.view.title+'</b><span>'+n.view.body+'</span></article>',el=document.createElement('div');el.id='v44ReleaseNotes';el.innerHTML='<section class="v44-release-card" role="dialog" aria-modal="true"><button class="v44-release-close" data-close aria-label="'+t.close+'">×</button><div class="v44-release-kicker">'+t.k+'</div><h2>'+t.title+'</h2><p>'+t.sub+'</p><div class="v44-release-list">'+(items.length?'<div class="v44-release-section"><h3>'+t.latest+'</h3>'+latest.map(render).join('')+'</div>'+(earlier.length?'<details class="v44-release-history"><summary>'+t.earlier+' · '+earlier.length+'</summary><div>'+earlier.map(render).join('')+'</div></details>':''):'<article><span>'+t.none+'</span></article>')+'</div><button class="v44-release-done" data-done>'+t.done+'</button></section>';el.querySelector('[data-close]').onclick=close;el.onclick=e=>{if(e.target===el)close()};el.querySelector('[data-done]').onclick=()=>{try{localStorage.setItem(readKey(),JSON.stringify(visibleUpdates().map(x=>x.id)))}catch(e){}document.getElementById('v44UpdatesButton')?.classList.remove('unread');close()};document.body.append(el)}
  function mount(){document.getElementById('v44UpdatesButton')?.remove();const bar=document.querySelector('.topbar'),language=document.getElementById('langBtn');if(!bar||!language||document.getElementById('v44UpdatesButton'))return;const b=document.createElement('button');b.id='v44UpdatesButton';b.type='button';b.textContent=getLang()==='en'?'Updates':'更新说明';if(unread())b.classList.add('unread');b.onclick=open;bar.insertBefore(b,language)}
  function boot(){mount();const old=window.applyLang;if(typeof old==='function'&&!old.__v73Updates){const next=function(){const out=old.apply(this,arguments);setTimeout(mount,80);return out};next.__v73Updates=true;window.applyLang=next;}setTimeout(mount,500);setTimeout(mount,1400)}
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
    // A second visual-only pass creates a seamless feed. Only the first set is actionable,
    // so assistive technology and keyboard navigation never encounter duplicate work items.
    const makeClone=x=>'<div class="v41-live-item v41-live-clone v41-live-'+x[4]+'" aria-hidden="true"><i>'+x[0]+'</i><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span><em>›</em></div>';
    panel.dataset.v41Priority='1';panel.innerHTML='<div class="v41-live-head"><div><h2>'+T.title+'</h2><small>'+T.sub+'</small></div><span class="v41-live-dot" aria-hidden="true"></span></div><div class="v41-live-window"><div class="v41-live-track">'+items.map(make).join('')+items.map(makeClone).join('')+'</div></div>';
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
  const tools=[['instalment','💳',['顾客分期计算器 ↗','Customer instalment calculator ↗'],['免登录 · 中英双语 · 自定义费率','No sign-in · EN / 中文 · Custom rates']],['qg','💰',['报价中心','Quotation centre'],['方案测算与报价','Sizing & quotation']],['public','☀',['顾客方案预检 ↗','Customer solar pre-check ↗'],['三语言公开计算器','Public 3-language calculator']],['qtc','📊',['商业提案生成','Commercial proposal generator'],['客户 PPTX 提案','Customer PPTX proposal']],['t1','📄',['安装协议生成','Installation agreement'],['Official Word']],['atap','📋',['ATAP 资料清单','ATAP document checklist'],['申请所需文件','Required documents']]];
  function mount(){const dash=document.getElementById('v41Dashboard');if(!dash||document.getElementById('v41AllTools'))return;const en=typeof curLang!=='undefined'&&curLang==='en',title=en?'Common tools':'常用工具',pick=v=>en&&v[1]?v[1]:v[0];const box=document.createElement('section');box.id='v41AllTools';box.className='v41-alltools';box.innerHTML='<div class="v41-alltools-head"><h2>'+title+'</h2></div><div class="v41-toolgrid">'+tools.map(t=>'<button data-go="'+t[0]+'"'+(t[0]==='public'?' class="v41-public-tool"':'')+'>'+t[1]+'<strong>'+pick(t[2])+'</strong><small>'+pick(t[3])+'</small></button>').join('')+'</div>';box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>b.dataset.go==='instalment'?window.open('./instalment/?lang='+(typeof curLang!=='undefined'&&curLang==='en'?'en':'zh'),'_blank','noopener'):b.dataset.go==='public'?window.open('https://spower-solar-calculator.pages.dev/','_blank','noopener'):window.v2go&&window.v2go(b.dataset.go));dash.appendChild(box)}
  function sync(){mount();const d=document.getElementById('v41Dashboard'),v=window.__v2||{};if(!d||!v.ME||!Array.isArray(v.CARDS))return;const a=v.CARDS.filter(c=>!c.archiveType),s=a.filter(c=>Date.now()-(c.updatedAt||0)>172800000&&c.stage<8).length,i=a.filter(c=>c.stage===4).length,nums=d.querySelectorAll('.v41-metric b');if(nums.length>2){nums[0].textContent=a.length;nums[1].textContent=s;nums[2].textContent=i;if(!window.__v22Goal){const note=d.querySelectorAll('.v41-metric em')[3];if(note)note.textContent=(typeof curLang!=='undefined'&&curLang==='en')?'Set target in Customer Centre':'到客户中心设定目标'}}}
  setInterval(sync,1000);
  setTimeout(mount,600);
})();

/* Portfolio-inspired hierarchy for every retained internal tool. */
(function(){
  const meta={tab1:['01','文件与协议','Documents & agreement'],tab2:['02','负载与技术','Load & technical'],tab3:['03','AI 工作区','AI workspace'],tab4:['04','原版工具','Original tools'],kbTab:['05','客户工作区','Customer workspace'],qgTab:['06','销售方案','Sales proposal'],qtcTab:['07','商业提案','Commercial proposal'],rqTab:['08','屋顶评估','Roof assessment'],atapTab:['09','项目资料','Project documents'],lbTab:['10','团队业绩','Team performance'],dashTab:['11','经营总览','Business overview']};
  function decorate(){const en=typeof curLang!=='undefined'&&curLang==='en';Object.entries(meta).forEach(([id,[n,cn,eg]])=>{const tab=document.getElementById(id);if(!tab)return;let d=tab.querySelector('.v41-tool-intro');if(!d){d=document.createElement('div');d.className='v41-tool-intro';tab.classList.add('v41-portfolio-tool');tab.insertBefore(d,tab.firstChild)}d.innerHTML='<span>'+n+'</span><b>'+(en?eg:cn)+'</b><i>·</i><small>'+(en?'SPOWER WORKSPACE':'SPOWER 工作台')+'</small>';});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(decorate,300));else setTimeout(decorate,300);
  setInterval(decorate,3000);
})();

/* Quote centre disclosure and shared asynchronous confirmation dialog. */
(function(){
  function isEN(){return typeof curLang!=='undefined'&&curLang==='en'}
  function quoteDisclosure(){
    const out=document.querySelector('#v41QuoteHub .v41-qh-output');
    if(!out||out.querySelector('.v41-qh-reveal'))return;
    const grid=out.querySelector('.v41-qh-secondary');
    if(!grid)return;
    const b=document.createElement('button');b.type='button';b.className='v41-qh-reveal';
    // The quick cards and the original WhatsApp composer are one disclosure group.
    // This avoids a "collapsed" label while the actual form remains open below it.
    /* English: The retained form can mount after this shell. Resolve it at every
       state change so the disclosure never keeps a late-mounted form hidden.
       中文：旧表单可能比壳层晚挂载；每次状态变化都重新取得它，避免展开后仍被误收起。 */
    const sync=()=>{const open=out.classList.contains('v41-qh-open');document.querySelector('#qgTab .qg-workbench')?.classList.toggle('v41-qh-collapsed',!open);return open};
    const paint=()=>{const open=sync(),en=isEN();b.innerHTML='<span>'+ (en?'Generate quotation when ready':'方案确认后，再生成报价') +'</span><small>'+ (open?(en?'Hide WhatsApp, PDF and legacy tools':'收起 WhatsApp、PDF 与旧工具'):(en?'Open WhatsApp, PDF and legacy tools':'展开 WhatsApp、PDF 与旧工具')) +'</small><i>'+ (open?'−':'+') +'</i>'};
    paint();b.onclick=()=>{out.classList.toggle('v41-qh-open');paint()};out.insertBefore(b,grid);
    document.querySelectorAll('#v41QuoteHub [data-qh="text"]').forEach(card=>card.addEventListener('click',()=>{out.classList.add('v41-qh-open');paint()},true));
  }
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
  function paint(){const dash=document.getElementById('v41Dashboard');if(!dash||dash.querySelector('#v41Workflow'))return;const isEn=typeof curLang!=='undefined'&&curLang==='en',t=copy[isEn?'en':'zh'],el=document.createElement('section');el.id='v41Workflow';el.innerHTML='<div class="v41-workflow-head"><div><span>'+t.kicker+'</span><h2>'+t.title+'</h2><p>'+t.sub+'</p></div><div class="v41-workflow-actions"><button type="button" data-v72-guide>◎ '+(isEn?'Guide & rules':'新手指南与规则')+'</button><button type="button" data-v41-all>▦ '+(isEn?'All tools':'查看全部工具')+'</button></div></div><div class="v41-workflow-steps">'+t.steps.map((x,i)=>'<button type="button" class="v41-workflow-step" data-v41-go="'+x[3]+'"><i>'+x[0]+'</i><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span>'+(i<t.steps.length-1?'<em>→</em>':'')+'</button>').join('')+'</div>';el.querySelectorAll('[data-v41-go]').forEach(b=>b.onclick=()=>window.v2go?.(b.dataset.v41Go));el.querySelector('[data-v41-all]').onclick=()=>window.v2go?.('tools');el.querySelector('[data-v72-guide]').onclick=()=>window.openSpowerRulesGuide?.();dash.querySelector('.v41-hero')?.insertAdjacentElement('afterend',el)}
  function start(){paint();document.addEventListener('spower:homeRebuilt',()=>setTimeout(paint,0));const old=window.applyLang;if(typeof old==='function'&&!old.__v41Flow){const next=function(l){const r=old.apply(this,arguments);document.getElementById('v41Workflow')?.remove();setTimeout(paint,0);return r};next.__v41Flow=true;window.applyLang=next;}setInterval(paint,10000)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,350));else setTimeout(start,350);
})();

/* V42 guided onboarding: spotlight one real control at a time.  It supersedes
   the earlier card-only tour while retaining the same one-time completion rule. */
(function(){
  const KEY='spower:spotlight-workflow:v2',LEGACY='spower:first-run-workflow:v1';
  /* Retire both earlier tutorial systems before their delayed timers can claim clicks. */
  try{localStorage.setItem(LEGACY,'1');localStorage.setItem('spower_tour_done','1')}catch(e){}
  const words={zh:{k:'SPOWER · 上手教学',next:'继续 →',back:'← 上一步',required:'首次使用需完成本教学一次。',finish:'完成并开始使用',agree:'我已阅读并会遵守以上规则。',step:'步骤',spot:'请看亮起的位置'},en:{k:'SPOWER · GETTING STARTED',next:'Continue →',back:'← Back',required:'This guide is required once on first use.',finish:'Finish and start',agree:'I have read and will follow these rules.',step:'Step',spot:'Look at the highlighted control'}};
  const steps={zh:[
    {route:'home',sel:'#v41Workflow [data-v41-go="kb"]',title:'从「客户与跟进」开始',body:'亮起的按钮就是每日工作的起点。所有新客户、待跟进客户，都先从这里进入。'},
    {route:'kb',sel:'#kbQuickTa',title:'把客服资料贴在这里',body:'客服转来的 WhatsApp 内容贴入这个输入区，再按「智能创建」，系统才会生成客户卡片。'},
    {route:'kb',sel:'#kbBoard',title:'客户卡会在这里推进',body:'每位客户是一张卡；跟进、确认订单、安装与售后都在同一条流程中推进，不要另外手动记在聊天里。'},
    {route:'sizing',sel:'#v42SizingStudioPanel .v42-sizing-step[data-step="calc"]',title:'先测算，再报价',body:'从这个「客户用电资料」开始填写账单、日照与白天用电比例。确认结果后，才带入报价单。',prepare:()=>window.openSpowerSizingStudio?.('calc')},
    {route:'qg',sel:'#v41QuoteHub',title:'确认方案后才生成报价',body:'这里先保留测算、价格和客户说明；WhatsApp 与 PDF 报价放在下方，确认数据后才输出给客户。'},
    {route:'t1',sel:'#pasteCard',title:'协议先贴资料，再核对',body:'安装协议可以从这张卡粘贴客户资料自动读取；生成前仍要核对姓名、系统型号、金额与日期。'},
    {route:'atap',sel:'#atapDocs',title:'交付资料在这里核对',body:'订单确认后，逐项检查这里的 ATAP 文件；缺资料先补齐，避免申请或安装被卡住。'},
    {route:'home',sel:'#v41Workflow',title:'使用规则与教学完成',body:'<b>资料安全：</b>客户资料只用于公司工作，勿转发或外泄。<br><b>报价原则：</b>测算是参考，正式发出前必须核对。<br><b>协作原则：</b>客户有负责人，转交或修改前先沟通。'}
  ],en:[
    {route:'home',sel:'#v41Workflow [data-v41-go="kb"]',title:'Start with Customers & follow-up',body:'The highlighted button is where each day starts. New customers and follow-ups both begin here.'},
    {route:'kb',sel:'#kbQuickTa',title:'Paste CS details here',body:'Paste the WhatsApp details forwarded by Customer Service into this field, then use Smart create to make the customer card.'},
    {route:'kb',sel:'#kbBoard',title:'Move customer cards here',body:'Each customer is one card. Follow-up, confirmation, installation and after-sales all progress in the same workflow, not separately in chat.'},
    {route:'sizing',sel:'#v42SizingStudioPanel .v42-sizing-step[data-step="calc"]',title:'Size first, quote second',body:'Start with Customer energy profile: bill, sunshine and daytime use. Only bring the confirmed result into a quotation.' ,prepare:()=>window.openSpowerSizingStudio?.('calc')},
    {route:'qg',sel:'#v41QuoteHub',title:'Generate the quote after confirmation',body:'Sizing, price and customer explanation stay first. WhatsApp and PDF outputs are below and should only be sent after the data is checked.'},
    {route:'t1',sel:'#pasteCard',title:'Paste agreement details, then verify',body:'The agreement can read customer details from this paste card. Still verify names, system model, amount and dates before generating.'},
    {route:'atap',sel:'#atapDocs',title:'Check delivery documents here',body:'After an order is confirmed, check each ATAP document here. Fill gaps first so application and installation do not stall.'},
    {route:'home',sel:'#v41Workflow',title:'Rules & guide complete',body:'<b>Data safety:</b> customer information is for company work only; do not forward or disclose it.<br><b>Quoting:</b> sizing is a reference; always verify before sending a formal quote.<br><b>Working together:</b> each customer has an owner; communicate before transferring or editing.'}
  ]};
  let index=0,replay=false,target=null;
  const lang=()=>typeof curLang!=='undefined'&&curLang==='en'?'en':'zh';
  const host=()=>document.getElementById('v41SpotlightGuide');
  const clear=()=>{document.querySelectorAll('.v41-guide-target').forEach(el=>el.classList.remove('v41-guide-target'));target=null};
  /* 中文：用户主动点任何工作区控件时，不让教学继续抢走路由。
     English: A manual workspace action ends the guide so it cannot take over navigation. */
  const SNOOZE='spower:spotlight-workflow:snooze';
  const accountId=()=>window.__v2?.ME?.uid||'browser';
  const autoKey=()=> 'spower:spotlight-workflow:auto-presented:v1:'+accountId();
  const demoKey=()=> 'spower:spotlight-workflow:demos:v1:'+accountId();
  const demos=()=>{try{return JSON.parse(localStorage.getItem(demoKey())||'[]')}catch(e){return []}};
  const markDemo=route=>{if(!route)return;try{const done=new Set(demos());done.add(route);localStorage.setItem(demoKey(),JSON.stringify([...done]))}catch(e){}};
  /* Used by the Rules entry to label routes the user has already seen. */
  window.getSpowerGuideDemos=demos;
  const finish=(snooze=false)=>{if(snooze)try{sessionStorage.setItem(SNOOZE,'1')}catch(e){}clear();document.body.classList.remove('v41-guide-active');host()?.remove();};
  const position=()=>{const h=host();if(!h||!target)return;const r=target.getBoundingClientRect(),pad=8,top=Math.max(0,r.top-pad),left=Math.max(0,r.left-pad),right=Math.min(innerWidth,r.right+pad),bottom=Math.min(innerHeight,r.bottom+pad);const blocks=h.querySelectorAll('[data-v41-mask]');const set=(name,style)=>{const el=h.querySelector('[data-v41-mask="'+name+'"]');if(el)el.style.cssText=style};set('top','left:0;top:0;width:100%;height:'+top+'px');set('bottom','left:0;top:'+bottom+'px;width:100%;bottom:0');set('left','left:0;top:'+top+'px;width:'+left+'px;height:'+(bottom-top)+'px');set('right','left:'+right+'px;top:'+top+'px;right:0;height:'+(bottom-top)+'px');const ring=h.querySelector('.v41-guide-ring');ring.style.cssText='left:'+left+'px;top:'+top+'px;width:'+(right-left)+'px;height:'+(bottom-top)+'px';const bubble=h.querySelector('.v41-guide-bubble');if(innerWidth<=680){bubble.style.cssText='left:12px;right:12px;bottom:18px'}else{const w=Math.min(380,innerWidth-24),x=Math.max(12,Math.min(left,innerWidth-w-12)),y=bottom+18>innerHeight-230?Math.max(16,top-205):bottom+18;bubble.style.cssText='width:'+w+'px;left:'+x+'px;top:'+y+'px'}};
  function paint(){const h=host();if(!h)return;clear();const isEn=lang()==='en',copy=words[isEn?'en':'zh'],list=steps[isEn?'en':'zh'],s=list[index],last=index===list.length-1;h.innerHTML='<div class="v41-guide-mask" data-v41-mask="top"></div><div class="v41-guide-mask" data-v41-mask="bottom"></div><div class="v41-guide-mask" data-v41-mask="left"></div><div class="v41-guide-mask" data-v41-mask="right"></div><div class="v41-guide-ring"></div><aside class="v41-guide-bubble" role="dialog" aria-live="polite"><div class="v41-guide-kicker">'+copy.k+' · '+copy.step+' '+String(index+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')+'</div><div class="v41-guide-dots">'+list.map((_,i)=>'<i class="'+(i<=index?'on':'')+'"></i>').join('')+'</div><small>'+copy.spot+'</small><h2>'+s.title+'</h2><p>'+s.body+'</p>'+(last?'<label><input type="checkbox" data-v41-agree> <span>'+copy.agree+'</span></label>':'')+'<div class="v41-guide-actions">'+(index?'<button type="button" data-v41-back>'+copy.back+'</button>':'')+'<button type="button" class="primary" data-v41-next '+(last?'disabled':'')+'>'+ (last?copy.finish:copy.next) +'</button></div>'+(!replay?'<em>'+copy.required+'</em>':'')+'</aside>';
    const advance=h.querySelector('[data-v41-next]');h.querySelector('[data-v41-agree]')?.addEventListener('change',e=>advance.disabled=!e.target.checked);h.querySelector('[data-v41-back]')?.addEventListener('click',()=>{index--;openStep()});advance.addEventListener('click',()=>{if(last){try{localStorage.setItem(KEY,'1')}catch(e){}finish();window.v2go?.('home');return}index++;openStep()});
  }
  function wait(attempt=0){const s=steps[lang()][index],el=document.querySelector(s.sel);if(!el){if(attempt<24)return setTimeout(()=>wait(attempt+1),120);return}target=el;markDemo(s.route==='sizing'?'qg':s.route);target.classList.add('v41-guide-target');target.scrollIntoView({behavior:'auto',block:'center',inline:'center'});requestAnimationFrame(position)}
  function openStep(){clear();const s=steps[lang()][index];if(s.prepare)s.prepare();else window.v2go?.(s.route);paint();requestAnimationFrame(()=>requestAnimationFrame(wait))}
  const signedIn=()=>!!window.__v2?.ME;
  function authGate(){
    window.v2go?.('kb');
    setTimeout(()=>{const m=document.getElementById('kbAuthMsg');if(m)m.textContent=lang()==='en'?'Sign in or register with your invitation code first. The guide will begin after sign-in.':'请先登录，或用邀请码注册。登录后会自动开始教学。'},90);
  }
  function open(isReplay){
    if(host())return;
    if(!signedIn()){if(isReplay)authGate();return}
    replay=!!isReplay;
    /* An automatic walk-through is shown once per signed-in account on this
       browser. Closing it to start work must not make it return on every login. */
    if(!replay)try{localStorage.setItem(autoKey(),'1')}catch(e){}
    index=0;document.body.classList.add('v41-guide-active');const h=document.createElement('div');h.id='v41SpotlightGuide';document.body.appendChild(h);openStep()
  }
  window.startSpowerFirstRun=open;
  /* A short, non-blocking first visit explains why the customer board needs an
     account. The actual workflow guide remains authenticated-only. */
  const PRELOGIN='spower:prelogin-welcome:v1';
  function welcomeHost(){return document.getElementById('v41PreloginWelcome')}
  function closeWelcome(mark){if(mark)try{localStorage.setItem(PRELOGIN,'1')}catch(e){}welcomeHost()?.remove()}
  function renderWelcome(){
    const h=welcomeHost();if(!h)return;
    const en=lang()==='en';
    const t=en?{
      k:'SPOWER · GET STARTED',title:'Your workboard is ready when you are.',
      body:'Browse the tools freely. Sign in when you need customer records, live follow-up, team ownership and your guided workflow.',
      one:'Customer records & live follow-up',two:'Invitation-code registration for new team members',three:'A guided workflow after sign-in',
      later:'Explore first',go:'Sign in / use invitation code',note:'The first-use guide starts only after you have signed in.'
    }:{
      k:'SPOWER · 开始使用',title:'先认识工具；需要协作时再登录。',
      body:'你可以先自由查看工具。需要客户资料、实时跟进、团队负责人和操作教学时，再登录或使用邀请码注册。',
      one:'客户资料与实时跟进',two:'新人使用邀请码注册',three:'登录后才开始实操教学',
      later:'先看看工具',go:'登录／邀请码注册',note:'登录完成后，系统才会开始首次操作教学。'
    };
    h.innerHTML='<section class="v41-prelogin-card" role="dialog" aria-modal="false" aria-labelledby="v41PreloginTitle">'+
      '<button type="button" class="v41-prelogin-close" data-v41-close aria-label="'+(en?'Close':'关闭')+'">×</button>'+
      '<div class="v41-prelogin-kicker">'+t.k+'</div><h2 id="v41PreloginTitle">'+t.title+'</h2><p>'+t.body+'</p>'+
      '<ul><li>✓ '+t.one+'</li><li>✓ '+t.two+'</li><li>✓ '+t.three+'</li></ul>'+
      '<div class="v41-prelogin-actions"><button type="button" data-v41-later>'+t.later+'</button><button type="button" class="primary" data-v41-login>'+t.go+' <b>→</b></button></div><small>'+t.note+'</small></section>';
    h.querySelector('[data-v41-close]').onclick=()=>closeWelcome(true);
    h.querySelector('[data-v41-later]').onclick=()=>closeWelcome(true);
    h.querySelector('[data-v41-login]').onclick=()=>{closeWelcome(true);window.v2go?.('kb');setTimeout(()=>{document.getElementById('kbSwReg')?.click();const msg=document.getElementById('kbAuthMsg');if(msg)msg.textContent=lang()==='en'?'Sign in, or register with your invitation code. Your guided workflow starts after sign-in.':'请登录，或用邀请码注册。登录后会自动开始操作教学。';},100)};
  }
  function openWelcome(){
    if(signedIn()||welcomeHost())return;
    let seen=false;try{seen=localStorage.getItem(PRELOGIN)==='1'}catch(e){}
    if(seen)return;
    const h=document.createElement('div');h.id='v41PreloginWelcome';document.body.appendChild(h);renderWelcome();
  }
  window.openSpowerLoginWelcome=openWelcome;
  function boot(){
    let raf=0,autoTimer=0;
    const startAfterOpening=()=>{
      let done=false;try{done=localStorage.getItem(KEY)==='1'}catch(e){}
      let snoozed=false;try{snoozed=sessionStorage.getItem(SNOOZE)==='1'}catch(e){}
      let rulesDone=false;try{rulesDone=localStorage.getItem('spower:global-rules:v1')==='1'}catch(e){}
      if(!rulesDone){window.openSpowerGlobalRules?.();return}
      let alreadyPresented=false;try{alreadyPresented=localStorage.getItem(autoKey())==='1'}catch(e){}
      if(done||alreadyPresented||snoozed||host()||!signedIn()||autoTimer||location.hash!=='#home')return;
      const hero=document.querySelector('#v41Dashboard .v41-hero');
      if(!hero){setTimeout(startAfterOpening,180);return}
      /* Leave the opening animation and dashboard render unobstructed first. */
      autoTimer=setTimeout(()=>{autoTimer=0;let finished=false;try{finished=localStorage.getItem(KEY)==='1'}catch(e){}if(!finished&&signedIn()&&!host())open(false)},1800);
    };
    /* Let the opening artwork settle before first-use teaching starts. */
    setTimeout(()=>{startAfterOpening()},1600);
    window.addEventListener('spower-auth-change',startAfterOpening);
    document.addEventListener('pointerdown',e=>{if(host()&&!e.target.closest('#v41SpotlightGuide'))finish(true)},{capture:true});
    window.addEventListener('resize',position);
    window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;position()})},{capture:true,passive:true});
    const old=window.applyLang;if(typeof old==='function'&&!old.__v41SpotGuide){const next=function(){const result=old.apply(this,arguments);if(host())setTimeout(openStep,80);if(welcomeHost())renderWelcome();return result};next.__v41SpotGuide=true;window.applyLang=next;}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
