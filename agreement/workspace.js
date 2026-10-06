/* Standalone agreement workspace. Explicit local draft saving; no CRM imports. */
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
 ['pcsModel','commercial','PCS 型号（微逆必填，其他类型选填）','PCS model (required for micro; optional otherwise)','text',''],
 ...AGCommercial.schema,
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
let revision=0,importFlow=null,lastOutput=null;
const customModels=new Set();
let reviewedData='';
const reviewReminder=()=>tr('工具仅辅助填写，不代替销售核对。发送或签署前，请检查客户资料、设备型号及数量、系统容量、金额、付款条款及授权签署人，并逐页检查成品。销售人员须对自己核对确认后发出的资料负责；有疑问先向主管确认。','This tool assists preparation, not the sales review. Before sending or signing, check customer details, equipment and quantities, capacity, amounts, payment terms and authorised signers, and inspect every output page. Sales staff are responsible for the information they verify and send. Ask a supervisor if unsure.');
const draftKey='spower-ag-independent-beta-20260924';
// Custom Word preserves the source package. Custom PDF uses explicitly disclosed
// browser pagination; original PDF never enters that renderer.
let customAcknowledged=false;
const customReminder=()=>tr('修改只用于本次客户，不会覆盖公司母版。请核对条款、金额、编号及引用，确认符合客户约定与公司要求。使用者需对自己确认后发出的内容负责；有疑问请先向主管确认。','Changes apply only to this customer and never overwrite the company master. Check clauses, amounts, numbering and references against the customer agreement and company requirements. You are responsible for the content you confirm and send. Ask your supervisor if unsure.');
const text=(tag,value,className)=>{const el=document.createElement(tag);el.textContent=value;if(className)el.className=className;return el;};
function data(){
 const d={agreementTemplateVersion:'2026-09-03'};
 for(const [id]of schema)d[id]=$(id).value.trim();
 for(const field of ['inverterModel','hybridModel','pcsModel'])d[field]=AGCore.model(d[field]);
 if(d.batteryModel){const quantity=d.batteryQty.match(/^(\d+)\s*(?:units?)?$/i);if(quantity)d.batteryQty=Number(quantity[1])+' UNIT';}
 else d.batteryQty='';
 d.custName=d.custName.toUpperCase();return d;
}
function populate(d){revision++;importFlow?.reset();lastOutput=null;customModels.clear();reviewedData='';customAcknowledged=false;for(const [id]of schema)$(id).value=String(d[id]??(id==='systemType'?'hybrid':''));}
function snapshot(){return {format:'spower-ag-beta',version:1,template:'2026-09-03',savedAt:new Date().toISOString(),data:data(),changes};}
function effectiveEdits(d=data()){return AGCommercial.effectiveEdits(d,changes,clauses);}
function update(){
 syncEquipment();
 updateCapacity();
 if($('dateGuidance'))$('dateGuidance').textContent=tr('输入框外观跟随浏览器地区设置；协议日期为：','The input display follows browser locale; agreement date: ')+($('agreeDateIso').value?AGCore.date($('agreeDateIso').value):tr('尚未填写','not entered'));
 if($('equipmentGuidance'))$('equipmentGuidance').textContent=AGGuidance.equipment(data(),curLang==='en');
 if($('salesReminder'))$('salesReminder').textContent=reviewReminder();
 $('summaryName').textContent=$('custName').value||tr('新客户协议','New agreement');
 const extra=AGCommercial.extraLines(data()),count=Object.keys(changes).length+(extra.length?1:0);
 $('summaryMode').textContent=count?tr('自定义草稿','Custom draft'):tr('公司原版','Company original');
 $('missingCount').textContent=AGValidation.missing(data()).length;
 $('changeCount').textContent=count;
 $('exportGuard').hidden=!count;
 $('exportGuard').textContent=tr('自定义 PDF 免费本机生成，页数和间距可能变化；预览与下载一致。需保留公司 Word 排版请选择 Word。生成前须完成两次确认，发送前逐页核对。','Custom PDFs are free and local; pagination and spacing may change. Preview matches the download. Choose Word to retain company Word formatting. Complete two confirmations before generation and review every page before sending.');
 for(const id of ['previewPdf','downloadPdf'])$(id).disabled=busy;
 $('downloadWord').disabled=busy;
 $('downloadWord').textContent=count?tr('下载自定义 Word','Download Custom Word'):tr('下载 Word','Download Word');
 if(extra.length||$('systemType').value==='micro')$('commercialSection').open=true;
 $('commercialSummary').textContent=extra.join('\n');
 $('batteryQty').required=!!$('batteryModel').value.trim();
 $('batteryQty').closest('label').hidden=!$('batteryModel').value.trim();
 $('pcsModel').required=$('systemType').value==='micro';
 if($('checkSummary'))$('checkSummary').textContent=lastOutput?(lastOutput.state==='match'?tr('最新成品文字核对通过；版面仍需逐页检查。','Latest output text checks passed; review page layout before sending.'):tr('成品存在未核实内容，请打开三方核对。','Some output text is unverified. Open the cross-check.')):tr('成品核对：生成后检查实际 Word / PDF。','Output check: checks the actual Word / PDF after generation.');
}
function invalidate(){revision++;dirty=true;reviewedData='';lastOutput=null;pdfCache=null;$('status').textContent='';update();}
// Preset specifications are picker hints, not agreement model text.
function equipmentModelText(id,value){return /^(?:inverterModel|hybridModel)$/.test(id)?value.replace(/\s*\(\d+(?:\.\d+)?\s*kW,\s*(?:Single|Three)\s+Phase(?:\s+HV)?\)\s*$/i,''):value;}
function syncEquipment(){
 for(const [id,models]of Object.entries(AGEquipment)){
  const picker=$(id+'Picker');if(!picker)continue;
  const value=$(id).value.trim();
  const preset=models.find(m=>m===value||equipmentModelText(id,m)===value);
  const custom=customModels.has(id)||(!!value&&!preset);
  picker.value=custom?'custom':preset|| (id==='batteryModel'?'none':'');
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
 option('','选择品牌／型号…','Choose brand / model…');
 picker.options[0].disabled=true;
 if(id==='batteryModel')option('none','无电池','No battery');
 const groups=new Map();
 for(const value of AGEquipment[id]){
  const entry=window.AGCatalog?.entries.find(e=>e.value===value);
  const key=entry?entry.brand+' · '+entry.type:value.split(' ')[0];
  if(!groups.has(key)){const group=document.createElement('optgroup');group.label=key;if(entry){group.dataset.catalogType=entry.type;group.dataset.catalogBrand=entry.brand;}groups.set(key,group);picker.append(group);}
  const item=text('option',entry?.label||value);item.value=value;groups.get(key).append(item);
 }
 option('custom','自定义／手动填写','Custom / enter manually');
 picker.onchange=()=>{
  const selected=picker.value;if(!selected)return;
  if(selected==='custom')customModels.add(id);else customModels.delete(id);
  if(selected==='none'){$(id).value='';$('batteryQty').value='';}
  else if(selected!=='custom')$(id).value=equipmentModelText(id,selected);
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
async function go(n){
 if(n===3&&!customAcknowledged){if(!await AGConfirm.ask({title:tr('开始自定义条款','Customise clauses'),message:customReminder(),confirmLabel:tr('进入编辑','Start editing'),cancelLabel:tr('返回','Go back')}))return;customAcknowledged=true;}
 step=Math.max(0,Math.min(3,n));
 document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=Number(p.dataset.panel)!==step);
 document.querySelectorAll('[data-step]').forEach(b=>{if(Number(b.dataset.step)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 $('previous').disabled=step===0;$('next').disabled=step===3;$('stepLabel').textContent=(step+1)+' / 4';
 if(step===3)renderClauses();
}
function language(){
 document.documentElement.lang=curLang==='en'?'en':'zh-CN';
 document.querySelectorAll('[data-cn][data-en]').forEach(el=>el.textContent=el.dataset[curLang]);
 document.querySelectorAll('optgroup[data-catalog-type]').forEach(el=>{const labels={micro:['微型逆变器','Microinverter'],string:['并网／组串','String / On-grid'],hybrid:['混合逆变器','Hybrid'],battery:['电池','Battery'],pcs:['储能变流器','PCS']};const pair=labels[el.dataset.catalogType];el.label=el.dataset.catalogBrand+' · '+(pair?tr(...pair):el.dataset.catalogType);});
 $('language').textContent=curLang==='en'?'中文':'EN';
 const options=$('systemType').options;options[0].textContent=tr('混合逆变器','Hybrid inverter');options[1].textContent=tr('微逆 + PCS','Microinverter + PCS');options[2].textContent=tr('组串逆变器（String / On-grid）','String / On-grid inverter');
 $('icAddress').placeholder=tr('留空则使用安装地址','Leave blank to use installation address');
 update();renderClauses();
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function notice(cn,en){$('status').textContent=tr(cn,en);}
async function exportAgreement(format){
 if(busy)return;
 let edits;try{edits=effectiveEdits();}catch(e){$('status').textContent=e.message;return;}const custom=Object.keys(edits).length>0;
 const d=data(),missing=AGValidation.missing(d);
 schema.forEach(([id])=>$(id).removeAttribute('aria-invalid'));
 if(missing.length){
   const id=missing[0],field=schema.find(s=>s[0]===id);go({customer:0,system:1,commercial:1,signer:2}[field[1]]);
   if(AGEquipment[id]){customModels.add(id);syncEquipment();}
   $(id).setAttribute('aria-invalid','true');$(id).focus();
   notice('请补齐：'+missing.map(k=>schema.find(s=>s[0]===k)[2]).join('、'),'Complete: '+missing.map(k=>schema.find(s=>s[0]===k)[3]).join(', '));return;
 }
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d.agreeDateIso)){notice('请填写有效的协议日期。','Enter a valid agreement date.');return;}
 const reviewKey=JSON.stringify(d);
 const differences=AGCrossCheck.sourceRows(importFlow?.getSnapshot(),d).filter(r=>r.state!=='match').map(r=>({title:schema.find(s=>s[0]===r.field)?.[curLang==='en'?3:2]||r.field,before:tr('粘贴识别：','Copied source: ')+r.source,after:tr('本次采用表单：','Use current form: ')+r.form}));
 const ruleWarnings=AGLocalCheck.inspect(d,Object.keys(edits).length).filter(i=>i.level==='warning').map(i=>i[curLang]).join('\n');
 if(!custom&&reviewedData!==reviewKey){
  if(!await AGConfirm.ask({title:tr('生成前核对','Review before generation'),message:reviewReminder()+(ruleWarnings?'\n\n'+ruleWarnings:''),items:differences,acknowledgement:tr('我已核对提示和差异，确认采用当前表单，并会逐页核对成品后才发送。','I reviewed the notices and differences, confirm the current form values, and will review every output page before sending.'),confirmLabel:tr('继续生成','Generate'),cancelLabel:tr('取消','Cancel')})){notice('已取消生成，请先核对资料。','Generation cancelled. Review the details first.');return;}
  reviewedData=reviewKey;
 }
 if(custom){
  const items=clauses.filter(c=>Object.hasOwn(edits,c.id)).map(c=>({title:c.section+' · '+(c.index+1),before:tr('原文：\n','Original:\n')+clauseOriginal(c),after:tr('修改后：\n','Edited:\n')+(edits[c.id]||tr('（删除内容）','(Removed text)'))}));
  items.push(...differences);
  if(!await AGConfirm.ask({title:tr('第一次确认 · 核对改动','Confirmation 1 of 2 · Review changes'),message:tr('请核对本次 '+items.length+' 段改动。这里只影响当前客户，不会更新公司母版。','Review the '+items.length+' changed paragraphs. These affect this customer only, not the company master.'),items,acknowledgement:tr('我已逐项核对以上改动。','I have reviewed each change above.'),confirmLabel:tr('下一步','Continue'),cancelLabel:tr('返回修改','Back to editing')})){notice('已取消生成，没有下载文件。','Generation cancelled. No file was downloaded.');return;}
  const layoutNotice=format==='word'?tr('将生成保留公司 Word 排版设置的自定义 Word；较长文字仍可能自然增加页数。','Custom Word retains company Word layout settings; longer text can still add pages.'):tr('将免费在本机生成自定义 PDF。它会重新分页，页数、间距可能与公司 Word 不同，较长内容可能增加页数。需要公司 Word 排版请取消并选择 Word。','A custom PDF will be generated free on this device. Browser pagination, page count and spacing may differ from Word; longer text can add pages. Cancel and choose Word if you need company Word formatting.');
  if(!await AGConfirm.ask({title:tr('第二次确认 · 使用前检查','Confirmation 2 of 2 · Final check'),message:customReminder()+'\n\n'+layoutNotice,acknowledgement:tr('我确认本次修改符合客户约定与公司要求，理解上述排版说明，并会核对成品后才发送，由我对确认发出的内容负责。','I confirm these changes match the customer agreement and company requirements, understand the layout notice, and will review the output before sending. I take responsibility for the content I confirm and send.'),confirmLabel:tr('确认并生成','Confirm & generate'),cancelLabel:tr('取消','Cancel')})){notice('已取消生成，没有下载文件。','Generation cancelled. No file was downloaded.');return;}
 }
 if(reviewKey!==JSON.stringify(data())||JSON.stringify(edits)!==JSON.stringify(effectiveEdits())){notice('资料已变化，请重新核对确认。','Details changed. Please review and confirm again.');return;}
 busy=true;update();notice('正在本机生成，请稍候…','Generating on this device…');
 try{
   const name=(d.custName||'Customer').replace(/[^A-Za-z0-9]+/g,'_')+'_Solar_Installation_Agreement';
   const verify=async report=>{
    if(reviewKey!==JSON.stringify(data())||JSON.stringify(edits)!==JSON.stringify(effectiveEdits()))throw Error(tr('资料在生成期间变化，请重新生成。','Details changed during generation. Generate again.'));
    lastOutput=report;
    if(report.state!=='match')throw Error(tr('成品文字未通过核对，已暂停下载。请打开三方核对查看。','Output text checks did not pass. Download paused; open the cross-check for details.'));
   };
   if(custom&&format==='word'){
     const zip=await AGCustomWord.packageFor(d,edits);
     await verify(await AGCrossCheck.word(zip,d,edits));
     download(await zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),name+'_Custom.docx');
   }else if(custom){
     const key=JSON.stringify({d,edits});
     if(!pdfCache||pdfCache.key!==key){const generated=await AGCustomPdf.build(d,edits);pdfCache={key,blob:generated.pdf,pages:generated.pages};}
     if(!pdfCache.check)pdfCache.check=await AGCrossCheck.pdf(pdfCache.blob,d,edits);
     await verify(pdfCache.check);
     if(format==='preview')await showAgPdfPreview(pdfCache.blob,{filename:name+'_Custom.pdf',custom:true});else download(pdfCache.blob,name+'_Custom.pdf');
   }else if(format==='word'){
     const zip=await AGCore.word(d);await verify(await AGCrossCheck.word(zip,d));download(await zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),name+'.docx');
   }else{
     const key=JSON.stringify(d);
     if(!pdfCache||pdfCache.key!==key)pdfCache={key,blob:await buildAgOfficialPdf(AGCore.values(d))};
     if(!pdfCache.check)pdfCache.check=await AGCrossCheck.pdf(pdfCache.blob,d);
     await verify(pdfCache.check);
     if(format==='preview')await showAgPdfPreview(pdfCache.blob,{filename:name+'.pdf'});else download(pdfCache.blob,name+'.pdf');
   }
   if(custom)notice(format==='word'?'已生成自定义 Word，请逐页核对后再发送。':'已生成自定义 PDF（'+pdfCache.pages+' 页），请核对条款、编号及分页后再发送。',format==='word'?'Custom Word generated. Review every page before sending.':'Custom PDF generated ('+pdfCache.pages+' pages). Review clauses, numbering and pagination before sending.');
   else notice('已生成公司原版，请核对后使用。'+(!d.invoiceNo?' 单号暂留空。':''),'Company-original file generated. Review before use.'+(!d.invoiceNo?' Invoice number is blank.':''));
 }catch(e){$('status').textContent=tr('生成失败：','Generation failed: ')+e.message;}
 finally{busy=false;update();}
}
function renderClauses(){
 const section=$('clauseSection').value,list=clauses.filter(c=>c.section===section);
 $('clauses').replaceChildren();
 const guide=text('aside',AGGuidance.section(section,list.some(c=>Object.hasOwn(changes,c.id)),curLang==='en'),'muted');guide.id='clauseGuidance';guide.setAttribute('role','note');$('clauses').append(guide);
 for(const c of list){
   const block=document.createElement('article');block.className='clause'+(Object.hasOwn(changes,c.id)?' changed':'');block.dataset.clause=c.id;
   const head=text('div','', 'clause-head');head.append(text('strong',tr('段落 ','Paragraph ')+(c.index+1)));
   if(c.editable){
     const reset=text('button',tr('恢复原文','Reset'));reset.type='button';reset.onclick=()=>{delete changes[c.id];invalidate();renderClauses();};head.append(reset);block.append(head);
     const baseline=clauseOriginal(c);
     const input=document.createElement('textarea');input.value=changes[c.id]??baseline;input.maxLength=20000;input.setAttribute('aria-label',c.section+' / '+(c.index+1));
     input.oninput=()=>{if(input.value===baseline)delete changes[c.id];else changes[c.id]=input.value;block.classList.toggle('changed',Object.hasOwn(changes,c.id));invalidate();guide.textContent=AGGuidance.section(section,list.some(c=>Object.hasOwn(changes,c.id)),curLang==='en');};block.append(input);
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
 const edits=effectiveEdits();
 for(const c of clauses.filter(c=>Object.hasOwn(edits,c.id))){
   const item=text('article','','change');item.append(text('strong',c.section+' · '+(c.index+1)),text('p',tr('原文：\n','Original:\n')+clauseOriginal(c)),text('p',tr('修改后：\n','Edited:\n')+(edits[c.id]||tr('（删除内容）','(Removed text)'))));host.append(item);
 }
 if(!Object.keys(edits).length)host.append(text('p',tr('未修改任何条款。','No clause changes.')));
 $('changesDialog').showModal();
}
async function restore(raw){
 if(!raw||raw.format!=='spower-ag-beta'||raw.version!==1||raw.template!=='2026-09-03')throw Error(tr('不是受支持的 AG 草稿；不同母版的草稿不会混用。','Unsupported AG draft. Drafts from different templates are not mixed.'));
 if(!raw.data||typeof raw.data!=='object'||Array.isArray(raw.data))throw Error('Invalid draft data');
 const d={};
 for(const [id]of schema){const v=raw.data[id]??'';if(typeof v!=='string'||v.length>10000)throw Error('Invalid field: '+id);d[id]=v;}
 if(!['hybrid','micro','string'].includes(d.systemType))throw Error('Invalid inverter type');
 const nextChanges=await AGClauses.clean(raw.changes??{});
 if(!confirm(tr('载入将替换当前表单和条款草稿，是否继续？','Replace the current form and clause draft?')))return;
 populate(d);changes=nextChanges;dirty=false;pdfCache=null;go(0);language();notice('草稿已载入，请核对签署人及条款。','Draft loaded. Review the signer and clause changes.');
}
function initialise(){
 const checkButton=text('button',tr('三方核对','Cross-check'));checkButton.type='button';checkButton.id='checkDetails';checkButton.dataset.cn='三方核对';checkButton.dataset.en='Cross-check';
 document.querySelector('.export-actions').prepend(checkButton);
 checkButton.onclick=()=>{
  $('changesDialog').querySelector('h2').textContent=tr('资料检查','Detail checks');
  const issues=AGLocalCheck.inspect(data(),Object.keys(changes).length),host=$('changesList');host.replaceChildren(text('strong',tr('本机规则检查 · 不是 AI 审批','Local rule check · not AI approval')));
  const source=importFlow?.getSnapshot();
  host.append(text('h3',tr('粘贴资料 ↔ 当前表单','Copied details ↔ current form')));
  if(!source)host.append(text('p',tr('本次页面没有已确认的粘贴来源，来源一侧无法核对。仍可手动填写和生成。','No confirmed pasted source in this session. Source comparison is unavailable; manual entry and generation remain available.')));
  else for(const row of AGCrossCheck.sourceRows(source,data())){
   const field=schema.find(s=>s[0]===row.field),block=text('article','','check-row');
   block.append(text('strong',(row.state==='match'?'✓ ': '⚠ ')+(field?.[curLang==='en'?3:2]||row.field)),text('p',tr('来源：','Source: ')+row.source),text('p',tr('表单：','Form: ')+row.form));host.append(block);
  }
  host.append(text('h3',tr('当前表单 ↔ 最新成品','Current form ↔ latest output')));
  if(!lastOutput)host.append(text('p',tr('尚未生成当前资料的成品，或资料已修改；生成时自动核对实际文件。','No output for the current details, or details have changed. The actual file is checked during generation.')));
  else{
   host.append(text('p',lastOutput.format.toUpperCase()+' · '+(lastOutput.state==='match'?tr('文字核对通过','Text checks passed'):tr('有内容未核实','Content unverified'))+' · '+lastOutput.checked+tr(' 段',' paragraphs')+(lastOutput.pages?' · '+lastOutput.pages+tr(' 页',' pages'):'')));
   for(const error of lastOutput.errors)host.append(text('p','⚠ '+error.field+' · '+tr('生成内容与确认资料未能匹配，请核对或反馈。','Generated content could not be matched to confirmed details. Please review or report it.')));
   host.append(text('p',tr('自动核对检查文字，不代替分页、签名位置及完整版面的人工检查。','Automatic checks compare text. Page layout, signature placement and the complete document still need visual review.'),'muted'));
  }
  host.append(text('h3',tr('填写提示','Form checks')));
  for(const issue of issues){const field=schema.find(s=>s[0]===issue.field);host.append(text('p',(issue.level==='required'?'🔴 ':issue.level==='warning'?'⚠️ ':'ℹ️ ')+(field?field[curLang==='en'?3:2]+': ':'')+issue[curLang]));}
  if(!issues.some(i=>i.level!=='info'))host.append(text('p',tr('本次基础检查未发现需提示的差异；不代表合同或设备配置已获批准。仍须人工逐页核对。','No differences flagged by these basic checks. This is not approval of the contract or equipment configuration. Review every page manually.')));
  $('changesDialog').showModal();
 };
 const pdfLabel=text('button',tr('导入 PDF / 截图','Import PDF / screenshot'));pdfLabel.type='button';pdfLabel.id='importPdf';pdfLabel.dataset.cn='导入 PDF / 截图';pdfLabel.dataset.en='Import PDF / screenshot';
 $('parseText').after(pdfLabel);
 const checkSummary=text('p','','muted');checkSummary.id='checkSummary';document.querySelector('.export-actions').after(checkSummary);
 const releaseButton=text('button','更新说明');releaseButton.id='betaUpdates';releaseButton.type='button';releaseButton.dataset.cn='更新说明';releaseButton.dataset.en='Updates';
 document.querySelector('.top-actions').prepend(releaseButton);
 const reminder=text('p',reviewReminder(),'sales-reminder');reminder.id='salesReminder';document.querySelector('.export-actions').before(reminder);
 releaseButton.onclick=()=>{$('changesDialog').querySelector('h2').textContent=tr('更新说明','Updates');$('changesList').replaceChildren(text('strong','170.12'),text('p',tr('设备目录按品牌与类型整理，粘贴识别支持目录型号、拆行型号及独立数量。商业 Schedule I 对齐型号与数量，PCS／SBDU／RSD 不重复显示名称、不带单项价格；长型号自然换行。保留电池 LV／HV 标记，支持明确含 SST 总价。PDF／截图可在本机识别，但仍须对照原图核对。原版母版、选填 SP 单号、三方核对及自定义双重确认保留。','Equipment is grouped by brand and type. Paste recognition supports catalog models, split model lines and separate quantities. Commercial Schedule I aligns models and quantities without duplicate PCS/SBDU/RSD names or item prices; long models wrap naturally. Battery LV/HV markers and explicit SST-inclusive totals are supported. Local PDF/image extraction still requires checking the original. Company templates, optional SP numbers, cross-checks and two custom-export confirmations remain.')));$('changesDialog').showModal();};
 releaseButton.addEventListener('click',()=>{$('changesList').prepend(text('strong','170.07 · '+tr('工厂／店屋附加设备','Factory / shoplot equipment')),text('p',tr('可填写主逆变器数量、额外 Hybrid、PCS、SBDU、RSD 的型号、数量与选填金额。粘贴商业报价后逐项核对；空白与 X 不视为设备，RSD 数量不会变成电池数量。附加内容写入本次 Schedule I，导出前双重确认。金额不改合约总价，发送前逐页检查。','Enter main inverter quantity and additional hybrid, PCS, SBDU and RSD models, quantities and optional amounts. Review imported quote values. Blank and X rows are not equipment, and RSD quantity does not become battery quantity. Additions go to this customer’s Schedule I with two export confirmations. Amounts do not change the contract total; review every page.')));});
 releaseButton.addEventListener('click',()=>{$('changesList').prepend(text('strong','170.08 · '+tr('填单识别修正','Input extraction fixes')),text('p',tr('异常数量和有歧义的金额不再截取填入。支持明确总价及金额拆行、常见千位金额格式和连字符处拆开的型号。多行或重复设备提示人工确认；支持含 SST 的明确总价，未识别到总价时提醒核对现有金额，不会清空。仍需逐项确认后写入，修改后可导出自定义 Word／PDF。','Invalid quantities and ambiguous amounts are not partially imported. Supports split explicit totals, common amount grouping and model codes split at a hyphen. Multiple or repeated equipment rows need manual review. Explicit SST-inclusive totals are supported; missing totals prompt review of the current amount without clearing it. Per-field confirmation and custom Word/PDF export remain available.')));});
 const clearSaved=text('button',tr('删除本机草稿','Delete saved draft'));clearSaved.type='button';clearSaved.id='deleteDraft';clearSaved.dataset.cn='删除本机草稿';clearSaved.dataset.en='Delete saved draft';
 clearSaved.onclick=()=>{if(confirm(tr('删除本机保存的草稿？此操作无法撤销，当前表单不会清空。','Delete the saved draft? This cannot be undone. The current form stays unchanged.'))){try{localStorage.removeItem(draftKey);notice('已删除本机草稿；当前表单仍保留。','Saved draft deleted; the current form is unchanged.');}catch{notice('无法访问本机存储。','Local storage is unavailable.');}}};
 document.querySelector('.nav-footer').append(clearSaved);
 const commercial=document.createElement('details');commercial.id='commercialSection';commercial.className='import-box';
 const commercialTitle=text('summary','');commercialTitle.dataset.cn='工厂／店屋附加设备（选填）';commercialTitle.dataset.en='Factory / shoplot additional equipment (optional)';
 const commercialHelp=text('p','','muted');commercialHelp.dataset.cn='主逆变器仍在上方填写；同时有另一台 Hybrid String Inverter 才填写下方额外型号。附加资料会补入本次 Schedule I，导出 Word／PDF 前双重确认；页数可能增加。不填写则沿用原版。金额只记录，不会累加或改动系统总价。';commercialHelp.dataset.en='Enter the main inverter above. Use the additional hybrid field only when both are included. Extras are added to this customer’s Schedule I with two export confirmations; pages may increase. Leave blank for the original. Amounts are recorded only and do not change the system total.';
 const commercialFields=text('div','','fields');commercialFields.id='commercialFields';const commercialSummary=text('p','','muted');commercialSummary.id='commercialSummary';commercialSummary.style.whiteSpace='pre-wrap';
 commercial.append(commercialTitle,commercialHelp,commercialFields,commercialSummary);$('systemFields').after(commercial);
 for(const [id,group,cn,en,type,placeholder,required]of schema){
   const equipment=!!AGEquipment[id];
   const label=document.createElement(equipment?'div':'label');label.className='field'+(type==='textarea'||equipment?' wide':'');
   const span=text(equipment?'label':'span',cn+(required?' *':''));if(equipment)span.htmlFor=id;span.dataset.cn=cn+(required?' *':'');span.dataset.en=en+(required?' *':'');label.append(span);
   const input=document.createElement(type==='textarea'?'textarea':type==='select'?'select':'input');input.id=id;input.name=id;input.autocomplete='off';input.required=!!required;
   if(type==='select'){for(const value of ['hybrid','micro','string']){const o=text('option',value);o.value=value;input.append(o);}}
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
 $('language').onclick=()=>{curLang=curLang==='en'?'cn':'en';$('status').textContent='';language();};
 $('previewPdf').onclick=()=>exportAgreement('preview');$('downloadPdf').onclick=()=>exportAgreement('pdf');$('downloadWord').onclick=()=>exportAgreement('word');
 importFlow=AGImportFlow.mount({schema,getData:data,getVersion:()=>revision,tr,notice,apply:values=>{for(const [id,value]of Object.entries(values))$(id).value=value;invalidate();}});
 AGFileImport.mount({button:pdfLabel,tr,getVersion:()=>revision,review:(source,result)=>importFlow.review(source,result)});
 releaseButton.addEventListener('click',()=>{$('changesList').prepend(text('strong','170.09 · '+tr('PDF／截图本机导入','Local PDF / image import')),text('p',tr('先选报价页并查看原图；PDF 文字层优先提取，扫描页及截图可使用免费本机中英文 OCR。文字可修正，仍须逐项确认后填入。文件不上传、不调用 AI、不进入草稿。请核对型号、数量、金额和表格列；识别不代表准确保证或公司批准。','Choose the quotation page and view the source. Extract PDF text first, or use free local English/Chinese OCR for scans and images. Edit text and confirm fields before applying. Files are not uploaded, sent to AI or saved in drafts. Review models, quantities, amounts and table columns; extraction is not a correctness guarantee or company approval.')));});
 releaseButton.addEventListener('click',()=>{$('changesList').prepend(text('strong','170.10 · '+tr('完整设备目录与识别','Equipment catalog and exact matching')),text('p',tr('补齐目录中的逆变器、电池及 PCS，按品牌和类型选择，并保留自定义输入。支持型号拆行、大小写及数量单独成行；重复或有歧义资料请人工确认。兼容说明中的电池须核实规格。设备金额不会当成系统总价，仍需核对后填入。','Adds catalog inverters, batteries and PCS grouped by brand/type, with custom input retained. Exact matching supports split model codes, case differences and separate quantity lines. Review duplicate or ambiguous data manually. Verify specifications for compatibility-only battery references. Equipment amounts are not the system total. Confirm fields before applying.')));});
 $('newDraft').onclick=()=>{if(!confirm(tr('清空当前客户和自定义条款，开始新草稿？请先保存需要的资料。','Clear this customer and all clause changes? Save anything you need first.')))return;populate({});changes={};$('pasteText').value='';dirty=false;pdfCache=null;go(0);language();notice('新草稿不会沿用上一位客户的条款。','New draft started without previous-customer changes.');};
 $('saveDraft').onclick=()=>{try{const old=JSON.parse(localStorage.getItem(draftKey)||'null');if(old?.data?.custName&&old.data.custName!==data().custName&&!confirm(tr('这会替换本机保存的另一位客户草稿。已导出备份并继续？','This replaces a different customer’s saved draft. Have you exported a backup and want to continue?')))return;localStorage.setItem(draftKey,JSON.stringify(snapshot()));dirty=false;notice('已保存本机草稿。共享设备使用后请删除，或导出草稿文件。','Draft saved on this device. Delete it after use on shared devices, or export a draft file.');}catch{notice('无法写入本机，请使用导出草稿文件。','Local saving is unavailable. Export a draft file instead.');}};
 $('loadDraft').onclick=async()=>{try{const raw=localStorage.getItem(draftKey);if(!raw){notice('没有已保存的草稿。','No saved draft.');return;}await restore(JSON.parse(raw));}catch(e){$('status').textContent=e.message;}};
 $('exportDraft').onclick=()=>{download(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}),'SPOWER_AG_Draft.json');dirty=false;notice('草稿含客户资料，请保管好文件。','The draft contains customer details. Store it securely.');};
 $('importDraft').onclick=()=>$('draftFile').click();$('draftFile').onchange=async()=>{try{const file=$('draftFile').files[0];if(!file)return;if(file.size>2e6)throw Error('Draft exceeds 2 MB');await restore(JSON.parse(await file.text()));}catch(e){$('status').textContent=e.message;}finally{$('draftFile').value='';}};
 $('clauseSection').onchange=renderClauses;$('reviewChanges').onclick=review;$('closeChanges').onclick=()=>$('changesDialog').close();
 $('resetChanges').onclick=()=>{if(!Object.keys(changes).length)return;if(confirm(tr('恢复所有公司原文？客户资料保持不变。','Reset all clauses to the company original? Customer fields stay unchanged.'))){changes={};invalidate();renderClauses();}};
 addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
 go(0);language();
 AGClauses.entries().then(list=>{clauses=list;for(const s of new Set(list.map(c=>c.section))){const o=text('option',s);o.value=s;$('clauseSection').append(o);}renderClauses();}).catch(e=>{$('clauses').textContent=e.message;});
}
initialise();
const equipmentGuidance=text('p',AGGuidance.equipment(data(),curLang==='en'),'muted');equipmentGuidance.id='equipmentGuidance';equipmentGuidance.setAttribute('role','note');$('systemFields').after(equipmentGuidance);
const dateGuidance=text('small','','muted');dateGuidance.id='dateGuidance';$('agreeDateIso').after(dateGuidance);update();
// Reading aid is accessible without entering custom editing or confirming changes.
const explainButton=text('button',tr('条款解释','Clause explanations'));explainButton.id='clauseExplanations';explainButton.type='button';explainButton.dataset.cn='条款解释';explainButton.dataset.en='Clause explanations';explainButton.style.marginBottom='16px';document.querySelector('.workspace').before(explainButton);
explainButton.onclick=()=>{
 const dialog=document.createElement('dialog');dialog.id='clauseExplanationDialog';dialog.setAttribute('aria-label',tr('条款解释','Clause explanations'));
 const head=text('div','','dialog-head'),close=text('button',tr('关闭','Close')),title=text('h2',tr('条款解释','Clause explanations'));close.type='button';close.onclick=()=>dialog.close();head.append(title,close);dialog.append(head);
 const controls=text('div','','clause-tools'),cn=text('button','中文'),en=text('button','English'),intro=text('p',''),host=text('div','');cn.type=en.type='button';cn.id='explainChinese';en.id='explainEnglish';controls.append(cn,en);dialog.append(controls,intro,host);
 if(!clauses.length)dialog.append(text('p',tr('条款正在加载，请稍后重新打开。','Clauses are loading. Reopen shortly.')));
 const draw=english=>{const opened=new Set([...host.querySelectorAll('details[open]')].map(e=>e.dataset.section));host.replaceChildren();cn.setAttribute('aria-pressed',String(!english));en.setAttribute('aria-pressed',String(english));title.textContent=english?'Clause explanations':'条款解释';close.textContent=english?'Close':'关闭';intro.textContent=english?'Based on company agreement 03.09.2026 to aid understanding. Signed terms govern; ask your supervisor if unsure. Read-only: these notes never enter the agreement. Examples are illustrative, not promises.':'依据公司 03.09.2026 协议整理，帮助理解；实际约定以签署协议为准，有疑问请向主管确认。说明只读、不写入协议；例子用于理解，不是承诺。';
 for(const section of new Set(clauses.map(c=>c.section))){const item=document.createElement('details');item.className='clause';item.dataset.section=section;item.open=opened.has(section);const changed=clauses.some(c=>c.section===section&&Object.hasOwn(changes,c.id)),note=AGGuidance.explain(section,changed,english);item.append(text('summary',section));if(note.warning)item.append(text('p',note.warning,'guard'));for(const [key,label]of [['meaning',english?'What it means':'条款含义'],['attention',english?'What Sales should check':'销售注意事项'],['example',english?'Example':'例子']])item.append(text('h3',label),text('p',note[key]));host.append(item);}};
 cn.onclick=()=>draw(false);en.onclick=()=>draw(true);draw(curLang==='en');
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();close.focus();
};
