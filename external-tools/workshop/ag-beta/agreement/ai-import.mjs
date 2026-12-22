import {enabled,endpoint,translate as t,language} from '../ai-client/config.mjs';
import {statusMessage} from '../ai-service/status.mjs';
import {requestEmployeeSession} from '../ai-client/session.mjs';
let token='',tokenUntil=0;
const headers=()=>Date.now()<tokenUntil&&token?{Authorization:'Bearer '+token}:{};
export async function extract(text,setStatus){
 if(!enabled)throw Error(t('AI 整理维护中，仍可使用本机识别和手动填写。','AI extraction is under maintenance. Local extraction and manual entry remain available.'));
 let response=await fetch(endpoint+'/api/ai/status?feature=ag_extract',{headers:headers(),cache:'no-store',signal:AbortSignal.timeout(12000)});
 let status=await response.json();
 if(status.state==='login_required'){
  token=await requestEmployeeSession();tokenUntil=Date.now()+300000;
  response=await fetch(endpoint+'/api/ai/status?feature=ag_extract',{headers:headers(),cache:'no-store',signal:AbortSignal.timeout(12000)});status=await response.json();
 }
 if(!response.ok||status.provider!=='cloudflare'||!status.available)throw Error(statusMessage(status.state,language()));
 const approved=await AGConfirm.ask({title:t('确认发送设备文字','Confirm equipment text'),message:t('以下文字会发送至 Cloudflare Workers AI。客户资料和金额留在本机；请核对下面没有姓名、身份证、地址或电话。AI 返回后仍需逐项确认。','The text below will be sent to Cloudflare Workers AI. Customer and price details stay local. Check that it contains no names, IDs, addresses or phone numbers. Review each suggestion before applying it.'),items:[{title:t('发送内容','Text to send'),before:text,after:''}],acknowledgement:t('我已检查内容，同意发送至 Cloudflare AI。','I have checked the text and agree to send it to Cloudflare AI.'),confirmLabel:t('同意并整理','Agree & extract'),cancelLabel:t('取消','Cancel')});
 if(!approved)return null;
 setStatus(t('正在整理设备文字…','Organising equipment text…'));
 try{
  const result=await fetch(endpoint+'/api/ai/extract',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(30000),headers:{...headers(),'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({consent:true,language:language(),text})});
  const body=await result.json();
  if(!result.ok){if(body.state==='login_required'){token='';tokenUntil=0;}throw Error(statusMessage(body.state||'failed',language()));}
  const allowed=['panelModel','panelQty','inverterModel','pcsModel','batteryModel','batteryQty','systemType','sysSize'];
  if(body.requiresHumanReview!==true||!Array.isArray(body.fields)||body.fields.length>8||body.fields.some(f=>!allowed.includes(f.field)||typeof f.value!=='string'||f.value.length>180||typeof f.evidence!=='string'||!text.includes(f.evidence)))throw Error(t('AI 结果无法核实，请手动填写。','AI results could not be verified. Enter details manually.'));
  setStatus(body.rejectedFields?t('部分 AI 建议无法从原文核实，已忽略。请核对其余字段。','Some AI suggestions could not be verified against the source and were omitted. Review the remaining fields.'):t('AI 整理完成，请逐项核对。','AI extraction complete. Review each field.'));return body.fields;
 }catch(e){throw Error(e.name==='TimeoutError'||e.name==='AbortError'?statusMessage('timeout',language()):e.message||statusMessage('unavailable',language()));}
}
