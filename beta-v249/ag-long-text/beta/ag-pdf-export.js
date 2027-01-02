/* Official fixed-layout PDF: customer data stays on this device. */
(function(){
  const assetBase=new URL('.',document.currentScript.src);
  let previewUrl='';
  let previewRun=0,previewDocument=null;
  window.showAgPdfPreview=async function(blob,options={}){
    const en=typeof curLang!=='undefined'&&curLang==='en';
    let dialog=document.getElementById('agPdfDialog');
    if(!dialog){
      dialog=document.createElement('dialog');dialog.id='agPdfDialog';
      dialog.style.cssText='width:min(1100px,94vw);height:90dvh;padding:16px;border:1px solid #546373;border-radius:16px;background:#101923;color:#fff;';
      dialog.innerHTML='<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px"><strong style="flex:1">官方 PDF · Official PDF</strong><a id="agPdfSave" style="color:#ffda76" download="Solar_Installation_Agreement.pdf">下载 / Download</a><button type="button">关闭 / Close</button></div><iframe title="Official agreement PDF" style="width:100%;height:calc(100% - 52px);border:0;background:white"></iframe>';
      dialog.querySelector('button').onclick=()=>dialog.close();
      dialog.addEventListener('close',()=>{previewRun++;previewDocument?.destroy();previewDocument=null;URL.revokeObjectURL(previewUrl);previewUrl='';});
      document.body.append(dialog);
    }
    if(previewUrl)URL.revokeObjectURL(previewUrl);
    dialog.querySelector('strong').textContent=options.review?(en?'2027 REVIEW DRAFT · NOT FOR SIGNATURE':'2027 审核草稿 · 不可签署'):options.custom?(en?'Custom PDF · Browser pagination':'自定义 PDF · 网页分页'):(en?'Official PDF':'官方 PDF');
    dialog.querySelector('a').download=options.filename||'Solar_Installation_Agreement.pdf';
    dialog.querySelector('a').textContent=en?'Download':'下载';
    dialog.querySelector('button').textContent=en?'Close':'关闭';
    previewUrl=URL.createObjectURL(blob);
    const oldFrame=dialog.querySelector('iframe');
    if(oldFrame){const pages=document.createElement('div');pages.id='agPdfPages';pages.style.cssText='height:calc(100% - 72px);overflow:auto;background:#68717b;';oldFrame.replaceWith(pages);}
    dialog.querySelector('a').href=previewUrl;
    dialog.showModal();
    const run=++previewRun,container=dialog.querySelector('#agPdfPages');
    delete container.dataset.ready;
    container.textContent=en?'Loading PDF…':'正在载入 PDF…';
    try{
      const pdfjs=await import('./vendor/ag-pdf-legacy.min.mjs?v=17032');
      pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/ag-pdf-legacy.worker.min.mjs?v=17032',assetBase).href;
      const pdf=await pdfjs.getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false}).promise;
      if(run!==previewRun){await pdf.destroy();return {state:'cancelled'};}
      previewDocument?.destroy();previewDocument=pdf;container.replaceChildren();
      for(let n=1;n<=pdf.numPages;n++){
        if(run!==previewRun)return {state:'cancelled'};
        const page=await pdf.getPage(n),base=page.getViewport({scale:1});
        const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','PDF page '+n);
        const cssWidth=Math.max(200,container.clientWidth-16),ratio=Math.min(devicePixelRatio||1,2);
        const viewport=page.getViewport({scale:cssWidth/base.width*ratio});
        canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
        canvas.style.cssText='display:block;width:calc(100% - 16px);height:auto;margin:8px;background:white;';container.append(canvas);
        await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
      }
      container.dataset.ready='true';
      return {state:'ready'};
    }catch(error){
      if(run!==previewRun)return {state:'cancelled'};
      container.textContent='预览加载失败，请下载查看 / Preview unavailable. Download the PDF to review. '+error.message;
      const failure=new Error(error.message);failure.code='preview_render_failed';throw failure;
    }
  };
  async function fontBytes(doc,name){
    const {PDFName,PDFDict,PDFArray,decodePDFRawStream}=PDFLib;
    const resources=doc.getPages()[0].node.Resources();
    const fonts=resources.lookup(PDFName.of('Font'),PDFDict);
    let font=fonts.lookup(PDFName.of(name),PDFDict);
    const descendants=font.lookupMaybe(PDFName.of('DescendantFonts'),PDFArray);
    if(descendants)font=descendants.lookup(0,PDFDict);
    const descriptor=font.lookup(PDFName.of('FontDescriptor'),PDFDict);
    const stream=descriptor.lookup(PDFName.of('FontFile2'));
    return decodePDFRawStream(stream).decode();
  }
  // Shared font reader; custom pagination does not alter the official renderer.
  window.AGOfficialPdfFonts=Object.freeze({bytes:fontBytes});
  function wrap(value,font,size,width){
    const lines=[];
    for(const paragraph of String(value).split(/\r?\n/)){
      let line='';
      for(const word of paragraph.split(/\s+/).filter(Boolean)){
        const next=line?line+' '+word:word;
        if(line&&font.widthOfTextAtSize(next,size)>width){lines.push(line);line=word;}else line=next;
      }
      lines.push(line);
    }
    return lines;
  }
  window.buildAgOfficialPdf=async function(values){
    const template=window.__AG_PDF_TEMPLATE__;
    if(!template||!window.PDFLib||!window.fontkit)throw new Error('PDF 组件尚未就绪，请刷新 / Reload to load the PDF components.');
    const doc=await PDFLib.PDFDocument.load(template.pdf);
    doc.registerFontkit(fontkit);
    const regular=await doc.embedFont(await fontBytes(doc,'AGRegular'),{subset:true});
    const bold=await doc.embedFont(await fontBytes(doc,'AGBold'),{subset:true});
    const supported=new Set(regular.getCharacterSet());
    for(const [key,value] of Object.entries(values)){
      if([...String(value??'')].some(c=>!/[\r\n\t]/.test(c)&&!supported.has(c.codePointAt(0)))){
        const label=({ADDRESS:'安装地址 / Installation address',IC_ADDRESS:'身份证／注册地址 / IC or registered address',CUSTNAME:'顾客／公司名称 / Customer or company name'})[key]||key;
        const failure=new Error(label+'：公司原版 PDF 暂不支持这里的部分文字。可以填写英文或不带声调的汉语拼音，例如 CHEN WEI MING；地址请使用对应的英文／马来文地址。请按客户证件或已确认资料填写，不要随意翻译；系统不会自动改写。 / This company PDF cannot display some characters in this field. English or unaccented Hanyu Pinyin (e.g. CHEN WEI MING) is accepted. Use the corresponding English/Malay address. Follow verified customer details; no automatic transliteration is applied.');
        failure.code='unsupported_characters';failure.field=key;throw failure;
      }
    }
    for(const slot of template.slots){
      if(slot.paragraph===280){
        const page=doc.getPages()[slot.page],size=slot.size;
        const prefix=slot.text.split('{{SYSPRICE}}')[0].trimEnd();
        const amount=String(values.SYSPRICE??'');
        const tail=amount+' only';
        if(regular.widthOfTextAtSize(prefix,size)>slot.width||bold.widthOfTextAtSize(tail,size)>slot.width)
          {const failure=new Error('总价超出原版填写区域 / Total price exceeds the original field area.');failure.code='original_field_overflow';failure.field='SYSPRICE';throw failure;}
        const y=page.getHeight()-slot.baseline;
        page.drawText(prefix,{x:slot.x,y,size,font:regular});
        page.drawText(tail,{x:slot.x,y:y-14.64,size,font:bold});
        const start=slot.x+bold.widthOfTextAtSize(amount+' ',size);
        page.drawLine({start:{x:start,y:y-16},end:{x:start+bold.widthOfTextAtSize('only',size),y:y-16},thickness:.6});
        continue;
      }
      const text=slot.text.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
        const value=String(values[key]??'');
        // An address newline is formatting, not omitted content. Rewrap within
        // the verified fixed region rather than spending a line on every paste break.
        return ['ADDRESS','IC_ADDRESS'].includes(key)?value.replace(/\s+/g,' ').trim():value;
      });
      const font=slot.bold?bold:regular;
      let size=slot.size,lines=wrap(text,font,size,slot.width);
      const fits=()=>lines.length<=slot.maxLines&&lines.every(line=>font.widthOfTextAtSize(line,size)<=slot.width);
      const addressField=/\{\{(?:IC_ADDRESS|ADDRESS)\}\}/.test(slot.text);
      while(!fits()&&size>10&&!addressField){size=Math.max(10,size-.25);lines=wrap(text,font,size,slot.width);}
      // Long names and addresses: smaller type, and as many lines as the same area holds. Only when the text would otherwise not
      // fit at all, so every agreement that fitted before is drawn exactly as before. Nothing is shortened.
      let step=slot.lineHeight||14.64,lift=0;
      if(!fits()&&!slot.lineHeight){
        const one=slot.maxLines===1;
        for(let s=Math.min(size,one?9.75:11.75);s>=7;s-=.25){
          const gap=Math.max(s*1.12,8),room=one?(s<=8?2:1):Math.floor(((slot.maxLines-1)*14.64)/gap)+1,now=wrap(text,font,s,slot.width);
          if(now.length>room||now.some(line=>font.widthOfTextAtSize(line,s)>slot.width))continue;
          size=s;lines=now;step=gap;lift=one&&now.length===2?gap/2:0;break;
        }
      }
      const drawn=lines.length<=slot.maxLines||step!==(slot.lineHeight||14.64);
      if(!drawn||lines.some(line=>font.widthOfTextAtSize(line,size)>slot.width)){
        const key=slot.text.match(/\{\{(\w+)\}\}/)?.[1]||'',address=['ADDRESS','IC_ADDRESS'].includes(key);
        const failure=new Error(address?'第 '+(slot.page+1)+' 页 '+(key==='IC_ADDRESS'?'身份证／注册地址':'安装地址')+' 超出原版 PDF 区域。完整地址已保留，请下载 Word 核对排版，不要删减真实地址。 / Full address retained. Download Word to review; the original PDF field is too small.':'第 '+(slot.page+1)+' 页填写区域不足。完整资料已保留，请下载 Word 核对排版，不要删减真实资料。 / Full details retained. Download Word to review; the original PDF field is too small.');
        failure.code='original_field_overflow';failure.field=key;failure.page=slot.page+1;throw failure;
      }
      const page=doc.getPages()[slot.page];
      lines.forEach((line,i)=>page.drawText(line,{x:slot.x,y:page.getHeight()-slot.baseline+lift-i*step,size,font,color:PDFLib.rgb(0,0,0)}));
    }
    doc.setTitle('Solar Installation Agreement');
    doc.setSubject('Official agreement 03.09.2026');
    return new Blob([await doc.save()],{type:'application/pdf'});
  };
})();
