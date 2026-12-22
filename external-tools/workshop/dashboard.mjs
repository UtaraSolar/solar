const $=s=>document.querySelector(s),html=document.documentElement,main=$('body>main'),bar=$('.workspace-header')
if (!main || !bar?.querySelector('div') || !$('#my-account') || !main.querySelector('.hero') || !$('#tool-library .grid') || !$('.library-search')) throw new Error('Workshop dashboard prerequisites unavailable');
const draw=(path)=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
const icons={home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',card:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20M6 15h4',roi:'M3 3v18h18M7 15l5-5 3 3 6-8M16 5h5v5',quotation:'M4 3h16v19l-4-2-4 2-4-2-4 2ZM8 8h8M8 12h5M8 16h3',ag:'M11 21H5q-2 0-2-2V5q0-2 2-2h10v4M7 8h4M7 12h2M11 20l1-4L20 8l3 3-8 8z',snapdoc:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m0-4h18M8 8h8M8 16h6',energy:'M14 2L3 14h8l-1 8 11-12h-8Z',vote:'M3 16h4v5H3zM10 4h4v17h-4zM17 10h4v11h-4z',feedback:'M3 20V6q0-3 3-3h12q3 0 3 3v9q0 3-3 3H7l-4 3zM8 9h8m-8 4h5',person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',out:'M6 18 18 6M7 6h11v11',arrow:'M4 12h16m-7-7 7 7-7 7'}
const items={
 quotation:['太阳能报价','Quotation','从电费生成方案与 PDF','Create proposals and PDFs','#ff7979'],
 card:['信用卡分期','Instalments','比较银行方案与月供','Compare monthly payments','#77c5ff'],
 roi:['投资回报','ROI forecast','预测节省金额与回本周期','Project savings and payback','#66e2be'],
 ag:['协议生成器','Agreements','准备协议、签名与文件','Prepare and sign agreements','#b8a0ff'],
 energy:['能源模拟','Energy Studio','模拟住家与工厂用电','Model home and factory usage','#ffbf67'],
 snapdoc:['文件扫描','SnapDoc AI','扫描并整理文件','Scan and organize documents','#83dce8']}
const t=window.myText
const label=(id)=>id==='ag'?({ms:'AG · Perjanjian',en:'AG · Agreements',zh:'协议生成器'})[html.dataset.locale]||'AG':id==='home'?t('工作台','Home'):t(...items[id])
const rail=document.createElement('nav')
rail.id='vrail'
rail.innerHTML='<a class="word" href="/" aria-label="SPOWER"><span class="word-art"><img src="/spower-official-logo-transparent.png" alt="" width="1920" height="1917"></span></a><small>WORKSPACE</small>'+['home','quotation','card','roi','ag'].map((id,i)=>'<a href="'+['/','/quotation/workbench','/instalment/','/roi/','/#ag'][i]+'" data-quick-tool="'+(id==='card'?'credit':id)+'">'+draw(icons[id])+'<span></span></a>').join('')+'<div class="vspace"></div><button id="vvote">'+draw(icons.vote)+'<span></span></button><button id="vfeedback">'+draw(icons.feedback)+'<span></span></button><small>SPOWER　3.0</small>'
document.body.append(rail)
const top=document.createElement('div');top.id='vtop'
top.innerHTML='<a class="word" href="/" aria-label="SPOWER"><span class="word-art"><img src="/spower-official-logo-transparent.png" alt="" width="1920" height="1917"></span></a><div id="vcrumb"></div><div id="vactions"></div>'
document.body.prepend(top)
const lang=bar.querySelector('div'),account=$('#my-account')
const choice=document.createElement('select');choice.id='vlang';choice.setAttribute('aria-label','语言 / Language');choice.innerHTML='<option value="zh">中文</option><option value="en">English</option><option value="ms">Bahasa Melayu</option>'
choice.onchange=()=>{lang.querySelector('[data-work-lang="'+choice.value+'"]').click();document.dispatchEvent(new CustomEvent('v-language',{detail:choice.value}))}
$('#vactions').append(choice,account)
$('#vfeedback').onclick=()=>$('.workspace-header .feedback-entry')?.click()
$('#vvote').onclick=()=>{rail.querySelector('a[data-quick-tool]').click();setTimeout(()=>$('#update-vote')?.scrollIntoView({block:'center',behavior:'smooth'}),350)}
const hero=$('main .hero'),scene=document.createElement('section')
scene.id='vscene'
scene.innerHTML='<div class="scenery"></div><canvas aria-hidden="true"></canvas><div class="vcopy"><div id="vdate"></div><h1 id="vtitle"></h1></div><button id="vgift" hidden><img src="/notice-mochi.webp" alt="">Mochi ✧</button>'
hero.id='vjoy';hero.before(scene);$('.vcopy').append($('.library-search'))
const gift=$('#vgift')
function gifts(){gift.hidden=!$('#mochi-gifts')}
new MutationObserver(gifts).observe(hero,{childList:true});gifts()
gift.onclick=()=>{hero.classList.toggle('show-gift');gift.setAttribute('aria-expanded',hero.classList.contains('show-gift'))}
const lib=$('#tool-library'),grid=lib.querySelector('.grid')
grid.className='vgrid';grid.id='vgrid'
const cards=[...grid.children]
for(const card of cards){
 const a=card.querySelector('a[data-tool]'),id=a.dataset.tool,pin=card.querySelector('.tool-pin')
 card.className='vc v-'+id;card.style.setProperty('--tone',items[id][4])
 card.dataset.vid=id
 const content=document.createElement('div');content.className='vdetail'
 content.innerHTML='<div class="vicon">'+draw(icons[id])+'</div><strong></strong><div class="vdesc"></div><div class="vgo"><span></span>'+draw(icons[['energy','snapdoc'].includes(id)?'out':'arrow'])+'</div>'
 a.className='vlink'
 card.append(content,a,pin)
}
const foot=$('.updates')
if(foot){const details=document.createElement('details');details.id='vrel';details.innerHTML='<summary>3.0　·　更新说明 / Updates</summary><p>统一工作台、报价、分期与投资回报的导航和界面。支持 Google 登录同步语言与收藏。<br>Unified navigation and tool layouts. Sync favorites and language with Google.</p>';foot.before(details);details.append(foot)}
function setPair(node,zh,en){
 if(html.dataset.locale!=='both'){node.textContent=t(zh,en);return}
 const sep=document.createElement('span'),translation=document.createElement('span')
 sep.className='pair-sep';sep.textContent=' · '
 translation.lang='en';translation.className='pair-en';translation.textContent=en
 node.replaceChildren(zh,sep,translation)
}
function paint(){
 choice.value=html.dataset.locale||'zh'
 document.title=t('SPOWER · 销售工作台','SPOWER · '+t('销售工作台','Sales workspace'))
 rail.querySelector('small').textContent=choice.value==='ms'?'RUANG KERJA':t('工作区','WORKSPACE')
 const rel=$('#vrel');if(rel){rel.querySelector('summary').textContent='3.0 · '+(choice.value==='ms'?'Kemas kini':t('更新说明','Updates'));rel.querySelector('p').textContent=choice.value==='ms'?'Sebut harga, pulangan, ansuran dan perjanjian dalam satu ruang kerja. Lawatan 3D dan Bahasa Melayu kini tersedia.':t('报价、回本、分期和协议都在同一个工作台。新增 3D 导览和马来文。','Quotes, payback, instalments and agreements in one workspace. New 3D tour and Malay.')}
 for(const card of cards){const ext=['energy','snapdoc'].includes(card.dataset.vid);card.querySelector('.vlink').setAttribute('aria-label',label(card.dataset.vid)+' · '+(ext?t('独立打开','Open separately'):t('进入工具','Open tool')))}
 
 const current=document.body.dataset.activeTool||'home',key=current==='credit'?'card':current
 document.querySelectorAll('#vrail [data-quick-tool]').forEach(a=>{let k=a.dataset.quickTool;a.querySelector('span').textContent=label(k==='credit'?'card':k);a.setAttribute('aria-current',k===current?'page':'false')})
 $('#vcrumb').textContent=label(key)+(choice.value==='ms'&&['roi','card','ag'].includes(key)?' (English)':'')
 $('#vfeedback span').textContent=t('意见反馈','Feedback')
 $('#vvote span').textContent=t('下一版，你来选','Vote for updates')
 $('#vtitle').textContent=t('销售工作台','Sales workspace')
 $('#vdate').textContent=new Intl.DateTimeFormat(html.dataset.locale==='ms'?'ms-MY':html.dataset.locale==='en'?'en-GB':'zh-CN',{month:'long',day:'numeric',weekday:'long',timeZone:'Asia/Kuala_Lumpur'}).format(new Date())
 for(const c of cards){let k=c.dataset.vid,d=items[k];if(k==='ag'){c.querySelector('strong').textContent=label(k);c.querySelector('.vdesc').textContent=({zh:'生成 Word 与 PDF 协议',en:'Word and PDF agreements',ms:'Perjanjian Word dan PDF'})[choice.value];c.querySelector('.vgo span').textContent=choice.value==='ms'?'Buka (EN)':t('进入工具','Open tool');continue}setPair(c.querySelector('.vdetail strong'),d[0],d[1]);setPair(c.querySelector('.vdesc'),d[2],d[3]);c.querySelector('.vgo span').textContent=choice.value==='ms'&&k!=='quotation'?'Buka (EN)':['energy','snapdoc'].includes(k)?t('独立打开','Open separately'):t('进入工具','Open tool')}
}
paint()
html.dataset.workshopReady='1'
new MutationObserver(paint).observe(html,{attributes:true,attributeFilter:['data-locale']})
new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['data-active-tool']})
const motion=matchMedia('(prefers-reduced-motion:reduce)')
function bringIn(){if(!motion.matches)cards.filter(c=>!c.hidden).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:270,delay:i*35,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}))}
bringIn()
$('.library-tabs').addEventListener('click',bringIn)
grid.addEventListener('click',e=>{const pin=e.target.closest('.tool-pin');if(pin&&!motion.matches)pin.animate([{transform:'scale(.78)'},{transform:'scale(1.22)'},{transform:'none'}],{duration:260})})
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){e.preventDefault();if(main.hidden)rail.querySelector('[data-quick-tool]').click();setTimeout(()=>$('.vcopy input').focus(),180)}})
import {mountSky} from './polish3.mjs?v=welcome-logo-1';mountSky(scene);
function decorate(doc){
 const host=doc.querySelector('spower-notices')?.shadowRoot
 if(!host||host.querySelector('#vnote'))return false
 const style=doc.createElement('style');style.id='vnote'
 style.textContent=`
 :host{width:100%;margin:8px auto 16px}
 .bar{background:#1c1e25!important;color:white;border:1px solid #ffffff15!important;border-radius:15px!important;padding:7px 12px!important;box-shadow:none!important;gap:8px}
 .important .bar{border-color:#ff77788c!important}
 .tag,.summary{display:none!important}
 .title{font-size:14px!important;line-height:1.5}
 .details,.close{min-height:42px!important;font-size:13px!important;color:#f4ebec}
 .details{border-color:#ffffff30}.close{font-size:20px!important}
 .icon,.paw,.paw img{max-height:36px!important;object-fit:contain}
 .is-open .bar{border-radius:15px 15px 0 0!important}
 .expanded{background:#1c1e25;border-color:#ffffff15}
 @media(max-width:600px){.bar{grid-template-columns:minmax(0,1fr) auto 32px;gap:4px;padding:6px 8px 6px 12px!important}
 .icon{display:none}.text{grid-column:1}.title{font-size:13px!important;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
 .details,.close{grid-row:1;align-self:center}.details{padding:4px 7px}.close{grid-column:3}}
 `
 host.append(style);return true
}
function compact(doc){
 if(!doc||decorate(doc))return
 const mo=new MutationObserver(()=>{if(decorate(doc))mo.disconnect()})
 mo.observe(doc.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),12000)
}
compact(document)
function child(f){try{compact(f.contentDocument)}catch{}}
document.querySelectorAll('.workspace-host iframe').forEach(child)
document.addEventListener('load',e=>{if(e.target.matches?.('.workspace-host iframe'))child(e.target)},true)

for(const card of document.querySelectorAll('#vgrid .vc')){
 const animate=()=>card.classList.add('play')
 card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')animate()})
 card.addEventListener('pointerdown',animate)
 card.addEventListener('focusin',animate)
 for(const event of ['animationend','animationcancel','pointerleave','focusout'])card.addEventListener(event,()=>card.classList.remove('play'))
}


// Local-only motion companion: decorative, no data, no tool iframe access.
if(['https://spower-tools.pages.dev','https://workshop-beta.spower-tools.pages.dev'].includes(location.origin))(()=>{
 const root=document.documentElement, body=document.body;root.dataset.betaSolarMotion="1";
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const area=()=>document.getElementById('vgrid');
 let frame=0, last=null, node=null, sweep=null;
 function reset(){if(node)node.removeAttribute('data-solar-hover');node=null;last=null;}
 function update(){frame=0;if(!last||!node)return;const b=node.getBoundingClientRect();
 node.style.setProperty('--solar-x',Math.round(last.clientX-b.x)+'px');node.style.setProperty('--solar-y',Math.round(last.clientY-b.y)+'px');}
 area()?.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches||e.pointerType!=='mouse')return;
 const card=e.target.closest('.vc');if(!card){reset();return;}if(card!==node){reset();node=card;node.dataset.solarHover='1';}last=e;if(!frame)frame=requestAnimationFrame(update);},{passive:true});
 area()?.addEventListener('pointerleave',reset);
 const selector='#vgrid .vc a.vlink,#vgrid .tool-pin,#vrail a[data-quick-tool],.app-tabbar a[data-mobile-tool]';
 function pulse(host,x,y){
 if(reduced.matches||!host)return;const rect=host.getBoundingClientRect();
 host.querySelector(':scope > .solar-pulse')?.remove();
 const p=document.createElement('span');p.setAttribute('aria-hidden','true');p.className='solar-pulse';
 p.style.left=(x-rect.left)+'px';p.style.top=(y-rect.top)+'px';host.append(p);
 p.addEventListener('animationend',()=>p.remove(),{once:true});setTimeout(()=>p.remove(),500);
 }
 body.addEventListener('pointerdown',e=>{if(!e.isTrusted||e.pointerType==='touch'||e.button!==0||e.isPrimary===false)return;const control=e.target.closest(selector);if(control)pulse(control.closest('.vc')||control,e.clientX,e.clientY);},{passive:true});
 body.addEventListener('touchstart',e=>{if(!e.isTrusted||e.touches.length!==1)return;const t=e.touches[0],control=e.target.closest(selector+',#vgrid .vc');if(control)pulse(control.closest('.vc')||control,t.clientX,t.clientY);},{passive:true});
 let active=body.dataset.activeTool||'home';
 new MutationObserver(()=>{
 const next=body.dataset.activeTool||'home';if(next===active)return;active=next;reset();
 sweep?.remove();if(reduced.matches)return;
 sweep=document.createElement('span');sweep.className='solar-route-sweep';sweep.setAttribute('aria-hidden','true');body.append(sweep);
 const target=sweep;target.addEventListener('animationend',()=>target.remove(),{once:true});setTimeout(()=>target.remove(),550);
 }).observe(body,{attributes:true,attributeFilter:['data-active-tool']});
 reduced.addEventListener('change',()=>{if(reduced.matches){reset();sweep?.remove();document.querySelectorAll('.solar-pulse').forEach(p=>p.remove());}});
})();

// v2026-12-21 Claude: say what the Mochi button does.
{
 const gift=document.getElementById('vgift');
 const narrow=matchMedia('(max-width:600px)');
 const caption=()=>{
  if(!gift)return;
  const l=document.documentElement.dataset.locale||'zh';
  const full=l==='ms'?'Ucapan Mochi':l==='en'?'Mochi wishes':l==='both'?'Mochi 送祝福 · Wishes':'Mochi 送祝福';
  // Phones keep the short label so the pill does not cover the search box.
  const text=narrow.matches?'Mochi ✧':full+' ✧';
  const node=[...gift.childNodes].find(n=>n.nodeType===3);
  if(node&&node.textContent!==text)node.textContent=text;
  gift.setAttribute('aria-label',full);gift.title=full;
 };
 narrow.addEventListener('change',caption);
 new MutationObserver(caption).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale','lang']});
 caption();
}

// v2026-12-21 Claude: every quotation entry falls back to the same workbench the centre
// opens (home.js still points the shared card at the old internal tool).
{
 const sel='[data-tool=quotation],[data-quick-tool=quotation],[data-shell-page=quotation],[data-mobile-tool=quotation]';
 let queued=false;
 const repoint=()=>{
  queued=false;
  const l=document.documentElement.dataset.locale;
  const href=location.origin+'/quotation/workbench?lang='+(['en','ms'].includes(l)?l:'zh');
  for(const a of document.querySelectorAll(sel))if(a.href&&a.href!==href)a.href=href;
 };
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(repoint)}};
 new MutationObserver(queue).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale','lang']});
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
 repoint();
}
