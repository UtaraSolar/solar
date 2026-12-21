/* Local-only document extraction. Never writes form fields or sends files to AI. */
(function(){
 'use strict';
 const LIMIT=12*1024*1024,PIXELS=4e6;
 const el=(tag,value='')=>{const n=document.createElement(tag);n.textContent=value;return n;};
 function rows(items){
  const lines=[];
  for(const item of items.filter(i=>i.str?.trim()).sort((a,b)=>b.transform[5]-a.transform[5]||a.transform[4]-b.transform[4])){
   let row=lines.find(r=>Math.abs(r.y-item.transform[5])<Math.max(3,(item.height||10)*.3));
   if(!row){row={y:item.transform[5],items:[]};lines.push(row);}row.items.push(item);
  }
  return lines.map(r=>r.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join(' ')).join('\n');
 }
 window.AGFileImport=Object.freeze({rows,mount({button,tr,review,getVersion}){
  let current=null;
  const chooser=el('input');chooser.type='file';chooser.accept='.pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp';chooser.hidden=true;button.after(chooser);
  button.onclick=()=>chooser.click();
  chooser.onchange=async()=>{
   const file=chooser.files[0];chooser.value='';if(!file)return;
   if(file.size>LIMIT){alert(tr('文件超过 12 MB，请只上传报价页或压缩截图。','File exceeds 12 MB. Use the quotation page or a smaller screenshot.'));return;}
   current?.close();
   const dialog=el('dialog');dialog.id='agFileImport';dialog.className='file-import';current=dialog;
   const revision=getVersion(),heading=el('h2',tr('文件识别 · 先核对，再填入','File extraction · review before applying'));
   const privacy=el('p',tr('文件仅在本机处理，不上传、不调用 AI、不保存进草稿。识别可能有误，尤其型号 0/O、1/I、数量、金额和表格列；请对照原图修正。','Files stay on this device: no upload, AI call or draft storage. Check the image for OCR errors, especially model 0/O and 1/I, quantities, amounts and table columns.'));
   const source=el('p',file.name),tools=el('div'),pageSelect=el('select'),rotate=el('button',tr('旋转 90°','Rotate 90°')),extract=el('button',tr('提取本页文字','Extract page text')),ocr=el('button',tr('本机 OCR（英文／中文）','Local OCR (English / Chinese)'));
   const canvas=el('canvas'),output=el('textarea'),status=el('p'),cancel=el('button',tr('取消／关闭','Cancel / close')),next=el('button',tr('核对文字后，逐项确认','Review text, then confirm fields'));
   canvas.id='agFileCanvas';output.id='agFileText';output.rows=10;output.setAttribute('aria-label',tr('识别文字，可手动修正','Extracted text; editable'));status.id='agFileStatus';status.setAttribute('role','status');next.id='agFileNext';ocr.id='agFileOcr';extract.id='agFileExtract';pageSelect.id='agFilePage';
   [rotate,extract,ocr,cancel,next].forEach(b=>b.type='button');next.disabled=true;extract.disabled=ocr.disabled=rotate.disabled=true;tools.className='file-tools';tools.append(pageSelect,rotate,extract,ocr);const actions=el('div');actions.className='file-tools';actions.append(cancel,next);dialog.append(heading,privacy,source,tools,canvas,status,output,actions);document.body.append(dialog);dialog.showModal();cancel.focus();
   let closed=false,pdf=null,task=null,renderTask=null,worker=null,bitmap=null,url=null,angle=0,pageText='',running=false,generation=0,timer=null;
   const alive=()=>!closed&&dialog.isConnected;
   const setBusy=value=>{running=value;pageSelect.disabled=rotate.disabled=extract.disabled=ocr.disabled=value;next.disabled=value||!output.value.trim();};
   const tell=value=>{if(alive())status.textContent=value;};
   const clearText=()=>{pageText='';output.value='';next.disabled=true;};
   async function cleanup(){if(closed)return;closed=true;generation++;clearTimeout(timer);dialog.remove();if(current===dialog)current=null;try{renderTask?.cancel();}catch{}try{await worker?.terminate();}catch{}worker=null;try{await task?.destroy();}catch{}bitmap?.close?.();if(url)URL.revokeObjectURL(url);canvas.width=canvas.height=0;output.value='';}
   dialog.addEventListener('close',cleanup,{once:true});cancel.onclick=()=>dialog.close();
   async function render(){
    if(!alive()||running)return;clearText();setBusy(true);const run=++generation;
    try{
     if(pdf){const page=await pdf.getPage(Number(pageSelect.value));const v=page.getViewport({scale:1,rotation:(page.rotate+angle)%360});const scale=Math.min(2,Math.sqrt(PIXELS/(v.width*v.height)));const viewport=page.getViewport({scale,rotation:(page.rotate+angle)%360});canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);renderTask=page.render({canvasContext:canvas.getContext('2d'),viewport});await renderTask.promise;if(!alive()||run!==generation)return;pageText=rows((await page.getTextContent()).items);page.cleanup();}
     else{const swap=angle%180!==0,w=swap?bitmap.height:bitmap.width,h=swap?bitmap.width:bitmap.height,scale=Math.min(1,Math.sqrt(PIXELS/(w*h)));canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angle*Math.PI/180);ctx.drawImage(bitmap,-bitmap.width*scale/2,-bitmap.height*scale/2,bitmap.width*scale,bitmap.height*scale);ctx.setTransform(1,0,0,1,0,0);}
     tell(tr('原图已准备。PDF 优先提取文字；扫描件或截图可选择本机 OCR。','Image ready. Extract PDF text first; use local OCR for scans or screenshots.'));
    }catch(e){if(alive())tell(tr('读取失败：','Read failed: ')+e.message);}finally{if(alive()){setBusy(false);extract.disabled=!pdf;}}
   }
   pageSelect.onchange=render;rotate.onclick=()=>{angle=(angle+90)%360;render();};rotate.id='agFileRotate';
   extract.onclick=()=>{output.value=pageText;next.disabled=!pageText.trim();tell(pageText.trim().length<60?tr('文字层较少，可能是扫描页；请选择本机 OCR，并核对原图。','Sparse text layer; this may be a scan. Use local OCR and compare the image.'):tr('文字已提取。表格列可能需要手动重排；请核对后继续。','Text extracted. Table columns may need manual rearrangement; review before continuing.'));};
   output.oninput=()=>next.disabled=running||!output.value.trim();
   ocr.onclick=async()=>{
    if(running||!alive())return;
    if(!confirm(tr('免费本机识别：首次需下载识别资源，不上传文件。识别结果不是准确保证，必须核对原图。继续？','Free local OCR: the first use downloads recognition assets, not your file. Results may be wrong and require image review. Continue?')))return;
    setBusy(true);tell(tr('正在准备本机识别…可随时关闭取消。','Preparing local OCR… close to cancel.'));
    try{
     if(!window.Tesseract){await new Promise((resolve,reject)=>{const script=el('script');const deadline=setTimeout(()=>{script.remove();reject(Error(tr('识别资源加载超时，请检查网络后重试。','OCR assets timed out. Check the connection and retry.')));},15000);script.src=new URL('../vendor/ocr/tesseract.min.js',document.baseURI).href;script.onload=()=>{clearTimeout(deadline);resolve();};script.onerror=()=>{clearTimeout(deadline);script.remove();reject(Error(tr('识别资源不可用，请重试或手动填写。','OCR assets unavailable. Retry or enter manually.')));};document.head.append(script);});}
     if(!alive())return;
     const base=new URL('../vendor/ocr/',document.baseURI).href;
     let abandoned=false;const loading=Tesseract.createWorker('eng+chi_sim',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base+'lang/',workerBlobURL:false,cacheMethod:'none',logger:m=>{if(alive()&&m.progress)tell(tr('本机识别中 ','Local OCR ')+Math.round(m.progress*100)+'%');}});
     loading.then(w=>{if(abandoned||!alive())w.terminate().catch(()=>{});},()=>{});
     try{worker=await Promise.race([loading,new Promise((_,reject)=>{timer=setTimeout(()=>{abandoned=true;reject(Error(tr('识别引擎准备超时，请检查网络后重试。','OCR engine preparation timed out. Check the connection and retry.')));},30000);})]);}finally{clearTimeout(timer);}
     if(!alive()){await worker.terminate();worker=null;return;}
     const result=await Promise.race([worker.recognize(canvas),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(tr('识别超时，请裁切图片或使用复制粘贴。','OCR timed out. Crop the image or use copy/paste.'))),90000);})]);if(!alive())return;
     output.value=result.data.text.slice(0,200000);tell(tr('识别完成，可信度仅供参考：','OCR complete; indicative confidence: ')+Math.round(result.data.confidence)+'%. '+tr('请逐项对照原图，低清晰度、表格及型号可能识别错误。','Compare every field against the image. Low resolution, tables and model codes may be misread.'));
    }catch(e){if(alive())tell(tr('识别未完成，可改用复制粘贴或手动填写：','OCR did not complete. Use copy/paste or manual entry: ')+e.message);}finally{clearTimeout(timer);try{await worker?.terminate();}catch{}worker=null;if(alive()){setBusy(false);extract.disabled=!pdf;}}
   };
   next.onclick=async()=>{
    if(running||!output.value.trim())return;
    if(revision!==getVersion()){tell(tr('表单已变化，请关闭后重新导入。','Form changed. Close and import again.'));return;}
    next.disabled=true;
    try{const result=AGImportModel.parse(output.value);result.fileSource=true;result.warnings.unshift({cn:'文件识别可能漏字段或混淆表格列。所有字段默认不勾选；请对照原图逐项选择，缺失资料须手动补齐。',en:'File extraction may miss fields or confuse table columns. No fields are preselected: compare the image and select each value. Enter missing details manually.'});await review(output.value,result);}catch(e){tell(e.message);}finally{if(alive())next.disabled=!output.value.trim();}
   };
   try{
    const bytes=new Uint8Array(await file.arrayBuffer());if(!alive())return;
    if(String.fromCharCode(...bytes.slice(0,5))==='%PDF-'){
     const lib=await import('../vendor/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdf.worker.min.mjs',document.baseURI).href;
     task=lib.getDocument({data:bytes,isEvalSupported:false});task.onPassword=()=>{tell(tr('加密 PDF 暂不支持，请先自行解密或使用截图。','Encrypted PDFs are not supported. Use an unlocked copy or screenshot.'));task.destroy();};pdf=await task.promise;if(!alive())return;if(pdf.numPages>100)throw Error(tr('超过 100 页，请只提供报价相关页。','More than 100 pages. Provide only the quotation pages.'));
     for(let i=1;i<=pdf.numPages;i++){const option=el('option',tr('第 ','Page ')+i);option.value=i;pageSelect.append(option);}
    }else{
     if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error(tr('仅支持 PDF、PNG、JPG、WebP。','Only PDF, PNG, JPG and WebP are supported.'));
     bitmap=await createImageBitmap(file);if(!alive()){bitmap.close();return;}if(bitmap.width*bitmap.height>24e6)throw Error(tr('图片过大，请裁切为单页截图。','Image too large. Crop to a single-page screenshot.'));pageSelect.hidden=true;
    }
    await render();
   }catch(e){if(alive()){tell(tr('无法打开文件：','Cannot open file: ')+e.message);extract.disabled=ocr.disabled=rotate.disabled=true;}}
  };
  return {reset(){current?.close();}};
 }});
})();
