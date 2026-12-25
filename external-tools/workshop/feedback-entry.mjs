/* The feedback button in the header and its side panel. Other menus press this same button. */
import {language} from './notice-client.mjs?library=1';
import {dress,glide,make,mountForm,say} from './feedback/form.mjs?v=1';
const bar=document.querySelector('.workspace-header');
if(bar){
 const button=make('button','feedback-entry'),host=document.createElement('spower-feedback'),root=host.attachShadow({mode:'open'}),tray=make('dialog','tray'),head=make('header'),title=make('h2'),x=make('button','x'),list=make('div','list');
 dress(root);x.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
 head.append(title,x);tray.append(head,list);root.append(tray);document.body.append(host);bar.insertBefore(button,bar.querySelector('div'));glide(tray,head);
 let form=null;const here=()=>/^#(quotation|credit|roi|ag)\b/.exec(location.hash)?.[1]||'centre';
 function labels(){const L=language();button.textContent=title.textContent=say('title',L);tray.setAttribute('aria-label',say('title',L));x.setAttribute('aria-label',{zh:'关闭',en:'Close',ms:'Tutup'}[L]);form?.draw()}
 button.onclick=()=>{if(tray.open)return;if(form)form.setTool(here());else form=mountForm(list,{lang:language,tool:here(),scroller:list});tray.showModal();list.scrollTop=0};
 x.onclick=()=>tray.close();tray.onclick=e=>{if(e.target===tray&&(e.clientX||e.clientY))tray.close()};tray.addEventListener('close',()=>button.focus({preventScroll:true}));
 let was=language();new MutationObserver(()=>{if(language()!==was){was=language();labels()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-locale']});labels();
}
