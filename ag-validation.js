/* Pure shared validation; does not read the UI or access business data. */
(function(){
  const required=['agreeDateIso','custName','icNo','address','sysSize','sysPrice','panelModel','panelQty','inverterModel','salesName','companySignerTitle'];
  window.AGValidation=Object.freeze({missing(d){
    const keys=[...required];
    if(d.batteryModel)keys.push('batteryQty');
    if(d.systemType==='micro')keys.push('pcsModel');
    return keys.filter(k=>!String(d[k]??'').trim());
  }});
})();
