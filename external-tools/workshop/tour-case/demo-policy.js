if(parent===self){document.documentElement.hidden=true;location.replace("/?tour=auto")}

'use strict';
(() => {
 const locale=new URLSearchParams(location.search).get('lang');
 const lang=['zh','en','ms'].includes(locale)?locale:'en';
 window.FLOW7_LOCALE=lang;
 window.SPOWER_UI_LANG=lang==='zh'?'zh':'en'; // underlying ROI has native EN + ZH
 for(const k of ['localStorage','sessionStorage','indexedDB','caches'])Object.defineProperty(window,k,{value:undefined});
 window.open=window.print=()=>null;
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation()},true);
 function linked(e){if(e.target.closest?.('a[href],#pdf,#print,#copy,#share,#use-card')){e.preventDefault();e.stopImmediatePropagation();}}
 document.addEventListener('click',linked,true);
 document.addEventListener('beforeinput',e=>{if(e.isTrusted&&e.target.matches?.('input,textarea,[contenteditable]'))e.preventDefault();},true);
 document.addEventListener('drop',e=>e.preventDefault(),true);
})();

