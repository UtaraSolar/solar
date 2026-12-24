import {seasonal} from './dates.mjs';
import {decorate} from './decorate.mjs';
const tool=new URL(import.meta.url).searchParams.get('tool');
let current,cleanup,removePanel,workshopSeason;
function update(){
 const theme=workshopSeason??seasonal();
 if(theme===current)return;
 current=theme;
 removePanel?.();cleanup?.();
 if(theme==='original')return;
 cleanup=decorate(document,theme,tool);
 const en=document.documentElement.lang.startsWith('en');
 const bar=document.createElement('div'),shadow=bar.attachShadow({mode:'open'});
 bar.className='season-controls';bar.setAttribute('data-html2canvas-ignore','true');
 shadow.innerHTML=`<style>:host{display:block;color:#ffe5a9;font:13px system-ui}nav{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 4%;background:linear-gradient(110deg,var(--night),var(--pine));border-bottom:1px solid #eed09855}a,button{color:inherit;font:inherit;text-decoration:none}button{border:1px solid #ffe09966;border-radius:24px;padding:6px 12px;background:var(--accent);cursor:pointer}b{font:italic bold 17px Georgia}dialog{max-width:90vw;background:var(--night);border:1px solid var(--gold);border-radius:18px;padding:12px;color:inherit}dialog::backdrop{background:#03101fc9}form{text-align:right}@media(max-width:540px){b{font-size:13px}}@media print{nav,dialog{display:none}}</style><nav><a href="https://spower-tools.pages.dev/?lang=${en?'en':'zh'}" target="_blank" rel="noopener">← ${en?'Tools':'中心'}</a><b></b><button hidden>Mochi ✧</button></nav><dialog><form method="dialog"><button aria-label="${en?'Close':'关闭'}">×</button></form><div></div></dialog>`;
 const title=shadow.querySelector('b'),dialog=shadow.querySelector('dialog'),joy=shadow.querySelector('nav button'),host=shadow.querySelector('div');
 const greeting=({christmas:'Merry Christmas',countdown:'Happy New Year 2027',cny:en?'Happy Lunar New Year':'新春快乐',raya:'Selamat Hari Raya',haji:en?'Selamat Hari Raya Haji':'哈芝节快乐',wesak:en?'Happy Wesak Day':'卫塞节快乐',merdeka:en?'Happy National Day':'国庆日快乐',midautumn:en?'Happy Mid-Autumn':'中秋快乐'})[theme];
 title.textContent=greeting;
 const tick=()=>{const t=Math.ceil((Date.parse('2027-01-01T00:00:00+08:00')-Date.now())/1000);title.textContent=t<=0?greeting:'2027 · '+Math.floor(t/86400)+'d '+[Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(':')};
 let timer,stop;
 if(theme==='countdown'){tick();timer=setInterval(tick,1000)}
 if(tool!=='energy')document.body.prepend(bar);
 else {bar.style.cssText='position:fixed;right:14px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:15';shadow.querySelector('a').remove();title.remove();shadow.querySelector('nav').style.cssText='background:none;padding:0;border:none';document.body.append(bar)}
 import('./joy/companion.js?lang='+(en?'en':'zh')).then(({mountJoy})=>{
  if(!bar.isConnected)return;
  stop=mountJoy(host,{theme,greeting});
  joy.hidden=false;joy.onclick=()=>dialog.showModal();
  dialog.onclose=()=>host.shadowRoot?.querySelector('.music[aria-pressed="true"]')?.click();
 }).catch(()=>{joy.hidden=true});
 removePanel=()=>{clearInterval(timer);stop?.();bar.remove()};
}
addEventListener('message',e=>{
 const d=e.data;
 if(parent===window||e.source!==parent||e.origin!==location.origin||d?.type!=='spower-workspace-season'||!['original','christmas','countdown','cny','raya','merdeka','midautumn','haji','wesak'].includes(d.theme))return;
 workshopSeason=d.theme;document.documentElement.dataset.workshopSeason=d.theme;
 update();
 if(d.visible===false)document.querySelectorAll('.winter-scene video').forEach(video=>video.pause());
});
update();
setInterval(update,30000);
document.addEventListener('visibilitychange',update);
window.addEventListener('pageshow',update);
new MutationObserver(([change])=>{if(change.oldValue!==document.documentElement.lang&&current!=='original'){current=null;update()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang'],attributeOldValue:true});
