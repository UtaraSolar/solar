(function(){
 'use strict';
 const node=(tag,value='',cls='')=>{const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el;};
 window.AGImportFlow=Object.freeze({mount({schema,getData,apply,getVersion,tr,notice,elementIds={},allowAi=true,workspaceUrl='',parse=source=>AGImportModel.parse(source)}){
  const $=id=>document.getElementById(elementIds[id]||id);let snapshot=null,lastSource='',working=false;
  const label=id=>schema.find(s=>s[0]===id)?.[document.documentElement.lang==='en'?3:2]||id;
  const status=node('p','','muted');status.id='importStatus';status.setAttribute('role','status');$('parseText').after(status);
  const ai=node('button');ai.type='button';ai.id='aiExtract';ai.hidden=!allowAi;status.before(ai);
  const refreshCopy=()=>{ai.textContent=tr('AI 整理设备文字','AI: organise equipment text');status.textContent=snapshot?tr('已确认导入；核对记录仅保留在本次页面，关闭后清除。','Import confirmed. Source checks remain in this page session only.'):tr('先本机识别并核对；不规则设备文字可选用 AI。','Extract and review locally first; AI is optional for irregular equipment text.');};
  async function review(source,result,suggestions=[]){
   const version=getVersion(),before=JSON.stringify(getData());
   return new Promise(resolve=>{
    const dialog=node('dialog');dialog.id='agImportReview';dialog.setAttribute('aria-labelledby','agImportTitle');
    const title=node('h2',tr('逐项核对，再填入','Review each field before applying'));title.id='agImportTitle';
    dialog.append(title,node('p',tr('勾选要填入的字段。已有资料会显示在旁边；取消不会改动表单。','Select the fields to apply. Existing entries appear alongside them; cancelling leaves the form unchanged.')));
    const unsupported=workspaceUrl&&(result.needsWorkspace||Object.entries(result.fields).some(([id,value])=>!schema.some(s=>s[0]===id)&&AGCommercial.meaningful(value)));
    if(unsupported){dialog.append(node('p',tr('此主站表单没有附加商业设备栏。为避免遗漏数量或设备，请使用 AG 协议工作台核对并生成；本次不会写入主站表单。','This main-site form has no additional commercial equipment fields. Use the Agreement Workspace to review and generate without losing device details. This import will not write to the main-site form.'),'guard'));const link=node('a',tr('打开 AG 协议工作台','Open Agreement Workspace'));link.href=workspaceUrl;dialog.append(link);}
    const fields=new Set([...Object.keys(result.fields),...Object.keys(result.conflicts),...suggestions.map(s=>s.field)]),rows=[];
    for(const id of fields){if(!schema.some(s=>s[0]===id))continue;
     const choices=[];
     if(Object.hasOwn(result.fields,id))choices.push({value:result.fields[id],evidence:result.evidence[id],origin:'local'});
     for(const value of result.conflicts[id]||[])choices.push({value,evidence:result.evidence[id],origin:'conflict'});
     for(const item of suggestions.filter(s=>s.field===id))if(!choices.some(c=>AGImportModel.equal(id,c.value,item.value)))choices.push({value:item.value,evidence:item.evidence,origin:'ai'});
     const row=node('article','','import-row'),top=node('label','','import-row-heading'),check=node('input');check.type='checkbox';check.dataset.field=id;check.checked=!result.fileSource&&choices[0]?.origin==='local';
     top.append(check,node('strong',label(id)));row.append(top,node('p',tr('当前：','Current: ')+(getData()[id]||tr('（空）','(blank)'))));
     const picker=node('select');picker.setAttribute('aria-label',label(id));
     choices.forEach((c,i)=>{const opt=node('option',(c.origin==='ai'?'AI · ':c.origin==='conflict'?tr('待选择 · ','Choose · '):tr('本机 · ','Local · '))+(c.value||tr('无／清空','None / clear')));opt.value=String(i);picker.append(opt);});
     const evidence=node('pre',choices[0]?.evidence||tr('未定位到原文，请手动核对。','Source excerpt not located; check manually.'));
     const edit=node(id==='address'||id==='icAddress'?'textarea':'input');edit.value=choices[0]?.value||'';edit.maxLength=id==='address'||id==='icAddress'?3000:300;edit.setAttribute('aria-label',tr('核对后修改：','Edit after review: ')+label(id));
     picker.onchange=()=>{const choice=choices[Number(picker.value)];evidence.textContent=choice.evidence||'';edit.value=choice.value||'';check.checked=true;};
     edit.oninput=()=>{check.checked=true;ack.checked=false;accept.disabled=true;};
     row.append(picker,node('small',tr('确认填写值（可修改）','Confirmed value (editable)')),edit,node('small',tr('原文依据','Source evidence')),evidence);dialog.append(row);rows.push({id,check,picker,choices,edit});
    }
    if(!Object.hasOwn(result.fields,'sysPrice'))dialog.append(node('p',tr('本次未识别到可确认的总价。现有总价不会被改动，请确认它仍适用于本次报价：','No confirmed total was identified. The current total stays unchanged; confirm it applies to this quotation: ')+(getData().sysPrice||tr('（空，请手动填写）','(blank; enter manually)')),'guard'));
    for(const warning of result.warnings)dialog.append(node('p',warning[document.documentElement.lang==='en'?'en':'cn'],'guard'));
    if(Object.keys(result.contacts).length)dialog.append(node('p',tr('电话与邮箱已识别，母版没有对应位置，不填入协议或草稿。','Phone/email detected. The master has no matching fields; they are not inserted into the agreement or draft.'),'muted'));
    if(!rows.length)dialog.append(node('p',tr('没有可确认的字段，请手动填写或尝试 AI 设备整理。','No fields available. Enter them manually or try AI equipment extraction.')));
    const ackLabel=node('label','','import-row-heading'),ack=node('input');ack.type='checkbox';ack.id='importAcknowledge';ackLabel.append(ack,node('span',tr('我已核对所选资料及其原文。','I have checked the selected details against the source.')));dialog.append(ackLabel);
    const actions=node('div','','import-actions'),cancel=node('button',tr('取消','Cancel')),accept=node('button',tr('确认填入所选字段','Apply selected fields'));cancel.type=accept.type='button';accept.id='importApply';accept.disabled=true;accept.className='primary';
    const controls=()=>accept.disabled=!!unsupported||!ack.checked||!rows.some(r=>r.check.checked);dialog.addEventListener('change',controls);
    let applied=false;cancel.onclick=()=>dialog.close();
    accept.onclick=()=>{
     if(accept.disabled)return;
     if(version!==getVersion()||before!==JSON.stringify(getData())){notice('表单已变化，请重新识别核对。','Form changed. Extract and review again.');dialog.close();return;}
     const selected={},origins={},evidence={...result.evidence},sourceFields={...result.fields};
     for(const row of rows)if(row.check.checked){const c=row.choices[Number(row.picker.value)],value=row.edit.value.trim();selected[row.id]=value;if(!Object.hasOwn(sourceFields,row.id))sourceFields[row.id]=c.value;evidence[row.id]=c.evidence||'';origins[row.id]=value===c.value?c.origin:'manual';}
     snapshot={fields:sourceFields,evidence,origins};lastSource=source;apply(selected);$('pasteText').value='';applied=true;dialog.close();refreshCopy();notice('已填入所选字段；可随时查看三方核对。','Selected fields applied. You can open the cross-check at any time.');
    };
    actions.append(cancel,accept);dialog.append(actions);dialog.addEventListener('close',()=>{dialog.remove();resolve(applied);},{once:true});document.body.append(dialog);dialog.showModal();cancel.focus();
   });
  }
  $('parseText').onclick=async()=>{
   if(working)return;const source=$('pasteText').value;if(!source.trim()){notice('请先粘贴 Quotation / Invoice 内容。','Paste the quotation / invoice text first.');return;}
   working=true;try{await review(source,parse(source));}catch(e){status.textContent=e.message;}finally{working=false;}
  };
  ai.onclick=async()=>{
   if(working)return;const source=$('pasteText').value.trim()||lastSource;if(!source){notice('请先粘贴要识别的内容。','Paste the text to extract first.');return;}
   working=true;ai.disabled=true;const version=getVersion();
   try{
    const excerpt=AGImportModel.equipmentExcerpt(source);if(!excerpt)throw Error(tr('没有可发送的设备文字；客户与金额资料请本机识别或手动填写。','No equipment text available. Keep customer and price details in local/manual entry.'));
    const client=await import('./ai-import.mjs');
    const suggestions=await client.extract(excerpt,message=>status.textContent=message);
    if(suggestions&&version===getVersion()&&source===($('pasteText').value.trim()||lastSource))await review(source,parse(source),suggestions);
    else if(suggestions)notice('资料已变化，本次 AI 结果未应用。','Details changed. This AI result was not applied.');
   }catch(e){status.textContent=e.message;}finally{working=false;ai.disabled=false;}
  };
  const observer=new MutationObserver(()=>{document.getElementById('agImportReview')?.close();refreshCopy();});observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  refreshCopy();return {review,getSnapshot:()=>snapshot,reset(){snapshot=null;lastSource='';document.getElementById('agImportReview')?.close();refreshCopy();}};
 }});
})();
