import {validateRebateFields,signatureDefaults} from './policy.mjs';
import {normalizePdfText,checkPdfText} from './text-check.mjs';
const labels={invoiceNo:'单号 / Invoice number',invoiceDate:'发票日期 / Invoice date',agreeDateIso:'协议日期 / Agreement date',custName:'客户姓名 / Customer name',icNo:'证件号码 / Identification',address:'安装地址 / Installation address'};
Object.assign(labels,{companySigner:'公司签署人 / Company signer',companyPosition:'职位 / Position',companySignDate:'公司签署日期 / Company signing date',clientSigner:'客户签署姓名 / Client signer',clientSignDate:'客户签署日期 / Client signing date'});
const error=(code,field,message)=>Object.assign(new Error(message),{code,field});
const defaultLoad=async name=>{const r=await fetch(new URL(name,import.meta.url),{cache:'no-store'});if(!r.ok)throw error('template_unavailable',null,'母版暂时无法读取，请稍后重试。 / Template unavailable. Retry later.');return new Uint8Array(await r.arrayBuffer());};
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export async function inspectPdfText(data){const {PDFDocument,StandardFonts}=globalThis.PDFLib,doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.TimesRoman);return checkPdfText(signatureDefaults(data),font);}
function values(input){const d=signatureDefaults(input),missing=validateRebateFields(d);if(missing.length)throw error('invalid_field',missing[0],labels[missing[0]]+'：请核对填写；开票日期须在2026年9月1日至12月31日。 / Check this field; invoices must be dated1Sep–31Dec2026.');const v=Object.fromEntries(Object.keys(labels).map(k=>[k,d[k].trim()]));for(const k of ['agreeDateIso','companySignDate','clientSignDate'])v[k]=v[k].split('-').reverse().join('.');return v;}
async function verified(name,expected,load){const bytes=await load(name);const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==expected)throw error('template_mismatch',null,'母版版本不一致，请刷新后重试。 / Template version mismatch. Refresh and retry.');return bytes;}
async function templates(load){return JSON.parse(new TextDecoder().decode(await load('template.json')));}
export async function wordFor(data,{load=defaultLoad,onVerified=()=>{}}={}){
 const v=values(data),manifest=await templates(load),bytes=await verified('template.docx',manifest.wordSha256,load),zip=await globalThis.JSZip.loadAsync(bytes);
 const xml=await zip.file('word/document.xml').async('string');let replaced=0;
 const filled=xml.replace(/\{\{(invoiceNo|agreeDateIso|custName|icNo|address|companySigner|companyPosition|companySignDate|clientSigner|clientSignDate)\}\}/g,(_,field)=>{replaced++;return escape(v[field]).replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">');});
 if(replaced!==10)throw error('template_mismatch',null,'Word 填写位置不完整，请联系 Quillan。 / Word template fields are incomplete. Contact Quillan.');
 zip.file('word/document.xml',filled);const output=await zip.generateAsync({type:'uint8array',compression:'DEFLATE'});onVerified({templateVersion:manifest.version});return output;
}
export async function pdfFor(data,{load=defaultLoad,onVerified=()=>{}}={}){
 const v=values(data),manifest=await templates(load),bytes=await verified('template.pdf',manifest.pdfSha256,load),{PDFDocument,StandardFonts}=globalThis.PDFLib,doc=await PDFDocument.load(bytes);
 const fonts={regular:await doc.embedFont(StandardFonts.TimesRoman),bold:await doc.embedFont(StandardFonts.TimesRomanBold)};
 if(doc.getPageCount()!==3)throw error('template_mismatch',null,'PDF 母版页数不一致，请联系 Quillan。 / PDF template page count mismatch. Contact Quillan.');
 for(const slot of manifest.slots){const font=fonts[slot.bold?'bold':'regular'];let value=normalizePdfText(v[slot.field]);
  try{font.encodeText(value.replace(/[\r\n]/g,''));}catch{throw error('unsupported_characters',slot.field,labels[slot.field]+'：PDF 暂不支持部分文字。请按已确认资料使用英文／拼音，或下载 Word；不要随意翻译客户资料。 / PDF cannot display some characters. Use verified English/Pinyin or download Word; do not invent translations.');}
  const lines=[];for(const paragraph of value.split(/\r?\n/)){let line='';for(const token of paragraph.split(/(\s+)/)){if(!token)continue;if(font.widthOfTextAtSize(line+token,slot.size)<=slot.width){line+=token;continue;}if(line.trim()){lines.push(line.trimEnd());line='';}if(font.widthOfTextAtSize(token,slot.size)<=slot.width){line=token.trimStart();continue;}for(const char of token){if(font.widthOfTextAtSize(line+char,slot.size)>slot.width){lines.push(line);line='';}line+=char;}}lines.push(line.trimEnd());}
  const height=slot.size*1.22;if(lines.length*height>slot.height)throw error('field_overflow',slot.field,labels[slot.field]+'：内容超出原版 PDF 填写区域。请下载 Word 保留完整资料，不要删减真实内容。 / This field exceeds the original PDF area. Download Word to keep complete details; do not shorten real information.');
  const page=doc.getPages()[slot.page];lines.forEach((line,i)=>{const x=slot.x+(slot.align==='center'?(slot.width-font.widthOfTextAtSize(line,slot.size))/2:0);page.drawText(line,{x,y:page.getHeight()-slot.top-slot.size*.891-i*height,size:slot.size,font});});
 }
 const output=await doc.save();onVerified({templateVersion:manifest.version,pages:doc.getPageCount()});return output;
}
