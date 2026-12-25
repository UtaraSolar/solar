// Computers always show every effect. Phones are judged by real frames, never by model or memory:
// too few frames -> "lite" (same pictures and colours, no continuous motion or blur); fast again -> back to "full".
const KEY='spower.perf',root=document.documentElement;
const CSS=`html[data-perf=lite] .workshop-snow i{display:none!important}
html[data-perf=lite] :is(#vscene,.vc,.topbar)::before,html[data-perf=lite] :is(#vscene,.vc,.topbar)::after{animation:none!important}
html[data-perf=lite] *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}`;
const phone=()=>!matchMedia('(hover:hover) and (pointer:fine)').matches;
export function mount({frames,current}){
 const asked=new URLSearchParams(location.search).get('perf');
 let level='full',slow=0,fast=0,busy=false,held=null,wait=60000,next=0,trial=0,later=0;
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return v?.level==='lite'&&v.until>Date.now()}catch{return false}};
 const save=()=>{try{level==='lite'?localStorage.setItem(KEY,JSON.stringify({level,until:Date.now()+864e5})):localStorage.removeItem(KEY)}catch{}};
 const dress=doc=>{if(!doc?.documentElement||!doc.head)return;if(!doc.getElementById('perf-css')){const s=doc.createElement('style');s.id='perf-css';s.textContent=CSS;doc.head.append(s)}doc.documentElement.dataset.perf=level};
 const film=()=>document.querySelector('video.xmas26-background');
 function apply(){
  dress(document);for(const f of frames.values())try{dress(f.contentDocument)}catch{}
  const v=film();
  // Only a film stopped here is started again.
  if(level==='lite'){if(v&&!v.paused&&v.readyState>2){v.pause();held=v}}
  else if(held){if(held.isConnected&&current()==='home'&&!document.hidden)held.play().catch(()=>{});held=null}
 }
 // The film shows its picture first, then stops; stopped any earlier the hero would stay empty.
 for(const k of['play','playing','timeupdate'])document.addEventListener(k,e=>{const v=e.target;if(level==='lite'&&v===film()&&!v.paused&&v.readyState>2){v.pause();held=v}},true);
 const set=to=>{level=to;slow=fast=0;save();apply()};
 if(asked==='full'||asked==='lite'){level=asked;apply()}
 else if(phone()&&read())level='lite';
 apply();
 const host=document.querySelector('.workspace-host');
 if(host)new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.tagName==='IFRAME')n.addEventListener('load',()=>{try{dress(n.contentDocument)}catch{}})}).observe(host,{childList:true});
 if(asked||!phone())return;
 // A short look at real frames, never a permanent loop.
 function look(){
  if(busy||document.hidden)return;
  // Opening or loading is not a fair moment: ask again shortly.
  clearTimeout(later);if(root.classList.contains('brand-opening-active')||document.querySelector('.workspace-loading:not([hidden])')){later=setTimeout(look,2500);return}
  busy=true;const gaps=[];let last=0,began=0;
  const step=now=>{
   if(document.hidden){busy=false;return}
   if(last)gaps.push(now-last);else began=now;last=now;
   if(now-began<1500){requestAnimationFrame(step);return}
   busy=false;gaps.sort((a,b)=>a-b);
   const middle=gaps[gaps.length>>1],late=gaps.filter(g=>g>40).length/gaps.length;
   if(level==='full'){
    slow=middle>30||late>.25?slow+1:0;
    // Two slow looks in a row, so one busy moment changes nothing.
    if(slow>=2){wait=trial&&now-trial<120000?Math.min(wait*2,18e5):60000;trial=0;next=now+wait;set('lite')}
    else if(slow)setTimeout(look,2000);
   }else if(now>=next){
    fast=middle<21&&late<.05?fast+1:0;
    // Fast again: bring everything back. If it turns slow again the next try waits twice as long.
    if(fast>=2){trial=now;set('full');setTimeout(look,2500)}else if(fast)setTimeout(look,2000);
   }
  };requestAnimationFrame(step);
 }
 if(level==='lite')next=performance.now()+20000;
 new MutationObserver(()=>setTimeout(look,3000)).observe(document.body,{attributes:true,attributeFilter:['data-active-tool']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(look,2000)});
 setTimeout(look,5000);setInterval(look,20000);
}
