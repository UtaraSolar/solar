
(()=>{
 if(embeddedPoll)return;
 const normal=season==='original',frag=document.getElementById(normal?'normal':'holiday').content.cloneNode(true);
 if(!normal&&season!=='christmas'){frag.querySelector('.first-frame').remove();frag.querySelector('.brand-opening').className='brand-opening seasonal-opening'}
 const skip=frag.querySelector('.opening-skip');if(skip)skip.textContent=({zh:'跳过',en:'Skip',ms:'Langkau'})[window.workshopRequested||window.SPOWER_UI_LANG]||'Skip';const stage=frag.querySelector('.brand-opening');if(stage)stage.setAttribute('aria-label',({zh:'SPOWER 工具中心开场',en:'SPOWER Tools Centre intro',ms:'Pembukaan Pusat Alat SPOWER'})[window.workshopRequested||window.SPOWER_UI_LANG]||'SPOWER');document.currentScript.before(frag);
 document.addEventListener('DOMContentLoaded',async()=>{
 if(normal){for(const file of ['mochi','mochi-presets','mochi-greeting'])await import('/'+file+'.mjs')}
 else import('/festival/joy/launch.js?v=204');
 })
})();
