/* Main-site emergency AG entry: reviewed extraction; original export stays intact. */
(function(){
 'use strict';
 const tr=(cn,en)=>typeof curLang!=='undefined'&&curLang==='en'?en:cn;
 const labels={custName:['客户姓名','Customer name'],icNo:['证件／注册号码','Identification / registration'],address:['安装地址','Installation address'],invoiceNo:['SP 单号','SP reference'],agreeDateIso:['协议日期','Agreement date'],sysSize:['系统容量','System capacity'],sysPrice:['合约总价','Contract total'],panelModel:['面板型号','Panel model'],panelQty:['面板数量','Panel quantity'],inverterModel:['逆变器型号','Inverter model'],pcsModel:['PCS 型号','PCS model'],batteryModel:['电池型号','Battery model'],batteryQty:['电池数量','Battery quantity'],systemType:['逆变器类型','Inverter type']};
 const schema=Object.entries(labels).map(([id,[cn,en]])=>[id,'system',cn,en]);
 const previousLanguage=window.applyAgLanguage;
 window.applyAgLanguage=function(lang){const result=previousLanguage?.(lang);document.documentElement.lang=lang==='en'?'en':'zh-CN';return result;};
 document.documentElement.lang=typeof curLang!=='undefined'&&curLang==='en'?'en':'zh-CN';
 window.AGMainImport=AGImportFlow.mount({schema,tr,allowAi:false,workspaceUrl:'agreement/',elementIds:{parseText:'parseBtn',pasteText:'pasteArea'},getData:()=>getFormData(),getVersion:()=>JSON.stringify(getFormData()),notice:(cn,en)=>{document.getElementById('status').textContent=tr(cn,en);},parse:source=>{const result=AGImportModel.parse(source);if(result.fields.systemType==='string')result.needsWorkspace=true;return result;},apply:values=>{
  for(const [id,value]of Object.entries(values)){
   if(id==='systemType'){setType(value);continue;}
   const input=document.getElementById(id==='agreeDateIso'?'agreeDate':id);if(input){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));}
  }
 }});
})();
