/* AG-only ordering adapter. The campaign script, eligibility and storage rules are unchanged. */
(()=>{
 'use strict';
 const banner='../team-return-mochi.js?v=20261027-inline2';
 let started=false,timeout;
 function start(){
  if(started)return;started=true;clearTimeout(timeout);
  const opening=document.querySelector('.beta-opening');
  // A failed/disabled CSS animation must never strand a cover over the form.
  if(opening)opening.style.visibility='hidden';
  document.removeEventListener('animationend',finished);
  const script=document.createElement('script');script.src=banner;script.defer=true;
  document.head.append(script);
 }
 function finished(event){if(event.target.matches?.('.beta-opening')&&event.animationName==='beta-opening-exit')start();}
 function boot(){
  const opening=document.querySelector('.beta-opening'),style=opening&&getComputedStyle(opening);
  if(!style||style.display==='none'||style.visibility==='hidden'||matchMedia('(prefers-reduced-motion: reduce)').matches){start();return;}
  document.addEventListener('animationend',finished);
  timeout=setTimeout(start,2400);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
