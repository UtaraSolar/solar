# Texts outside the quotation tool that did not follow the language. Reads the live files in /tmp/site, writes to out/.
import os
MS={'销售工作台':'Ruang jualan','可以直接打开工具。如果完整工作台没有出现，请点重试。':'Buka alat terus dari sini. Jika ruang kerja penuh tidak muncul, tekan cuba lagi.','太阳能报价':'Sebut harga','投资回报':'Pulangan pelaburan','信用卡分期':'Ansuran kad kredit','AG 样本':'Contoh perjanjian','能源模拟 ↗':'Energy Studio ↗','文件扫描 ↗':'SnapDoc AI ↗','重试工作台':'Cuba lagi'}
for d,o in(('b','beta'),('m','release')):
    def ed(f,*rs):
        s=open(f'/tmp/site/{d}/{f}').read()
        for a,b in rs:
            assert s.count(a)==1,(o,f,s.count(a),a[:70]);s=s.replace(a,b)
        p=f'/home/claude/v249/out/{o}/{f}';os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w').write(s)
    import json
    fix='<script>if(window.SPOWER_UI_LANG==="ms"){const w='+json.dumps(MS,ensure_ascii=False,separators=(',',':'))+';for(const e of document.querySelectorAll(\'#workshop-fallback [lang=zh]\')){e.textContent=w[e.textContent]||e.nextElementSibling?.textContent||e.textContent;e.lang="ms"}}</script>'
    ed('index.html',('</section><div id="workshop-refresh-cue"','</section>'+fix+'<div id="workshop-refresh-cue"'))
    # Without a remembered language the festival opening used to be Chinese; now it is the page's own language.
    ed('festival/locale.js',("if(!['zh','en','ms'].includes(selected))selected='zh';","if(!['zh','en','ms'].includes(selected))selected=window.SPOWER_UI_LANG||'zh';"))
    ed('dashboard.mjs',(".vlink').setAttribute('aria-label',label(card.dataset.vid)+' · '+(ext?t('独立打开','Open separately'):t('进入工具','Open tool')))}",".vlink').setAttribute('aria-label',label(card.dataset.vid)+' · '+(ext?t('独立打开','Open separately'):t('进入工具','Open tool')));if(html.dataset.locale==='ms')card.querySelector('.vlink').textContent='Buka '+label(card.dataset.vid)+' ↗'}"))
    ed('workspace.mjs',("host.setAttribute('aria-label','Tool workspace / 工具工作区');",""),
     ("function labels(){","const word=(zh,en,ms)=>({zh,en,ms})[lang()]||en,frameName=k=>k==='ag'?word('协议生成器','Agreements','Perjanjian'):k==='quotation'?word('报价','Quotation','Sebut harga'):k==='roi'?word('财务预测','ROI forecast','Pulangan pelaburan'):word('信用卡分期','Instalments','Ansuran kad kredit');function labels(){host.setAttribute('aria-label',word('工具工作区','Tool workspace','Ruang alat'));for(const [k,f] of frames)f.title=frameName(k);"),
     ("f.title=key==='ag'?'AG · 协议生成器 / Agreements':key==='quotation'?'报价 / Quotation':key==='roi'?'ROI / 财务预测':'Instalments / 信用卡分期';","f.title=frameName(key);"))
