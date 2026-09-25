/* Standalone Beta. Explicit local saving only; never imports internal auth/CRM. */
'use strict';
window.curLang=new URLSearchParams(location.search).get('lang')==='en'?'en':'cn';
const $=id=>document.getElementById(id), tr=(cn,en)=>curLang==='en'?en:cn;
const schema=[
 ['invoiceNo','customer','SP 单号（选填）','Invoice number (optional)','text','SP2609/001'],
 ['agreeDateIso','customer','协议日期','Agreement date','date','',true],
 ['custName','customer','顾客／公司名称','Customer / company name','text','',true],
 ['icNo','customer','身份证／公司注册号','IC / company registration no.','text','',true],
 ['address','customer','安装地址','Installation address','textarea','',true],
 ['icAddress','customer','身份证／注册地址（选填）','IC / registered address (optional)','textarea',''],
 ['sysSize','system','系统容量 (kWp)','System size (kWp)','text','9.92',true],
 ['sysPrice','system','系统总价 (RM)','System price (RM)','text','33,800.00',true],
 ['panelModel','system','太阳能板品牌与型号','Panel brand and model','text','',true],
 ['panelQty','system','太阳能板数量','Number of panels','text','16 PCS',true],
 ['systemType','system','逆变器类型','Inverter type','select',''],
 ['inverterModel','system','逆变器品牌与型号','Inverter brand and model','text','',true],
 ['pcsModel','system','PCS 型号（微逆必填）','PCS model (required for microinverter)','text',''],
 ['batteryModel','system','电池品牌与型号（无电池留空）','Battery brand / model (blank if none)','text',''],
 ['batteryQty','system','电池数量','Number of batteries','text',''],
 ['salesName','signer','公司授权签署人','Company authorised signer','text','',true],
 ['companySignerTitle','signer','签署人职位','Signer title','text','',true],
 ['companyWitness','signer','公司见证人姓名','Company witness name','text',''],
 ['companyWitnessIc','signer','公司见证人身份证号','Company witness IC no.','text',''],
 ['customerWitness','signer','顾客见证人姓名','Customer witness name','text',''],
 ['customerWitnessIc','signer','顾客见证人身份证号','Customer witness IC no.','text','']
];
let step=0,changes={},clauses=[],dirty=false,busy=false,pdfCache=null;
const customModels=new Set();
let reviewedData='';
const reviewReminder=()=>tr('工具仅辅助填写，不代替销售核对。发送或签署前，请检查客户资料、设备型号及数量、系统容量、金额、付款条款及授权签署人，并逐页检查成品。销售人员须对自己核对确认后发出的资料负责；有疑问先向主管确认。','This tool assists preparation, not the sales review. Before sending or signing, check customer details, equipment and quantities, capacity, amounts, payment terms and authorised signers, and inspect every output page. Sales staff are responsible for the information they verify and send. Ask a supervisor if unsure.');
const draftKey='spower-ag-independent-beta-20260924';
// Custom Word edits preserve the source package. No alternative PDF renderer.
let customAcknowledged=false;
const customReminder=()=>tr('自定义只影响本次客户，不会更改公司母版。条款修改须经公司授权审核；销售须核对改动、编号及引用，并对确认后发出的内容负责。文字变长可能自然增加页数，请在 Word 中逐页检查后另存 PDF。确认了解后进入？','Custom changes apply only to this customer, not the company master. Clause changes require company-authorised review. Sales must check edits, numbering and references and are responsible for confirmed content they send. Longer text may add pages. Review every page in Word before saving as PDF. Continue?');
const text=(tag,value,className)=>{const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el;};
function data(){
 const d={agreementTemplateVersion:'2026-09-03'};
 for(const [id]of schema)d[id]=$(id).value.trim();
 if(d.batteryModel){const quantity=d.batteryQty.match(/^(\d+)\s*(?:units?)?$/i);if(quantity)d.batteryQty=Number(quantity[1])+' UNIT';}
 else d.batteryQty='';
 d.custName=d.custName.toUpperCase();return d;
}
function populate(d){customModels.clear();reviewedData='';customAcknowledged=false;for(const [id]of schema)$(id).value=String(d[id]??(id==='systemType'?'hybrid':''));}
function snapshot(){return {format:'spower-ag-beta',version:1,template:'2026-09-03',savedAt:new Date().toISOString(),data:data(),changes};}
function update(){
 syncEquipment();
 updateCapacity();
 if($('salesReminder'))$('salesReminder').textContent=reviewReminder();
 $('summaryName').textContent=$('custName').value||tr('新客户协议','New agreement');
 const count=Object.keys(changes).length;
 $('summaryMode').textContent=count?tr('自定义草稿','Custom draft'):tr('公司原版','Company original');
 $('missingCount').textContent=AGValidation.missing(data()).length;
 $('changeCount').textContent=count;
 $('exportGuard').hidden=!count;
 $('exportGuard').textContent=tr('自定义已开启：先查看改动，再下载自定义 Word。须经公司授权审核并逐页检查后使用。自定义 PDF 暂不支持，请在 Word 中另存 PDF；不会下载未应用改动的原版 PDF。','Custom enabled: review changes, then download Custom Word. Company-authorised review and page-by-page checks are required. Custom PDF is not available; save as PDF in Word. The tool will not export an unchanged PDF instead.');
 for(const id of ['previewPdf','downloadPdf'])$(id).disabled=busy||!!count;
 $('downloadWord').disabled=busy;
 $('downloadWord').textContent=count?tr('下载自定义 Word','Download Custom Word'):tr('下载 Word','Download Word');
 $('pcsModel').closest('label').hidden=$('systemType').value!=='micro';
 $('batteryQty').required=!!$('batteryModel').value.trim();
 $('batteryQty').closest('label').hidden=!$('batteryModel').value.trim();
 $('pcsModel').required=$('systemType').value==='micro';
}
function invalidate(){dirty=true;pdfCache=null;$('status').textContent='';update();}
function syncEquipment(){
 for(const [id,models]of Object.entries(AGEquipment)){
  const picker=$(id+'Picker');if(!picker)continue;
  const value=$(id).value.trim();
  const custom=customModels.has(id)||(!!value&&!models.includes(value));
  picker.value=custom?'custom':models.includes(value)?value:id==='batteryModel'?'none':'';
  $(id).hidden=!custom;
  $(id+'Hint').hidden=!custom;
  $(id).closest('.field').querySelector('label').htmlFor=custom?id:picker.id;
  const field=schema.find(s=>s[0]===id);
  picker.setAttribute('aria-label',tr('选择常用型号：','Choose a model: ')+field[curLang==='en'?3:2]);
 }
}
function equipmentPicker(id,container){
 const picker=document.createElement('select');picker.id=id+'Picker';
 const option=(value,cn,en)=>{const o=text('option',cn);o.value=value;o.dataset.cn=cn;o.dataset.en=en;picker.append(o);};
 option('','选择主站常用型号…','Choose a main-site model…');
 picker.options[0].disabled=true;
 if(id==='batteryModel')option('none','无电池','No battery');
 for(const value of AGEquipment[id])option(value,value,value);
 option('custom','自定义／手动填写','Custom / enter manually');
 picker.onchange=()=>{
  const selected=picker.value;if(!selected)return;
  if(selected==='custom')customModels.add(id);else customModels.delete(id);
  if(selected==='none'){$(id).value='';$('batteryQty').value='';}
  else if(selected!=='custom')$(id).value=selected;
  invalidate();
  if(selected==='custom'){picker.value='custom';$(id).focus();}
 };
 container.insertBefore(picker,$(id));
 const hint=text('small','');hint.id=id+'Hint';hint.dataset.cn='填写合同上要显示的完整型号。面板注明瓦数（如 655W）可获得容量建议。';hint.dataset.en='Enter the full model for the agreement. Include panel wattage (e.g. 655W) for a capacity suggestion.';container.append(hint);
}
function capacitySuggestion(){
 const watts=$('panelModel').value.match(/(?:^|[^\d.])(\d+(?:\.\d+)?)\s*W(?:p)?\b/i);
 const qty=$('panelQty').value.trim().match(/^(\d+)\s*(?:pcs?|panels?|片)?$/i);
 if(!watts||!qty||+watts[1]<=0||+qty[1]<=0)return null;
 const kwp=Number((+watts[1]*+qty[1]/1000).toFixed(6));
 return {watts:+watts[1],qty:+qty[1],kwp,rounded:(Math.round((kwp+Number.EPSILON)*100)/100).toFixed(2)};
}
function updateCapacity(){
 const host=$('capacityAdvice');if(!host)return;
 host.replaceChildren();host.classList.remove('capacity-warning');const result=capacitySuggestion();
 if(!result){host.append(text('small',tr('容量可手动填写；型号注明 W、数量为整数时，会显示计算建议。','Capacity remains editable. Include panel wattage and a whole-number quantity to see a suggestion.')));return;}
 const current=$('sysSize').value.trim().match(/^(\d+(?:\.\d+)?)\s*(?:kwp)?$/i);
 const differs=!!current&&Math.abs(+current[1]-result.kwp)>0.00500001;
 host.classList.toggle('capacity-warning',differs);
 host.append(text('strong',result.watts+' W × '+result.qty+' ÷ 1000 = '+result.kwp+' kWp'));
 host.append(text('small',tr('两位小数：','Rounded to 2 decimals: ')+result.rounded+' kWp · '+(differs?tr('与当前填写不同，请核对；可以保留原值。','Different from your entry. Check it; you can keep your value.'):tr('仅供核对，容量仍可自行填写。','For checking only. Capacity stays editable.'))));
 const apply=text('button',tr('采用建议值 ','Use suggestion ')+result.rounded+' kWp');apply.type='button';apply.id='applyCapacity';apply.onclick=()=>{$('sysSize').value=result.rounded;invalidate();};host.append(apply);
}
function go(n){
 if(n===3&&!customAcknowledged){if(!confirm(customReminder()))return;customAcknowledged=true;}
 step=Math.max(0,Math.min(3,n));
 document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=Number(p.dataset.panel)!==step);
 document.querySelectorAll('[data-step]').forEach(b=>{if(Number(b.dataset.step)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 $('previous').disabled=step===0;$('next').disabled=step===3;$('stepLabel').textContent=(step+1)+' / 4';
 if(step===3)renderClauses();
}
function language(){
 document.documentElement.lang=curLang==='en'?'en':'zh-CN';
 document.querySelectorAll('[data-cn][data-en]').forEach(el=>el.textContent=el.dataset[curLang]);
 $('language').textContent=curLang==='en'?'中文':'EN';
 const options=$('systemType').options;options[0].textContent=tr('混合逆变器','Hybrid inverter');options[1].textContent=tr('微逆 + PCS','Microinverter + PCS');
 $('icAddress').placeholder=tr('留空则使用安装地址','Leave blank to use installation address');
 update();renderClauses();
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function notice(cn,en){$('status').textContent=tr(cn,en);}
async function exportAgreement(format){
 if(busy)return;
 const edits={...changes},custom=Object.keys(edits).length>0;
 if(custom&&!customAcknowledged){if(!confirm(customReminder()))return;customAcknowledged=true;}
 if(custom&&format!=='word'){notice('自定义内容请下载 Word，核对后在 Word 中另存 PDF。','Download Custom Word, review it, then save as PDF in Word.');return;}
 const d=data(),missing=AGValidation.missing(d);
 schema.forEach(([id])=>$(id).removeAttribute('aria-invalid'));
 if(missing.length){
   const id=missing[0],field=schema.find(s=>s[0]===id);go({customer:0,system:1,signer:2}[field[1]]);
   if(AGEquipment[id]){customModels.add(id);syncEquipment();}
   $(id).setAttribute('aria-invalid','true');$(id).focus();
   notice('请补齐：'+missing.map(k=>schema.find(s=>s[0]===k)[2]).join('、'),'Complete: '+missing.map(k=>schema.find(s=>s[0]===k)[3]).join(', '));return;
 }
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d.agreeDateIso)){notice('请填写有效的协议日期。','Enter a valid agreement date.');return;}
 const reviewKey=JSON.stringify(d);
 if(reviewedData!==reviewKey){
  if(!confirm(reviewReminder()+'\n\n'+tr('我明白，并会核对成品后才发送。继续生成？','I understand and will review the finished document before sending. Continue?'))){notice('已取消生成，请先核对资料。','Generation cancelled. Review the details first.');return;}
  reviewedData=reviewKey;
 }
 if(custom&&!confirm(tr('本次有 '+Object.keys(edits).length+' 段自定义改动。请先用「查看改动」核对。确认已获公司授权，并会检查编号、引用及每页排版后才发送？继续下载自定义 Word。','This draft contains '+Object.keys(edits).length+' changed paragraphs. Review changes first. Confirm company authorisation and that you will check numbering, references and every page before sending. Continue downloading Custom Word?')))return;
 busy=true;update();notice('正在本机生成，请稍候…','Generating on this device…');
 try{
   const name=(d.custName||'Customer').replace(/[^A-Za-z0-9]+/g,'_')+'_Solar_Installation_Agreement';
   if(custom){
     const zip=await AGCustomWord.packageFor(d,edits);
     download(await zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),name+'_Custom.docx');
   }else if(format==='word'){
     const zip=await AGCore.word(d);download(await zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),name+'.docx');
   }else{
     const key=JSON.stringify(d);
     if(!pdfCache||pdfCache.key!==key)pdfCache={key,blob:await buildAgOfficialPdf(AGCore.values(d))};
     if(format==='preview')await showAgPdfPreview(pdfCache.blob,{filename:name+'.pdf'});else download(pdfCache.blob,name+'.pdf');
   }
   if(custom)notice('已生成自定义 Word。请核对全部改动及分页，经公司授权审核后使用；需要 PDF 请在 Word 中另存。','Custom Word generated. Check all changes and pages and obtain company-authorised review before use. Save as PDF in Word if needed.');
   else notice('已生成公司原版，请核对后使用。'+(!d.invoiceNo?' 单号暂留空。':''),'Company-original file generated. Review before use.'+(!d.invoiceNo?' Invoice number is blank.':''));
 }catch(e){$('status').textContent=tr('生成失败：','Generation failed: ')+e.message;}
 finally{busy=false;update();}
}
function renderClauses(){
 const section=$('clauseSection').value,list=clauses.filter(c=>c.section===section);
 $('clauses').replaceChildren();
 for(const c of list){
   const block=document.createElement('article');block.className='clause'+(Object.hasOwn(changes,c.id)?' changed':'');block.dataset.clause=c.id;
   const head=text('div','', 'clause-head');head.append(text('strong',tr('段落 ','Paragraph ')+(c.index+1)));
   if(c.editable){
     const reset=text('button',tr('恢复原文','Reset'));reset.type='button';reset.onclick=()=>{delete changes[c.id];invalidate();renderClauses();};head.append(reset);block.append(head);
     const baseline=clauseOriginal(c);
     const input=document.createElement('textarea');input.value=changes[c.id]??baseline;input.maxLength=20000;input.setAttribute('aria-label',c.section+' / '+(c.index+1));
     input.oninput=()=>{if(input.value===baseline)delete changes[c.id];else changes[c.id]=input.value;block.classList.toggle('changed',Object.hasOwn(changes,c.id));invalidate();};block.append(input);
     if(c.fields?.length)block.append(text('small',tr('此段包含表单资料。直接修改后会优先采用本段文字；后续修改表单不会更新这个覆盖段落。请核对重复资料，恢复原文可重新关联表单。','This paragraph includes form data. Editing overrides it; later form changes will not update the overridden paragraph. Check repeated details. Reset to reconnect it to the form.')));
     const original=document.createElement('details');original.append(text('summary',tr('查看公司原文（按当前表单填入）','Company original (current form values)')),text('p',baseline));block.append(original);
   }else{block.append(head,text('p',c.text.replace(/\{\{(\w+)\}\}/g,(_,key)=>AGCore.values(data())[key]||'['+key+']')),text('small',tr('此段由前面的表单字段填写，避免重复资料不一致。','This paragraph uses the form fields to keep repeated details consistent.')));}
   $('clauses').append(block);
 }
}
function clauseOriginal(c){return c.text.replace(/\{\{(\w+)\}\}/g,(_,key)=>AGCore.values(data())[key]||'');}
function review(){
 $('changesDialog').querySelector('h2').textContent=tr('本次客户改动','Changes for this customer');
 const host=$('changesList');host.replaceChildren();
 for(const c of clauses.filter(c=>Object.hasOwn(changes,c.id))){
   const item=text('article','','change');item.append(text('strong',c.section+' · '+(c.index+1)),text('p',tr('原文：\n','Original:\n')+clauseOriginal(c)),text('p',tr('修改后：\n','Edited:\n')+(changes[c.id]||tr('（删除内容）','(Removed text)'))));host.append(item);
 }
 if(!Object.keys(changes).length)host.append(text('p',tr('未修改任何条款。','No clause changes.')));
 $('changesDialog').showModal();
}
async function restore(raw){
 if(!raw||raw.format!=='spower-ag-beta'||raw.version!==1||raw.template!=='2026-09-03')throw Error(tr('不是受支持的 AG Beta 草稿；原版和旧版草稿不会静默混用。','Unsupported AG Beta draft. Legacy drafts are not silently mixed.'));
 if(!raw.data||typeof raw.data!=='object'||Array.isArray(raw.data))throw Error('Invalid draft data');
 const d={};
 for(const [id]of schema){const v=raw.data[id]??'';if(typeof v!=='string'||v.length>10000)throw Error('Invalid field: '+id);d[id]=v;}
 if(!['hybrid','micro'].includes(d.systemType))throw Error('Invalid inverter type');
 const nextChanges=await AGClauses.clean(raw.changes??{});
 if(!confirm(tr('载入将替换当前表单和条款草稿，是否继续？','Replace the current form and clause draft?')))return;
 populate(d);changes=nextChanges;dirty=false;pdfCache=null;go(0);language();notice('草稿已载入，请核对签署人及条款。','Draft loaded. Review the signer and clause changes.');
}
function initialise(){
 const checkButton=text('button',tr('检查资料（本机）','Check details (local)'));checkButton.type='button';checkButton.id='checkDetails';checkButton.dataset.cn='检查资料（本机）';checkButton.dataset.en='Check details (local)';
 document.querySelector('.export-actions').prepend(checkButton);
 checkButton.onclick=()=>{
  $('changesDialog').querySelector('h2').textContent=tr('资料检查','Detail checks');
  const issues=AGLocalCheck.inspect(data(),Object.keys(changes).length),host=$('changesList');host.replaceChildren(text('strong',tr('本机规则检查 · 不是 AI 审批','Local rule check · not AI approval')));
  for(const issue of issues){const field=schema.find(s=>s[0]===issue.field);host.append(text('p',(issue.level==='required'?'🔴 ':issue.level==='warning'?'⚠️ ':'ℹ️ ')+(field?field[curLang==='en'?3:2]+': ':'')+issue[curLang]));}
  if(!issues.some(i=>i.level!=='info'))host.append(text('p',tr('本次基础检查未发现需提示的差异；不代表合同或设备配置已获批准。仍须人工逐页核对。','No differences flagged by these basic checks. This is not approval of the contract or equipment configuration. Review every page manually.')));
  $('changesDialog').showModal();
 };
 const pdfLabel=text('button',tr('读取 PDF 单据（本机）','Read PDF document (local)'));pdfLabel.type='button';pdfLabel.id='importPdf';pdfLabel.dataset.cn='读取 PDF 单据（本机）';pdfLabel.dataset.en='Read PDF document (local)';
 const pdfInput=document.createElement('input');pdfInput.type='file';pdfInput.accept='.pdf,application/pdf';pdfInput.hidden=true;pdfInput.id='importPdfFile';
 $('parseText').after(pdfLabel,pdfInput);pdfLabel.onclick=()=>pdfInput.click();
 pdfInput.onchange=async()=>{
  const file=pdfInput.files[0];if(!file)return;let task,doc;
  try{
   if(file.size>15*1024*1024)throw Error(tr('PDF 超过 15 MB，请缩小后再试。','PDF exceeds 15 MB. Use a smaller file.'));
   pdfLabel.disabled=true;notice('正在本机读取 PDF；文件不会上传。','Reading PDF locally. The file is not uploaded.');
   const pdfjs=await import('../vendor/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdf.worker.min.mjs',location.href).href;
   task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});doc=await task.promise;
   if(doc.numPages>30)throw Error(tr('仅支持最多 30 页的单据。','Documents up to 30 pages are supported.'));
   let source='';for(let n=1;n<=doc.numPages;n++){const content=await(await doc.getPage(n)).getTextContent();source+=content.items.map(item=>item.str+(item.hasEOL?'\n':' ')).join('')+'\n';if(source.length>200000)throw Error(tr('单据文字过多，请分开读取。','Too much text. Split the document.'));}
   if(!source.trim())throw Error(tr('这是扫描 PDF，暂不支持本机 OCR。请手动填写或使用主站 OCR。','Scanned PDF: local OCR is not available. Enter details manually or use main-site OCR.'));
   $('pasteText').value=source;notice('已读取文字，请核对提取结果；无法识别的字段需手动填写。','Text read. Review extracted results; enter unrecognised fields manually.');$('parseText').click();
  }catch(e){$('status').textContent=tr('读取失败：','Read failed: ')+e.message;}
  finally{if(task)await task.destroy();pdfLabel.disabled=false;pdfInput.value='';}
 };
 const releaseButton=text('button','更新说明');releaseButton.id='betaUpdates';releaseButton.type='button';releaseButton.dataset.cn='更新说明';releaseButton.dataset.en='Updates';
 document.querySelector('.top-actions').prepend(releaseButton);
 const reminder=text('p',reviewReminder(),'sales-reminder');reminder.id='salesReminder';document.querySelector('.export-actions').before(reminder);
 releaseButton.onclick=()=>{$('changesList').replaceChildren(text('strong','170.03 · 2026-09-25'),text('p',tr('开放全部协议文字及 SCHEDULE I 的本次客户自定义、对照、恢复与 Word 下载。进入和导出前双重确认，提醒使用者核对并对确认发出的改动负责。公司母版不覆盖；自定义 PDF 请经 Word 检查后另存。原版 Word / PDF 保留。新增本机资料检查；AI 云端尚未接入。','Customer-specific edits, comparison, reset and Word download are enabled for all agreement text including SCHEDULE I. Entry and export confirmations remind users to review and take responsibility for confirmed changes they send. The company master is unchanged; review Custom Word and save as PDF in Word. Original Word/PDF remains. Local data checks added; cloud AI is not connected.')));$('changesDialog').showModal();};
 const clearSaved=text('button',tr('删除本机草稿','Delete saved draft'));clearSaved.type='button';clearSaved.id='deleteDraft';clearSaved.dataset.cn='删除本机草稿';clearSaved.dataset.en='Delete saved draft';
 clearSaved.onclick=()=>{if(confirm(tr('删除本机保存的 Beta 草稿？此操作无法撤销，当前表单不会清空。','Delete the saved Beta draft? This cannot be undone. The current form stays unchanged.'))){try{localStorage.removeItem(draftKey);notice('已删除本机草稿；当前表单仍保留。','Saved draft deleted; the current form is unchanged.');}catch{notice('无法访问本机存储。','Local storage is unavailable.');}}};
 document.querySelector('.nav-footer').append(clearSaved);
 for(const [id,group,cn,en,type,placeholder,required]of schema){
   const equipment=!!AGEquipment[id];
   const label=document.createElement(equipment?'div':'label');label.className='field'+(type==='textarea'||equipment?' wide':'');
   const span=text(equipment?'label':'span',cn+(required?' *':''));if(equipment)span.htmlFor=id;span.dataset.cn=cn+(required?' *':'');span.dataset.en=en+(required?' *':'');label.append(span);
   const input=document.createElement(type==='textarea'?'textarea':type==='select'?'select':'input');input.id=id;input.name=id;input.autocomplete='off';input.required=!!required;
   if(type==='select'){for(const value of ['hybrid','micro']){const o=text('option',value);o.value=value;input.append(o);}}
   else if(type!=='textarea')input.type=type;
   input.placeholder=placeholder;label.append(input);$(group+'Fields').append(label);
   if(equipment)equipmentPicker(id,label);
 }
 const advice=text('div','','capacity-advice field wide');advice.id='capacityAdvice';advice.setAttribute('aria-live','polite');$('systemType').closest('label').after(advice);
 const local=new Date();$('agreeDateIso').value=[local.getFullYear(),String(local.getMonth()+1).padStart(2,'0'),String(local.getDate()).padStart(2,'0')].join('-');
 $('agForm').onsubmit=e=>e.preventDefault();$('agForm').addEventListener('input',e=>{if(schema.some(s=>s[0]===e.target.id))invalidate();});
 $('systemType').addEventListener('change',invalidate);
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(Number(b.dataset.step)));
 $('previous').onclick=()=>go(step-1);$('next').onclick=()=>go(step+1);
 $('language').onclick=()=>{curLang=curLang==='en'?'cn':'en';language();};
 $('previewPdf').onclick=()=>exportAgreement('preview');$('downloadPdf').onclick=()=>exportAgreement('pdf');$('downloadWord').onclick=()=>exportAgreement('word');
 $('parseText').onclick=()=>{
   const parsed=AGCore.parse($('pasteText').value);
   const found=Object.entries(parsed).filter(([id])=>schema.some(s=>s[0]===id));
   if(!found.length){notice('未识别到字段，请手动填写。','No fields found. Enter the details manually.');return;}
   const labels=found.map(([id,v])=>(schema.find(s=>s[0]===id)[curLang==='en'?3:2])+': '+v).join('\n');
   if(confirm(tr('核对后应用以下字段（其余不变）：\n','Review and apply these fields (other fields unchanged):\n')+labels)){
     for(const [id,v]of found)$(id).value=v;$('pasteText').value='';invalidate();notice('已填入识别字段，请逐项核对。','Extracted fields applied. Review each field.');
   }
 };
 $('newDraft').onclick=()=>{if(!confirm(tr('清空当前客户和自定义条款，开始新草稿？请先保存需要的资料。','Clear this customer and all clause changes? Save anything you need first.')))return;populate({});changes={};$('pasteText').value='';dirty=false;pdfCache=null;go(0);language();notice('新草稿不会沿用上一位客户的条款。','New draft started without previous-customer changes.');};
 $('saveDraft').onclick=()=>{try{const old=JSON.parse(localStorage.getItem(draftKey)||'null');if(old?.data?.custName&&old.data.custName!==data().custName&&!confirm(tr('这会替换本机保存的另一位客户草稿。已导出备份并继续？','This replaces a different customer’s saved draft. Have you exported a backup and want to continue?')))return;localStorage.setItem(draftKey,JSON.stringify(snapshot()));dirty=false;notice('已保存本机草稿。共享设备使用后请删除，或导出草稿文件。','Draft saved on this device. Delete it after use on shared devices, or export a draft file.');}catch{notice('无法写入本机，请使用导出草稿文件。','Local saving is unavailable. Export a draft file instead.');}};
 $('loadDraft').onclick=async()=>{try{const raw=localStorage.getItem(draftKey);if(!raw){notice('没有已保存的 Beta 草稿。','No saved Beta draft.');return;}await restore(JSON.parse(raw));}catch(e){$('status').textContent=e.message;}};
 $('exportDraft').onclick=()=>{download(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'SPOWER_AG_Beta_Draft.json');dirty=false;notice('草稿含客户资料，请保管好文件。','The draft contains customer details. Store it securely.');};
 $('importDraft').onclick=()=>$('draftFile').click();$('draftFile').onchange=async()=>{try{const file=$('draftFile').files[0];if(!file)return;if(file.size>2e6)throw Error('Draft exceeds 2 MB');await restore(JSON.parse(await file.text()));}catch(e){$('status').textContent=e.message;}finally{$('draftFile').value='';}};
 $('clauseSection').onchange=renderClauses;$('reviewChanges').onclick=review;$('closeChanges').onclick=()=>$('changesDialog').close();
 $('resetChanges').onclick=()=>{if(!Object.keys(changes).length)return;if(confirm(tr('恢复所有公司原文？客户资料保持不变。','Reset all clauses to the company original? Customer fields stay unchanged.'))){changes={};invalidate();renderClauses();}};
 addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 go(0);language();
 AGClauses.entries().then(list=>{clauses=list;for(const s of new Set(list.map(c=>c.section))){const o=text('option',s);o.value=s;$('clauseSection').append(o);}renderClauses();}).catch(e=>{$('clauses').textContent=e.message;});
}
initialise();
