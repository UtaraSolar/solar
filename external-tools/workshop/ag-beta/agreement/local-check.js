/* Deterministic preparation checks, not AI or legal approval. No network or storage. */
(function(){
 'use strict';
 function inspect(d,changedCount=0){
  const issues=[],add=(level,field,cn,en)=>issues.push({level,field,cn,en});
  const number=s=>{const m=String(s??'').trim().replace(/,/g,'').match(/^(?:RM\s*)?(\d+(?:\.\d+)?)\s*(?:KWP|PCS?|UNITS?)?$/i);return m?Number(m[1]):NaN;};
  for(const field of AGValidation.missing(d))add('required',field,'此必填项尚未填写。','This required field is empty.');
  for(const field of ['sysPrice','sysSize'])if(String(d[field]||'').trim()&&!((field==='sysPrice'?AGCore.amount(d[field]):number(d[field]))>0))add('warning',field,'请核对：应为大于零的数字。','Check this value: expected a positive number.');
  for(const field of ['panelQty',...(d.batteryModel?['batteryQty']:[])])if(String(d[field]||'').trim()&&!(Number.isInteger(number(field==='panelQty'?AGCore.normalizePanelPromo(d[field]):d[field]))&&number(field==='panelQty'?AGCore.normalizePanelPromo(d[field]):d[field])>0))add('warning',field,'请核对：数量应为正整数。','Check this quantity: expected a positive whole number.');
  const watts=String(d.panelModel||'').match(/(?:^|[^\d.])(\d+(?:\.\d+)?)\s*W(?:p)?\b/i),qty=number(AGCore.normalizePanelPromo(d.panelQty)),capacity=number(d.sysSize);
  if(watts&&Number.isInteger(qty)&&qty>0&&Number.isFinite(capacity)){
   const expected=Number((Number(watts[1])*qty/1000).toFixed(6));
   const digits=String(d.sysSize).match(/\d+\.(\d+)/)?.[1].length??2;
   const tolerance=0.5*Math.pow(10,-Math.max(1,Math.min(6,digits)))+1e-8;
   if(Math.abs(expected-capacity)>tolerance)add('warning','sysSize',`面板计算为 ${expected} kWp，当前为 ${capacity} kWp。超出合理进位差，请核对，可保留手填值。`,`Panel calculation is ${expected} kWp; entered ${capacity} kWp. Beyond rounding tolerance; review without changing your editable value.`);
   else add('info','sysSize',`面板计算为 ${expected} kWp；填写 ${capacity} kWp 在进位容差内。`,`Panel calculation is ${expected} kWp; entered ${capacity} kWp is within rounding tolerance.`);
  }
  for(const [name,ic]of [['companyWitness','companyWitnessIc'],['customerWitness','customerWitnessIc']])if(!!String(d[name]||'').trim()!==!!String(d[ic]||'').trim())add('warning',name,'见证人姓名与身份证资料未填写完整。','Witness name and identification details are incomplete.');
  if(!d.invoiceNo)add('info','invoiceNo','SP 单号留空（允许），发送前按公司流程核对。','SP number is blank (allowed); check company requirements before sending.');
  if(!d.batteryModel)add('info','batteryModel','未包含电池，请确认这是本次方案。','No battery included; confirm this is the intended system.');
  for(const field of ['inverterQty','microQty2','hybridQty','pcsQty','sbduQty','rsdQty'])if(d[field]&&!(Number.isInteger(number(d[field]))&&number(d[field])>0))add('warning',field,'附加设备数量应为正整数，请核对。','Check additional equipment quantity: expected a positive whole number.');
  for(const field of ['pcsAmount','sbduAmount','rsdAmount'])if(d[field]&&!(AGCore.amount(d[field])!==null&&AGCore.amount(d[field])>=0))add('warning',field,'设备金额格式不明确，请核对；不会计入系统总价。','Check the equipment amount format. It is not added to the system total.');
  for(const prefix of ['hybrid','pcs','sbdu','rsd'])if(d[prefix+'Model']&&!d[prefix+'Qty']&&!(prefix==='pcs'&&d.systemType==='micro'))add('warning',prefix+'Qty','已填写附加设备型号但没有数量，请核对。','An additional equipment model has no quantity. Please review.');
  if(changedCount)add('warning','clauses',`有 ${changedCount} 段自定义文字。覆盖段落可能与表单不同；须核对重复资料、付款比例、编号及引用，系统没有审核法律效力。`,`${changedCount} custom paragraphs. Overrides may differ from form data. Review repeated details, payment percentages, numbering and references. Legal validity has not been assessed.`);
  return issues;
 }
 window.AGLocalCheck=Object.freeze({inspect});
})();
