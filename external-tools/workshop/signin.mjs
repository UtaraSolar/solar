/* The sign-in screen: the season's own scene behind it, what signing in gives, and a greeting. account.mjs owns the sign-in itself; polish3.mjs builds the frame. */
import {sprinkle} from './notices/view.mjs?v=3';
const root=document.documentElement,make=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const at=()=>({en:1,ms:2}[root.dataset.locale]||(root.lang.startsWith('en')?1:0));
const HELLO={christmas:['圣诞快乐','Merry Christmas','Selamat Hari Krismas'],countdown:['迎接 2027','Ring in 2027','Menyambut 2027'],cny:['新年快乐','Happy Chinese New Year','Selamat Tahun Baru Cina'],raya:['开斋节快乐','Selamat Hari Raya','Selamat Hari Raya'],haji:['哈芝节快乐','Selamat Hari Raya Haji','Selamat Hari Raya Haji'],wesak:['卫塞节快乐','Happy Wesak Day','Selamat Hari Wesak'],merdeka:['国庆日快乐','Happy National Day','Selamat Hari Merdeka'],midautumn:['中秋快乐','Happy Mid-Autumn','Selamat Pesta Tanglung']};
const svg=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PERKS=[['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',['收藏和语言，换台设备还在','Favourites and language on every device','Kegemaran dan bahasa di setiap peranti']],
 ['M6 3h8l4 4v14H6zM14 3v4h4M9 13l2 2 4-4',['协议自动保存，各人的分开放','Agreements save by themselves, kept apart for each person','Perjanjian disimpan sendiri, berasingan bagi setiap orang']],
 ['M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',['用 Google 账号，不用多记密码','Your Google account, no new password','Akaun Google anda, tiada kata laluan baharu']]];
function build(box,panel,visual){
 const scene=make('div','si-scene'),wish=make('em','si-wish'),list=make('ul','si-perks');scene.setAttribute('aria-hidden','true');visual.querySelector('.login-sky').after(scene);visual.querySelector('.salute').append(wish);
 for(const [d,words] of PERKS){const li=make('li');li.innerHTML=svg(d);li.append(make('span'));li.words=words;list.append(li)}panel.querySelector('#explain').after(list);
 const words=()=>{const i=at();for(const li of list.children)li.lastChild.textContent=li.words[i];const w=HELLO[root.dataset.season];wish.textContent=w?w[i]:'';wish.hidden=!w};words();
 new MutationObserver(words).observe(root,{attributes:true,attributeFilter:['data-locale','data-season','lang']});
 let was=false;new MutationObserver(()=>{const now=box.open&&box.classList.contains('welcome');if(now&&!was){visual.querySelector('.fx')?.remove();sprinkle(visual)}was=now}).observe(box,{attributes:true,attributeFilter:['open','class']});
 box.classList.add('si')}
const ready=()=>{const box=document.getElementById('account-sheet'),panel=document.getElementById('welcome-panel'),visual=document.getElementById('welcome-art');if(!box||!panel||!visual||!panel.querySelector('#explain'))return false;build(box,panel,visual);return true};
if(!ready()){const o=new MutationObserver(()=>{if(ready())o.disconnect()});o.observe(document.body,{childList:true,subtree:true})}
