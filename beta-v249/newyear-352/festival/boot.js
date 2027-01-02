const windows=[["christmas","2026-12-15","2026-12-26"],["countdown","2026-12-26","2027-01-04"],["cny","2027-01-30","2027-02-21"],["raya","2027-03-08","2027-03-13"],["haji","2027-05-12","2027-05-19"],["wesak","2027-05-19","2027-05-21"],["merdeka","2027-08-24","2027-09-01"],["midautumn","2027-09-08","2027-09-16"]];
function seasonal(date=new Date()){
 const day=new Date(date.getTime()+28800000).toISOString().slice(0,10);
 return windows.find(([,from,to])=>day>=from&&day<to)?.[0]||'original';
}
function lunarIndex(d=new Date()){
 const ms=d.getTime()-Date.parse('2027-02-05T00:00:00+08:00');
 const day=Math.floor(ms/86400000);
 if(day===8&&ms%86400000>=18*3600000)return 17;
 return Math.max(0,Math.min(16,day+1));
}
/* The working week in Malaysia time (week.js, scene.js): Saturday until 1 pm, Sunday off, Monday back. Public holidays keep their own greeting. ?week=sat|off|rest|mon on the test site. */
const weekPreview=location.hostname.startsWith('workshop-beta.')&&/^(sat|off|rest|mon)$/.exec(new URLSearchParams(location.search).get('week')||'')?.[0]||'';
function weekMoment(now=Date.now()){
 if(weekPreview)return weekPreview;
 const d=new Date(now+288e5),day=d.getUTCDay(),h=d.getUTCHours();
 if(['2027-02-06','2027-02-08','2027-05-01','2027-05-17','2027-06-07','2027-08-16','2027-12-25'].includes(d.toISOString().slice(0,10)))return null;
 return day===6?h<5?null:h<13?'sat':'off':day===0?'rest':day===1&&h>=5&&h<18?'mon':null;
}
const embeddedPoll=new URLSearchParams(location.search).get('embed')==='1';
const themeKey='spower.workshop.appearance.v1';
let mode='auto';
try{if(localStorage.getItem(themeKey)==='original')mode='original'}catch{}
const demoTheme=new URLSearchParams(location.search).get('previewSeason');const previewing=(demoTheme==='original'||windows.some(w=>w[0]===demoTheme))&&!embeddedPoll;const season=previewing?demoTheme:embeddedPoll||mode==='original'?'original':seasonal();
document.documentElement.dataset.season=season;
/* New Year film (newyear.js): from 31 December until the lunar new year theme. On the test site ?nyAt=-20 pretends midnight is 20 seconds away. */
const nyZero=Date.parse('2027-01-01T00:00:00+08:00'),nyAsk=location.hostname.startsWith('workshop-beta.')?new URLSearchParams(location.search).get('nyAt'):null;
/* Asked by Wei: on 1 January everyone sees the countdown once more, the first time the home page opens on a device. */
let nyAgain=false;try{nyAgain=parent===window&&!embeddedPoll&&!demoTheme&&mode==='auto'&&season==='countdown'&&Date.now()>=nyZero&&Date.now()<nyZero+864e5&&['','#','#home'].includes(location.hash)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData&&localStorage.getItem('spower:ny2027again')!=='1';if(nyAgain){localStorage.setItem('spower:ny2027again','1');localStorage.setItem('spower:ny2027','1')}}catch{nyAgain=false}
const nyShift=nyAgain?nyZero-16000-Date.now():nyAsk===null||nyAsk===''||!Number.isFinite(+nyAsk)?0:nyZero+nyAsk*1000-Date.now(),nyNow=()=>Date.now()+nyShift;
const nyLeft=(nyNow()-nyZero)/1000,nyOn=parent===window&&!embeddedPoll&&mode==='auto'&&(!previewing||nyShift!==0)&&['countdown','original'].includes(season)&&nyLeft>-86400&&nyLeft<29*86400;
let nyFilm=false;
try{nyFilm=nyOn&&nyLeft>-30&&['','#','#home'].includes(location.hash)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'&&(nyShift!==0||localStorage.getItem('spower:ny2027')!=='1')}catch{}
/* Christmas to New Year (bridge.js): the first opening someone sees from 26 to 30 December. On the test site ?bridge=1 shows it any time. */
const bridgeTest=location.hostname.startsWith('workshop-beta.')&&new URLSearchParams(location.search).get('bridge')==='1';let bridgeDue=false;
try{bridgeDue=season==='countdown'&&parent===window&&!nyOn&&(bridgeTest||!previewing&&Date.now()<Date.parse('2026-12-31T00:00:00+08:00')&&(localStorage.getItem('spower:bridge26')!=='1'||sessionStorage.getItem('festival-replay')==='1'))}catch{}
const skin='/festival/';
if(season!=='christmas'&&!embeddedPoll)document.write('<script src="'+skin+'opening31.js"><\/script>');
const afterStart=bridgeDue?'<script defer src="'+skin+'bridge.js?v=1"><\/script>':'';
if(nyOn)document.write('<script src="'+skin+'newyear.js?v=1"><\/script>');
if(season==='original'){
 if(!nyFilm)document.write('<script src="/opening-boot.js?v=3.1"><\/script>');
 if(!embeddedPoll)document.write('<script defer src="'+skin+'scene.js?v=1"><\/script>');
}else{
 for(const file of nyFilm?['locale.js','lunar.js']:['locale.js','lunar.js','xmas26/start.js'])document.write('<script src="'+skin+file+'?v=ms18b"><\/script>');
 const x=season==='christmas';
 if(x)document.write('<script defer src="'+skin+'xmas26/tree.js?v=1"><\/script>');
 if(!x)document.write('<script defer src="'+skin+'scene.js?v=1"><\/script>'+afterStart);
 document.write('<link rel="stylesheet" href="'+skin+(x?'xmas26/holiday':'festivals')+'.css"><script defer src="'+skin+(x?'xmas26/theme':'festivals')+'.js?v=208"><\/script>');
}
if(parent===window&&!embeddedPoll)document.write('<script defer src="'+skin+'week.js?v=1"><\/script>');
// Test site only: a button that shows every theme.
if(location.hostname.startsWith('workshop-beta.')&&parent===window&&!embeddedPoll)document.write('<script defer src="'+skin+'theme-preview.js?v=4"><\/script>');
function checkSeason(){
 if(embeddedPoll||mode!=='auto'||document.querySelector('.workspace-host iframe'))return;
 if(!Array.from(document.querySelectorAll('textarea')).some(el=>el.value.trim())&&!document.hidden&&!previewing&&seasonal()!==season&&!document.body.classList.contains('workspace-active')&&!document.querySelector('dialog[open],textarea:focus,input:focus,[contenteditable=true]:focus'))location.reload()
}
setInterval(checkSeason,30000);document.addEventListener('visibilitychange',checkSeason);

document.addEventListener('DOMContentLoaded',()=>{
 if(embeddedPoll)return;
 const item=document.createElement('div');item.id='workshop-appearance';
 const name=document.createElement('span'), chooser=document.createElement('div'); chooser.className='appearance-options'; chooser.setAttribute('role','group');
 const status=document.createElement('span');status.setAttribute('role','status');item.append(name,chooser,status);let pending=false;
 const copy={zh:['外观','自动节日主题','原版','已保存，下次刷新生效'],en:['Appearance','Automatic seasonal theme','Original','Saved. Applies on next reload.'],ms:['Penampilan','Tema perayaan automatik','Asal','Disimpan. Berkuat kuasa selepas muat semula.']};
 function select(value){
  try{localStorage.setItem(themeKey,value);}catch{return;}
  if(document.body.classList.contains('workspace-active')||document.querySelector('.workspace-host iframe, dialog[open]')||[...document.querySelectorAll('textarea')].some(el=>el.value.trim())){pending=value!==mode;update();return;}
  if(value!==mode)location.reload();
 }
 const options=['auto','original'].map(value=>{const button=document.createElement('button');button.type='button';button.dataset.appearance=value;button.setAttribute('aria-pressed',String(value===mode));button.onclick=()=>select(value);return button;});
 chooser.append(...options);
 function update(){const c=copy[document.documentElement.dataset.locale]||copy[window.workshopRequested]||copy.zh;name.textContent=c[0];chooser.setAttribute('aria-label',c[0]);status.textContent=pending?c[3]:'';options.forEach((button,i)=>button.textContent=c[i+1]);}
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-locale']});
 update();
 const place=()=>{const hero=document.querySelector('#vscene');if(hero){hero.after(item);return true;}const fallback=document.querySelector('#workshop-fallback');if(fallback&&!item.isConnected)fallback.append(item);return false;};
 if(!place()){const ready=new MutationObserver(()=>{if(place())ready.disconnect();});ready.observe(document.documentElement,{attributes:true,attributeFilter:['data-workshop-ready']});}
});