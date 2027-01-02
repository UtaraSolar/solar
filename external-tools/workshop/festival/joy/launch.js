import {mountJoy} from './companion.js?v=204';
const s=document.documentElement.dataset.season;
if(s!=='original'&&!document.documentElement.classList.contains('touring')){
 let host=document.createElement('div');host.id='mochi-gifts';
 document.querySelector('.hero').append(host);
 const greeting=s==='cny'?pairText(lunarCN[lunarDay][1],newYearWishes[lunarDay][1]):({haji:say('哈芝节快乐','Selamat Hari Raya Haji','Selamat Hari Raya Haji'),wesak:say('卫塞节快乐','Happy Wesak Day','Selamat Hari Wesak'),merdeka:say('国庆日快乐','Happy National Day','Selamat Hari Merdeka'),midautumn:say('中秋快乐','Happy Mid-Autumn','Selamat Pesta Tanglung'),raya:'Selamat Hari Raya',christmas:'Merry Christmas',countdown:say('喜迎 2027','Welcome 2027')})[s];

 let dispose=mountJoy(host,{theme:s,greeting,day:lunarDay});
 let previous=localeMode;
 new MutationObserver(async()=>{
  const isEn=document.documentElement.lang.startsWith('en');
  const next=document.documentElement.dataset.locale; if(previous===next)return;
  previous=next;
  const mod=await import('./companion.js?v=204&lang='+next);
  if(previous!==next)return;
  dispose();host.remove();host=document.createElement('div');host.id='mochi-gifts';
  const slot=host;document.querySelector('.hero').append(host);
  dispose=mod.mountJoy(slot,{theme:s,greeting:s==='cny'?(next==='both'?lunarCN[lunarDay][1]+' · '+newYearWishes[lunarDay][1]:(isEn?newYearWishes:lunarCN)[lunarDay][1]):s==='countdown'?(isEn?'Welcome 2027':'喜迎 2027'):greeting,day:lunarDay});
 }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 const brand=document.querySelector('header .brand');
 if(brand){brand.setAttribute('role','button');brand.tabIndex=0;brand.style.cursor='pointer';brand.onclick=()=>{host.scrollIntoView({block:'nearest'});host.shadowRoot.querySelector('.luck').click()};brand.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();brand.click()}}}
}
