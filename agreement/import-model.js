/* Source evidence lives only in this page session. No storage or network. */
(function(){
 'use strict';
 const fieldPatterns={custName:/^(?:name|customer|姓名|客户|顾客)/i,icNo:/^(?:nric|ic\b|身份证|registration)/i,address:/address|地址/i,invoiceNo:/invoice|quotation|\bSP\d|\bQT\d|单号/i,agreeDateIso:/date|日期/i,sysSize:/kwp|容量/i,sysPrice:/RM|total|amount|合计|总价/i,panelModel:/panel|longi|trina|jinko|solar|面板/i,panelQty:/pcs|panels|panel.*qty|片/i,inverterModel:/inverter|deye|sungrow|SUN-|MG\d|SH\d|逆变器/i,pcsModel:/pcs|PCS/i,batteryModel:/dyness|battery|powerbrick|电池/i,batteryQty:/battery|dyness|powerbrick|unit|电池/i,systemType:/hybrid|micro|逆变器|inverter/i};
 const norm=s=>String(s??'').normalize('NFKC').toUpperCase().replace(/[\s(),]/g,'');
 function equal(field,a,b){
  if(field==='panelQty'){
   const split=s=>String(s??'').normalize('NFKC').trim().match(/^(\d+)\s*\+\s*(\d+)\s*(?:pcs?|(?:solar )?panels?|片)?$/i);
   const pa=split(a),pb=split(b);
   if(pa&&pb)return Number(pa[1])===Number(pb[1])&&Number(pa[2])===Number(pb[2]);
  }
  if(['sysPrice','sysSize','panelQty','batteryQty'].includes(field)){
   const parse=s=>{const m=String(s??'').trim().replace(/,/g,'').match(/^(?:RM\s*)?(\d+(?:\.\d+)?)\s*(?:KWP|PCS?|UNITS?)?$/i);return m?Number(m[1]):NaN;};
   const x=parse(field==='panelQty'?AGCore.normalizePanelPromo(a):a),y=parse(field==='panelQty'?AGCore.normalizePanelPromo(b):b);if(Number.isFinite(x)&&Number.isFinite(y))return Math.abs(x-y)<1e-8;
  }
  return norm(a)===norm(b);
 }
 function parse(source){
  if(typeof source!=='string'||source.length>200000)throw Error('文字过长 / Text too long');
  const prepared=source.replace(/：/g,':').replace(/\t+/g,' ').replace(/\s+(?=(?:NRIC|HP No|Email|Address|Invoice Number|Panel Qty|Grand Total)\s*:)/gi,'\n');
  let result=AGCommercial.extract(prepared,AGCore.parseDetailed(prepared));if(window.AGCatalog)result=AGCatalog.enrich(prepared,result);const lines=prepared.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const evidence={},conflicts={};
  const sourceBlocks=pattern=>lines.flatMap((s,i)=>{if(!pattern.test(s))return [];const block=[s];for(let j=i+1;j<Math.min(lines.length,i+7);j++){if(/^(?:string\s+inverter|hybrid\s+string|solar\s+(?:inverter|pv)|battery\b|dyness\b|power\s+control|PCS\b|SBDU|RSD\b|rapid\s+shutdown|(?:grand\s*)?total|system\s*price|name\s*:|address\s*:)/i.test(lines[j]))break;block.push(lines[j]);if(/^RM\b/i.test(lines[j]))break;}return block;}).slice(0,12).join('\n');
  for(const [id,value]of Object.entries(result.fields)){
   if(result.catalogEvidence?.[id]){evidence[id]=result.catalogEvidence[id];continue;}
   const direct=lines.filter(s=>norm(value).length>2&&norm(s).includes(norm(value)));
   const commercialPattern=id.startsWith('micro')?/DS3|micro.*inverter/i:id.startsWith('rsd')?/rapid shutdown|\bRSD\b/i:id.startsWith('sbdu')?/SBDU/i:id.startsWith('pcs')?/power control|\bPCS\b/i:id.startsWith('hybrid')?/hybrid.*inverter/i:id==='inverterQty'?/inverter/i:null;
   evidence[id]=commercialPattern?sourceBlocks(commercialPattern):(direct.length?direct:lines.filter(s=>fieldPatterns[id]?.test(s))).slice(0,5).join('\n');
  }
  const labels={custName:'name|customer name|姓名|客户姓名|顾客姓名',icNo:'nric|ic(?: no\\.?)?|registration(?: no\\.?)?|身份证',invoiceNo:'invoice(?: number| no\\.?)?|sp(?: no\\.?)?|单号',panelQty:'number of panels|panel (?:qty|quantity)|太阳能板数量'};
  for(const [id,label]of Object.entries(labels)){
   const re=new RegExp('^(?:'+label+')\\s*:\\s*(.+)$','i'),values=lines.map(s=>s.match(re)?.[1]).filter(Boolean);
   if(values.some(v=>!equal(id,v,values[0]))){conflicts[id]=values;delete result.fields[id];evidence[id]=lines.filter(s=>re.test(s)).join('\n');result.warnings.push({cn:'同一字段出现不同资料，请手动选择：'+id,en:'Conflicting values for '+id+'; choose manually.'});}
  }
  return {...result,evidence,conflicts};
 }
 // Keep customer identity, contact details, addresses and financial figures local.
 // Only equipment-bearing lines (and a following model code) are proposed for AI.
 function equipmentExcerpt(source){
  const lines=String(source).replace(/：/g,':').split(/\r?\n/),selected=[];
  let modelNext=false;
  for(const raw of lines){
   const line=raw.trim();
   const privateLine=/^(?:name|customer|nric|ic\b|hp\b|tel|phone|mobile|email|address|installation address|invoice|quotation|date|total|grand total|sub total|amount|deposit|balance|姓名|地址|电话|邮箱|身份证|金额)\s*[:：]/i.test(line);
   const identifying=/@|\b\d{6}[- ]?\d{2}[- ]?\d{4}\b|(?:\+?60|01)[\d -]{8,}|\b(?:jalan|lorong|taman|postcode)\b/i.test(line);
   const equipment=/\b(?:panel|inverter|battery|longi|trina|jinko|deye|sungrow|dyness|powerbrick|hybrid|microinverter|apsystems|kwh|kwp|pcs|model)\b|太阳能板|逆变器|电池/i.test(line);
   if(!privateLine&&!identifying&&(equipment||(modelNext&&/^[A-Z0-9][A-Z0-9(). /+-]{2,150}$/i.test(line)))){
    const clean=line.replace(/\bRM\s*\d[\d,.]*/gi,'[AMOUNT REMOVED]');
    if(clean)selected.push(clean);
   }
   modelNext=/^model\s*:/i.test(line);
  }
  const excerpt=selected.join('\n');
  if(excerpt.length>3500)throw Error('设备文字过长，请分开处理 / Split the equipment text into smaller parts');
  return excerpt;
 }
 window.AGImportModel=Object.freeze({parse,equal,equipmentExcerpt});
})();
