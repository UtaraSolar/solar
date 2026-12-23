import {CASES} from './tour-cases.mjs?v=1';
import {createCoach,chips} from './tour-coach.mjs?v=1';
const doc=document,root=doc.documentElement,$=s=>doc.querySelector(s);
const kind=root.dataset.flow7Tool,locale=window.FLOW7_LOCALE, lang=['zh','en','ms'].indexOf(locale),t=(...a)=>a[lang]||a[1];
const origin=location.origin; // the tour frame is always served by its parent's own host
const options=()=>CASES[billNow].plans;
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
let billNow=1,chosen=1,rememberedMonths=60,step=0,locked=false,creditTermWasApplied=false;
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
 showAG=show;nav.slice(0,3).forEach((b,i)=>b.onclick=()=>{goStep(i);post('jump',{index:i})});show(0);
 if(lang===2)$('.summary .eyebrow').textContent='SEMAK DAHULU';
}
const rm=n=>'RM '+n.toLocaleString('en-US'),yr=n=>n.toFixed(2)+t(' 年',' years',' tahun');
const say=(...a)=>()=>t(...a.map(x=>typeof x==='function'?x():x));
let coach=null,year=6,showAG=()=>{},typing=0;
// The agreement fills itself in, one field at a time.
function fill(box){const run=++typing;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 [...doc.querySelectorAll(box+' input')].forEach((el,i)=>{const v=el.dataset.full??=el.value;el.value='';const t0=performance.now()+i*230;(function f(now){if(run!==typing){el.value=v;return}const k=Math.max(0,(now-t0)/420);el.value=k>=1||doc.hidden?v:v.slice(0,Math.floor(v.length*k));if(k<1&&!doc.hidden)requestAnimationFrame(f)})(performance.now())})}
function script(){
 const p=()=>options()[chosen],planChips=[t('没有电池','No battery','Tanpa bateri'),t('加 1 粒电池','Add 1 battery','+1 bateri')];
 if(kind==='quotation'){const cards=()=>[...doc.querySelectorAll('.plan-card')];return[
  {at:()=>[$('.input-card'),'before'],ring:()=>[$('#bill').closest('label')],
   say:say('从电费单开始。你家每个月大约付多少？','Start with the bill. How much a month?','Mulakan dengan bil. Berapa sebulan?'),
   control(box,done){this.paint=chips(box,CASES.map(c=>rm(c.bill)),()=>billNow,i=>{billNow=i;window.demoQuote.bill(i);post('bill',{bill:i});done()})}},
  {at:()=>[$('.plan-grid'),'before'],ring:()=>[cards()[chosen]],
   say:()=>t(`同一个屋顶，两种方案。点一张卡，每月大约省 [[${rm(p().month)}]]。`,`One roof, two options. Tap a card. This one saves about [[${rm(p().month)}]] a month.`,`Satu bumbung, dua pilihan. Tekan satu kad. Ini jimat kira-kira [[${rm(p().month)}]] sebulan.`)},
  {at:()=>[cards()[chosen].querySelector('.saving-box'),'before'],ring:()=>[cards()[chosen].querySelector('.saving-box')],
   say:()=>t(`电费从 RM ${CASES[billNow].bill} 降到大约 [[${rm(p().left)}]]。这就是顾客最想看的数字。`,`The bill drops from RM ${CASES[billNow].bill} to about [[${rm(p().left)}]]. That’s the figure customers look for.`,`Bil turun daripada RM ${CASES[billNow].bill} kepada kira-kira [[${rm(p().left)}]]. Inilah angka yang pelanggan cari.`)}]}
 if(kind==='roi')return[
  {at:()=>[$('#calculator'),'before'],ring:()=>[$('#price').closest('label'),$('#annual').closest('label')],
   say:say('导览把你刚选的价格和每年节省，带到这里了。','The tour carried over the price and yearly saving you picked.','Harga dan jimat tahunan pilihan anda dibawa ke sini.')},
  {at:()=>[$('.payback-card'),'before'],ring:()=>[$('.payback-card')],
   say:()=>t(`大约 [[${yr(p().price/p().annual)}]]回本。换个方案，看看差多少。`,`Pays back in about [[${yr(p().price/p().annual)}]]. Switch options and compare.`,`Balik modal dalam kira-kira [[${yr(p().price/p().annual)}]]. Tukar pilihan dan bandingkan.`),
   control(box,done){this.paint=chips(box,planChips,()=>chosen,i=>{apply(i,rememberedMonths,billNow);post('plan',{plan:i});done()})}},
  {at:()=>[$('#saving-chart'),'before'],ring:()=>[],
   say:()=>{const net=p().annual*year-p().price;return net>=0?t(`第 ${year} 年：已经回本，净省 [[${rm(net)}]]。`,`Year ${year}: paid back, [[${rm(net)}]] ahead.`,`Tahun ${year}: sudah balik modal, untung [[${rm(net)}]].`):t(`第 ${year} 年：还差 [[${rm(-net)}]] 回本。拖一拖年份。`,`Year ${year}: [[${rm(-net)}]] to go. Drag the year.`,`Tahun ${year}: tinggal [[${rm(-net)}]] lagi. Seret tahun.`)},
   control(box,done){const r=doc.createElement('input');r.type='range';r.min=1;r.max=20;r.value=year;r.setAttribute('aria-label',t('年份','Year','Tahun'));let told=false;
    const set=()=>{year=+r.value;r.setAttribute('aria-valuetext',t(`第 ${year} 年`,`Year ${year}`,`Tahun ${year}`));const y=$('#chart-year');if(y){y.value=String(year);y.dispatchEvent(new Event('change',{bubbles:true}))}};
    r.oninput=()=>{set();coach.refresh();if(!told){told=true;done()}};box.append(r);set()}}];
 if(kind==='credit'){const n=id=>$('#'+id).textContent.replace(/^RM\s*/,'').trim();return[
  {at:()=>[$('label[for=amount]'),'before'],ring:()=>[$('.amount-field')],
   say:()=>t(`顾客想分期？金额 [[${rm(p().price)}]] 已经填好。`,`Paying by instalments? [[${rm(p().price)}]] is already filled in.`,`Mahu bayar ansuran? [[${rm(p().price)}]] sudah diisi.`)},
  {at:()=>[$('#preset'),'before'],ring:()=>[$('#terms')],
   say:say('按一按 36 或 60 个月，看每月差多少。','Tap 36 or 60 months to compare.','Tekan 36 atau 60 bulan untuk membandingkan.')},
  {at:()=>[$('.result'),'prepend'],ring:()=>[$('.monthly')],
   say:()=>t(`分 ${rememberedMonths} 个月，每月大约 [[RM ${n('monthly')}]]，手续费已经算进去。`,`Over ${rememberedMonths} months, about [[RM ${n('monthly')}]] a month, fee included.`,`Selama ${rememberedMonths} bulan, kira-kira [[RM ${n('monthly')}]] sebulan, termasuk caj.`)}]}
 const panel=i=>[...doc.querySelectorAll('.panel')][i],tab=i=>doc.querySelector(`nav.steps [data-step="${i}"]`);
 return[
  {enter(){showAG(0);fill('#customerFields')},at:()=>[panel(0),'prepend'],ring:()=>[tab(0)],say:say('最后是协议。先填客户资料。','Last, the agreement. Customer details first.','Akhir sekali, perjanjian. Isi butiran pelanggan dahulu.')},
  {enter(){showAG(1);fill('#systemFields')},at:()=>[panel(1),'prepend'],ring:()=>[tab(1)],say:say('再核对系统：板数、容量、电池和价格。','Then check the system: panels, size, battery and price.','Kemudian semak sistem: panel, kapasiti, bateri dan harga.')},
  {enter(){showAG(2)},at:()=>[panel(2),'prepend'],ring:()=>[tab(2)],say:say('核对签署人，正式工具就能导出 Word 和 PDF。','Confirm the signer. The real tool then exports Word and PDF.','Sahkan penandatangan. Alat sebenar boleh eksport Word dan PDF.')}];
}
function goStep(i){coach||=createCoach(script(),{acted:n=>post('acted',{index:n})});if(Number.isInteger(i)&&i>=0&&i<3)coach.go(i)}

function apply(plan,months,bill=billNow){
 if(!CASES[bill])return;billNow=bill;
 if(![0,1].includes(plan)||![36,60].includes(months))return;
 chosen=plan;rememberedMonths=months;const p=options()[plan];
 if(kind==='quotation'){window.demoQuote.bill(bill);window.demoQuote.show(plan);}
 if(kind==='roi'){setValue('annual',p.annual,true);setValue('price',p.price,true);fixed();}
 if(kind==='credit'){
  setValue('amount',p.price);
  const btn=[...doc.querySelectorAll('#terms button')].find(x=>parseInt(x.textContent,10)===months);
  creditTermWasApplied=true;btn?.click();creditTermWasApplied=false;fixed();
 }
 if(kind==='ag'){$('#price').value=fmt(p.price);$('#panelQty').value=String(CASES[bill].panels);$('#systemSize').value=CASES[bill].size+' kWp';$('#missingCount').textContent=CASES[bill].size+' kWp';$('#battery').value=plan?t('1 粒电池','1 battery','1 bateri'):t('无电池','No battery','Tanpa bateri');}
 root.dataset.fixturePlan=String(plan);
}
const MS=[['● Live estimate','● Anggaran langsung'],['10-year total saving','Jumlah jimat 10 tahun'],['20-year total saving','Jumlah jimat 20 tahun'],['Year 1 monthly average','Purata bulanan tahun pertama'],['10-year net return','Pulangan bersih 10 tahun'],['20-year net return','Pulangan bersih 20 tahun'],['Monthly savings use year 1. Net returns deduct the system price and any maintenance entered. Financing is excluded from payback and returns.','Jimat bulanan berdasarkan tahun pertama. Pulangan bersih ditolak harga sistem dan penyelenggaraan. Kos pembiayaan tidak termasuk.'],['Expand chart','Besarkan carta'],['Cumulative savings & system investment','Jimat terkumpul & kos sistem'],['Cumulative savings','Jimat terkumpul'],['System investment','Kos sistem'],['Total projected savings','Jumlah anggaran jimat'],['Projected break-even: Year','Anggaran balik modal: Tahun'],['Payback ~','Balik modal ~'],['Red: below cost','Merah: belum balik modal'],['Green: cost covered','Hijau: sudah balik modal'],['Blue: ATAP reference year','Biru: tahun rujukan ATAP'],['RM / year','RM / tahun'],['Amounts are rounded to the nearest RM. Actual payments may include cents.','Jumlah dibundarkan kepada RM terdekat. Bayaran sebenar mungkin ada sen.'],['How is this calculated?','Bagaimana ini dikira?'],['Monthly payment = purchase amount ÷ (1 − processing rate) ÷ number of months.','Ansuran bulanan = jumlah pembelian ÷ (1 − kadar caj) ÷ bilangan bulan.'],['The fee is deducted from the total card payment. After a 3.5% fee, 96.5% remains to cover the purchase, so we divide by 96.5%. This is a one-time fee.','Caj ditolak daripada jumlah bayaran kad. Selepas caj 3.5%, baki 96.5% menampung pembelian, jadi kita bahagi dengan 96.5%. Caj ini sekali sahaja.'],['Rates follow the supplied fee schedule dated 22 July 2026. Confirm final rates and plan availability before payment.','Kadar mengikut jadual caj bertarikh 22 Julai 2026. Sahkan kadar akhir dan pelan sebelum membayar.'],['Demo Example','Contoh demo']],MSX=[[/\b(\d+) months?\b/g,'$1 bulan'],[/\/ ?month\b/g,'/ bulan'],[/\b([\d.]+) (?:years|yr)\b/g,'$1 tahun'],[/^Year$/,'Tahun']];
function malay(){const w=doc.createTreeWalker(doc.body,4);while(w.nextNode()){const n=w.currentNode;if(!/[A-Za-z]{2}/.test(n.data)||/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement?.tagName)||n.parentElement?.closest('.coach'))continue;let v=n.data;for(const [a,b] of MS)if(v.includes(a))v=v.replace(a,b);for(const [a,b] of MSX)v=v.replace(a,b);if(v!==n.data)n.data=v}}
function initialize(){
 const trim=doc.createElement('style');trim.textContent='html[data-flow7-tool=roi] :is(.projection-heading,.table-wrap,.net-note,.report-note,.actions,#projection-note,#zoom,.r-en,.r-zh,label:has(#showNet),label:has(#full-report),.chart-explorer){display:none!important}html[data-flow7-tool] body{padding-bottom:28px}@media(max-width:600px){html[data-flow7-tool=quotation] .input-card .form-grid{grid-template-columns:1.45fr 1fr 1fr!important}html[data-flow7-tool=quotation] #bill{padding-inline:4px!important}}';doc.head.append(trim);
 note.textContent=kind==='credit'?t('虚构案例 · 7.2% 是示例一次性手续费，不是银行报价','Fictional case. 7.2% is an example one-time fee, not a bank offer.','Kes rekaan. 7.2% ialah contoh caj sekali sahaja, bukan tawaran bank.'):kind==='ag'?t('虚构案例 · 可切换步骤，不可签署或导出','Fictional case. Explore the steps without signing or exporting.','Kes rekaan. Lihat langkah, tanpa tandatangan atau eksport.'):t('同一虚构案例 · 不保存或输出资料','Same fictional case. No records are stored or exported.','Kes rekaan yang sama. Tiada rekod disimpan atau dieksport.');
 if(kind==='quotation'){
  if(!window.demoQuote||doc.querySelectorAll('.plan-card').length!==2)throw Error('Missing approved quotation capture');
  const shotHeading=$('.input-card .card-heading h2');if(shotHeading)shotHeading.textContent=t('样本输入','Sample inputs','Input contoh');
  doc.querySelectorAll('.plan-card').forEach((card,i)=>{
   card.dataset.plan=String(i);
   const choose=()=>{chosen=i;root.dataset.fixturePlan=String(i);post('plan',{plan:i});if(coach?.at===2)coach.go(2);else coach?.did()};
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
   const n=parseInt(b.textContent,10);if([36,60].includes(n)){rememberedMonths=n;post('months',{months:n});coach?.did();}});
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
 fixed();apply(1,60);if(lang===2&&kind!=='ag'){let due=0;const run=()=>{due=0;malay()};new MutationObserver(()=>{due||=requestAnimationFrame(run)}).observe(doc.body,{childList:true,subtree:true,characterData:true});malay()}
 root.lang=t('zh-Hans','en','ms');
 addEventListener('message',e=>{if(parent===window||e.source!==parent||e.origin!==origin)return;
  const m=e.data;if(m?.kind===kindKey&&m.type==='step'&&m.station===kind){goStep(m.index);return}
  if(!m||m.kind!==kindKey||m.type!=='set' || m.station!==kind||!Number.isInteger(m.seq)||m.seq<1||![0,1].includes(m.plan)||![36,60].includes(m.months))return;
  apply(m.plan,m.months,Number.isInteger(m.bill)?m.bill:billNow);
  // The native model has finished updating synchronously. A hidden frame cannot
  // promise rAF callbacks. Signal applied; the parent reveals on its next paint.
  post('applied',{seq:m.seq});
 });
 post('ready');
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();

