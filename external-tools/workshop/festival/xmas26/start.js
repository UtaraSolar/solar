(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let replay=false;
  try{replay=sessionStorage.getItem('festival-replay')==='1';sessionStorage.removeItem('festival-replay')}catch{}
  const nav=performance.getEntriesByType('navigation')[0]?.type;
  if (parent!==window || reduced.matches || navigator.connection?.saveData || location.hash || nav==='back_forward')return;
  const seenKey='spower-intro-tab-'+season;
  try{if(!replay&&!previewing&&sessionStorage.getItem(seenKey)==='1')return}catch{}
  function remember(){
    try{sessionStorage.setItem(seenKey,'1')}catch{}
  }
  function skipEarly(e){
    if(e.target.closest?.('.opening-skip')){if(e.isTrusted)remember();finish()}
  }
  document.addEventListener('click',skipEarly,true);
  document.addEventListener('playing',function played(e){
    if(e.target.matches?.('.xmas26-intro')){
      remember();document.removeEventListener('playing',played,true)
    }
  },true);
  root.classList.add('brand-opening-active');
  let done = false;
  const locked=new Set();
  function lock(node){
    if(done||!(node instanceof HTMLElement)||node.inert||node.matches('.brand-opening,script,style,template,link,video,canvas'))return;
    node.inert=true;
    locked.add(node);
  }
  const siblings=new MutationObserver(records=>{
    for(const record of records)record.addedNodes.forEach(lock);
  });
  function reveal(){
    if(reduced.matches||document.hidden)return;
    const groups=['main .hero','main .library-tabs','main .tool-library .card:not([hidden])'];
    let step=0;
    for(const selector of groups)for(const el of document.querySelectorAll(selector)){
      const r=el.getBoundingClientRect();
      if(!r.width||r.top>=innerHeight||r.bottom<=0||!el.animate)continue;
      el.animate([{opacity:.65},{opacity:1}],{duration:260,delay:Math.min(step++*35,175),fill:'backwards',easing:'ease-out'});
    }
  }
  function finish(){
    if(done)return;
    done=true;
    clearTimeout(timeout);
    root.classList.remove('brand-opening-active');
    const overlay=document.querySelector('.brand-opening');
    const focused=overlay?.contains(document.activeElement);
    overlay?.remove();
    siblings.disconnect();
    for(const node of locked)node.inert=false;
    locked.clear();
    window.removeEventListener('pagehide',finish);
    reveal();
    if(focused)document.querySelector('#replay')?.focus({preventScroll:true});
    document.removeEventListener('keydown',key);document.removeEventListener('click',skipEarly,true);
    reduced.removeEventListener('change',finish);
  }
  function key(event){if(event.key==='Escape'){remember();finish()};}
  const timeout=parent!==window && location.search.includes("tour=1") ? 0 : setTimeout(finish,season==="countdown"?22000:8500);
  document.addEventListener('keydown',key);
  reduced.addEventListener('change',finish);
  document.addEventListener('DOMContentLoaded',()=>{
    if(done)return;
    const skip=document.querySelector('.opening-skip');
    if(!skip)return finish();
    if(season!=='christmas')remember();
    skip.onclick=finish;
    Array.from(document.body.children).forEach(lock);
    siblings.observe(document.body,{childList:true});
    window.addEventListener('pagehide',finish,{once:true});
  },{once:true});
})();
