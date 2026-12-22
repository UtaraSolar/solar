const root = document.documentElement;
const hero = document.querySelector('main .hero');
const grid = document.querySelector('main > .grid');
const support = document.querySelector('#support-tools')?.parentElement;
const rank=['quotation','card','roi','ag','energy','snapdoc'];const cards = [...document.querySelectorAll('main .grid .card')].sort((a,b)=>rank.indexOf(a.querySelector('[data-tool]').dataset.tool)-rank.indexOf(b.querySelector('[data-tool]').dataset.tool));
const t = window.myText;
const library = document.createElement('section');
library.className = 'tool-library';
library.id = 'tool-library';
library.innerHTML = '<label class="library-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" autocomplete="off"></label><div class="library-tabs" role="group"><button data-view="all"></button><button data-view="fav"></button><button data-view="recent"></button></div><p class="library-empty" role="status" hidden></p>';
grid.before(library);
if (support) { support.querySelectorAll('.card').forEach(card => grid.append(card)); support.remove(); }
library.append(grid);
const poll = document.querySelector('#update-vote');
if (poll && new URLSearchParams(location.search).get('embed') !== '1') library.after(poll);
const search = library.querySelector('input');
hero.append(search.closest('label'));
library.setAttribute('aria-labelledby','workspace-title');
const tools = new Map();
const aliases = {ag:'ag agreement 协议 合同',card:'credit card instalment 银行 月供 信用卡 分期',energy:'energy studio simulator 家庭 工厂 模拟 能源',roi:'roi payback investment 回本 投资 回报',quotation:'quotation proposal 报价 方案',snapdoc:'snapdoc scan ocr 扫描 文件'};
const keyFav = 'spower-workbench-pins-v1', keyRecent = 'spower-recent-tools-v1';
function read(key){ try { const list = JSON.parse(localStorage.getItem(key)); return Array.isArray(list) ? list.filter(item=>typeof item === 'string') : []; } catch { return []; } }
let signed=false;let favorites = read(keyFav), recent = read(keyRecent), view = 'all';
function save(key,list){ try {localStorage.setItem(key,JSON.stringify(list))} catch {} }
for (const card of cards) {
  const link = card.querySelector('[data-tool]'), id = link.dataset.tool;
  const pin = document.createElement('button');
  pin.type = 'button';
  pin.className = 'tool-pin';
  pin.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5.5A1.5 1.5 0 0 1 8 4h8a1.5 1.5 0 0 1 1.5 1.5v15L12 17l-5.5 3.5z"/></svg>';
  card.append(pin);
  tools.set(id,{card,link,pin});
  pin.onclick = () => {
    favorites = favorites.includes(id) ? favorites.filter(k=>k!==id) : [...favorites,id];
    if(signed)account.pin(id,favorites.includes(id));else save(keyFav,favorites); render(); if(pin.closest('[hidden]')) library.querySelector('[data-view=fav]').focus();
  };
}
const tabs = [...library.querySelectorAll('[data-view]')];
for (const tab of tabs) tab.onclick = () => {view = tab.dataset.view; render()};
search.oninput = render;
function render() {
  search.placeholder = t('搜索工具','Find a tool');
  search.setAttribute('aria-label',t('搜索工具','Search tools'));
  library.querySelector('.library-tabs').setAttribute('aria-label',t('筛选工具','Filter tools'));
  const names = {all:t('全部工具','All tools'),fav:t('收藏','Saved'),recent:t('最近使用','Recent')};
  tabs.forEach(b=>{b.textContent=names[b.dataset.view].replace(' · ','\n'); b.setAttribute('aria-pressed',String(b.dataset.view===view))});
  const query = search.value.trim().toLowerCase();
  const order = view==='recent' ? [...recent.filter(k=>tools.has(k)), ...[...tools.keys()].filter(k=>!recent.includes(k))] : [...tools.keys()];
  const nodes = [...grid.children];
  if (order.some((id,i)=>tools.get(id).card!==nodes[i])) grid.append(...order.map(id=>tools.get(id).card));
  let count = 0;
  for (const [id,{card,link,pin}] of tools) {
    const title = card.querySelector('h2').textContent, pinned = favorites.includes(id);
    const show = (view==='all'||(view==='fav'?pinned:recent.includes(id))) && (aliases[id]+' '+title+' '+({quotation:'sebut harga bil elektrik pelanggan',card:'ansuran kad kredit bank bayaran',roi:'pulangan pelaburan penjimatan',ag:'perjanjian',energy:'tenaga',snapdoc:'imbas dokumen'})[id]).toLowerCase().includes(query);
    card.hidden = !show;

    pin.setAttribute('aria-pressed', String(pinned));
    pin.title = (pinned?t('取消收藏','Remove bookmark'):t('收藏','Bookmark'))+' · '+title;
    pin.setAttribute('aria-label',pin.title);
    if(show) count++;
  }
  const empty = library.querySelector('.library-empty');
  empty.hidden = count > 0;
  empty.textContent = query?t('没有找到匹配的工具，试试「分期」或「ROI」。','No matches. Try “instalments” or “ROI”.'):view==='fav'?t('点工具右上角的书签，就能在这里找到它。','Bookmark a tool to find it here.'):t('打开过的工具会出现在这里。','Tools you open will appear here.');
}
function remember(event) {
  const el = event.target.closest('a[data-tool], a[data-mobile-tool], a[data-quick-tool], a[data-shell-page]');
  if (!el || el.closest('.tool-pin')) return;
  let id = el.dataset.tool || el.dataset.mobileTool || el.dataset.quickTool || el.dataset.shellPage;
  if (id==='credit') id='card';
  if (!tools.has(id)) return;
  recent = [id,...recent.filter(k=>k!==id)].slice(0,6); if(!signed)save(keyRecent,recent); render();
}
window.addEventListener('click',remember,true);
window.addEventListener('auxclick',e=>{if(e.button===1)remember(e)},true);
document.addEventListener('spower-workspace-home',render);
window.addEventListener('storage',e=>{if(!signed&&[keyFav,keyRecent,null].includes(e.key)){ favorites=read(keyFav);recent=read(keyRecent);render(); }});
new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['lang']});
render();

const hint=document.createElement('kbd');hint.textContent='/';hint.ariaHidden='true';search.parentElement.append(hint);
search.setAttribute('enterkeyhint','go');
function onHome(){return !!search.getClientRects().length&&!document.querySelector('dialog[open]')}
document.addEventListener('keydown',e=>{
 if(!onHome()||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();search.focus();search.select()}
 if(e.target!==search)return;
 if(e.key==='Escape'){e.preventDefault();search.value='';render();search.blur()}
 if(e.key==='Enter'&&search.value.trim()){
  const matches=[...tools.values()].filter(x=>!x.card.hidden);
  if(matches.length===1){e.preventDefault();search.blur();matches[0].link.click()}
 }
});
const reset=document.createElement('button');reset.type='button';reset.className='library-reset';
reset.onclick=()=>{view='all';search.value='';render();search.focus()};
library.querySelector('.library-empty').after(reset);
function refreshReset(){reset.hidden=library.querySelector('.library-empty').hidden;reset.textContent=t('查看全部工具','Show all tools')}
new MutationObserver(refreshReset).observe(library.querySelector('.library-empty'),{attributes:true,childList:true});refreshReset();

import {mount} from './account.mjs?v=promote30-1'
const account=mount({
 lang:()=>root.dataset.locale||'zh',
 apply(list,language,reset,ready){
  signed=true;favorites=list;if(reset)recent=[]
  for(const {pin} of tools.values())pin.disabled=!ready
  if(!window.workshopRequested&&language&&language!=='both'&&root.dataset.locale!=='ms'&&root.dataset.locale!==language)document.querySelector('[data-work-lang="'+language+'"]')?.click()
  render()
 },
 guest(){signed=false;favorites=read(keyFav);recent=read(keyRecent);for(const {pin} of tools.values())pin.disabled=false;render()}
})

