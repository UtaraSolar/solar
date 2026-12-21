/* Pure shared validation; does not read the UI or access business data. */
(function(){
  const required=['agreeDateIso','custName','icNo','address','sysSize','sysPrice','panelModel','panelQty','inverterModel','salesName','companySignerTitle'];
  window.AGValidation=Object.freeze({missing(d){
    const keys=[...required];
    if(d.batteryModel)keys.push('batteryQty');
    if(d.systemType==='micro'){if(d.apStorageMode){keys.push(...(d.apStorageMode==='pcs'?['pcsModel','pcsQty']:['hybridModel','hybridQty']));}else if(!d.hybridModel)keys.push('pcsModel');}
    if(d.microModel2)keys.push('microQty2');
    if(d.microModel2)keys.push('inverterQty');
    if(d.microQty2)keys.push('microModel2');
    if(d.hybridModel)keys.push('hybridQty');
    return keys.filter(k=>!String(d[k]??'').trim());
  }});
})();
