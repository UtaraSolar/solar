/* Shared AG 03.09.2026 engine. No auth, CRM, network or storage access. */
(function(){
const BI=(cn,en)=>cn+" / "+en;
function fmtAgreementLongDate(iso){
  if(!iso) return '';
  const [year,month,day] = iso.split('-').map(Number);
  const suffix = (day % 100 >= 11 && day % 100 <= 13) ? 'th' : ({1:'st',2:'nd',3:'rd'}[day % 10] || 'th');
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `${day}${suffix} day of ${months[month-1]}, ${year}`;
}

function parsePastedText(text){
  text = text.replace(/：/g, ':').replace(/\r/g,'');
  const lines = text.split('\n');
  const get = (label) => {
    const re = new RegExp('^\\s*'+label+'\\s*:\\s*(.*)$','im');
    const m = text.match(re);
    if(!m) return '';
    let val = m[1].trim();
    if(!val){
      const idx = text.search(re);
      const after = text.slice(idx).split('\n').slice(1);
      for(const l of after){ if(l.trim()){ val = l.trim(); break; } }
    }
    return val;
  };

  const result = {};
  const isQuotation = /QUOTATION/i.test(text);

  // ---- Invoice number ----
  let m = text.match(/\b(SP\s?\d{4}\s*[/.]\s*\d+)/i) || text.match(/\b(QT\s?\d{4}\s*\/\s*\d+)/i);
  if(m) result.invoiceNo = m[1].replace(/\s+/g,'');

  // ---- Date (quotation: 08/06/2026) ----
  m = text.match(/Date\s*:\s*(\d{1,2})\s*[\/.]\s*(\d{1,2})\s*[\/.]\s*(\d{4})/i);
  if(m) result.agreeDateIso = `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;

  // ---- Name & Address ----
  const name = get('Name');
  if(name && !/^:*$/.test(name)) result.custName = name.toUpperCase();
  const addr = get('Address');
  if(addr) result.address = addr;

  if(isQuotation && !result.custName){
    // 报价单：只在抬头区域（"Thank you"或项目表之前）找名字，排除所有产品/文档关键词
    const skip = /QUOTATION|YOUR REF|FROM\b|C\.?\s?C\.?|DATE|PAGE|TEL|FAX|ITEM|TAX|DESCRIPTION|QTY|UOM|PRICE|DISC|TOTAL|CODE|THANK YOU|NO\.?\s*:/i;
    const productWords = /INVERTER|BATTERY|SOLAR|PANEL|WARRANTY|DEYE|DYNESS|LONGI|SUNGROW|GROWATT|HUAWEI|GOODWE|MODEL|SYSTEM|KWH|KWP|UNIT|PCS\b|CHARGE|TOOLS|HARDWARE|EQUIPMENT|POWERBRICK|MODULE|MANUFACTURER|INSTALLATION|PERFORMANCE|PRODUCT|HYBRID|BANK|SDN|BHD|INDUSTRIES|POWER\b|QUOTE|INQUIRY/i;
    const nameLike = /^[A-Z][A-Z\s\/@'.]{4,}$/;
    // 找抬头区域的边界：Thank you / 项目表开头
    let headerEnd = lines.length;
    for(let i=0;i<lines.length;i++){
      if(/THANK YOU|^\s*1\.\s|^Item\b/i.test(lines[i])){ headerEnd = i; break; }
    }
    let nameIdx = -1;
    for(let i=0;i<headerEnd;i++){
      const l = lines[i].trim();
      if(!l || skip.test(l) || productWords.test(l)) continue;
      if(/\d{4,}/.test(l)) continue; // 排除电话/编号行
      if(nameLike.test(l) && /[A-Z]{2,}\s+[A-Z]{2,}/.test(l)){
        result.custName = l.toUpperCase(); nameIdx = i; break;
      }
    }
    if(nameIdx >= 0){
      const addrParts = [];
      for(let i=nameIdx+1;i<headerEnd && addrParts.length<4;i++){
        const l = lines[i].trim();
        if(!l) continue;
        if(/TEL|FAX|THANK|ITEM/i.test(l)) break;
        if(skip.test(l) || productWords.test(l)) continue;
        if(/^[A-Z0-9][A-Z0-9\s,\/.-]{4,}$/.test(l)) addrParts.push(l);
      }
      if(addrParts.length) result.address = addrParts.join(', ');
    }
  }

  const nric = get('NRIC');
  if(nric) result.icNo = nric;

  // ---- System size ----
  m = text.match(/Solar System(?:\s*Size)?\s*:\s*([\d.]+)\s*k?wp/i);
  if(m) result.sysSize = `${m[1]} KWP`;
  if(!result.sysSize){
    // 找所有kWp候选,取2-30范围内的(住宅合理值);872.46这种是误抓
    const cands = [...text.matchAll(/([\d.]+)\s*kwp/gi)].map(x=>parseFloat(x[1]));
    const res = cands.find(v => v >= 2 && v <= 30);      // 住宅优先
    const com = cands.find(v => v > 30 && v <= 1000);    // 商业系统
    if(res) result.sysSize = `${res} KWP`;
    else if(com) result.sysSize = `${com} KWP`;
  }
  if(result.sysSize){
    const v = parseFloat(result.sysSize);
    if(!(v >= 2 && v <= 1000)) delete result.sysSize;
  }

  // ---- Panels ----
  m = text.match(/([A-Za-z]+)\s*(?:Solar)?\s*(\d+)\s*Wp\s*[\d.]+\s*k?Wp\s*(\d+)\s*pcs/i);
  if(m){
    result.panelModel = `${m[1].toUpperCase()} ${m[2]}W`;
    result.panelQty = `${m[3]} PCS`;
  }
  if(!result.panelModel){
    m = text.match(/SOLAR PANEL\s+(LONGI|TRINA|TSM|JA|JINKO)\s*(\d{3})\s*W/i);
    if(m) result.panelModel = `${m[1].toUpperCase()} ${m[2]}W`;
  }
  if(!result.panelQty){
    m = text.match(/(\d+)\s*PCS\s*SOLAR PANEL/i);
    if(m) result.panelQty = `${m[1]} PCS`;
  }

  // ---- Inverter ----
  m = text.match(/Inverter Brand and Model\s*:\s*([^\n]{3,60})/i);
  if(m && !result.inverterModel){
    let inv = m[1].trim().toUpperCase();
    // 去重复词: DEYE HYBRID DEYE → DEYE HYBRID
    const words = inv.split(/\s+/); const seen = new Set();
    inv = words.filter(w => { if(seen.has(w)) return false; seen.add(w); return true; }).join(' ');
    result.inverterModel = inv;
    result.systemType = /MICRO/i.test(inv) ? 'micro' : 'hybrid';
  }

  if(/micro\s*inverter/i.test(text)){
    result.systemType = 'micro';
    m = text.match(/micro\s*inverter[^\n]*\n\s*Model\s*:\s*([^\n]+)/i);
    if(m) result.inverterModel = m[1].trim();
    m = text.match(/PCS[^\n]*\n\s*Model\s*:\s*([^\n]+)/i);
    if(m) result.pcsModel = m[1].trim();
  } else {
    // 报价单式：DEYE HYBRID INVERTER + MODEL: SUN-xxx
    m = text.match(/(DEYE|SUNGROW|GROWATT|HUAWEI|GOODWE|SOLIS)[^\n]*(?:HYBRID)?\s*INVERTER[\s\S]{0,200}?MODEL\s*:\s*([A-Z0-9][\w-]+)/i);
    if(m){
      const brand = m[1].toUpperCase();
      result.inverterModel = (brand === 'DEYE' ? 'DEYE HYBRID ' : brand + ' ') + m[2].toUpperCase();
      result.systemType = 'hybrid';
    }
    if(!result.inverterModel){
      m = text.match(/((?:Deye|Sungrow|Growatt|Huawei)[^\n]*)/i);
      if(m){ result.inverterModel = m[1].trim(); result.systemType = 'hybrid'; }
    }
  }

  // ---- Battery ----
  m = text.match(/Dyness\s*([\d.]+)\s*kWh\s*x\s*(\d+)\s*unit/i);
  if(m){
    const qty = m[2];
    let modelSuffix = '';
    const mm = text.match(/Model\s*:\s*([^\n]*?)\s*x\s*\d+\s*unit/i);
    if(mm) modelSuffix = mm[1].trim().replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g,' ').trim();
    result.batteryModel = `DYNESS 16.076 ${modelSuffix}`.trim().toUpperCase();
    result.batteryQty = `${qty} Unit`;
  }
  if(!result.batteryModel){
    // 报价单式：DYNESS BATTERY 16.076KW + MODEL : POWERBRICK PLUS X 2 UNIT
    const bm = text.match(/DYNESS\s+BATTERY\s+([\d.]+)/i);
    const mm = text.match(/MODEL\s*:?\s*(POWERBRICK[A-Z\s()]+?)\s*X\s*(\d+)\s*UNIT/i);
    if(bm && mm){
      const suffix = mm[1].trim().replace(/\s*\([^)]*\)\s*/g,' ').replace(/\s+/g,' ').trim();
      result.batteryModel = `DYNESS 16.076 ${suffix}`.toUpperCase();
      result.batteryQty = `${mm[2]} Unit`;
    }
  }

  // ---- Price ----
  m = text.match(/Sub\s*Total[^\d]*([\d,]{4,}(?:[.,]\d{1,2})?)/i)
    || text.match(/Grand\s*Total[^\d]*([\d,]{4,}(?:[.,]\d{1,2})?)/i)
    || text.match(/RM\s*([\d,]{4,}(?:[.,]\d{1,2})?)/);
  if(m){
    let p = m[1].replace(/,(\d{2})$/, '.$1');   // OCR把小数点认成逗号: 29,000,00 → 29,000.00
    const n = parseFloat(p.replace(/,/g,''));
    if(n >= 1000 && n <= 500000) result.sysPrice = p; // 金额合理性
  }

  return result;
}

function xmlEscape(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
}

async function buildOfficialAgreementPackage(d){
  if(typeof JSZip==='undefined') throw new Error(BI('Word 组件未加载，请刷新后重试','Word engine is unavailable. Reload and retry.'));
  const zip=await JSZip.loadAsync(Uint8Array.from(atob(window.__TPL_B64__||''),c=>c.charCodeAt(0)));
  const documentPart=zip.file('word/document.xml');
  const body=documentPart ? await documentPart.async('string') : '';
  if(!body.includes('{{COMPANY_SIGNER}}') || !body.includes('SCHEDULE I')){
    throw new Error(BI('新版协议模板未加载，请刷新后重试','The new agreement template did not load. Reload and retry.'));
  }
  const map=agOfficialValues(d);
  // Preview and download use this same filled official package.
  for(const name of Object.keys(zip.files).filter(n=>n.startsWith('word/')&&n.endsWith('.xml'))){
    let part=await zip.file(name).async('string');
    for(const [key,value] of Object.entries(map)) part=part.split('{{'+key+'}}').join(xmlEscape(value||''));
    part=part.replace(/<w:highlight\b[^>]*\/>/g,'');
    if(/\{\{[A-Z0-9_]+\}\}/.test(part)) throw new Error('An agreement field has not been mapped.');
    zip.file(name,part);
  }
  return zip;
}

function agOfficialValues(d){
  const date=fmtAgreementLongDate(d.agreeDateIso);
  const price=String(d.sysPrice||'').trim().replace(/^RM\s*/i,'');
  const map={
    INVOICE:d.invoiceNo, AGREEMENT_LONG_DATE:date, AGREEMENT_LONG_DATE_UPPER:date.toUpperCase(),
    CUSTNAME:d.custName, ICNO:d.icNo, ADDRESS:d.address, IC_ADDRESS:d.icAddress||d.address,
    SYSSIZE:d.sysSize, SYSPRICE:price ? 'RM '+price : '',
    PANELMODEL:d.panelModel, PANELQTY:d.panelQty,
    INVERTER:(d.inverterModel||'')+(d.systemType==='micro'&&d.pcsModel?' + PCS: '+d.pcsModel:''),
    BATTERY:d.batteryModel||'Not included', BATTERYQTY:d.batteryQty||(d.batteryModel?'':'0'),
    COMPANY_SIGNER:d.salesName, COMPANY_SIGNER_TITLE:d.companySignerTitle,
    COMPANY_WITNESS:d.companyWitness, COMPANY_WITNESS_IC:d.companyWitnessIc,
    CUSTOMER_WITNESS:d.customerWitness, CUSTOMER_WITNESS_IC:d.customerWitnessIc
  };
  return map;
}
window.AGCore=Object.freeze({values:agOfficialValues,word:buildOfficialAgreementPackage,parse:parsePastedText,date:fmtAgreementLongDate});
})();
