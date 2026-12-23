const windows=[["christmas","2026-12-15","2026-12-27"],["countdown","2026-12-27","2027-01-04"],["cny","2027-01-30","2027-02-21"],["raya","2027-03-08","2027-03-13"],["merdeka","2027-08-24","2027-09-01"],["midautumn","2027-09-08","2027-09-16"]];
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
const embeddedPoll=new URLSearchParams(location.search).get('embed')==='1';
const themeKey='spower.workshop.appearance.v1';
let mode='auto';
try{if(localStorage.getItem(themeKey)==='original')mode='original'}catch{}
const demoTheme=new URLSearchParams(location.search).get('previewSeason');const previewing=(demoTheme==='original'||windows.some(w=>w[0]===demoTheme))&&!embeddedPoll;const season=previewing?demoTheme:embeddedPoll||mode==='original'?'original':seasonal();
document.documentElement.dataset.season=season;
const skin='/festival/';
if(season!=='christmas'&&!embeddedPoll)document.write('<script src="'+skin+'opening31.js"><\/script>');
if(season==='original'){
 document.write('<script src="/opening-boot.js?v=3.1"><\/script>');
 if(!embeddedPoll)document.write('<script defer src="'+skin+'scene.js?v=1"><\/script>');
}else{
 for(const file of ['locale.js','lunar.js','xmas26/start.js'])document.write('<script src="'+skin+file+'?v=ms18b"><\/script>');
 const x=season==='christmas';
 if(x)document.write('<script defer src="'+skin+'xmas26/tree.js?v=1"><\/script>');
 if(!x)document.write('<script defer src="'+skin+'scene.js?v=1"><\/script>');
 document.write('<link rel="stylesheet" href="'+skin+(x?'xmas26/holiday':'festivals')+'.css"><script defer src="'+skin+(x?'xmas26/theme':'festivals')+'.js?v=208"><\/script>');
}
// Test site only: a button that shows every theme.
if(location.hostname.startsWith('workshop-beta.')&&parent===window&&!embeddedPoll)document.write('<script defer src="'+skin+'theme-preview.js?v=1"><\/script>');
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