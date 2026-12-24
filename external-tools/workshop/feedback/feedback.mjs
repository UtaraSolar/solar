/* The feedback page by itself, for old links and for the internal site, which shows it in a frame. */
import {seasonal} from '../xmas26/dates.mjs';
import {dress,mountForm,say} from './form.mjs?v=1';
const q=new URLSearchParams(location.search),root=document.documentElement,LANGS=[['zh','中'],['en','EN'],['ms','BM']];
let lang=LANGS.some(x=>x[0]===q.get('lang'))?q.get('lang'):(()=>{try{return LANGS.find(x=>x[0]===localStorage.getItem('workshop-lang'))?.[0]||'zh'}catch{return'zh'}})();
let own=false;try{own=localStorage.getItem('spower.workshop.appearance.v1')==='original'}catch{}
root.dataset.workshopSeason=own?'original':seasonal();root.classList.toggle('framed',parent!==window);
const box=document.getElementById('feedback-form'),shadow=box.attachShadow({mode:'open'}),inside=document.createElement('div');dress(shadow);shadow.append(inside);
const form=mountForm(inside,{lang:()=>lang,tool:q.get('tool')||'centre'});
const buttons=LANGS.map(([id,text])=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>set(id);b.dataset.lang=id;document.getElementById('langs').append(b);return b});
function set(l){lang=l;root.lang={zh:'zh-Hans',en:'en',ms:'ms'}[l];document.getElementById('title').textContent=say('title',l);document.title='SPOWER · '+say('title',l);document.getElementById('back').href='../?lang='+l;document.getElementById('back').title={zh:'返回工具中心',en:'Back to the tools centre',ms:'Kembali ke pusat alat'}[l];for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.lang===l));form.draw()}
set(lang);
addEventListener('message',e=>{if([location.origin,'https://spower-internal.pages.dev'].includes(e.origin)&&e.source===parent&&LANGS.some(x=>x[0]===e.data?.lang))set(e.data.lang)});
