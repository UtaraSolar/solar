/* AG-only interface translations. Never translate or rewrite the official contract. */
(function(){
  const fields={
    invoiceNo:['Invoice Number（选填）','Invoice Number (optional)'],agreeDate:['协议日期','Date of Agreement'],
    custName:['客户／公司名称','Customer / Company Name'],icNo:['身份证／公司注册号码','NRIC / Company Registration No.'],
    address:['安装地址','Installation Address'],icAddress:['证件／注册地址（留空使用安装地址）','IC / Registered Address (blank = installation address)'],
    sysSize:['系统容量 (kWp)','System Size (kWp)'],sysPrice:['系统价格 (RM)','System Price (RM)'],
    panelModel:['太阳能板品牌与型号','Solar Panel Brand & Model'],panelQty:['太阳能板数量','Number of Panels'],
    inverterModel:['逆变器品牌与型号','Inverter Brand & Model'],pcsModel:['PCS 品牌与型号','Power Conversion System Model'],
    batteryModel:['电池品牌与型号（无电池可留空）','Battery Brand & Model (blank if none)'],batteryQty:['电池数量','Number of Batteries'],
    salesName:['公司授权签署人','Company Authorised Signer'],companySignerTitle:['授权签署人职位','Authorised Signer Title'],
    companyWitness:['公司见证人姓名','Company Witness Name'],companyWitnessIc:['公司见证人证件号码','Company Witness NRIC'],
    customerWitness:['顾客见证人姓名','Customer Witness Name'],customerWitnessIc:['顾客见证人证件号码','Customer Witness NRIC']
  };
  const text={
    '#agInvoiceHint':['还未开单可留空，不影响生成；正式发送前请确认是否需要补填。','Not issued yet? Leave blank to generate. Confirm whether it must be added before sending.'],
    '#agOfficialPdfBtn':['📄 下载官方 PDF','📄 Download official PDF'],
    '#agOfficialPdfPreviewBtn':['预览 PDF','Preview PDF'],
    '#parseBtn':['⚡ 识别并核对表单','⚡ Extract & review form'],
    'label[for="imgInput"]':['📷 上传截图识别','📷 Read screenshots'],
    '#saveDraftBtn':['💾 保存','💾 Save'], '#delDraftBtn':['🗑️ 删除','🗑️ Delete'],
    '#draftSelect option[value=""]':['-- 选择客户 --','-- Select customer --'],
    '#draftCard .field:first-child > label':['载入已保存的草稿','Load a saved draft'],
    '#btnHybrid':['混合逆变器','Hybrid Inverter'], '#btnMicro':['微型逆变器 + PCS','Microinverter + PCS'],
    '#sysCard > label':['逆变器类型','Inverter Type'],
    '#tab1GenRow > details summary':['原版黄色填写项','Official editable fields'],
    '#agExportHint':['可直接下载官方 Word 或 PDF。PDF 预览与下载使用同一份文件，保留原版 18 页布局。','Download official Word or PDF. PDF preview and download use the same file with the original 18-page layout.'],
    '#agReviewHint':['发送或签署前，请核对所有填写资料。','Check all entered details before sending or signing.'],
    '#tab1GenRow > .note':['Word／PDF 在本机生成，导出不会上传客户资料。草稿仅存当前浏览器；请检查下载成品后再发送。','Word/PDF exports are generated locally without uploading customer data. Drafts stay in this browser. Review the downloaded document before sending.']
  };
  const guide=[
    ['封面与正文：协议日期、客户姓名、证件号码、Invoice Number（选填）、安装地址。','Cover and body: agreement date, customer name, identification number, optional invoice number and installation address.'],
    ['Schedule I：注册地址、系统容量、价格、面板型号及数量、逆变器、电池及数量。资料自动同步，无需重复填写。','Schedule I: registered address, capacity, price, panels and quantity, inverter, battery and quantity. Repeated fields sync automatically.'],
    ['签署页：授权签署人及职位、双方见证人及证件号码。请按公司授权填写，不代签顾客。','Execution page: authorised company signer/title and both witnesses/IDs. Follow company authorisation; do not sign for the customer.'],
    ['黄色仅为原版填写提示，导出不保留；固定条款不开放修改。','Yellow marks identify editable source fields and are removed on export. Fixed clauses are not editable.']
  ];
  const hints={
    hintParse1:['支持读取客户、证件、地址、设备、价格及 SP 单号。Invoice Number 可暂时留空；日期及识别结果请在生成前逐项核对。','Reads customer, ID, address, equipment, price and SP reference. Invoice Number may be left blank. Check the date and all recognised values before exporting.'],
    hintPhaseType:['混合逆变器：一体式设备；微型逆变器 + PCS：分别填写型号。仅填写设备资料，不自动修改官方条款。','Hybrid: all-in-one equipment. Microinverter + PCS: enter both models. Equipment details do not automatically change official terms.']
  };
  for(const [key,value] of Object.entries(hints)){I18N.cn[key]=value[0];I18N.en[key]=value[1];}
  window.agFieldName=(id,fallback)=>fields[id]?.[curLang==='en'?1:0]||fallback;
  window.applyAgLanguage=function(lang){
    const i=lang==='en'?1:0;
    for(const [id,labels] of Object.entries(fields)){
      const input=document.getElementById(id),label=input?.closest('.field')?.querySelector('label');
      if(label){label.textContent=labels[i];label.htmlFor=id;}
    }
    for(const [selector,labels] of Object.entries(text))document.querySelectorAll(selector).forEach(el=>el.textContent=labels[i]);
    document.querySelectorAll('#tab1GenRow > details p').forEach((p,n)=>{if(guide[n])p.textContent=guide[n][i];});
    for(const [key,labels] of Object.entries(hints))document.querySelectorAll('#tab1 [data-i18n="'+key+'"]').forEach(el=>el.textContent=labels[i]);
    for(const id of ['companyWitness','companyWitnessIc','customerWitness','customerWitnessIc'])document.getElementById(id).placeholder=i?'Optional / leave blank for handwriting':'选填／可留空手写';
    document.getElementById('icAddress').placeholder=i?'Fill only if different from the installation address':'仅在证件／注册地址不同于安装地址时填写';
    document.getElementById('salesName').placeholder=i?'Branch manager / leader / authorised signer':'分行经理／主管／公司授权人员';
    document.getElementById('batteryModel').placeholder=i?'Actual battery model; blank if none':'实际电池型号；无电池可留空';
    document.getElementById('pasteArea').placeholder=i?'Paste Checklist / Invoice text here. Example:\nInvoice: SP2609/001\nName: QA CUSTOMER\nNRIC: 900101-01-0001\nAddress: 10 Example Road':'在这里粘贴 Checklist／Invoice，例如：\nInvoice: SP2609/001\nName: QA CUSTOMER\nNRIC: 900101-01-0001\nAddress: 10 Example Road';
  };
  window.applyAgLanguage(typeof curLang==='undefined'?'cn':curLang);
})();

