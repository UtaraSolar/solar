/* Optional commercial equipment. Local extraction only; never calculates prices.
 * Extra fields become explicit customer-specific Schedule I text, not master edits. */
(function(){
 'use strict';
 const schema=[
  ['inverterQty','commercial','主逆变器数量','Main inverter quantity','text',''],
  ['hybridModel','commercial','额外 Hybrid String Inverter 型号（若同时配置）','Additional hybrid string inverter model (if also included)','text',''],
  ['hybridQty','commercial','额外 Hybrid String Inverter 数量','Additional hybrid string inverter quantity','text',''],
  ['pcsQty','commercial','PCS 数量','PCS quantity','text',''],
  ['pcsAmount','commercial','PCS 金额 (RM，选填)','PCS amount (RM, optional)','text',''],
  ['sbduModel','commercial','SBDU200／其他 SBDU 型号','SBDU200 / other SBDU model','text',''],
  ['sbduQty','commercial','SBDU 数量','SBDU quantity','text',''],
  ['sbduAmount','commercial','SBDU 金额 (RM，选填)','SBDU amount (RM, optional)','text',''],
  ['rsdModel','commercial','RSD 型号／名称','RSD model / description','text',''],
  ['rsdQty','commercial','RSD 数量','RSD quantity','text',''],
  ['rsdAmount','commercial','RSD 金额 (RM，选填)','RSD amount (RM, optional)','text',''],
  ['equipmentNotes','commercial','其他设备／备注（选填）','Other equipment / notes (optional)','textarea','']
 ];
 const meaningful=s=>!!String(s||'').trim()&&!/^(?:x+|[-_().\s]+|n\/?a|none|not included)$/i.test(String(s).trim());
 const qty=s=>{const m=String(s||'').trim().match(/^(\d+)\s*(?:units?|pcs?)?$/i);return m?Number(m[1])+' UNIT':String(s||'').trim();};
 const cleanModel=s=>s.replace(/\bRM\s*(?:[\d,.]+|x+)\b.*$/i,'').replace(/\b(?:\d+|x+)\s*(?:units?|pcs?)\b/gi,'').replace(/^[\s:()\-]+|[\s:()\-]+$/g,'').trim();
 const header=/^(?:\d+[.)]?\s*)?(?:[•·-]\s*)?(?:solar\s+(?:pv\s+module|inverter)|(?:hybrid\s+)?string\s+inverter|(?:micro\s*)?inverter|battery|dyness\b|powerbrick\b|power\s+control\s+system|PCS\b|SBDU\w*\b|rapid\s+shutdown\s+device|RSD\b|CCC\b|CAS\b|PSS\b|(?:grand\s+)?total|RM\b)/i;
 function extract(source,result){
  const lines=source.replace(/：/g,':').replace(/[–—]/g,'-').split(/\r?\n/).map(s=>s.trim().replace(/^(?:\d+[.)]\s+|[•·]\s*)/,''));
  const f=result.fields;
  const blockAt=(i)=>{const b=[lines[i]];for(let j=i+1;j<Math.min(lines.length,i+7);j++){if(header.test(lines[j]))break;if(lines[j])b.push(lines[j]);}return b.join(' ');};
  const pick=re=>{const i=lines.findIndex(s=>re.test(s));return i<0?'':blockAt(i);};
  const units=s=>s.match(/\b(\d+)\s*(?:units?|pcs?)\b/i)?.[1];
  const price=s=>s.match(/\bRM\s*(\d[\d,]*(?:\.\d{1,2})?)\b/i)?.[1];
  function accessory(pattern,prefix,label){
   const b=pick(pattern);if(!b)return;
   const n=units(b),p=price(b),raw=cleanModel(b.replace(pattern,'').replace(/^model\s*:\s*/i,''));
   f[prefix+'Model']='';f[prefix+'Qty']='';f[prefix+'Amount']='';
   // An empty catalogue row is not evidence that a device is included.
   if(meaningful(raw))f[prefix+'Model']=raw;
   else if(n&&Number(n)>0)f[prefix+'Model']=label;
   if(n&&Number(n)>0)f[prefix+'Qty']=qty(n);
   if(p)f[prefix+'Amount']=p;
  }
  accessory(/^power\s+control\s+system\s*[-:]?\s*|^PCS\b\s*[-:]?\s*/i,'pcs','Power Control System');
  accessory(/^SBDU200\b\s*[-:]?\s*|^SBDU\b\s*[-:]?\s*/i,'sbdu','SBDU200');
  accessory(/^rapid\s+shutdown\s+device\s*(?:\(RSD\))?\s*[-:]?\s*|^RSD\b\s*[-:]?\s*/i,'rsd','Rapid Shutdown Device (RSD)');
  const inv=re=>{
   const b=pick(re);if(!b)return null;
   const raw=cleanModel(b.replace(re,''));
   if(!meaningful(raw))return null;
   const brand=raw.match(/\b(SUNGROW|DEYE|HUAWEI|GROWATT|SOLIS|GOODWE)\b/i)?.[1];
   const code=raw.match(/\b(?:SG\d+[A-Z0-9.-]*|SUN-[A-Z0-9-]+|SUN2000-[A-Z0-9-]+|SH\d+[A-Z0-9.-]*)\b/i)?.[0];
   return {model:code?(brand?brand.toUpperCase()+' ':'')+code.toUpperCase():raw,quantity:units(b)};
  };
  const string=inv(/^string\s+inverter\s*[-:]?\s*/i),hybrid=inv(/^hybrid\s+string\s+inverter\s*[-:]?\s*/i);
  if(string){f.inverterModel=string.model;f.systemType='string';if(string.quantity)f.inverterQty=qty(string.quantity);}
  if(string&&!hybrid&&pick(/^hybrid\s+string\s+inverter\b/i)){f.hybridModel='';f.hybridQty='';}
  if(hybrid){if(string){f.hybridModel=hybrid.model;if(hybrid.quantity)f.hybridQty=qty(hybrid.quantity);}else{f.inverterModel=hybrid.model;f.systemType='hybrid';if(hybrid.quantity)f.inverterQty=qty(hybrid.quantity);}}
  if(!string&&!hybrid){const b=pick(/^(?:(?:DEYE|SUNGROW|APSYSTEMS)\s+)?(?:hybrid\s+|micro\s+)?inverter\b/i);const n=units(b);if(n)f.inverterQty=qty(n);}
  if(string||hybrid)result.warnings=result.warnings.filter(w=>!w.en.startsWith('Full inverter model'));
  if((string||lines.some(s=>/^SBDU|^Rapid Shutdown|^RSD\b/i.test(s)))&&!lines.some(s=>/^(?:grand\s*total|total(?:\s*(?:amount|payable|price))?|system\s*price|合计|总价)\s*[:=-]?\s*(?:RM\s*)?\d/i.test(s))){
   delete f.sysPrice;
   result.warnings.push({cn:'商业单据未找到明确总价；设备单价和附加设备金额不会自动当成合约总价，请手动核对。',en:'No explicit commercial total found. Equipment and accessory amounts are not the contract total; verify manually.'});
  }
  return result;
 }
 function extraLines(d){
  const out=[];
  if(meaningful(d.inverterQty))out.push('Number of Inverters : '+qty(d.inverterQty));
  if(meaningful(d.hybridModel)||meaningful(d.hybridQty))out.push('Additional Hybrid String Inverter : '+(d.hybridModel||'')+(d.hybridQty?' | Qty: '+qty(d.hybridQty):''));
  for(const [prefix,label]of [['pcs','Power Control System (PCS)'],['sbdu','SBDU'],['rsd','Rapid Shutdown Device (RSD)']]){
   const model=String(d[prefix+'Model']||'').trim(),quantity=String(d[prefix+'Qty']||'').trim(),amount=String(d[prefix+'Amount']||'').trim();
   // Existing micro + PCS text remains unchanged unless extra commercial detail is supplied.
   if(prefix==='pcs'&&d.systemType==='micro'&&!quantity&&!amount)continue;
   if([model,quantity,amount].some(meaningful))out.push(label+' : '+model+(quantity?' | Qty: '+qty(quantity):'')+(amount?' | Amount: RM '+amount.replace(/^RM\s*/i,''):''));
  }
  if(meaningful(d.equipmentNotes))out.push('Other equipment / notes : '+d.equipmentNotes.trim());
  return out;
 }
 function effectiveEdits(d,changes,clauses){
  const lines=extraLines(d);if(!lines.length)return {...changes};
  const target=clauses.find(c=>c.section==='SCHEDULE I'&&c.text.includes('{{INVERTER}}'));
  if(!target)throw Error('Schedule I equipment field unavailable. Reload before exporting / 设备栏未加载，请刷新后生成。');
  const original=target.text.replace(/\{\{(\w+)\}\}/g,(_,key)=>AGCore.values(d)[key]||'');
  return {...changes,[target.id]:(changes[target.id]??original)+'\n'+lines.join('\n')};
 }
 window.AGCommercial=Object.freeze({schema,extract,extraLines,effectiveEdits,qty,meaningful});
})();
