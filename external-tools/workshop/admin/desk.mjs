import releases from '/release-data.mjs';
const by=id=>document.getElementById(id),root=document.documentElement,editor=by('editor'),nav=by('deskNav');
const groups=[
 ['notice','公告与节日','Announcements','.notice-admin:not(.vote-admin,.feedback-admin)','M3 10v4h4l11 4V6L7 10H3Zm4 4 2 6h3l-2-5M21 10v4'],
 ['votes','投票与提案','Ideas & voting','.vote-admin','M4 19h16M6 15v-4m6 4V5m6 10V8'],
 ['feedback','意见反馈','Feedback','.feedback-admin','M4 4h16v12H9l-5 4Z M8 9h8m-8 3h5'],
 ['rates','分期费率','Instalment rates','#bank,#export','M5 19 19 5M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M19 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0'],
 ['share','分享链接','Share links','#shareLinks','M10 14l4-4M11 6l2-2a5 5 0 0 1 7 7l-3 3M13 18l-2 2a5 5 0 0 1-7-7l3-3'],
 ['system','系统维修与 AI','System & AI','#system-admin','M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z'],
 ['view','显示与重播','Display & replay',':scope > div','M4 10a8 8 0 1 1 2 8M4 4v6h6']
];
let active='notice';
// The test site has its own announcement and voting services, and shows sample feedback, so all three can be tried there.
const liveOnly=['rates',...(location.hostname==='workshop-beta.spower-tools.pages.dev'?[]:['notice','votes','feedback'])];
const en=()=>root.lang.startsWith('en');
function select(key,move){
 active=key;
 for(const node of editor.children)if(node.dataset.group)node.classList.toggle('desk-away',node.dataset.group!==key);
 for(const btn of nav.querySelectorAll('[data-tab]'))btn.setAttribute('aria-pressed',String(btn.dataset.tab===key));
 if(move){editor.scrollIntoView({block:'start'});if(innerWidth<761)nav.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}
}
function layout(){
 const labels=en()?2:1;
 const release=releases[0];
 by('homeLink').textContent=en()?'Tools centre':'工具中心';
 by('homeLink').href='../?lang='+(en()?'en':'zh');
 document.title='SPOWER · '+(en()?'Admin':'管理中心');
 by('title').textContent=en()?'Admin workspace':'管理中心';
 by('deskRelease').querySelector('summary').textContent=(en()?'Release notes':'更新说明')+' · '+release.version;
 by('deskRelease').querySelector('p').textContent=en()?'Announcements: one at a time, three languages, live preview, scheduling and a notice box for readers.':'公告重新做过：每条分开发布、三种语言、边写边预览、可以排期，同事有公告箱可以回看。';
 if(editor.hidden){active='notice';if(by('deskLimited'))by('deskLimited').hidden=true;return}
 const logout=by('logout');
 if(logout.parentElement!==nav)nav.append(logout);
 const limited='adminLimited' in root.dataset;let hint=by('deskLimited');
 if(!hint){hint=document.createElement('p');hint.id='deskLimited';by('scope').after(hint)}
 hint.hidden=!limited;const live=location.hostname==='spower-tools.pages.dev';
 hint.textContent=live?(en()?'Notices, voting, feedback and rates cannot be reached right now. Sign in again later. System tools still work.':'公告、投票、意见和费率暂时连不上，请稍后重新登录。系统功能照常可用。'):(en()?'This is a test address. Items marked ↗ open the live admin.':'这里是测试网址。带 ↗ 的功能会打开正式网址的后台。');
 if(limited&&liveOnly.includes(active))active='system';
 for(const [key,zh,eng,selector,path] of groups){
  const nodes=[...editor.querySelectorAll(selector)].map(el=>{while(el.parentElement!==editor)el=el.parentElement;return el});
  if(!nodes.length)continue;
  for(const n of nodes)n.dataset.group=key;
  let btn=nav.querySelector('[data-tab="'+key+'"]');
  // Not reachable from here: keep the item in view and send people to where it works.
  const away=limited&&location.hostname!=='spower-tools.pages.dev'&&liveOnly.includes(key);
  if(btn&&(btn.dataset.away==='1')!==away){btn.remove();btn=null}
  if(limited&&!away&&liveOnly.includes(key)){btn?.remove();continue}
  if(away){
   if(!btn){btn=document.createElement('button');btn.type='button';btn.dataset.tab=key;btn.dataset.away='1';
    btn.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg><span></span>';
    btn.onclick=()=>window.open('https://spower-tools.pages.dev/admin/','_blank','noopener');nav.insertBefore(btn,logout)}
   btn.lastChild.textContent=(labels===2?eng:zh)+' ↗';btn.title=en()?'Opens the live site':'到正式网址打开';continue;
  }
  if(!btn){
    btn=document.createElement('button');btn.type='button';btn.dataset.tab=key;
    btn.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg><span></span>';
    btn.onclick=()=>select(key,true);nav.insertBefore(btn,logout)
  }
  btn.lastChild.textContent=labels===2?eng:zh;
 }
 const table=by('rows').closest('table');
 if(!table.parentElement.classList.contains('rate-scroll')){const wrap=document.createElement('div');wrap.className='rate-scroll';table.before(wrap);wrap.append(table)}
 if(!nav.querySelector('[data-tab="'+active+'"]'))active=nav.querySelector('[data-tab]')?.dataset.tab;
 select(active,false)
}
new MutationObserver(layout).observe(root,{attributes:true,attributeFilter:['lang']});
new MutationObserver(layout).observe(editor,{attributes:true,attributeFilter:['hidden'],childList:true});
layout();
