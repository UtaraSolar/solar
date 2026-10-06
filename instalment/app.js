'use strict';
// Rates follow the user-supplied instalment processing fee table, with crossed-out figures replaced by the corrected values.
const banks = [
  {name:'Hong Leong Bank',rates:{6:3.5,12:3.8,24:4.5,36:5.2,48:6.2,60:7.2}},
  {name:'Public Bank',rates:{12:3,24:4.5,36:6.2,48:8,60:9.5}},
  {name:'UOB',rates:{6:2,12:3,18:4,24:5,36:6.5,48:8.5,68:11.5}},
  {name:'Standard Chartered',rates:{6:3.3,12:4.3,18:5.3,24:6.3,36:7.8,48:9.3,60:10.8}},
  {name:'AmBank',rates:{3:2,6:3,12:4,18:5,24:6,30:7,36:8}},
  {name:'Affin Bank',rates:{6:3.5,12:4.5,24:5.5,36:7,60:9.5}},
  {name:'CIMB Bank',rates:{6:2,12:3,24:5.5}},
  {name:'Maybank',rates:{6:3,12:4,24:5.5,36:6.5}},
  {name:'Alliance Bank',rates:{6:2.5,12:3,24:4,36:5,60:12.88}},
  {name:'RHB Bank',rates:{6:3.6,12:4.8,24:7}},
  {name:'BSN',rates:{6:3.6,12:4.8,24:7}},
  {name:'HSBC',rates:{6:3.3,12:4.3,18:5.3,24:6.3,36:8.8,48:11.3,60:13.8}}
];
const $=id=>document.getElementById(id);
const copy={
 en:{title:'Instalment calculator',intro:'Your amount. Your payment plan.',amount:'Purchase amount',bank:'Bank / plan',term:'Payment term',customMonths:'Number of months',customRate:'One-time rate (%)',customNote:'This company-plan estimate uses the one-time processing rate you enter. Confirm the rate before payment.',rate:'One-time processing rate',estimate:'YOUR MONTHLY ESTIMATE',per:'/ month',fee:'Processing charge',total:'Total card payment',rounding:'Amounts are rounded to the nearest RM. Actual payments may include cents.',share:'Copy link with this plan',how:'How is this calculated?',equation:'Monthly payment = purchase amount ÷ (1 − processing rate) ÷ number of months.',oneTime:'The fee is deducted from the total card payment. After a 3.5% fee, 96.5% remains to cover the purchase, so we divide by 96.5%. This is a one-time fee.',footer:'Rates follow the supplied fee schedule dated 22 July 2026. Confirm final rates and plan availability before payment.',custom:'Custom instalment',customType:'Custom instalment type',merchantMode:'Company card instalment',bankMode:'Customer-arranged bank instalment',bankMonthly:'Bank-confirmed monthly repayment',bankFee:'Extra fee outside monthly repayments',bankFinal:'Final repayment (optional)',bankOptions:'Fees / final repayment (optional)',bankFeeHint:'Enter only fees charged separately. Do not add fees already included in the monthly repayment.',bankFinalPlaceholder:'Same as monthly',bankFinalHint:'Leave blank if the final repayment equals the regular monthly repayment.',bankNote:'Enter figures confirmed by the bank. If you only have an interest rate, ask the bank for the repayment schedule. The bank’s confirmed terms apply.',bankError:'Enter 1–120 whole months, a positive monthly repayment and a non-negative extra fee / final repayment, with up to 2 decimals. The repayment total must cover the purchase amount.',bankFeeLabel:'Extra fee charged separately',bankTotal:'Total bank repayments + extra fee',bankCost:'Amount above purchase price',bankEstimate:'BANK-CONFIRMED MONTHLY REPAYMENT',bankRounding:'Bank-entered amounts are shown to 2 decimal places. Subject to the bank’s confirmed repayment schedule.',bankEquation:'Total = monthly repayment × (months − 1) + final repayment + separately charged fee.',bankOnly:'The bank’s quoted repayment is used directly. No processing rate is inferred.',bankLast:'Final repayment',months:'months',amountError:'Enter RM 0.01–99,999,999, with no more than 2 decimal places.',customError:'Use 1–120 whole months and a rate from 0% to below 100% (up to 2 decimal places).',copied:'Link copied. Ready to share.',manual:'Select and copy the link below.',invalid:'Enter valid figures to see your calculation.'},
 zh:{title:'信用卡分期计算器',intro:'输入金额，轻松算出每月付款。',amount:'购买金额',bank:'银行／方案',term:'分期期数',customMonths:'期数（月）',customRate:'一次性手续费率（%）',customNote:'此公司方案按你输入的一次性手续费率估算，付款前须确认费率。',rate:'一次性手续费率',estimate:'预计每月付款',per:'/ 月',fee:'手续费金额',total:'总刷卡金额',rounding:'金额四舍五入至整数 RM；实际扣款可能包含小数。',share:'复制当前方案链接',how:'如何计算？',equation:'每月付款 = 购买金额 ÷（1 − 手续费率）÷ 分期期数。',oneTime:'手续费从总刷卡金额扣除。例如扣除 3.5% 后，剩下的 96.5% 才用于支付购买金额，所以要除以 96.5%。这是一次性费用。',footer:'费率依据 2026 年 7 月 22 日收费表。付款前请确认最终费率及可用方案。',custom:'自定义分期',customType:'自定义分期类型',merchantMode:'公司刷卡分期',bankMode:'顾客自行向银行分期',bankMonthly:'银行确认的每月供款',bankFee:'月供以外另收的费用',bankFinal:'最后一期金额（选填）',bankOptions:'额外费用／最后一期（选填）',bankFeeHint:'只填银行另外收取的费用；已包含在月供内的费用不要重复加入。',bankFinalPlaceholder:'与月供相同',bankFinalHint:'最后一期与平时月供相同，可留空。',bankNote:'请填写银行确认的数字。若只有利率，请先向银行索取还款表；最终以银行确认的条款为准。',bankError:'请输入 1–120 的整数期数、正数月供，以及非负的额外费用／最后一期金额，金额最多两位小数。还款总额须覆盖购买金额。',bankFeeLabel:'银行另收费用',bankTotal:'银行还款总额＋另收费用',bankCost:'超出购买金额的支出',bankEstimate:'银行确认的每月供款',bankRounding:'银行填写的金额保留两位小数，最终以银行确认的还款表为准。',bankEquation:'总额＝月供 ×（期数 − 1）＋最后一期金额＋另收费用。',bankOnly:'直接采用银行提供的月供，不自行推算手续费率。',bankLast:'最后一期付款',months:'个月',amountError:'请输入 RM 0.01–99,999,999，最多保留两位小数。',customError:'期数须为 1–120 的整数；费率须为 0% 至低于 100%，最多保留两位小数。',copied:'链接已复制，可以发给顾客。',manual:'请选择并复制下方链接。',invalid:'请输入有效金额及参数以查看计算过程。'}
};
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='zh'?'zh':'en',months=60;
const nf=new Intl.NumberFormat('en-MY',{maximumFractionDigits:0});
const pf=new Intl.NumberFormat('en-MY',{maximumFractionDigits:2});
const money=n=>'RM '+nf.format(n);
function parseAmount(value){const raw=value.trim();return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw)?Number(raw.replaceAll(',','')):NaN;}
function calculate(amount,rate,term){const total=amount/(1-rate/100);return {total,fee:total-amount,monthly:total/term};}
function plan(){
 const custom=$('bank').value==='custom',external=custom&&$('custom-type').value==='bank',bank=custom?null:banks[Number($('bank').value)];
 const rawRate=$('custom-rate').value.trim(),rawMonths=$('custom-months').value.trim();
 return {custom,external,bank,rate:external?null:custom?(/^\d+(?:\.\d{1,2})?$/.test(rawRate)?Number(rawRate):NaN):bank.rates[months],term:custom?(/^\d+$/.test(rawMonths)?Number(rawMonths):NaN):months};
}
function cents(raw){const value=parseAmount(raw);return Number.isFinite(value)&&value>=0&&value<=99999999?Math.round(value*100):NaN;}
function bankRepayment(amount,term,monthly,extra,final){
 const principal=cents(amount),regular=cents(monthly),fee=cents(extra),last=final.trim()===''?regular:cents(final);
 const total=regular*(term-1)+last+fee;
 const ok=Number.isInteger(term)&&term>=1&&term<=120&&principal>0&&regular>0&&Number.isFinite(fee)&&Number.isFinite(last)&&last>=0&&Number.isSafeInteger(total)&&total>=principal;
 return {ok,monthly:regular/100,fee:fee/100,last:last/100,total:total/100,cost:(total-principal)/100};
}
const bankMoney=value=>'RM '+value.toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2});
function clearShare(){$('share-status').textContent='';$('share-fallback').hidden=true;}
function updateCalculation(){
 const t=copy[lang],p=plan(),amount=parseAmount($('amount').value);
 const amountOK=Number.isFinite(amount)&&amount>=.01&&amount<=99999999;
 const result=p.external?bankRepayment($('amount').value,p.term,$('bank-monthly').value,$('bank-fee').value,$('bank-final').value):null;
 const planOK=p.external?result.ok:Number.isFinite(p.rate)&&p.rate>=0&&p.rate<100&&Number.isInteger(p.term)&&p.term>=1&&p.term<=120;
 $('merchant-rate').hidden=p.external;$('merchant-note').hidden=p.external;$('bank-fields').hidden=!p.external;$('rate-note').hidden=p.external;
 $('bank-cost-row').hidden=!p.external;$('bank-final-row').hidden=!p.external||!planOK||result.last===result.monthly;
 $('amount-error').hidden=amountOK;$('amount-error').textContent=t.amountError;$('amount').setAttribute('aria-invalid',String(!amountOK));
 $('custom-error').hidden=!p.custom||planOK;$('custom-error').textContent=p.external?t.bankError:t.customError;
 $('custom-months').setAttribute('aria-invalid',String(p.custom&&!planOK));$('custom-rate').setAttribute('aria-invalid',String(p.custom&&!p.external&&!planOK));
 for(const id of ['bank-monthly','bank-fee','bank-final'])$(id).setAttribute('aria-invalid',String(p.external&&!planOK));
 $('fee-label').textContent=p.external?t.bankFeeLabel:t.fee;$('total-label').textContent=p.external?t.bankTotal:t.total;
 $('estimate-label').textContent=p.external?t.bankEstimate:t.estimate;$('rounding-note').textContent=p.external?t.bankRounding:t.rounding;
 $('equation-text').textContent=p.external?t.bankEquation:t.equation;$('one-time-text').textContent=p.external?t.bankOnly:t.oneTime;
 $('rate').textContent=planOK&&!p.external?pf.format(p.rate)+'%':'—';$('plan').textContent=(p.external?t.bankMode:p.custom?t.merchantMode:p.bank.name)+(planOK?' · '+p.term+' '+t.months:'');
 $('share').disabled=!(amountOK&&planOK);clearShare();
 if(!amountOK||!planOK){for(const id of ['monthly','base','fee','total','bank-cost','bank-final-result'])$(id).textContent='—';$('formula').textContent=t.invalid;return;}
 if(p.external){
  $('monthly').textContent=result.monthly.toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2});$('base').textContent=bankMoney(amount);$('fee').textContent=bankMoney(result.fee);$('total').textContent=bankMoney(result.total);$('bank-cost').textContent=bankMoney(result.cost);$('bank-final-result').textContent=bankMoney(result.last);
  $('formula').textContent=bankMoney(result.monthly)+' × '+(p.term-1)+' + '+bankMoney(result.last)+' + '+bankMoney(result.fee)+' = '+bankMoney(result.total);
 }else{
  const calculated=calculate(amount,p.rate,p.term);
  $('monthly').textContent=nf.format(calculated.monthly);$('base').textContent=money(amount);$('fee').textContent=money(calculated.fee);$('total').textContent=money(calculated.total);
  $('formula').textContent='RM '+pf.format(amount)+' ÷ '+pf.format(100-p.rate)+'% ÷ '+p.term+' '+t.months+' ≈ '+money(calculated.monthly)+t.per;
 }
}
// Animate presentation only: calculation and copied values are final immediately.
const motionHandles=new WeakMap();
function animateElement(element,frames,duration=220){
 if(typeof element.animate!=='function'||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
 motionHandles.get(element)?.cancel();
 motionHandles.set(element,element.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.2,1)'}));
}
function update(){
 const ids=['monthly','total'],before=ids.map(id=>$(id).textContent);
 const revealIds=['custom','bank-fields','merchant-rate','bank-final-row'];
 const hidden=revealIds.map(id=>$(id).hidden);
 updateCalculation();
 ids.forEach((id,i)=>{if(before[i]&&before[i]!==$(id).textContent&&$(id).textContent!=='—')animateElement($(id),[{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}]);});
 revealIds.forEach((id,i)=>{if(hidden[i]&&!$(id).hidden)animateElement($(id),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}]);});
}
function renderTerms(){const custom=$('bank').value==='custom';const wasHidden=$('custom').hidden;$('custom').hidden=!custom;if(custom&&wasHidden)animateElement($('custom'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}]);$('preset').hidden=custom;if(!custom){const rates=banks[Number($('bank').value)].rates;if(!Object.hasOwn(rates,months))months=Math.max(...Object.keys(rates).map(Number));$('terms').replaceChildren(...Object.keys(rates).map(term=>{const b=document.createElement('button');b.type='button';b.className='term';b.textContent=term+' '+copy[lang].months;b.setAttribute('aria-pressed',String(Number(term)===months));b.onclick=()=>{months=Number(term);for(const el of $('terms').children)el.setAttribute('aria-pressed',String(el===b));update();};return b;}));}update();}
function setLanguage(value){lang=value;document.documentElement.lang=lang==='zh'?'zh-Hans':'en';document.title='SPOWER | '+copy[lang].title;$('bank-final').placeholder=copy[lang].bankFinalPlaceholder;document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=copy[lang][el.dataset.i18n]);for(const id of ['en','zh'])$(id).setAttribute('aria-pressed',String(id===lang));$('bank').lastElementChild.textContent=copy[lang].custom;renderTerms();}
function shareURL(){const p=plan(),url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('lang',lang);url.searchParams.set('amount',String(parseAmount($('amount').value)));url.searchParams.set('bank',$('bank').value);url.searchParams.set('months',String(p.term));if(p.external){url.searchParams.set('mode','bank');url.searchParams.set('monthly',$('bank-monthly').value.replaceAll(',',''));url.searchParams.set('extra',$('bank-fee').value.replaceAll(',',''));if($('bank-final').value.trim())url.searchParams.set('final',$('bank-final').value.replaceAll(',',''));}else if(p.custom)url.searchParams.set('rate',String(p.rate));return url.href;}
for(const [i,bank] of banks.entries()){const option=document.createElement('option');option.value=String(i);option.textContent=bank.name;$('bank').append(option);}
const customOption=document.createElement('option');customOption.value='custom';customOption.textContent=copy[lang].custom;$('bank').append(customOption);
const bankParam=params.get('bank');if(bankParam==='custom'||(/^(?:0|[1-9]\d*)$/.test(bankParam??'')&&Number(bankParam)<banks.length))$('bank').value=bankParam;
if(params.has('amount'))$('amount').value=params.get('amount');
if($('bank').value==='custom'&&params.get('mode')==='bank'){$('custom-type').value='bank';for(const [key,id] of [['monthly','bank-monthly'],['extra','bank-fee'],['final','bank-final']])if(params.has(key))$(id).value=params.get(key);}
if($('bank').value==='custom'){if(params.has('months'))$('custom-months').value=params.get('months');if(params.has('rate'))$('custom-rate').value=params.get('rate');}
else if(params.has('months')){const n=Number(params.get('months'));if(Object.hasOwn(banks[Number($('bank').value)].rates,n))months=n;}
$('bank').addEventListener('change',renderTerms);
$('custom-type').addEventListener('change',update);
for(const id of ['amount','custom-months','custom-rate','bank-monthly','bank-fee','bank-final'])$(id).addEventListener('input',update);
$('amount').addEventListener('blur',()=>{const a=parseAmount($('amount').value);if(Number.isFinite(a)&&a>=.01&&a<=99999999)$('amount').value=pf.format(a);});
$('en').onclick=()=>setLanguage('en');$('zh').onclick=()=>setLanguage('zh');
$('share').onclick=async()=>{if($('share').disabled)return;const url=shareURL();try{await navigator.clipboard.writeText(url);$('share-status').textContent=copy[lang].copied;}catch{$('share-fallback').value=url;$('share-fallback').hidden=false;$('share-fallback').focus();$('share-fallback').select();$('share-status').textContent=copy[lang].manual;}animateElement($('share-status'),[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],260);};
document.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)animateElement(el,[{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}]);}));
setLanguage(lang);
