(function(){
'use strict';

const TEMPLATE_URL='./spower_commercial_official_template.pptx';
const DRAFT_KEY='spowerProposalDraftV1';
const CATALOG_KEY='spowerProposalDeviceCatalogV1';
const MIME='application/vnd.openxmlformats-officedocument.presentationml.presentation';
const PAGE_TITLES=[
  ['Cover','封面'],['Solution Introduction','方案简介'],['Why Spower','选择 Spower'],['Proposed System','建议系统'],
  ['Financial Analysis','财务分析'],['Executive Summary','执行摘要'],['Quotation','报价'],['Payment Terms','付款条款'],
  ['General T&C / Warranty','一般条款／保修'],['Timeline','项目时间表'],['Project References','项目案例'],['Certification','认证'],
  ['Our Partners','合作伙伴'],['Company Profile','公司简介'],['Branch Locations','分行地点']
];

const templateManifest={
  id:'spower-commercial-official-20260824',
  source:'Spower_Proposal_Longi_9_String_Hybrid_Inverter_Commercial.pptx',
  sha256:'A87A8FBA4CAFAEBFDCD442382E849DB99D2B3AEFDDE1FA39138C4DCB066F309C',
  slideCount:15,
  lockedSlides:[1,8,9],
  pages:PAGE_TITLES.map((title,i)=>({slide:i+1,titleEn:title[0],titleZh:title[1]})),
  fields:{
    1:{5:'clientName',6:'preparedBy',7:'meterType',8:'roofType',10:'systemKwp'},
    4:{3:'systemKwp',4:'panelQty',5:'inverterQty'},
    5:{21:'monthlySavings',23:'tnbBill',25:'billAfterSolar',26:'monthlyGeneration',27:'paybackYears',28:'dayPercent',29:'nightPercent'},
    6:{8:'averageTnbBill',9:'averageDemand',10:'systemKwp',11:'estimatedMonthlyYield',12:'oneToOneAmount',14:'atapAmount',15:'totalMonthlySavings',16:'yearlySavings',17:'maxDemandSaving',18:'billAfterSolar',19:'capitalAllowance',2:'greenTaxAllowance',21:'totalInvestment',22:'netInvestment',23:'paybackYears',20:'oneToOnePercent',24:'atapPercent'},
    7:{2:'quotationAmount',3:'panelQty',4:'panelWatt',5:'inverterQty',6:'inverterModel',9:'afterDiscount',7:'sst',8:'quotationTotal',12:'systemKwp',16:'pcsModel',20:'pcsQty',22:'accessoryQty',24:'accessoryAmount',36:'extraQty',37:'extraAmount',10:'batteryQty',29:'batteryModel',15:'hybridModel',11:'batteryCapacity',13:'miscAmount'},
    8:{2:'paymentDeposit',6:'paymentProgress',7:'paymentFinal'}
  },
  maxChars:{clientName:44,preparedBy:28,meterType:22,roofType:22,systemKwp:12,inverterModel:38,batteryModel:38,pcsModel:28,hybridModel:28}
};

const PRESETS={
  panel:[
    {id:'panel-longi-655',brand:'LONGi',model:'Hi-MO X10 655Wp',spec:'655 Wp solar panel',warranty:'15-year product / 30-year performance'},
    {id:'panel-longi-620',brand:'LONGi',model:'Hi-MO 7 620Wp',spec:'620 Wp solar panel',warranty:'15-year product / 30-year performance'},
    {id:'panel-trina-620',brand:'Trina Solar',model:'Vertex N 620Wp',spec:'620 Wp solar panel',warranty:'Confirm current official datasheet'}
  ],
  inverter:[
    {id:'inv-sungrow-sg10t',brand:'Sungrow',model:'SG10T-CN',spec:'String inverter · Three Phase',phase:'Three Phase',warranty:'10 years'},
    {id:'inv-sungrow-mg10',brand:'Sungrow',model:'MG10RL',spec:'Hybrid inverter · Single Phase',phase:'Single Phase',warranty:'10 years'},
    {id:'inv-deye-10',brand:'DEYE',model:'SUN-10K-SG04LP3',spec:'Hybrid inverter · Three Phase',phase:'Three Phase',warranty:'Confirm current official datasheet'},
    {id:'inv-apsystems',brand:'APsystems',model:'Microinverter',spec:'Microinverter system',phase:'Confirm phase',warranty:'Confirm current official datasheet'}
  ],
  battery:[
    {id:'battery-none',brand:'',model:'No battery',spec:'0 kWh',capacity:'0',warranty:'Not applicable'},
    {id:'battery-dyness-14336',brand:'Dyness',model:'PowerBrick',spec:'14.336 kWh',capacity:'14.336',warranty:'10 years or 8,000 cycles'},
    {id:'battery-dyness-16076',brand:'Dyness',model:'PowerBrick SC',spec:'16.076 kWh',capacity:'16.076',warranty:'10 years or 8,000 cycles'}
  ]
};

const FIELD_GROUPS=[
  ['system','系统 / System',[['systemKwp','System kWp'],['panelQty','Panel 数量 / Qty'],['panelWatt','Panel Wp'],['inverterQty','Inverter 数量 / Qty'],['inverterPhase','Inverter Phase'],['batteryQty','Battery 数量 / Qty'],['batteryCapacity','Battery 容量 kWh']]],
  ['financial','正式结果（手动填写）/ Formal results (manual)',[['tnbBill','目前 TNB Bill (RM)'],['monthlySavings','每月节省 / Monthly savings (RM)'],['billAfterSolar','Solar 后电费 / Bill after solar (RM)'],['monthlyGeneration','每月发电 / Monthly generation (kWh)'],['paybackYears','回本 / Payback (years)'],['dayPercent','Day %'],['nightPercent','Night %'],['averageTnbBill','Average TNB Bill (RM)'],['averageDemand','Average demand (kWh)'],['estimatedMonthlyYield','Estimated monthly yield (kWh)'],['oneToOnePercent','1-to-1 %'],['oneToOneAmount','1-to-1 amount (RM)'],['atapPercent','SMP / ATAP %'],['atapAmount','SMP / ATAP amount (RM)'],['totalMonthlySavings','Total monthly savings (RM)'],['yearlySavings','Yearly savings (RM)'],['maxDemandSaving','Max demand saving (RM / -)'],['capitalAllowance','Capital allowance tax saving (RM)'],['greenTaxAllowance','Green investment tax allowance (RM)'],['totalInvestment','Total investment (RM)'],['netInvestment','Net investment (RM)']]],
  ['quotation','报价与付款 / Quotation & payment',[['quotationAmount','Quotation line amount (RM)'],['afterDiscount','After discount / cash (RM)'],['sst','SST (RM)'],['quotationTotal','Total price incl. SST (RM)'],['paymentDeposit','Payment 1 (RM)'],['paymentProgress','Payment 2 (RM)'],['paymentFinal','Payment 3 (RM)']]],
  ['extras','原版报价表可选栏 / Optional original rows',[['pcsModel','PCS model / -'],['pcsQty','PCS qty / -'],['hybridModel','Hybrid model / -'],['accessoryQty','Accessory qty / -'],['accessoryAmount','Accessory amount / -'],['extraQty','Extra qty / -'],['extraAmount','Extra amount / -'],['miscAmount','Misc amount / -']]]
];

function defaultCalculatorResult(){return {systemKwp:'',panelQty:'',panelWatt:'655',inverterQty:'1',inverterPhase:'Three Phase',batteryQty:'0',batteryCapacity:'0',tnbBill:'',monthlySavings:'',billAfterSolar:'',monthlyGeneration:'',paybackYears:'',dayPercent:'',nightPercent:'',averageTnbBill:'',averageDemand:'',estimatedMonthlyYield:'',oneToOnePercent:'',oneToOneAmount:'',atapPercent:'',atapAmount:'',totalMonthlySavings:'',yearlySavings:'',maxDemandSaving:'-',capitalAllowance:'',greenTaxAllowance:'',totalInvestment:'',netInvestment:'',quotationAmount:'',afterDiscount:'',sst:'',quotationTotal:'',paymentDeposit:'',paymentProgress:'',paymentFinal:'',pcsModel:'-',pcsQty:'-',hybridModel:'-',accessoryQty:'-',accessoryAmount:'-',extraQty:'-',extraAmount:'-',miscAmount:'-'} }
function defaultOption(label){return {id:label,label,enabled:label==='A',devices:{panel:'panel-longi-655',inverter:'inv-sungrow-sg10t',battery:'battery-none'},customDevices:{}}}
function defaultState(){return {calculatorResult:{A:defaultCalculatorResult(),B:defaultCalculatorResult(),C:defaultCalculatorResult()},proposalDraft:{client:{clientName:'',preparedBy:'',meterType:'',roofType:''},notes:'',warrantyConfirmed:false,timelineConfirmed:false,pages:PAGE_TITLES.map((_,i)=>({slide:i+1,visible:true}))},proposalOptions:['A','B','C'].map(defaultOption),deviceCatalog:clone(PRESETS),templateManifest}}
function clone(v){return JSON.parse(JSON.stringify(v))}
function escHtml(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function escXml(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function lang(){return document.documentElement.lang==='en'?'en':'zh'}
function t(zh,en){return lang()==='en'?en:zh}
function num(v){const n=Number(String(v||'').replace(/[^0-9.-]/g,''));return Number.isFinite(n)?n:NaN}
function safeName(v){return String(v||'Proposal').normalize('NFKD').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60)||'Proposal'}

let state=loadState();
let activeOption='A';
let activeMode='builder';
let previewReady=false;
let saveTimer=0;
let customTemplate=null;

function loadState(){
  const base=defaultState();
  try{
    const draft=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');
    if(draft){base.proposalDraft={...base.proposalDraft,...draft.proposalDraft,client:{...base.proposalDraft.client,...(draft.proposalDraft?.client||{})}};if(Array.isArray(draft.proposalOptions))base.proposalOptions=draft.proposalOptions.map((o,i)=>{const id=['A','B','C'][i];if(o.calculatorResult)base.calculatorResult[id]={...defaultCalculatorResult(),...o.calculatorResult};const clean={...o};delete clean.calculatorResult;return {...defaultOption(id),...clean,devices:{...defaultOption(id).devices,...(o.devices||{})},customDevices:o.customDevices||{}}});if(draft.calculatorResult)for(const id of ['A','B','C'])base.calculatorResult[id]={...defaultCalculatorResult(),...(draft.calculatorResult[id]||{})};}
    const catalog=JSON.parse(localStorage.getItem(CATALOG_KEY)||'null');
    if(catalog)base.deviceCatalog={panel:[...PRESETS.panel,...(catalog.panel||[])],inverter:[...PRESETS.inverter,...(catalog.inverter||[])],battery:[...PRESETS.battery,...(catalog.battery||[])]};
  }catch(e){}
  return base;
}
function persist(){
  clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT_KEY,JSON.stringify({calculatorResult:state.calculatorResult,proposalDraft:state.proposalDraft,proposalOptions:state.proposalOptions}));const s=document.querySelector('.spb-autosave');if(s)s.textContent=t('已自动保存','Autosaved');}catch(e){setStatus(t('草稿过大，无法自动保存；请移除较大的产品图片。','Draft is too large to autosave. Remove large product images.'),true)}},180);
}
function catalogItem(type,id,opt){return (state.deviceCatalog[type]||[]).find(x=>x.id===id)||opt.customDevices?.[type]||null}
function selectedOption(){return state.proposalOptions.find(o=>o.id===activeOption)||state.proposalOptions[0]}
function resultFor(o){return state.calculatorResult[o.id]||(state.calculatorResult[o.id]=defaultCalculatorResult())}
function enabledOptions(){return state.proposalOptions.filter(o=>o.enabled)}

function mount(){
  const tab=document.getElementById('qtcTab');if(!tab||document.getElementById('spbRoot'))return;
  const root=document.createElement('div');root.id='spbRoot';
  root.innerHTML='<div class="spb-mode"><button type="button" data-mode="builder" class="active">'+t('Proposal Builder 新版','Proposal Builder')+'</button><button type="button" data-mode="classic">'+t('Classic Mode 原版','Classic Mode')+'</button></div><div id="spbBuilder"></div>';
  const old=[...tab.children].filter(x=>x!==root);old.forEach(x=>x.dataset.spbClassic='1');tab.insertBefore(root,tab.firstChild);
  root.addEventListener('click',onClick);root.addEventListener('input',onInput);root.addEventListener('change',onInput);
  if(typeof window.applyLang==='function'&&!window.applyLang.__spbWrapped){const previous=window.applyLang;const next=function(){const out=previous.apply(this,arguments);setTimeout(render,40);return out};next.__spbWrapped=true;window.applyLang=next;}
  const langButton=document.getElementById('langBtn');if(langButton&&!langButton.dataset.spbRelang){langButton.dataset.spbRelang='1';langButton.addEventListener('click',()=>setTimeout(render,80));}
  if(!document.__spbLangObserver){document.__spbLangObserver=new MutationObserver(()=>setTimeout(render,20));document.__spbLangObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});}
  render();
}
function setMode(mode){
  activeMode=mode;
  document.querySelectorAll('#spbRoot [data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
  document.querySelectorAll('#qtcTab > [data-spb-classic]').forEach(el=>el.style.display=mode==='classic'?'':'none');
  const b=document.getElementById('spbBuilder');if(b)b.style.display=mode==='builder'?'':'none';
}
function render(){
  const host=document.getElementById('spbBuilder');if(!host)return;
  host.innerHTML='<div class="spb-shell"><div class="spb-panel">'+renderEditor()+'</div><aside class="spb-panel spb-preview">'+renderPreview()+'</aside></div>';
  setMode(activeMode);
}
function renderEditor(){
  const o=selectedOption(),c=state.proposalDraft.client;
  return '<div class="spb-section-head"><div><h2>'+t('便携式商业提案 Builder','Portable Commercial Proposal Builder')+'</h2><p class="spb-sub">'+t('正式数字由使用者手动填写。不会调用或改动 V23.6 公式；生成文件严格继承公司原版。','Formal numbers are entered manually. V23.6 formulas are neither called nor changed; output inherits the official company deck.')+'</p></div><span class="spb-autosave">'+t('本机草稿','Local draft')+'</span></div><div class="spb-notice">⚠ '+t('这里只负责资料输入与初步生成。建议生成后使用 PowerPoint 人工修改，并逐页核对文字、图片、金额与条款后才发给客户。','This tool is for data entry and first-pass generation only. After generating, edit the deck manually in PowerPoint and review every slide, image, amount and term before sending it to a customer.')+'</div>'+renderClient(c)+renderTemplateImport()+renderOptionTabs()+renderDevices(o)+renderFields(o)+renderConfirm()+renderPages()+renderActions();
}
function renderClient(c){return '<div class="spb-section"><div class="spb-section-head"><h3>'+t('客户资料','Client details')+'</h3></div><div class="spb-grid">'+field('clientName',t('客户名称','Client name'),c.clientName,'client')+field('preparedBy',t('Prepared By 销售姓名','Prepared by'),c.preparedBy,'client')+field('meterType','TNB Meter Type',c.meterType,'client')+field('roofType','Roof Type',c.roofType,'client')+'<div class="spb-field full"><label>'+t('内部说明（不写入 PPTX）','Internal notes (not written to PPTX)')+'</label><textarea data-scope="draft" data-key="notes">'+escHtml(state.proposalDraft.notes)+'</textarea></div></div></div>'}
function renderTemplateImport(){return '<div class="spb-section"><div class="spb-section-head"><h3>'+t('自定义 PPTX 模板','Custom PPTX template')+'</h3><span>'+t('仅当前会话，不上传','Current session only; never uploaded')+'</span></div><div class="spb-template-import"><input type="file" accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" data-template-import><button type="button" class="spb-btn" data-action="template-official" '+(!customTemplate?'disabled':'')+'>'+t('改回公司原版','Use official template')+'</button><div class="spb-template-state">'+(customTemplate?'✓ '+t('当前使用：','Using: ')+escHtml(customTemplate.name):t('当前使用公司原版。不同 Panel 版本可直接导入；原 PPTX 内的 Panel 型号会保留。','Using the official company template. You may import another Panel version; its existing Panel model will be retained.'))+'</div></div></div>'}
function renderOptionTabs(){const o=selectedOption();return '<div class="spb-section"><div class="spb-section-head"><h3>'+t('方案 A／B／C','Options A / B / C')+'</h3><span>'+t('每个方案输出一份原版式 PPTX','Each option outputs one official-layout PPTX')+'</span></div><div class="spb-tabs">'+state.proposalOptions.map(item=>'<button type="button" class="spb-tab '+(item.id===activeOption?'active':'')+'" data-option="'+item.id+'">'+t('方案 ','Option ')+item.label+(item.enabled?' ✓':'')+'</button>').join('')+'</div><label class="spb-check"><input type="checkbox" data-enable-option="'+o.id+'" '+(o.enabled?'checked':'')+' '+(o.id==='A'?'disabled':'')+'> '+t('启用方案 ','Enable option ')+o.label+'</label></div>'}
function renderDevices(o){return '<div class="spb-section"><div class="spb-section-head"><h3>'+t('设备选择器','Device selectors')+'</h3><span>'+t('图片只用于资料核对，不塞进原版 PPTX','Images are for review only and are not inserted into the official PPTX')+'</span></div>'+['panel','inverter','battery'].map(type=>renderDeviceRow(type,o)).join('')+'</div>'}
function renderDeviceRow(type,o){
  const labels={panel:['Panel 面板','Panel'],inverter:['Inverter 逆变器','Inverter'],battery:['Battery 电池','Battery']};const id=o.devices[type];const item=catalogItem(type,id,o);const custom=id==='custom-'+type;
  let options=(state.deviceCatalog[type]||[]).map(x=>'<option value="'+escHtml(x.id)+'" '+(x.id===id?'selected':'')+'>'+escHtml([x.brand,x.model,x.spec].filter(Boolean).join(' · '))+'</option>').join('');
  options+='<option value="custom-'+type+'" '+(custom?'selected':'')+'>'+t('＋ 自定义设备','+ Custom device')+'</option>';
  return '<div class="spb-device-row"><div class="spb-field"><label>'+labels[type][0]+'</label><select data-device="'+type+'">'+options+'</select></div><div class="spb-summary"><b>'+escHtml(item?[item.brand,item.model].filter(Boolean).join(' '):t('请选择','Select'))+'</b><br>'+escHtml(item?.spec||'')+'<br>'+t('Warranty：','Warranty: ')+escHtml(item?.warranty||'-')+'</div>'+(item?.image?'<img class="spb-device-thumb" src="'+escHtml(item.image)+'" alt="">':'<span></span>')+'</div>'+(custom?renderCustomDevice(type,item||{}):'');
}
function renderCustomDevice(type,item){return '<div class="spb-custom"><div class="spb-grid">'+field('brand',t('品牌','Brand'),item.brand||'',type)+field('model',t('型号','Model'),item.model||'',type)+field('spec',t('规格','Specification'),item.spec||'',type)+field('warranty','Warranty',item.warranty||'',type)+'<div class="spb-field full spb-file"><label>'+t('产品图片（本机预览）','Product image (local preview)')+'</label><input type="file" accept="image/*" data-device-image="'+type+'"></div><label class="spb-check full"><input type="checkbox" data-save-device="'+type+'" '+(item.saveToLibrary?'checked':'')+'> '+t('保存到个人设备库（不勾选＝仅本次使用）','Save to personal device library (unchecked = this proposal only)')+'</label></div></div>'}
function renderFields(o){const result=resultFor(o);return FIELD_GROUPS.map(group=>'<div class="spb-section"><div class="spb-section-head"><h3>'+group[1]+'</h3></div><div class="spb-grid">'+group[2].map(x=>field(x[0],x[1],result[x[0]],'result')).join('')+'</div></div>').join('')}
function field(key,label,value,scope){return '<div class="spb-field" data-field-wrap="'+key+'"><label>'+escHtml(label)+'</label><input data-scope="'+scope+'" data-key="'+key+'" value="'+escHtml(value||'')+'" autocomplete="off"></div>'}
function renderConfirm(){return '<div class="spb-section"><div class="spb-section-head"><h3>'+t('正式原文确认','Official wording confirmation')+'</h3></div><label class="spb-check"><input type="checkbox" data-confirm="warrantyConfirmed" '+(state.proposalDraft.warrantyConfirmed?'checked':'')+'> '+t('已核对原版 Warranty／条款，保持不更改','Official Warranty / terms reviewed and left unchanged')+'</label><br><label class="spb-check"><input type="checkbox" data-confirm="timelineConfirmed" '+(state.proposalDraft.timelineConfirmed?'checked':'')+'> '+t('已核对原版 Timeline，保持不更改','Official Timeline reviewed and left unchanged')+'</label></div>'}
function renderPages(){return '<div class="spb-section"><div class="spb-section-head"><h3>'+t('页面显示与顺序','Page visibility & order')+'</h3><button type="button" class="spb-btn" data-action="pages-default">'+t('恢复默认顺序','Restore default')+'</button></div><div class="spb-pages">'+state.proposalDraft.pages.map((p,i)=>{const tt=PAGE_TITLES[p.slide-1],locked=templateManifest.lockedSlides.includes(p.slide);return '<div class="spb-page"><input type="checkbox" data-page-visible="'+p.slide+'" '+(p.visible?'checked':'')+' '+(locked?'disabled':'')+'><b>'+p.slide+'</b><span>'+escHtml(lang()==='en'?tt[0]:tt[1])+(locked?' <small class="spb-lock">'+t('锁定保留','Locked')+'</small>':'')+'</span><span class="spb-page-actions"><button type="button" data-page-move="up" data-slide="'+p.slide+'" '+(i===0?'disabled':'')+'>↑</button><button type="button" data-page-move="down" data-slide="'+p.slide+'" '+(i===state.proposalDraft.pages.length-1?'disabled':'')+'>↓</button></span></div>'}).join('')+'</div></div>'}
function renderActions(){return '<div class="spb-section"><div class="spb-actions"><button type="button" class="spb-btn" data-action="preview">'+t('完整预览与资料检查','Full preview & data check')+'</button><button type="button" class="spb-btn gold" data-action="generate">'+t('生成正式 PPTX','Generate official PPTX')+'</button><button type="button" class="spb-btn danger" data-action="clear">'+t('清除草稿','Clear draft')+'</button><button type="button" class="spb-btn" data-action="reset">'+t('恢复默认','Restore defaults')+'</button></div><div class="spb-status" id="spbStatus"></div></div>'}
function renderPreview(){
  const checks=validateAll(),o=selectedOption(),deviceSummary=['panel','inverter','battery'].map(type=>{const d=catalogItem(type,o.devices[type],o);return d?[d.brand,d.model,d.spec].filter(Boolean).join(' '):'-'});
  return '<h3>'+t('生成前完整预览','Complete pre-generation preview')+'</h3><p class="spb-sub">'+t('显示原版每一页、顺序、方案资料与所有阻挡项。正式文件生成后仍须逐页打开检查。','Shows every original page, page order, option data and all blockers. Open every generated slide before customer use.')+'</p><div class="spb-summary"><b>'+t('当前方案 ','Current option ')+o.label+'</b><br>'+escHtml(state.proposalDraft.client.clientName||t('未填客户','Client missing'))+' · '+escHtml(resultFor(o).systemKwp||'-')+' kWp<br>'+escHtml(deviceSummary.join(' · '))+'</div><ul class="spb-checks">'+(checks.length?checks.slice(0,18).map(x=>'<li class="bad">⚠ '+escHtml(x.message)+'</li>').join(''):'<li class="good">✓ '+t('资料检查通过，可以生成。','Data checks passed. Ready to generate.')+'</li>')+'</ul><div class="spb-section"><div class="spb-preview-grid">'+state.proposalDraft.pages.map(p=>{const tt=PAGE_TITLES[p.slide-1];return '<figure class="spb-slide '+(p.visible?'':'is-hidden')+'"><img loading="lazy" src="./proposal-template-preview/slide-'+p.slide+'.png" alt="Slide '+p.slide+'"><figcaption><span>'+p.slide+' · '+escHtml(lang()==='en'?tt[0]:tt[1])+'</span><span>'+t('公司原版','Official')+'</span></figcaption></figure>'}).join('')+'</div></div>';
}

function onInput(e){
  const el=e.target,o=selectedOption();
  if(el.dataset.scope==='client')state.proposalDraft.client[el.dataset.key]=el.value;
  if(el.dataset.scope==='draft')state.proposalDraft[el.dataset.key]=el.value;
  if(el.dataset.scope==='result')resultFor(o)[el.dataset.key]=el.value;
  if(el.dataset.enableOption){const target=state.proposalOptions.find(x=>x.id===el.dataset.enableOption);if(target)target.enabled=el.checked;}
  if(el.dataset.confirm)state.proposalDraft[el.dataset.confirm]=el.checked;
  if(el.dataset.pageVisible){const p=state.proposalDraft.pages.find(x=>x.slide===Number(el.dataset.pageVisible));if(p)p.visible=el.checked;}
  if(el.dataset.device){o.devices[el.dataset.device]=el.value;if(el.value==='custom-'+el.dataset.device&&!o.customDevices[el.dataset.device])o.customDevices[el.dataset.device]={brand:'',model:'',spec:'',warranty:'',image:'',saveToLibrary:false};render();persist();return;}
  if(el.dataset.scope&&['panel','inverter','battery'].includes(el.dataset.scope)){o.customDevices[el.dataset.scope]=o.customDevices[el.dataset.scope]||{};o.customDevices[el.dataset.scope][el.dataset.key]=el.value;}
  if(el.dataset.saveDevice){o.customDevices[el.dataset.saveDevice]=o.customDevices[el.dataset.saveDevice]||{};o.customDevices[el.dataset.saveDevice].saveToLibrary=el.checked;}
  if(el.dataset.deviceImage&&el.files?.[0])readImage(el.files[0],el.dataset.deviceImage);
  if(el.dataset.templateImport&&el.files?.[0])importTemplate(el.files[0]);
  previewReady=false;persist();
}
function onClick(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode){setMode(b.dataset.mode);return}
  if(b.dataset.option){activeOption=b.dataset.option;render();return}
  if(b.dataset.pageMove){movePage(Number(b.dataset.slide),b.dataset.pageMove);return}
  if(b.dataset.action==='pages-default'){state.proposalDraft.pages=PAGE_TITLES.map((_,i)=>({slide:i+1,visible:true}));render();persist();return}
  if(b.dataset.action==='template-official'){customTemplate=null;previewReady=false;render();setStatus(t('已改回公司原版模板。','Switched back to the official company template.'),false);return}
  if(b.dataset.action==='preview'){previewReady=true;render();markMissing();setStatus(validateAll().length?t('资料未完整，请处理右侧列出的字段。','Information is incomplete. Resolve the listed fields.') : t('资料检查通过。请逐页核对预览后生成。','Checks passed. Review every preview page, then generate.'),validateAll().length>0);return}
  if(b.dataset.action==='generate'){generate();return}
  if(b.dataset.action==='clear'){if(confirm(t('确定清除本机商业 Proposal 草稿？个人设备库会保留。','Clear the local Commercial Proposal draft? Personal devices will remain.'))){localStorage.removeItem(DRAFT_KEY);state=loadState();activeOption='A';render()}return}
  if(b.dataset.action==='reset'){if(confirm(t('恢复所有默认字段、设备与页面顺序？','Restore all default fields, devices and page order?'))){state=defaultState();try{const cat=JSON.parse(localStorage.getItem(CATALOG_KEY)||'null');if(cat)state.deviceCatalog={panel:[...PRESETS.panel,...(cat.panel||[])],inverter:[...PRESETS.inverter,...(cat.inverter||[])],battery:[...PRESETS.battery,...(cat.battery||[])]}}catch(e){}activeOption='A';render();persist()}return}
}
function readImage(file,type){if(file.size>900000){setStatus(t('产品图片须小于 900 KB，避免本机草稿超过浏览器容量。','Product image must be below 900 KB to protect local draft storage.'),true);return}const rd=new FileReader();rd.onload=()=>{const o=selectedOption();o.customDevices[type]=o.customDevices[type]||{};o.customDevices[type].image=rd.result;render();persist()};rd.readAsDataURL(file)}
async function importTemplate(file){
  if(!/\.pptx$/i.test(file.name)){setStatus(t('只接受 .pptx 文件。','Only .pptx files are accepted.'),true);return}
  if(typeof JSZip==='undefined'){setStatus(t('JSZip 未加载，请刷新后重试。','JSZip is unavailable. Refresh and retry.'),true);return}
  setStatus(t('正在检查自定义 PPTX 结构…','Checking custom PPTX structure…'),false);
  try{const buffer=await file.arrayBuffer();await validateTemplateBuffer(buffer);customTemplate={name:file.name,buffer};previewReady=false;render();setStatus(t('自定义 PPTX 已通过检查；其中原有的 Panel 型号会保留。','Custom PPTX passed checks; its existing Panel model will be retained.'),false)}catch(e){customTemplate=null;setStatus(t('无法使用此 PPTX：','Cannot use this PPTX: ')+(e.message||e),true)}
}
async function validateTemplateBuffer(buffer){const zip=await JSZip.loadAsync(buffer),missing=[],required={1:[5,6,7,8,10],4:[3,4,5],5:[21,23,25,26,27,28,29],6:[2,8,9,10,11,12,14,15,16,17,18,19,20,21,22,23,24],7:[2,3,4,5,6,7,8,9,10,11,12,15,16,29]};if(!zip.file('ppt/presentation.xml'))missing.push('ppt/presentation.xml');for(const [slide,shapes] of Object.entries(required)){const entry=zip.file('ppt/slides/slide'+slide+'.xml');if(!entry){missing.push('Slide '+slide);continue}const xml=await entry.async('string');for(const shape of shapes)if(!new RegExp('<p:cNvPr[^>]*\\bid="'+shape+'"(?:\\s|/|>)').test(xml))missing.push('Slide '+slide+' / field '+shape)}const pay=zip.file('ppt/slides/slide8.xml');if(!pay)missing.push('Slide 8');else{const xml=await pay.async('string'),has=shape=>new RegExp('<p:cNvPr[^>]*\\bid="'+shape+'"(?:\\s|/|>)').test(xml);if(!([2,6,7].every(has)||[3,4,5].every(has)))missing.push('Slide 8 / payment fields')}if(missing.length)throw new Error('Incompatible template. Missing: '+missing.slice(0,10).join(', ')+(missing.length>10?'…':''));return true}
function movePage(slide,dir){const a=state.proposalDraft.pages,i=a.findIndex(x=>x.slide===slide),j=dir==='up'?i-1:i+1;if(i<0||j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];render();persist()}

function resolved(o){
  const c=state.proposalDraft.client,r=resultFor(o),p=catalogItem('panel',o.devices.panel,o)||{},inv=catalogItem('inverter',o.devices.inverter,o)||{},bat=catalogItem('battery',o.devices.battery,o)||{};
  const phase=r.inverterPhase||inv.phase||extractPhase(inv.spec);return {...r,...c,panelModel:[p.brand,p.model].filter(Boolean).join(' '),panelSpec:p.spec||'',panelWarranty:p.warranty||'',inverterModel:[inv.brand,inv.model,phase].filter(Boolean).join(' · '),inverterPhase:phase,inverterWarranty:inv.warranty||'',batteryModel:Number(r.batteryQty)>0?[bat.brand,bat.model,bat.spec].filter(Boolean).join(' '):'-',batteryWarranty:bat.warranty||'',preparedBy:c.preparedBy||'',pcsModel:r.pcsModel||'-',hybridModel:r.hybridModel||'-'}
}
function extractPhase(s){const m=String(s||'').match(/(?:Single|Three) Phase/i);return m?m[0]:''}
function validateAll(){
  const errors=[],add=(option,key,msg)=>errors.push({option,key,message:(option?'['+option+'] ':'')+msg});const c=state.proposalDraft.client;
  [['clientName',t('缺少客户名称','Client name is missing')],['preparedBy',t('缺少 Prepared By','Prepared by is missing')],['meterType',t('缺少 TNB Meter Type','TNB meter type is missing')],['roofType',t('缺少 Roof Type','Roof type is missing')]].forEach(x=>{if(!String(c[x[0]]||'').trim())add('',x[0],x[1])});
  if(!state.proposalDraft.warrantyConfirmed)add('','warrantyConfirmed',t('尚未确认原版 Warranty／条款','Official Warranty / terms not confirmed'));
  if(!state.proposalDraft.timelineConfirmed)add('','timelineConfirmed',t('尚未确认原版 Timeline','Official Timeline not confirmed'));
  if(enabledOptions().length<1)add('','options',t('至少启用一个方案','Enable at least one option'));
  enabledOptions().forEach(o=>{
    const r=resolved(o),req=[['systemKwp',t('缺少 System kWp','System kWp missing')],['panelModel',t('缺少 Panel 型号','Panel model missing')],['panelQty',t('缺少 Panel 数量','Panel quantity missing')],['panelWatt',t('缺少 Panel Wp','Panel wattage missing')],['panelWarranty',t('缺少 Panel Warranty','Panel warranty missing')],['inverterModel',t('缺少 Inverter 型号','Inverter model missing')],['inverterQty',t('缺少 Inverter 数量','Inverter quantity missing')],['inverterPhase',t('缺少 Inverter Phase','Inverter phase missing')],['inverterWarranty',t('缺少 Inverter Warranty','Inverter warranty missing')],['tnbBill',t('缺少 TNB Bill','TNB bill missing')],['monthlySavings',t('缺少每月节省','Monthly savings missing')],['billAfterSolar',t('缺少 Solar 后电费','Bill after solar missing')],['monthlyGeneration',t('缺少发电数据','Generation missing')],['paybackYears',t('缺少回本数据','Payback missing')],['dayPercent',t('缺少 Day %','Day % missing')],['nightPercent',t('缺少 Night %','Night % missing')],['averageTnbBill',t('缺少 Average TNB Bill','Average TNB Bill missing')],['averageDemand',t('缺少 Average demand','Average demand missing')],['estimatedMonthlyYield',t('缺少 Estimated monthly yield','Estimated monthly yield missing')],['oneToOnePercent',t('缺少 1-to-1 %','1-to-1 % missing')],['oneToOneAmount',t('缺少 1-to-1 amount','1-to-1 amount missing')],['atapPercent',t('缺少 SMP / ATAP %','SMP / ATAP % missing')],['atapAmount',t('缺少 SMP / ATAP amount','SMP / ATAP amount missing')],['totalMonthlySavings',t('缺少 Total monthly savings','Total monthly savings missing')],['yearlySavings',t('缺少 Yearly savings','Yearly savings missing')],['maxDemandSaving',t('缺少 Max demand saving（无则填 -）','Max demand saving missing (use - if none)')],['capitalAllowance',t('缺少 Capital allowance','Capital allowance missing')],['greenTaxAllowance',t('缺少 Green tax allowance','Green tax allowance missing')],['totalInvestment',t('缺少 Total investment','Total investment missing')],['netInvestment',t('缺少 Net investment','Net investment missing')],['quotationAmount',t('缺少 Quotation line amount','Quotation line amount missing')],['afterDiscount',t('缺少 After discount / cash','After discount / cash missing')],['sst',t('缺少 SST','SST missing')],['quotationTotal',t('缺少 Quotation 总额','Quotation total missing')],['paymentDeposit',t('缺少 Payment 1','Payment 1 missing')],['paymentProgress',t('缺少 Payment 2','Payment 2 missing')],['paymentFinal',t('缺少 Payment 3','Payment 3 missing')]];
    req.forEach(x=>{if(!String(r[x[0]]??'').trim())add(o.label,x[0],x[1])});
    if(num(r.batteryQty)>0){[['batteryModel',t('缺少 Battery 型号','Battery model missing')],['batteryCapacity',t('缺少 Battery 容量','Battery capacity missing')],['batteryWarranty',t('缺少 Battery Warranty','Battery warranty missing')]].forEach(x=>{if(!String(r[x[0]]||'').trim()||r[x[0]]==='-')add(o.label,x[0],x[1])})}
    const total=num(r.quotationTotal),pay=[r.paymentDeposit,r.paymentProgress,r.paymentFinal].map(num);if(Number.isFinite(total)&&pay.every(Number.isFinite)&&Math.abs(pay.reduce((a,b)=>a+b,0)-total)>.01)add(o.label,'paymentTotal',t('Payment Terms 总额与 Quotation 总额不一致','Payment Terms total does not match Quotation total'));
    const discount=num(r.afterDiscount),sst=num(r.sst);if([total,discount,sst].every(Number.isFinite)&&Math.abs(discount+sst-total)>.01)add(o.label,'quotationTotal',t('After discount / cash + SST 与 Quotation 总额不一致','After discount / cash + SST does not match Quotation total'));
    Object.entries(templateManifest.maxChars).forEach(([k,max])=>{if(String(r[k]||'').length>max)add(o.label,k,t(k+' 文字可能溢出（最多 '+max+' 字符）',k+' may overflow (max '+max+' characters)'))});
  });
  const visible=state.proposalDraft.pages.filter(x=>x.visible).map(x=>x.slide);templateManifest.lockedSlides.forEach(n=>{if(!visible.includes(n))add('','pages',t('锁定页 '+n+' 必须保留','Locked slide '+n+' must remain'))});
  return errors;
}
function markMissing(){const keys=new Set(validateAll().map(x=>x.key));document.querySelectorAll('[data-field-wrap]').forEach(w=>w.classList.toggle('missing',keys.has(w.dataset.fieldWrap)))}
function setStatus(message,bad){const el=document.getElementById('spbStatus');if(el){el.textContent=message;el.style.color=bad?'#ff9a9a':'#72dfa2'}}

function replaceShapeText(xml,shapeId,value){
  const shapeIdRe=new RegExp('<p:cNvPr[^>]*\\bid="'+shapeId+'"(?:\\s|/|>)');
  return xml.replace(/<p:sp(?=[\s>])[\s\S]*?<\/p:sp>/g,block=>{if(!shapeIdRe.test(block))return block;let first=true;return block.replace(/<a:t(?:\s[^>]*)?>[\s\S]*?<\/a:t>/g,tag=>{const open=tag.match(/^<a:t(?:\s[^>]*)?>/)[0];const text=first?escXml(value):'';first=false;return open+text+'</a:t>'})});
}
function templateMapForSlide(slide,xml){const base=templateManifest.fields[slide]||{};if(Number(slide)===8&&!new RegExp('<p:cNvPr[^>]*\\bid="2"(?:\\s|/|>)').test(xml)&&new RegExp('<p:cNvPr[^>]*\\bid="3"(?:\\s|/|>)').test(xml))return {...base,3:'paymentDeposit',4:'paymentProgress',5:'paymentFinal'};return base}
function reorderSlides(xml,rels,pages){
  const relToSlide={};rels.replace(/<Relationship\b[^>]*Id="([^"]+)"[^>]*Target="slides\/slide(\d+)\.xml"[^>]*\/?>(?:<\/Relationship>)?/g,(_,id,n)=>{relToSlide[id]=Number(n);return _});
  const listMatch=xml.match(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/);if(!listMatch)return xml;
  const entries={};listMatch[0].replace(/<p:sldId\b[^>]*r:id="([^"]+)"[^>]*\/?>(?:<\/p:sldId>)?/g,tag=>{const id=(tag.match(/r:id="([^"]+)"/)||[])[1],n=relToSlide[id];if(n)entries[n]=tag;return tag});
  const body=pages.filter(p=>p.visible).map(p=>entries[p.slide]).filter(Boolean).join('');return xml.replace(listMatch[0],'<p:sldIdLst>'+body+'</p:sldIdLst>');
}
async function buildDeck(buffer,o){
  const z=await JSZip.loadAsync(buffer),data=resolved(o);
  for(const slide of Object.keys(templateManifest.fields)){const path='ppt/slides/slide'+slide+'.xml',f=z.file(path);if(!f)continue;let xml=await f.async('string');for(const [shape,key] of Object.entries(templateMapForSlide(slide,xml)))xml=replaceShapeText(xml,shape,data[key]??'-');z.file(path,xml)}
  const pres=await z.file('ppt/presentation.xml').async('string'),rels=await z.file('ppt/_rels/presentation.xml.rels').async('string');z.file('ppt/presentation.xml',reorderSlides(pres,rels,state.proposalDraft.pages));
  return z.generateAsync({type:'blob',compression:'DEFLATE',mimeType:MIME});
}
function saveCustomDevices(){
  const saved={panel:[],inverter:[],battery:[]};state.proposalOptions.forEach(o=>Object.entries(o.customDevices||{}).forEach(([type,d])=>{if(!d.saveToLibrary||!d.brand||!d.model)return;const item={...d,id:'user-'+type+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,6)};delete item.saveToLibrary;if(!saved[type].some(x=>x.brand===item.brand&&x.model===item.model))saved[type].push(item)}));
  try{const old=JSON.parse(localStorage.getItem(CATALOG_KEY)||'{}');for(const type of ['panel','inverter','battery'])saved[type]=[...(old[type]||[]),...saved[type]].filter((x,i,a)=>a.findIndex(y=>y.brand===x.brand&&y.model===x.model)===i);localStorage.setItem(CATALOG_KEY,JSON.stringify(saved))}catch(e){}
}
async function generate(){
  const errors=validateAll();if(errors.length){previewReady=true;render();markMissing();setStatus(t('不能生成：请先补齐右侧标出的 '+errors.length+' 项。','Cannot generate: resolve the '+errors.length+' highlighted items.'),true);return}
  if(!previewReady){setStatus(t('请先点击「完整预览与资料检查」。','Run Full preview & data check first.'),true);return}
  if(typeof JSZip==='undefined'){setStatus(t('JSZip 未加载，请刷新后重试。','JSZip is unavailable. Refresh and retry.'),true);return}
  setStatus(customTemplate?t('正在读取自定义 PPTX…','Loading custom PPTX…'):t('正在读取公司原版模板…','Loading official company template…'),false);
  try{
    let buffer;if(customTemplate)buffer=customTemplate.buffer.slice(0);else{const response=await fetch(TEMPLATE_URL,{cache:'no-cache'});if(!response.ok)throw new Error('Template HTTP '+response.status);buffer=await response.arrayBuffer()}const opts=enabledOptions(),decks=[];
    for(const o of opts){setStatus(t('正在生成方案 ','Generating option ')+o.label+'…',false);decks.push({name:safeName(state.proposalDraft.client.clientName)+'_Option_'+o.label+'_Commercial_Proposal.pptx',blob:await buildDeck(buffer.slice(0),o)})}
    if(decks.length===1)download(decks[0].blob,decks[0].name);else{const bundle=new JSZip();decks.forEach(d=>bundle.file(d.name,d.blob));download(await bundle.generateAsync({type:'blob',compression:'STORE'}),safeName(state.proposalDraft.client.clientName)+'_Commercial_Proposal_ABC.zip')}
    saveCustomDevices();setStatus(t('已生成。发送客户前必须实际打开并逐页检查。','Generated. Open and inspect every slide before sending to a customer.'),false);
  }catch(e){setStatus(t('生成失败：','Generation failed: ')+(e.message||e),true)}
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}

const publicApi={getState:()=>clone(state),templateManifest,validate:validateAll,defaultState:()=>clone(defaultState()),__setStateForQa:next=>{state=clone(next)},__buildDeck:buildDeck,__validateTemplateBuffer:validateTemplateBuffer};
if(typeof module!=='undefined'&&module.exports)module.exports=publicApi;
if(typeof window!=='undefined')window.SpProposalBuilder=publicApi;
if(typeof document!=='undefined'){let tries=0;(function boot(){if(document.getElementById('qtcTab'))mount();else if(tries++<100)setTimeout(boot,250)})()}
})();
