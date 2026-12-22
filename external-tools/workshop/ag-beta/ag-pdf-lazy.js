// The PDF engine and master template (about 2.5 MB) are only needed to build a PDF.
// Load them after the form is usable; every PDF entry point waits for them.
(()=>{
  const base=new URL('.',document.currentScript.src);
  const files=['vendor/pdf-lib.min.js','vendor/fontkit.umd.min.js','ag-pdf-template-20261112.js?v=20261124'];
  const done=new Set();let pending;
  const load=file=>done.has(file)?Promise.resolve():new Promise((resolve,reject)=>{
    const el=document.createElement('script');el.src=new URL(file,base);el.async=true;
    el.onload=()=>{done.add(file);resolve()};
    el.onerror=()=>{el.remove();reject(new Error('PDF 组件加载失败，请检查网络后重试 / PDF components could not load. Check your connection and retry.'))};
    document.head.append(el);
  });
  const ready=()=>pending??=Promise.all(files.map(load)).catch(error=>{pending=null;throw error});
  const official=window.buildAgOfficialPdf,custom=window.AGCustomPdf;
  window.buildAgOfficialPdf=async(...args)=>{await ready();return official(...args)};
  window.AGCustomPdf=Object.freeze({...custom,build:async(...args)=>{await ready();return custom.build(...args)}});
  const warm=()=>setTimeout(()=>ready().catch(()=>{}),1200);
  document.readyState==='complete'?warm():addEventListener('load',warm,{once:true});
})();
