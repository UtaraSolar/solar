import json,hashlib,re
S='/tmp/old/';O=S+'out/'
s=open(S+'ag.html').read()
def r(a,b,n=1):
  global s
  assert s.count(a)==n,(a[:60],s.count(a));s=s.replace(a,b)
# The document generators and the PDF master are no longer loaded at all.
for a in ('<script defer src="../vendor/pdf-lib.min.js"></script>','<script defer src="../vendor/fontkit.umd.min.js"></script>','<script defer src="../ag-pdf-template-20261112.js?v=20261124"></script>','<script defer src="../ag-pdf-export.js?v=17036"></script>','<script defer src="./custom-word.js?v=17046"></script>','<script defer src="./custom-pdf.js?v=17036"></script>'):
  r('  '+a+'\n','')
r('./workspace.js?v=20261221-sponsored-panels1','./workspace.js?v=retired20261224')
r('<script defer src="./confirm.js?v=17005"></script>','<script defer src="./confirm.js?v=17005"></script>\n  <script defer src="./retired.js?v=1"></script>\n  <link rel="stylesheet" href="./retired.css?v=1">')
r('<span class="badge">AG 170.46</span>','<span class="badge" data-cn="旧版 · 已停止更新" data-en="Old version · retired">旧版 · 已停止更新</span>')
r('<strong>12.11.2026</strong><span data-cn="Word + 18 页 PDF" data-en="Word + 18-page PDF"></span>','<strong>12.11.2026</strong><span data-cn="旧母版，不再使用" data-en="Old template, no longer used"></span>')
NEW='https://spower-tools.pages.dev/#ag'
r('  <main>\n','''  <main>
    <section class="ag-retired" role="region" aria-labelledby="agRetiredTitle"><div>
      <h2 id="agRetiredTitle" data-cn="这里的 AG 已停用，请用工具中心的新版" data-en="This AG page is retired. Please use the new one in the tools centre">这里的 AG 已停用，请用工具中心的新版</h2>
      <p data-cn="AG 协议母版已更新，签名页新增了客户授权声明。这个旧网址不再更新，也不能再生成 PDF 或 Word。" data-en="The agreement template has been updated with a customer authorisation on the signing page. This old address is no longer updated and cannot generate PDF or Word files.">AG 协议母版已更新，签名页新增了客户授权声明。这个旧网址不再更新，也不能再生成 PDF 或 Word。</p>
      <p data-cn="有还没做完的协议？先打开那份草稿，按「导出这份草稿」，再到新版按「更多草稿 → 导入草稿文件」，不用重填。" data-en="Unfinished agreement? Open that draft, choose Export this draft, then import the file in the new version. Nothing needs retyping.">有还没做完的协议？先打开那份草稿，按「导出这份草稿」，再到新版按「更多草稿 → 导入草稿文件」，不用重填。</p></div>
      <div class="ag-retired-actions"><a class="ag-retired-go" href="'''+NEW+'''" data-cn="去新版 AG" data-en="Open the new AG">去新版 AG</a><button type="button" data-retired-export data-cn="导出这份草稿" data-en="Export this draft">导出这份草稿</button></div>
    </section>
''')
r('data-cn="单号可以留空。预览直接显示生成的 PDF，下载使用同一份文件。" data-en="Invoice number is optional. Preview displays the generated PDF; its download is the same file."','data-cn="这个旧版不能再生成 PDF 或 Word，请到工具中心的新版生成。" data-en="This old version no longer generates PDF or Word files. Please use the new one in the tools centre."')
r('<div class="export-actions">','<div class="ag-retired-actions"><a class="ag-retired-go" href="'+NEW+'" data-cn="去新版 AG 生成" data-en="Generate in the new AG">去新版 AG 生成</a><button type="button" data-retired-export data-cn="导出这份草稿" data-en="Export this draft">导出这份草稿</button></div><div class="export-actions ag-retired-hidden" hidden inert>')
open(O+'index.html','w').write(s)
s=open(S+'workspace.js').read()
r("async function exportAgreement(format){\n if(busy)return;","async function exportAgreement(){\n // Retired 2026-12-24: agreements are generated only in the tools centre.\n document.querySelector('.ag-retired')?.scrollIntoView({block:'center'});return;\n}\nasync function retiredExport(format){\n if(busy)return;")
open(O+'workspace.js','w').write(s)
open(O+'retired.js','w').write('''/* Old standalone AG, retired 2026-12-24. Drafts can still be opened and exported; nothing here can produce a PDF or Word file. */
(function(){
 'use strict';
 const stop=()=>Promise.reject(new Error('旧版 AG 已停用，请到工具中心的新版生成。 / This AG page is retired. Use the new one in the tools centre.'));
 const core=window.AGCore;
 if(core)window.AGCore=Object.freeze({...core,word:stop});
 window.buildAgOfficialPdf=stop;window.AGCustomPdf=Object.freeze({build:stop});window.AGCustomWord=Object.freeze({packageFor:stop});
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-retired-export]'))document.getElementById('exportDraft')?.click();});
})();
''')
open(O+'retired.css','w').write('''.ag-retired{display:flex;align-items:center;gap:20px 28px;margin:0 0 24px;padding:22px 26px;border:1px solid #f2c869;border-radius:18px;background:#2a2114;color:#fff3d8}
.ag-retired>div:first-child{flex:1;min-width:0}
.ag-retired h2{margin:0 0 8px;font-size:1.25rem;line-height:1.4;color:#ffe3a1}
.ag-retired p{margin:6px 0 0;font-size:.95rem;line-height:1.65;color:#f3e6cb}
.ag-retired-actions{display:flex;flex-direction:column;gap:10px;min-width:190px}
.ag-retired-actions a,.ag-retired-actions button{display:flex;align-items:center;justify-content:center;min-height:48px;padding:10px 18px;border-radius:12px;font:inherit;font-weight:650;text-align:center;text-decoration:none;cursor:pointer}
.ag-retired-actions .ag-retired-go{background:#f2c869;color:#241a08;border:1px solid #f2c869}
.ag-retired-actions button{background:transparent;color:#ffe3a1;border:1px solid #f2c86988}
.ag-retired-actions a:focus-visible,.ag-retired-actions button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.summary .ag-retired-actions{margin:16px 0}
.ag-retired-hidden{display:none!important}
@media(max-width:760px){.ag-retired{flex-direction:column;align-items:stretch;padding:18px}.ag-retired h2{font-size:1.12rem}}
''')
m=json.load(open(S+'release-assets.json'));h=lambda f:hashlib.sha256(open(O+f,'rb').read()).hexdigest()
for a in m['assets']:
  if a['path'] in('agreement/index.html','agreement/workspace.js'):print('hash',a['path']);a['sha256']=h(a['path'].split('/')[1])
for f,t in(('retired.js','js'),('retired.css','css')):m['assets'].append(dict(path='agreement/'+f,type=t,sha256=h(f)))
json.dump(m,open(O+'release-assets.json','w'),indent=2)
