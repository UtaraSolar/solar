
const doc=document,root=doc.documentElement,$=s=>doc.querySelector(s);
const kind=root.dataset.flow7Tool,locale=window.FLOW7_LOCALE, lang=['zh','en','ms'].indexOf(locale),t=(...a)=>a[lang]||a[1];
const origin=location.origin; // the tour frame is always served by its parent's own host
const options=Object.freeze([{price:25700,annual:4985,battery:0},{price:33200,annual:6221,battery:1}].map(Object.freeze));
const note=$('.flow7-note'),fmt=n=>'RM '+n.toLocaleString('en-MY'),kindKey='spower:synthetic-tool:v1';
const post=(fn,data={})=>{if(parent!==window)parent.postMessage({kind:kindKey,type:fn,station:kind,...data},origin)};
function makeFixed(e){if(kind==='roi'){e.inert=true;e.setAttribute('aria-disabled','true')}else e.disabled=true}
function fixed(){for(const input of doc.querySelectorAll('input,textarea')){
 if(['text','number','email','tel','search','url','hidden'].includes(input.type)||input.tagName==='TEXTAREA')input.readOnly=true;
 else makeFixed(input);
 }
 for(const e of doc.querySelectorAll('select'))makeFixed(e);
 for(const el of doc.querySelectorAll('#pdf,#print,#copy,#share,#use-card')){el.hidden=true;el.disabled=true;el.tabIndex=-1;}
}
function setValue(id,value,blur=false){const el=doc.getElementById(id);if(!el)throw Error('Approved demo field missing');
 el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));if(blur)el.dispatchEvent(new Event('blur'));
}
let chosen=1,rememberedMonths=60,step=0,locked=false,creditTermWasApplied=false;
function initAG(){
 for(const node of doc.querySelectorAll('[data-cn]'))node.textContent=node.dataset[t('cn','en','en')];
 const nav=[...doc.querySelectorAll('nav.steps [data-step]')],panels=[...doc.querySelectorAll('.panel')];
 if(lang===2){['Pelanggan','Sistem','Penandatangan'].forEach((v,i)=>nav[i].querySelector('b').textContent=v);['Semak butiran pelanggan','Semak konfigurasi sistem','Semak penandatangan'].forEach((v,i)=>panels[i].querySelector('h2').textContent=v);}
 function field(box,id,label,value){const a=doc.createElement('label'),s=doc.createElement('span'),x=doc.createElement('input');a.className='field';s.textContent=label;x.id=id;x.readOnly=true;x.value=value;a.append(s,x);$(box).append(a);}
 field('#customerFields','custName',t('客户名称','Customer / company name','Nama pelanggan'),'SPOWER DEMO');
 field('#systemFields','panelModel',t('太阳能板','Panel model','Model panel solar'),'Demo 655 W');
 field('#systemFields','panelQty',t('数量','Panel quantity','Bilangan panel'),'17');
 field('#systemFields','systemSize',t('系统容量','System capacity','Kapasiti sistem'),'11.135 kWp');
 field('#systemFields','battery',t('电池','Battery','Bateri'),'');
 field('#systemFields','price',t('示例报价','Sample quotation','Sebut harga contoh'),'');
 field('#signerFields','salesName',t('授权签署人','Authorised signer','Penandatangan sah'),t('仅示意，不可签署','Illustration only. Signing unavailable.','Ilustrasi sahaja. Tiada tandatangan.'));
 $('#summaryName').textContent='SPOWER DEMO';
 doc.querySelectorAll('.summary dt').forEach((n,i)=>n.textContent=[t('样本','Sample','Contoh'),t('系统容量','System capacity','Kapasiti sistem'),t('签署','Signing','Tandatangan')][i]);
 $('#summaryMode').textContent='AG 3.0';$('#missingCount').textContent='11.135 kWp';
 $('#changeCount').textContent=t('不适用','Unavailable','Tidak tersedia');
 $('#demoStatus').textContent=t('仅展示工作台，不生成文件。','Workspace view only. No document is generated.','Pratonton ruang kerja sahaja. Tiada dokumen dijana.');
 const show=i=>{if(!Number.isInteger(i)||i<0||i>2)return;step=i;panels.forEach((p,n)=>p.hidden=n!==i);nav.forEach((b,n)=>{if(n===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});}
 nav.slice(0,3).forEach((b,i)=>b.onclick=()=>show(i));show(0);
}
let walkthrough=0,manual=false
doc.addEventListener('pointerdown',e=>{if(e.isTrusted)manual=true},true)
doc.addEventListener('keydown',e=>{if(e.isTrusted)manual=true},true)
function demonstrate(){
 if(walkthrough++||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 function accent(node){
 if(!node||manual)return
 node.scrollIntoView({block:'center',behavior:'smooth',inline:'nearest'})
 node.animate([{outline:'2px solid transparent',outlineOffset:'10px'},{outline:'2px solid #ffce72',outlineOffset:'2px',offset:.26},{outline:'2px solid #ffce72',outlineOffset:'2px',offset:.79},{outline:'2px solid transparent',outlineOffset:'6px'}],{duration:1300})
 }
 const later=(ms,fn)=>setTimeout(()=>{if(!manual&&!document.hidden)fn()},ms)
 if(kind==='quotation')later(650,()=>accent(doc.querySelectorAll('.plan-card')[chosen]))
 if(kind==='roi'){later(1640,()=>accent($('#price')));later(2850,()=>accent($('#roi')))}
 if(kind==='credit'){
 later(1650,()=>accent($('#amount')))
 later(2600,()=>accent([...doc.querySelectorAll('#terms button')].find(x=>parseInt(x.textContent,10)===rememberedMonths)))
 later(3550,()=>accent($('#monthly')))
 }
 if(kind==='ag'){
 later(1750,()=>{const b=doc.querySelector('nav.steps [data-step="1"]');if(b)b.click()})
 later(2380,()=>accent($('#panelQty')))
 later(3650,()=>accent($('#price')))
 }
}

function apply(plan,months){
 if(![0,1].includes(plan)||![36,60].includes(months))return;
 chosen=plan;rememberedMonths=months;const p=options[plan];
 if(kind==='quotation'){window.demoQuote.show(plan);}
 if(kind==='roi'){setValue('annual',p.annual,true);setValue('price',p.price,true);fixed();}
 if(kind==='credit'){
  setValue('amount',p.price);
  const btn=[...doc.querySelectorAll('#terms button')].find(x=>parseInt(x.textContent,10)===months);
  creditTermWasApplied=true;btn?.click();creditTermWasApplied=false;fixed();
 }
 if(kind==='ag'){$('#price').value=fmt(p.price);$('#battery').value=p.battery?t('1 粒电池','1 battery','1 bateri'):t('无电池','No battery','Tanpa bateri');}
 root.dataset.fixturePlan=String(plan);
}
function initialize(){
 note.textContent=kind==='credit'?t('虚构案例 · 7.2% 是示例一次性手续费，不是银行报价','Fictional case. 7.2% is an example one-time fee, not a bank offer.','Kes rekaan. 7.2% ialah contoh caj sekali sahaja, bukan tawaran bank.'):kind==='ag'?t('虚构案例 · 可切换步骤，不可签署或导出','Fictional case. Explore the steps without signing or exporting.','Kes rekaan. Lihat langkah, tanpa tandatangan atau eksport.'):t('同一虚构案例 · 不保存或输出资料','Same fictional case. No records are stored or exported.','Kes rekaan yang sama. Tiada rekod disimpan atau dieksport.');
 if(kind==='quotation'){
  if(!window.demoQuote||doc.querySelectorAll('.plan-card').length!==2)throw Error('Missing approved quotation capture');
  const shotHeading=$('.input-card .card-heading h2');if(shotHeading)shotHeading.textContent=t('样本输入','Sample inputs','Input contoh');
  doc.querySelectorAll('.plan-card').forEach((card,i)=>{
   card.dataset.plan=String(i);
   const choose=()=>{chosen=i;root.dataset.fixturePlan=String(i);post('plan',{plan:i})};
   card.addEventListener('click',e=>{if(e.isTrusted)choose()});
   card.addEventListener('keydown',e=>{if(e.isTrusted&&['Enter',' '].includes(e.key))choose()});
  });
 }
 if(kind==='ag')initAG();
 if(kind==='credit'){
  const term=$('#terms');if(!term)throw Error('Missing real instalment controls');
  const bank=$('#bank');bank.selectedIndex=0;bank.dispatchEvent(new Event('change'));
  bank.options[0].textContent=t('教学样本','Demo sample','Sampel demo');
  $('#amount').readOnly=true;
  const rename=(id,a)=>{const el=$('#'+id);if(el) el.textContent=a};
  const nativeLabels={title:t('信用卡分期','Card instalments','Ansuran kad'),intro:t('同一系统金额，比较两种期数。','Compare two terms for the same system price.','Bandingkan tempoh untuk harga yang sama.'),amount:t('购买金额','Purchase amount','Jumlah pembelian'),bank:t('教学方案','Sample plan','Pelan contoh'),term:t('分期期数','Payment term','Tempoh ansuran'),estimate:t('预计每月供款（整 RM）','Estimated monthly payment (whole RM)','Anggaran ansuran bulanan (RM bulat)'),per:t('/ 月','/ month','/ bulan'),fee:t('一次性手续费','One-time processing fee','Caj pemprosesan sekali'),total:t('总刷卡金额','Total card payment','Jumlah bayaran kad'),rate:t('一次性费率','One-time fee rate','Kadar caj sekali')};
  function labelText(){for(const el of doc.querySelectorAll('[data-i18n]')){const v=nativeLabels[el.dataset.i18n];if(v&&el.textContent!==v)el.textContent=v}
   if(lang!==1)for(const b of term.querySelectorAll('button')){const n=parseInt(b.textContent,10),v=n+' '+t('个月','months','bulan');if(b.textContent!==v)b.textContent=v}
  }
  const obs=new MutationObserver(labelText);obs.observe(doc.body,{childList:true,subtree:true});labelText();
  term.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||creditTermWasApplied||!e.isTrusted)return;
   const n=parseInt(b.textContent,10);if([36,60].includes(n)){rememberedMonths=n;post('months',{months:n});}});
 }
 if(kind==='roi'){
  const a=doc.querySelector('.topbar'), p=doc.querySelector('#price'),v=doc.querySelector('#annual');
  if(!a||!p||!v||!doc.querySelector('#roi'))throw Error('Missing reviewed ROI calculation components');
  if(lang===2){
   const patch={'#input-heading':'Pelaburan sistem','#result-heading':'Anggaran pelaburan'};
   for(const [sel,copy] of Object.entries(patch))$(sel).textContent=copy;
   const dynamicMalay=()=>{const rules={'.payback-top>span':['ESTIMATED PAYBACK PERIOD','ANGGARAN TEMPOH BALIK MODAL'],'#roi span':['Years','Tahun'],'#sample':['Years','tahun'],'#average-label':['Average annual saving','Purata jimat setahun']};
    for(const [selector,[before,after]] of Object.entries(rules)){const el=$(selector);if(el?.textContent.includes(before))el.textContent=el.textContent.replace(before,after);}};
   const outputObserver=new MutationObserver(dynamicMalay);outputObserver.observe($('#results'),{childList:true,subtree:true});dynamicMalay();
   for(const [f,copy] of [[p,'Harga sistem'],[v,'Anggaran jimat setahun']]){const label=f.closest('label'),text=[...label.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(text)text.textContent=copy+' ';}
  }
 }
 fixed();apply(1,60);root.lang=t('zh-Hans','en','ms');
 addEventListener('message',e=>{if(parent===window||e.source!==parent||e.origin!==origin)return;
  const m=e.data;if(!m||m.kind!==kindKey||m.type!=='set' || m.station!==kind||!Number.isInteger(m.seq)||m.seq<1||![0,1].includes(m.plan)||![36,60].includes(m.months))return;
  apply(m.plan,m.months);
  // The native model has finished updating synchronously. A hidden frame cannot
  // promise rAF callbacks. Signal applied; the parent reveals on its next paint.
  post('applied',{seq:m.seq});demonstrate();
 });
 post('ready');
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();

