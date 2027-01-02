s=open('/tmp/old/main.html',newline='').read()
def r(a,b,n=1):
  global s
  assert s.count(a)==n,(a[:80],s.count(a));s=s.replace(a,b)
NEW='https://spower-tools.pages.dev/#ag'
# Masters and the official PDF code are no longer loaded here.
for f in ('ag-template-20260903.js?v=17036','ag-official-preview.js?v=20260907-1','ag-pdf-template.js?v=17036','ag-pdf-export.js?v=17036'):
  import re
  m=re.findall(r'<script src="'+re.escape(f)+r'"></script>\r?\n',s);assert len(m)==1,(f,m);s=s.replace(m[0],'')
r('<script>window.__AG_FULL_20260903__=true;</script>','''<script>window.__AG_FULL_20260903__=true;
/* Agreements are generated only in the tools centre since 2026-12-24. The form stays so customer details can be carried over. */
(function(){const stop=()=>Promise.reject(new Error('AG 已改到工具中心的新版生成。 / Agreements are now generated in the tools centre.'));
if(window.AGCore)window.AGCore=Object.freeze({...window.AGCore,word:stop});window.buildAgOfficialPdf=stop;
window.renderOfficialAgreementPreview=async(d,wrap)=>{wrap.textContent='请到工具中心的新版 AG 预览。 / Preview in the new AG.'};})();</script>
<style id="agMovedCss">
#livePreviewToggle,#livePreviewStatus,#agOfficialPdfBtn,#agOfficialPdfPreviewBtn,#pdfBtn,#agExportHint,#tab1GenRow>.note{display:none!important}
.ag-moved{margin:0 0 18px;padding:18px 20px;border:1px solid #f0b93c;border-radius:16px;background:#2a2114;color:#f6ead0;line-height:1.65}
.ag-moved b{display:block;margin-bottom:6px;color:#ffe3a1;font-size:1.1rem}
.ag-moved a,.ag-moved-open{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin-top:12px;padding:8px 18px;border-radius:12px;background:#f2c869;color:#241a08!important;font-weight:750;text-decoration:none}
.ag-moved-open{flex:1 1 160px;margin:0;background:transparent;border:1px solid #f2c869;color:#ffe3a1!important}
</style>''')
i=s.index('AG 协议工作台 / Agreement Workspace</a>');a=s.rfind('<a href="agreement/"',0,i);b=i+len('AG 协议工作台 / Agreement Workspace</a>')
s=s[:a]+'<a href="'+NEW+'" target="_blank" rel="noopener" style="padding:8px 14px;color:#f5cf77;border:1px solid #66512e;border-radius:999px;">打开新版 AG / Open the new AG</a>'+s[b:]
i=s.index('  <div class="card" id="pasteCard"')
s=s[:i]+'''  <div class="ag-moved" id="agMoved" role="note"><b>AG 已改到工具中心的新版生成</b>协议母版已更新，签名页新增客户授权声明，这里不再生成 PDF 或 Word。已经填好的资料不用重填：按最下面的「导出资料」，再到新版按「更多草稿 → 导入草稿文件」。<br><span lang="en">Agreements are now generated in the tools centre. Export the details below, then import the file there.</span><br><a href="'''+NEW+'''" target="_blank" rel="noopener">打开新版 AG / Open the new AG</a></div>

'''+s[i:]
r('style="flex:1;" data-i18n="genWord">📄 生成 Word (.docx)</button>','style="flex:1 1 220px;" data-i18n="genWord">📤 导出资料，到新版 AG 生成</button>\n      <a class="ag-moved-open" href="'+NEW+'" target="_blank" rel="noopener">打开新版 AG</a>')
r("genWord:'📄 生成 Word (.docx)'","genWord:'📤 导出资料，到新版 AG 生成'")
r("genWord:'📄 Generate Word (.docx)'","genWord:'📤 Export details for the new AG'")
r('<div class="ds">生成 03.09.2026 官方完整协议 Word</div>','<div class="ds">填资料，带到工具中心的新版生成</div>')
r("card_t1_ds:{cn:'生成 03.09.2026 官方完整协议 Word',en:'Generate the complete official 03.09.2026 agreement in Word'}","card_t1_ds:{cn:'填资料，带到工具中心的新版生成',en:'Fill in details, then generate in the new AG'}")
r("<b>安装协议</b>：填表自动生成正式合同 Word / PDF","<b>安装协议</b>：填好资料，导出到工具中心的新版 AG 生成")
r("<b>Agreement</b>: fill the form, get an official contract in Word / PDF","<b>Agreement</b>: fill the form, then export it to the new AG in the tools centre")
r("点最下面的生成按钮，Word 和 PDF 都能出。","点最下面的「导出资料」，再到工具中心的新版 AG 导入，Word 和 PDF 在那里生成。")
r("hit the generate button at the bottom; both Word and PDF are produced.","press Export details at the bottom, then import the file in the new AG in the tools centre, where Word and PDF are produced.")
r("检查确认后再生成（生成成功会自动把 Invoice 写回卡片）","检查后导出资料，到新版 AG 生成（导出时会自动把 Invoice 写回卡片）")
s=s.replace("填资料 → 一键生成 Spower 官方格式合同","填资料 → 导出 → 到工具中心的新版生成");assert "一键生成 Spower" not in s
r("mainSub:'Fill in details → generate official Spower contract'","mainSub:'Fill in details → export → generate in the tools centre'")
# generate(): now exports the entries as a draft the new AG can import; the customer card link after it is unchanged.
a=s.index("async function generate(format){");b=s.index("document.getElementById('genBtn').addEventListener('click', generate);")
s=s[:a]+'''async function generate(format){
  const status=document.getElementById('status');
  if(format==='pdf'||format==='preview'){status.textContent=BI('请到工具中心的新版 AG 生成。','Please generate it in the new AG.');return false;}
  const d=getFormData();
  if(!d.custName){status.textContent=BI('请先填客户名称，再导出。','Enter the customer name before exporting.');document.getElementById('custName').focus();return false;}
  const data={agreementTemplateVersion:'2026-09-03'};
  for(const k of ['invoiceNo','agreeDateIso','custName','icNo','address','icAddress','sysSize','sysPrice','panelModel','panelQty','systemType','inverterModel','pcsModel','batteryModel','batteryQty','salesName','companySignerTitle','companyWitness','companyWitnessIc','customerWitness','customerWitnessIc'])data[k]=String(d[k]||'');
  data.systemType=data.systemType==='micro'?'micro':'hybrid';
  try{
    const draft={format:'spower-ag-beta',version:1,template:'2026-09-03',templateRevision:'2026-11-12',savedAt:new Date().toISOString(),data,changes:{}};
    saveAs(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),'SPOWER_AG_'+(d.custName.replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||'Draft')+'.json');
    status.textContent=BI('✓ 资料已导出。请打开新版 AG，按「更多草稿 → 导入草稿文件」。文件含客户资料，请保管好。','✓ Details exported. Open the new AG and choose Import draft file. The file contains customer details; store it securely.');
    return true;
  }catch(e){status.textContent=BI('导出失败：','Export failed: ')+(e.message||e);return false;}
}
'''+s[b:]
# The two older generators, already unreachable, refuse as well.
r("async function generateCustomWord(){\n","async function generateCustomWord(){\n    return window.generate();\n") if "async function generateCustomWord(){\n" in s else r("async function generateCustomWord(){\r\n","async function generateCustomWord(){\r\n    return window.generate();\r\n")
open('/tmp/old/mout/index.html','w',newline='').write(s);print(len(s))
