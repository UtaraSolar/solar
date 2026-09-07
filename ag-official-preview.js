/* Read-only content preview of the same filled OOXML used for Word download. */
(function(){
  const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const direct=(node,name)=>[...node.children].filter(el=>el.namespaceURI===W&&el.localName===name);
  const value=node=>node?.getAttributeNS(W,'val');
  function paragraph(source){
    const p=document.createElement('p');
    const props=direct(source,'pPr')[0];
    const align=value(props&&direct(props,'jc')[0]);
    if(['center','right'].includes(align)) p.style.textAlign=align;
    for(const run of source.getElementsByTagNameNS(W,'r')){
      const span=document.createElement('span');
      const rpr=direct(run,'rPr')[0];
      if(rpr){
        if(direct(rpr,'b').some(x=>!['0','false'].includes(value(x))))span.style.fontWeight='700';
        if(direct(rpr,'i').some(x=>!['0','false'].includes(value(x))))span.style.fontStyle='italic';
        if(direct(rpr,'u').some(x=>value(x)!=='none'))span.style.textDecoration='underline';
      }
      for(const child of run.children){
        if(child.localName==='t')span.append(document.createTextNode(child.textContent));
        if(child.localName==='tab')span.append(document.createTextNode('    '));
        if(child.localName==='br'&&value(child)!=='page')span.append(document.createElement('br'));
      }
      p.append(span);
    }
    if(!p.textContent.trim())p.className='ag-official-blank';
    return p;
  }
  function blocks(source,target){
    for(const child of source.children){
      if(child.localName==='p')target.append(paragraph(child));
      if(child.localName==='tbl'){
        const table=document.createElement('table');
        for(const row of direct(child,'tr')){
          const tr=document.createElement('tr');
          for(const cell of direct(row,'tc')){
            const td=document.createElement('td');
            const tcPr=direct(cell,'tcPr')[0];
            const span=Number(value(tcPr&&direct(tcPr,'gridSpan')[0])||1);
            if(span>1)td.colSpan=span;
            blocks(cell,td);tr.append(td);
          }
          table.append(tr);
        }
        target.append(table);
      }
    }
  }
  window.renderOfficialAgreementPreview=async function(data,host,en){
    const ticket=String(Number(host.dataset.agRender||0)+1);host.dataset.agRender=ticket;
    const zip=await window.buildOfficialAgreementPackage(data);
    const xml=await zip.file('word/document.xml').async('string');
    if(host.dataset.agRender!==ticket)return;
    const parsed=new DOMParser().parseFromString(xml,'application/xml');
    if(parsed.querySelector('parsererror'))throw new Error('Agreement preview could not be read.');
    if(!document.getElementById('agOfficialPreviewStyle')){
      const style=document.createElement('style');style.id='agOfficialPreviewStyle';
      style.textContent='.ag-official-note{font-size:12px;line-height:1.6;color:#c4ced8;padding:12px 0}.ag-official-paper{box-sizing:border-box;width:100%;min-width:0;padding:24px;color:#141414;background:#fff;border-radius:8px;font:14px/1.55 Calibri,Arial,sans-serif;overflow-wrap:anywhere}.ag-official-paper p{font:inherit;color:inherit;margin:0 0 10px;white-space:pre-wrap}.ag-official-paper .ag-official-blank{height:8px;margin:0}.ag-official-paper table{border-collapse:collapse;table-layout:fixed;width:100%;margin:14px 0;color:#141414}.ag-official-paper td{border:1px solid #555;padding:8px;vertical-align:top;overflow-wrap:anywhere}.ag-official-paper td:first-child:not(:last-child){width:19%}.ag-official-paper td p{margin:0 0 7px}@media(max-width:600px){.ag-official-paper{padding:16px;font-size:13px}}';
      document.head.append(style);
    }
    const note=document.createElement('div');note.className='ag-official-note';
    note.textContent=en?'Complete agreement content · 03.09.2026. Values match the Word download; final pagination and signature lines are shown in Word.':'03.09.2026 完整协议内容。填写资料与下载的 Word 一致；正式分页及签名线位置请在 Word 中核对。';
    const paper=document.createElement('article');paper.className='ag-official-paper';
    paper.setAttribute('aria-label',en?'Complete agreement content':'完整协议内容');
    blocks(parsed.getElementsByTagNameNS(W,'body')[0],paper);
    host.replaceChildren(note,paper);
  };
})();

