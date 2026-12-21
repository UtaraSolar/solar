// Session-only operation receipts. No storage, network, customer identifiers or approval flags.
export function createDocumentProgress(){
 let revision=0,serial=0,fingerprint=null,hasData=false,required=0,warnings=0,pending=null,receipts=[],failure=null;
 const clear=()=>{revision++;pending=null;receipts=[];failure=null;};
 const metadata=(token,report)=>{const r={format:token.kind,state:report.state,revision,createdAt:new Date().toISOString(),scope:typeof report.scope==='string'?report.scope.slice(0,100):'unspecified',manualReviewRequired:true};for(const key of ['checked','pages'])if(Number.isSafeInteger(report[key])&&report[key]>=0)r[key]=report[key];if(/^\d{4}-\d{2}-\d{2}$/.test(report.templateVersion||''))r.templateVersion=report.templateVersion;return r;};
 const api={
  sync(next){if(typeof next.fingerprint!=='string')throw Error('A current-form fingerprint is required');if(next.fingerprint!==fingerprint){clear();fingerprint=next.fingerprint;}hasData=!!next.hasData;required=Math.max(0,Number(next.requiredCount)||0);warnings=Math.max(0,Number(next.warningCount)||0);},
  begin(kind){if(!['word','pdf','preview'].includes(kind)||required||!hasData)return null;pending=Object.freeze({revision,serial:++serial,kind});return pending;},
  complete(token,report={}){if(!token||pending!==token||token.revision!==revision)return false;pending=null;if(!['match','not_checked'].includes(report.state))return false;
   const receipt=metadata(token,report);failure=null;
   receipts=receipts.filter(r=>r.format!==token.kind);receipts.push(receipt);return true;
  },
  fail(token,report={}){if(!token||pending!==token||token.revision!==revision)return false;pending=null;failure={...metadata(token,{...report,state:['mismatch','unverified'].includes(report.state)?report.state:'not_delivered'}),delivered:false};return true;},
  cancel(token){if(pending===token)pending=null;},
  reset(){clear();fingerprint=null;hasData=false;required=warnings=0;},
  read(){const files=receipts.filter(r=>r.format!=='preview').map(r=>r.format);return {phase:pending?'generating':failure?'failed':files.length?'generated':receipts.length?'previewed':!hasData?'empty':required?'incomplete':'review',required,warnings,files,revision};},
  report(){return failure?{...failure}:receipts.length?{...receipts.at(-1)}:null;}
 };return api;
}
export function explainIssue(issue,english=false){
 const field=String(issue.field||''),reason=String(issue[english?'en':'cn']||'');
 let pair=['补齐或核对这一栏，再重新检查。','Complete or review this field, then check again.'];
 if(/qty/i.test(field))pair=['按本次报价填写完整的设备数量，不要填范围或小数。','Check the equipment quantity against this quotation; use a whole count, not a range.'];
 else if(field==='sysSize')pair=['对照面板功率与数量核对容量；确认后可保留手填值。','Compare panel wattage and quantity with the system size; keep the manual value if confirmed.'];
 else if(/price|amount/i.test(field))pair=['对照报价核对完整金额；附加设备金额不会自动加入系统总价。','Check the full amount against the quotation; accessory amounts are not automatically added to the system price.'];
 else if(/date/i.test(field))pair=['选择真实有效的日期，再检查用途与签署日期是否正确。','Choose a valid calendar date and review its purpose and signing dates.'];
 else if(/witness/i.test(field))pair=['核对见证人的姓名和证件号码；不适用时按公司要求处理。','Review the witness name and identification together; follow company requirements if not applicable.'];
 else if(field==='clauses')pair=['打开自定义条款，核对原文、编号、引用与本次客户资料。','Open custom clauses and check the original text, numbering, references and customer details.'];
 return {field,level:issue.level,reason,action:pair[english?1:0]};
}
export function validCalendarDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
