/* User-supplied 2026-09-28 catalog. Exact model matching only; no fuzzy substitution or pricing. */
(function(){
 'use strict';
 const entries=[];
 const add=(field,brand,type,codes,page)=>codes.forEach(code=>entries.push({field,brand,type,code,page,value:brand+' '+code}));
 const seq=(sizes,fn)=>sizes.split(',').map(fn);
 add('inverterModel','APsystems','micro',['DS3-L','DS3','DS3-H','DS3D-H'],'26–28');
 add('inverterModel','Solis','string',seq('2.5,3,3.6,4,4.6,5,6',n=>'S6-GR1P'+n+'K-S'),'30–31');
 add('inverterModel','Sungrow','string',seq('10,12,15',n=>'SG'+n+'T-CN'),'32');
 add('inverterModel','Sungrow','string',['SG5.0RT','SG6.0RT','SG7.0RT','SG8.0RT','SG10RT','SG12RT','SG15RT','SG17RT','SG20RT'],'33');
 add('inverterModel','Sungrow','string',['SG23RT-20','SG25RT-20'],'34');
 add('inverterModel','Sungrow','string',['SG30CX','SG33CX','SG40CX','SG50CX','SG110CX','SG125CX-P2','SG150CX'],'35–39');
 add('inverterModel','Huawei','string',seq('2,3,3.68,4,4.6,5,6',n=>'SUN2000-'+n+'KTL-L1'),'40');
 add('inverterModel','Huawei','string',seq('3,4,5,6,8,10',n=>'SUN2000-'+n+'KTL-M1'),'41');
 add('inverterModel','Sungrow','hybrid',seq('5,6,8,10',n=>'MG'+n+'RL'),'42–43');
 add('inverterModel','Sungrow','hybrid',seq('10,12,15',n=>'MG'+n+'TL'),'44');
 // User-supplied legacy single-phase LV models. Prices are intentionally excluded.
 add('inverterModel','DEYE','hybrid',['SUN-5K-SG04LP1-EU-SM2','SUN-8K-SG05LP1-EU-SM2','SUN-10K-SG02LP1-EU-AM3'],'User supplied');
 entries.filter(e=>e.brand==='DEYE'&&/LP1-/.test(e.code)).forEach(e=>{e.label=e.value+' ('+e.code.match(/^SUN-(\d+)K/)[1]+'kW, Single Phase LV)';});
 add('inverterModel','DEYE','hybrid',seq('3,4,5,6,8,10,12,14,15,16,18,20',n=>'SUN-'+n+'K-SG05LP3-EU-SM2'),'45–46');
 add('inverterModel','DEYE','hybrid',seq('5,6,8,10,12,15,20,25',n=>'SUN-'+n+'K-SG01HP3-EU-AM2'),'47');
 add('inverterModel','DEYE','hybrid',seq('29.9,30,35',n=>'SUN-'+n+'K-SG01HP3-EU-BM3').concat(seq('40,50',n=>'SUN-'+n+'K-SG01HP3-EU-BM4')),'48');
 add('inverterModel','DEYE','hybrid',seq('25,29.9,30',n=>'SUN-'+n+'K-SG02HP3-EU-AM3'),'49');
 add('inverterModel','DEYE','hybrid',seq('60,70,75,80',n=>'SUN-'+n+'K-SG02HP3-EU-EM6'),'50');
 add('inverterModel','DEYE','hybrid',['SUN-100K-SG02HP3-EU-GM8','SUN-100K-SG02HP3-EU-GM10','SUN-125K-SG02HP3-EU-GM10'],'51');
 add('inverterModel','Solis','hybrid',seq('75,80,99.9,100,125',n=>'S6-EH3P'+n+'K10-NV-YD-H'),'52');
 // Exact variants from the user's model sheet; no price/current values imported.
 add('inverterModel','Solis','hybrid',['S6-EH3P(100)K10-NV-YD-H','S6-EH3P(125)K10-NV-YD-H'],'User supplied');
 add('batteryModel','Dyness','battery',['PowerBrick Plus','STACK314','B5114'],'53–54');
 add('batteryModel','SPOWER','battery',['Spower Battery 51.2V / 16kWh'],'55');
 add('batteryModel','GENIXGREEN','battery',['ES-BOX12','ES-BOX12 PRO','ES-BOX12 PLUS','ES-BOX12 MAX','ES-BOX12 MAX+','ES-BOX36','ES-BOX36 PLUS','ES-BOX36 MAX','ES-BOX36 MAX+'],'56–57');
 add('batteryModel','APsystems','battery',['APbattery-51.2V/14.3kWh','APbattery-51.2V/16kWh'],'58');
 add('batteryModel','Sungrow','battery',['MBL120','MBL160'],'44 (compatibility mention)');
 // User-supplied specification screenshot; capacity is a selection hint only.
 add('batteryModel','EVE','battery',['ERP356-L18-ST'],'User supplied');
 entries.find(e=>e.code==='ERP356-L18-ST').label='EVE ERP356-L18-ST (18 kWh, LV)';
 add('pcsModel','APstorage','pcs',['ELS-5K','ELT-6','ELT-8','ELT-10','ELT-12'],'59–60');
 // Capacity is part of suggestion text only; never writes a capacity/price field.
 const capacities={'PowerBrick Plus':'16.076 kWh','STACK314':'16.076 kWh per B5114 module','B5114':'16.076 kWh','ES-BOX12':'5.12 kWh','ES-BOX12 PRO':'7.68 kWh','ES-BOX12 PLUS':'10.24 kWh','ES-BOX12 MAX':'14.34 kWh','ES-BOX12 MAX+':'16.08 kWh','ES-BOX36':'5.12 kWh','ES-BOX36 PLUS':'10.24 kWh','ES-BOX36 MAX':'14.34 kWh','ES-BOX36 MAX+':'16.08 kWh'};
 entries.forEach(e=>{if(capacities[e.code])e.value+=' ('+capacities[e.code]+')';});
 entries.forEach(e=>{const previous=(AGEquipment[e.field]||[]).find(value=>value.includes(e.code));if(previous)e.value=previous;});
 entries.filter(e=>e.field==='inverterModel').forEach(e=>{e.label??=e.value;e.value=e.value.replace(/\s*\(\d+(?:\.\d+)?\s*kW,\s*(?:Single|Three)\s+Phase(?:\s+(?:HV|LV))?\)\s*$/i,'');});
 const lists={...AGEquipment};for(const field of ['inverterModel','batteryModel','pcsModel'])lists[field]=Object.freeze([...new Set([...(lists[field]||[]).filter(value=>!entries.some(e=>e.field===field&&e.label===value)),...entries.filter(e=>e.field===field).map(e=>e.value)])]);
 lists.hybridModel=Object.freeze(entries.filter(e=>e.type==='hybrid').map(e=>e.value));lists.microModel2=Object.freeze(entries.filter(e=>e.type==='micro').map(e=>e.value));window.AGEquipment=Object.freeze(lists);
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=e=>new RegExp('(^|[^A-Z0-9])('+escape(e.code).replace(/ /g,'[ \\t]+').replace(/-/g,'[ \\t]*-[ \\t\\r\\n]*')+')(?=$|[^A-Z0-9.+-])','gi');
 function enrich(source,result){
  const found=entries.flatMap(e=>[...source.matchAll(pattern(e))].map(m=>({entry:e,index:m.index+m[1].length,end:m.index+m[0].length}))).sort((a,b)=>a.index-b.index||b.entry.code.length-a.entry.code.length);
  const hits=found.filter((hit,i)=>!found.some((other,j)=>j!==i&&other.index<=hit.index&&other.end>=hit.end&&other.entry.code.length>hit.entry.code.length)).filter(hit=>{
   const start=source.lastIndexOf('\n',hit.index)+1;
   if(/^ES-BOX(?:12|36)$/.test(hit.entry.code)&&/^[ \t]+(?:PRO|PLUS|MAX)\S*/i.test(source.slice(hit.end)))return false;
   return !/^\s*(?:name|customer(?:\s+name)?|nric|ic|address|email|phone|hp\s*no|remarks?)\s*[:：]/i.test(source.slice(start,hit.index));
  });
  if(hits.length&&!result.explicitTotal&&hits.some(hit=>/\bRM\s*\d/i.test(source.slice(source.lastIndexOf('\n',hit.index)+1,source.indexOf('\n',hit.end)<0?source.length:source.indexOf('\n',hit.end))))){delete result.fields.sysPrice;result.warnings.push({cn:'设备行金额不是已确认总价，请核对系统总价。',en:'Equipment-line amounts are not a confirmed contract total. Review the total.'});}
  for(const field of ['inverterModel','batteryModel','pcsModel']){
   const group=hits.filter(h=>h.entry.field===field);
   if(!group.length)continue;
   // Explicit residential micro + hybrid combinations: each model retains its own quantity.
   if(field==='inverterModel'){
    const micros=group.filter(h=>h.entry.type==='micro'),hybrids=group.filter(h=>h.entry.type==='hybrid');
    if(group.length>1&&micros.length>=1&&micros.length<=2&&hybrids.length<=1&&micros.length+hybrids.length===group.length&&new Set(group.map(h=>h.entry.code)).size===group.length){
     const localQty=hit=>{const start=source.lastIndexOf('\n',hit.index)+1,end=source.indexOf('\n',hit.end),before=source.slice(start,hit.index),after=source.slice(hit.end,end<0?source.length:end);const pre=before.match(/(?:^|[:：&])\s*([\d.,/+-]+)\s*units?\s*$/i),post=after.match(/^\s*(?:x|×)?\s*([\d.,/+-]+)\s*units?\b/i);if(pre&&post)return '';const token=(pre||post)?.[1];return token&&/^\d+$/.test(token)&&Number(token)>0?Number(token)+' UNIT':'';};
     const set=(hit,model,quantity)=>{result.fields[model]=hit.entry.value;const q=localQty(hit);delete result.fields[quantity];if(q)result.fields[quantity]=q;else result.warnings.push({cn:'微逆组合中有型号数量未确认，请逐项填写。',en:'A model quantity in the microinverter combination is unconfirmed; review each item.'});result.catalogEvidence??={};const line=source.slice(source.lastIndexOf('\n',hit.index)+1,source.indexOf('\n',hit.end)<0?source.length:source.indexOf('\n',hit.end));result.catalogEvidence[model]=line;if(q)result.catalogEvidence[quantity]=line;};
     set(micros[0],'inverterModel','inverterQty');if(micros[1])set(micros[1],'microModel2','microQty2');if(hybrids[0])set(hybrids[0],'hybridModel','hybridQty');result.fields.systemType='micro';result.fields.apStorageMode=hybrids.length||result.fields.hybridModel?'hybrid':hits.some(h=>h.entry.field==='pcsModel')?'pcs':'hybrid';
     result.warnings=result.warnings.filter(w=>!/^(?:Multiple inverter rows|Mixed micro and string|Full inverter model)/.test(w.en));
     continue;
    }
   }
   const ambiguous=field==='inverterModel'&&result.warnings.some(w=>/Multiple (?:rows for the same equipment type|inverter rows)|Mixed micro and string/i.test(w.en));
   if(ambiguous&&!result.fields[field])continue;
   if(group.length>1){
    // STACK314 plus its B5114 module is one product, not two battery systems.
    if(field==='batteryModel'&&group.length===2&&group.some(h=>h.entry.code==='STACK314')&&group.some(h=>h.entry.code==='B5114'))group.splice(group.findIndex(h=>h.entry.code==='B5114'),1);
    else if(field==='inverterModel'&&group.length===2&&group.filter(h=>h.entry.type==='string').length===1&&group.filter(h=>h.entry.type==='hybrid').length===1){for(const h of group)assign(h,h.entry.type==='hybrid'?'hybridModel':field);continue;}
    else{delete result.fields[field];delete result.fields[field==='batteryModel'?'batteryQty':field==='pcsModel'?'pcsQty':'inverterQty'];if(field==='inverterModel'){delete result.fields.hybridModel;delete result.fields.hybridQty;delete result.fields.systemType;}result.warnings.push({cn:'检测到多款或重复目录型号，请人工核对：'+field,en:'Multiple or repeated catalog models; review manually: '+field});continue;}
   }
   assign(group[0],field);
  }
  function assign(hit,field){
   const e=hit.entry,start=source.lastIndexOf('\n',hit.index)+1,next=source.indexOf('\n',hit.end),end=next<0?source.length:next;
   let block=source.slice(start,end);const after=source.slice(end+1).split('\n').find(s=>s.trim());if(after&&/^\s*(?:(?:qty|quantity)\s*[:：]\s*)?(?:x\s*)?[+\-\d][\d.,/ \t-]*\s*(?:units?|pcs?)\s*$/i.test(after))block+='\n'+after;
   result.fields[field]=e.value;if(field==='inverterModel')result.fields.systemType=e.type;
   if(field==='batteryModel'&&e.code==='PowerBrick Plus'){const capacity=source.slice(Math.max(0,start-80),end).match(/\b16\.076\s*(?:kwh|kw)\b/i);if(capacity)result.fields[field]=e.brand+' '+capacity[0]+' '+e.code;const voltage=source.slice(hit.end,end).match(/^\s*\((LV|HV)\)/i);if(voltage)result.fields[field]+=' ('+voltage[1].toUpperCase()+')';}
   if(e.code==='MBL120'||e.code==='MBL160')result.warnings.push({cn:'此型号仅在目录兼容说明中出现，请核实实际电池规格。',en:'This model appears only in catalog compatibility notes. Verify actual battery specifications.'});
   const qtyField=field==='hybridModel'?'hybridQty':field==='batteryModel'?'batteryQty':field==='pcsModel'?'pcsQty':'inverterQty',q=AGCore.quantityTokens(block);
   delete result.fields[qtyField];if(q.length===1&&q[0].value)result.fields[qtyField]=q[0].value+' UNIT';
   else result.warnings.push({cn:'目录型号已识别，但数量未确认，请手动核对。',en:'Catalog model recognised; quantity unconfirmed. Review manually.'});
   result.catalogEvidence??={};result.catalogEvidence[field]=block;if(result.fields[qtyField])result.catalogEvidence[qtyField]=block;
  }
  return result;
 }
 window.AGCatalog=Object.freeze({entries:Object.freeze(entries),enrich});
})();
