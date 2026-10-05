(function(root){
 'use strict';
 const fields=['name','panel.model','panel.capacity','panel.qty','inverter.model','inverter.capacity','inverter.qty','battery.model','battery.capacity','battery.qty'];
 const fail=(zh,en)=>{throw Error(root.document?.getElementById('langBtn')?.textContent.trim()==='中文'?en:zh);};
 function count(value,min,label){const text=String(value??'').trim();if(!/^\d+$/.test(text)||!Number.isSafeInteger(Number(text))||Number(text)<min)fail(label+'数量必须是有效整数。',label+' quantity must be a valid whole number.');return Number(text);}
 function amount(value,optional=false){const text=String(value??'').trim();if(optional&&!text)return 0;if(!/^(?:RM\s*)?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(text))fail('价格须填写非负金额，最多两位小数。','Enter a non-negative amount with at most two decimal places.');const n=Number(text.replace(/^RM\s*/,'').replace(/,/g,''));if(!Number.isFinite(n)||n>1e12)fail('金额超出有效范围。','Amount is outside the valid range.');return n;}
 function validate(values,prepared,baseline,engine,dual){
  for(const key of fields)if(String(values['option1.'+key]??'')!==String(baseline['option1.'+key]??''))fail('方案A设备已改变，请返回系统方案重新核算。','Option A equipment changed. Return to system design and recalculate.');
  for(const option of dual?['option1','option2']:['option1']){
   const get=key=>values[option+'.'+key];const panels=count(get('panel.qty'),1,'Panel'),batteries=count(get('battery.qty'),0,'Battery');
   if(batteries&&(!String(get('battery.model')||'').trim()||String(get('battery.capacity')).trim()!=='16kWh'))fail('电池型号必须完整，顾客容量须为16kWh。','Enter the full battery model and customer capacity of 16kWh.');
   const total=amount(get('price.4')),equipment=amount(get('price.0')),discount=amount(get('price.1'),true),tax=amount(get('price.2'),true);
   if(total<=0||Math.abs(total-(equipment-discount+tax))>.005)fail('报价总额不一致：设备及安装金额 − 折扣 + 税费应等于总额。','Quotation total mismatch: equipment and installation minus discount plus taxes must equal the positive total.');
   let floor=prepared.result.floor;
   if(option==='option2'){
    const c=prepared.config||engine.defaults;const model=String(get('panel.model')||'').trim();const panel=model==='LONGi LR8-66HYD-655M'?'655':model==='LONGi LR8-66HGD-620M'?'620':null;
    if(!panel||get('panel.capacity')!==panel+'W')fail('方案B面板型号或容量无效，请使用已核对目录。','Option B panel model or capacity is invalid; use the verified catalogue.');
    const inv=String(get('inverter.model')||'').trim();const device=Object.keys(c.devices).find(k=>c.devices[k].label===inv);const ap=inv.includes('APsystems DS3D-H');
    let phase=device?c.devices[device].phase:inv.includes('SUN-')?3:1,selected=device;
    if(ap&&phase===3)selected=Object.keys(c.devices).find(k=>inv.endsWith(' + '+c.devices[k].label));
    if(!device&&!ap)fail('方案B逆变器型号未通过目录校验。','Option B inverter model is not in the verified catalogue.');
    const battery=String(get('battery.model')||'').trim();const batteryModel=battery==='Dyness PowerBrick Plus'?'dyness':battery==='GENIXGREEN ES-BOX12 MAX+'?'genixgreen':null;
    if(batteries&&!batteryModel)fail('方案B电池型号未通过目录校验。','Option B battery model is not in the verified catalogue.');
    const result=engine.calculate({type:ap?'ap':'hybrid',phase,panel,count:panels,batteries,batteryModel:batteryModel||'dyness',device:selected},c);
    if(ap){const expected=`${Math.floor(panels/4)} × APsystems DS3D-H${panels%4?' + 1 × DS3-H':''}${batteries?' + '+(phase===3?c.devices[selected||'deye12'].label:'APsystems ELS-5K PCS'):''}`;if(inv!==expected)fail('方案B Micro组合与片数不一致。','Option B Micro equipment does not match the panel count.');if(get('inverter.qty')!=='See model / 见型号')fail('方案B Micro数量请填写 See model / 见型号。','For option B Micro quantity, enter See model / 见型号.');}
    else if(count(get('inverter.qty'),1,'Inverter')!==1)fail('方案B多台逆变器须另行核算，不能沿用一台底价。','Multiple option B inverters require a separate calculation.');
    const capacity=ap?'Micro'+(batteries?(phase===3?' + '+c.devices[selected||'deye12'].power+'kW':' + 5kW'):''):c.devices[device].power+'kW';
    if(get('inverter.capacity')!==capacity||get('name')!==result.kwp.toFixed(2)+'kWp '+(ap?'AP Micro':'Hybrid'))fail('方案B容量或标题与设备配置不一致。','Option B capacity or title does not match the equipment configuration.');floor=result.floor;
   }else if(!String(get('inverter.qty')).startsWith('See model'))count(get('inverter.qty'),1,'Inverter');
   if(total<floor)fail('报价不能低于已核对项目底价；低价审批尚未开放。','Quotation cannot be below the verified floor price; below-floor approval is not available.');
   for(const item of ['panel','inverter','battery'])if(String(get(item+'.unit-price')||'').trim()||String(get(item+'.subtotal')||'').trim()){const qty=count(get(item+'.qty'),0,item);if(Math.abs(amount(get(item+'.unit-price'))*qty-amount(get(item+'.subtotal')))>.005)fail('设备单价 × 数量与小计不一致。','Equipment unit price times quantity does not match the subtotal.');}
  }return true;
 }
 root.SpQuotationValidation={fields,validate};if(typeof module!=='undefined')module.exports=root.SpQuotationValidation;
})(typeof window!=='undefined'?window:globalThis);
