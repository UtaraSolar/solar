'use strict';
/* AG release preview: layout only, no form/template logic. */
(()=>{
 const html=document.documentElement;
 if(parent!==window)html.classList.add('release-in-centre');
 function placeVote(){
  const vote=document.getElementById('ag-update-vote'),actions=document.querySelector('.topbar .top-actions');
  if(!vote||!actions)return false;
  if(vote.parentElement!==actions){const row=vote.parentElement;actions.prepend(vote);if(row&&!row.querySelector('button,a,select,input'))row.classList.add('release-empty')}
  return true;
 }
 function compactNotice(){
  const host=document.querySelector('body>spower-notices')?.shadowRoot;
  if(!host||host.querySelector('#release-compact'))return !!host;
  const s=document.createElement('style');s.id='release-compact';
  s.textContent='.bar{padding:6px 12px!important;gap:8px;border-radius:14px!important}.tag,.summary{display:none!important}.title{font-size:14px!important;line-height:1.45}.icon,.paw,.paw img{max-height:34px!important;object-fit:contain}.details,.close{min-height:38px!important;font-size:13px!important}';
  host.append(s);return true;
 }
 const tick=()=>placeVote()&compactNotice();
 const mo=new MutationObserver(()=>{if(placeVote()&&compactNotice())mo.disconnect()});
 document.addEventListener('DOMContentLoaded',()=>{tick();mo.observe(document.body,{childList:true,subtree:true});setTimeout(()=>mo.disconnect(),15000)});
})();
