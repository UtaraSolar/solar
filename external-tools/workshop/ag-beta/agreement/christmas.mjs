/* AG-only composition preview. The Workshop switch may pass ?theme=christmas or
   ?theme=original. Read no browser storage, and do not touch the editor lifecycle. */
const START = Date.parse('2026-12-15T00:00:00+08:00');
const END = Date.parse('2026-12-27T00:00:00+08:00');
const doc = document.documentElement;
let last = '';
function activeSeason(){
  const selected = new URL(location.href).searchParams.get('theme');
  if(['countdown','cny','raya','merdeka','midautumn','haji','wesak'].includes(selected))return false; if(selected==='original'||selected==='off'||selected==='none') return false;
  if(selected==='christmas') return true;
  const now = Date.now();
  return START<=now && now<END;
}
function reconcile(){
  const mode=activeSeason()?'christmas':'original';
  if(mode===last)return;
  last=mode;
  if(mode==='christmas')doc.dataset.agSampleSeason='christmas';
  else delete doc.dataset.agSampleSeason;
}
reconcile();
window.addEventListener('pageshow',reconcile);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconcile();});

const chosen=new URL(location.href).searchParams.get('theme');
if(['countdown','cny','raya','merdeka','midautumn','haji','wesak'].includes(chosen))doc.dataset.workshopSeason=chosen;
