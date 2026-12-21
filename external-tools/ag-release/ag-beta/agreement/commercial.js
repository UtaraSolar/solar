/* Optional commercial equipment. Local extraction only; never calculates prices.
 * Extra fields become explicit customer-specific Schedule I text, not master edits. */
(function(){
 'use strict';
 const schema=[
  ['apStorageMode','commercial','AP 储能设备','AP storage equipment','select',''],
  ['inverterQty','commercial','逆变器数量','Inverter quantity','text',''],
  ['microModel2','commercial','第二款微型逆变器型号（选填）','Second microinverter model (optional)','text',''],
  ['microQty2','commercial','第二款微型逆变器数量','Second microinverter quantity','text',''],
  ['hybridModel','commercial','额外 Hybrid Inverter 型号（若同时配置）','Additional hybrid inverter model (if also included)','text',''],
  ['hybridQty','commercial','额外 Hybrid Inverter 数量','Additional hybrid inverter quantity','text',''],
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
 const cleanModel=s=>{let value=s.replace(/\bRM\b.*$/i,'').replace(/(?:^|[\s(=:×])(?:x\s*)?(?:[+-]?[ \t]*\d[\d.,/]*(?:[ \t]+\d[\d.,/]*)*(?:\s*-\s*\d+)?|x+)\s*(?:units?|pcs?)\b/gi,' ').replace(/^[\s:\-]+|[\s:\-]+$/g,'').trim();if(value.startsWith('(')&&value.endsWith(')'))value=value.slice(1,-1).trim();return /^[()\s]*$/.test(value)?'':value;};
 const header=/^(?:\d+[.)]?\s*)?(?:[•·-]\s*)?(?:solar\s+(?:pv\s+module|inverter)|(?:hybrid\s+)?string\s+inverter|(?:micro\s*)?inverter|battery|dyness\b|powerbrick\b|power\s+control\s+system|PCS\b|SBDU\w*\b|rapid\s+shutdown\s+device|RSD\b|CCC\b|CAS\b|PSS\b|(?:grand\s+)?total|system\s*price|合计|总价|RM\b)/i;
 function extract(source,result){
  const lines=AGCore.joinModelLines(source).replace(/：/g,':').replace(/[–—]/g,'-').split(/\r?\n/).map(s=>s.trim().replace(/^(?:\d+[.)]\s+|[•·]\s*)/,''));
  const f=result.fields;
  const blockAt=(i)=>{const b=[lines[i]];for(let j=i+1;j<Math.min(lines.length,i+7);j++){if(/^RM(?:\s*[\dX]|\s*$)/i.test(lines[j])){b.push(lines[j]);if(/^RM\s*$/i.test(lines[j])){const next=lines.slice(j+1).find(s=>s);if(next&&!header.test(next))b.push(next);}break;}if(header.test(lines[j]))break;if(lines[j])b.push(lines[j]);}return b.join(' ');};
  const pick=re=>{const indexes=lines.flatMap((s,i)=>re.test(s)?[i]:[]);if(indexes.length>1){result.warnings.push({cn:'同类设备出现多行，请人工确认，未自动选第一行。',en:'Multiple rows for the same equipment type; confirm manually. The first row was not selected.'});return '';}return indexes.length?blockAt(indexes[0]):'';};
  const units=s=>{const t=AGCore.quantityTokens(s);if((!t.length&&/\b(?:units?|pcs?)\b/i.test(s))||t.some(x=>x.value===null&&!/^x+$/i.test(x.raw))||t.length>1){result.warnings.push({cn:'设备数量格式不明确，未自动填入，请核对。',en:'Invalid or ambiguous equipment quantity; not imported. Verify manually.'});return undefined;}return t[0]?.value?String(t[0].value):undefined;};
  const price=s=>{const raw=s.match(/\bRM\s*(.*)$/i)?.[1];if(!raw||/^x+$/i.test(raw))return undefined;const n=AGCore.amount(raw);if(n===null){result.warnings.push({cn:'附加设备金额格式不明确，未自动填入，请核对。',en:'Invalid or ambiguous accessory amount; not imported. Verify manually.'});return undefined;}return n.toLocaleString('en-US',{maximumFractionDigits:2,useGrouping:false});};
  function accessory(pattern,prefix,label){
   const b=pick(pattern);if(!b){if(lines.filter(s=>pattern.test(s)).length>1)for(const suffix of ['Model','Qty','Amount'])delete f[prefix+suffix];return;}
   const n=units(b),p=price(b),raw=cleanModel(b.replace(pattern,'').replace(/^model\s*:\s*/i,''));
   f[prefix+'Model']='';f[prefix+'Qty']='';f[prefix+'Amount']='';
   // An empty catalogue row is not evidence that a device is included.
   if(meaningful(raw))f[prefix+'Model']=raw;
   else if(n&&Number(n)>0)f[prefix+'Model']=prefix==='sbdu'?(b.match(/^SBDU\d+\b/i)?.[0]||label):label;
   if(n&&Number(n)>0)f[prefix+'Qty']=qty(n);
   if(p&&meaningful(f[prefix+'Model']))f[prefix+'Amount']=p;
  }
  accessory(/^power\s+control\s+system\s*[-:]?\s*|^PCS\b\s*[-:]?\s*/i,'pcs','Power Control System');
  accessory(/^SBDU(?:\d+)?\b\s*[-:]?\s*/i,'sbdu','SBDU200');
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
  for(const [re,keys]of [[/^string\s+inverter\b/i,['inverterModel','inverterQty']],[/^hybrid\s+string\s+inverter\b/i,string?['hybridModel','hybridQty']:['inverterModel','inverterQty']]])if(lines.filter(s=>re.test(s)).length>1)for(const key of keys)delete f[key];
  const genericInverters=lines.filter(s=>/^(?:(?:DEYE|SUNGROW|APSYSTEMS|ENPHASE|HUAWEI|GROWATT|SOLIS|GOODWE)\s+)?(?:hybrid\s+|micro\s+)?inverter\b/i.test(s));
  if(genericInverters.length>1){delete f.inverterModel;delete f.inverterQty;result.warnings.push({cn:'出现多行逆变器资料，请人工确认，未自动选择第一款。',en:'Multiple inverter rows found; confirm manually. The first row was not selected.'});}
  if(string||hybrid)result.warnings=result.warnings.filter(w=>!w.en.startsWith('Full inverter model'));
  const commercial=['pcs','sbdu','rsd'].some(prefix=>lines.filter(s=>new RegExp(prefix==='pcs'?'^(?:PCS\\b|power\\s+control\\s+system)':prefix==='rsd'?'^(?:RSD\\b|rapid\\s+shutdown)':'^SBDU','i').test(s)).length>1)||lines.some(s=>/^(?:string\s+inverter|hybrid\s+string\s+inverter)/i.test(s))||['pcs','sbdu','rsd'].some(prefix=>!(prefix==='pcs'&&f.systemType==='micro'&&!f.pcsQty&&!f.pcsAmount)&&['Model','Qty','Amount'].some(suffix=>meaningful(f[prefix+suffix])));
  const inlineEquipmentPrice=lines.some(s=>/\bRM\s*\d/i.test(s)&&/inverter|panel|battery|dyness|powerbrick|longi|trina|jinko|PCS\b|SBDU|RSD\b/i.test(s));
  if((commercial||inlineEquipmentPrice)&&!result.explicitTotal){
   delete f.sysPrice;
   result.warnings.push({cn:'商业单据未找到明确总价；设备单价和附加设备金额不会自动当成合约总价，请手动核对。',en:'No explicit commercial total found. Equipment and accessory amounts are not the contract total; verify manually.'});
  }
  if(lines.some(s=>/^(?:(?:APSYSTEMS|ENPHASE)\s+)?micro\s*inverter\b/i.test(s))&&lines.some(s=>/^(?:hybrid\s+)?string\s+inverter\b/i.test(s))){for(const key of ['inverterModel','inverterQty','systemType','hybridModel','hybridQty'])delete f[key];result.warnings.push({cn:'同时出现 Micro 与 String／Hybrid 逆变器，请人工确认主设备及附加设备，未自动选择。',en:'Mixed micro and string/hybrid inverters; confirm the main and additional equipment manually. No inverter was selected.'});}
  const repeatedBattery=source.replace(/：/g,':').match(/^Dyness[^\n]*(?:kWh|KW)\s*[x×]\s*(\d+)\s*units?\s*\r?\n\s*(?:Model\s*:\s*)?PowerBrick\s+SC\s*\(LV\)\s*[x×]\s*(\d+)\s*units?\s*$/im);
  if(repeatedBattery&&repeatedBattery[1]===repeatedBattery[2]&&Number(repeatedBattery[1])>0&&lines.filter(s=>/^Dyness\b/i.test(s)).length===1&&lines.filter(s=>/PowerBrick\s+SC/i.test(s)).length===1&&/PowerBrick\s+SC/i.test(f.batteryModel||''))f.batteryQty=Number(repeatedBattery[1])+' UNIT';
  return result;
 }
 function hasGroupedInverters(d){
  // Keep saved legacy micro + PCS agreements on their existing export path.
  return d.systemType==='micro'&&d.apStorageMode!=='pcs'&&meaningful(d.inverterModel)&&!meaningful(d.pcsModel)&&[d.inverterQty,d.microModel2,d.hybridModel].some(meaningful);
 }
 function extraLines(d){
  const out=[];
  if(!hasGroupedInverters(d)){
   if(meaningful(d.inverterQty))out.push('Number of Inverters : '+qty(d.inverterQty));
   if(meaningful(d.microModel2))out.push('Additional Microinverter : '+d.microModel2+(d.microQty2?' | Qty: '+qty(d.microQty2):''));
   if(meaningful(d.hybridModel)||meaningful(d.hybridQty))out.push('Additional Hybrid Inverter : '+(d.hybridModel||'')+(d.hybridQty?' | Qty: '+qty(d.hybridQty):''));
  }
  for(const [prefix,label]of [['pcs','Power Control System (PCS)'],['sbdu','SBDU'],['rsd','Rapid Shutdown Device (RSD)']]){
   const model=String(d[prefix+'Model']||'').trim(),quantity=String(d[prefix+'Qty']||'').trim();
   // Existing micro + PCS text remains unchanged unless extra commercial detail is supplied.
   if(prefix==='pcs'&&d.systemType==='micro'&&!quantity)continue;
   // The agreement records equipment and quantity, not quotation line amounts.
   // Generic device labels are already present in the left column.
   const generic=prefix==='rsd'?/^(?:Rapid Shutdown Device(?:\s*\(RSD\))?|RSD)$/i:prefix==='pcs'?/^(?:Power Control System(?:\s*\(PCS\))?|PCS)$/i:/^SBDU$/i;
   const displayed=generic.test(model)?'':model;
   if([model,quantity].some(meaningful))out.push(label+' : '+displayed+(quantity?(displayed?' | Qty: ':'Qty: ')+qty(quantity):''));
  }
  if(meaningful(d.equipmentNotes))out.push('Other equipment / notes : '+d.equipmentNotes.trim());
  return out;
 }
 function effectiveEdits(d,changes,clauses){
  const lines=extraLines(d),grouped=hasGroupedInverters(d);if(!lines.length&&!grouped)return {...changes};
  const target=clauses.find(c=>c.section==='SCHEDULE I'&&c.text.includes('{{INVERTER}}'));
  if(!target)throw Error('Schedule I equipment field unavailable. Reload before exporting / 设备栏未加载，请刷新后生成。');
  if(grouped&&Object.hasOwn(changes,target.id))return {...changes};
  const values=AGCore.values(d.systemType==='micro'&&meaningful(d.pcsQty)?{...d,pcsModel:''}:d);
  if(grouped)values.INVERTER=[['inverterModel','inverterQty'],['microModel2','microQty2'],['hybridModel','hybridQty']].filter(([model])=>meaningful(d[model])).map(([model,count])=>String(d[model]).trim()+(meaningful(d[count])?' | Qty: '+qty(d[count]):'')).join('\n');
  const original=target.text.replace(/\{\{(\w+)\}\}/g,(_,key)=>values[key]||'');
  return {...changes,[target.id]:(changes[target.id]??original)+(lines.length?'\n'+lines.join('\n'):'')};
 }
 window.AGCommercial=Object.freeze({schema,extract,extraLines,effectiveEdits,qty,meaningful,hasGroupedInverters});
})();

