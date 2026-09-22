'use strict';
// Rates: ALL MERCHANT PROCESSING FEE 22.07.26.pdf (user supplied).
// Corrected values beside crossed-out entries are used. Existing bank indices stay stable.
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
  {name:'HSBC',rates:{6:3.3,12:4.3,18:5.3,24:6.3,36:8.8,48:11.3,60:13.8}},
  ...['Alliance Bank','HSBC','AmBank','UOB'].map(name=>({name:name+' (alternate / 替代方案)',rates:{6:3.6,12:4.8,24:7}}))
];
const $=id=>document.getElementById(id);
const copy={
 en:{title:'Instalment calculator',intro:'Your amount. Your payment plan.',amount:'Purchase amount',bank:'Bank / plan',term:'Payment term',customMonths:'Number of months',customRate:'One-time rate (%)',customNote:'Custom figures are estimates, not an available bank offer.',rate:'One-time processing rate',estimate:'YOUR MONTHLY ESTIMATE',per:'/ month',fee:'Processing charge',total:'Total card payment',rounding:'Amounts are rounded to the nearest RM. Actual payments may include cents.',share:'Copy link with this plan',how:'How is this calculated?',equation:'Monthly payment = purchase amount ÷ (1 − processing rate) ÷ number of months.',oneTime:'The processing rate is a one-time charge, not an annual interest rate.',footer:'Rates follow the supplied schedule dated 22 July 2026. Alternate plans follow its separate 6 / 12 / 24-month table. Confirm final rates and plan availability before payment.',custom:'Custom plan',months:'months',amountError:'Enter RM 0.01–99,999,999, with no more than 2 decimal places.',customError:'Use 1–120 whole months and a rate from 0% to below 100% (up to 2 decimal places).',copied:'Link copied. Ready to share.',manual:'Select and copy the link below.',invalid:'Enter valid figures to see your calculation.'},
 zh:{title:'信用卡分期计算器',intro:'输入金额，轻松算出每月付款。',amount:'购买金额',bank:'银行／方案',term:'分期期数',customMonths:'期数（月）',customRate:'一次性手续费率（%）',customNote:'自定义结果仅供估算，不代表银行提供该方案。',rate:'一次性手续费率',estimate:'预计每月付款',per:'/ 月',fee:'手续费金额',total:'总刷卡金额',rounding:'金额四舍五入至整数 RM；实际扣款可能包含小数。',share:'复制当前方案链接',how:'如何计算？',equation:'每月付款 = 购买金额 ÷（1 − 手续费率）÷ 分期期数。',oneTime:'此费率是一次性手续费率，并非年利率。',footer:'费率依据 2026 年 7 月 22 日收费表；替代方案对应表内另列的 6／12／24 个月方案。付款前请确认最终费率及可用方案。',custom:'自定义方案',months:'个月',amountError:'请输入 RM 0.01–99,999,999，最多保留两位小数。',customError:'期数须为 1–120 的整数；费率须为 0% 至低于 100%，最多保留两位小数。',copied:'链接已复制，可以发给顾客。',manual:'请选择并复制下方链接。',invalid:'请输入有效金额及参数以查看计算过程。'}
};
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='zh'?'zh':'en',months=60;
const nf=new Intl.NumberFormat('en-MY',{maximumFractionDigits:0});
const pf=new Intl.NumberFormat('en-MY',{maximumFractionDigits:2});
const money=n=>'RM '+nf.format(n);
function parseAmount(value){const raw=value.trim();return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw)?Number(raw.replaceAll(',','')):NaN;}
function calculate(amount,rate,term){const total=amount/(1-rate/100);return {total,fee:total-amount,monthly:total/term};}
function plan(){const custom=$('bank').value==='custom',bank=custom?null:banks[Number($('bank').value)];const rawRate=$('custom-rate').value.trim(),rawMonths=$('custom-months').value.trim();return {custom,bank,rate:custom?(/^\d+(?:\.\d{1,2})?$/.test(rawRate)?Number(rawRate):NaN):bank.rates[months],term:custom?(/^\d+$/.test(rawMonths)?Number(rawMonths):NaN):months};}
function clearShare(){$('share-status').textContent='';$('share-fallback').hidden=true;}
function update(){
 const t=copy[lang],p=plan(),amount=parseAmount($('amount').value);
 const amountOK=Number.isFinite(amount)&&amount>=.01&&amount<=99999999;
 const planOK=Number.isFinite(p.rate)&&p.rate>=0&&p.rate<100&&Number.isInteger(p.term)&&p.term>=1&&p.term<=120;
 $('amount-error').hidden=amountOK;$('amount-error').textContent=t.amountError;$('amount').setAttribute('aria-invalid',String(!amountOK));
 $('custom-error').hidden=!p.custom||planOK;$('custom-error').textContent=t.customError;
 for(const id of ['custom-months','custom-rate'])$(id).setAttribute('aria-invalid',String(p.custom&&!planOK));
 $('rate').textContent=planOK?pf.format(p.rate)+'%':'—';$('plan').textContent=(p.custom?t.custom:p.bank.name)+(planOK?' · '+p.term+' '+t.months:'');
 $('share').disabled=!(amountOK&&planOK);clearShare();
 if(!amountOK||!planOK){for(const id of ['monthly','base','fee','total'])$(id).textContent='—';$('formula').textContent=t.invalid;return;}
 const result=calculate(amount,p.rate,p.term);
 $('monthly').textContent=nf.format(result.monthly);$('base').textContent=money(amount);$('fee').textContent=money(result.fee);$('total').textContent=money(result.total);
 $('formula').textContent='RM '+pf.format(amount)+' ÷ '+pf.format(100-p.rate)+'% ÷ '+p.term+' '+t.months+' ≈ '+money(result.monthly)+t.per;
}
function renderTerms(){const custom=$('bank').value==='custom';$('custom').hidden=!custom;$('preset').hidden=custom;if(!custom){const rates=banks[Number($('bank').value)].rates;if(!Object.hasOwn(rates,months))months=Math.max(...Object.keys(rates).map(Number));$('terms').replaceChildren(...Object.keys(rates).map(term=>{const b=document.createElement('button');b.type='button';b.className='term';b.textContent=term+' '+copy[lang].months;b.setAttribute('aria-pressed',String(Number(term)===months));b.onclick=()=>{months=Number(term);for(const el of $('terms').children)el.setAttribute('aria-pressed',String(el===b));update();};return b;}));}update();}
function setLanguage(value){lang=value;document.documentElement.lang=lang==='zh'?'zh-Hans':'en';document.title='SPOWER | '+copy[lang].title;document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=copy[lang][el.dataset.i18n]);for(const id of ['en','zh'])$(id).setAttribute('aria-pressed',String(id===lang));$('bank').lastElementChild.textContent=copy[lang].custom;renderTerms();}
function shareURL(){const p=plan(),url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('lang',lang);url.searchParams.set('amount',String(parseAmount($('amount').value)));url.searchParams.set('bank',$('bank').value);url.searchParams.set('months',String(p.term));if(p.custom)url.searchParams.set('rate',String(p.rate));return url.href;}
for(const [i,bank] of banks.entries()){const option=document.createElement('option');option.value=String(i);option.textContent=bank.name;$('bank').append(option);}
const customOption=document.createElement('option');customOption.value='custom';customOption.textContent=copy[lang].custom;$('bank').append(customOption);
const bankParam=params.get('bank');if(bankParam==='custom'||(/^(?:0|[1-9]\d*)$/.test(bankParam??'')&&Number(bankParam)<banks.length))$('bank').value=bankParam;
if(params.has('amount'))$('amount').value=params.get('amount');
if($('bank').value==='custom'){if(params.has('months'))$('custom-months').value=params.get('months');if(params.has('rate'))$('custom-rate').value=params.get('rate');}
else if(params.has('months')){const n=Number(params.get('months'));if(Object.hasOwn(banks[Number($('bank').value)].rates,n))months=n;}
$('bank').addEventListener('change',renderTerms);
for(const id of ['amount','custom-months','custom-rate'])$(id).addEventListener('input',update);
$('amount').addEventListener('blur',()=>{const a=parseAmount($('amount').value);if(Number.isFinite(a)&&a>=.01&&a<=99999999)$('amount').value=pf.format(a);});
$('en').onclick=()=>setLanguage('en');$('zh').onclick=()=>setLanguage('zh');
$('share').onclick=async()=>{if($('share').disabled)return;const url=shareURL();try{await navigator.clipboard.writeText(url);$('share-status').textContent=copy[lang].copied;}catch{$('share-fallback').value=url;$('share-fallback').hidden=false;$('share-fallback').focus();$('share-fallback').select();$('share-status').textContent=copy[lang].manual;}};
setLanguage(lang);
