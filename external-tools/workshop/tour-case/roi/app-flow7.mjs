import {finance,calculate,DEFAULTS,numeric,money,reportModel} from './engine.mjs';
import {captureTranslations,applyLanguage,localizeReport,detailLabels,defaultProgrammeNote} from './i18n.mjs';
import {renderChart,chartData,renderPerformanceChart,renderYearDetail} from './chart.mjs';
const $=id=>document.getElementById(id),form=$('calculator');let current,model,discountData=null;
let lang=window.SPOWER_UI_LANG||'en';const t=(en,zh)=>lang==='zh'?zh:en;captureTranslations(document.body);applyLanguage(lang);
let noteCustom=false;
let rates,loading=false,failed=false;
async function loadPlans(){failed=true;}
function setupPlan(){
 const active=$('use-card').checked;
 $('plans').hidden=!active;
 if(!active)failed=false;
 if(active&&!rates&&!loading&&!failed)loadPlans();
 const bank=$('bank'),term=$('term'),key=bank.value;
 const names=[['',t('Select a plan','请选择方案')],...(rates?.banks||[]).map((b,i)=>[String(i),b.name]),['custom',t('Custom company plan','自定义公司分期')],['bank',t('Customer bank quote','顾客自办银行分期')]];
 if(bank.dataset.key!==lang+names.length){
 bank.replaceChildren(...names.map(([v,n])=>new Option(n,v)));bank.value=key;bank.dataset.key=lang+names.length;
 }
 const b=rates?.banks[key];
 $('source').textContent=rates?t('Shared rates v','共享费率 v')+rates.version:failed?t('Rates unavailable. Enter a confirmed plan.','无法获取费率，请手动输入已确认方案。'):t('Loading rates…','正在读取费率…');
 $('terms').hidden=!b;$('manual').hidden=!key||!!b;$('external').hidden=key!=='bank';$('merchant').hidden=key!=='custom';
 if(b&&term.dataset.key!==key+lang){
 const old=term.value;term.replaceChildren(...Object.entries(b.rates).map(([m,r])=>new Option(m+t(' months',' 个月')+' · '+r+'%',m)));
 if(b.rates[old]!=null)term.value=old;term.dataset.key=key+lang;
 }
 if(!active)return;
 const months=$('months').value;
 return b?{months:term.value,rate:b.rates[term.value]}:key==='bank'?{months,monthly:$('monthly').value,fee:$('fee').value,last:$('last').value}:{months,rate:key?$('rate').value:''};
}
function enhance(m,r,f,plan){
 m.full=$('full-report').checked;
 const i=r.input,year=$('showProgrammeNote').checked?numeric($('atap').value):null;
 m.atap=year&&year<=i.period?year:null;
 const rows=[[t('Year 1 monthly average','首年月均节省'),money(f.monthlySaving)]];
 if(m.showNet)rows.push([t('10-year net return','10 年净收益'),money(f.net10)],[t('20-year net return','20 年净收益'),money(f.net20)]);
 m.benefits=rows;
 m.basis=t('Monthly savings use year 1. Net returns deduct the system price and any maintenance entered. Financing is excluded from payback and returns.','月均节省按首年计算。净收益已扣除系统价格及已填维护费。回本期和净收益未计融资成本。');
 if(plan){
 const bank=$('bank').selectedOptions[0].textContent;
 m.planTitle=bank+' · '+plan.months+t(' months',' 个月')+(plan.rate!=null?' · '+plan.rate+'%'+t(' one-time',' 一次性手续费'):'');
 m.payments=[[t('Monthly payment','每月供款'),money(f.monthly)],[f.difference>=0?t('Monthly shortfall','每月需另付'):t('Monthly surplus','每月结余'),money(Math.abs(f.difference))],[t('Total payable','还款总额'),money(f.total)],[t('Financing cost','分期额外成本'),money(f.cost)]];
 if(f.last!=null)m.payments.push([t('Last payment','末期供款'),money(f.last)],[t('Extra fee','额外费用'),money(f.fee)]);
 m.basis+=t(' The gap compares regular payments with year 1 average savings, excluding separate fees and final adjustments. Confirm terms with the bank.','月差额以常规月供对比首年月均节省，未摊入额外费用和末期调整。实际条款以银行确认为准。');
 }
 const box=$('benefits');box.replaceChildren();
 function add(tag,value){const el=document.createElement(tag);el.textContent=value;box.append(el);return el}
 function tiles(items){const dl=add('dl','');for(const [label,value] of items){const cell=document.createElement('div');for(const [tag,v] of [['dt',label],['dd',value]]){const e=document.createElement(tag);e.textContent=v;cell.append(e)}dl.append(cell)}}
 tiles(rows);if(plan){add('h3',m.planTitle);tiles(m.payments)}add('p',m.basis).className='field-note';
 m.assumptions=[t('Baseline annual saving: ','基准年度节省：')+money(i.annual),i.mode==='standard'?t('Panel degradation excluded.','未计入组件衰减。'):t('Panel loss: ','组件衰减：')+i.first+t('% in year 1, ','%（首年），')+i.later+t('% annually thereafter, compounded.','%（之后每年复合计算）。'),i.tariff?t('Annual tariff increase from year 2: ','第 2 年起假设电价每年上涨 ')+i.tariff+'%':t('Electricity tariff held constant.','假设电价不变。'),i.maintenance.enabled?t('Maintenance deducted over ','已扣除 ')+i.period+t(' years: ',' 年维护费用：')+m.summary.maintenance:t('Maintenance excluded.','未计入维护费用。'),t('Taxes, other replacement costs and time value of money excluded.','未计入税务、其他设备更换成本及货币时间价值。')];
 if(!m.disclaimerOverride)m.disclaimer=t('Savings and payback are estimates, not guarantees. Weather, usage, system output and tariff changes affect actual results.','节省金额及回本期为估算，不构成保证。天气、用电习惯、系统发电量和电价变化均会影响实际结果。');
}
$('full-report').onchange=update;
$('zoom').onclick=()=>{const d=$('large-chart');d.append($('saving-chart'));d.showModal()};
$('close-chart').onclick=()=>$('large-chart').close();
$('large-chart').onclose=()=>$('large-chart').after($('saving-chart'));

function read(){const fd=new FormData(form),custom=fd.get('period')==='custom';return {...Object.fromEntries(fd),period:custom?$('customYears').value:Number(fd.get('period')),customProjection:custom,maintenance:{enabled:$('maintenanceEnabled').checked,kind:$('maintenanceKind').value,schedule:{fee:$('visitFee').value,skylift:$('skyliftFee').value,skyliftEnabled:$('skyliftEnabled').checked,interval:$('intervalPreset').value==='custom'?$('visitInterval').value:$('intervalPreset').value,firstYear:$('visitFirst').value,endYear:$('visitEnd').value,overrides:[...$('visit-overrides').children].map(row=>({year:row.querySelector('.override-year').value,fee:row.querySelector('.override-fee').value,skylift:row.querySelector('.override-skylift').value}))},annualCost:$('maintenanceAnnual').value,startYear:$('maintenanceStart').value,endYear:$('maintenanceEnd').value,items:[...$('maintenance-items').children].map(row=>({year:row.querySelector('.maintenance-year').value,description:row.querySelector('.maintenance-description').value,cost:row.querySelector('.maintenance-cost').value}))}};}

function update(){
  const raw=read();$('periodic-settings').hidden=raw.maintenance.kind!=='periodic';$('annual-settings').hidden=raw.maintenance.kind==='periodic';$('custom-interval-field').hidden=$('intervalPreset').value!=='custom';$('degradation-fields').hidden=raw.mode!=='degradation';$('discount-fields').hidden=!$('discountEnabled').checked;$('price').readOnly=$('discountEnabled').checked;
  $('custom-period-field').hidden=!raw.customProjection;$('maintenance-settings').hidden=!raw.maintenance.enabled;
  if(!noteCustom)$('programmeNote').value=defaultProgrammeNote(Number(raw.period),lang);
  $('programme-note-label').textContent=Number(raw.period)===10?t('Show ATAP Programme Note','显示 ATAP 计划说明'):t('Show Programme Note','显示计划说明');
  let extraError=false;discountData=null;$('discount-error').textContent='';
  if($('discountEnabled').checked){const original=numeric($('original').value),discount=numeric($('discount').value);if(original===null||discount===null||discount>original||original>1e12){extraError=true;$('discount-error').textContent=t('Enter valid prices. Discount cannot exceed the original price.','请输入有效金额，折扣不可超过原价。');}else{raw.price=original-discount;$('price').value=raw.price.toLocaleString('en-MY',{maximumFractionDigits:2});discountData={original:money(original),discount:money(discount)};}}
  const details={};for(const [key,label] of Object.entries(detailLabels[lang])){const value=form.elements[key].value.trim();if(value)details[label]=value;}
  for(const key of ['size','quantity']){const value=form.elements[key].value.trim(),n=numeric(value);const bad=!!value&&(n===null||n<0||n>1e6||(key==='quantity'&&!Number.isInteger(n)));$(key+'-error').textContent=bad?t('Enter a valid non-negative '+(key==='quantity'?'whole number.':'number.'),key==='quantity'?'请输入有效的非负整数。':'请输入有效的非负数值。') : '';form.elements[key].setAttribute('aria-invalid',String(bad));extraError||=bad;}
  current=calculate(raw);$('maintenanceSchedule-error').textContent=current.errors?.maintenanceSchedule?t(current.errors.maintenanceSchedule,'请填写有效费用及 1–100 的整数年份；覆盖年份须唯一且属于当前维护周期。'):'';$('visit-preview').textContent='';for(const key of ['price','annual','first','later','tariff']){$(key+'-error').textContent=current.errors?.[key]?t(current.errors[key],['price','annual'].includes(key)?'请输入 0 至 1,000,000,000,000 之间的金额。':'请输入 0 至 100 之间的百分比。'):'';$(key).setAttribute('aria-invalid',String(!!current.errors?.[key]));}
  $('period-error').textContent=current.errors?.period?t(current.errors.period,'请输入 1 至 100 之间的整数年份。'):'';
  for(const key of ['maintenanceAnnual','maintenanceStart','maintenanceEnd']){$(key+'-error').textContent=current.errors?.[key]?t(current.errors[key],key==='maintenanceAnnual'?'请输入有效的非负维护金额。':'请输入有效的起止年份（1 至 100）。'):'';$(key).setAttribute('aria-invalid',String(!!current.errors?.[key]));}
  [...$('maintenance-items').children].forEach((row,index)=>{row.querySelector('.maintenance-error').textContent=current.errors?.['maintenanceItem'+index]?t(current.errors['maintenanceItem'+index],'年份须为 1 至 100 的整数，金额须为非负数。'):'';});
  const plan=setupPlan(),f=current.valid?finance(current,plan):null;
 $('card-error').textContent=current.valid&&!f?t('Choose a plan or check months, rate and repayment amounts.','请选择方案或检查期数、费率及还款金额。'):'';
 const ref=numeric($('atap').value),bad=$('showProgrammeNote').checked&&$('atap').value!==''&&(!Number.isInteger(ref)||ref<1||ref>100);
 $('atap').setCustomValidity(bad?'1–100':'');$('atap').setAttribute('aria-invalid',String(bad));
 $('atap').nextElementSibling.textContent=bad?t('Enter 1-100 or leave blank.','请填 1 至 100，或留空。'):'';
 const valid=current.valid&&!extraError&&!!f&&!bad;$('invalid').hidden=valid;$('results').hidden=!valid;for(const id of ['copy','pdf','print'])$(id).disabled=!valid;
  if(!valid){model=null;return;}
  model=localizeReport(reportModel(current,{showNet:$('showNet').checked,detailed:$('detailed').checked,details,discount:discountData,atapNote:$('showProgrammeNote').checked,noteTemplate:noteCustom?'custom':'default',noteText:$('programmeNote').value,remark:$('remark').value,disclaimerText:$('customDisclaimer').value}),current,lang);
  enhance(model,current,f,plan);model.chart=chartData(current);if(model.periodicRows?.length)$('visit-preview').textContent=model.recurringText+' · '+model.periodicRows.map(row=>row[0]+': '+row[3]).join(' | ');
  document.querySelector('.net-note').textContent=model.labels.netFormula;
  const inspectedYear=$('chart-year')?.value;$('saving-chart').innerHTML=renderChart(model);if(inspectedYear)inspectChartYear(Math.min(Number(inspectedYear),model.period));
  $('performance-section').hidden=current.input.mode!=='degradation';$('performance-chart').innerHTML=renderPerformanceChart(model);
  $('maintenance-summary').hidden=!model.maintenance.enabled;$('maintenance-summary-values').replaceChildren();
  if(model.maintenance.enabled){for(const [label,value] of [[model.labels.investment,model.summary.investment],[model.labels.grossAverage,model.summary.grossAverage],[model.labels.average,model.summary.average],[model.labels.maintenanceTotal,model.summary.maintenance],[model.labels.netReturn,model.summary.netReturn],...(model.period>=30?[[model.labels.total30,model.summary.total30]]:[])]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;$('maintenance-summary-values').append(dt,dd);}$('reversal-note').hidden=!model.reversalNote;$('reversal-note').textContent=model.reversalNote;}
  $('context-section').hidden=!model.contextNote;$('context-title').textContent=model.labels.programmeNote;$('context-note').textContent=model.contextNote;$('remark-section').hidden=!model.remark;$('remark-title').textContent=model.labels.remark;$('result-remark').textContent=model.remark;

  if(current.estimatedPayback===null){$('roi').textContent=model.maintenance.enabled?t('Not reached','未达回本'):t('Not available','无法计算');$('roi').style.fontSize='32px';}else{$('roi').style.fontSize='';$('roi').replaceChildren(document.createTextNode(current.estimatedPayback.toFixed(2)+' '));const unit=document.createElement('span');unit.textContent=t('Years','年');$('roi').append(unit);}
  $('sample').textContent=current.estimatedPayback===null?model.paybackDetail:model.sample.replace(' / ',' ÷ ');$('roi-detail').hidden=!model.detailed;$('roi-detail').textContent=`${model.labels.simple}: ${model.paybackDetail} · ${model.labels.breakEven}: ${model.breakEven}${model.projectedPayback?' ('+model.projectedPayback+')':''}`;
  for(const key of ['average','total10','total20'])$(key).textContent=model.summary[key];$('average-label').textContent=model.maintenance.enabled?t(`Average net annual saving · ${model.period} years`,`维护后平均净年度节省 · ${model.period} 年`):t(`Average annual saving · ${model.period} years`,`平均年度节省 · ${model.period} 年`);$('table-title').textContent=model.labels.projection;$('projection-note').textContent=raw.mode==='standard'?t('Standard Projection','标准预测'):t('Panel Degradation Projection','组件衰减预测');
  $('table-head').replaceChildren();const header=document.createElement('tr');for(const name of model.headers){const th=document.createElement('th');th.scope='col';th.textContent=name;header.append(th);}$('table-head').append(header);
  $('table-body').replaceChildren();model.rows.forEach((row,index)=>{const tr=document.createElement('tr');if(model.detailed&&current.rows[index].year===current.breakEvenYear)tr.className='break-even';row.forEach((v,col)=>{const td=document.createElement('td');td.textContent=v;if(model.showNet&&col===model.headers.length-1&&current.rows[index].net>=0)td.className='net-positive';tr.append(td);});$('table-body').append(tr);});
  $('table-foot').replaceChildren();const total=document.createElement('tr');for(const v of model.maintenance.enabled?[model.labels.total,model.summary.grossTotal,model.summary.maintenance,model.summary.total,model.summary.total,...(model.showNet?[model.summary.netReturn]:[])]:[model.labels.total,model.summary.total,model.summary.total,...(model.showNet?[model.summary.netReturn]:[])]){const td=document.createElement('td');td.textContent=v;total.append(td);}$('table-foot').append(total);
  $('assumptions').replaceChildren();for(const text of model.assumptions){const li=document.createElement('li');li.textContent=text;$('assumptions').append(li);}$('disclaimer').textContent=model.disclaimer;$('status').textContent='';
}
form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',update);form.addEventListener('change',update);for(const id of ['detailed','showNet'])$(id).addEventListener('change',update);
for(const id of ['price','annual','original','discount','maintenanceAnnual','visitFee','skyliftFee'])$(id).addEventListener('blur',()=>{const n=numeric($(id).value);if(n!==null&&n>=0&&n<=1e12){$(id).value=n.toLocaleString('en-MY',{maximumFractionDigits:2});update();}});
$('reset').addEventListener('click',()=>{HTMLFormElement.prototype.reset.call(form);$('maintenance-items').replaceChildren();$('visit-overrides').replaceChildren();noteCustom=false;$('full-report').checked=false;$('bank').value='';$('discountEnabled').checked=false;$('showNet').checked=true;$('detailed').checked=false;update();});
update();
$('language').addEventListener('change',()=>{lang=$('language').value;applyLanguage(lang);update();});
export function getSnapshot(){return {result:current,report:model};}
$('programmeNote').addEventListener('input',()=>{noteCustom=true;});
$('resetProgrammeNote').addEventListener('click',()=>{noteCustom=false;update();});
$('add-maintenance').addEventListener('click',()=>{const row=document.createElement('div');row.className='maintenance-item';row.innerHTML='<div class="rate-grid"><label class="field">Year<input class="maintenance-year" type="text" inputmode="numeric" value="10"></label><label class="field">Cost (RM)<input class="maintenance-cost" type="text" inputmode="decimal" value="0"></label></div><label class="field">Description<textarea class="maintenance-description" rows="2"></textarea></label><small class="maintenance-error error"></small><button type="button" class="delete-maintenance reset">Delete Maintenance Item</button>';row.querySelector('.delete-maintenance').addEventListener('click',()=>{row.remove();update();});$('maintenance-items').append(row);captureTranslations(row);applyLanguage(lang);update();});
form.addEventListener('focusout',event=>{if(event.target.matches('.maintenance-cost')){const value=numeric(event.target.value);if(value!==null&&value>=0&&value<=1e12){event.target.value=value.toLocaleString('en-MY',{maximumFractionDigits:2});update();}}});

$('intervalPreset').addEventListener('change',()=>{if($('intervalPreset').value!=='custom')$('visitFirst').value=$('intervalPreset').value;update();});
$('add-override').addEventListener('click',()=>{const row=document.createElement('div');row.className='maintenance-item';row.innerHTML='<div class="rate-grid"><label class="field">Year<input class="override-year" type="text" inputmode="numeric"></label><label class="field">Maintenance Fee (RM)<input class="override-fee" type="text" inputmode="decimal"></label><label class="field">Skylift Fee (RM)<input class="override-skylift" type="text" inputmode="decimal"></label></div><button type="button" class="reset">Delete Override</button>';const used=new Set([...$('visit-overrides').querySelectorAll('.override-year')].map(e=>numeric(e.value))),next=current?.input?.maintenance?.schedule?.events.find(e=>!used.has(e.year));row.querySelector('.override-year').value=next?.year??$('visitFirst').value;row.querySelector('.override-fee').value=$('visitFee').value;row.querySelector('.override-skylift').value=$('skyliftFee').value;row.querySelector('button').addEventListener('click',()=>{row.remove();update();});$('visit-overrides').append(row);captureTranslations(row);applyLanguage(lang);update();});

function inspectChartYear(year){if(!model||!model.chart.details.some(row=>row.year===Number(year)))return;$('chart-year').value=String(year);$('chart-year-detail').innerHTML=renderYearDetail(model,year);document.querySelectorAll('[data-chart-year]').forEach(point=>point.classList.toggle('chart-point-active',point.dataset.chartYear===String(year)));}
$('saving-chart').addEventListener('change',event=>{if(event.target.id==='chart-year')inspectChartYear(event.target.value);});
$('saving-chart').addEventListener('click',event=>{const point=event.target.closest('[data-chart-year]');if(point)inspectChartYear(point.dataset.chartYear);});
$('saving-chart').addEventListener('pointerdown',event=>{const point=event.target.closest('[data-chart-year]');if(point)inspectChartYear(point.dataset.chartYear);});
