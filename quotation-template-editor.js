(function(){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rm=n=>'RM '+Number(n).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2});
 const localDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 window.SpQuotationTemplate={open:async function(prepared){
  if(!prepared)throw Error('请先重新确认并生成方案。');
  const old=document.getElementById('qsTemplateEditor');old?.remove();
  const dialog=document.createElement('dialog');dialog.id='qsTemplateEditor';dialog.style.cssText='width:min(1180px,96vw);max-height:92vh;overflow:auto;background:#12202c;color:#f6f5ef;border:1px solid #657078;border-radius:16px;padding:24px';
  dialog.innerHTML=`<h2>品牌报价模板 · 网页填写</h2><p>使用你提供的中英文单／双方案版式。设备自动带入，客户单价与保修手动确认；不会把内部底价当作顾客单价。</p><div class="qs-form-grid"><label>语言<select data-template-lang><option value="zh">中文</option><option value="en">English</option></select></label><label>方案数<select data-template-count><option value="single">单方案</option><option value="dual">双方案（B方案手动填写）</option></select></label><label>客户姓名<input data-template-customer maxlength="100"></label><label>联系电话<input data-template-phone maxlength="25"></label><label class="wide">安装地址<input data-template-address maxlength="300"></label></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin:16px 0"><button type="button" data-template-autofill>重新带入当前方案A</button><button type="button" data-template-preview>核对并预览</button><button type="button" data-template-print disabled>打印／另存为PDF</button><button type="button" data-template-close>关闭</button></div><p role="alert" data-template-error></p><div data-template-fields class="qs-form-grid"></div><iframe title="顾客报价模板预览" data-template-frame style="width:100%;height:750px;background:white;border:0;margin-top:20px" hidden></iframe>`;
  document.getElementById('quotationStudio').appendChild(dialog);
  const q=s=>dialog.querySelector(s),values={},p=prepared.input,r=prepared.result;
  q('[data-template-lang]').value=document.getElementById('langBtn')?.textContent.trim()==='中文'?'en':'zh';
  q('[data-template-customer]').value=prepared.customer||'';q('[data-template-phone]').value=prepared.phone||'';q('[data-template-address]').value=prepared.address||'';
  const download=document.createElement('button');download.type='button';download.textContent='下载 PDF / Download PDF';download.disabled=true;q('[data-template-print]').after(download);
  let doc=null,revision=0,baseline={};
  function invalidate(){q('[data-template-print]').disabled=true;download.disabled=true;q('[data-template-frame]').hidden=true;const oldPdf=q('[data-ready-pdf]');if(oldPdf){URL.revokeObjectURL(oldPdf.href);oldPdf.remove();}}
  function autofill(){
   const prefix='option1.';
   Object.assign(values,{'quotation.date':localDate(),[prefix+'name']:`${r.kwp.toFixed(2)}kWp ${p.type==='ap'?'AP Micro':'Hybrid'}`,[prefix+'panel.model']:'LONGi '+(p.panel==='655'?'LR8-66HYD-655M':'LR8-66HGD-620M'),[prefix+'panel.capacity']:p.panel+'W',[prefix+'panel.qty']:String(p.count),[prefix+'battery.model']:p.batteries?r.batteryLabel:'—',[prefix+'battery.capacity']:p.batteries?'16kWh':'—',[prefix+'battery.qty']:String(p.batteries),[prefix+'price.0']:rm(prepared.sale),[prefix+'price.1']:'0',[prefix+'price.2']:'Included / 已包含（须确认）',[prefix+'price.3']:'MYR',[prefix+'price.4']:rm(prepared.sale),[prefix+'scope']:prepared.reason||'常规安装、辅材、运输与保修包含；SuRIA 安装后由 TNB rebate，不在报价中扣除。'});
   if(p.type==='ap'){
    values[prefix+'inverter.model']=`${Math.floor(p.count/4)} × APsystems DS3D-H${p.count%4?' + 1 × DS3-H':''}${p.batteries?' + '+(p.phase===3?SpResidential.defaults.devices[p.device||'deye12'].label:'APsystems ELS-5K PCS'):''}`;
    values[prefix+'inverter.capacity']='Micro'+(p.batteries?(p.phase===3?' + '+SpResidential.defaults.devices[p.device||'deye12'].power+'kW':' + 5kW'):'');values[prefix+'inverter.qty']='See model / 见型号';
   }else{const device=SpResidential.defaults.devices[p.device||(p.phase===3?'deye12':'mg5')];values[prefix+'inverter.model']=device.label;values[prefix+'inverter.capacity']=device.power+'kW';values[prefix+'inverter.qty']='1';}
   values[prefix+'price.2']='';values[prefix+'scope']=p.reason||'常规安装、辅材、运输与保修包含。SuRIA 安装后 TNB rebate，不在此扣除。 / Standard installation included. SuRIA is a post-installation TNB rebate, not deducted.';
   baseline=structuredClone(values);invalidate();
  }
  async function load(){
   const ticket=++revision;invalidate();q('[data-template-error]').textContent='';
   const response=await fetch(`assets/quotation-templates/quotation-${q('[data-template-lang]').value}-${q('[data-template-count]').value}.html`);if(!response.ok)throw Error('模板载入失败');
   const parsed=new DOMParser().parseFromString(await response.text(),'text/html');if(ticket!==revision)return;
   parsed.querySelectorAll('script,.toolbar').forEach(el=>el.remove());parsed.querySelectorAll('*').forEach(el=>Array.from(el.attributes).filter(a=>a.name.startsWith('on')).forEach(a=>el.removeAttribute(a.name)));
   parsed.querySelector('.logo').src=new URL('assets/quotation-templates/spower-logo.png',location.href).href;doc=parsed;
   q('[data-template-fields]').innerHTML=Array.from(doc.querySelectorAll('[data-field]')).map((el,i)=>`<label>${esc(el.getAttribute('aria-label'))} <small>${esc(el.dataset.field.startsWith('option2.')?'方案 B':'')}</small><input data-template-field="${esc(el.dataset.field)}" id="templateField${i}" maxlength="500" value="${esc(values[el.dataset.field]||'')}"></label>`).join('');
   q('[data-template-fields]').querySelectorAll('label').forEach(label=>{if(q('[data-template-lang]').value==='zh'){const names={model:'型号',capacity:'容量',qty:'数量','unit-price':'单价',subtotal:'小计'};label.firstChild.textContent=label.firstChild.textContent.replace(/ (model|capacity|qty|unit-price|subtotal)\s*$/,(_,key)=>' '+names[key]+' ');}});
   q('[data-template-fields]').querySelectorAll('input').forEach(el=>{if(SpQuotationValidation.fields.some(key=>el.dataset.templateField==='option1.'+key)){el.readOnly=true;el.title='请返回系统方案修改设备 / Change equipment in system design';}el.oninput=()=>{values[el.dataset.templateField]=el.value;invalidate();};});
  }
  autofill();values['option1.price.2']='';values['option1.scope']=p.reason||'常规安装、辅材、运输与保修包含。SuRIA 安装后 TNB rebate，不在此扣除。 / Standard installation included. SuRIA is a post-installation TNB rebate, not deducted.';
  q('[data-template-autofill]').onclick=()=>{autofill();load().catch(err=>q('[data-template-error]').textContent=err.message);};
  [q('[data-template-lang]'),q('[data-template-count]')].forEach(el=>el.onchange=()=>load().catch(err=>q('[data-template-error]').textContent=err.message));
  [q('[data-template-customer]'),q('[data-template-phone]'),q('[data-template-address]')].forEach(el=>el.oninput=invalidate);
  q('[data-template-close]').onclick=()=>dialog.close();
  q('[data-template-preview]').onclick=()=>{try{
   if(!doc)throw Error('模板尚未载入');
   SpQuotationValidation.validate(values,prepared,baseline,SpResidential,q('[data-template-count]').value==='dual');
   const amount=(key,optional=false)=>{const raw=String(values[key]||'').trim();if(optional&&!raw)return 0;if(!/^(?:RM\s*)?\d+(?:,\d{3})*(?:\.\d{1,2})?$/.test(raw))throw Error('价格须填写非负金额，最多两位小数：'+key);return Number(raw.replace(/^RM\s*/,'').replace(/,/g,''));};
   const options=q('[data-template-count]').value==='dual'?['option1','option2']:['option1'];
   for(const option of options){
    if(option==='option2')for(const key of ['name','panel.model','panel.capacity','panel.qty','inverter.model','inverter.capacity','inverter.qty','battery.qty'])if(!String(values[option+'.'+key]||'').trim())throw Error('方案B配置未完整填写：'+key);
    const total=amount(option+'.price.4'),equipment=amount(option+'.price.0'),discount=amount(option+'.price.1',true),tax=amount(option+'.price.2',true);
    if(Math.abs(total-(equipment-discount+tax))>.005)throw Error('报价总额不一致：设备及安装金额 − 折扣 + 税费应等于总额。');
    if(option==='option1'&&total<r.floor)throw Error('方案A报价不能低于已核对项目底价；低价审批尚未开放。');
    if(Number(values[option+'.battery.qty'])>0)for(const key of ['battery.model','battery.capacity'])if(!String(values[option+'.'+key]||'').trim())throw Error('电池型号与容量必须填写。');
    for(const item of ['panel','inverter','battery']){const unit=String(values[option+'.'+item+'.unit-price']||'').trim(),subtotal=String(values[option+'.'+item+'.subtotal']||'').trim();if(unit||subtotal){const qty=Number(values[option+'.'+item+'.qty']);if(!Number.isInteger(qty)||qty<0)throw Error('填写设备单价时数量必须是非负整数。');if(Math.abs(amount(option+'.'+item+'.unit-price')*qty-amount(option+'.'+item+'.subtotal'))>.005)throw Error('设备单价 × 数量与小计不一致：'+item);}}
   }
   const output=doc.cloneNode(true);
   output.querySelectorAll('[data-field]').forEach(el=>{const value=values[el.dataset.field]||'';if(/battery.capacity$/.test(el.dataset.field)&&/90\s*%|14\.4|usable|可用/i.test(value))throw Error('顾客电池容量只填写16kWh，不显示90%或可用容量。');el.textContent=value;el.removeAttribute('contenteditable');el.removeAttribute('data-placeholder');});
   const customer=output.createElement('section');customer.className='customer section';customer.textContent=[q('[data-template-customer]').value,q('[data-template-phone]').value,q('[data-template-address]').value].filter(Boolean).join(' · ');output.querySelector('.masthead').after(customer);
   if(!customer.textContent.trim())customer.remove();
   output.querySelectorAll('[data-field$=".scope"]').forEach(el=>{if(!p.reason&&el.textContent===baseline['option1.scope'])el.textContent=q('[data-template-lang]').value==='en'?'Standard installation, materials, transport and warranty included. SuRIA is a post-installation TNB rebate and is not deducted.':'常规安装、辅材、运输与保修包含。SuRIA 为安装后的 TNB rebate，不在此扣除。';});
   output.querySelectorAll('.price-line').forEach(el=>{if(!el.querySelector('[data-field]')?.textContent)el.remove();});
   const style=output.createElement('style');style.textContent='.sheet{max-width:794px;padding:26px}.title{font-size:22px}.plan{break-inside:avoid}.field{border:0}.cellfield{border:0;overflow-wrap:anywhere}.price-total .field{max-width:none}.logo{object-fit:contain}@media print{.sheet{padding:0}.section{break-inside:auto}.plans{display:block}.plan{margin-bottom:12px}.plan+.plan{break-before:page}}';output.head.appendChild(style);
   style.textContent+='.plans{display:block}.plan+.plan{margin-top:16px}';
   q('[data-template-frame]').srcdoc='<!doctype html>'+output.documentElement.outerHTML;q('[data-template-frame]').hidden=false;q('[data-template-error]').textContent='预览不含内部底价。请核对税费、保修和所有手填价格；打印对话框中选择另存为PDF。';
   q('[data-template-frame]').onload=()=>{q('[data-template-print]').disabled=false;download.disabled=false;};
  }catch(err){q('[data-template-error]').textContent=err.message;}};
  q('[data-template-print]').onclick=()=>q('[data-template-frame]').contentWindow.print();
  download.onclick=async()=>{download.disabled=true;try{
   if(!window.jspdf||!window.html2canvas)throw Error('PDF engine unavailable. Refresh and retry. / PDF 引擎未加载，请刷新重试。');
   const frameDoc=q('[data-template-frame]').contentDocument,sheet=frameDoc.querySelector('.sheet'),plans=Array.from(sheet.querySelectorAll('.plan'));
   await frameDoc.fonts.ready;await Promise.all(Array.from(frameDoc.images).map(img=>img.decode()));
   const pdf=new window.jspdf.jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
   const originalStyle=sheet.getAttribute('style');
   try{sheet.style.width='794px';sheet.style.maxWidth='none';sheet.style.margin='0';
    for(let i=0;i<plans.length;i++){
     plans.forEach((plan,j)=>{plan.style.display=i===j?'':'none';});
     const canvas=await window.html2canvas(sheet,{scale:2,backgroundColor:'#ffffff',logging:false,windowWidth:794,useCORS:true});
     const scale=Math.min(190/canvas.width,277/canvas.height);if(i)pdf.addPage();pdf.addImage(canvas.toDataURL('image/png'),'PNG',10,10,canvas.width*scale,canvas.height*scale);
    }
   }finally{plans.forEach(plan=>plan.style.removeProperty('display'));if(originalStyle===null)sheet.removeAttribute('style');else sheet.setAttribute('style',originalStyle);}
   const oldPdf=q('[data-ready-pdf]');if(oldPdf){URL.revokeObjectURL(oldPdf.href);oldPdf.remove();}
   const link=document.createElement('a');link.dataset.readyPdf='';link.href=pdf.output('datauristring');link.download='SPOWER-quotation-'+q('[data-template-lang]').value+'-'+localDate()+'.pdf';link.textContent='保存 PDF / Save PDF';download.after(link);link.click();
  }catch(err){q('[data-template-error]').textContent=err.message;}finally{download.disabled=false;}};
  dialog.showModal();await load();
 }};
})();
