const nav=document.querySelector('.standalone-nav');
const back=document.createElement('button'),open=document.createElement('a'),joy=document.createElement('button');
back.className='q-back';open.className='q-out';joy.className='q-joy';
open.target='_blank';open.rel='noopener noreferrer';
back.onclick=()=>{if(parent===window)location.assign('/');else parent.postMessage({type:'spower-workspace-navigate',tool:'home'},location.origin)};
const more=document.createElement('button');
more.className='q-more';more.setAttribute('aria-expanded','false');
more.onclick=()=>more.setAttribute('aria-expanded',String(nav.classList.toggle('expanded')));
document.addEventListener('click',e=>{if(nav.classList.contains('expanded')&&!e.target.closest('.q-more')){nav.classList.remove('expanded');more.setAttribute('aria-expanded','false')}});
nav.append(more);
function sync(){
 const bm=document.documentElement.lang==='ms';const en=bm||document.documentElement.lang.startsWith('en');
 more.textContent=bm?'Lagi':en?'More':'更多';
 back.textContent=bm?'‹ Utama':en?'‹ Tools':'‹ 工具中心';
 open.textContent=bm?'Buka berasingan ↗':en?'Open separately ↗':'独立打开 ↗';
 open.href=location.origin+'/quotation/workbench?lang='+(bm?'ms':en?'en':'zh');open.hidden=parent===window;
 joy.textContent=bm?'Ucapan Mochi ✧':en?'Mochi wishes ✧':'Mochi 送祝福 ✧';
 joy.hidden=!document.querySelector('.season-controls')?.shadowRoot?.querySelector('nav button');
}
joy.onclick=()=>document.querySelector('.season-controls')?.shadowRoot?.querySelector('nav button')?.click();
nav.prepend(back);nav.append(joy,open);sync();
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
new MutationObserver(sync).observe(document.body,{childList:true});

if(parent!==window){
 document.documentElement.classList.add('in-centre');
 addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent)return;
  if(e.data?.type==='spower-workspace-top')scrollTo(0,0);
  if(e.data?.type==='spower-workspace-language'&&['zh','en','ms'].includes(e.data.lang)&&!document.documentElement.lang.startsWith(e.data.lang))nav.querySelector('[data-ui-language='+e.data.lang+']')?.click();
 });
}
const tabs=document.querySelector('.top-tabs');
const measure=()=>{
 const root=document.documentElement;
 root.style.setProperty('--bar-h',nav.offsetHeight+'px');
 root.style.setProperty('--tabs-h',tabs.offsetHeight+'px');
};
const observer=new ResizeObserver(measure);
observer.observe(nav);observer.observe(tabs);measure();


function quickBill(){
 const panel=document.querySelector('#quote-app .workspace>.hero-panel .hero-copy');
 if(!panel||!document.getElementById('bill'))return;
 let jump=panel.querySelector('.bill-jump');
 if(!jump){
  jump=document.createElement('button');jump.type='button';jump.className='bill-jump';
  jump.onclick=()=>{const bill=document.getElementById('bill');if(!bill)return;bill.focus({preventScroll:true});bill.scrollIntoView({block:'center',behavior:'instant'});bill.select()};
  panel.querySelector('h1')?.after(jump);
 }
 const caption=document.documentElement.lang==="ms"?"Masukkan bil ↓":document.documentElement.lang.startsWith('en')?'Enter bill ↓':'填写电费 ↓';
 if(jump.dataset.caption!==caption){jump.dataset.caption=caption;jump.textContent=caption;}
}
new MutationObserver(quickBill).observe(document.getElementById('quote-app'),{childList:true,subtree:true});
new MutationObserver(quickBill).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
quickBill();

import {installQuoteParameterBackup} from './backup-migration.mjs'; installQuoteParameterBackup(nav);
// Private quotation history: exact Beta read only, no browser saves or cloud writes.
import {mountPrivateQuoteHistory} from './workshop-private-history.mjs?v=quote-dialog-a2a-r1';
mountPrivateQuoteHistory({prepareLive:()=>import('./quote-live-firebase.mjs?v=201').then(x=>x.prepareQuoteLive())});

// v2026-12-21 Claude: neutral backup button and confirmed-amount notice.
// Appended block only; the calculation app and its strings are untouched.
{
 const backup=[...nav.querySelectorAll('button')].find(b=>/^(备份本机报价|Back up quote inputs|Sandarkan sebut harga)/.test(b.textContent));
 backup?.classList.add('q-backup');
 const trimmed={
  'Beta 验收中：原站版仍有金额差异待核实；Excel 版的低电费会显示无法计算。':'Excel 版的低电费会显示无法计算。',
  'Beta: some reference-version amounts remain unverified. Excel versions show unavailable results for unsupported low bills.':'Excel versions show unavailable results for unsupported low bills.'
 };
 const tidy=()=>{
  for(const p of document.querySelectorAll('#quote-app p')){
   const next=trimmed[p.textContent.trim()];
   if(next&&p.textContent!==next)p.textContent=next;
  }
 };
 new MutationObserver(tidy).observe(document.getElementById('quote-app'),{childList:true,subtree:true,characterData:true});
 tidy();
}

// v2026-12-21 Claude: the 更多 menu closes after a choice or a tap outside it.
{
 const close=()=>{if(nav.classList.contains('expanded')){nav.classList.remove('expanded');more.setAttribute('aria-expanded','false')}};
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 nav.addEventListener('click',e=>{if(e.target.closest('.q-out,.q-backup,.q-joy'))setTimeout(close,0)});
}

// Take one calculated plan to payback, instalments or the agreement.
if(parent!==window)import('./carry-buttons.mjs?v=1').catch(()=>{});
