// Add local presentation only; the existing native input still owns selection and validation.
if(['https://spower-tools.pages.dev','https://workshop-beta.spower-tools.pages.dev'].includes(location.origin) && ['/quotation/workbench','/quotation/workbench.html'].includes(location.pathname)){
 const text=()=>{
  const l=window.SPOWER_UI_LANG||document.documentElement.lang;
  return l==='ms'?['Semak imbas imej…','Tiada fail dipilih']:l.startsWith('zh')?['浏览图片…','未选择文件']:['Browse image…','No file selected'];
 };
 const styles=document.createElement('style');
 styles.textContent='@media screen{.qt-layout-upload{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;min-width:0;padding:.5rem;border-radius:.6rem;border:1px solid #d1a26e80;background:#d1a26e14}.qt-layout-upload button{min-height:44px;border:1px solid #d1a26e80;border-radius:.45rem;padding:.35rem .65rem}.qt-layout-upload [role=status]{font-size:.8em;overflow-wrap:anywhere;max-width:100%}}@media print{.qt-layout-upload{display:none!important}}';
 document.head.append(styles);
 const rows=new Map();
 function update(){
  for(const [input,ctx] of rows){if(!input.isConnected){rows.delete(input);continue}const [browse,empty]=text();ctx.button.textContent=browse;ctx.name.textContent=ctx.file||empty;}
 }
 function mount(){
  for(const input of document.querySelectorAll('input[type=file][data-master-layout][accept="image/jpeg,image/png"]')){
   if(rows.has(input))continue;
   const row=document.createElement('div'), button=document.createElement('button'), name=document.createElement('span');
   row.className='qt-layout-upload';button.type='button';name.setAttribute('role','status');
   button.onclick=()=>input.click();const ctx={button,name,file:input.files?.[0]?.name||''};rows.set(input,ctx);
   input.addEventListener('change',()=>{ctx.file=input.files?.[0]?.name||'';update()});
   // Cancellation deliberately leaves the displayed prior filename and original state unchanged.
   row.append(button,name);(input.closest('label')||input).after(row);input.hidden=true;
  }
  update();
 }
 let scheduled=false;
 new MutationObserver(records=>{
  if(scheduled||!records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)&&!r.target.closest?.('.qt-layout-upload')))return;
  scheduled=true;queueMicrotask(()=>{scheduled=false;mount()});
 }).observe(document.body,{subtree:true,childList:true});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 mount();
}

