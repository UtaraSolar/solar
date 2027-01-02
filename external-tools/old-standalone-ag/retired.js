/* Old standalone AG, retired 2026-12-24. Drafts can still be opened and exported; nothing here can produce a PDF or Word file. */
(function(){
 'use strict';
 const stop=()=>Promise.reject(new Error('旧版 AG 已停用，请到工具中心的新版生成。 / This AG page is retired. Use the new one in the tools centre.'));
 const core=window.AGCore;
 if(core)window.AGCore=Object.freeze({...core,word:stop});
 window.buildAgOfficialPdf=stop;window.AGCustomPdf=Object.freeze({build:stop});window.AGCustomWord=Object.freeze({packageFor:stop});
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-retired-export]'))document.getElementById('exportDraft')?.click();});
})();
