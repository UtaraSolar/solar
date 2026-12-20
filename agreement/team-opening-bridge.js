/* AG-only ordering adapter. The campaign script, eligibility and storage rules are unchanged. */
(()=>{
 'use strict';
 const banner='../team-return-mochi.js?v=20261027-inline2';
 let started=false,timeout;
 function start(){
  if(started)return;started=true;clearTimeout(timeout);
  const opening=document.querySelector('.beta-opening');
  // A failed/disabled CSS animation must never strand a cover over the form.
  if(opening){const skip=opening.querySelector('#agOpeningSkip'),focused=skip===document.activeElement;opening.style.visibility='hidden';opening.setAttribute('aria-hidden','true');skip?.remove();if(focused)document.querySelector('#language')?.focus({preventScroll:true});}
  document.removeEventListener('animationend',finished);
  const script=document.createElement('script');script.src=banner;script.defer=true;
  document.head.append(script);
 }
 function finished(event){if(event.target.matches?.('.beta-opening')&&event.animationName==='beta-opening-exit')start();}
 function boot(){
  const opening=document.querySelector('.beta-opening'),style=opening&&getComputedStyle(opening);
  if(!style||style.display==='none'||style.visibility==='hidden'||matchMedia('(prefers-reduced-motion: reduce)').matches){start();return;}
  opening.setAttribute('aria-hidden','false');
  const skip=document.createElement('button');skip.id='agOpeningSkip';skip.type='button';skip.textContent=document.documentElement.lang==='en'?'Skip opening':'跳过开屏';skip.style.cssText='position:absolute;right:24px;bottom:24px;pointer-events:auto;min-height:44px;padding:10px 18px;border:1px solid #d4b46c;border-radius:12px;background:#101b1d;color:#edce8a;z-index:2';skip.onclick=start;opening.append(skip);
  document.addEventListener('animationend',finished);
  timeout=setTimeout(start,2400);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
