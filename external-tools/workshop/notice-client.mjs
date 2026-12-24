/* Reads the published notices and decides which one to show, where and how often.
   Home: one bar at most. The rest wait in the notice box behind the bell. Inside a tool only important ones speak up, in a small card under the bell.
   "Please read" opens once as a window and is done when "Got it" is pressed. A read notice is remembered on this device by id and revision. */
import {CSS,ICON,dress,drawBar,drawItem,drawMust,drawPop,glide,levelOf,make,say} from './notices/view.mjs?v=2';
const LIVE='https://spower-announcements.weiqianchan33.workers.dev',TEST='https://spower-announcements-beta.weiqianchan33.workers.dev';
export const NOTICE_API=location.hostname==='workshop-beta.spower-tools.pages.dev'?TEST:LIVE;
export const noticeCSS=CSS;
export const language=()=>{const c=(document.documentElement.dataset.locale||document.documentElement.lang||'zh').toLowerCase().split('-')[0];return c==='ms'||c==='en'?c:'zh'};
const KEY='spower-notice-dismiss:',memory=new Map();
export const isRead=n=>{const v=memory.get(n.id);if(v===n.revision)return true;try{return localStorage.getItem(KEY+n.id)===String(n.revision)}catch{return false}};
const setRead=n=>{memory.set(n.id,n.revision);try{localStorage.setItem(KEY+n.id,String(n.revision))}catch{}};
/* Kept for the pages that place a single notice themselves. */
export function mountNotices(host,{onDismiss=()=>{}}={}){const root=host.shadowRoot||host.attachShadow({mode:'open'});dress(root);let list=[];const draw=()=>{const n=list.find(x=>!isRead(x));root.replaceChildren();host.hidden=!n;if(n)root.append(drawBar(n,{lang:language(),open:()=>{},close:()=>{setRead(n);draw();onDismiss(n)}}))};const o=new MutationObserver(draw);o.observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-locale']});return{set(v){list=Array.isArray(v)?v:[];draw()},destroy(){o.disconnect();host.remove()}}}

function boot(){
 if(document.querySelector('spower-notices'))return;
 if(parent!==window)try{if(parent.document.querySelector('spower-notices'))return}catch{}
 const path=location.pathname,own=path.includes('instalment')?'credit':path.includes('/roi')?'roi':path.includes('agreement')?'ag':path.includes('quotation')?'quotation':path.includes('factory-energy')?'factory':path.includes('energy-studio')?'energy':'centre',shell=own==='centre';
 const host=document.createElement('spower-notices'),float=document.createElement('spower-notice-box'),root=host.attachShadow({mode:'open'}),over=float.attachShadow({mode:'open'}),bar=make('div'),layer=make('div');dress(root);dress(over);root.append(bar);over.append(layer);host.hidden=true;
 for(const id of ['vnote','release-compact']){const mark=make('i');mark.id=id;mark.hidden=true;root.append(mark)} // older pages add their own bar styles unless these are here
 const header=document.querySelector('main>header')||document.querySelector('header');header?header.after(host):(document.querySelector('main')||document.body).prepend(host);document.body.append(float);
 const page=document.createElement('style');page.textContent=`html.notice-on #soft-login-invite{display:none!important}#notice-bell{position:relative;width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:14px;border:1px solid #ffffff2b;background:#ffffff0f;color:#f3e3bf;cursor:pointer;padding:0}#notice-bell:focus-visible{outline:3px solid #ffd98a;outline-offset:2px}#notice-bell i{position:absolute;top:-5px;right:-5px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ffcf73;color:#2a1b04;font:700 12px/20px system-ui;text-align:center;font-style:normal}#notice-bell i[hidden]{display:none}#notice-bell.ring svg{animation:notice-ring 1s ease 2;transform-origin:50% 10%}@keyframes notice-ring{20%{transform:rotate(14deg)}45%{transform:rotate(-11deg)}70%{transform:rotate(6deg)}}@media(prefers-reduced-motion:reduce){#notice-bell svg{animation:none!important}}@media print{#notice-bell,spower-notice-box{display:none!important}}`;if(shell)document.head.append(page);
 let now=[],past=[],offset=0,good=0,busy=false,tray=null,must=null,pop=null,bell=null,shownBar='',shownPop='',known=null,quiet=false;
 try{quiet=sessionStorage.getItem('spower-notice-quiet')==='1'}catch{}
 const clock=()=>Date.now()+offset,/* the address knows the tool before the page has opened it */place=()=>{if(!shell)return own;const h=/^#(quotation|credit|roi|ag)\b/.exec(location.hash);return h?h[1]:document.body.classList.contains('workspace-active')&&document.body.dataset.activeTool||'centre'};
 const live=()=>now.filter(n=>Date.parse(n.startAt)<=clock()&&clock()<Date.parse(n.endAt)),here=n=>!n.targets||n.targets.includes(place()),fresh=()=>live().filter(n=>!isRead(n));
 function read(n){setRead(n);draw()}
 function openTray(first){
  if(tray)return;pop?.remove();pop=null;shownPop='';const lang=language(),unread=fresh(),newIds=new Set(unread.map(n=>n.id));tray=make('dialog','tray');const head=make('header'),x=make('button','x'),list=make('div','list'),foot=make('footer'),all=make('button','btn',say('all',lang));
  tray.setAttribute('aria-label',say('box',lang));x.innerHTML=ICON.x;x.setAttribute('aria-label',say('close',lang));x.onclick=()=>tray.close();head.append(make('h2','',say('box',lang)),x);
  const part=(title,items,opt)=>{if(!items.length)return;list.append(make('h3','',title));for(const n of items)list.append(drawItem(n,{lang,open:first?.id===n.id,onread:(n,d)=>{if(!opt.past)setRead(n);d.classList.remove('new');d.classList.add('old');sync()},go:()=>tray?.close(),...opt}))};
  part(say('unread',lang),unread,{fresh:true});part(say('read',lang),live().filter(n=>!newIds.has(n.id)),{});part(say('past',lang),past,{past:true});
  if(!list.children.length)list.append(make('p','empty',say(good?'none':'offline',lang)));
  all.onclick=()=>{fresh().forEach(setRead);list.querySelectorAll('.item.new').forEach(d=>d.classList.replace('new','old'));sync()};
  const sync=()=>{foot.hidden=!fresh().length;badge()};foot.append(all);tray.append(head,list,foot);over.append(tray);glide(tray,head);tray.onclick=e=>{if(e.target===tray&&(e.clientX||e.clientY)){const r=tray.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top)tray.close()}};tray.onclose=()=>{tray.remove();tray=null;draw();bell?.focus({preventScroll:true})};tray.showModal();sync();if(first)list.querySelector('.item[open]')?.scrollIntoView({block:'nearest'})}
 function badge(){if(!bell)return;const n=fresh().length,i=bell.querySelector('i'),lang=language();i.hidden=!n;i.textContent=n>9?'9+':n;bell.setAttribute('aria-label',say('box',lang)+(n?' · '+say('newCount',lang,n):''));bell.title=say('box',lang)}
 function ring(){if(bell)return;const slot=document.getElementById('vactions');if(!slot)return;bell=document.createElement('button');bell.type='button';bell.id='notice-bell';bell.innerHTML=ICON.bell+'<i hidden></i>';bell.setAttribute('aria-haspopup','dialog');bell.onclick=()=>openTray();slot.prepend(bell);badge()}
 /* A window may open only when nothing else has the screen and nobody is typing. */
 const calm=()=>{const e=document.activeElement;return !document.hidden&&!document.querySelector('dialog[open]')&&!over.querySelector('dialog[open]')&&!/brand-opening-active|ny-wait|ny-playing|workshop-refreshing/.test(document.documentElement.className)&&!(e?.matches?.('input,textarea,select,[contenteditable=true]')&&e.value)};
 function draw(){
  ring();badge();if(tray)return;const lang=language(),list=fresh().filter(here),home=place()==='centre';
  const window_=home?list.find(n=>levelOf(n)==='must'):null;
  if(window_&&!must&&calm()){must=drawMust(window_,{lang,more:list.filter(n=>levelOf(n)==='must').length-1,done:n=>{const d=must;d.onclose=()=>{d.remove();must=null;read(n)};d.close()}});over.append(must);must.showModal()}
  const inline=shell?home:true,top=inline?list.find(n=>levelOf(n)!=='must'&&(levelOf(n)==='important'||!quiet)):null,more=top?fresh().length-1:0,sign=top?[top.id,top.revision,more,lang].join():'';
  if(sign!==shownBar){shownBar=sign;bar.replaceChildren();host.hidden=!top;document.documentElement.classList.toggle('notice-on',!!top);if(top)bar.append(drawBar(top,{lang,more,open:openTray,close:n=>{if(levelOf(n)==='normal'){quiet=true;try{sessionStorage.setItem('spower-notice-quiet','1')}catch{}}read(n)}}));document.dispatchEvent(new CustomEvent('spower-active-notice',{detail:{id:top?.id||null}}))}
  const loud=(shell?!home:true)?list.find(n=>levelOf(n)==='must'||shell&&levelOf(n)==='important'):null,mark=loud?[loud.id,loud.revision,lang,!!bell].join():'';
  if(mark!==shownPop){shownPop=mark;pop?.remove();pop=null;if(loud){pop=drawPop(loud,{lang,low:!bell,done:read});const t=document.getElementById('vtop')?.getBoundingClientRect();pop.style.setProperty('--under',(t?.height?t.bottom:60)+10+'px');layer.append(pop)}}}
 const fit=()=>bar.classList.toggle('narrow',host.clientWidth>0&&host.clientWidth<600);new ResizeObserver(fit).observe(host);
 async function load(){if(busy||document.hidden)return;busy=true;try{const r=await fetch(NOTICE_API+'/v2/public',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)throw 0;const d=await r.json();if(d.schemaVersion!==2||!Array.isArray(d.notices))throw 0;offset=Date.parse(d.serverTime)-Date.now();now=d.notices;past=d.past||[];good=Date.now();const ids=fresh().map(n=>n.id+':'+n.revision);if(known&&ids.some(i=>!known.has(i))){bell?.classList.remove('ring');void bell?.offsetWidth;bell?.classList.add('ring')}known=new Set([...(known||[]),...ids]);try{localStorage.setItem('spower-notice-quick',JSON.stringify({now,past}))}catch{}}catch{/* what was read before stays until its own end time */}finally{busy=false;draw()}}
 try{const q=JSON.parse(localStorage.getItem('spower-notice-quick'));if(q){now=q.now;past=q.past}}catch{}
 window.SpowerNotices={open:openTray};draw();void load();setInterval(load,120000);setInterval(draw,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-good>30000)void load()});addEventListener('hashchange',()=>setTimeout(draw,60));
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-locale']});new MutationObserver(draw).observe(document.body,{attributes:true,attributeFilter:['class','data-active-tool']});
 if(shell&&!bell){const wait=new MutationObserver(()=>{ring();if(bell){wait.disconnect();draw()}});wait.observe(document.body,{childList:true,subtree:true})}
}
if(!new URLSearchParams(import.meta.url.split('?')[1]||'').has('library'))document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot,{once:true}):boot();
