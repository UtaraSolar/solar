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

function parseLegacyText(text){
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

// Accept complete values only. Never salvage an integer or price from a suffix.
function parseAmount(value){
 let s=String(value??'').trim().replace(/^RM\s*/i,'').replace(/\u00a0|\u202f/g,' ');
 if(/^\d{1,3}(?: +\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/ /g,'');
 else if(/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');
 else if(/^\d{1,3}(?:,\d{3})+,\d{2}$/.test(s))s=s.replace(/,(\d{2})$/,'.$1');
 else if(/^\d+,\d{2}$/.test(s))s=s.replace(',','.');
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s))return null;
 const n=Number(s.replace(/,/g,''));return Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER/100?n:null;
}
function quantityTokens(value){
 return [...String(value).replace(/[−–—]/g,'-').matchAll(/(?:^|[\s(=:×])(?:x\s*)?([+-]?[ \t]*\d[\d.,/]*(?:[ \t]+\d[\d.,/]*)*(?:\s*-\s*\d+)?|x+)\s*(?:units?|pcs?|panels?)\b/gi)].map(m=>{const raw=m[1].trim();return {raw,value:/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw))&&Number(raw)>0?Number(raw):null};});
}
function normalizePanelPromo(value){
 const raw=String(value??'').trim();
 const m=raw.match(/^(\d+)[ \t]*[+＋][ \t]*(\d+)[ \t]*(?:pcs?|(?:solar )?panels?|片)?$/i);
 if(!m)return raw;
 const a=Number(m[1]),b=Number(m[2]);
 return a>0&&b>0&&Number.isSafeInteger(a+b)?(a+b)+' PCS':raw;
}
function panelPromoDisplay(value){
 const raw=String(value??'').trim(),m=raw.match(/^(\d+)[ \t]*[+＋][ \t]*(\d+)[ \t]*(?:pcs?|(?:solar )?panels?|片)?$/i);
 return m&&normalizePanelPromo(raw)!==raw?Number(m[1])+'+'+Number(m[2])+' PCS':'';
}
function panelRowPromo(line){
 const m=String(line).match(/^([\s\S]*?\b\d{2,4}\s*wp?\b[ \t]*)(.*)$/i);
 if(!m)return '';
 const suffix=m[2].replace(/[ \t]*[（(][ \t]*\d+(?:\.\d+)?[ \t]*kwp[ \t]*[）)][ \t]*$/i,'').trim();
 const original=suffix.replace(/^[（(][ \t]*|[ \t]*[）)]$/g,'');
 return panelPromoDisplay(original);
}
function panelRowQuantitySource(line){
 const promo=panelRowPromo(line);
 return promo?' '+normalizePanelPromo(promo):line;
}
function joinModelLines(value){return String(value).replace(/([A-Z0-9]-)[ \t]*\r?\n[ \t]*([A-Z0-9]+(?:[-.][A-Z0-9]+)*)(?=\s|$)/gi,'$1$2');}

// Local, deterministic extraction. No price calculation, catalogue substitution,
// network request or persistence. Conflicting totals stay unfilled for review.
function parseDetailed(source){
 if(typeof source!=='string'||source.length>200000)throw Error('Text exceeds 200,000 characters / 文字超过 200,000 字符');
 const input=joinModelLines(source).replace(/\r/g,'').replace(/\\[ \t]*$/gm,'').replace(/\u00a0/g,' ').replace(/：/g,':').replace(/[–—]/g,'-').replace(/\*\*/g,'').replace(/\[([^\]]+)\]\(mailto:[^)]+\)/gi,'$1');
 const lines=input.split('\n').map(s=>s.trim()),fields=parseLegacyText(input),warnings=[],contacts={};
 const warn=(cn,en)=>warnings.push({cn,en});
 const separator=s=>!s||/^[-_=]{3,}$/.test(s);
 const fieldLabel=/^(?:name|customer(?: name)?|nric|ic(?: no\.?)?|hp(?: no\.?)?|phone|tel(?:ephone)?|e-?mail|(?:installation |billing |ic )?address|invoice(?: number| no\.?)?|date|姓名|地址|电话|邮箱)\s*:/i;
 const equipmentStart=s=>/^(?:solar\s+(?:panel|system)|panel\b|inverter\b|battery\b|pcs\b|model\s*:|longi\b|trina\b|jinko\b|ja\s*solar\b|deye\b|sungrow\b|dyness\b|powerbrick\b|ap\s*systems?\b|rm\s*\d|(?:grand|sub)?\s*total\b|system\s+(?:size|price)|system\s*capacity)/i.test(s);
 const label=(pattern)=>{
  const re=new RegExp('^(?:'+pattern+')[ \\t]*:[ \\t]*(.*)$','i');
  for(let i=0;i<lines.length;i++){const m=lines[i].match(re);if(!m)continue;if(m[1])return m[1];
   const next=lines.slice(i+1).find(s=>s&&!/^[-_=]{3,}$/.test(s));return next&&!fieldLabel.test(next)&&!equipmentStart(next)?next:'';
  }return '';
 };
 const name=label('name|customer(?: name)?|顾客姓名|客户姓名|姓名');if(name)fields.custName=name.toUpperCase();
 const ic=label('nric|ic(?: no\\.?)?|registration(?: no\\.?)?|身份证|公司注册号');if(ic)fields.icNo=ic;
 const phone=label('hp(?: no\\.?)?|phone(?: no\\.?)?|mobile|tel(?:ephone)?|电话');if(phone)contacts.phone=phone;
 const email=label('e-?mail|邮箱').replace(/\[([^\]]+)\]\(mailto:[^)]+\)/i,'$1');if(email)contacts.email=email;
 const invoice=label('invoice(?: number| no\\.?)?|sp(?: no\\.?)?|单号');if(invoice)fields.invoiceNo=invoice;
 let addressIndex=lines.findIndex(s=>/^(?:installation address|安装地址)\s*:/i.test(s));
 if(addressIndex<0)addressIndex=lines.findIndex(s=>/^(?:address|地址)\s*:/i.test(s));
 if(addressIndex>=0){
  const parts=[],first=lines[addressIndex].replace(/^[^:]+:\s*/,'');if(first)parts.push(first);
  for(let i=addressIndex+1;i<lines.length;i++){
   const s=lines[i];if(separator(s)){if(parts.length)break;else continue;}
   if(fieldLabel.test(s)||equipmentStart(s)||/\b\d+(?:\.\d+)?\s*(?:kwp|kwh)\b/i.test(s))break;
   parts.push(s);if(parts.length>=8)break;
  }
  if(parts.length)fields.address=parts.join('\n');else delete fields.address;
 }
 // Unlabelled contact header: bounded before equipment, never infer an identity number.
 const equipmentIndex=lines.findIndex(equipmentStart);
 const header=lines.slice(0,equipmentIndex<0?Math.min(lines.length,16):equipmentIndex).filter(s=>s&&!separator(s));
 const phones=header.filter(s=>/^(?:\+?60|0)[\d -]{8,15}$/.test(s));
 const emails=header.filter(s=>/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(s));
 if(!contacts.phone&&phones.length===1)contacts.phone=phones[0];
 if(!contacts.email&&emails.length===1)contacts.email=emails[0];
 const addressStart=header.findIndex(s=>(/^(?:NO\.?\s*\d|\d+[A-Z]?\s+(?:JALAN|LORONG|LRG|JLN)|LOT\s*\d)/i.test(s)&&/\b(?:JALAN|LORONG|LRG|JLN|TAMAN|TMN|ROAD|STREET)\b/i.test(s))||(/\d/.test(s)&&/[\u4e00-\u9fff].*(?:路|街|巷|号)/.test(s)));
 if(!fields.address&&addressStart>=0){
  const parts=[];for(const s of header.slice(addressStart,addressStart+8)){if(fieldLabel.test(s)||/@/.test(s)||phones.includes(s))break;parts.push(s);}
  if(parts.length){fields.address=parts.join('\n');warn('无标签地址已识别，请确认是安装地址。','Unlabelled address detected; confirm it is the installation address.');}
 }
 if(!name&&!fields.custName&&(phones.length||emails.length)&&header.length){
  const candidates=header.slice(0,addressStart>=0?addressStart:header.length).filter(s=>!fieldLabel.test(s)&&!/^(?:INVOICE|QUOTATION|CUSTOMER|BILL TO|SHIP TO|SPOWER)\b/i.test(s)&&((/^[A-Z][A-Z .'/&()-]{2,100}$/i.test(s)&&s.trim().split(/\s+/).length>=2)||/^[\u4e00-\u9fff]{2,20}(?:（[\u4e00-\u9fff]{1,10}）)?$/.test(s)));
  if(candidates.length===1){fields.custName=candidates[0].toUpperCase();warn('无标签姓名已识别，请核对顾客／公司名称。','Unlabelled name detected; confirm the customer/company name.');}
  else if(candidates.length>1)warn('出现多个无标签名称，请手动选择顾客名称。','Multiple unlabelled names; select the customer manually.');
 }
 const date=label('date|agreement date|日期');
 if(date){const m=date.match(/^(?:(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})|(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}))$/);
  if(m){const y=+(m[1]||m[6]),mo=+(m[2]||m[5]),d=+(m[3]||m[4]),v=new Date(Date.UTC(y,mo-1,d));
   if(v.getUTCFullYear()===y&&v.getUTCMonth()===mo-1&&v.getUTCDate()===d)fields.agreeDateIso=[y,String(mo).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
   else{delete fields.agreeDateIso;warn('日期无效，请手动核对。','Invalid date; check manually.');}
  }
 }
 const sizes=[...new Set([...input.matchAll(/\b(\d+(?:\.\d+)?)\s*kwp\b/gi)].map(m=>Number(m[1])).filter(n=>n>0&&n<=10000))];
 if(sizes.length===1)fields.sysSize=sizes[0]+' KWP';
 else if(sizes.length>1){delete fields.sysSize;warn('出现多个系统容量，请选择本次方案。','Multiple system capacities found; choose the intended system.');}
 const panelIndex=lines.findIndex(s=>/\b(?:LONGI|TRINA|JINKO|JA\s*SOLAR|CANADIAN|RISEN)\b/i.test(s));
 let panelLine=lines.find(s=>/\b(?:LONGI|TRINA|JINKO|JA\s*SOLAR|CANADIAN|RISEN)\b/i.test(s)&&/\b\d{2,4}\s*wp?\b/i.test(s));
 if(!panelLine&&panelIndex>=0){const adjacent=[];for(let i=panelIndex;i<Math.min(lines.length,panelIndex+4);i++){if(i>panelIndex&&/inverter|battery|power control|SBDU|RSD|^RM/i.test(lines[i]))break;adjacent.push(lines[i]);}const joined=adjacent.join(' ');if(/\b\d{2,4}\s*wp?\b/i.test(joined))panelLine=joined;}
 if(panelLine){
  const m=panelLine.match(/\b(LONGI|TRINA|JINKO|JA\s*SOLAR|CANADIAN|RISEN)\b(.*)/i),w=m[2].match(/\b(\d{2,4})\s*wp?\b/i);
  const before=m[2].slice(0,w.index).replace(/\bsolar\b/ig,'').replace(/[():]/g,' ').trim();
  fields.panelModel=m[1].toUpperCase()+(before?' '+before:'')+' '+w[1]+'W';
  const q=quantityTokens(panelRowQuantitySource(panelLine));if(q.length===1&&q[0].value)fields.panelQty=panelRowPromo(panelLine)||q[0].value+' PCS';
 }
 const panelCountRaw=label('number of panels|panel (?:qty|quantity)|太阳能板数量');
 const panelCount=normalizePanelPromo(panelCountRaw);
 if(panelCount&&/^\d+\s*(?:pcs?|panels?)?$/i.test(panelCount))fields.panelQty=panelPromoDisplay(panelCountRaw)||(panelPromoDisplay(fields.panelQty)&&normalizePanelPromo(fields.panelQty)===parseInt(panelCount,10)+' PCS'?fields.panelQty:parseInt(panelCount,10)+' PCS');
 if(!fields.panelQty){const q=lines.find(s=>/^\d+\s*(?:pcs?|panels?)\s*(?:solar panels?)?$/i.test(s));if(q)fields.panelQty=parseInt(q,10)+' PCS';}
 const invIndex=lines.findIndex(s=>/\binverter\b|逆变器/i.test(s));
 if(invIndex>=0){
  const block=[];for(let i=invIndex;i<Math.min(lines.length,invIndex+7);i++){if(i>invIndex&&(fieldLabel.test(lines[i])||/^(?:DYNESS|BATTERY|POWERBRICK|PCS\b|RM\s*\d|(?:GRAND|SUB)?\s*TOTAL)/i.test(lines[i])))break;if(lines[i])block.push(lines[i]);}
  const joined=block.join(' '),brand=joined.match(/\b(DEYE|SUNGROW|GROWATT|HUAWEI|GOODWE|SOLIS|AP\s*SYSTEMS?|ENPHASE)\b/i)?.[1];
  const code=joined.match(/\b(?:SUN-[A-Z0-9-]+|SUN2000-[A-Z0-9-]+|MG\d+[A-Z0-9-]*|S[HG]\d+[A-Z0-9.-]*|DS\d+[A-Z0-9-]*|QT\d+[A-Z0-9-]*|IQ\d+[A-Z0-9-]*)\b/i)?.[0];
  fields.systemType=/micro|微逆/i.test(joined)?'micro':'hybrid';
  if(code)fields.inverterModel=(brand?brand.toUpperCase()+' ':'')+code.toUpperCase();
  else{const model=block.find(s=>/^model\s*:/i.test(s))?.replace(/^model\s*:\s*/i,'');
   const genericOnly=/^(?:(?:DEYE|SUNGROW|HYBRID|INVERTER|MICRO)\s*)+$/i;
   fields.inverterModel=model&&!genericOnly.test(model)?(brand&&!model.toUpperCase().includes(brand.toUpperCase())?brand.toUpperCase()+' ':'')+model:lines[invIndex].replace(/^(?:inverter brand and model|inverter|逆变器)\s*:\s*/i,'');
   warn('逆变器完整型号未能确认，请核对型号标签。','Full inverter model could not be confirmed; check its label.');
  }
 }
 const noBattery=lines.some(s=>/^(?:no\s+battery|without\s+battery|battery\s*:\s*(?:none|not included)|无电池)$/i.test(s));
 const bi=lines.findIndex(s=>/\bDYNESS\b|^battery(?:\b|\s*:)|^电池/i.test(s)&&!/no battery|without battery/i.test(s));
 if(noBattery){fields.batteryModel='';fields.batteryQty='';}
 else if(bi>=0){
  const block=[];for(let i=bi;i<Math.min(lines.length,bi+5);i++){if(i>bi&&(fieldLabel.test(lines[i])||/^(?:\d+[.)]?\s*)?(?:RM\s*\d|(?:GRAND|SUB)?\s*TOTAL|INVERTER|DEYE|SUNGROW|POWER\s+CONTROL|PCS\b|SBDU|RAPID\s+SHUTDOWN|RSD\b)/i.test(lines[i])))break;if(!separator(lines[i]))block.push(lines[i]);}
  const joined=block.join(' '),brand=joined.match(/\bDYNESS\b/i)?.[0],capacity=joined.match(/\b(\d+(?:\.\d+)?)\s*(kwh|kw)\b/i),qty=quantityTokens(joined);
  let model=block.find(s=>/^model\s*:/i.test(s))?.replace(/^model\s*:\s*/i,'')||lines[bi].replace(/^battery(?: brand(?: and model)?)?\s*:\s*/i,'');
  model=model.replace(/(?:^|[\s(=:×])(?:x\s*)?(?:[+-]?[ \t]*\d[\d.,/]*(?:[ \t]+\d[\d.,/]*)*(?:\s*-\s*\d+)?|x+)\s*units?\b/ig,' ').trim();
  const prefix=(brand&&!/\bDYNESS\b/i.test(model)?'Dyness ':'')+(capacity&&!/\b\d+(?:\.\d+)?\s*kw(?:h)?\b/i.test(model)?capacity[1]+' '+capacity[2]+' ':'');
  fields.batteryModel=(prefix+model).replace(/\s+/g,' ').trim();delete fields.batteryQty;if(qty.length===1&&qty[0].value)fields.batteryQty=qty[0].value+' UNIT';
  if(capacity&&capacity[2].toLowerCase()==='kw')warn('电池原文写的是 kW，未擅自改成 kWh；请核对容量单位。','Battery source uses kW. It was not silently changed to kWh; verify the capacity unit.');
  if(!brand&&!capacity&&/^battery(?:\s+energy\s+storage\s+system)?\s*[:()\s-]*$/i.test(joined.replace(/^battery\s*:\s*/i,''))){fields.batteryModel='';fields.batteryQty='';}
  else if(!fields.batteryQty)warn('检测到电池，但未确认数量，请手动填写。','Battery detected but quantity was not confirmed; enter it manually.');
 }
 // Multiple panel rows cannot be represented by a single model/quantity pair.
 const panelRows=lines.filter(s=>/\b(?:LONGI|TRINA|JINKO|JA\s*SOLAR|CANADIAN|RISEN)\b/i.test(s));
 if(panelRows.length>1){delete fields.panelModel;delete fields.panelQty;warn('出现多行太阳能板资料，请人工确认型号与总数量，不会自动只选第一款。','Multiple panel rows found; confirm models and total quantity manually. The first row was not selected.');}
 const batteryRows=lines.filter(s=>/^(?:DYNESS\b|POWERBRICK\b|BATTERY(?:\s+(?:BRAND|ENERGY))?\b|电池)/i.test(s)&&!/^(?:battery|电池)\s*[:\s]*$/i.test(s));
 if(batteryRows.length>1){delete fields.batteryModel;delete fields.batteryQty;warn('出现多行电池资料，请人工确认型号与数量，未自动选择第一款。','Multiple battery rows found; confirm models and quantities manually. The first row was not selected.');}
 for(const [field,block]of [['panelQty',panelLine||'']]){
  const tokens=quantityTokens(panelRowQuantitySource(block));
  if(tokens.length>1||tokens.some(t=>t.value===null&&!/^x+$/i.test(t.raw))){delete fields[field];warn('数量格式不明确，未自动填入：'+field,'Invalid or ambiguous quantity; not imported: '+field);}
 }
 // Prefer explicit contract totals. A malformed total never falls back to equipment prices.
const totalLabel=/^(?:grand\s*total|total\s*(?:amount|payable|price)?|system\s*price|合计|总价)(?:\s*\(\s*(?:SST|tax|税)\s*(?:included|inclusive|已含)?\s*\)|\s+(?:including|inclusive\s+of)\s+(?:SST|tax))?\s*[:=-]?\s*/i;
 const subLabel=/^sub\s*total\s*[:=-]?\s*/i;
 const readAmounts=re=>lines.flatMap((s,i)=>{
  if(!re.test(s))return [];let raw=s.replace(re,'').trim();
  if(!raw||/^RM$/i.test(raw)){const following=lines.slice(i+1).filter(s=>s);raw=following[0]||'';if(/^RM$/i.test(raw))raw='RM '+(following[1]||'');}
  return [{raw,value:parseAmount(raw)}];
 });
 const totals=readAmounts(totalLabel),standalone=lines.filter(s=>/^RM\s*[+-]?\d/i.test(s)).map(raw=>({raw,value:parseAmount(raw)})),sub=readAmounts(subLabel);
 const selected=totals.length?totals:standalone.length?standalone:sub;
 const choices=[...new Set(selected.map(a=>a.value).filter(n=>n!==null&&n>0))];
 delete fields.sysPrice;
 if(selected.some(a=>a.value===null||a.value<=0))warn('金额格式不明确，未自动填入总价，请核对完整金额。','Invalid or ambiguous amount format; no contract total imported. Check the complete amount.');
 else if(choices.length===1)fields.sysPrice=choices[0].toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 else if(choices.length>1)warn('出现多个金额，未自动选择，请核对最终总价。','Multiple amounts found; no amount was chosen. Check the final total.');
 else if((input.match(/\bRM\s*\d/gi)||[]).length===1&&!lines.some(s=>/^(?:amount\s*(?:due|payable)|balance|deposit|订金|余款)\b/i.test(s))){
  // Keep legacy residential inline totals only when the complete amount is valid.
  const raw=input.match(/\bRM\s*([^\n]+)/i)?.[1],n=parseAmount(raw);if(n>0)fields.sysPrice=n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 }
 if(!fields.sysPrice&&/\bRM|total|总价|合计/i.test(input)&&!warnings.some(w=>/amount format|Multiple amounts/.test(w.en)))warn('未确认合约总价，订金或余额不能当作总价，请手动核对。','Contract total was not confirmed. A deposit or balance is not the total; verify it manually.');
 const explicitTotal=totals.length>0&&!!fields.sysPrice;
 return {fields,contacts,warnings,explicitTotal};
}
function parsePastedText(text){return parseDetailed(text).fields;}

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

// Normalize only equivalent address punctuation; never translate or drop address text.
function addressPunctuation(value){
 const punctuation={'，':',','。':'.','、':',','；':';','：':':','（':'(','）':')','【':'[','】':']','“':'"','”':'"','‘':"'",'’':"'",'－':'-','／':'/','　':' '};
 return String(value??'').replace(/[，。、；：（）【】“”‘’－／　]/g,c=>punctuation[c]);
}
function agOfficialValues(d){
  const date=fmtAgreementLongDate(d.agreeDateIso);
  const price=String(d.sysPrice||'').trim().replace(/^RM\s*/i,'');
  const map={
    INVOICE:d.invoiceNo, AGREEMENT_LONG_DATE:date, AGREEMENT_LONG_DATE_UPPER:date.toUpperCase(),
    CUSTNAME:d.custName, ICNO:d.icNo, ADDRESS:addressPunctuation(d.address), IC_ADDRESS:addressPunctuation(d.icAddress||d.address),
    SYSSIZE:d.sysSize, SYSPRICE:price ? 'RM '+price : '',
    PANELMODEL:d.panelModel, PANELQTY:d.panelQty,
    INVERTER:equipmentContractText(d.inverterModel)+(d.systemType==='micro'&&d.pcsModel?' + PCS: '+equipmentContractText(d.pcsModel):''),
    BATTERY:d.batteryModel||'Not included', BATTERYQTY:d.batteryQty||(d.batteryModel?'':'0'),
    COMPANY_SIGNER:d.salesName, COMPANY_SIGNER_TITLE:d.companySignerTitle,
    COMPANY_WITNESS:d.companyWitness, COMPANY_WITNESS_IC:d.companyWitnessIc,
    CUSTOMER_WITNESS:d.customerWitness, CUSTOMER_WITNESS_IC:d.customerWitnessIc
  };
  return map;
}
function equipmentContractText(value){return String(value||'').replace(/\s*\(\d+(?:\.\d+)?\s*kW,\s*(?:Single|Three)\s+Phase(?:\s+(?:HV|LV))?\)\s*$/i,'').trim();}
window.AGCore=Object.freeze({model:equipmentContractText,values:agOfficialValues,word:buildOfficialAgreementPackage,parse:parsePastedText,parseDetailed,date:fmtAgreementLongDate,amount:parseAmount,quantityTokens,normalizePanelPromo,joinModelLines});
})();
