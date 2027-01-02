// Export is intentionally same-origin: it preserves the original browser storage and makes no network requests.
import {quoteDrafts} from '/quote-pilot-data.mjs';
export function installQuoteParameterBackup(nav){
 const b=document.createElement('button');b.type='button';
 const text=(zh,en)=>document.documentElement.lang==='ms'?(en.startsWith('Back up')?'Sandarkan sebut harga ↓':en.startsWith('No saved')?'Simpan sebut harga dahulu sebelum membuat sandaran.':en):document.documentElement.lang.startsWith('en')?en:zh;
 const paint=()=>b.textContent=text('备份本机报价 ↓','Back up quote inputs ↓');
 b.addEventListener('click',()=>{
  try{
   const raw=JSON.parse(localStorage.getItem('spower-quotation-web-v1')||'{"quotes":[]}');
   // Signed in: the person's own records as well as this device's.
   if(window.spowerQuoteOwner)raw.quotes=[...(JSON.parse(localStorage.getItem('spower-quotation-web-v1:m:'+window.spowerQuoteOwner)||'{}').quotes||[]),...(raw.quotes||[])];
   const records=quoteDrafts(raw);
   if(!records.length){status.textContent=text('这台设备还没有已保存的报价。先保存报价，再备份。','No saved quote on this device. Save a quote first.');return;}
   const href=URL.createObjectURL(new Blob([JSON.stringify({kind:'spower-quote-pilot',records},null,2)],{type:'application/json'}));
   const link=document.createElement('a');link.href=href;link.download='SPOWER-quotation-parameters.json';link.click();
   setTimeout(()=>URL.revokeObjectURL(href),1000);
   status.textContent=records.length+text(' 份参数已准备下载；客户资料未加入。',' input records ready for download; customer data excluded.');
  }catch{status.textContent=text('暂时无法备份；没有更改草稿。','Backup unavailable; drafts remain unchanged.');}
 });
 const status=document.createElement('small');status.setAttribute('role','status');status.style.color='inherit';
 nav.after(status);nav.append(b);paint();
 new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}

